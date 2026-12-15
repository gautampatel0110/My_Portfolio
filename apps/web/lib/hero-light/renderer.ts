/**
 * Hero light renderer — raw WebGL, no DOM access, so it runs either in a Web
 * Worker (on an OffscreenCanvas) or on the main thread (fallback).
 * The page feeds it state with `handle()`; it reports "ready" after its first
 * frame and "fallback" when WebGL is unavailable.
 *
 * GPU budget: the shader is a full-screen domain-warped fbm (25 noise calls a
 * pixel). At full resolution it costs ~20–40 ms a frame on an integrated GPU
 * (Intel UHD 620), which starves scrolling and the cursor. The light is a soft
 * field, so it renders at half the CSS resolution — visually identical once
 * the browser upscales it — inside a pixel budget, and steps down further if
 * frames still run slow.
 */

import {
  LATTICE_SIZE,
  fullScreenTriangle,
  heroLightFragment,
  heroLightLattice,
  heroLightVertex,
  lightStart,
} from "@/shaders/hero-light"

export type LightState = {
  /** CSS pixels. */
  width: number
  height: number
  day: boolean
  reduced: boolean
  /** Visible and the tab is shown. */
  run: boolean
}

export type LightInput =
  | { type: "size"; width: number; height: number }
  /** Pointer as fractions of the canvas, y from the top. */
  | { type: "pointer"; x: number; y: number }
  | { type: "mode"; day: boolean }
  | { type: "reduced"; reduced: boolean }
  | { type: "run"; run: boolean }

export type LightOutput = { type: "ready" } | { type: "fallback" }

export type LightRenderer = { handle: (input: LightInput) => void; dispose: () => void }

type Canvas = HTMLCanvasElement | OffscreenCanvas

/** Canvas pixels per CSS pixel. */
const RENDER_SCALE = 0.5
/** Most canvas pixels drawn per frame (1920×1080 at half scale is ~520k). */
const MAX_PIXELS = 480_000
/** Further scale factors for GPUs that still can't keep up. */
const STEPS = [1, 0.8, 0.64]
/** Mean frame time (s) above which the next step is taken. */
const SLOW_FRAME = 0.022
/** Seconds of running before frame times count (first frames are always slow). */
const WARM_UP = 2
/** Easing per 60 fps frame (from the brief), applied per elapsed time. */
const POINTER_LERP = 0.05
const MODE_LERP = 0.08

const ease = (rate: number, dt: number) => 1 - (1 - rate) ** (dt * 60)

const raf: (cb: (now: number) => void) => number =
  typeof requestAnimationFrame === "function"
    ? (cb) => requestAnimationFrame(cb)
    : (cb) => setTimeout(() => cb(performance.now()), 16) as unknown as number
const caf: (id: number) => void =
  typeof cancelAnimationFrame === "function" ? (id) => cancelAnimationFrame(id) : (id) => clearTimeout(id)

type Program = {
  program: WebGLProgram
  buffer: WebGLBuffer
  lattice: WebGLTexture
  r: WebGLUniformLocation | null
  t: WebGLUniformLocation | null
  m: WebGLUniformLocation | null
  l: WebGLUniformLocation | null
}

type Pending = { program: WebGLProgram; vs: WebGLShader; fs: WebGLShader }

/** Queue compile + link. No status queries — they would wait for the compile. */
function startCompile(gl: WebGLRenderingContext): Pending | null {
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)
    if (!s) return null
    gl.shaderSource(s, source)
    gl.compileShader(s)
    return s
  }
  const vs = shader(gl.VERTEX_SHADER, heroLightVertex)
  const fs = shader(gl.FRAGMENT_SHADER, heroLightFragment)
  const program = gl.createProgram()
  if (!vs || !fs || !program) return null
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  return { program, vs, fs }
}

/** Upload the noise lattice to texture unit 0. */
function createLattice(gl: WebGLRenderingContext): WebGLTexture | null {
  const texture = gl.createTexture()
  if (!texture) return null
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.LUMINANCE,
    LATTICE_SIZE,
    LATTICE_SIZE,
    0,
    gl.LUMINANCE,
    gl.UNSIGNED_BYTE,
    heroLightLattice()
  )
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  return texture
}

/** Check the link; set up the triangle, lattice and uniforms. */
function finishCompile(gl: WebGLRenderingContext, { program, vs, fs }: Pending): Program | null {
  const linked = gl.getProgramParameter(program, gl.LINK_STATUS) === true
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  const buffer = linked ? gl.createBuffer() : null
  const lattice = buffer ? createLattice(gl) : null
  if (!buffer || !lattice) {
    if (buffer) gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, fullScreenTriangle, gl.STATIC_DRAW)
  const p = gl.getAttribLocation(program, "p")
  gl.enableVertexAttribArray(p)
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
  gl.uniform1i(gl.getUniformLocation(program, "h"), 0)
  return {
    program,
    buffer,
    lattice,
    r: gl.getUniformLocation(program, "r"),
    t: gl.getUniformLocation(program, "t"),
    m: gl.getUniformLocation(program, "m"),
    l: gl.getUniformLocation(program, "l"),
  }
}

export function createLightRenderer(
  canvas: Canvas,
  initial: LightState,
  emit: (output: LightOutput) => void
): LightRenderer {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
  }) as WebGLRenderingContext | null
  if (!gl) {
    emit({ type: "fallback" })
    return { handle: () => {}, dispose: () => {} }
  }

  // Enable before compiling: any query after the compile is queued waits for it.
  const parallel = gl.getExtension("KHR_parallel_shader_compile")

  const state = { ...initial }
  let prog: Program | null = null
  let pending: Pending | null = null
  let lost = false
  let disposed = false
  let poll = 0
  let loop = 0
  let drawn = false

  // Render scale: half the CSS resolution within the pixel budget, then STEPS.
  let step = 0
  let sampleSum = 0
  let samples = 0

  // Pointer as fractions of the canvas, y from the bottom (GL space).
  let mx: number = lightStart.x
  let my = 1 - lightStart.y
  let tx = mx
  let ty = my
  let l = state.day ? 1 : 0
  let time = 0
  let last = 0

  const resize = () => {
    const area = Math.max(1, state.width * state.height)
    const scale = Math.min(RENDER_SCALE, Math.sqrt(MAX_PIXELS / area)) * (STEPS[step] ?? 1)
    const w = Math.max(1, Math.round(state.width * scale))
    const h = Math.max(1, Math.round(state.height * scale))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    }
  }

  const draw = () => {
    if (lost || !prog) return
    gl.uniform2f(prog.r, canvas.width, canvas.height)
    gl.uniform1f(prog.t, time)
    gl.uniform2f(prog.m, mx * canvas.width, my * canvas.height)
    gl.uniform1f(prog.l, l)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (!drawn) {
      drawn = true
      emit({ type: "ready" })
    }
  }

  const drawStatic = () => {
    l = state.day ? 1 : 0
    mx = lightStart.x
    my = 1 - lightStart.y
    draw()
  }

  const frame = (now: number) => {
    loop = 0
    const dt = last ? (now - last) / 1000 : 0
    last = now
    const elapsed = Math.min(dt, 0.05)
    time += elapsed

    const follow = ease(POINTER_LERP, elapsed)
    mx += (tx - mx) * follow
    my += (ty - my) * follow
    const target = state.day ? 1 : 0
    l += (target - l) * ease(MODE_LERP, elapsed)
    if (Math.abs(target - l) < 0.001) l = target
    draw()

    if (dt > 0 && time > WARM_UP && step < STEPS.length - 1) {
      sampleSum += dt
      samples += 1
      if (samples === 60) {
        if (sampleSum / samples > SLOW_FRAME) {
          step += 1
          resize()
        }
        sampleSum = 0
        samples = 0
      }
    }
    loop = raf(frame)
  }

  /** Loop while running and motion is allowed; otherwise hold a static frame. */
  const sync = () => {
    const animate = state.run && !state.reduced && !lost && prog !== null && !disposed
    if (animate && !loop) {
      last = 0
      sampleSum = 0
      samples = 0
      loop = raf(frame)
    } else if (!animate && loop) {
      caf(loop)
      loop = 0
    }
  }

  const begin = (compiled: Program) => {
    prog = compiled
    resize()
    if (state.reduced) drawStatic()
    sync()
  }

  const check = () => {
    poll = 0
    if (disposed || !pending) return
    if (gl.isContextLost()) return
    if (parallel && !gl.getProgramParameter(pending.program, parallel.COMPLETION_STATUS_KHR)) {
      poll = raf(check)
      return
    }
    const compiled = finishCompile(gl, pending)
    pending = null
    if (!compiled) {
      emit({ type: "fallback" })
      return
    }
    begin(compiled)
  }

  const compile = () => {
    pending = startCompile(gl)
    if (!pending) {
      emit({ type: "fallback" })
      return
    }
    check()
  }

  const onLost = (event: Event) => {
    event.preventDefault()
    lost = true
    caf(poll)
    poll = 0
    pending = null
    prog = null
    sync()
  }
  const onRestored = () => {
    lost = false
    drawn = false
    compile()
  }
  canvas.addEventListener("webglcontextlost", onLost)
  canvas.addEventListener("webglcontextrestored", onRestored)

  compile()

  return {
    handle(input) {
      switch (input.type) {
        case "size":
          state.width = input.width
          state.height = input.height
          resize()
          if (!loop) draw()
          break
        case "pointer":
          tx = input.x
          ty = 1 - input.y
          break
        case "mode":
          state.day = input.day
          // Paused or static: jump to the new look; the loop eases it otherwise.
          if (!loop) {
            l = state.day ? 1 : 0
            if (state.reduced) drawStatic()
          }
          break
        case "reduced":
          state.reduced = input.reduced
          sync()
          if (state.reduced) drawStatic()
          break
        case "run":
          state.run = input.run
          sync()
          break
      }
    },
    dispose() {
      disposed = true
      caf(poll)
      caf(loop)
      canvas.removeEventListener("webglcontextlost", onLost)
      canvas.removeEventListener("webglcontextrestored", onRestored)
      if (prog && !lost) {
        gl.deleteBuffer(prog.buffer)
        gl.deleteTexture(prog.lattice)
        gl.deleteProgram(prog.program)
      }
      // Free the GPU context now rather than at garbage collection.
      gl.getExtension("WEBGL_lose_context")?.loseContext()
    },
  }
}
