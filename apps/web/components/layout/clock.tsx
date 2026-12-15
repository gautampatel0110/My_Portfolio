"use client"

import { cn } from "@workspace/ui/lib/utils"

import { site } from "@/content/site"
import { useCalgaryTime } from "@/hooks/use-calgary-time"

/** `CALGARY 16:14` — live, America/Edmonton, 24h. */
export function Clock({ className }: { className?: string }) {
  const time = useCalgaryTime()
  return (
    <p className={cn("type-label inline-flex items-center gap-2 text-muted", className)}>
      <span>
        <span className="sr-only">Local time in </span>
        {site.location.city}
      </span>
      {/* Geist Mono is fixed-width, so "--:--" and "17:47" occupy the same space. */}
      <span className="text-fg whitespace-nowrap tabular-nums">{time ?? "--:--"}</span>
    </p>
  )
}
