/** Glyphs for uppercase mono labels (the hero role line). */
export const LABEL_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+=<>"
/** Glyphs for lowercase text (the contact email). */
export const TEXT_GLYPHS = "abcdefghijklmnopqrstuvwxyz0123456789"

/** How often unresolved glyphs change (ms): slower than the frame rate reads as decoding. */
const SWAP_MS = 55

type ScrambleOptions = {
  /** Total time in ms. */
  duration?: number
  /** Wait before decoding starts; the first scrambled frame shows at once. */
  delay?: number
  glyphs?: string
  /** Text currently shown, when it differs from the target (its length eases to the target's). */
  from?: string
  onDone?: () => void
}

/**
 * Decodes a text node into `to`, left to right out of random glyphs, with a
 * little jitter so it doesn't read as a wipe. Returns a cancel function that
 * leaves `to` in place. Callers handle reduced motion and screen readers.
 */
export function scramble(node: Text, to: string, options: ScrambleOptions = {}): () => void {
  const { duration = 1100, delay = 0, glyphs = LABEL_GLYPHS, from, onDone } = options
  const target = [...to]
  const startLength = from === undefined ? target.length : [...from].length
  const count = Math.max(target.length, startLength)
  const resolveAt = Array.from(
    { length: count },
    (_, i) => (i / count) * duration * 0.75 + Math.random() * duration * 0.25
  )
  const glyph = () => glyphs[Math.floor(Math.random() * glyphs.length)] ?? ""

  const frame = (elapsed: number) => {
    const progress = Math.min(1, elapsed / duration)
    const length = Math.round(startLength + (target.length - startLength) * progress)
    let out = ""
    for (let i = 0; i < length; i++) {
      const char = target[i]
      out += char !== undefined && (/\s/.test(char) || elapsed >= (resolveAt[i] ?? 0)) ? char : glyph()
    }
    return out
  }

  node.nodeValue = frame(0)

  let raf = 0
  let startAt = 0
  let lastSwap = -Infinity
  const step = (now: number) => {
    if (!startAt) startAt = now
    const elapsed = now - startAt
    if (elapsed >= duration) {
      node.nodeValue = to
      raf = 0
      onDone?.()
      return
    }
    if (now - lastSwap >= SWAP_MS) {
      node.nodeValue = frame(elapsed)
      lastSwap = now
    }
    raf = requestAnimationFrame(step)
  }
  const timer = window.setTimeout(() => {
    raf = requestAnimationFrame(step)
  }, delay)

  return () => {
    window.clearTimeout(timer)
    cancelAnimationFrame(raf)
    node.nodeValue = to
  }
}
