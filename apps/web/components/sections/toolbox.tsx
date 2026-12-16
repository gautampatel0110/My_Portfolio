import { ToolboxGroups } from "@/components/sections/toolbox-groups"
import { AccentText, SectionHeader, SectionTitle } from "@/components/ui/section-header"
import { copy, sectionMeta, toolbox } from "@/content/site"

const meta = sectionMeta("toolbox")

/** 04 — Toolbox: plain-text groups; no logos, bars or percentages. */
export function Toolbox() {
  return (
    <section id={meta.id} aria-labelledby="toolbox-title" className="cv-auto shell py-section [--cv-h:1600px] lg:[--cv-h:1500px]">
      <SectionHeader index={meta.index} label={meta.title} count={toolbox.length} />
      <SectionTitle id="toolbox-title" className="mt-10 md:mt-14">
        <AccentText copy={copy.toolboxTitle} />
      </SectionTitle>
      <ToolboxGroups className="mt-12 md:mt-16" />
    </section>
  )
}
