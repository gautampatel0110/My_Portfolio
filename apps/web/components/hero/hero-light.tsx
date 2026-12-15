"use client"

import { useEffect, useRef } from "react"
import { cn } from "@workspace/ui/lib/utils"

import { entrancesFinished } from "@/lib/entrance"
import type { LightInput, LightOutput, LightState } from "@/lib/hero-light/renderer"
import { currentMode } from "@/lib/theme-transition"

const CANVAS_CLASS =
  "absolute inset-0 block size-full opacity-0 transition-opacity duration-1400 ease-out group-data-[state=ready]/light:opacity-100"

/**
 * Full-bleed WebGL light behind the hero (shader from the brief).
 *
 * - Starts once the hero's load sequence has played, so setting up the GPU
 *   never competes with the intro or the LCP text; the --glow shows until the
 *   light fades in.
 * - Renders in a Web Worker on an OffscreenCanvas, so context creation and the
 *   shader compile never block the main thread; main-thread fallback otherwise.
 * - Pauses offscreen and in hidden tabs; one static frame under reduced motion;
 *   the CSS --glow stays if WebGL is unavailable.
 */
export function HeroLight({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    let cancelled = false
    let idle: (() => void) | undefined
    let stop: (() => void) | undefined

    void entrancesFinished(wrap.parentElement ?? wrap).then(() => {
      if (cancelled) return
      idle = whenIdle(() => {
        if (!cancelled) stop = startLight(wrap)
      })
    })

    return () => {
      cancelled = true
      idle?.()
      stop?.()
    }
  }, [])

  return (
    <div
      ref={wrapRef}
      aria-hidden
      data-state="idle"
      className={cn("group/light pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <div className="hero-glow absolute inset-0" />
    </div>
  )
}

/** requestIdleCallback with a timeout; returns a cancel function. */
function whenIdle(callback: () => void): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(callback, { timeout: 500 })
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(callback, 50)
  return () => window.clearTimeout(id)
}

type Target = { send: (input: LightInput) => void; dispose: () => void }

/** Mounts a canvas, starts a renderer and feeds it page state. Returns cleanup. */
function startLight(wrap: HTMLElement): () => void {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
  let visible = true
  const running = () => visible && document.visibilityState === "visible"
  const state: LightState = {
    width: wrap.clientWidth,
    height: wrap.clientHeight,
    day: currentMode() === "day",
    reduced: motion.matches,
    run: running(),
  }

  let target: Target | null = null
  let canvas: HTMLCanvasElement | null = null
  let disposed = false
  let triedMainThread = false

  const mountCanvas = () => {
    canvas?.remove()
    canvas = document.createElement("canvas")
    canvas.className = CANVAS_CLASS
    wrap.append(canvas)
    return canvas
  }

  const onOutput = (output: LightOutput) => {
    if (disposed) return
    if (output.type === "fallback" && !triedMainThread) {
      // e.g. no WebGL inside workers (older Safari): try the main thread once.
      startMainThread()
      return
    }
    wrap.dataset.state = output.type
  }

  const startMainThread = () => {
    triedMainThread = true
    target?.dispose()
    target = null
    const el = mountCanvas()
    void import("@/lib/hero-light/renderer").then(({ createLightRenderer }) => {
      if (disposed) return
      const renderer = createLightRenderer(el, { ...state }, onOutput)
      target = { send: renderer.handle, dispose: renderer.dispose }
    })
  }

  const startWorker = () => {
    const el = mountCanvas()
    let worker: Worker
    try {
      worker = new Worker(new URL("../../lib/hero-light/worker.ts", import.meta.url), {
        type: "module",
      })
    } catch {
      startMainThread()
      return
    }
    const offscreen = el.transferControlToOffscreen()
    worker.onmessage = (event: MessageEvent<LightOutput>) => onOutput(event.data)
    worker.onerror = (event) => {
      event.preventDefault()
      if (!triedMainThread) startMainThread()
    }
    worker.postMessage({ type: "init", canvas: offscreen, state: { ...state } }, [offscreen])
    target = { send: (input) => worker.postMessage(input), dispose: () => worker.terminate() }
  }

  const update = (input: LightInput) => {
    if (input.type === "size") Object.assign(state, { width: input.width, height: input.height })
    else if (input.type === "mode") state.day = input.day
    else if (input.type === "reduced") state.reduced = input.reduced
    else if (input.type === "run") state.run = input.run
    target?.send(input)
  }

  if (
    typeof HTMLCanvasElement.prototype.transferControlToOffscreen === "function" &&
    typeof Worker === "function"
  ) {
    startWorker()
  } else {
    startMainThread()
  }

  // Pointer → fractions of the hero, once per frame, also while scrolling under a still mouse.
  let pointer: { x: number; y: number } | null = null
  let frame = 0
  const sendPointer = () => {
    frame = 0
    if (!pointer || !state.run) return
    const rect = wrap.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    update({
      type: "pointer",
      x: (pointer.x - rect.left) / rect.width,
      y: (pointer.y - rect.top) / rect.height,
    })
  }
  const schedulePointer = () => {
    if (!frame) frame = requestAnimationFrame(sendPointer)
  }
  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return
    pointer = { x: event.clientX, y: event.clientY }
    schedulePointer()
  }
  const onScroll = () => {
    if (pointer) schedulePointer()
  }

  const onVisibility = () => update({ type: "run", run: running() })
  const onMotion = () => update({ type: "reduced", reduced: motion.matches })

  const modeObserver = new MutationObserver(() => {
    const day = currentMode() === "day"
    if (day !== state.day) update({ type: "mode", day })
  })
  const viewObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true
    update({ type: "run", run: running() })
  })
  const sizeObserver = new ResizeObserver(() => {
    update({ type: "size", width: wrap.clientWidth, height: wrap.clientHeight })
  })

  window.addEventListener("pointermove", onPointerMove, { passive: true })
  window.addEventListener("scroll", onScroll, { passive: true })
  document.addEventListener("visibilitychange", onVisibility)
  motion.addEventListener("change", onMotion)
  modeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })
  viewObserver.observe(wrap)
  sizeObserver.observe(wrap)

  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    window.removeEventListener("pointermove", onPointerMove)
    window.removeEventListener("scroll", onScroll)
    document.removeEventListener("visibilitychange", onVisibility)
    motion.removeEventListener("change", onMotion)
    modeObserver.disconnect()
    viewObserver.disconnect()
    sizeObserver.disconnect()
    target?.dispose()
    canvas?.remove()
    wrap.dataset.state = "idle"
  }
}
