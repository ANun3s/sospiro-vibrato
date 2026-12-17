import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, Mesh, type Material } from 'three'
import type { Pack } from '../Materials/assets'
import { bottleMaterials, fx } from '../Materials/materials'
import { state } from '../Scene/director'
import { live, damp, smooth, lerp } from '../../utils/live'

export function Bottle({ pack, shadows }: { pack: Pack; shadows: boolean }) {
  const ref = useRef<Group>(null)
  const { u, meshes } = useMemo(() => {
    const u = fx(0), mats = bottleMaterials(pack.tex, u)
    return { u, meshes: Object.values(pack.model).flat().map((p) => { const m = new Mesh(p.geo, mats[p.mat]); m.name = p.mat; return m }) }
  }, [pack])
  useEffect(() => { meshes.forEach((m) => { m.castShadow = m.receiveShadow = shadows }) }, [meshes, shadows])
  useEffect(() => () => meshes.forEach((m) => { m.geometry.dispose(); (m.material as Material).dispose() }), [meshes])

  const r = useRef({ y: -1.4, x: 0, v: 0 })
  useFrame(({ clock }, dt) => {
    const g = ref.current!, t = clock.elapsedTime, calm = live.reduced ? 0 : 1, s = r.current
    dt = Math.min(dt, 0.05)
    s.v = damp(s.v, live.viewer.on ? 1 : 0, 3, dt)
    const q = 1 - s.v, intro = smooth(live.intro)
    const ry = (state.rot + Math.sin(t * 0.22) * 0.16 * calm + live.px * 0.16) * q + lerp(-1.5, 0, intro)
    s.y = damp(s.y, ry, 5, dt)
    s.x = damp(s.x, (live.py * -0.05 + state.tilt) * q, 4, dt)
    g.rotation.set(s.x, s.y, Math.sin(t * 0.31) * 0.012 * calm * q)
    g.position.y = state.lift + Math.sin(t * 0.55) * 0.045 * calm * q + lerp(-0.5, 0, intro)
    u.uReveal.value = state.bottle
    g.visible = state.bottle > 0.01
  })
  return <group ref={ref} name="bottle-anchor">{meshes.map((m) => <primitive key={m.uuid} object={m} />)}</group>
}
