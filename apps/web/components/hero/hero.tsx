import { ScrambleText } from "@/components/effects/scramble-text"
import { HeroActions } from "@/components/hero/hero-actions"
import { HeroLight } from "@/components/hero/hero-light"
import { Metrics } from "@/components/hero/metrics"
import { StackMarquee } from "@/components/hero/stack-marquee"
import { site } from "@/content/site"

/**
 * 01 Hero — 100svh (min 760px), content anchored bottom-left over the light.
 *
 * Load sequence (CSS, so it starts before JavaScript; delays via --delay):
 *   0.20s nav · 0.35s "Gautam" · 0.45s location · 0.55s "Patel"
 *   0.75s role (scramble) · 0.90s paragraph + CTAs · 1.10s metrics (count-up)
 *   1.20s stack marquee
 * Nothing blocks clicks, and a mode switch never replays it.
 */
export function Hero() {
  const { city, region, coordinates } = site.location

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[max(100svh,760px)] flex-col overflow-hidden"
    >
      <HeroLight className="-z-10" />

      <div className="shell flex flex-1 flex-col justify-end pt-[120px] pb-10 md:pb-12">
        <p className="enter-fade type-label flex items-center gap-3 text-muted-lit [--delay:0.45s]">
          <span aria-hidden className="pulse-dot" />
          <span>
            {city}, {region} — {coordinates}
          </span>
        </p>

        <h1 id="hero-title" className="type-hero mt-5 text-fg md:mt-6">
          <span className="hero-word [--delay:0.35s]">{site.firstName}</span>{" "}
          <span className="hero-word serif-accent text-[1.1em] text-acc [--delay:0.55s]">
            {site.lastName}
          </span>
        </h1>

        <p data-entrance className="enter-fade type-label mt-5 text-acc-ink [--delay:0.75s] md:mt-6">
          <ScrambleText text={site.role} />
        </p>

        <div className="mt-9 flex flex-col gap-7 lg:mt-10 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <p className="enter-rise type-body max-w-[44ch] text-fg-2 [--delay:0.9s]">
            {site.heroParagraph}
          </p>
          <div className="enter-rise shrink-0 [--delay:0.9s]">
            <HeroActions />
          </div>
        </div>

        <Metrics className="mt-12 lg:mt-14" />
      </div>

      <StackMarquee className="enter-fade border-t border-line py-4 [--delay:1.2s]" />
    </section>
  )
}
