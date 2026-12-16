"use client"

import { useEffect, useRef } from "react"

import { msUntilEntrance, prefersReducedMotion } from "@/lib/entrance"
import { scramble } from "@/lib/scramble"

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
    return scramble(node, text, { duration, delay: wait })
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
