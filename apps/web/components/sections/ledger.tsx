"use client"

import { useEffect, useId, useRef, useState } from "react"
import { flushSync } from "react-dom"

import { cn } from "@workspace/ui/lib/utils"

import { experience } from "@/content/site"
import { ease } from "@/lib/tokens"

const MOVE = { duration: 700, easing: ease.out }
const FADE_IN = { duration: 500, delay: 150, easing: ease.out }
const FADE_OUT = { duration: 350, easing: ease.out }

type Snapshot = {
  /** Visual tops (transforms included) of everything that can be pushed. */
  movers: { el: HTMLElement; top: number }[]
  /** How much of each row's panel is showing, and its text's opacity. */
  panels: { shown: number; opacity: number }[]
}

/** Height of the end rule's tail (h-[3000px]); it is scaled down to the size needed. */
const TAIL_PX = 3000

const translateY = (px: number) => `0 ${px}px`

function Cross({ className }: { className: string }) {
  return (
    <span className={cn("absolute inset-0 transition-opacity duration-500 ease-out", className)}>
      <span className="absolute top-1/2 left-0 h-px w-4 -translate-y-1/2 bg-current" />
      <span className="absolute top-0 left-1/2 h-4 w-px -translate-x-1/2 bg-current" />
    </span>
  )
}

/** Every block after `root`: its following siblings and its ancestors'. */
function blocksAfter(root: HTMLElement) {
  const blocks: HTMLElement[] = []
  for (let node: Element | null = root; node && node !== document.body; node = node.parentElement) {
    for (let next = node.nextElementSibling; next; next = next.nextElementSibling) {
      if (next instanceof HTMLElement) blocks.push(next)
    }
  }
  return blocks
}

const parts = (root: HTMLElement) => ({
  rows: [...root.querySelectorAll<HTMLElement>("[data-ledger-row]")],
  clips: [...root.querySelectorAll<HTMLElement>("[data-ledger-clip]")],
  texts: [...root.querySelectorAll<HTMLElement>("[data-ledger-text]")],
  end: root.querySelector<HTMLElement>("[data-ledger-end]"),
  tail: root.querySelector<HTMLElement>("[data-ledger-tail]"),
  line: root.querySelector<HTMLElement>("[data-ledger-line]"),
})

function snapshot(root: HTMLElement): Snapshot {
  const { rows, clips, texts, end } = parts(root)
  const movers = [...rows, ...(end ? [end] : []), ...blocksAfter(root)]
  return {
    movers: movers.map((el) => ({ el, top: el.getBoundingClientRect().top })),
    panels: clips.map((clip, i) => {
      const text = texts[i]!
      const outer = clip.getBoundingClientRect()
      const inner = text.getBoundingClientRect()
      const shown = Math.max(0, Math.min(outer.bottom, inner.bottom) - inner.top)
      return { shown, opacity: shown > 0 ? Number(getComputedStyle(text).opacity) : 0 }
    }),
  }
}

/**
 * "The ledger": one row per role — dates · role + company · city · +/×. The
 * first row is open by default; closed panels are hidden and inert.
 *
 * Opening or closing a row never animates layout. The page jumps to its new
 * layout once, then everything slides from where it was on screen (FLIP), on
 * the compositor:
 * - the panel's clip moves up while its text moves down by the same amount,
 *   so the text stays in place and is uncovered from the top;
 * - the rows, end rule and sections below it slide by the change in height;
 * - the gutter line scales from its top to end at the list's moving bottom.
 *   The amber fill (scroll-linked, so left alone) can reach past that bottom
 *   while a row opens; the end rule's page-coloured tail covers it until the
 *   list catches up, and the sections below slide over the tail.
 * Every part moves on the same curve, so they stay joined even when a toggle
 * interrupts another. A closing panel keeps its size (out of flow) until it
 * has slid shut. A height animation instead re-ran style, layout and paint
 * for the whole page below every frame: ~75% of the main thread on the
 * target laptop.
 */
export function Ledger({ className }: { className?: string }) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const running = useRef<Animation[]>([])
  const [open, setOpen] = useState<ReadonlySet<number>>(() => new Set([0]))
  const [closing, setClosing] = useState<ReadonlySet<number>>(() => new Set())

  useEffect(
    () => () => {
      for (const animation of running.current) animation.cancel()
    },
    []
  )

  /** Animate from the snapshot to the layout now in the DOM. */
  const slide = (el: HTMLElement, before: Snapshot, nowOpen: ReadonlySet<number>) => {
    const track = (animation: Animation) => {
      running.current.push(animation)
      return animation
    }
    const reach = window.innerHeight * 2
    const { clips, texts, end, tail, line } = parts(el)

    for (const { el: mover, top } of before.movers) {
      const now = mover.getBoundingClientRect().top
      const delta = top - now
      // Skip what doesn't move, and what stays well below the screen.
      if (Math.abs(delta) < 0.5 || Math.min(top, now) > reach) continue
      track(mover.animate({ translate: [translateY(delta), translateY(0)] }, MOVE))
      if (mover === end && line) {
        const height = line.offsetHeight
        if (height > 0) track(line.animate({ scale: [`1 ${(height + delta) / height}`, "1 1"] }, MOVE))
        if (tail && delta < 0) track(tail.animate({ scale: [`1 ${-delta / TAIL_PX}`, "1 0"] }, MOVE))
      }
    }

    clips.forEach((clip, index) => {
      const text = texts[index]!
      const isOpen = nowOpen.has(index)
      const { shown, opacity } = before.panels[index]!
      const height = clip.offsetHeight
      const target = isOpen ? height : 0
      if (height === 0 || (isOpen && Math.abs(shown - target) < 0.5)) return

      const from = height - shown
      const to = height - target
      const fill = isOpen ? "none" : "forwards"
      // Fading in from nothing waits a beat for the text to start uncovering.
      const fade: KeyframeAnimationOptions = isOpen
        ? { ...FADE_IN, delay: opacity > 0.05 ? 0 : FADE_IN.delay, fill: "backwards" }
        : { ...FADE_OUT, fill: "forwards" }
      const anims = [
        track(clip.animate({ translate: [translateY(-from), translateY(-to)] }, { ...MOVE, fill })),
        track(text.animate({ translate: [translateY(from), translateY(to)] }, { ...MOVE, fill })),
        track(text.animate({ opacity: [opacity, isOpen ? 1 : 0] }, fade)),
      ]

      if (!isOpen) {
        // Shut: take the panel out, then drop the held end state in the same frame.
        anims[0]!.finished.then(
          () => {
            flushSync(() =>
              setClosing((current) => {
                const next = new Set(current)
                next.delete(index)
                return next
              })
            )
            for (const animation of anims) animation.cancel()
          },
          () => {
            /* interrupted by another toggle, which took over from here */
          }
        )
      }
    })
  }

  const toggle = (index: number) => {
    const opening = !open.has(index)
    const nextOpen = new Set(open)
    const nextClosing = new Set(closing)
    if (opening) {
      nextOpen.add(index)
      nextClosing.delete(index)
    } else {
      nextOpen.delete(index)
      nextClosing.add(index)
    }

    const el = root.current
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOpen(nextOpen)
      setClosing(new Set())
      return
    }

    const before = snapshot(el)
    for (const animation of running.current) animation.cancel()
    running.current = []
    flushSync(() => {
      setOpen(nextOpen)
      setClosing(nextClosing)
    })
    slide(el, before, nextOpen)
  }

  return (
    <div ref={root} className={className}>
      <div className="relative pl-5 md:pl-8 lg:pl-10">
        <span aria-hidden data-ledger-line="" className="absolute inset-y-0 left-0 w-px origin-top bg-line" />
        <span aria-hidden className="ledger-progress absolute inset-y-0 left-0 w-px bg-acc" />

        <ol>
          {experience.map((role, index) => {
            const isOpen = open.has(index)
            const isClosing = closing.has(index)
            const buttonId = `${id}-role-${index}`
            const panelId = `${id}-panel-${index}`
            return (
              <li key={`${role.company}-${role.period}`} data-ledger-row="" className="border-t border-line">
                <div data-reveal="rise" className="relative">
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggle(index)}
                      data-cursor=""
                      className="group/role grid w-full grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-2 py-6 text-left md:py-8 lg:grid-cols-12"
                    >
                      <span className="type-label text-muted tabular-nums lg:col-span-3 lg:col-start-1 lg:row-start-1">
                        {role.period}
                      </span>
                      <span className="col-span-full lg:col-span-5 lg:col-start-4 lg:row-start-1">
                        <span className="block text-[clamp(22px,1rem+0.8vw,30px)] leading-[1.15] font-medium tracking-[-0.025em] text-fg transition-transform duration-500 ease-out group-hover/role:translate-x-2">
                          {role.title}
                        </span>
                        <span className="mt-1 block text-[16px] text-fg-2">{role.company}</span>
                      </span>
                      <span className="type-label col-span-full text-muted lg:col-span-3 lg:col-start-9 lg:row-start-1">
                        {role.city}
                      </span>
                      <span className="col-start-2 row-start-1 justify-self-end lg:col-span-1 lg:col-start-12">
                        {/*
                          + turns to an amber ×. The colour change is a
                          crossfade of two crosses: a colour transition can't
                          run on the compositor, and it would pull the rotation
                          and the whole open/close slide back onto the main
                          thread with it.
                        */}
                        <span
                          aria-hidden
                          className="relative block size-4 transition-[rotate] duration-500 ease-out group-aria-expanded/role:rotate-45"
                        >
                          <Cross className="text-fg group-aria-expanded/role:opacity-0" />
                          <Cross className="text-acc opacity-0 group-aria-expanded/role:opacity-100" />
                        </span>
                      </span>
                    </button>
                  </h3>

                  {/*
                    The clip ignores the pointer: while it slides it overlaps
                    the row's header, which must stay clickable.
                  */}
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    inert={!isOpen}
                    data-ledger-clip=""
                    className={cn(
                      "pointer-events-none overflow-clip",
                      isClosing ? "absolute inset-x-0" : !isOpen && "hidden"
                    )}
                  >
                    <div
                      data-ledger-text=""
                      className="pointer-events-auto grid gap-6 pb-8 lg:grid-cols-12 lg:gap-x-6 lg:pb-10"
                    >
                      <ul className="flex max-w-[62ch] flex-col gap-3 lg:col-span-5 lg:col-start-4">
                        {role.points.map((point) => (
                          <li key={point} className="flex gap-4 text-[17px] leading-[1.55] text-fg-2">
                            <span aria-hidden className="mt-[0.78em] h-px w-3 shrink-0 bg-line-2" />
                            {point}
                          </li>
                        ))}
                      </ul>
                      {role.tech && (
                        <p className="type-label text-muted lg:col-span-3 lg:col-start-9">
                          <span className="sr-only">Tech: </span>
                          {role.tech.join(" · ")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
        <div aria-hidden data-ledger-end="" className="relative h-px bg-line">
          {/* Covers the gutter just below the list (3px around the 1px line). */}
          <span
            data-ledger-tail=""
            className="absolute top-full -left-[21px] h-[3000px] w-[3px] origin-top scale-y-0 bg-bg md:-left-[33px] lg:-left-[41px]"
          />
        </div>
      </div>
    </div>
  )
}
