"use client"

import { useRef, useState } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { cn } from "@workspace/ui/lib/utils"

import { Clock } from "@/components/layout/clock"
import { useSmoothScroll } from "@/components/layout/smooth-scroll"
import { ThemeSwitch } from "@/components/layout/theme-switch"
import { LogoMark } from "@/components/ui/logo-mark"
import { Pill } from "@/components/ui/pill"
import { navSections, site } from "@/content/site"
import { useGoToSection } from "@/hooks/use-go-to-section"

/**
 * Full-screen --surface menu for < 1024px. Links stagger up out of line masks.
 * Base UI Dialog gives the focus trap, Escape and scroll lock.
 */
export function MobileMenu({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  /** Section to scroll to once the menu has finished closing (undefined = none). */
  const pending = useRef<string | null | undefined>(undefined)
  const goToSection = useGoToSection()
  const { stop, start } = useSmoothScroll()

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) stop()
      }}
      onOpenChangeComplete={(isOpen) => {
        if (isOpen) return
        start()
        if (pending.current !== undefined) {
          const id = pending.current
          pending.current = undefined
          goToSection(id)
        }
      }}
    >
      <Dialog.Trigger
        data-cursor=""
        className={cn("type-label inline-flex h-9 items-center gap-3 text-fg", className)}
      >
        Menu
        <span aria-hidden className="flex w-5 flex-col gap-[5px]">
          <span className="h-px bg-current" />
          <span className="h-px bg-current" />
        </span>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Popup className="group/menu fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-surface transition-opacity duration-300 ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0">
          <Dialog.Title className="sr-only">Menu</Dialog.Title>

          <div className="shell flex h-[72px] shrink-0 items-center justify-between">
            <LogoMark onClick={() => setOpen(false)} />
            <Dialog.Close data-cursor="" className="type-label inline-flex h-9 items-center gap-3 text-fg">
              Close
              <span aria-hidden className="relative block size-5">
                <span className="absolute top-1/2 left-0 h-px w-5 rotate-45 bg-current" />
                <span className="absolute top-1/2 left-0 h-px w-5 -rotate-45 bg-current" />
              </span>
            </Dialog.Close>
          </div>

          <nav aria-label="Menu" className="shell flex flex-1 flex-col justify-center py-10">
            <ul>
              {navSections.map((section, i) => (
                <li key={section.id} className="overflow-hidden border-b border-line first:border-t">
                  <a
                    href={`/#${section.id}`}
                    onClick={(event) => {
                      event.preventDefault()
                      pending.current = section.id
                      setOpen(false)
                    }}
                    style={{ transitionDelay: `${120 + i * 70}ms` }}
                    className="flex items-baseline gap-5 py-4 transition-transform duration-700 ease-out group-data-[starting-style]/menu:translate-y-full"
                  >
                    <span className="type-label w-6 text-muted">{section.index}</span>
                    <span className="text-[clamp(44px,11vw,80px)] leading-[1.05] font-medium tracking-[-0.045em] text-fg">
                      {section.label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="shell shrink-0 pb-8">
            <div className="flex flex-col gap-6 border-t border-line pt-6 sm:flex-row sm:items-end sm:justify-between">
              <a
                href={`mailto:${site.email}`}
                data-cursor="Write"
                className="text-[17px] break-all text-fg"
              >
                {site.email}
              </a>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                <Clock />
                <ThemeSwitch />
                <Pill size="sm" variant="ghost" href={site.links.resume} arrow="↗">
                  Résumé
                </Pill>
              </div>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
