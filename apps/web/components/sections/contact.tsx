import { CopyEmail, LocalTimeLine } from "@/components/sections/copy-email"
import { Accent, SectionHeader } from "@/components/ui/section-header"
import { TextLink } from "@/components/ui/text-link"
import { copy, sectionMeta, site } from "@/content/site"

const meta = sectionMeta("contact")

const links = [
  { label: "GitHub", href: site.links.github, arrow: "↗" },
  { label: "LinkedIn", href: site.links.linkedin, arrow: "↗" },
  { label: "Résumé", href: site.links.resume, arrow: "↓" },
] as const

/** 05 — Contact: the headline, the email (click to copy), links and the local time. */
export function Contact() {
  return (
    <section id={meta.id} aria-labelledby="contact-title" className="cv-auto shell py-section [--cv-h:570px] lg:[--cv-h:680px]">
      <SectionHeader index={meta.index} label={meta.title} />

      <h2 id="contact-title" data-reveal="lines" className="grow-in type-display mt-12 text-fg md:mt-16">
        {copy.contactTitle.lead}
        <br />
        <Accent className="text-[1.04em] tracking-[-0.02em]">{copy.contactTitle.accent}</Accent>
      </h2>

      <div data-reveal="rise" className="mt-16 md:mt-24">
        <p className="type-label text-muted">Email — click to copy</p>
        <div className="mt-4">
          <CopyEmail />
        </div>
      </div>

      <div
        data-reveal="rise"
        className="mt-16 flex flex-col gap-8 border-t border-line pt-8 md:mt-20 md:flex-row md:items-baseline md:justify-between"
      >
        <ul className="flex flex-wrap gap-x-10 gap-y-4 text-[20px]">
          {links.map((link) => (
            <li key={link.label}>
              <TextLink
                href={link.href}
                arrow={link.arrow}
                {...(link.arrow === "↓" ? { download: "" } : {})}
              >
                {link.label}
              </TextLink>
            </li>
          ))}
        </ul>
        <LocalTimeLine />
      </div>
    </section>
  )
}
