import type { Metadata } from "next"

import { HeroLight } from "@/components/hero/hero-light"
import { Accent } from "@/components/ui/section-header"
import { Pill } from "@/components/ui/pill"
import { TextLink } from "@/components/ui/text-link"
import { site } from "@/content/site"

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
}

/**
 * 404 — the hero's light, calmer: dimmed to half strength and pooled low, so
 * the page reads as a street whose light has gone out. One line, one way home.
 */
export default function NotFound() {
  const { city, coordinates } = site.location

  return (
    <main id="main" tabIndex={-1} className="focus-visible:outline-none">
      <section
        aria-labelledby="not-found-title"
        className="relative isolate flex min-h-[max(100svh,640px)] flex-col overflow-x-clip"
      >
        <HeroLight className="-z-10 opacity-50" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[45%] bg-linear-to-b from-transparent to-bg"
        />

        <div className="shell flex flex-1 flex-col justify-end pt-[120px] pb-16 md:pb-24">
          <p className="enter-fade type-label flex items-center gap-3 text-muted-lit [--delay:0.2s]">
            {/* The lamp is out: a hollow dot instead of the hero's pulsing amber one. */}
            <span aria-hidden className="size-2 rounded-full border border-line-2" />
            <span>
              404 — {city}, {coordinates}
            </span>
          </p>
          <h1
            id="not-found-title"
            className="enter-rise type-display mt-6 max-w-[12ch] text-fg [--delay:0.3s]"
          >
            This street light is <Accent className="text-acc">out.</Accent>
          </h1>
          <p className="enter-rise type-body mt-8 max-w-[40ch] text-fg-2 [--delay:0.5s]">
            The page you were looking for isn’t here. It may have moved, or the link has a typo.
          </p>
          <div className="enter-rise mt-10 flex flex-wrap items-center gap-x-8 gap-y-5 [--delay:0.6s]">
            <Pill href="/" arrow="→">
              Back to the homepage
            </Pill>
            <TextLink href="/#work" arrow="→">
              See selected work
            </TextLink>
          </div>
        </div>
      </section>
    </main>
  )
}
