import type { Metadata } from "next"
import type { ReactNode } from "react"

import { CursorDot, CursorRing } from "@/components/effects/cursor-visual"
import { ThemeSwitch } from "@/components/layout/theme-switch"
import { LogoMark } from "@/components/ui/logo-mark"
import { Pill } from "@/components/ui/pill"
import { Accent, SectionHeader } from "@/components/ui/section-header"
import { TextLink } from "@/components/ui/text-link"
import { metrics, site } from "@/content/site"
import { contrastRatio } from "@/lib/contrast"
import { ease, tokenNames, tokenRoles, tokens, type Mode, type TokenName } from "@/lib/tokens"

export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false, follow: false },
}

const modes: Mode[] = ["night", "day"]
const textTokens: TokenName[] = ["--fg", "--fg-2", "--muted", "--acc", "--acc-ink"]

export default function StyleguidePage() {
  return (
    <main id="main" tabIndex={-1} className="shell pb-section focus-visible:outline-none">
      <div className="pt-36 pb-24 md:pt-44">
        <SectionHeader index="00" label="Styleguide" count={8} />
        <h1 className="type-title mt-10 text-fg">
          Night <Accent>Shift</Accent>
        </h1>
        <p className="type-body mt-6 max-w-[56ch]">
          Tokens, type and components for both modes. Switch with the control above — the
          circular reveal starts at the switch.
        </p>
      </div>

      <Block index="01" label="Colour" spec="Tokens only — never a hard-coded colour in a component.">
        <ColourTable />
      </Block>

      <Block
        index="02"
        label="Type"
        spec="Geist Sans (UI, body) · Instrument Serif italic (one accent per title) · Geist Mono (labels)"
      >
        <div className="flex flex-col gap-16">
          <Specimen spec="Hero name · Geist 600 · clamp(64px, 11.8vw, 176px) · −0.055em / 0.88">
            <p className="type-hero text-fg">
              {site.firstName}{" "}
              <span className="serif-accent text-[1.1em] text-acc">{site.lastName}</span>
            </p>
          </Specimen>
          <Specimen spec="Section title · Geist 500 · clamp(40px, 5vw, 72px) · −0.04em">
            <p className="type-title max-w-[18ch] text-fg">
              Things I’ve shipped, <Accent>and what they proved.</Accent>
            </p>
          </Specimen>
          <Specimen spec="Statement · Geist 400 · 28–40px · −0.03em">
            <p className="type-statement max-w-[28ch] text-fg">
              I build full-stack web apps, REST APIs and the data pipelines{" "}
              <Accent>behind</Accent> them.
            </p>
          </Specimen>
          <Specimen spec="Body · Geist 400 · 18–20px / 1.5 · --fg-2">
            <p className="type-body max-w-[60ch]">{site.heroParagraph}</p>
          </Specimen>
          <Specimen spec="Metric · Geist 300 · 54px · tabular-nums · unit in --acc">
            <div className="grid max-w-3xl gap-8 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line">
              {metrics.map((metric) => (
                <div key={metric.label} className="sm:px-6 sm:first:pl-0">
                  <p className="type-metric text-fg">
                    {metric.value.toFixed(metric.decimals)}
                    {metric.unit && <span className="text-acc">{metric.unit}</span>}
                  </p>
                  <p className="mt-3 text-sm leading-snug text-muted">{metric.label}</p>
                </div>
              ))}
            </div>
          </Specimen>
          <Specimen spec="Label · Geist Mono 12px · uppercase · 0.04em">
            <p className="type-label flex items-center gap-2.5 text-fg-2">
              <span aria-hidden className="size-1.5 rounded-full bg-acc" />
              {site.location.city}, {site.location.region} — {site.location.coordinates}
            </p>
            <p className="type-label mt-3 text-acc-ink">{site.role}</p>
          </Specimen>
        </div>
      </Block>

      <Block
        index="03"
        label="Buttons"
        spec="Pills, radius 999px. Solid: --acc-ink fill wipes up on hover. Ghost: --fg ring fades in."
      >
        <div className="flex flex-col gap-10">
          <div className="flex flex-wrap items-center gap-3">
            <Pill arrow="→">See selected work</Pill>
            <Pill variant="ghost">Get in touch</Pill>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Pill size="sm" variant="ghost" href={site.links.resume} arrow="↗">
              Résumé
            </Pill>
            <Pill size="sm" arrow="→">
              Next case study
            </Pill>
          </div>
          <p className="type-label text-muted">Tab through these to see the --acc focus ring.</p>
        </div>
      </Block>

      <Block index="04" label="Links" spec="Hairline underline at rest; a solid line wipes in on hover.">
        <p className="type-body max-w-[60ch]">
          Code lives on <TextLink href={site.links.github} arrow="↗">GitHub</TextLink>, the
          longer version is on <TextLink href={site.links.linkedin} arrow="↗">LinkedIn</TextLink>,
          and the one-page version is the{" "}
          <TextLink href={site.links.resume} arrow="↓">
            résumé
          </TextLink>
          .
        </p>
      </Block>

      <Block
        index="05"
        label="Section header"
        spec="Mono label + hairline that fills the row + mono count. Left-aligned, never centred."
      >
        <SectionHeader index="01" label="Selected work" count={4} />
        <p className="type-title mt-10 max-w-[18ch] text-fg">
          Things I’ve shipped, <Accent>and what they proved.</Accent>
        </p>
      </Block>

      <Block
        index="06"
        label="Cursor"
        spec="pointer: fine only. 8px dot grows into a 64px ring: filled when it carries a label, an outline over small nav controls."
      >
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-img border border-line bg-line sm:grid-cols-5">
          {(
            [
              ["Default", null],
              ["Nav control", ""],
              ["Project", "View"],
              ["Link", "Open"],
              ["Email", "Copy"],
            ] as const
          ).map(([name, label]) => (
            <div
              key={name}
              className="flex h-40 flex-col items-center justify-center gap-5 bg-bg last:col-span-2 sm:last:col-span-1"
            >
              {label === null ? <CursorDot /> : <CursorRing label={label} />}
              <span className="type-label text-muted">{name}</span>
            </div>
          ))}
        </div>
      </Block>

      <Block
        index="07"
        label="Mode"
        spec="Night is the default. First visit follows the system; a click is remembered."
      >
        <div className="flex flex-wrap items-center gap-10">
          <ThemeSwitch />
          <LogoMark />
          <p className="type-label text-muted">
            Reveal: {ease.inOut} · 750ms · fallback crossfade 400ms
          </p>
        </div>
      </Block>

      <Block
        index="08"
        label="Atmosphere"
        spec="Fixed grain (4% Night / 3% Day) + vignette. --glow is the hero fallback without WebGL."
      >
        <div
          className="relative h-56 overflow-hidden rounded-img border border-line"
          style={{
            background: "radial-gradient(55% 75% at 72% 42%, var(--glow), transparent 70%)",
          }}
        >
          <p className="type-label absolute bottom-5 left-5 text-muted">--glow fallback</p>
        </div>
        <p className="type-label mt-6 text-muted">
          Motion: out {ease.out} · in-out {ease.inOut} · hover 200–400ms · reveals 600–900ms
        </p>
      </Block>
    </main>
  )
}

function Block({
  index,
  label,
  spec,
  children,
}: {
  index: string
  label: string
  spec: string
  children: ReactNode
}) {
  const id = `sg-${index}`
  return (
    <section aria-labelledby={id} className="grid gap-8 border-t border-line py-16 lg:grid-cols-12">
      <div className="lg:col-span-3">
        <h2 id={id} className="type-label text-fg">
          <span className="text-muted">{index} — </span>
          {label}
        </h2>
        <p className="mt-3 max-w-[32ch] text-sm leading-relaxed text-muted">{spec}</p>
      </div>
      <div className="min-w-0 lg:col-span-9">{children}</div>
    </section>
  )
}

function Specimen({ spec, children }: { spec: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="type-label mb-5 text-muted">{spec}</p>
      {children}
    </div>
  )
}

function ColourTable() {
  return (
    <div>
      <div
        aria-hidden
        className="type-label hidden pb-4 text-muted md:grid md:grid-cols-[1.1fr_1fr_1fr] md:gap-3"
      >
        <span>Token</span>
        <span>Night</span>
        <span>Day</span>
      </div>
      <ul aria-label="Colour tokens in Night and Day modes">
        {tokenNames.map((name) => (
          <li
            key={name}
            className="grid grid-cols-2 gap-x-3 gap-y-3 border-t border-line py-3 md:grid-cols-[1.1fr_1fr_1fr] md:items-center"
          >
            <div className="col-span-2 md:col-span-1">
              <code className="type-label normal-case text-fg">{name}</code>
              <p className="mt-1 text-sm text-muted">{tokenRoles[name]}</p>
            </div>
            {modes.map((mode) => (
              <div
                key={mode}
                data-theme={mode}
                className="flex min-w-0 items-center gap-3 rounded-img bg-bg px-3 py-3"
              >
                <span
                  aria-hidden
                  className="size-8 shrink-0 rounded-img border border-line"
                  style={{ background: `var(${name})` }}
                />
                <div className="min-w-0">
                  <p className="type-label text-[10px] text-muted md:sr-only">{mode}</p>
                  <p className="type-label normal-case break-all text-fg">{tokens[mode][name]}</p>
                  <ContrastNote mode={mode} name={name} />
                </div>
              </div>
            ))}
          </li>
        ))}
      </ul>
    </div>
  )
}

function ContrastNote({ mode, name }: { mode: Mode; name: TokenName }) {
  let ratio: number | undefined
  let against = "--bg"
  if (textTokens.includes(name)) {
    ratio = contrastRatio(tokens[mode][name], tokens[mode]["--bg"])
  } else if (name === "--btn-fg") {
    ratio = contrastRatio(tokens[mode]["--btn-fg"], tokens[mode]["--btn-bg"])
    against = "--btn-bg"
  }
  if (ratio === undefined) return null

  const grade = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA large only" : "fails"
  return (
    <p className="mt-1 text-xs text-muted">
      {ratio.toFixed(2)}:1 on {against} · {grade}
    </p>
  )
}
