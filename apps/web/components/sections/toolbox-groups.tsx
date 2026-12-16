"use client"

import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { Search } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

import { useSmoothScroll } from "@/components/layout/smooth-scroll"
import { toolbox, type Project, type Role, type ToolGroup } from "@/content/site"
import {
  clearToolboxSearch,
  companyName,
  peekToolboxSearch,
  projectsUsing,
  rolesUsing,
  searchToolbox,
  skillCount,
  TOOLBOX_SEARCH_EVENT,
  type ToolboxSearch,
} from "@/lib/toolbox"

type Usage = { projects: Project[]; roles: Role[] }

const usageOf = (skill: string): Usage => ({ projects: projectsUsing(skill), roles: rolesUsing(skill) })

/**
 * The toolbox as plain text in large Geist with "/" separators, every skill
 * on the page. A search field above filters it live: groups without a match
 * step aside, skills that don't match dim in place, and a status line answers
 * the query, e.g. "Docker — used at HKRP Innovation". "/" focuses the field
 * from anywhere; Enter or ↓ moves to the first match.
 *
 * Hovering or focusing a skill shows a small note under its group: "Used in
 * Lamplighter, WildfireWatch →" with links to those projects. Each group is one
 * tab stop (arrow keys move between its skills); Tab from a skill moves into
 * the note's links. Esc dismisses.
 */
export function ToolboxGroups({ className }: { className?: string }) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  // A query handed over by ⌘K before a client navigation to "/" is read here.
  const [query, setQuery] = useState(() => peekToolboxSearch() ?? "")
  const search = useMemo(() => searchToolbox(query), [query])
  const { scrollTo } = useSmoothScroll()

  useEffect(() => {
    clearToolboxSearch()
    const onRequest = () => {
      const next = peekToolboxSearch()
      clearToolboxSearch()
      if (next !== null) setQuery(next)
    }
    window.addEventListener(TOOLBOX_SEARCH_EVENT, onRequest)
    return () => window.removeEventListener(TOOLBOX_SEARCH_EVENT, onRequest)
  }, [])

  // "/" from anywhere on the page jumps to the field.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return
      const target = event.target as HTMLElement | null
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return
      const input = inputRef.current
      if (!input) return
      event.preventDefault()
      input.focus({ preventScroll: true })
      const rect = input.getBoundingClientRect()
      if (rect.top < 96 || rect.bottom > window.innerHeight - 48) {
        const section = input.closest("section")
        if (section) scrollTo(section)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [scrollTo])

  const firstHit = () => listRef.current?.querySelector<HTMLButtonElement>('button[data-hit="true"]')

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      if (query) setQuery("")
      else event.currentTarget.blur()
      event.preventDefault()
    } else if ((event.key === "Enter" || event.key === "ArrowDown") && search && search.hits.size > 0) {
      event.preventDefault()
      firstHit()?.focus()
    }
  }

  return (
    <div className={className}>
      <div role="search" data-reveal="rise" className="grid grid-cols-1 gap-x-6 lg:grid-cols-12">
        <label htmlFor={inputId} className="type-label hidden text-muted lg:col-span-3 lg:block lg:pt-[26px]">
          Search
        </label>
        <div className="lg:col-span-9">
          <div className="group/search relative flex items-center gap-4 border-b border-line-2">
            <Search
              aria-hidden
              strokeWidth={1.5}
              className="size-5 shrink-0 text-muted transition-colors duration-300 group-focus-within/search:text-acc"
            />
            <input
              ref={inputRef}
              id={inputId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onInputKeyDown}
              placeholder="Python, Docker, Lamplighter…"
              aria-label="Search skills or projects"
              aria-describedby={`${inputId}-status`}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              className="h-16 min-w-0 flex-1 bg-transparent text-[clamp(20px,1rem+0.6vw,26px)] tracking-[-0.02em] text-fg placeholder:text-muted focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("")
                  inputRef.current?.focus()
                }}
                data-cursor=""
                className="type-label shrink-0 text-muted transition-colors duration-300 hover:text-fg"
              >
                Clear
              </button>
            ) : (
              <kbd
                aria-hidden
                className="type-label hidden h-6 min-w-6 shrink-0 place-items-center rounded-[3px] border border-line-2 px-1.5 text-muted can-hover:grid"
              >
                /
              </kbd>
            )}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-acc transition-transform duration-500 ease-out group-focus-within/search:scale-x-100"
            />
          </div>
          <p id={`${inputId}-status`} aria-live="polite" className="type-label mt-4 min-h-5 text-muted">
            <Status query={query} search={search} />
          </p>
        </div>
      </div>

      <ul ref={listRef} className="mt-10 border-b border-line md:mt-12">
        {toolbox.map((group) => (
          <GroupRow key={group.name} group={group} hits={search?.hits ?? null} />
        ))}
      </ul>
    </div>
  )
}

function Status({ query, search }: { query: string; search: ToolboxSearch | null }) {
  if (!search) return <>{skillCount} skills in {toolbox.length} groups</>

  const { hits, projects, elsewhere } = search
  const only = hits.size === 1 ? [...hits][0] : undefined

  const also = elsewhere.map((item) => (
    <Fragment key={item.name}>
      {" · "}
      <span className="text-fg-2">{item.name}</span>{" "}
      <UsageText {...item} lower />
    </Fragment>
  ))

  if (hits.size === 0) {
    if (elsewhere.length === 0) return <>No match for “{query.trim()}”</>
    return <>Not in the list{also}</>
  }

  return (
    <>
      {only ? (
        <>
          <span className="text-fg">{only}</span>
          {" — "}
          <UsageText {...usageOf(only)} lower />
        </>
      ) : (
        <>
          <span className="text-fg">
            {hits.size} of {skillCount}
          </span>
          {projects.length > 0 && (
            <>
              {" · the "}
              <ProjectLinks projects={projects} /> stack
            </>
          )}
        </>
      )}
      {also}
    </>
  )
}

function GroupRow({ group, hits }: { group: ToolGroup; hits: Set<string> | null }) {
  const id = useId()
  const [active, setActive] = useState<number | null>(null)
  const [stop, setStop] = useState(0)
  const rowRef = useRef<HTMLLIElement>(null)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const used = useMemo(() => group.items.map(usageOf), [group])
  // While a search has matches, groups without any step aside so the matches
  // sit right under the field. With no match at all, everything stays (dimmed).
  const away = hits !== null && hits.size > 0 && !group.items.some((item) => hits.has(item))

  const focusSkill = (index: number) => {
    const count = group.items.length
    buttons.current[(index + count) % count]?.focus()
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const current = active ?? stop
    if (event.key === "ArrowRight" || event.key === "ArrowDown") focusSkill(current + 1)
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") focusSkill(current - 1)
    else if (event.key === "Home") focusSkill(0)
    else if (event.key === "End") focusSkill(group.items.length - 1)
    else if (event.key === "Escape") {
      setActive(null)
      return
    } else return
    event.preventDefault()
  }

  const activeUsage = active === null ? null : used[active]

  return (
    <li
      ref={rowRef}
      onPointerLeave={() => {
        // Keep the note while keyboard focus is inside it.
        if (!rowRef.current?.contains(document.activeElement)) setActive(null)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setActive(null)
      }}
      hidden={away}
      className="border-t border-line"
    >
      <div data-reveal="rise" className="grid gap-4 py-7 lg:grid-cols-12 lg:gap-x-6 lg:py-9">
        <h3 className="type-label text-muted lg:col-span-3 lg:pt-[0.9em]">{group.name}</h3>

        <div className="lg:col-span-9">
          <div
            role="toolbar"
            aria-label={group.name}
            onKeyDown={onKeyDown}
            className="text-[clamp(24px,1.1rem+1.4vw,40px)] leading-[1.3] tracking-[-0.025em] text-fg-2"
          >
            {group.items.map((item, index) => {
              const hit = hits?.has(item) ?? false
              return (
                <Fragment key={item}>
                  <span
                    className={cn(
                      "whitespace-nowrap transition-opacity duration-300 ease-out",
                      hits && !hit && "opacity-[var(--dim)]"
                    )}
                  >
                    <button
                      ref={(el) => {
                        buttons.current[index] = el
                      }}
                      type="button"
                      tabIndex={index === stop ? 0 : -1}
                      aria-describedby={`${id}-${index}`}
                      data-active={active === index}
                      data-hit={hit}
                      data-cursor=""
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse") setActive(index)
                      }}
                      onFocus={() => {
                        setActive(index)
                        setStop(index)
                      }}
                      onClick={() => setActive(index)}
                      className="relative transition-colors duration-300 ease-out hover:text-fg data-[active=true]:text-fg data-[hit=true]:text-fg after:pointer-events-none after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-acc after:transition-transform after:duration-500 after:ease-out data-[active=true]:after:scale-x-100 data-[hit=true]:after:scale-x-100 focus-visible:outline-offset-4"
                    >
                      {item}
                    </button>
                    {index < group.items.length - 1 && (
                      <span aria-hidden className="text-muted">
                        {" "}
                        /
                      </span>
                    )}
                  </span>
                  {index < group.items.length - 1 ? " " : null}
                  <span id={`${id}-${index}`} hidden>
                    {describe(used[index])}
                  </span>
                </Fragment>
              )
            })}
          </div>

          <div className="type-label mt-4 min-h-5">
            {activeUsage && (
              <p key={active} className="note-in text-muted">
                <UsageText {...activeUsage} />
              </p>
            )}
          </div>
        </div>
      </div>
    </li>
  )
}

/**
 * "Used in Lamplighter, WildfireWatch → · at HKRP Innovation", or "Not in a
 * featured project yet". `lower` starts with a lower-case letter, for use
 * after a skill name.
 */
function UsageText({ projects, roles, lower = false }: Usage & { lower?: boolean }) {
  if (projects.length === 0 && roles.length === 0) {
    return <>{lower ? "not" : "Not"} in a featured project yet</>
  }
  const companies = list.format(roles.map(companyName))
  return (
    <>
      {projects.length > 0 && (
        <span className="text-acc-ink">
          {lower ? "used" : "Used"} in <ProjectLinks projects={projects} /> <span aria-hidden>→</span>
        </span>
      )}
      {roles.length > 0 && (
        <span className="text-fg-2">
          {projects.length > 0 ? " · at " : lower ? "used at " : "Used at "}
          {companies}
        </span>
      )}
    </>
  )
}

function ProjectLinks({ projects }: { projects: Project[] }) {
  return projects.map((project, i) => (
    <Fragment key={project.slug}>
      {i > 0 ? ", " : null}
      <Link
        href={`/work/${project.slug}`}
        // TODO(Phase 5): drop once the /work/[slug] case studies exist (prefetching them 404s until then).
        prefetch={false}
        data-cursor="View"
        className="text-acc-ink underline decoration-current/40 underline-offset-4 transition-[text-decoration-color] duration-300 hover:decoration-current"
      >
        {project.title}
      </Link>
    </Fragment>
  ))
}

const list = new Intl.ListFormat("en", { type: "conjunction" })

function describe(usage: Usage | undefined): string {
  if (!usage || (usage.projects.length === 0 && usage.roles.length === 0)) {
    return "Not in a featured project yet"
  }
  const parts: string[] = []
  if (usage.projects.length > 0) parts.push(`Used in ${list.format(usage.projects.map((p) => p.title))}`)
  if (usage.roles.length > 0) {
    parts.push(`${parts.length ? "at" : "Used at"} ${list.format(usage.roles.map(companyName))}`)
  }
  return parts.join(", ")
}
