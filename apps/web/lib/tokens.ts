/**
 * Token values for places CSS variables can't reach: the theme-color meta tag,
 * OG images and the styleguide's value labels.
 * Source of truth for the UI is packages/ui/src/styles/globals.css — keep in sync.
 */

export type Mode = "night" | "day"

export const tokenNames = [
  "--bg",
  "--surface",
  "--fg",
  "--fg-2",
  "--muted",
  "--line",
  "--line-2",
  "--acc",
  "--acc-ink",
  "--btn-bg",
  "--btn-fg",
  "--glow",
] as const

export type TokenName = (typeof tokenNames)[number]

export const tokens: Record<Mode, Record<TokenName, string>> = {
  night: {
    "--bg": "#07080A",
    "--surface": "#0E1013",
    "--fg": "#EDEDEF",
    "--fg-2": "#C9CBD1",
    "--muted": "#8A8F98",
    "--line": "rgba(237,237,239,0.12)",
    "--line-2": "rgba(237,237,239,0.24)",
    "--acc": "#FFB23F",
    "--acc-ink": "#FFB23F",
    "--btn-bg": "#EDEDEF",
    "--btn-fg": "#07080A",
    "--glow": "rgba(255,178,63,0.14)",
  },
  day: {
    "--bg": "#F4F1EA",
    "--surface": "#FBF9F4",
    "--fg": "#121316",
    "--fg-2": "#3A3D44",
    "--muted": "#62666E",
    "--line": "rgba(18,19,22,0.12)",
    "--line-2": "rgba(18,19,22,0.26)",
    "--acc": "#C46A00",
    "--acc-ink": "#9A5200",
    "--btn-bg": "#121316",
    "--btn-fg": "#F4F1EA",
    "--glow": "rgba(255,170,60,0.30)",
  },
}

export const tokenRoles: Record<TokenName, string> = {
  "--bg": "Page background",
  "--surface": "Rare raised surfaces — menu, palette",
  "--fg": "Headings",
  "--fg-2": "Body text",
  "--muted": "Labels and meta",
  "--line": "Hairlines",
  "--line-2": "Button borders",
  "--acc": "Large accent text, dots, units, focus ring",
  "--acc-ink": "Small accent text, hover fills",
  "--btn-bg": "Solid pill background",
  "--btn-fg": "Solid pill text",
  "--glow": "No-WebGL hero fallback",
}

/** Browser UI colour (address bar) per mode. */
export const themeColor: Record<Mode, string> = {
  night: tokens.night["--bg"],
  day: tokens.day["--bg"],
}

/** Easing curves shared with JS animation (GSAP, motion, WAAPI). */
export const ease = {
  out: "cubic-bezier(.16,1,.3,1)",
  inOut: "cubic-bezier(.65,0,.35,1)",
} as const

export const easeBezier = {
  out: [0.16, 1, 0.3, 1],
  inOut: [0.65, 0, 0.35, 1],
} as const
