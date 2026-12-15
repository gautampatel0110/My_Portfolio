"use client"

import { useEffect, useRef } from "react"

import { CursorDot } from "@/components/effects/cursor-visual"
import { useMediaQuery } from "@/hooks/use-media-query"

const INTERACTIVE =
  "[data-cursor], a[href], button, [role='button'], [role='option'], [role='switch'], label, summary, select"
const TEXT_INPUT = "input:not([type='checkbox']):not([type='radio']), textarea, [contenteditable='true']"

/**
 * 8px dot that grows into a 64px ring over interactive things. With a label
 * (data-cursor="View", or "Open" for external links) the ring fills with --fg so
 * the label stays legible; data-cursor="" gives an outline ring without a label
 * (used for small nav controls so nothing gets covered). Mouse only (pointer: fine), off under reduced motion.
 */
export function Cursor() {
  const enabled = useMediaQuery("(pointer: fine) and (prefers-reduced-motion: no-preference)")
  return enabled ? <CursorImpl /> : null
}

function CursorImpl() {
  const rootRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const label = labelRef.current
    if (!root || !label) return

    const html = document.documentElement
    html.classList.add("has-cursor")

    let x = 0
    let y = 0
    let targetX = 0
    let targetY = 0
    let frame = 0
    let seen = false

    const render = () => {
      x += (targetX - x) * 0.32
      y += (targetY - y) * 0.32
      root.style.transform = `translate3d(${x}px, ${y}px, 0)`
      frame =
        Math.abs(targetX - x) > 0.1 || Math.abs(targetY - y) > 0.1 ? requestAnimationFrame(render) : 0
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      targetX = event.clientX
      targetY = event.clientY
      if (!seen) {
        seen = true
        x = targetX
        y = targetY
      }
      root.dataset.visible = "true"
      if (!frame) frame = requestAnimationFrame(render)
    }

    const onOver = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null
      if (target?.closest(TEXT_INPUT)) {
        root.dataset.state = "text"
        return
      }
      const interactive = target?.closest<HTMLElement>(INTERACTIVE)
      if (!interactive) {
        root.dataset.state = "dot"
        return
      }
      const explicit = interactive.dataset.cursor
      const isExternal =
        interactive instanceof HTMLAnchorElement &&
        (interactive.target === "_blank" || /^https?:/.test(interactive.getAttribute("href") ?? ""))
      const text = explicit ?? (isExternal ? "Open" : "")
      label.textContent = text
      root.dataset.label = String(text.length > 0)
      root.dataset.state = "ring"
    }

    const onLeave = () => {
      root.dataset.visible = "false"
    }
    const onDown = () => {
      root.dataset.pressed = "true"
    }
    const onUp = () => {
      root.dataset.pressed = "false"
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    document.addEventListener("pointerover", onOver, { passive: true })
    html.addEventListener("pointerleave", onLeave)
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    window.addEventListener("blur", onLeave)

    return () => {
      cancelAnimationFrame(frame)
      html.classList.remove("has-cursor")
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("pointerover", onOver)
      html.removeEventListener("pointerleave", onLeave)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("blur", onLeave)
    }
  }, [])

  return (
    <div
      ref={rootRef}
      aria-hidden
      data-state="dot"
      data-visible="false"
      className="group/cursor pointer-events-none fixed top-0 left-0 z-[100] opacity-0 transition-opacity duration-300 data-[visible=true]:opacity-100"
    >
      <span className="absolute top-0 left-0 -translate-1/2 transition-[scale,opacity] duration-300 ease-out group-data-[pressed=true]/cursor:scale-75 group-data-[state=ring]/cursor:scale-0 group-data-[state=ring]/cursor:opacity-0 group-data-[state=text]/cursor:opacity-0">
        <CursorDot />
      </span>
      <span className="absolute top-0 left-0 -translate-1/2 scale-[0.125] opacity-0 transition-[scale,opacity] duration-500 ease-out group-data-[state=ring]/cursor:scale-100 group-data-[state=ring]/cursor:opacity-100 group-data-[pressed=true]/cursor:group-data-[state=ring]/cursor:scale-90">
        <span className="type-label flex size-16 items-center justify-center rounded-full border border-fg text-[10px] text-fg group-data-[label=true]/cursor:border-transparent group-data-[label=true]/cursor:bg-fg group-data-[label=true]/cursor:text-bg">
          <span ref={labelRef} />
        </span>
      </span>
    </div>
  )
}
