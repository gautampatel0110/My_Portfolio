"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react"
import type Lenis from "lenis"
import "lenis/dist/lenis.css"

type ScrollTarget = number | string | HTMLElement

type SmoothScrollApi = {
  /** Smooth-scroll to a y offset, selector or element (instant under reduced motion). */
  scrollTo: (target: ScrollTarget, options?: { immediate?: boolean }) => void
  /** Pause / resume wheel smoothing — call while a modal is open. */
  stop: () => void
  start: () => void
}

const SmoothScrollContext = createContext<SmoothScrollApi | null>(null)

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * Lenis smooth scroll on its own frame loop. Scroll-linked effects use CSS
 * scroll timelines and IntersectionObserver, which read the real scroll
 * position, so there is no ScrollTrigger to keep in sync (and no GSAP core to
 * load). Touch devices keep native scroll (Lenis default). Off under reduced
 * motion. Lenis loads once the page is idle, keeping it off the startup path;
 * scrolling is native until then and Lenis takes over from the current position.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)")
    let LenisClass: typeof Lenis | null = null
    let disposed = false

    const create = () => {
      if (disposed || !LenisClass || mql.matches || lenisRef.current) return
      lenisRef.current = new LenisClass({ lerp: 0.08, autoRaf: true })
    }

    const destroy = () => {
      lenisRef.current?.destroy()
      lenisRef.current = null
    }

    const load = () => {
      void import("lenis").then((mod) => {
        LenisClass = mod.default
        create()
      })
    }
    const idle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(load, { timeout: 1500 })
        : window.setTimeout(load, 300)

    const onChange = () => (mql.matches ? destroy() : create())
    mql.addEventListener("change", onChange)
    return () => {
      disposed = true
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
      mql.removeEventListener("change", onChange)
      destroy()
    }
  }, [])

  const scrollTo = useCallback((target: ScrollTarget, options?: { immediate?: boolean }) => {
    const immediate = options?.immediate || reducedMotion()
    const lenis = lenisRef.current
    if (lenis) {
      lenis.scrollTo(target, { immediate, duration: 1.4, easing: easeInOutCubic })
      return
    }
    const behavior: ScrollBehavior = immediate ? "auto" : "smooth"
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior })
      return
    }
    const el = typeof target === "string" ? document.querySelector(target) : target
    el?.scrollIntoView({ behavior, block: "start" })
  }, [])

  const stop = useCallback(() => lenisRef.current?.stop(), [])
  const start = useCallback(() => lenisRef.current?.start(), [])

  const api = useMemo(() => ({ scrollTo, stop, start }), [scrollTo, stop, start])

  return <SmoothScrollContext.Provider value={api}>{children}</SmoothScrollContext.Provider>
}

export function useSmoothScroll(): SmoothScrollApi {
  const ctx = useContext(SmoothScrollContext)
  if (!ctx) throw new Error("useSmoothScroll must be used inside <SmoothScroll>")
  return ctx
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}
