"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes"

import { themeColor } from "@/lib/tokens"

/**
 * Night (default) / Day. Internally next-themes uses "dark"/"light" so the
 * first visit can follow prefers-color-scheme; the DOM gets
 * data-theme="night" | "day" before first paint (no flash).
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="data-theme"
      themes={["dark", "light"]}
      value={{ dark: "night", light: "day" }}
      defaultTheme="system"
      enableSystem
      enableColorScheme={false}
      storageKey="gp-theme"
    >
      <ThemeColorSync />
      {children}
    </NextThemesProvider>
  )
}

/** Keep the browser's theme-color in step with a manual choice that differs from the OS. */
function ThemeColorSync() {
  const { resolvedTheme } = useTheme()

  React.useEffect(() => {
    if (!resolvedTheme) return
    const color = resolvedTheme === "light" ? themeColor.day : themeColor.night
    document
      .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
      .forEach((meta) => meta.setAttribute("content", color))
  }, [resolvedTheme])

  return null
}
