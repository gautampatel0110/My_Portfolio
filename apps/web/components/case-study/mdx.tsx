import type { ComponentPropsWithoutRef, ReactNode } from "react"
import Image from "next/image"
import { cn } from "@workspace/ui/lib/utils"

import { TextLink } from "@/components/ui/text-link"
import { caseSection, caseSections, type CaseSectionId } from "@/lib/case-study"

/*
 * The building blocks case-study MDX files use (registered globally in
 * mdx-components.tsx, so the .mdx files need no imports). Facts only: every
 * number in a case study comes from the project's README or results files.
 */

/** One of the five fixed parts of a case study: mono number, title, then the text. */
export function Section({
  id,
  title,
  children,
}: {
  id: CaseSectionId
  /** Override the standard title, e.g. "What we built" for team work. */
  title?: string
  children: ReactNode
}) {
  const section = caseSection(id)
  const headingId = `${id}-title`
  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-28 border-t border-line pt-8 md:pt-10">
      <p data-reveal="fade" aria-hidden className="type-label text-muted tabular-nums">
        <span className="text-acc-ink">{section.number}</span> / {String(caseSections.length).padStart(2, "0")}
      </p>
      <h2
        id={headingId}
        data-reveal="lines"
        className="type-statement mt-4 max-w-[22ch] text-fg"
      >
        {title ?? section.title}
      </h2>
      <div className="case-prose mt-8 md:mt-10">{children}</div>
    </section>
  )
}

/** A figure from the project: framed, captioned, with its source credited. */
export function Figure({
  src,
  width,
  height,
  alt,
  caption,
  credit,
  tall = false,
}: {
  src: string
  width: number
  height: number
  alt: string
  caption: string
  credit?: string
  /** Portrait screenshots are capped in height and cropped from the top. */
  tall?: boolean
}) {
  return (
    <figure data-reveal="rise" className="case-wide my-12 md:my-16">
      <div
        className={cn(
          "overflow-hidden rounded-img border border-line bg-surface",
          tall && "max-h-[min(80vh,900px)]"
        )}
      >
        <Image
          src={src}
          width={width}
          height={height}
          alt={alt}
          sizes="(min-width: 1440px) 960px, (min-width: 1024px) 66vw, 100vw"
          className="block h-auto w-full"
        />
      </div>
      <figcaption className="mt-4 flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-6">
        <span className="text-[15px] leading-[1.5] text-fg-2">{caption}</span>
        {credit ? <span className="type-label shrink-0 text-muted">{credit}</span> : null}
      </figcaption>
    </figure>
  )
}

/** Big real numbers, split by hairlines like the hero metrics. */
export function Stats({ items }: { items: { value: string; label: string }[] }) {
  return (
    <dl data-reveal="rise" className="case-wide my-10 grid grid-cols-1 border-y border-line sm:grid-cols-3">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex flex-col-reverse gap-3 border-line py-6 not-last:border-b sm:px-6 sm:not-last:border-r sm:not-last:border-b-0 sm:first:pl-0"
        >
          <dt className="type-label max-w-[28ch] text-muted">{item.label}</dt>
          <dd className="text-[clamp(36px,1.6rem+1.4vw,54px)] leading-none font-light tracking-[-0.04em] text-acc tabular-nums">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** A results table; `highlight` marks the row that is the project's own result. */
export function Table({
  caption,
  head,
  rows,
  highlight,
}: {
  caption: string
  head: string[]
  rows: string[][]
  highlight?: number
}) {
  return (
    <figure data-reveal="rise" className="case-wide my-10">
      {/* Scrolls sideways on narrow screens instead of squashing the numbers. */}
      <div
        role="region"
        aria-label={caption}
        tabIndex={0}
        className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-acc"
      >
        <table className="w-full min-w-[560px] border-collapse text-left tabular-nums">
          <thead>
            <tr className="border-b border-line-2">
              {head.map((cell, i) => (
                <th
                  key={cell}
                  scope="col"
                  className={cn("type-label py-3 pr-4 font-normal text-muted", i > 0 && "text-right")}
                >
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={row[0]} className="border-b border-line">
                {row.map((cell, i) =>
                  i === 0 ? (
                    <th
                      key={i}
                      scope="row"
                      className={cn(
                        "py-3.5 pr-4 text-[16px] font-normal",
                        r === highlight ? "text-fg" : "text-fg-2"
                      )}
                    >
                      {r === highlight ? (
                        <span aria-hidden className="mr-2.5 inline-block size-1.5 -translate-y-0.5 rounded-full bg-acc" />
                      ) : null}
                      {cell}
                    </th>
                  ) : (
                    <td
                      key={i}
                      className={cn(
                        "py-3.5 pr-4 text-right text-[16px]",
                        r === highlight ? "text-fg" : "text-fg-2"
                      )}
                    >
                      {cell}
                    </td>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="type-label mt-4 text-muted">{caption}</figcaption>
    </figure>
  )
}

/** Key decisions: a numbered list, each a short title and why. */
export function Decisions({ children }: { children: ReactNode }) {
  return <ol className="case-decisions border-t border-line">{children}</ol>
}

export function Decision({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li
      data-reveal="rise"
      className="case-decision grid gap-2 border-b border-line py-6 md:grid-cols-[3rem_minmax(0,1fr)] md:gap-x-6"
    >
      <span aria-hidden className="type-label pt-1.5 text-muted tabular-nums before:content-[counter(decision,decimal-leading-zero)]" />
      <div>
        <h3 className="text-[20px] leading-[1.3] font-medium tracking-[-0.015em] text-fg">{title}</h3>
        <div className="mt-2 text-[16px] leading-[1.6] text-fg-2 [&>p+p]:mt-3">{children}</div>
      </div>
    </li>
  )
}

/** Something only Gautam can fill in. Visible on purpose (brief §0: never invent). */
export function Todo({ children }: { children: ReactNode }) {
  return (
    <p className="type-label my-6 border border-dashed border-line-2 px-5 py-4 leading-[1.6] text-muted">
      <span className="text-acc-ink">TODO — </span>
      {children}
    </p>
  )
}

/* ── Markdown elements ──────────────────────────────────────── */

export const proseComponents = {
  a: ({ href = "", children }: ComponentPropsWithoutRef<"a">) => (
    <TextLink href={href} arrow={/^https?:/.test(href) ? "↗" : undefined}>
      {children}
    </TextLink>
  ),
  code: ({ children }: ComponentPropsWithoutRef<"code">) => (
    <code className="rounded-[3px] border border-line px-1.5 py-0.5 font-mono text-[0.85em] text-fg">
      {children}
    </code>
  ),
}
