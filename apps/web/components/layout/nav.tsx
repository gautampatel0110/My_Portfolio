"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

import { Clock } from "@/components/layout/clock"
import { MobileMenu } from "@/components/layout/mobile-menu"
import { ThemeSwitch } from "@/components/layout/theme-switch"
import { LogoMark } from "@/components/ui/logo-mark"
import { Pill } from "@/components/ui/pill"
import { navSections, site } from "@/content/site"
import { useActiveSection } from "@/hooks/use-active-section"
import { useGoToSection } from "@/hooks/use-go-to-section"

const sectionIds = navSections.map((section) => section.id)

/**
 * Fixed nav. Transparent over the hero; after 40px it gets a --bg background and
 * a bottom hairline, along which an amber line shows how far down the page you
 * are. Hides on scroll down, returns on scroll up or on focus.
 * State lives in data attributes (no re-render per scroll frame).
 */
export function Nav() {
  const ref = useRef<HTMLElement>(null)
  const pathname = usePathname()
  const active = useActiveSection(sectionIds, pathname === "/")
  const goToSection = useGoToSection()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let lastY = window.scrollY
    let frame = 0

    const update = () => {
      frame = 0
      const y = Math.max(0, window.scrollY)
      el.dataset.solid = String(y > 40)
      const delta = y - lastY
      if (Math.abs(delta) > 6) {
        const hide = delta > 0 && y > 200 && !el.contains(document.activeElement)
        el.dataset.hidden = String(hide)
        lastY = y
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <header
      ref={ref}
      onFocus={() => {
        if (ref.current) ref.current.dataset.hidden = "false"
      }}
      className="group/nav enter-fade fixed inset-x-0 top-0 z-[70] transition-transform duration-500 ease-out [--delay:0.2s] data-[hidden=true]:-translate-y-full"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-bg opacity-0 transition-opacity duration-500 ease-out group-data-[solid=true]/nav:opacity-100"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-px bg-line opacity-0 transition-opacity duration-500 ease-out group-data-[solid=true]/nav:opacity-100"
      />
      {/* Reading progress: an amber line along the hairline, driven by the scroll position (globals.css). */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-px opacity-0 transition-opacity duration-500 ease-out group-data-[solid=true]/nav:opacity-100"
      >
        <span className="nav-progress h-full bg-acc" />
      </div>

      <div className="shell relative grid h-[72px] grid-cols-[1fr_auto] items-center gap-6 lg:grid-cols-[1fr_auto_1fr]">
        <div>
          <LogoMark />
        </div>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-6 xl:gap-9">
            {navSections.map((section) => {
              const current = active === section.id
              return (
                <li key={section.id}>
                  <a
                    href={`/#${section.id}`}
                    aria-current={current ? "location" : undefined}
                    data-cursor=""
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey) return
                      event.preventDefault()
                      goToSection(section.id)
                    }}
                    className="type-label group/link inline-flex items-center gap-2 py-2 text-fg-2 hover:text-fg aria-[current=location]:text-fg"
                  >
                    <span
                      aria-hidden
                      className="size-1 rounded-full bg-acc opacity-0 transition-opacity duration-300 group-aria-[current=location]/link:opacity-100"
                    />
                    {section.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center justify-end gap-4 xl:gap-5">
          <Clock className="hidden text-muted-lit md:inline-flex" />
          <ThemeSwitch className="hidden md:inline-flex" labelClassName="lg:max-xl:hidden" />
          <Pill
            size="sm"
            variant="ghost"
            href={site.links.resume}
            arrow="↗"
            data-cursor=""
            className="hidden lg:inline-flex"
          >
            Résumé
          </Pill>
          <MobileMenu className="lg:hidden" />
        </div>
      </div>
    </header>
  )
}
