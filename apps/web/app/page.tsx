import { Hero } from "@/components/hero/hero"
import { SectionHeader } from "@/components/ui/section-header"
import { sections } from "@/content/site"

// TODO — Phase 4 replaces these placeholder sections with the real ones.
export default function Page() {
  return (
    <main id="main" tabIndex={-1} className="focus-visible:outline-none">
      <Hero />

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
