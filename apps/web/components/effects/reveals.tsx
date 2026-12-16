"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

import { prefersReducedMotion } from "@/lib/entrance"
import { ease } from "@/lib/tokens"

/** Elements entering together cascade by this much, up to MAX_STAGGER steps. */
const STAGGER_MS = 90
const MAX_STAGGER = 4
const LINE_MS = 1000
const LINE_STAGGER_MS = 110

type Split = { lines: Element[]; revert: () => void }

/**
 * One IntersectionObserver for every `[data-reveal]` on the page (styles in
 * globals.css). After hydration it hides only what is still below the fold,
 * so a reload halfway down never blanks anything already on screen, then
 * reveals each element once its top passes 90% of the viewport height.
 * `lines` titles are split with SplitText (loaded only when needed) and their
 * lines rise out of masks, then the split is reverted to the original markup.
 * Does nothing under reduced motion.
 */
export function Reveals() {
  const pathname = usePathname()

  useEffect(() => {
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") return

    const fold = window.innerHeight
    // Inside a section whose rendering is skipped (.cv-auto), measuring the
    // element would force that whole section to lay out; its own box (already
    // laid out at its placeholder height) answers "below the fold?" for free.
    const belowFold = (el: HTMLElement) => {
      const host = el.closest<HTMLElement>(".cv-auto")
      if (host && host.getBoundingClientRect().top >= fold) return true
      return el.getBoundingClientRect().top >= fold
    }
    const pending = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter(
      (el) => !el.dataset.revealState && belowFold(el)
    )
    if (pending.length === 0) return
    for (const el of pending) el.dataset.revealState = "pending"

    let disposed = false
    const splits = new Set<Split>()
    const timers = new Set<number>()

    const splitter = pending.some((el) => el.dataset.reveal === "lines")
      ? Promise.all([import("gsap/SplitText"), document.fonts.ready])
          .then(([mod]) => mod.SplitText)
          .catch(() => null)
      : Promise.resolve(null)

    const show = (el: HTMLElement, delay: number) => {
      el.style.setProperty("--reveal-delay", `${delay}ms`)
      el.dataset.revealState = "in"
    }

    const revealLines = (el: HTMLElement, delay: number) => {
      void splitter.then((SplitText) => {
        if (disposed) return
        if (!SplitText) {
          show(el, delay)
          return
        }
        const split: Split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          linesClass: "reveal-line",
          aria: "auto",
        })
        splits.add(split)
        const lines = split.lines as HTMLElement[]
        for (const line of lines) line.style.transform = "translate3d(0, 120%, 0)"
        el.dataset.revealState = "in"
        void el.offsetHeight // commit the start position before transitioning
        lines.forEach((line, i) => {
          line.style.transition = `transform ${LINE_MS}ms ${ease.out} ${delay + i * LINE_STAGGER_MS}ms`
          line.style.transform = "translate3d(0, 0, 0)"
        })
        const done = window.setTimeout(
          () => {
            timers.delete(done)
            splits.delete(split)
            split.revert()
          },
          delay + (lines.length - 1) * LINE_STAGGER_MS + LINE_MS + 60
        )
        timers.add(done)
      })
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top ||
              a.boundingClientRect.left - b.boundingClientRect.left
          )
        entering.forEach((entry, i) => {
          const el = entry.target as HTMLElement
          observer.unobserve(el)
          const delay = Math.min(i, MAX_STAGGER) * STAGGER_MS
          if (el.dataset.reveal === "lines") revealLines(el, delay)
          else show(el, delay)
        })
      },
      // The root reaches far above the viewport, so an element that one fast
      // jump (End key, ⌘K, a dragged scrollbar) carries from below the fold to
      // above it still changes state and gets revealed.
      { rootMargin: "100000px 0px -10% 0px" }
    )
    for (const el of pending) observer.observe(el)

    return () => {
      disposed = true
      observer.disconnect()
      timers.forEach((timer) => window.clearTimeout(timer))
      splits.forEach((split) => split.revert())
      for (const el of pending) {
        delete el.dataset.revealState
        el.style.removeProperty("--reveal-delay")
      }
    }
  }, [pathname])

  return null
}
