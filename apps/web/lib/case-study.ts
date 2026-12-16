import { projects, type Project } from "@/content/site"

/** Every case study tells the same five-part story, in this order. */
export const caseSections = [
  { id: "problem", title: "Problem" },
  { id: "built", title: "What I built" },
  { id: "decisions", title: "Key decisions" },
  { id: "result", title: "Result" },
  { id: "next", title: "What I’d do next" },
] as const

export type CaseSectionId = (typeof caseSections)[number]["id"]

export function caseSection(id: CaseSectionId) {
  const index = caseSections.findIndex((section) => section.id === id)
  return { ...caseSections[index]!, number: String(index + 1).padStart(2, "0") }
}

export function findProject(slug: string): { project: Project; index: number } | null {
  const index = projects.findIndex((project) => project.slug === slug)
  return index === -1 ? null : { project: projects[index]!, index }
}

/** The case study after this one, wrapping to the first. */
export function nextProject(index: number): { project: Project; index: number } {
  const next = (index + 1) % projects.length
  return { project: projects[next]!, index: next }
}

/** Shared view-transition name: a work-index title morphs into the case-study title. */
export const titleTransitionName = (slug: string) => `work-title-${slug}`

export const projectNumber = (index: number) => String(index + 1).padStart(2, "0")
