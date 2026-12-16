import { Hero } from "@/components/hero/hero"
import { About } from "@/components/sections/about"
import { Contact } from "@/components/sections/contact"
import { Experience } from "@/components/sections/experience"
import { Toolbox } from "@/components/sections/toolbox"
import { Work } from "@/components/sections/work"
import { education, site } from "@/content/site"
import { siteUrl } from "@/lib/site-url"

/** schema.org Person, so search engines connect the name, role and profiles. */
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: siteUrl,
  email: `mailto:${site.email}`,
  jobTitle: "Software developer",
  description: site.description,
  address: {
    "@type": "PostalAddress",
    addressLocality: site.location.city,
    addressRegion: site.location.region,
    addressCountry: "CA",
  },
  alumniOf: education.map((degree) => ({ "@type": "CollegeOrUniversity", name: degree.school })),
  sameAs: [site.links.github, site.links.linkedin],
}

export default function Page() {
  return (
    <main id="main" tabIndex={-1} className="focus-visible:outline-none">
      <script
        type="application/ld+json"
        // Static content from site.ts; "<" is escaped so nothing can close the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <Work />
      <Experience />
      <About />
      <Toolbox />
      <Contact />
    </main>
  )
}
