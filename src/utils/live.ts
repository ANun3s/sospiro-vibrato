/** Estado vivo partilhado entre DOM e WebGL. Mutável de propósito: lido a cada frame, sem passar pelo React. */
export const live = {
  scrollY: 0, velocity: 0, vw: 1, vh: 1, mobile: false, reduced: false,
  px: 0, py: 0, // ponteiro -1..1
  intro: 0, // 0..1 revelação inicial
  ready: false,
  explorer: null as string | null, explorerHover: null as string | null, explorerActive: 0,
  pyramid: { open: 1, stage: null as string | null, rot: 0, vel: 0, drag: false },
  viewer: { on: false, theta: 0, phi: 0.05, dist: 9.5, y: 0, auto: false, hotspot: null as string | null },
  perf: 0, perfSection: 0,
  paused: false, // conteúdo opaco a cobrir o canvas
  hidden: false,
  /** posições projetadas (px) das notas e dos hotspots */
  screen: new Map<string, { x: number; y: number; z: number; vis: number }>(),
}
type L = () => void
const ls = new Set<L>()
export const onFrame = (f: L) => { ls.add(f); return () => { ls.delete(f) } }
export const emitFrame = () => ls.forEach((f) => f())

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const damp = (a: number, b: number, l: number, dt: number) => lerp(a, b, 1 - Math.exp(-l * dt))
export const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t) }
