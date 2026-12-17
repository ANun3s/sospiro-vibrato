import { useSyncExternalStore } from 'react'
import { live } from './live'
/** Nível gráfico: 2 alto, 1 médio, 0 leve. Desce sozinho quando a média de quadros não acompanha. */
export interface Quality { tier: 0 | 1 | 2; dpr: number; maxDpr: number }
let q: Quality = { tier: 2, dpr: 1, maxDpr: 1.75 }
const subs = new Set<() => void>()
export const getQuality = () => q
const set = (n: Partial<Quality>) => { q = { ...q, ...n }; subs.forEach((s) => s()) }
export const useQuality = () => useSyncExternalStore((s) => { subs.add(s); return () => subs.delete(s) }, getQuality, getQuality)

export function detectQuality(gl: WebGL2RenderingContext | null) {
  const forced = new URLSearchParams(location.search).get('q')
  const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 820
  const ext = gl?.getExtension('WEBGL_debug_renderer_info')
  const gpu = ext ? String(gl!.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''
  const soft = /swiftshader|llvmpipe|software|basic render/i.test(gpu)
  const weak = /intel.*(hd|uhd)|radeon\(tm\) graphics|vega|mali-[gt][3-6]|adreno.*[3-5]\d\d/i.test(gpu)
  let tier: 0 | 1 | 2 = soft ? 0 : mobile || weak ? 1 : 2
  if (mobile && (navigator.hardwareConcurrency ?? 8) <= 4) tier = 0
  if (forced !== null) tier = clampTier(+forced)
  const maxDpr = Math.min(devicePixelRatio || 1, [1, 1.5, 1.75][tier])
  set({ tier, maxDpr, dpr: maxDpr })
}
const clampTier = (n: number) => Math.max(0, Math.min(2, n | 0)) as 0 | 1 | 2

/** Amostra o tempo de quadro e ajusta DPR primeiro, tier depois. */
let acc = 0, n = 0, calm = 0
export function sampleFrame(dt: number) {
  if (dt > 0.25 || live.intro < 1) return // a compilação inicial não conta
  acc += dt; n++
  if (acc < 1.2) return
  const fps = n / acc; acc = n = 0
  if (new URLSearchParams(location.search).has('q')) return
  if (fps < 42) { calm = 0
    if (q.dpr > 0.8) set({ dpr: Math.max(0.75, q.dpr - 0.2) })
    else if (q.tier > 0) set({ tier: clampTier(q.tier - 1) })
  } else if (fps > 57 && q.dpr < q.maxDpr && ++calm > 5) { calm = 0; set({ dpr: Math.min(q.maxDpr, q.dpr + 0.1) }) }
}
