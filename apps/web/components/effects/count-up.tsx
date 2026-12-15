"use client"

import { useEffect, useRef } from "react"
import { cn } from "@workspace/ui/lib/utils"

import { msUntilEntrance, prefersReducedMotion } from "@/lib/entrance"

const DURATION = 1800
const expoOut = (t: number) => (t >= 1 ? 1 : (1 - 2 ** (-10 * t)) / (1 - 2 ** -10))

/**
 * Counts 0 → value with expo-out over 1.8s, starting when its entrance animation
 * reveals it. The server renders the final value, so no-JS, late hydration and
 * reduced motion all show the real number. A hidden copy of the final value
 * sizes the box, so the digits never shift what follows, and the digits are
 * left-aligned so their own start never moves either (CLS 0).
 * aria-hidden — pair it with an sr-only value.
 */
export function CountUp({
  value,
  decimals = 0,
  className,
}: {
  value: number
  decimals?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const final = value.toFixed(decimals)

  useEffect(() => {
    const el = ref.current
    const node = el?.firstChild
    if (!el || !(node instanceof Text) || prefersReducedMotion()) return
    const wait = msUntilEntrance(el)
    if (!wait) return

    const format = (v: number) => v.toFixed(decimals)
    node.nodeValue = format(0)

    let raf = 0
    let startAt = 0
    const step = (now: number) => {
      if (!startAt) startAt = now
      const progress = Math.min(1, (now - startAt) / DURATION)
      node.nodeValue = format(value * expoOut(progress))
      raf = progress < 1 ? requestAnimationFrame(step) : 0
    }
    const timer = window.setTimeout(() => {
      raf = requestAnimationFrame(step)
    }, wait)

    return () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(raf)
      node.nodeValue = format(value)
    }
  }, [value, decimals])

  return (
    <span aria-hidden className={cn("inline-grid tabular-nums", className)}>
      <span className="invisible [grid-area:1/1]">{final}</span>
      <span ref={ref} className="[grid-area:1/1]">
        {final}
      </span>
    </span>
  )
}
