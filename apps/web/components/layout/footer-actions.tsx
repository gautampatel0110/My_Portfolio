"use client"

import { useCommandPalette, useShortcutLabel } from "@/components/layout/command-palette"
import { useSmoothScroll } from "@/components/layout/smooth-scroll"

export function PaletteHint() {
  const { open } = useCommandPalette()
  const shortcut = useShortcutLabel()
  return (
    <button
      type="button"
      onClick={open}
      data-cursor=""
      className="type-label hidden text-muted hover:text-fg md:inline-flex"
    >
      <kbd className="font-mono text-fg">{shortcut}</kbd>&nbsp;to jump
    </button>
  )
}

export function BackToTop() {
  const { scrollTo } = useSmoothScroll()
  return (
    <button
      type="button"
      onClick={() => scrollTo(0)}
      className="type-label group/top inline-flex items-center gap-2 text-fg-2 hover:text-fg"
    >
      Back to top
      <span
        aria-hidden
        className="inline-block transition-transform duration-300 ease-out group-hover/top:-translate-y-0.5"
      >
        ↑
      </span>
    </button>
  )
}
