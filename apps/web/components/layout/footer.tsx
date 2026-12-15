import { BackToTop, PaletteHint } from "@/components/layout/footer-actions"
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

export function Footer() {
  return (
    <footer className="shell">
      <div className="type-label flex flex-col gap-4 border-t border-line py-10 text-muted md:flex-row md:items-center md:justify-between md:gap-8">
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
    </footer>
  )
}
