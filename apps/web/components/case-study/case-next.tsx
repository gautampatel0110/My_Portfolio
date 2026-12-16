import { ViewTransition } from "react"
import Link from "next/link"

import type { Project } from "@/content/site"
import { projectNumber, titleTransitionName } from "@/lib/case-study"

/**
 * The big "Next case study" link closing every case study. Its title shares a
 * view-transition name with the next page's h1, so following it lifts the
 * title into place. Hover: the lamp line sweeps the top hairline and the
 * arrow moves on.
 */
export function CaseNext({ project, index }: { project: Project; index: number }) {
  return (
    <nav aria-label="Next case study" className="shell mt-[clamp(96px,14vw,200px)]">
      <Link
        href={`/work/${project.slug}`}
        transitionTypes={["nav-forward"]}
        data-cursor="Next"
        className="group/next relative block border-t border-line pt-8 pb-[clamp(72px,10vw,144px)] focus-visible:outline-none md:pt-10"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-px h-px origin-right scale-x-0 bg-acc transition-transform duration-700 ease-out group-hover/next:origin-left group-hover/next:scale-x-100 group-focus-visible/next:origin-left group-focus-visible/next:scale-x-100"
        />
        <span className="type-label flex justify-between text-muted">
          <span>Next case study</span>
          <span className="tabular-nums">{projectNumber(index)}</span>
        </span>
        <span className="mt-8 flex items-baseline gap-[0.25em] text-fg md:mt-12">
          <ViewTransition name={titleTransitionName(project.slug)} share="morph" default="none">
            <span className="type-display inline-block max-w-[14ch] group-focus-visible/next:underline group-focus-visible/next:decoration-acc group-focus-visible/next:decoration-2 group-focus-visible/next:underline-offset-8">
              {project.title}
            </span>
          </ViewTransition>
          <span
            aria-hidden
            className="type-display shrink-0 text-acc transition-transform duration-500 ease-out group-hover/next:translate-x-4"
          >
            →
          </span>
        </span>
        <span className="mt-6 block max-w-[44ch] text-[16px] leading-[1.5] text-fg-2">{project.summary}</span>
      </Link>
    </nav>
  )
}
