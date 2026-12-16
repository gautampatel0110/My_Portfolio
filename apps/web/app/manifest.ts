import type { MetadataRoute } from "next"

import { site } from "@/content/site"
import { tokens } from "@/lib/tokens"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name} — Software developer`,
    short_name: site.name,
    description: site.description,
    start_url: "/",
    display: "browser",
    background_color: tokens.night["--bg"],
    theme_color: tokens.night["--bg"],
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/apple-icon.png", type: "image/png", sizes: "180x180" },
    ],
  }
}
