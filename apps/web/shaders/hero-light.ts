/**
 * Hero light — ported from the brief (Appendix A). Tune only after review.
 *
 * One deviation: the hashes. The brief's fract(sin(dot(p, k)) * 43758.5453)
 * breaks into hard rectangular blocks on some GPUs (seen on Intel UHD 620 /
 * D3D11): the compiler reorders the float maths, neighbouring noise cells
 * hash a shared corner slightly differently, and ×43758 makes that visible;
 * used for grain it leaves faint diagonal stripes.
 *   n() — value noise over the mod-289 permutation polynomial (Gustavson's
 *         simplex-noise hash). The lattice values are computed once on the
 *         CPU with exact integer maths (`heroLightLattice`) and read back with
 *         one hardware-filtered texture fetch per call: identical on every GPU,
 *         and the whole shader costs half of the per-pixel hash version
 *         (measured on Intel UHD 620; output within 1/255 of it).
 *   g() — per-pixel grain: Dave Hoskins' "hash without sine".
 * And the Day light, retuned after review to a sunrise: paper base = Day --bg
 * (#F3EDE2, so the canvas meets the page with no seam), a rose dawn haze where
 * the brief had a cool blue one, an apricot sun, and a warm vignette.
 * Everything else is the brief's shader, unchanged.
 *
 * Uniforms:
 *   r  canvas size in pixels
 *   t  seconds
 *   m  smoothed pointer in pixels, y flipped (starts at 74% x, 42% from top)
 *   l  mode mix: 0 = Night, 1 = Day (eased ~8% per frame at 60 fps)
 *   h  lattice texture (LATTICE_SIZE², LUMINANCE, LINEAR, CLAMP_TO_EDGE)
 */

export const heroLightVertex = /* glsl */ `
attribute vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }
`

export const heroLightFragment = /* glsl */ `
precision highp float;
uniform vec2 r; uniform float t; uniform vec2 m; uniform float l; uniform sampler2D h;
float g(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float n(vec2 p){ vec2 i = mod(floor(p), 289.0); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
  return texture2D(h, (i + f + 0.5) / 290.0).r; }
float fbm(vec2 p){ float v = 0.0; float a = 0.5;
  for (int i = 0; i < 5; i++){ v += a*n(p); p = p*2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / r;
  vec2 p  = (gl_FragCoord.xy - 0.5*r) / r.y;
  vec2 mp = (m - 0.5*r) / r.y;
  float tt = t * 0.05;
  vec2 q = vec2(fbm(p*1.4 + vec2(0.0, tt)), fbm(p*1.4 + vec2(5.2, 1.3) - tt));
  vec2 w = vec2(fbm(p*1.2 + 2.2*q + vec2(1.7, 9.2) + 0.6*tt), fbm(p*1.2 + 2.2*q + vec2(8.3, 2.8) - 0.4*tt));
  float f = fbm(p*1.1 + 2.6*w);
  float d = length(p - mp);
  float glow = exp(-d*d*4.0);
  vec3 amber = vec3(1.0, 0.62, 0.2);
  vec3 cool  = vec3(0.22, 0.38, 1.0);
  vec3 col = vec3(0.016, 0.018, 0.024);
  col += amber * pow(f, 3.0) * (0.5 + 1.6*glow);
  col += cool * pow(clamp(w.y, 0.0, 1.0), 4.0) * 0.28;
  col += amber * glow * 0.07;
  col *= mix(0.3, 1.0, smoothstep(-0.35, 0.75, p.x));
  col *= 1.0 - 0.9*pow(length(uv - vec2(0.55, 0.5)), 2.2);
  float side = smoothstep(-0.35, 0.75, p.x);
  vec3 lc = vec3(0.953, 0.929, 0.886);
  lc = mix(lc, vec3(0.99, 0.83, 0.75), clamp(pow(clamp(w.y, 0.0, 1.0), 4.0)*0.6*side, 0.0, 0.5));
  lc = mix(lc, vec3(1.0, 0.71, 0.42), clamp(pow(f, 2.4)*(0.6 + 1.5*glow)*side, 0.0, 0.85));
  lc = mix(lc, lc*vec3(0.95, 0.89, 0.8), clamp(1.6*pow(length(uv - vec2(0.55, 0.5)), 2.2), 0.0, 1.0));
  col = mix(col, lc, l);
  col += (g(gl_FragCoord.xy + fract(t)) - 0.5) * mix(0.03, 0.022, l);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

/** Lattice texture edge: the 289-cell period plus one wrapped row/column for filtering. */
export const LATTICE_SIZE = 290

/**
 * Noise lattice for n(): value(x, y) = pm(pm(x) + y) / 289 with
 * pm(x) = (34x² + x) mod 289, indices mod 289 — exact integers, as 8-bit luminance.
 */
export function heroLightLattice(): Uint8Array {
  const pm = (x: number) => ((34 * x + 1) * x) % 289
  const data = new Uint8Array(LATTICE_SIZE * LATTICE_SIZE)
  for (let y = 0; y < LATTICE_SIZE; y++) {
    for (let x = 0; x < LATTICE_SIZE; x++) {
      data[y * LATTICE_SIZE + x] = Math.round((pm((pm(x % 289) + (y % 289)) % 289) / 289) * 255)
    }
  }
  return data
}

/** Full-screen triangle. */
export const fullScreenTriangle = new Float32Array([-1, -1, 3, -1, -1, 3])

/** Pointer start, as fractions of the canvas (x from left, y from top). */
export const lightStart = { x: 0.74, y: 0.42 } as const
