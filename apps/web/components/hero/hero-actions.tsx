"use client"

import { Pill } from "@/components/ui/pill"
import { Magnet } from "@/components/ui/react-bits/magnet"
import { site } from "@/content/site"
import { useGoToSection } from "@/hooks/use-go-to-section"

/** "See selected work →" (solid) and "Get in touch" (ghost, mailto) — both magnetic. */
export function HeroActions() {
  const goToSection = useGoToSection()

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Magnet>
        <Pill
          href="/#work"
          arrow="→"
          data-cursor="View"
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
            event.preventDefault()
            goToSection("work")
          }}
        >
          See selected work
        </Pill>
      </Magnet>
      <Magnet>
        {/* A faint --bg plate keeps the label AA where the light is brightest. */}
        <Pill href={`mailto:${site.email}`} variant="ghost" data-cursor="Write" className="bg-bg/35">
          Get in touch
        </Pill>
      </Magnet>
    </div>
  )
}
