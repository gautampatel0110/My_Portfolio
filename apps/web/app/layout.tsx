import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google"

import "@workspace/ui/globals.css"
import { cn } from "@workspace/ui/lib/utils"

import { Cursor } from "@/components/effects/cursor"
import { Grain } from "@/components/effects/grain"
import { Reveals } from "@/components/effects/reveals"
import { CommandPalette } from "@/components/layout/command-palette"
import { Footer } from "@/components/layout/footer"
import { Nav } from "@/components/layout/nav"
import { SmoothScroll } from "@/components/layout/smooth-scroll"
import { ThemeProvider } from "@/components/theme-provider"
import { site } from "@/content/site"
import { siteUrl } from "@/lib/site-url"
import { themeColor } from "@/lib/tokens"

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
})

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
})

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-instrument",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${site.name} — Software developer`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  authors: [{ name: site.name, url: site.links.github }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_CA",
    siteName: site.name,
    url: "/",
    title: `${site.name} — Software developer`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — Software developer`,
    description: site.description,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: themeColor.night },
    { media: "(prefers-color-scheme: light)", color: themeColor.day },
  ],
  colorScheme: "dark light",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en-CA"
      suppressHydrationWarning
      className={cn(geist.variable, geistMono.variable, instrumentSerif.variable)}
    >
      <body className="bg-bg font-sans text-fg-2">
        <a href="#main" className="skip-link type-label">
          Skip to content
        </a>
        <ThemeProvider>
          <SmoothScroll>
            <CommandPalette>
              <Nav />
              {/* The curtain: the page, opaque and above the sticky footer. */}
              <div className="relative z-[1] border-b border-line bg-bg">
                {children}
                <span aria-hidden data-curtain-end="" className="pointer-events-none absolute bottom-0 left-0 size-px" />
              </div>
              <Footer />
              <Cursor />
              <Reveals />
            </CommandPalette>
          </SmoothScroll>
        </ThemeProvider>
        <Grain />
      </body>
    </html>
  )
}
