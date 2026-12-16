import type { MetadataRoute } from "next"

import { projects } from "@/content/site"
import { siteUrl } from "@/lib/site-url"

/** The home page and every case study. /styleguide is internal and left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const built = new Date()
  return [
    { url: siteUrl, lastModified: built, changeFrequency: "monthly", priority: 1 },
    ...projects.map((project) => ({
      url: `${siteUrl}/work/${project.slug}`,
      lastModified: built,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
  ]
}
