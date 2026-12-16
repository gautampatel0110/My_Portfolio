import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { CaseCover } from "@/components/case-study/case-cover"
import { CaseHeader } from "@/components/case-study/case-header"
import { CaseNext } from "@/components/case-study/case-next"
import { CaseToc } from "@/components/case-study/case-toc"
import { projects } from "@/content/site"
import { findProject, nextProject } from "@/lib/case-study"

type Params = { slug: string }

/** Contents titles that differ from the standard five (keep in step with each MDX <Section title>). */
const tocTitles: Record<string, Partial<Record<string, string>>> = {
  lamplighter: { built: "What we built" },
}

// Every case study is built ahead of time; any other slug is the 404 page.
export const dynamicParams = false

export function generateStaticParams(): Params[] {
  return projects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const found = findProject(slug)
  if (!found) return {}
  const { project } = found
  return {
    title: `${project.title} — ${project.subtitle}`,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      type: "article",
      url: `/work/${project.slug}`,
      title: `${project.title} — ${project.subtitle}`,
      description: project.summary,
    },
    twitter: { title: `${project.title} — ${project.subtitle}`, description: project.summary },
  }
}

export default async function CaseStudyPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const found = findProject(slug)
  if (!found) notFound()
  const { project, index } = found
  const { default: Story } = await import(`@/content/projects/${slug}.mdx`)
  const next = nextProject(index)

  return (
    <main id="main" tabIndex={-1} className="case-page focus-visible:outline-none">
      <article aria-labelledby="case-title">
        <CaseHeader project={project} index={index} />
        <CaseCover project={project} index={index} />

        <div className="shell mt-[clamp(80px,10vw,160px)] grid grid-cols-1 gap-x-6 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <CaseToc titles={tocTitles[project.slug] ?? {}} />
          </div>
          <div className="flex min-w-0 flex-col gap-[clamp(72px,9vw,128px)] lg:col-span-9 xl:col-span-8">
            <Story />
          </div>
        </div>
      </article>

      <CaseNext project={next.project} index={next.index} />
    </main>
  )
}
