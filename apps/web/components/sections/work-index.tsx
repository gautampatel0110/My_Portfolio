"use client"

import { useLayoutEffect, useMemo, useRef, useState, ViewTransition } from "react"
import Link from "next/link"

import { cn } from "@workspace/ui/lib/utils"

import { projects, type Project, type ProjectCategory } from "@/content/site"
import { titleTransitionName } from "@/lib/case-study"
import { prefersReducedMotion } from "@/lib/entrance"
import { ease } from "@/lib/tokens"

type Filter = "All" | ProjectCategory
const filters: Filter[] = ["All", "Data", "ML", "Full-stack", "Real-time"]

const matches = (filter: Filter, categories: readonly ProjectCategory[]) =>
  filter === "All" || categories.includes(filter)

const countFor = (filter: Filter) => projects.filter((p) => matches(filter, p.categories)).length

const REORDER_MS = 800

/**
 * The project index: number · title · one-liner · tags · outcome · year, split
 * by hairlines. Each row leads with its outcome: the key metric in amber, or
 * the stack when there is no metric. Hovering or focusing a row switches its
 * lamp on: an amber line sweeps along its top hairline, the number lights, the
 * title slides with ↗, the year hands over to "Case study →" and the other rows
 * dim. Filter chips move the matching rows to the top (a FLIP animation on
 * transform) and dim the rest, which also leave the tab order.
 */
export function WorkIndex({ className }: { className?: string }) {
  const [filter, setFilter] = useState<Filter>("All")
  const [announcement, setAnnouncement] = useState("")
  const listRef = useRef<HTMLOListElement>(null)
  const positions = useRef<Map<string, number> | null>(null)

  const rows = useMemo(() => {
    const all = projects.map((project, index) => ({
      project,
      index,
      match: matches(filter, project.categories),
    }))
    return [...all.filter((row) => row.match), ...all.filter((row) => !row.match)]
  }, [filter])

  const choose = (next: Filter) => {
    if (next === filter) return
    const list = listRef.current
    if (list) {
      positions.current = new Map(
        Array.from(list.children, (el) => [
          (el as HTMLElement).dataset.slug ?? "",
          el.getBoundingClientRect().top,
        ])
      )
    }
    setFilter(next)
    const count = countFor(next)
    setAnnouncement(
      next === "All"
        ? `Showing all ${projects.length} projects`
        : `${count} of ${projects.length} projects match ${next}; they're listed first`
    )
  }

  // FLIP: rows jump to their new order, then glide there from where they were.
  useLayoutEffect(() => {
    const before = positions.current
    positions.current = null
    const list = listRef.current
    if (!before || !list || prefersReducedMotion()) return
    for (const el of Array.from(list.children) as HTMLElement[]) {
      const top = before.get(el.dataset.slug ?? "")
      if (top === undefined) continue
      const dy = top - el.getBoundingClientRect().top
      if (Math.abs(dy) < 1) continue
      el.animate(
        [{ transform: `translate3d(0, ${dy}px, 0)` }, { transform: "translate3d(0, 0, 0)" }],
        { duration: REORDER_MS, easing: ease.out }
      )
    }
  }, [filter])

  return (
    <div className={className}>
      <div
        role="group"
        aria-label="Filter projects"
        data-reveal="rise"
        className="flex flex-wrap items-center gap-2"
      >
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={filter === item}
            onClick={() => choose(item)}
            className="group/chip type-label inline-flex h-9 items-center gap-2 rounded-full border border-line-2 px-4 text-fg-2 transition-colors duration-300 ease-out hover:text-fg aria-pressed:border-fg aria-pressed:text-fg"
          >
            <span
              aria-hidden
              className="size-1.5 rounded-full bg-line-2 transition-colors duration-300 group-aria-pressed/chip:bg-acc"
            />
            {item}
            <span className="text-muted tabular-nums">{countFor(item)}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <ol ref={listRef} className="work-list mt-10 border-b border-line md:mt-12">
        {rows.map(({ project, index, match }) => (
          <li
            key={project.slug}
            data-slug={project.slug}
            data-index={index}
            data-match={match}
            inert={!match}
            className="work-row group/row relative border-t border-line"
          >
            {/* The lamp: an amber line sweeps along the row's top hairline. */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 -top-px h-px origin-right scale-x-0 bg-acc transition-transform duration-700 ease-out can-hover:group-hover/row:origin-left can-hover:group-hover/row:scale-x-100 group-has-[a:focus-visible]/row:origin-left group-has-[a:focus-visible]/row:scale-x-100"
            />
            <div
              data-reveal="rise"
              className="relative grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-3 py-7 md:grid-cols-[3rem_minmax(0,1fr)_minmax(0,14rem)] md:gap-x-6 md:gap-y-4 md:py-9 lg:grid-cols-12 lg:py-11"
            >
              <span className="type-label text-muted tabular-nums transition-colors duration-500 ease-out can-hover:group-hover/row:text-acc-ink group-has-[a:focus-visible]/row:text-acc-ink lg:col-span-1 lg:col-start-1 lg:row-start-1">
                {String(index + 1).padStart(2, "0")}
              </span>

              <h3 className="text-[clamp(28px,1.1rem+2.2vw,48px)] leading-[1.05] font-medium tracking-[-0.035em] text-fg lg:col-span-6 lg:col-start-2 lg:row-start-1">
                <Link
                  href={`/work/${project.slug}`}
                  transitionTypes={["nav-forward"]}
                  data-cursor="View"
                  className="inline-flex items-baseline gap-3 after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-acc"
                >
                  {/* Morphs into the case-study title on the way there (globals.css: .morph). */}
                  <ViewTransition name={titleTransitionName(project.slug)} share="morph" default="none">
                    <span className="transition-transform duration-500 ease-out can-hover:group-hover/row:translate-x-3 group-has-[a:focus-visible]/row:translate-x-3">
                      {project.title}
                    </span>
                  </ViewTransition>
                  <span
                    aria-hidden
                    className="text-[0.6em] text-acc transition-[opacity,translate] duration-500 ease-out can-hover:-translate-x-1 can-hover:opacity-0 can-hover:group-hover/row:translate-x-3 can-hover:group-hover/row:opacity-100 group-has-[a:focus-visible]/row:translate-x-3 group-has-[a:focus-visible]/row:opacity-100"
                  >
                    ↗
                  </span>
                </Link>
              </h3>

              {/* The year; on hover it hands over to "Case study →". */}
              <span className="type-label relative text-right text-muted tabular-nums lg:col-span-2 lg:col-start-11 lg:row-start-1">
                <span className="block transition-opacity duration-300 ease-out can-hover:group-hover/row:opacity-0 group-has-[a:focus-visible]/row:opacity-0">
                  {project.year}
                </span>
                <span
                  aria-hidden
                  className="absolute right-0 bottom-0 hidden whitespace-nowrap text-acc-ink opacity-0 transition-[opacity,translate] duration-500 ease-out can-hover:block can-hover:-translate-x-2 can-hover:group-hover/row:translate-x-0 can-hover:group-hover/row:opacity-100 group-has-[a:focus-visible]/row:block group-has-[a:focus-visible]/row:translate-x-0 group-has-[a:focus-visible]/row:opacity-100"
                >
                  Case study →
                </span>
              </span>

              <div className="col-span-full flex flex-col gap-3 md:col-span-1 md:col-start-2 lg:col-span-5 lg:col-start-2 lg:row-start-2">
                <p className="max-w-[44ch] text-[16px] leading-[1.5] text-fg-2">{project.summary}</p>
                <p className="type-label text-muted">
                  <span className="sr-only">Tags: </span>
                  {project.tags.join("\u00a0· ")}
                </p>
              </div>

              <Outcome
                project={project}
                className="col-span-full mt-2 md:col-span-1 md:col-start-3 md:row-start-2 md:mt-0 md:self-start lg:col-span-3 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-baseline"
              />
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** A row's outcome: the key metric (value in amber) or, without one, the stack. */
function Outcome({ project, className }: { project: Project; className?: string }) {
  const metric = project.keyMetric
  if (metric) {
    return (
      <p className={cn("flex flex-wrap items-baseline gap-x-3 gap-y-2 md:block", className)}>
        <span className="block text-[clamp(32px,1.3rem+1.4vw,44px)] leading-none font-light tracking-[-0.04em] text-acc tabular-nums">
          {metric.value}
        </span>
        <span className="type-label block max-w-[26ch] text-muted md:mt-3">{metric.label}</span>
      </p>
    )
  }
  return (
    <div className={className}>
      <p className="type-label text-muted">Built with</p>
      {/* The dot sticks to the word before it, so a wrapped line never starts with "·". */}
      <p className="mt-2 text-[16px] leading-[1.5] text-fg-2">{project.stack.join("\u00a0· ")}</p>
    </div>
  )
}
