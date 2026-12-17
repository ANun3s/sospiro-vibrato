import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { PerspectiveCamera, Vector3 } from 'three'
import { state } from '../Scene/director'
import { live, damp, lerp, smooth, clamp } from '../../utils/live'
import { notePosition } from '../Botanicals/layout'

const look = new Vector3(), tmp = new Vector3()

/** Câmara esférica com deslocamento de lente: o enquadramento muda sem distorcer a perspetiva. */
export function Rig() {
  const c = useRef({ th: 0, ph: 0.05, d: 24, x: 0, y: 0, z: 0, sx: 0, sy: 0, e: 0, v: 0, init: false })
  useFrame(({ camera }, dt) => {
    const cam = camera as PerspectiveCamera, s = c.current, w = live.viewer
    dt = Math.min(dt, 0.05)
    s.v = damp(s.v, w.on ? 1 : 0, 3.2, dt)
    s.e = damp(s.e, live.explorer && state.orbit > 0.6 ? 1 : 0, 2.6, dt)
    const calm = live.reduced ? 0.15 : 1, intro = smooth(live.intro)
    let th = state.theta - live.px * 0.05 * calm, ph = state.phi + live.py * 0.025 * calm
    let d = state.dist + (1 - intro) * 7, ty = state.ty, tx = 0, tz = 0, sx = state.sx, sy = state.sy
    if (s.e > 0.001 && live.explorer) { // aproximação à nota escolhida
      notePosition(live.explorer, tmp)
      const k = s.e * 0.62
      tx = tmp.x * k; ty = lerp(ty, tmp.y, k); tz = tmp.z * k; d = lerp(d, d * 0.64, s.e); if (!live.mobile) sx -= 0.07 * s.e
    }
    th = lerp(th, w.theta, s.v); ph = lerp(ph, w.phi, s.v); d = lerp(d, w.dist * (live.mobile ? (w.hotspot ? 1.45 : 1.62) : 1), s.v); ty = lerp(ty, w.y, s.v)
    sx = lerp(sx, w.hotspot && !live.mobile ? 0.12 : 0, s.v); sy = lerp(sy, live.mobile ? (w.hotspot ? 0.1 : 0.035) : 0, s.v)
    const k = w.on ? 5 : 6.5
    if (!s.init) Object.assign(s, { th, ph, d, x: tx, y: ty, z: tz, sx, sy, init: true })
    s.th = damp(s.th, th, k, dt); s.ph = damp(s.ph, ph, k, dt); s.d = damp(s.d, d, k, dt)
    s.x = damp(s.x, tx, 3, dt); s.y = damp(s.y, ty, k, dt); s.z = damp(s.z, tz, 3, dt)
    s.sx = damp(s.sx, sx, k, dt); s.sy = damp(s.sy, sy, k, dt)
    const cp = Math.cos(s.ph)
    look.set(s.x, s.y, s.z)
    cam.position.set(s.x + Math.sin(s.th) * cp * s.d, Math.max(-1.75, s.y + Math.sin(s.ph) * s.d), s.z + Math.cos(s.th) * cp * s.d)
    cam.lookAt(look)
    cam.aspect = live.vw / live.vh
    cam.setViewOffset(live.vw, live.vh, -s.sx * live.vw, s.sy * live.vh, live.vw, live.vh)
    cam.near = clamp(s.d - 9, 0.4, 6)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }, -2)
  return null
}
