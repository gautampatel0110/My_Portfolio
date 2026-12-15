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

type Engine = {
  gsap: typeof import("gsap").default
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger
  Lenis: typeof import("lenis").default
}

const loadEngine = (): Promise<Engine> =>
  Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("lenis")]).then(
    ([gsap, scrollTrigger, lenis]) => {
      gsap.default.registerPlugin(scrollTrigger.ScrollTrigger)
      return { gsap: gsap.default, ScrollTrigger: scrollTrigger.ScrollTrigger, Lenis: lenis.default }
    }
  )

/**
 * Lenis smooth scroll, driven by the GSAP ticker so ScrollTrigger stays in sync.
 * Touch devices keep native scroll (Lenis default). Off under reduced motion.
 * GSAP + Lenis load once the page is idle, keeping them off the startup path;
 * scrolling is native until then and Lenis takes over from the current position.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)")
    let engine: Engine | null = null
    let disposed = false
    let tick: ((time: number) => void) | null = null

    const create = () => {
      if (disposed || !engine || mql.matches || lenisRef.current) return
      const { gsap, ScrollTrigger, Lenis } = engine
      const lenis = new Lenis({ lerp: 0.09, autoRaf: false })
      lenis.on("scroll", ScrollTrigger.update)
      tick = (time: number) => lenis.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      lenisRef.current = lenis
    }

    const destroy = () => {
      if (tick) engine?.gsap.ticker.remove(tick)
      tick = null
      lenisRef.current?.destroy()
      lenisRef.current = null
    }

    const load = () => {
      void loadEngine().then((loaded) => {
        engine = loaded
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
