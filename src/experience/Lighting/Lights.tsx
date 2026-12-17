import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import type { DirectionalLight } from 'three'
import { studioEnvironment } from './environment'
import { state } from '../Scene/director'
import { live, smooth, clamp } from '../../utils/live'

export function Lights({ shadows }: { shadows: boolean }) {
  const { gl, scene } = useThree()
  const key = useRef<DirectionalLight>(null), fill = useRef<DirectionalLight>(null), rimL = useRef<DirectionalLight>(null), rimR = useRef<DirectionalLight>(null)
  useEffect(() => {
    const rt = studioEnvironment(gl)
    scene.environment = rt.texture
    return () => { scene.environment = null; rt.dispose() }
  }, [gl, scene])
  useFrame(({ clock }) => {
    // abertura: contorno, depois metal, depois luz plena
    const i = live.intro, rimIn = smooth(i / 0.35), envIn = smooth((i - 0.2) / 0.5), keyIn = smooth((i - 0.45) / 0.55), t = clock.elapsedTime
    const k = key.current!, f = fill.current!, l = rimL.current!, r = rimR.current!
    k.intensity = state.key * keyIn; k.color.copy(state.keyC); k.position.set(-5 + live.px * 2.2, 5.5 - live.py * 1.2, 7)
    f.intensity = state.fill * keyIn
    l.intensity = state.rim * rimIn * 1.1; l.color.copy(state.rimC)
    r.intensity = state.rim * rimIn * 1.35; r.color.copy(state.glow).lerp(state.rimC, 0.25)
    scene.environmentIntensity = state.env * envIn
    scene.environmentRotation.y = state.envRot + live.px * 0.22 + (1 - clamp(i)) * 2.4 + (live.reduced ? 0 : Math.sin(t * 0.17) * 0.12)
  })
  return <>
    <directionalLight ref={key} castShadow={shadows} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.02} shadow-radius={5}>
      <orthographicCamera attach="shadow-camera" args={[-3.2, 3.2, 3.2, -3.2, 1, 18]} />
    </directionalLight>
    <directionalLight ref={fill} position={[6, 0.5, 6]} color="#9cc9b0" />
    <directionalLight ref={rimL} position={[-6, 3, -5]} />
    <directionalLight ref={rimR} position={[6.5, 2, -5.5]} />
  </>
}
