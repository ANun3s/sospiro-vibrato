import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, Mesh, Vector3, type Material } from 'three'
import { NOTES, TIMELINE } from '../../data/perfume'
import type { Pack } from '../Materials/assets'
import { botanicalMaterial, fx, type FxUniforms } from '../Materials/materials'
import { state } from '../Scene/director'
import { live, damp, clamp, smooth } from '../../utils/live'
import { HOME, orbitPos, orbitScale, phase, pyrPos, setNotePosition } from './layout'

const a = new Vector3(), b = new Vector3(), c = new Vector3(), v = new Vector3()

/** As mesmas 14 peças percorrem a narrativa, as órbitas, a pirâmide e a linha do tempo: nada é duplicado. */
export function Notes({ pack, shadows }: { pack: Pack; shadows: boolean }) {
  const items = useMemo(() => NOTES.map((n, i) => {
    const us: FxUniforms[] = [], g = new Group()
    g.name = n.id; g.visible = false
    for (const p of pack.model[n.id] ?? []) { const u = fx(); us.push(u); g.add(new Mesh(p.geo, botanicalMaterial(p, pack.tex, u))) }
    return { n, g, us, seed: i * 1.7, dim: 0, s: 0, hi: 0 }
  }), [pack])
  useEffect(() => { items.forEach((i) => i.g.children.forEach((m) => { m.castShadow = shadows })) }, [items, shadows])
  useEffect(() => () => items.forEach((i) => (i.g.children as Mesh[]).forEach((m) => { m.geometry.dispose(); (m.material as Material).dispose() })), [items])

  const clock = useRef(0)
  useFrame(({ camera }, dt) => {
    dt = Math.min(dt, 0.05)
    const calm = live.reduced ? 0.12 : 1, mob = live.mobile
    clock.current += dt * calm
    if (!live.explorer) phase.t += dt * calm
    const T = clock.current, weight = { saida: state.top, coracao: state.heart, fundo: state.root }
    const beat = TIMELINE[Math.round(live.perf * (TIMELINE.length - 1))].notes
    const o = smooth(state.orbit), p = smooth(state.pyr), sel = live.explorer, layer = live.pyramid.stage
    items.forEach((it, i) => {
      const { n, g } = it, h = HOME[n.id]
      const w = smooth(clamp((weight[n.stage] - (i % 6) * 0.07) / 0.58)) // entrada escalonada
      it.hi = damp(it.hi, state.rings * (beat.includes(n.id) ? 1 : 0), 3, dt)
      const r = state.rings > 0.02 ? smooth(it.hi) : 0, sum = w + o + p + r
      if (sum < 0.004) { g.visible = false; live.screen.delete(n.id); it.s = 0; return }
      const norm = Math.max(1, sum), far = 1 - w

      a.set(h[0] * (mob ? 0.66 : 1), h[1] * (mob ? 0.95 : 1), h[2]).multiplyScalar(1 + far * 0.9)
      a.y += far * (n.stage === 'fundo' ? -1.6 : n.stage === 'coracao' ? 1.4 : -0.6) + Math.sin(T * 0.6 + it.seed) * 0.05
      c.copy(a).multiplyScalar(w)
      c.addScaledVector(orbitPos(n.id, b), o).addScaledVector(pyrPos(n.id, b), p)
      const bi = beat.indexOf(n.id), ba = (bi < 0 ? i : bi) * 2.1 + 0.9 + T * 0.08
      c.addScaledVector(b.set(Math.cos(ba) * (mob ? 1.45 : 2), Math.sin(T * 0.4 + it.seed) * 0.1 + 0.1 + (bi < 0 ? 0 : bi - 1) * 0.55, Math.sin(ba) * 1.3), r)
      c.divideScalar(sum > 1 ? sum : Math.max(sum, 0.35))

      const isSel = sel === n.id, isHover = live.explorerHover === n.id
      const target = (h[3] * (mob ? 0.86 : 1) * w * (0.6 + 0.4 * w) + 0.62 * orbitScale() * (isSel ? 1.32 : isHover ? 1.14 : 1) * o + (n.stage === 'saida' ? 0.42 : 0.52) * p + 0.6 * r) / norm
      it.s = it.s === 0 ? target : damp(it.s, target, 9, dt)
      g.visible = it.s > 0.01
      g.position.copy(c); g.scale.setScalar(Math.max(0.001, it.s)); setNotePosition(n.id, c)
      g.rotation.set(
        h[4] + Math.sin(T * 0.35 + it.seed) * 0.12 + far * (1 - Math.max(o, p, r)) * 1.2,
        h[5] * (1 - o) + Math.max(o, p) * Math.sin(T * 0.22 + it.seed) * 0.45 + Math.sin(T * 0.27 + it.seed) * 0.16 + live.px * 0.1,
        h[6] + Math.sin(T * 0.3 + it.seed * 2) * 0.08 - far * (1 - Math.max(o, p, r)) * 0.9,
      )
      it.dim = damp(it.dim, Math.max(o * (sel && !isSel && !isHover ? 1 : 0), p * (layer && layer !== n.stage ? 0.85 : 0)), 5, dt)
      v.copy(c).project(camera)
      // não passa por baixo da coluna de texto do explorador
      const reveal = clamp(sum * 1.25) * (mob || isSel ? 1 : 1 - o * smooth(clamp((v.x - 0.1) / 0.16)))
      for (const u of it.us) { u.uReveal.value = reveal; u.uDim.value = it.dim }
      if (o > 0.5) { live.screen.set(n.id, { x: (v.x * 0.5 + 0.5) * live.vw, y: (-v.y * 0.5 + 0.5) * live.vh, z: v.z, vis: c.z < -0.2 && Math.abs(c.x) < 1.15 ? 0.55 : Math.min(o, reveal) }) } else live.screen.delete(n.id)
    })
  })
  return <>{items.map((i) => <primitive key={i.n.id} object={i.g} />)}</>
}
