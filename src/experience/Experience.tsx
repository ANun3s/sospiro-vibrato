import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'
import { useEffect, useRef, useState } from 'react'
import { ACESFilmicToneMapping, HalfFloatType, NoToneMapping, PCFShadowMap, Vector3, WebGLRenderTarget, type Camera, type Scene, type WebGLRenderer } from 'three'
import { loadBotanicals, loadBottle, essentials, type Pack } from './Materials/assets'
import { time } from './Materials/materials'
import { Bottle } from './Perfume/Bottle'
import { Rig } from './Camera/Rig'
import { Lights } from './Lighting/Lights'
import { Notes } from './Botanicals/Notes'
import { Drift } from './Botanicals/Drift'
import { Backdrop, Mist, Particles, Title } from './Scene/Atmosphere'
import { Orbits, Pyramid, Rings, Strings } from './Scene/Resonance'
import { Water } from './Water/Water'
import { measure, sample } from './Scene/director'
import { HOTSPOTS, NOTE_BY_ID } from '../data/perfume'
import { live, emitFrame, damp, clamp } from '../utils/live'
import { sampleFrame, useQuality } from '../utils/quality'
import { state } from './Scene/director'
import { Color } from 'three'

const v = new Vector3(), tint = new Color()
/** Primeiro a correr em cada frame: lê a rolagem, amostra a partitura e aplica as interações por cima. */
function Conductor() {
  const s = useRef({ y: -1, ex: 0, pf: 0 })
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05), r = s.current
    time.value += d * (live.reduced ? 0.25 : 1)
    sample(live.scrollY)
    r.ex = damp(r.ex, live.explorer ? 1 : 0, 3, d)
    if (live.explorer && state.orbit > 0.3) state.glow.lerp(tint.set(NOTE_BY_ID[live.explorer].tint), 0.5 * r.ex)
    if (state.rings > 0.02) { // linha do tempo -> ambiente
      r.pf = damp(r.pf, live.perf, 3, d); const k = r.pf, w = state.rings
      tint.set('#8f9a3a').lerp(c2.set(k < 0.5 ? '#8f9a78' : '#8a5526'), k < 0.5 ? k * 2 : 1); if (k >= 0.5) tint.set('#8f9a78').lerp(c2.set('#7a4a22'), (k - 0.5) * 2)
      state.glow.lerp(tint, 0.8 * w); state.glowI *= 1 - 0.35 * k * w; state.part += (0.9 - 0.75 * k) * w; state.partV *= 1.6 - 1.2 * k; state.key *= 1 - 0.28 * k * w
      state.partA.lerp(c2.set('#e9d98a').lerp(tint.set('#d89a4a'), k), w)
    }
    sampleFrame(dt)
  }, -3)
  useFrame(({ camera, scene }) => { // hotspots presos ao modelo
    if (live.viewer.on) for (const h of HOTSPOTS) {
      const b = scene.getObjectByName('bottle-anchor'); v.set(...h.pos); if (b) b.localToWorld(v)
      const facing = v.clone().sub(camera.position).normalize().dot(v.clone().setY(0).normalize()) < 0.12
      v.project(camera); live.screen.set('h:' + h.id, { x: (v.x * 0.5 + 0.5) * live.vw, y: (-v.y * 0.5 + 0.5) * live.vh, z: v.z, vis: facing ? 1 : 0.25 })
    }
    emitFrame()
  })
  return null
}
const c2 = new Color()

function Post({ tier }: { tier: number }) {
  const gl = useThree((s) => s.gl)
  useEffect(() => { gl.toneMapping = tier === 0 ? ACESFilmicToneMapping : NoToneMapping }, [gl, tier])
  if (tier === 0) return null
  return <EffectComposer multisampling={tier === 2 ? 4 : 2} enableNormalPass={false}>
    <Bloom mipmapBlur intensity={0.55} luminanceThreshold={1} luminanceSmoothing={0.25} radius={0.72} />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    <Vignette offset={0.28} darkness={0.62} />
    <Noise blendFunction={BlendFunction.OVERLAY} opacity={0.1} />
  </EffectComposer>
}

/**
 * Compila em paralelo, sem bloquear a página, antes do primeiro desenho.
 * O alvo fictício importa: a cena é desenhada para dentro do compositor, e a saída linear gera programas diferentes.
 */
async function warm(gl: WebGLRenderer, scene: Scene, camera: Camera, post: boolean) {
  const rt = new WebGLRenderTarget(1, 1, { type: HalfFloatType }), prev = gl.getRenderTarget()
  if (post) gl.setRenderTarget(rt)
  const p = gl.compileAsync(scene, camera); gl.setRenderTarget(prev)
  await Promise.race([p, new Promise((r) => setTimeout(r, 9000))]).catch(() => {})
  rt.dispose()
}
function Warm({ post, onDone }: { post: boolean; onDone?: () => void }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    let dead = false
    const id = setTimeout(() => { void warm(gl, scene, camera, post).then(() => { if (!dead) onDone?.() }) }, 0)
    return () => { dead = true; clearTimeout(id) }
  }, []) // eslint-disable-line
  return null
}
/** Revela só depois de alguns quadros completos. */
function Ready({ onReady }: { onReady: () => void }) {
  const n = useRef(0); useFrame(() => { if (++n.current === 3) onReady() }); return null
}

export default function Experience({ onProgress, onReady, onFail }: { onProgress: (p: number) => void; onReady: () => void; onFail: () => void }) {
  const q = useQuality(), [bottle, setBottle] = useState<Pack | null>(null), [bot, setBot] = useState<Pack | null>(null), [run, setRun] = useState(true), [hot, setHot] = useState(false)
  useEffect(() => {
    let dead = false
    essentials.onProgress = (_, l, t) => onProgress(clamp(l / Math.max(t, 7)))
    essentials.onError = () => {}
    loadBottle().then((b) => { if (!dead) setBottle(b) }).catch(onFail)
    return () => { dead = true }
  }, [onFail, onProgress])
  useEffect(() => { // sentinela: pausa quando o conteúdo é opaco ou o separador está oculto
    const id = setInterval(() => { const r = !(live.paused || document.hidden); setRun((x) => (x === r ? x : r)) }, 120)
    return () => clearInterval(id)
  }, [])
  const high = q.tier === 2, density = [0.45, 0.75, 1][q.tier] * (live.mobile ? 0.6 : 1)
  return <Canvas
    dpr={q.dpr} frameloop={run && hot ? 'always' : 'never'} flat shadows={{ enabled: true, type: PCFShadowMap }}
    gl={{ antialias: q.tier === 0, powerPreference: 'high-performance', alpha: false, stencil: false }}
    camera={{ fov: 28, near: 1, far: 70, position: [0, 0.4, 24] }}
    onCreated={({ gl, scene }) => {
      ;(window as any).__scene = scene
      measure()
      gl.domElement.setAttribute('aria-hidden', 'true'); gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onFail() })
      ;Object.assign(window as any, { __gl: gl, __live: live, __state: state })
    }}>
    <color attach="background" args={['#030B08']} />
    <Conductor /><Rig /><Lights shadows={high} /><Backdrop /><Mist />
    <Title /><Water size={[256, 512, 1024][q.tier]} />
    <Particles count={Math.round(900 * density)} />
    <Rings /><Strings points={Math.round(3600 * density)} /><Orbits /><Pyramid density={density} />
    {bottle && <Bottle pack={bottle} shadows={high} />}
    {bottle && <Warm post={q.tier > 0} onDone={() => setHot(true)} />}
    {hot && <Ready onReady={() => { onReady(); loadBotanicals().then((b) => { // monta depois da abertura, para não disputar a GPU com ela; rolar antecipa
      const go = () => { if (live.intro >= 1 || live.scrollY > live.vh * 0.4) setBot(b); else setTimeout(go, 150) }; go()
    }).catch(() => {}) }} />}
    {bot && <><Notes pack={bot} shadows={high} /><Drift pack={bot} density={density} /><Warm post={q.tier > 0} /></>}
    <Post tier={q.tier} />
  </Canvas>
}
