import { WorkIndex } from "@/components/sections/work-index"
import { AccentText, SectionHeader, SectionTitle } from "@/components/ui/section-header"
import { copy, projects, sectionMeta } from "@/content/site"

const meta = sectionMeta("work")

/** 01 — Selected work: the project index, not cards. */
export function Work() {
  return (
    <section id={meta.id} aria-labelledby="work-title" className="cv-auto shell py-section [--cv-h:1350px] lg:[--cv-h:1230px]">
      <SectionHeader index={meta.index} label={meta.title} count={projects.length} />
      <SectionTitle id="work-title" className="mt-10 md:mt-14">
        <AccentText copy={copy.workTitle} />
      </SectionTitle>
      <WorkIndex className="mt-12 md:mt-16" />
    </section>
  )
}
