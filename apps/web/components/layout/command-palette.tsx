"use client"

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react"
import dynamic from "next/dynamic"

type PaletteApi = { open: () => void }
const PaletteContext = createContext<PaletteApi | null>(null)

export function useCommandPalette(): PaletteApi {
  const ctx = useContext(PaletteContext)
  if (!ctx) throw new Error("useCommandPalette must be used inside <CommandPalette>")
  return ctx
}

const loadDialog = () => import("@/components/layout/command-palette-dialog")
const PaletteDialog = dynamic(loadDialog, { ssr: false })

/**
 * ⌘K / Ctrl+K palette: jump to sections and projects, find a skill (opens the
 * toolbox with that search applied), copy email, résumé, Night/Day.
 * Only the shortcut and this context ship with the page; the dialog
 * (command-palette-dialog.tsx, with Base UI) is fetched once the page is idle
 * and mounted on the first open.
 */
export function CommandPalette({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [used, setUsed] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setUsed(true)
        setOpen((value) => !value)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    // Warm the chunk once the page has settled, so the first open is instant.
    const idle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(() => void loadDialog(), { timeout: 4000 })
        : window.setTimeout(() => void loadDialog(), 2500)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
    }
  }, [])

  const api = useMemo(
    () => ({
      open: () => {
        setUsed(true)
        setOpen(true)
      },
    }),
    []
  )

  return (
    <PaletteContext.Provider value={api}>
      {children}
      {used ? <PaletteDialog open={open} setOpen={setOpen} /> : null}
    </PaletteContext.Provider>
  )
}

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

/** "⌘K" on Apple devices, "Ctrl K" elsewhere. */
export function useShortcutLabel(): string {
  return useSyncExternalStore(
    () => () => {},
    () => (isMac() ? "⌘K" : "Ctrl K"),
    () => "⌘K"
  )
}
