"use client"

import { useRef } from "react"
import { cn } from "@workspace/ui/lib/utils"

import { useMode } from "@/hooks/use-mode"

/**
 * Night/Day switch: 38×22 pill track, 12px amber knob that slides right for Day.
 * Knob position and label come from CSS tokens, so the server render is already
 * correct before hydration and there is no flash.
 */
export function ThemeSwitch({
  className,
  labelClassName,
  showLabel = true,
}: {
  className?: string
  /** Classes for the visible Night/Day word, e.g. to hide it at tight widths. */
  labelClassName?: string
  showLabel?: boolean
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const { mode, toggle } = useMode()
  const isDay = mode === "day"

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => toggle(ref.current)}
      aria-pressed={mode ? isDay : undefined}
      aria-label={
        // Starts with the visible word ("Night"/"Day") so voice control and the
        // accessible name agree (WCAG 2.5.3 label in name).
        mode ? (isDay ? "Day mode, switch to night mode" : "Night mode, switch to day mode") : "Colour mode"
      }
      data-cursor=""
      className={cn(
        "group/switch type-label inline-flex h-9 items-center gap-2.5 rounded-full text-fg-2 hover:text-fg",
        className
      )}
    >
      <span
        aria-hidden
        className="relative block h-[22px] w-[38px] shrink-0 rounded-full border border-line-2"
      >
        <span className="absolute top-1/2 left-[4px] block size-3 -translate-y-1/2 translate-x-(--switch-x) rounded-full bg-acc transition-transform duration-500 ease-in-out" />
      </span>
      {showLabel && (
        <span aria-hidden className={cn("w-[5ch]", labelClassName)}>
          <span className="[display:var(--show-night)]">Night</span>
          <span className="[display:var(--show-day)]">Day</span>
        </span>
      )}
    </button>
  )
}
