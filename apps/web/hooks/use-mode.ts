"use client"

import { useCallback } from "react"
import { useTheme } from "next-themes"

import { useMounted } from "@/hooks/use-mounted"
import { currentMode, switchTheme } from "@/lib/theme-transition"
import type { Mode } from "@/lib/tokens"

/**
 * Night/Day mode. next-themes stores "dark"/"light" (so the first visit can
 * follow prefers-color-scheme) and writes data-theme="night"/"day" on <html>.
 * `mode` is undefined until hydration finishes.
 */
export function useMode() {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()

  const mode: Mode | undefined = mounted
    ? resolvedTheme === "light"
      ? "day"
      : "night"
    : undefined

  const setMode = useCallback(
    (next: Mode, origin?: HTMLElement | null) => {
      if (next === currentMode()) return
      switchTheme(next, () => setTheme(next === "day" ? "light" : "dark"), origin)
    },
    [setTheme]
  )

  const toggle = useCallback(
    (origin?: HTMLElement | null) => {
      setMode(currentMode() === "day" ? "night" : "day", origin)
    },
    [setMode]
  )

  return { mode, setMode, toggle }
}
