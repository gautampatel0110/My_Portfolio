import { experience, projects, toolbox, type Project, type Role } from "@/content/site"

/** Lower-case letters, digits, "+" and "#": "Node.js" → "nodejs", "CI/CD" → "cicd". */
export const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9+#]/g, "")

/**
 * The lower-case names a toolbox skill answers to. A combined skill such as
 * "MQTT/NATS streaming" also answers to its parts ("mqtt", "nats").
 */
function namesOf(skill: string): Set<string> {
  const whole = skill.toLowerCase()
  const names = new Set([whole])
  if (whole.includes("/")) {
    for (const part of whole.split("/")) {
      const first = part.trim().split(/\s+/)[0]
      if (first) names.add(first)
    }
  }
  return names
}

/**
 * Featured projects whose stack lists `skill` (case-insensitive). Built only
 * from the stacks in content/site.ts: no inferred matches.
 */
export function projectsUsing(skill: string): Project[] {
  const names = namesOf(skill)
  return projects.filter((project) => project.stack.some((item) => names.has(item.toLowerCase())))
}

/** Roles whose `tech` list names `skill` (case-insensitive). */
export function rolesUsing(skill: string): Role[] {
  const names = namesOf(skill)
  return experience.filter((role) => role.tech?.some((item) => names.has(item.toLowerCase())))
}

/** "HKRP Innovation Pvt. Ltd." → "HKRP Innovation". */
export const companyName = (role: Role) => role.company.replace(/\s+Pvt\.?\s+Ltd\.?$/i, "")

export const skillCount = toolbox.reduce((sum, group) => sum + group.items.length, 0)

export type ToolboxSearch = {
  /** Toolbox items that match, by their exact text. */
  hits: Set<string>
  /** Projects whose title or tags match; their stack lights up too. */
  projects: Project[]
  /** Matching stack items from projects and roles that the toolbox list doesn't name. */
  elsewhere: { name: string; projects: Project[]; roles: Role[] }[]
}

const known = new Set(toolbox.flatMap((group) => group.items.flatMap((item) => [...namesOf(item)])))

/**
 * Search the toolbox. A query matches a skill by name ("node" → Node.js), a
 * whole group by its name ("ml", "devops"), or a project by title or tag, which
 * lights up every skill in that project's stack ("lamplighter", "hackathon").
 * Group and project matches need two characters, so "a" doesn't match everything.
 */
export function searchToolbox(query: string): ToolboxSearch | null {
  const q = normalize(query)
  if (!q) return null
  const broad = q.length >= 2

  const matchedProjects = broad
    ? projects.filter((project) => [project.title, ...project.tags].some((text) => normalize(text).includes(q)))
    : []

  const hits = new Set<string>()
  for (const group of toolbox) {
    const groupHit = broad && normalize(group.name).includes(q)
    for (const item of group.items) {
      if (
        groupHit ||
        normalize(item).includes(q) ||
        projectsUsing(item).some((project) => matchedProjects.includes(project))
      ) {
        hits.add(item)
      }
    }
  }

  const extra = new Map<string, string>()
  if (broad) {
    const stackItems = [
      ...projects.flatMap((project) => project.stack),
      ...experience.flatMap((role) => role.tech ?? []),
    ]
    for (const name of stackItems) {
      const lower = name.toLowerCase()
      if (!known.has(lower) && !extra.has(lower) && normalize(name).includes(q)) extra.set(lower, name)
    }
  }

  return {
    hits,
    projects: matchedProjects,
    elsewhere: [...extra.values()].map((name) => ({
      name,
      projects: projectsUsing(name),
      roles: rolesUsing(name),
    })),
  }
}

/**
 * Hand a query to the toolbox search from elsewhere (the ⌘K palette). The
 * toolbox reads it when it mounts, or hears the event when it is already on
 * the page, so this works across a client navigation to "/".
 */
let pending: string | null = null
export const TOOLBOX_SEARCH_EVENT = "toolbox-search"

export function requestToolboxSearch(query: string) {
  pending = query
  window.dispatchEvent(new Event(TOOLBOX_SEARCH_EVENT))
}

export const peekToolboxSearch = () => pending

export function clearToolboxSearch() {
  pending = null
}
