"use client"

import { cn } from "@workspace/ui/lib/utils"

import { useSmoothScroll } from "@/components/layout/smooth-scroll"
import { useActiveSection } from "@/hooks/use-active-section"
import { caseSections } from "@/lib/case-study"

const ids = caseSections.map((section) => section.id)

/**
 * "On this page" beside the story (desktop only): the five parts, the one
 * being read marked with an amber dot. Links are real anchors; with JS they
 * glide there through Lenis.
 */
export function CaseToc({ titles }: { titles: Partial<Record<string, string>> }) {
  const active = useActiveSection(ids)
  const { scrollTo } = useSmoothScroll()

  return (
    <nav aria-label="On this page" className="hidden lg:block">
      <ol className="sticky top-28 flex flex-col gap-3">
        {caseSections.map((section, i) => {
          const current = active === section.id
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={current ? "true" : undefined}
                onClick={(event) => {
                  const el = document.getElementById(section.id)
                  if (!el) return
                  event.preventDefault()
                  scrollTo(el)
                  window.history.replaceState(null, "", `#${section.id}`)
                }}
                className="group/toc type-label flex items-center gap-3 text-muted transition-colors duration-300 hover:text-fg aria-[current]:text-fg"
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-1.5 rounded-full bg-acc transition-[opacity,scale] duration-500 ease-out",
                    current ? "scale-100 opacity-100" : "scale-0 opacity-0"
                  )}
                />
                <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                {titles[section.id] ?? section.title}
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
