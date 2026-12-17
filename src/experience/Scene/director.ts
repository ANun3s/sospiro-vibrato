import { Color } from 'three'
import { live, smooth, lerp } from '../../utils/live'

/**
 * O diretor: uma única partitura de estados ligada à posição real da rolagem.
 * Cada marca diz "quando a secção X estiver em a (0 = topo alinhado, 1 = fim), a cena está assim".
 */
export interface Shot {
  theta: number; phi: number; dist: number; ty: number // câmara esférica
  sx: number; sy: number // deslocamento de lente (fração do ecrã)
  rot: number; tilt: number; lift: number; bottle: number // frasco
  glow: string; glowI: number; glowR: number; base: string
  key: number; keyC: string; fill: number; rim: number; rimC: string; env: number; envRot: number
  water: number; wave: number; title: number; mist: number; mistC: string
  part: number; partA: string; partB: string; partV: number; burst: number
  top: number; heart: number; root: number; orbit: number; pyr: number
  rings: number; strings: number; stringP: number
}
const BASE: Shot = {
  theta: 0, phi: 0.06, dist: 13.6, ty: 0.1, sx: 0, sy: 0, rot: 0, tilt: 0, lift: 0, bottle: 1,
  glow: '#1c6b4c', glowI: 0.75, glowR: 0.5, base: '#030B08', key: 1.6, keyC: '#fff1da', fill: 0.35, rim: 2.2, rimC: '#e1c78e', env: 0.9, envRot: 0,
  water: 0, wave: 0.4, title: 0, mist: 0.35, mistC: '#235B43', part: 0.35, partA: '#C6A15B', partB: '#8fc7a6', partV: 0.4, burst: 0,
  top: 0, heart: 0, root: 0, orbit: 0, pyr: 0, rings: 0, strings: 0, stringP: 0,
}
export interface Cue { id: string; at: number; s: Partial<Shot>; m?: Partial<Shot> }
const HERO: Partial<Shot> = { water: 1, title: 1, wave: 0.8, ty: 0.34, phi: 0.045, dist: 14, part: 0.4, key: 1.9, glowI: 1 }
const TOP: Partial<Shot> = { top: 1, glow: '#8f9a3a', glowI: 0.62, base: '#07140c', key: 2.4, keyC: '#fff3c4', rim: 2, env: 1.05, part: 0.9, partA: '#e9d98a', partB: '#c9dd86', partV: 1.3, burst: 1, mist: 0.2, mistC: '#8a9a44' }
const HEART: Partial<Shot> = { heart: 1, glow: '#9fae8c', glowI: 0.6, base: '#0a1a12', key: 2.1, keyC: '#fff0df', rim: 1.8, rimC: '#f2e2c4', env: 1.1, part: 0.5, partA: '#F2EDE1', partB: '#E1C78E', partV: 0.5, mist: 0.45, mistC: '#b9b89a' }
const ROOT: Partial<Shot> = { root: 1, glow: '#8a5526', glowI: 0.55, base: '#070907', key: 2.9, keyC: '#ffcf98', fill: 0.5, rim: 2.6, rimC: '#e0a050', env: 0.75, part: 1, partA: '#d89a4a', partB: '#f0cf8a', partV: 0.22, mist: 0.9, mistC: '#6a4520' }

export const CUES: Cue[] = [
  { id: 'inicio', at: 0, s: HERO, m: { sy: -0.02, dist: 13.4, ty: 0.25 } },
  { id: 'essencia', at: 0, s: { dist: 9.2, sx: 0.23, rot: -0.62, phi: 0.02, ty: 0.15, glowI: 0.5, key: 2.1, env: 0.8, envRot: 0.35, water: 0, mist: 0.3 }, m: { sx: 0, sy: 0.24, dist: 13.5 } },
  { id: 'essencia', at: 1, s: { dist: 7.6, sx: 0.25, rot: 0.12, phi: 0.1, ty: 0.35, glowI: 0.5, key: 2.2, env: 0.8, envRot: 0.6, water: 0 }, m: { sx: 0, sy: 0.24, dist: 12.5 } },
  { id: 'composicao', at: 0, s: { dist: 15, sy: 0.2, rot: 0.3, glow: '#3f6b35', glowI: 0.5, key: 0.9, env: 0.45, part: 0.7, partV: 0.8 }, m: { dist: 19, sy: 0.24 } },
  { id: 'saida', at: 0, s: { ...TOP, dist: 11.2, sx: 0.17, rot: 0.35, theta: -0.22, burst: 0.5 }, m: { sx: 0, sy: 0.17, dist: 16.5 } },
  { id: 'saida', at: 1, s: { ...TOP, dist: 10, sx: 0.17, rot: -0.25, theta: 0.2, phi: 0.12, envRot: 0.5 }, m: { sx: 0, sy: 0.17, dist: 15.5 } },
  { id: 'coracao', at: 0, s: { ...HEART, dist: 10.6, sx: -0.19, rot: -0.1, theta: 0.28, phi: -0.02, envRot: 0.6 }, m: { sx: 0, sy: 0.17, dist: 16 } },
  { id: 'coracao', at: 1, s: { ...HEART, dist: 9.6, sx: -0.19, rot: 0.35, theta: -0.2, phi: 0.1, envRot: -0.35 }, m: { sx: 0, sy: 0.17, dist: 15 } },
  { id: 'fundo', at: 0, s: { ...ROOT, dist: 10.6, sx: 0.17, rot: 0.3, theta: -0.15, phi: 0.12, envRot: -0.5 }, m: { sx: 0, sy: 0.17, dist: 16 } },
  { id: 'fundo', at: 1, s: { ...ROOT, dist: 9.8, sx: 0.17, rot: -0.2, theta: 0.24, phi: 0.02, envRot: 0.1 }, m: { sx: 0, sy: 0.17, dist: 15 } },
  { id: 'explorador', at: 0, s: { orbit: 1, dist: 15.2, phi: 0.36, ty: 0, sx: -0.155, glowI: 0.85, part: 0.35, envRot: 0.2, env: 1 }, m: { sx: 0, sy: 0.17, dist: 21.5, phi: 0.5 } },
  { id: 'explorador', at: 1, s: { orbit: 1, dist: 15.2, phi: 0.36, ty: 0, sx: -0.155, glowI: 0.85, part: 0.35, envRot: 0.4, env: 1 }, m: { sx: 0, sy: 0.17, dist: 21.5, phi: 0.5 } },
  { id: 'piramide', at: 0, s: { pyr: 1, bottle: 0, dist: 14, phi: 0.3, sx: 0.15, glow: '#4a5a30', glowI: 0.42, part: 0.25, env: 1 }, m: { sx: 0, sy: 0.16, dist: 20, phi: 0.34 } },
  { id: 'piramide', at: 1, s: { pyr: 1, bottle: 0, dist: 14, phi: 0.3, sx: 0.15, glow: '#4a5a30', glowI: 0.42, part: 0.25, env: 1 }, m: { sx: 0, sy: 0.16, dist: 20, phi: 0.34 } },
  { id: 'performance', at: 0, s: { rings: 1, dist: 13.4, phi: 0.2, sx: 0.16, rot: -0.2, envRot: 0.1 }, m: { sx: 0, sy: 0.2, dist: 18 } },
  { id: 'performance', at: 1, s: { rings: 1, dist: 13.4, phi: 0.2, sx: 0.16, rot: 0.1, envRot: 0.5 }, m: { sx: 0, sy: 0.2, dist: 18 } },
  { id: 'relatos', at: 0, s: { rings: 0.15, dist: 17, phi: 0.14, sx: 0.3, glowI: 0.28, key: 0.9, part: 0.15, env: 0.4, rim: 1.2 }, m: { sx: 0, sy: 0.3, glowI: 0.2, dist: 24, key: 0.3, env: 0.15 } },
  { id: 'relatos', at: 1, s: { rings: 0, dist: 17, phi: 0.1, sx: 0.3, glowI: 0.28, key: 0.9, part: 0.15, env: 0.4, rim: 1.2 }, m: { sx: 0, sy: 0.3, glowI: 0.2, dist: 24, key: 0.3, env: 0.15 } },
  { id: 'frasco', at: 0, s: { dist: 11, glowI: 0.55, glowR: 0.6, part: 0.15, key: 2, env: 1.05, envRot: 0 }, m: { dist: 15.5, sy: 0.1 } },
  { id: 'frasco', at: 1, s: { dist: 11, glowI: 0.55, glowR: 0.6, part: 0.15, key: 2, env: 1.05, envRot: 0 }, m: { dist: 15.5, sy: 0.1 } },
  { id: 'perfumista', at: 0, s: { dist: 5, ty: 1.25, sx: -0.28, rot: 0.75, phi: 0.16, glow: '#2a4a38', glowI: 0.3, key: 1.3, env: 0.65, part: 0.12, envRot: -0.4 }, m: { sx: 0, sy: 0.3, dist: 8 } },
  { id: 'perfumista', at: 1, s: { dist: 6, ty: 1.1, sx: -0.28, rot: 0.2, phi: 0.04, glow: '#2a4a38', glowI: 0.3, key: 1.3, env: 0.65, part: 0.12, envRot: 0.2 }, m: { sx: 0, sy: 0.3, dist: 9 } },
  { id: 'arte', at: 0, s: { bottle: 0, strings: 1, stringP: 0, dist: 12, glow: '#1d4a38', glowI: 0.45, part: 0.2, theta: -0.25 }, m: { dist: 13 } },
  { id: 'arte', at: 1, s: { bottle: 0, strings: 1, stringP: 1, dist: 11, glow: '#5a4a22', glowI: 0.4, part: 0.7, theta: 0.25, partA: '#C6A15B', partB: '#E1C78E' }, m: { dist: 12 } },
  { id: 'ficha', at: 0, s: { bottle: 0, glowI: 0.2, part: 0 } },
  { id: 'ficha', at: 1, s: { bottle: 0, glowI: 0.1, part: 0, water: 1, dist: 24 } },
  { id: 'encerramento', at: 0, s: { ...HERO, title: 0, dist: 24, phi: 0.08, glowI: 0.35, key: 0.25, rim: 1.2, env: 0.12, rot: -0.9, wave: 1, part: 0.7, partB: '#E1C78E', partV: 0.2, mist: 0.7 }, m: { dist: 26, sy: 0.04 } },
  { id: 'encerramento', at: 1, s: { ...HERO, title: 0, dist: 15, phi: 0.05, sy: 0.02, glowI: 0.95, glowR: 0.62, key: 1.9, rim: 2.6, env: 1, rot: 0, wave: 1, part: 0.9, partB: '#E1C78E', partV: 0.2, mist: 0.6, envRot: 0.3 }, m: { dist: 17, sy: 0.13 } },
]

type Num = { [K in keyof Shot]: Shot[K] extends number ? K : never }[keyof Shot]
type Col = Exclude<keyof Shot, Num>
const NUM = Object.keys(BASE).filter((k) => typeof BASE[k as keyof Shot] === 'number') as Num[]
const COL = Object.keys(BASE).filter((k) => typeof BASE[k as keyof Shot] === 'string') as Col[]
export type State = { [K in Num]: number } & { [K in Col]: Color }

interface Mark { y: number; n: number[]; c: Color[] }
let marks: Mark[] = []
export const state = Object.fromEntries([...NUM.map((k) => [k, BASE[k]]), ...COL.map((k) => [k, new Color(BASE[k])])]) as State

/** Mede as secções (chamado em resize e quando o layout muda). */
export function measure() {
  live.vw = innerWidth; live.vh = innerHeight; live.mobile = innerWidth / innerHeight < 0.85 || innerWidth < 760
  const out: Mark[] = []
  for (const c of CUES) {
    const el = document.getElementById(c.id); if (!el) continue
    const top = el.getBoundingClientRect().top + scrollY, h = el.offsetHeight
    const s = { ...BASE, ...c.s, ...(live.mobile ? c.m : null) }
    out.push({ y: top + c.at * Math.max(0, h - live.vh), n: NUM.map((k) => s[k]), c: COL.map((k) => new Color(s[k])) })
  }
  marks = out.sort((a, b) => a.y - b.y)
}
export function sample(y: number) {
  if (!marks.length) return
  let i = 0; while (i < marks.length - 2 && y > marks[i + 1].y) i++
  const a = marks[i], b = marks[i + 1] ?? a, t = smooth((y - a.y) / Math.max(1, b.y - a.y))
  NUM.forEach((k, j) => { state[k] = lerp(a.n[j], b.n[j], t) })
  COL.forEach((k, j) => { state[k].copy(a.c[j]).lerp(b.c[j], t) })
}
