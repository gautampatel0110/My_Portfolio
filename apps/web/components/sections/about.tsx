import type { CSSProperties } from "react"
import Image from "next/image"

import { Accent, SectionHeader } from "@/components/ui/section-header"
import { copy, education, now, portrait, sectionMeta, site } from "@/content/site"

const meta = sectionMeta("about")

/**
 * 03 — About: two asymmetric columns. The portrait (or a placeholder until it
 * exists) wipes in and drifts with a slow parallax; the statement's words
 * brighten in reading order as it scrolls up (both CSS scroll timelines).
 */
export function About() {
  return (
    <section id={meta.id} aria-labelledby="about-title" className="cv-auto shell py-section [--cv-h:1640px] lg:[--cv-h:870px]">
      <SectionHeader index={meta.index} label={meta.title} />

      <div className="mt-12 grid gap-14 md:mt-16 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-5 lg:col-span-4">
          <Portrait />
        </div>

        <div className="md:col-span-7 lg:col-start-6">
          <Statement />

          <div data-reveal="rise" className="type-body mt-10 flex max-w-[60ch] flex-col gap-5 text-fg-2">
            {copy.aboutParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-16 grid gap-14 lg:mt-20 xl:grid-cols-2 xl:gap-x-6">
            <Education />
            <Now />
          </div>
        </div>
      </div>
    </section>
  )
}

/** Word spans with their position in reading order (0 → 1) for the scroll reveal. */
function Statement() {
  const { lead, accent, after } = copy.aboutStatement
  const parts = [
    { words: lead.split(" "), accent: false },
    { words: accent.split(" "), accent: true },
    { words: (after ?? "").split(" ").filter(Boolean), accent: false },
  ]
  const total = parts.reduce((sum, part) => sum + part.words.length, 0)
  let n = 0
  const word = (text: string) => {
    const style = { "--w": total > 1 ? n++ / (total - 1) : 0 } as CSSProperties
    return (
      <span className="statement-word" style={style}>
        {text}
      </span>
    )
  }

  return (
    <h2 id="about-title" className="statement type-statement max-w-[22ch] text-fg">
      {parts.map((part, p) => {
        const words = part.words.map((text, i) => (
          <span key={`${p}-${i}`}>
            {i > 0 ? " " : null}
            {word(text)}
          </span>
        ))
        if (part.words.length === 0) return null
        return (
          <span key={p}>
            {p > 0 ? " " : null}
            {part.accent ? <Accent>{words}</Accent> : words}
          </span>
        )
      })}
    </h2>
  )
}

function Portrait() {
  return (
    <figure
      data-reveal="wipe"
      className="relative aspect-[4/5] w-full max-w-[360px] overflow-clip rounded-img border border-line bg-surface md:max-w-none"
    >
      {portrait ? (
        <div className="portrait-parallax absolute inset-x-0 -inset-y-[6%]">
          <div className="reveal-zoom relative size-full">
            <Image
              src={portrait.src}
              width={portrait.width}
              height={portrait.height}
              alt={portrait.alt}
              sizes="(min-width: 1024px) 30vw, 360px"
              className="size-full object-cover"
            />
          </div>
        </div>
      ) : (
        <div className="reveal-zoom flex size-full flex-col justify-between p-6">
          <p className="type-label flex justify-between text-muted">
            <span>Portrait</span>
            <span>4 : 5</span>
          </p>
          <p aria-hidden className="portrait-parallax flex items-baseline gap-1.5 text-fg">
            <span className="serif-accent text-[clamp(96px,11vw,168px)] leading-none">gp</span>
            <span className="block size-3 rounded-full bg-acc" />
          </p>
          <p className="type-label text-acc-ink">
            TODO — add /public/images/portrait.jpg
            <span className="mt-1 block text-muted">{site.location.coordinates}</span>
          </p>
        </div>
      )}
    </figure>
  )
}

function Education() {
  return (
    <div data-reveal="rise">
      <h3 className="type-label text-muted">Education</h3>
      <ul className="mt-5 border-t border-line">
        {education.map((degree) => (
          <li key={degree.degree} className="border-b border-line py-5">
            <p className="text-[17px] leading-[1.4] text-fg">{degree.degree}</p>
            <p className="mt-1 text-[15px] text-fg-2">{degree.school}</p>
            <p className="type-label mt-3 text-muted tabular-nums">{degree.period}</p>
            {degree.note && <p className="mt-2 text-[15px] leading-[1.45] text-fg-2">{degree.note}</p>}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Now() {
  return (
    <div data-reveal="rise">
      <h3 className="type-label text-muted">Now</h3>
      {now.length > 0 ? (
        <ul className="mt-5 border-t border-line">
          {now.map((item) => (
            <li key={item.label} className="grid grid-cols-[88px_1fr] items-baseline gap-x-4 border-b border-line py-4">
              <span className="type-label text-muted">{item.label}</span>
              <span className="text-[17px] leading-[1.4] text-fg-2">{item.text}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="type-label mt-5 border-t border-line pt-5 text-acc-ink">
          TODO — the “Now” list: hobbies and what I’m working on
        </p>
      )}
    </div>
  )
}
