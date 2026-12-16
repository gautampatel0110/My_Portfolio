import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

import { site } from "@/content/site"
import { tokens } from "@/lib/tokens"

/** Social preview cards (Open Graph + X), in Night colours. Rendered at build time. */

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = "image/png"

const night = tokens.night

const font = (file: string) => readFile(join(process.cwd(), "assets/og", file))

type Card = {
  /** Mono line top-right, e.g. "Case study 01 / 04". */
  kicker: string
  /** Big line; `accent` follows it in Instrument Serif italic amber. */
  title: string
  accent?: string
  /** Mono line under the title. */
  sub: string
  /** Optional amber number, bottom-right. */
  metric?: { value: string; label: string }
}

export async function renderOgCard({ kicker, title, accent, sub, metric }: Card) {
  const [geist, mono, serif] = await Promise.all([
    font("Geist-SemiBold.ttf"),
    font("GeistMono-Regular.ttf"),
    font("InstrumentSerif-Italic.ttf"),
  ])
  const titleSize = title.length > 14 ? 104 : 140

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: night["--bg"],
          backgroundImage: `radial-gradient(60% 75% at 86% 18%, rgba(255,178,63,0.20), rgba(7,8,10,0) 70%)`,
          color: night["--fg"],
          fontFamily: "Geist",
        }}
      >
        {/* Top row: the GP mark and the kicker. */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <svg width="66" height="47" viewBox="1.4 4.4 44.2 31.2">
            <path d="M30 7H36.5A6.5 6.5 0 0 1 36.5 20H30Z" fill={night["--acc"]} />
            <path
              d="M26.96 11.64A13 13 0 1 0 30 20H19M30 35.1V7H36.5A6.5 6.5 0 0 1 36.5 20H30"
              fill="none"
              stroke={night["--fg"]}
              strokeWidth="4.2"
            />
          </svg>
          <div
            style={{
              display: "flex",
              fontFamily: "Geist Mono",
              fontSize: 22,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              color: night["--muted"],
            }}
          >
            {kicker}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              flexWrap: "wrap",
              fontSize: titleSize,
              lineHeight: 0.95,
              letterSpacing: "-0.05em",
            }}
          >
            <span>{title}</span>
            {accent ? (
              <span
                style={{
                  fontFamily: "Instrument Serif",
                  fontSize: titleSize * 1.1,
                  letterSpacing: "-0.02em",
                  color: night["--acc"],
                  marginLeft: titleSize * 0.22,
                }}
              >
                {accent}
              </span>
            ) : null}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              marginTop: 44,
              paddingTop: 28,
              borderTop: `1px solid ${night["--line"]}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                fontFamily: "Geist Mono",
                fontSize: 24,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                color: night["--acc-ink"],
              }}
            >
              <div
                style={{ width: 12, height: 12, borderRadius: 999, background: night["--acc"], marginRight: 18 }}
              />
              {sub}
            </div>
            {metric ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                <div style={{ fontSize: 76, lineHeight: 1, letterSpacing: "-0.04em", color: night["--acc"] }}>
                  {metric.value}
                </div>
                <div
                  style={{
                    fontFamily: "Geist Mono",
                    fontSize: 18,
                    marginTop: 10,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    color: night["--muted"],
                  }}
                >
                  {metric.label}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Geist", data: geist, weight: 600, style: "normal" },
        { name: "Geist Mono", data: mono, weight: 400, style: "normal" },
        { name: "Instrument Serif", data: serif, weight: 400, style: "italic" },
      ],
    }
  )
}

export const siteCard = {
  kicker: `${site.location.city}, ${site.location.region}`,
  title: site.firstName,
  accent: site.lastName,
  sub: site.role,
}
