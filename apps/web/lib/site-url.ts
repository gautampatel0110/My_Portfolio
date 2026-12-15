/**
 * Canonical origin for metadata, sitemap and OG images.
 * Set NEXT_PUBLIC_SITE_URL once the domain is known; on Vercel the production
 * URL is used automatically until then.
 */
function resolveSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }
  return "http://localhost:3000"
}

export const siteUrl = resolveSiteUrl().replace(/\/$/, "")
