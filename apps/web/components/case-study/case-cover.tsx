import type { Project } from "@/content/site"
import { projectNumber } from "@/lib/case-study"

/**
 * The cover until Gautam adds a screenshot (brief §4): a quiet panel with the
 * project number set huge, lit from one corner by the --glow pool,
 * and the key metric in amber (or the stack, when there is no metric).
 * Decorative copy of facts already in the header, so it's hidden from
 * screen readers.
 */
export function CaseCover({ project, index }: { project: Project; index: number }) {
  const metric = project.keyMetric
  return (
    <div className="shell mt-12 md:mt-16">
      <div
        aria-hidden
        data-reveal="wipe"
        className="relative isolate aspect-[4/5] overflow-hidden rounded-img border border-line bg-surface sm:aspect-[16/10] lg:aspect-[16/7]"
      >
        <div className="reveal-zoom absolute inset-0">
          <div className="case-cover-light absolute inset-0" />
          <span className="absolute -bottom-[0.2em] -left-[0.06em] text-[clamp(180px,34vw,520px)] leading-none font-extralight tracking-[-0.07em] text-fg opacity-[0.07] tabular-nums select-none">
            {projectNumber(index)}
          </span>
        </div>

        <div className="relative flex h-full flex-col justify-between p-6 md:p-10">
          <p className="type-label flex items-center gap-3 text-muted">
            <span className="size-1.5 rounded-full bg-acc" />
            {project.context}
          </p>
          <div className="ml-auto max-w-[min(100%,26rem)] text-right">
            {metric ? (
              <>
                <p className="text-[clamp(56px,3rem+4vw,128px)] leading-[0.9] font-light tracking-[-0.05em] text-acc tabular-nums">
                  {metric.value}
                </p>
                <p className="type-label mt-4 text-fg-2">{metric.label}</p>
              </>
            ) : (
              <>
                <p className="type-label text-muted">Built with</p>
                <p className="mt-3 text-[clamp(22px,1rem+1vw,32px)] leading-[1.25] tracking-[-0.02em] text-fg">
                  {project.stack.join(" · ")}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
