"use client"

import { useEffect, useRef } from "react"

import { msUntilEntrance, prefersReducedMotion } from "@/lib/entrance"

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+=<>"
/** How often unresolved glyphs change (ms) — slower than the frame rate reads as decoding. */
const SWAP_MS = 55

/**
 * Text that decodes left to right out of random glyphs when its entrance
 * animation reveals it. Meant for monospaced text, so the width never changes.
 * Screen readers get the real text; the animated copy is aria-hidden. No-JS,
 * late hydration and reduced motion show the plain text.
 */
export function ScrambleText({
  text,
  duration = 1100,
  className,
}: {
  text: string
  duration?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    const node = el?.firstChild
    if (!el || !(node instanceof Text) || prefersReducedMotion()) return
    const wait = msUntilEntrance(el)
    if (!wait) return

    const chars = [...text]
    const count = chars.length
    // Left to right, with a little jitter so it doesn't read as a wipe.
    const resolveAt = chars.map(
      (_, i) => (i / count) * duration * 0.75 + Math.random() * duration * 0.25
    )
    const glyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
    const frameText = (elapsed: number) =>
      chars.map((c, i) => (/\s/.test(c) || elapsed >= (resolveAt[i] ?? 0) ? c : glyph())).join("")

    node.nodeValue = frameText(0)

    let raf = 0
    let startAt = 0
    let lastSwap = -Infinity
    const step = (now: number) => {
      if (!startAt) startAt = now
      const elapsed = now - startAt
      if (elapsed >= duration) {
        node.nodeValue = text
        raf = 0
        return
      }
      if (now - lastSwap >= SWAP_MS) {
        node.nodeValue = frameText(elapsed)
        lastSwap = now
      }
      raf = requestAnimationFrame(step)
    }
    const timer = window.setTimeout(() => {
      raf = requestAnimationFrame(step)
    }, wait)

    return () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(raf)
      node.nodeValue = text
    }
  }, [text, duration])

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden className={className}>
        {text}
      </span>
    </>
  )
}
