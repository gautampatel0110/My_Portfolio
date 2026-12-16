"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import { useRouter } from "next/navigation"
import { Dialog } from "@base-ui/react/dialog"
import { cn } from "@workspace/ui/lib/utils"

import { useSmoothScroll } from "@/components/layout/smooth-scroll"
import { projects, sections, site, toolbox } from "@/content/site"
import { useGoToSection } from "@/hooks/use-go-to-section"
import { useMode } from "@/hooks/use-mode"
import { requestToolboxSearch } from "@/lib/toolbox"

type Group = "Sections" | "Projects" | "Skills" | "Actions" | "Elsewhere"
const groupOrder: Group[] = ["Sections", "Projects", "Skills", "Actions", "Elsewhere"]

type Command = {
  id: string
  label: string
  group: Group
  meta?: string
  keywords?: string
  /** "close-first" runs after the dialog has closed (scrolling, navigation, theme reveal). */
  timing: "close-first" | "now"
  /** Listed only once something is typed (the 40 skills would bury everything else). */
  searchOnly?: boolean
  run: () => void
}

type PaletteApi = { open: () => void }
const PaletteContext = createContext<PaletteApi | null>(null)

export function useCommandPalette(): PaletteApi {
  const ctx = useContext(PaletteContext)
  if (!ctx) throw new Error("useCommandPalette must be used inside <CommandPalette>")
  return ctx
}

/**
 * ⌘K / Ctrl+K palette: jump to sections and projects, find a skill (opens the
 * toolbox with that search applied), copy email, résumé, Night/Day.
 */
export function CommandPalette({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const afterClose = useRef<(() => void) | null>(null)
  const { stop, start } = useSmoothScroll()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const api = useMemo(() => ({ open: () => setOpen(true) }), [])

  return (
    <PaletteContext.Provider value={api}>
      {children}
      <Dialog.Root
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (next) stop()
        }}
        onOpenChangeComplete={(isOpen) => {
          if (isOpen) return
          start()
          const run = afterClose.current
          afterClose.current = null
          run?.()
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-[85] bg-bg/80 transition-opacity duration-300 ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
          <Dialog.Popup
            data-cursor-zone
            className="fixed top-[14vh] left-1/2 z-[86] flex w-[min(640px,calc(100vw-40px))] -translate-x-1/2 flex-col overflow-hidden rounded-img border border-line-2 bg-surface transition-[opacity,translate] duration-300 ease-out data-[ending-style]:translate-y-1 data-[ending-style]:opacity-0 data-[starting-style]:translate-y-2 data-[starting-style]:opacity-0"
          >
            <Dialog.Title className="sr-only">Command palette</Dialog.Title>
            <PaletteBody
              close={(then) => {
                afterClose.current = then ?? null
                setOpen(false)
              }}
            />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </PaletteContext.Provider>
  )
}

function PaletteBody({ close }: { close: (then?: () => void) => void }) {
  const listId = useId()
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)
  const [copied, setCopied] = useState(false)

  const router = useRouter()
  const goToSection = useGoToSection()
  const { mode, setMode } = useMode()

  const copyEmail = useCallback(() => {
    navigator.clipboard
      .writeText(site.email)
      .then(() => {
        setCopied(true)
        window.setTimeout(() => close(), 900)
      })
      .catch(() => {
        window.location.href = `mailto:${site.email}`
      })
  }, [close])

  const commands = useMemo<Command[]>(() => {
    const nextMode = mode === "day" ? "night" : "day"
    return [
      {
        id: "top",
        label: "Top of the page",
        group: "Sections",
        meta: "00",
        keywords: "home hero start",
        timing: "close-first",
        run: () => goToSection(null),
      },
      ...sections.map<Command>((section) => ({
        id: `section-${section.id}`,
        label: section.title,
        group: "Sections",
        meta: section.index,
        keywords: section.label,
        timing: "close-first",
        run: () => goToSection(section.id),
      })),
      ...projects.map<Command>((project) => ({
        id: `project-${project.slug}`,
        label: project.title,
        group: "Projects",
        meta: String(project.year),
        keywords: `${project.subtitle} ${project.stack.join(" ")} ${project.tags.join(" ")}`,
        timing: "close-first",
        run: () => router.push(`/work/${project.slug}`),
      })),
      ...toolbox.flatMap((group) =>
        group.items.map<Command>((item) => ({
          id: `skill-${item}`,
          label: item,
          group: "Skills",
          meta: group.name,
          timing: "close-first",
          searchOnly: true,
          run: () => {
            requestToolboxSearch(item)
            goToSection("toolbox")
          },
        }))
      ),
      {
        id: "copy-email",
        label: copied ? "Copied to clipboard" : "Copy email address",
        group: "Actions",
        meta: site.email,
        keywords: "contact mail",
        timing: "now",
        run: copyEmail,
      },
      {
        id: "mode",
        label: `Switch to ${nextMode} mode`,
        group: "Actions",
        keywords: "theme dark light night day colour color",
        timing: "close-first",
        run: () => setMode(nextMode),
      },
      {
        id: "resume",
        label: "Open résumé",
        group: "Actions",
        meta: "PDF",
        keywords: "cv resume download",
        timing: "now",
        run: () => window.open(site.links.resume, "_blank", "noopener"),
      },
      {
        id: "github",
        label: "GitHub",
        group: "Elsewhere",
        meta: "↗",
        keywords: "code repos",
        timing: "now",
        run: () => window.open(site.links.github, "_blank", "noopener"),
      },
      {
        id: "linkedin",
        label: "LinkedIn",
        group: "Elsewhere",
        meta: "↗",
        timing: "now",
        run: () => window.open(site.links.linkedin, "_blank", "noopener"),
      },
    ]
  }, [copied, copyEmail, goToSection, mode, router, setMode])

  const results = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
    const matches = commands.filter((command) => {
      if (command.searchOnly && terms.length === 0) return false
      const haystack = `${command.label} ${command.group} ${command.keywords ?? ""}`.toLowerCase()
      return terms.every((term) => haystack.includes(term))
    })
    return matches.sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group))
  }, [commands, query])

  const activeIndex = results.length === 0 ? -1 : Math.min(active, results.length - 1)
  const activeCommand = activeIndex >= 0 ? results[activeIndex] : undefined
  const optionId = (command: Command) => `${listId}-${command.id}`

  const runCommand = (command: Command) => {
    if (command.timing === "close-first") {
      close(command.run)
      return
    }
    command.run()
    if (command.id !== "copy-email") close()
  }

  const moveTo = (index: number) => {
    setActive(index)
    const command = results[index]
    if (!command) return
    document.getElementById(optionId(command))?.scrollIntoView({ block: "nearest" })
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return
    if (event.key === "ArrowDown") {
      event.preventDefault()
      moveTo((activeIndex + 1) % results.length)
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      moveTo((activeIndex - 1 + results.length) % results.length)
    } else if (event.key === "Home") {
      event.preventDefault()
      moveTo(0)
    } else if (event.key === "End") {
      event.preventDefault()
      moveTo(results.length - 1)
    } else if (event.key === "Enter" && activeCommand) {
      event.preventDefault()
      runCommand(activeCommand)
    }
  }

  return (
    <>
      <div className="flex items-center gap-4 border-b border-line px-5">
        <input
          type="text"
          role="combobox"
          aria-expanded
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeCommand ? optionId(activeCommand) : undefined}
          aria-label="Search sections, projects, skills and actions"
          placeholder="Jump to…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoComplete="off"
          className="h-14 min-w-0 flex-1 bg-transparent text-[17px] text-fg placeholder:text-muted focus-visible:outline-none"
        />
        <kbd className="type-label shrink-0 text-muted">Esc</kbd>
      </div>

      <div
        id={listId}
        role="listbox"
        aria-label="Results"
        data-lenis-prevent
        className="max-h-[min(52vh,440px)] overflow-y-auto overscroll-contain p-2"
      >
        {results.length === 0 && (
          <p className="px-3 py-6 text-[15px] text-muted">No matches for “{query}”.</p>
        )}
        {results.map((command, index) => {
          const showGroup = results[index - 1]?.group !== command.group
          const selected = index === activeIndex
          return (
            <div key={command.id}>
              {showGroup && (
                <p aria-hidden className="type-label px-3 pt-3 pb-2 text-muted">
                  {command.group}
                </p>
              )}
              <div
                id={optionId(command)}
                role="option"
                aria-selected={selected}
                data-cursor=""
                onPointerMove={() => {
                  if (!selected) setActive(index)
                }}
                onClick={() => runCommand(command)}
                className={cn(
                  "flex h-11 cursor-pointer items-center justify-between gap-4 rounded-[3px] px-3 text-[15px] text-fg-2 select-none",
                  selected && "bg-bg text-fg"
                )}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden
                    className={cn(
                      "size-1.5 shrink-0 rounded-full bg-acc transition-opacity duration-200",
                      selected ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <span className="truncate">{command.label}</span>
                </span>
                {command.meta && (
                  <span className="type-label shrink-0 truncate text-muted">{command.meta}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="type-label flex items-center gap-5 border-t border-line px-5 py-3 text-muted">
        <span>↑↓ Move</span>
        <span>↵ Select</span>
        <span>Esc Close</span>
      </div>

      <p aria-live="polite" className="sr-only">
        {copied ? "Email address copied to clipboard" : ""}
      </p>
    </>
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
