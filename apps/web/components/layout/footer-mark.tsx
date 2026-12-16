"use client"

import { useEffect, useRef } from "react"
import { cn } from "@workspace/ui/lib/utils"

import { GpMark } from "@/components/ui/logo-mark"

/**
 * The footer's large GP mark. Its lamp is off while the page covers the
 * footer and flickers on once the page has slid a quarter of the screen off
 * it (the curtain's end marker crosses 75% of the viewport height). Without
 * JavaScript, or under reduced motion, the lamp is simply on.
 */
export function FooterMark({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    const end = document.querySelector("[data-curtain-end]")
    if (!el || !end || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        const passed = entry && (entry.isIntersecting || entry.boundingClientRect.top < 0)
        el.dataset.lamp = passed ? "on" : "off"
        if (passed) observer.disconnect()
      },
      { rootMargin: "0px 0px -25% 0px" }
    )
    observer.observe(end)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={cn("footer-lamp text-fg", className)}>
      <GpMark className="h-[clamp(80px,12vw,176px)]" />
    </div>
  )
}
