"use client"

import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { cn } from "@workspace/ui/lib/utils"

const loadDialog = () => import("@/components/layout/mobile-menu-dialog")
const MobileMenuDialog = dynamic(loadDialog, { ssr: false })

/**
 * The Menu button for < 1024px. The full-screen --surface menu (links stagger
 * up out of line masks) is in mobile-menu-dialog.tsx: fetched once the page
 * is idle, or on the first tap, and mounted from then on.
 */
export function MobileMenu({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const [used, setUsed] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    // Only phones and tablets see the button; warm the chunk there once idle.
    if (!window.matchMedia("(max-width: 1023.98px)").matches) return
    const idle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(() => void loadDialog(), { timeout: 4000 })
        : window.setTimeout(() => void loadDialog(), 2500)
    return () => {
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
    }
  }, [])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        data-cursor=""
        onClick={() => {
          setUsed(true)
          setOpen(true)
        }}
        className={cn("type-label inline-flex h-9 items-center gap-3 text-fg", className)}
      >
        Menu
        <span aria-hidden className="flex w-5 flex-col gap-[5px]">
          <span className="h-px bg-current" />
          <span className="h-px bg-current" />
        </span>
      </button>
      {used ? <MobileMenuDialog open={open} setOpen={setOpen} returnFocus={buttonRef} /> : null}
    </>
  )
}
