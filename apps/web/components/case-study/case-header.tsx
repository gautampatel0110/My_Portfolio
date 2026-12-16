import { ViewTransition } from "react"
import Link from "next/link"

import { TextLink } from "@/components/ui/text-link"
import { projects, type Project } from "@/content/site"
import { projectNumber, titleTransitionName } from "@/lib/case-study"

/**
 * Case-study header: back link, mono kicker, the title (~140px; the work-index
 * title morphs into it), the one-liner, and a meta row of year · role · team ·
 * stack · links split by hairlines.
 */
export function CaseHeader({ project, index }: { project: Project; index: number }) {
  const meta: { label: string; value: React.ReactNode }[] = [
    { label: "Year", value: project.period },
    {
      label: "Role",
      value: project.role ?? <span className="type-label text-acc-ink">TODO — my role</span>,
    },
    { label: "Team", value: project.team ?? project.context },
    { label: "Stack", value: project.stack.join(" · ") },
    {
      label: "Links",
      value: project.repo ? (
        <span className="flex flex-col items-start gap-1">
          <TextLink href={project.repo} arrow="↗">
            Code on GitHub
          </TextLink>
          {project.repoNote ? <span className="type-label text-muted">{project.repoNote}</span> : null}
        </span>
      ) : (
        <span className="text-muted">No public repo</span>
      ),
    },
  ]

  return (
    <header className="shell pt-[clamp(120px,17vh,176px)]">
      <div className="type-label flex items-center gap-4 text-muted">
        <Link
          href="/#work"
          transitionTypes={["nav-back"]}
          className="group/back inline-flex items-center gap-2 text-fg-2 transition-colors duration-300 hover:text-fg"
        >
          <span aria-hidden className="inline-block transition-transform duration-300 ease-out group-hover/back:-translate-x-1">
            ←
          </span>
          All work
        </Link>
        <span aria-hidden className="h-px min-w-8 flex-1 bg-line" />
        <p className="shrink-0 tabular-nums">
          Case study <span className="text-fg">{projectNumber(index)}</span> / {projectNumber(projects.length - 1)}
        </p>
      </div>

      <h1 id="case-title" className="type-display mt-[clamp(40px,8vh,88px)] max-w-[14ch] text-fg">
        <ViewTransition name={titleTransitionName(project.slug)} share="morph" default="none">
          <span className="inline-block">{project.title}</span>
        </ViewTransition>
      </h1>
      <p className="enter-rise type-statement mt-6 max-w-[30ch] text-fg-2 [--delay:0.15s] md:mt-8">
        {project.subtitle}. <span className="text-muted">{project.summary}</span>
      </p>

      <dl className="enter-rise mt-12 grid grid-cols-2 border-t border-line [--delay:0.25s] md:mt-16 md:grid-cols-6 lg:grid-cols-12">
        {meta.map((item, i) => (
          <div
            key={item.label}
            className={
              "border-b border-line py-5 pr-4 md:border-b-0 md:py-6 " +
              (i === 3
                ? "col-span-2 md:col-span-3 lg:col-span-4"
                : i === 4
                  ? "col-span-2 md:col-span-3 lg:col-span-2"
                  : "md:col-span-2")
            }
          >
            <dt className="type-label text-muted">{item.label}</dt>
            <dd className="mt-2 text-[15px] leading-[1.5] text-fg-2">{item.value}</dd>
          </div>
        ))}
      </dl>
    </header>
  )
}
