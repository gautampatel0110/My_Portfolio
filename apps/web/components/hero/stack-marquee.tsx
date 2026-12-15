"use client"

import { useEffect, useRef } from "react"
import { cn } from "@workspace/ui/lib/utils"

import { marqueeStack } from "@/content/site"

const HOVER_RATE = 0.25
const EASE = 0.06

/**
 * Infinite stack marquee in mono with amber "·" separators and faded edges.
 * The loop is a CSS animation (runs before JS); hovering eases its playback
 * rate down to 25% and back. Static under reduced motion.
 */
export function StackMarquee({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const track = trackRef.current
    if (!root || !track) return

    let target = 1
    let rate = 1
    let raf = 0

    const step = () => {
      raf = 0
      const animation = track.getAnimations()[0]
      if (!animation) return
      rate += (target - rate) * EASE
      if (Math.abs(target - rate) < 0.005) rate = target
      animation.playbackRate = rate
      if (rate !== target) raf = requestAnimationFrame(step)
    }
    const slowTo = (next: number) => {
      target = next
      if (!raf) raf = requestAnimationFrame(step)
    }
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== "touch") slowTo(HOVER_RATE)
    }
    const onLeave = () => slowTo(1)

    root.addEventListener("pointerenter", onEnter)
    root.addEventListener("pointerleave", onLeave)
    return () => {
      cancelAnimationFrame(raf)
      root.removeEventListener("pointerenter", onEnter)
      root.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  const items = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      aria-label={hidden ? undefined : "Stack"}
      className="flex shrink-0 items-center"
    >
      {marqueeStack.map((item) => (
        <li key={item} className="flex items-center">
          <span className="px-5 whitespace-nowrap md:px-7">{item}</span>
          <span aria-hidden className="text-acc">
            ·
          </span>
        </li>
      ))}
    </ul>
  )

  return (
    <div ref={rootRef} className={cn("marquee type-label overflow-hidden text-muted-lit", className)}>
      <div ref={trackRef} className="marquee-track flex w-max">
        {items(false)}
        {items(true)}
      </div>
    </div>
  )
}
