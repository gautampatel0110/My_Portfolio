@AGENTS.md

# Gautam Patel — portfolio ("Night Shift")

Hand-crafted, cinematic, premium. Never template-like or AI-looking. Motion is slow, physical, intentional.

## Project
- Turborepo (npm workspaces). Site: `apps/web` (Next 16 App Router, React 19.3, Tailwind 4, TS strict). Shared CSS/shadcn: `packages/ui`.
- Tokens + type utilities: `packages/ui/src/styles/globals.css`. TS mirror for meta/OG: `apps/web/lib/tokens.ts` — change both together.
- Every name, number, date and link comes from `apps/web/content/site.ts`. **Never invent facts**; leave a visible `TODO` and tell Gautam.
- Folders: `components/{layout,hero,sections,ui,effects}`, `lib/`, `hooks/`, `content/`, `shaders/`.
- After each change: `npm run lint`, `npm run typecheck`, `npm run build` (root) — zero warnings.
- **Gautam does all commits and pushes.** Never run `git commit`/`git push`; suggest a message instead.
- Read `node_modules/next/dist/docs/` before using a Next API you haven't checked in this version.
- Ask before adding any dependency not already in `apps/web/package.json`.
- React Bits / MotionSites are ingredients: restyle everything to these tokens; never ship demo colours or a recognisable preset.
- Case studies: `content/projects/<slug>.mdx` (components from `mdx-components.tsx`: `<Section>`, `<Figure>`, `<Stats>`, `<Table>`, `<Decisions>`, `<Todo>`), facts in `site.ts`. Every number must come from the project's README/results.
- Performance: home sections below the hero use `.cv-auto` (content-visibility) with `--cv-h` ≈ content height minus padding; keep effects inside the section box. Base UI dialogs (⌘K, mobile menu) live in `*-dialog.tsx` chunks loaded on idle — don't import Base UI on the startup path.
- Security headers + CSP in `next.config.ts` (production only). New origins (fonts, analytics, images) must be added there.

## Creative direction
Night (default): a city at night, lit by one warm sodium-amber light (a nod to Lamplighter). One light source you can steer with the cursor. Generous negative space, big confident type, hairlines instead of cards. Day: the same city at sunrise — warm paper, ink text, deeper amber. Same layout and motion in both; only tokens and the shader light change.

### Tokens (never hard-code a colour in a component)
| Token | Night (`:root`) | Day (`[data-theme="day"]`) | Use |
|---|---|---|---|
| `--bg` | #07080A | #F3EDE2 | page |
| `--surface` | #0E1013 | #FBF7F0 | menu, palette only |
| `--fg` | #EDEDEF | #17130E | headings |
| `--fg-2` | #C9CBD1 | #3D362D | body |
| `--muted` | #8A8F98 | #6B6152 | labels/meta |
| `--line` / `--line-2` | 237,237,239 @ .12/.24 | 23,19,14 @ .12/.26 | hairlines / button borders |
| `--acc` | #FFB23F | #C2540F | large accent text ≥24px, dots, % units, focus ring |
| `--acc-ink` | #FFB23F | #9A3D08 | small accent text, hover fills |
| `--btn-bg` / `--btn-fg` | #EDEDEF / #07080A | #17130E / #F3EDE2 | solid pill |
| `--glow` | rgba(255,178,63,.14) | rgba(255,140,60,.30) | no-WebGL hero fallback |

- Tailwind names: `bg-bg text-fg text-fg-2 text-muted border-line border-line-2 text-acc text-acc-ink bg-btn-bg text-btn-fg`.
- `--acc` is the ONLY UI accent ("Patel", metric units, dots, active states, focus, selection); under 5% of any screen. Day `--acc` (3.9:1) only for text ≥24px and decoration — small amber text uses `--acc-ink`.
- Cool blue #3A61FF exists only inside the night shader, never in UI.
- Mode-dependent styling comes from tokens (e.g. `--switch-x`, `--show-day`), not `day:`/`night:` variants, so nested `[data-theme]` scopes work.
- Grain 4% Night / 3% Day (`.grain`, static texture).

### Modes
- next-themes: internal themes `dark`/`light`, DOM `data-theme="night"|"day"` (via `value` map), `storageKey="gp-theme"`. First visit follows the OS; a click is remembered. No flash.
- Switch via `useMode()` (`hooks/use-mode.ts`) → `switchTheme()` (`lib/theme-transition.ts`): View Transitions circular `clip-path` reveal from the switch, 750ms `cubic-bezier(.65,0,.35,1)`; fallback 400ms crossfade; reduced motion → instant.
- Hero shader eases its `l` uniform ~8%/frame toward the mode. Never re-run the hero load sequence on a mode change.

### Type (next/font, self-hosted)
- Geist Sans — UI, headlines, body. Instrument Serif italic (`serif-accent`, `<Accent>`) — "Patel" in the hero and at most one word/phrase per section title. Geist Mono (`type-label`) — labels, dates, numbers, nav: 12px uppercase 0.04em.
- Utilities: `type-hero` clamp(64px,11.8vw,176px) 600 −0.055em/0.88 · `type-title` clamp(40px,5vw,72px) 500 −0.04em · `type-statement` ~40px · `type-body` 18–20px/1.5 · `type-metric` 54px 300 tabular-nums.

### Layout
- 12-col grid, `shell` = max 1440px + side padding clamp(20px,4.4vw,64px). Section spacing `py-section` (160px desktop / 96px mobile).
- Section header: `<SectionHeader index="01" label="Selected work" count={4} />` — mono label + hairline filling the row + `(04)`. Left-aligned, never centred.
- Pills (radius 999px) via `<Pill>`; images 4px radius (`rounded-img`). No card grids, no shadows. Hairlines instead.

## Hard don'ts (they make sites look AI-made)
- No purple/blue gradients, gradient text, glassmorphism, neon glows, blobs, particles, galaxies, aurora. The hero shader is the only atmospheric effect.
- No emoji as icons. Icons only where needed: Lucide, 1.5px stroke.
- No centred section titles with an underline bar. No identical rounded card grids.
- No skill bars, percentages, logo walls or "3+ years" counters — the three real metrics are the only numbers.
- No "Hey, I'm Gautam 👋". No buzzwords: passionate, leveraging, cutting-edge, seamless, innovative.
- No Inter, Poppins, Montserrat, Plus Jakarta Sans.
- No preloader > 600ms, no scroll-jacking, no animating every element.

## Motion
- Easing: `ease-out` = cubic-bezier(.16,1,.3,1), `ease-in-out` = cubic-bezier(.65,0,.35,1) (Tailwind + `ease` in `lib/tokens.ts`). Hover 200–400ms, reveals 600–900ms, hero name 1.5s.
- Reveals run once, travel ≤ 40px, mask text lines. Blur only in the hero.
- Lenis smooth scroll synced to the GSAP ticker; native scroll on touch. Magnetic pull ≤ 8px.
- Animate only transform, opacity, clip-path (filter in the hero only).
- `prefers-reduced-motion`: no Lenis, static shader frame, no blur, no parallax, no custom cursor, instant fades.
- Clean up every listener, ScrollTrigger and animation frame on unmount.

## Quality bar
- Designed (not stacked) at 375, 768, 1024, 1440, 1920. No horizontal scroll at 375.
- Both modes checked at every breakpoint: AA contrast, no theme flash, no hard-coded colours.
- A11y: landmarks, one h1, full keyboard nav, visible `--acc` focus rings, aria-live for "copied", real text available to screen readers behind every scramble/split effect.
- Lighthouse ≥ 95 desktop / ≥ 90 mobile. LCP < 2.0s (hero text is LCP, not the canvas). CLS 0.
- No console errors or warnings; lint, typecheck, build all pass.
