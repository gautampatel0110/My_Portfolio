import { projects } from "@/content/site"
import { findProject, projectNumber } from "@/lib/case-study"
import { ogContentType, ogSize, renderOgCard, siteCard } from "@/lib/og"

export const alt = "A case study by Gautam Patel"
export const size = ogSize
export const contentType = ogContentType

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const found = findProject(slug)
  if (!found) return renderOgCard(siteCard)
  const { project, index } = found
  return renderOgCard({
    kicker: `Case study ${projectNumber(index)} / ${projectNumber(projects.length - 1)}`,
    title: project.title,
    sub: project.subtitle,
    metric: project.keyMetric,
  })
}
