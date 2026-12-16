import { BackToTop, PaletteHint } from "@/components/layout/footer-actions"
import { FooterMark } from "@/components/layout/footer-mark"
import { site } from "@/content/site"

// Evaluated when the page is prerendered, i.e. at build time.
const builtAt = new Date()

const dateLabel = new Intl.DateTimeFormat("en-CA", {
  timeZone: site.location.timeZone,
  day: "numeric",
  month: "short",
  year: "numeric",
}).format(builtAt)

const year = new Intl.DateTimeFormat("en-CA", {
  timeZone: site.location.timeZone,
  year: "numeric",
}).format(builtAt)

/**
 * The footer sits under the page like a stage under a curtain: it is sticky
 * at the bottom, behind the page (see app/layout.tsx), so the page slides up
 * off it at the end. Only on screens tall enough to show all of it, and not
 * under reduced motion (it is a kind of parallax); otherwise it scrolls normally.
 */
export function Footer() {
  const { city, region, coordinates } = site.location
  return (
    <footer className="relative z-0 [@media(min-height:640px)]:motion-safe:sticky [@media(min-height:640px)]:motion-safe:bottom-0">
      <div className="shell">
        <div className="flex flex-col gap-10 pt-20 pb-12 md:flex-row md:items-end md:justify-between md:gap-12 md:pt-28 md:pb-14">
          <FooterMark />
          <div className="type-label flex flex-col gap-2 text-muted md:items-end md:text-right">
            <p className="text-fg">{site.name}</p>
            <p>{site.role}</p>
            <p>
              {city}, {region} · {coordinates}
            </p>
          </div>
        </div>
        <div className="type-label flex flex-col gap-4 border-t border-line py-10 text-muted md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-8 md:gap-y-3 md:whitespace-nowrap">
          <p>
            © {year} {site.name}
          </p>
          <p>Designed and built in Calgary</p>
          <p>
            Last updated <time dateTime={builtAt.toISOString()}>{dateLabel}</time>
          </p>
          <div className="flex items-center gap-8">
            <PaletteHint />
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  )
}
