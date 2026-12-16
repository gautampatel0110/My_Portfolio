import createMDX from "@next/mdx"
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui"],
}

// Case studies are MDX files in content/projects, imported by /work/[slug].
const withMDX = createMDX({})

export default withMDX(nextConfig)
