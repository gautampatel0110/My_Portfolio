/**
 * The hero load sequence runs in CSS (it starts before JavaScript, which keeps
 * LCP fast). JS effects that join it — count-up, scramble — ask how long until
 * their element's entrance animation reveals it.
 */

const ENTRANCE_NAMES = new Set(["enter-rise", "enter-fade", "hero-word"])

/**
 * Milliseconds until `el` (or its nearest `[data-entrance]` ancestor) starts
 * revealing. 0 if it is already on screen; null if it has no entrance
 * animation (reduced motion, or a later visit).
 */
export function msUntilEntrance(el: Element): number | null {
  const host = el.closest("[data-entrance]") ?? el
  const animation = host
    .getAnimations()
    .find(
      (a): a is CSSAnimation =>
        typeof CSSAnimation !== "undefined" &&
        a instanceof CSSAnimation &&
        ENTRANCE_NAMES.has(a.animationName)
    )
  if (!animation) return null
  if (animation.playState === "finished") return 0

  const delay = Number(animation.effect?.getTiming().delay ?? 0)
  const current = typeof animation.currentTime === "number" ? animation.currentTime : 0
  return Math.max(0, delay - current)
}

/**
 * Resolves when every entrance animation inside `root` has finished — at once
 * if there are none (reduced motion, or the sequence already played).
 */
export function entrancesFinished(root: Element): Promise<void> {
  const running = root
    .getAnimations({ subtree: true })
    .filter(
      (a) =>
        typeof CSSAnimation !== "undefined" &&
        a instanceof CSSAnimation &&
        ENTRANCE_NAMES.has(a.animationName) &&
        a.playState !== "finished"
    )
  return Promise.all(running.map((a) => a.finished.catch(() => a))).then(() => undefined)
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}
