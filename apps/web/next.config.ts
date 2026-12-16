import createMDX from "@next/mdx"
import type { NextConfig } from "next"

/**
 * Content Security Policy. The site is fully static, so there are no nonces:
 * Next's bootstrap, the next-themes no-flash script and the JSON-LD are
 * inline, hence 'unsafe-inline' for scripts. Everything else loads from this
 * origin; the hero light's worker may be a blob URL. Production only (`next
 * dev` needs eval and a websocket).
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ")

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
]

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui"],
  poweredByHeader: false,
  async headers() {
    if (process.env.NODE_ENV !== "production") return []
    return [{ source: "/:path*", headers: securityHeaders }]
  },
}

// Case studies are MDX files in content/projects, imported by /work/[slug].
const withMDX = createMDX({})

export default withMDX(nextConfig)
