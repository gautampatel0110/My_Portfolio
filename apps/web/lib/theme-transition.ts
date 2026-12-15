import { flushSync } from "react-dom"

import { ease, type Mode } from "@/lib/tokens"

const REVEAL_MS = 750
const FADE_MS = 400

/**
 * Mode currently painted. next-themes' pre-paint script writes "dark"/"light";
 * after hydration it is "night"/"day" — accept both.
 */
export function currentMode(): Mode {
  const theme = document.documentElement.dataset.theme
  return theme === "day" || theme === "light" ? "day" : "night"
}

/**
 * Switch Night/Day with a circular reveal from `origin`.
 * - View Transitions API: clip-path circle on ::view-transition-new(root), 750ms.
 * - No API: 400ms colour crossfade.
 * - Reduced motion: instant swap.
 */
export function switchTheme(next: Mode, apply: () => void, origin?: HTMLElement | null) {
  const root = document.documentElement

  const commit = () => {
    flushSync(apply)
    // next-themes sets this in an effect; set it now so the snapshot is correct.
    root.setAttribute("data-theme", next)
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    commit()
    return
  }

  if (typeof document.startViewTransition !== "function") {
    root.classList.add("theme-fade")
    commit()
    window.setTimeout(() => root.classList.remove("theme-fade"), FADE_MS + 50)
    return
  }

  const rect = origin?.getBoundingClientRect()
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2
  const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  )

  root.classList.add("theme-vt")
  const transition = document.startViewTransition(commit)

  transition.ready
    .then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: REVEAL_MS,
          easing: ease.inOut,
          pseudoElement: "::view-transition-new(root)",
        }
      )
    })
    .catch(() => {
      /* transition skipped — the theme is already applied */
    })

  transition.finished.finally(() => root.classList.remove("theme-vt"))
}
