import { Ledger } from "@/components/sections/ledger"
import { AccentText, SectionHeader, SectionTitle } from "@/components/ui/section-header"
import { copy, experience, sectionMeta } from "@/content/site"

const meta = sectionMeta("experience")

/** 02 — Experience: the ledger. */
export function Experience() {
  return (
    <section id={meta.id} aria-labelledby="experience-title" className="cv-auto shell py-section [--cv-h:1200px] lg:[--cv-h:960px]">
      <SectionHeader index={meta.index} label={meta.title} count={experience.length} />
      <SectionTitle id="experience-title" className="mt-10 md:mt-14">
        <AccentText copy={copy.experienceTitle} />
      </SectionTitle>
      <Ledger className="mt-12 md:mt-16" />
    </section>
  )
}
