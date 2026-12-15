import { Pill } from "@/components/ui/pill"
import { SectionHeader } from "@/components/ui/section-header"
import { sections, site } from "@/content/site"

// TODO — Phase 3 builds the hero; Phase 4 replaces these placeholder sections.
export default function Page() {
  return (
    <main id="main" tabIndex={-1} className="focus-visible:outline-none">
      <section className="shell flex min-h-[max(100svh,760px)] flex-col justify-end pb-[10vh]">
        <p className="type-label mb-6 text-muted">Phase 2 — layout shell</p>
        <h1 className="type-hero text-fg">
          {site.firstName}{" "}
          <span className="serif-accent text-[1.1em] text-acc">{site.lastName}</span>
        </h1>
        <p className="type-label mt-6 text-acc-ink">{site.role}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Pill href="/#work" arrow="→">
            See selected work
          </Pill>
          <Pill href={`mailto:${site.email}`} variant="ghost" data-cursor="Write">
            Get in touch
          </Pill>
        </div>
      </section>

      {sections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-title`}
          className="shell min-h-[90svh] py-section"
        >
          <SectionHeader index={section.index} label={section.title} />
          <h2 id={`${section.id}-title`} className="type-title mt-10 text-fg">
            {section.title}
          </h2>
          <p className="type-body mt-6 max-w-[50ch] text-muted">
            Placeholder — this section is built in Phase 4.
          </p>
        </section>
      ))}
    </main>
  )
}
