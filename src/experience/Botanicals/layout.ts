import { Vector3 } from 'three'
import { NOTES, notesOf, type Stage } from '../../data/perfume'
import { live } from '../../utils/live'

/** Enquadramento de cada nota em redor do frasco nos três movimentos: [x, y, z, escala, rotX, rotY, rotZ]. */
type Place = [number, number, number, number, number, number, number]
export const HOME: Record<string, Place> = {
  toranja: [-1.75, -0.95, 0.9, 1.35, 0.1, 0.3, 0.1],
  bergamota: [1.85, 0.75, 0.2, 1.12, 0.1, -0.35, 0.1],
  mandarina: [1.6, -1.2, 1.0, 1.08, 0, -0.3, 0],
  gengibre: [-1.7, 1.05, -0.5, 1.1, 0.4, 0.6, 1.0],
  alecrim: [0.95, 1.95, -0.9, 1.3, 0.1, 0.2, -0.7],
  magnolia: [-1.55, 0.85, 0.5, 1.45, 0.75, 0.35, 0.25],
  rosa: [-1.35, -1.2, 1.0, 1.2, 0.8, -0.35, -0.2],
  madeiras: [1.45, -1.25, 0.2, 1.05, 0.2, 0.3, 0.2],
  vetiver: [-1.85, 0.1, -0.5, 1.15, 0.1, 0.4, 0.3],
  patchouli: [1.7, 0.75, -0.3, 1.2, 0.35, -0.5, -0.25],
  sandalo: [1.5, -1.35, 0.7, 1.1, 0.1, -0.2, 0.1],
  tonka: [-1.35, -1.4, 1.0, 0.85, 0.2, 0.2, 0.1],
  ambar: [-1.25, 1.45, 0.1, 0.8, 0, 0, 0],
  almiscar: [0.95, 1.95, -0.9, 1.1, 0, 0, 0],
}

export const ORBITS: Record<Stage, { r: number; tiltX: number; tiltZ: number; speed: number; off: number }> = {
  saida: { r: 1.75, tiltX: 0.16, tiltZ: 0.2, speed: 0.1, off: 0.4 },
  coracao: { r: 2.55, tiltX: -0.12, tiltZ: -0.14, speed: -0.07, off: 1.1 },
  fundo: { r: 3.45, tiltX: 0.06, tiltZ: 0.1, speed: 0.045, off: 0.1 },
}
export const orbitScale = () => (live.mobile ? 0.78 : 1)

const order = ['saida', 'coracao', 'fundo'] as Stage[]
const index = Object.fromEntries(order.flatMap((s) => notesOf(s).map((n, i, a) => [n.id, { i, n: a.length, s }]))) as Record<string, { i: number; n: number; s: Stage }>

/** Fase comum das órbitas; congela enquanto uma nota está selecionada. */
export const phase = { t: 0 }
export function orbitPoint(s: Stage, a: number, out: Vector3) {
  const o = ORBITS[s], r = o.r * orbitScale(), x = Math.cos(a) * r, z = Math.sin(a) * r
  return out.set(x, x * Math.sin(o.tiltZ) - z * Math.sin(o.tiltX), z)
}
export function orbitPos(id: string, out: Vector3) {
  const k = index[id], o = ORBITS[k.s]
  return orbitPoint(k.s, o.off + (k.i / k.n) * Math.PI * 2 + phase.t * o.speed, out)
}

export const PYR: Record<Stage, { y: number; r: number; speed: number }> = {
  saida: { y: 1.45, r: 0.95, speed: 0.34 }, coracao: { y: 0.05, r: 1.5, speed: 0.17 }, fundo: { y: -1.45, r: 2.15, speed: 0.07 },
}
/** Estado animado da pirâmide, atualizado uma vez por frame em Pyramid.tsx. */
export const pyr = { open: 0, sel: { saida: 0, coracao: 0, fundo: 0 } as Record<Stage, number>, spin: 0, rot: 0 }
export const pyrY = (s: Stage) => PYR[s].y * (0.28 + 0.72 * pyr.open)
export function pyrPos(id: string, out: Vector3) {
  const k = index[id], L = PYR[k.s], a = (k.i / k.n) * Math.PI * 2 + pyr.rot + pyr.spin * L.speed
  const r = L.r * (0.55 + 0.45 * pyr.open) * (0.82 + 0.16 * pyr.sel[k.s])
  return out.set(Math.cos(a) * r, pyrY(k.s) + 0.2 + pyr.sel[k.s] * 0.12, Math.sin(a) * r + pyr.sel[k.s] * 0.55)
}

const cur = new Map<string, Vector3>(NOTES.map((n) => [n.id, new Vector3()]))
export const setNotePosition = (id: string, v: Vector3) => { cur.get(id)!.copy(v) }
export const notePosition = (id: string, out: Vector3) => out.copy(cur.get(id)!)
