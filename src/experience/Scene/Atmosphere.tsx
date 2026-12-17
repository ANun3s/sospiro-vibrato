import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, Camera, CanvasTexture, Color, HalfFloatType, Mesh, PerspectiveCamera, PlaneGeometry, ShaderMaterial, Vector2, Vector3, WebGLRenderTarget } from 'three'
import { NOISE } from '../Shaders/noise'
import { time } from '../Materials/materials'
import { state } from './director'
import { live, damp, smooth } from '../../utils/live'

export const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n'
const p = new Vector3()

/** Fundo de estúdio em espaço de ecrã: halo preso ao frasco, névoa e feixes de luz.
 * Tudo aqui é suave: calcula-se em 384×216 e amplia-se, com grão contra banding à resolução final. */
export function Backdrop() {
  const { rt, flat, quad, cam } = useMemo(() => {
    const rt = new WebGLRenderTarget(384, 216, { type: HalfFloatType, depthBuffer: false })
    const flat = new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uMap: { value: rt.texture }, uT: time }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy*2.,1.,1.);}',
      fragmentShader: `varying vec2 vUv;uniform sampler2D uMap;uniform float uT;${NOISE}void main(){vec3 c=texture2D(uMap,vUv).rgb+(h31(vec3(gl_FragCoord.xy,fract(uT)))-.5)*.0035;gl_FragColor=vec4(max(c,0.),1.);${OUT}}` })
    return { rt, flat, quad: new Mesh(new PlaneGeometry(1, 1)), cam: new Camera() }
  }, [])
  const mat = useMemo(() => new ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { uT: time, uBase: { value: new Color() }, uGlow: { value: new Color() }, uMist: { value: new Color() }, uI: { value: 0 }, uR: { value: 0.5 }, uM: { value: 0 }, uC: { value: new Vector2() }, uA: { value: 1 }, uW: { value: 0 }, uH: { value: 0 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy*2.,1.,1.);}',
    fragmentShader: `varying vec2 vUv;uniform float uT,uI,uR,uM,uA,uW,uH;uniform vec3 uBase,uGlow,uMist;uniform vec2 uC;${NOISE}
      void main(){
        vec2 q=(vUv-uC)*vec2(uA,1.);float r=length(q*vec2(.82,1.));
        float m=fbm3(vec3(q*1.7+vec2(uT*.018,0.),uT*.03));
        float halo=exp(-pow(r/(uR*.62),2.))*.62+exp(-r/uR*1.7)*.30;
        halo*=.72+.62*m;
        // feixes vindos do alto
        vec2 s=(vUv-vec2(uC.x-.12,1.35))*vec2(uA,1.);float a=atan(s.x,-s.y);
        float beam=smoothstep(.42,0.,abs(a-.10))*(.35+.65*n3(vec3(a*13.,uT*.05,2.)))*smoothstep(1.7,.2,length(s));
        vec3 c=uBase*(.5+.5*smoothstep(1.35,.1,r));
        c+=uGlow*(halo*uI*.55+beam*uI*.07);
        c+=uMist*uM*.085*smoothstep(.28,.82,m)*smoothstep(1.2,.1,r);
        // linha do horizonte sobre a água
        c+=uGlow*uW*.10*exp(-pow((vUv.y-uH)/.035,2.))*exp(-abs(q.x)*1.6);
        gl_FragColor=vec4(max(c,0.),1.);}`,
  }), [])
  useEffect(() => () => { mat.dispose(); flat.dispose(); rt.dispose(); quad.geometry.dispose() }, [mat, flat, rt, quad])
  useFrame(({ camera, gl }) => {
    const u = mat.uniforms, i = smooth(live.intro * 1.6)
    u.uBase.value.copy(state.base); u.uGlow.value.copy(state.glow); u.uMist.value.copy(state.mistC)
    u.uI.value = state.glowI * i; u.uR.value = state.glowR; u.uM.value = state.mist * i; u.uA.value = live.vw / live.vh; u.uW.value = state.water * i
    p.set(0, 0.25, 0).project(camera); u.uC.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5)
    p.set(0, WATER_Y, -30).project(camera); u.uH.value = p.y * 0.5 + 0.5
    quad.material = mat; quad.frustumCulled = false; const prev = gl.getRenderTarget(); gl.setRenderTarget(rt); gl.render(quad, cam); gl.setRenderTarget(prev)
  })
  return <mesh frustumCulled={false} renderOrder={-100} material={flat} userData={{ noReflect: true }}><planeGeometry args={[1, 1]} /></mesh>
}
export const WATER_Y = -2.2

/** Título monumental dentro da cena: o frasco fica à frente, a água reflete-o e as letras vibram como uma corda. */
export function Title() {
  const ref = useRef<Mesh>(null), gl = useThree((s) => s.gl)
  const { mat, geo, tex } = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 4096; c.height = 1024
    const tex = new CanvasTexture(c); tex.anisotropy = 8
    const mat = new ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uT: time, uMap: { value: tex }, uA: { value: 0 }, uR: { value: 0 }, uAmp: { value: 0 }, uX: { value: 0 }, uGlow: { value: new Color() } },
      vertexShader: `varying vec2 vUv;uniform float uT,uAmp;void main(){vUv=uv;vec3 q=position;float e=sin(uv.x*3.14159);
        q.y+=e*uAmp*(sin(uv.x*18.85+uT*9.)*.6+sin(uv.x*31.4-uT*13.)*.4);q.z+=e*uAmp*cos(uv.x*12.5+uT*7.)*1.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
      fragmentShader: `varying vec2 vUv;uniform sampler2D uMap;uniform float uA,uR,uX,uT;uniform vec3 uGlow;
        void main(){float l=uv_r();vec2 q=vUv;float k=smoothstep(0.,1.,clamp(uR*1.9-l*.9,0.,1.));q.y+=(1.-k)*.75;
          float a=q.y<1.?texture2D(uMap,q).a:0.;
          vec3 c=mix(vec3(.40,.385,.335),vec3(.86,.83,.75),smoothstep(.12,.85,vUv.y));
          c+=vec3(.5,.36,.16)*exp(-pow((vUv.x-uX)/.09,2.))*.55;c=mix(c,uGlow*1.6,.16);
          gl_FragColor=vec4(c,a*uA*k);${OUT}}`.replace('uv_r()', 'abs(vUv.x-.5)*2.'),
    })
    return { mat, tex, geo: new PlaneGeometry(1, 0.25, 160, 1) }
  }, [])
  useEffect(() => {
    let dead = false
    document.fonts.load('500 400px "Bodoni Moda Variable"', 'VIBRATO').finally(() => {
      if (dead) return
      const c = tex.image as HTMLCanvasElement, g = c.getContext('2d')!
      g.clearRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'
      const fam = '"Bodoni Moda Variable", "Bodoni MT", Didot, serif', s = 'VIBRATO'
      g.font = `500 1000px ${fam}`
      // espacejamento ótico manual, par a par
      const kern = [-0.005, 0.02, 0.012, -0.03, -0.075, -0.03], w = [...s].map((k) => g.measureText(k).width)
      const tot = w.reduce((a, b) => a + b, 0) + kern.reduce((a, b) => a + b, 0) * 1000, fs = 1000 * (4040 / tot)
      g.font = `500 ${fs}px ${fam}`
      let x = 28; const y = 512 + fs * 0.35
      ;[...s].forEach((k, i) => { g.fillText(k, x, y); x += (w[i] * fs) / 1000 + (kern[i] ?? 0) * fs })
      tex.needsUpdate = true; gl.initTexture(tex)
    })
    return () => { dead = true; mat.dispose(); geo.dispose(); tex.dispose() }
  }, [mat, geo, tex, gl])
  const amp = useRef(0.2)
  useFrame(({ camera, clock }, dt) => {
    const m = ref.current!, u = mat.uniforms, cam = camera as PerspectiveCamera, a = state.title
    m.visible = a > 0.01 && live.intro > 0.3; if (!m.visible) return
    const z = -1.9, h = 2 * Math.tan((cam.fov * Math.PI) / 360) * (state.dist - z), w = Math.min(h * cam.aspect * (live.mobile ? 0.9 : 0.93), 15.5)
    m.scale.setScalar(w)
    m.position.set(live.px * -0.16, (live.mobile ? 2.42 : 1.42) + (1 - a) * 2.2, z); m.rotation.y = live.px * 0.035
    amp.current = damp(amp.current, Math.min(0.02, Math.abs(live.velocity) * 0.0006) + (live.intro < 1 ? 0.012 : 0.0012), 2.4, Math.min(dt, 0.05))
    u.uAmp.value = live.reduced ? 0 : amp.current; u.uA.value = a; u.uR.value = smooth((live.intro - 0.42) / 0.58); u.uGlow.value.copy(state.glow)
    u.uX.value = 0.5 + live.px * 0.45 + Math.sin(clock.elapsedTime * 0.25) * 0.15
  })
  return <mesh ref={ref} geometry={geo} material={mat} renderOrder={-10} />
}

const HALO = 'float d=length(gl_PointCoord-.5);'
/** Partículas: óleos cítricos, pólen ou pó dourado conforme o capítulo. As próximas desfocam, como numa objetiva luminosa. */
export function Particles({ count }: { count: number }) {
  const { geo, mat } = useMemo(() => {
    const g = new PlaneGeometry(); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g.setIndex(null)
    const pos = new Float32Array(count * 3), s = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) { pos.set([(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 8, (Math.random() - 0.62) * 12], i * 3); s.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4) }
    return { geo: { pos, s }, mat: new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending,
      uniforms: { uT: time, uO: { value: 0 }, uS: { value: 1 }, uV: { value: 0.4 }, uP: { value: 0 }, uB: { value: 0 }, uA: { value: new Color() }, uC: { value: new Color() }, uM: { value: new Vector2() } },
      vertexShader: `attribute vec4 s;uniform float uS,uP,uB,uT;uniform vec2 uM;varying float vA,vB,vK;${NOISE}
        void main(){vec3 q=position;float t=uP*(.4+s.x);
          q.y=mod(q.y+4.+t*.35,8.)-4.;q.x+=sin(t*.5+s.y*40.)*.5+sin(q.y*1.3+s.z*20.)*.25;q.z+=cos(t*.4+s.z*30.)*.4;
          float r=length(q.xy);q.xy+=normalize(q.xy+.001)*uB*.7*exp(-r*.5)*sin(uT*.8+s.w*6.28);
          vec4 v=modelViewMatrix*vec4(q,1.);vec2 d=v.xy/-v.z*4.-uM*vec2(2.,1.);v.xy+=normalize(d+.0001)*exp(-dot(d,d)*3.5)*.32;
          gl_Position=projectionMatrix*v;float near=smoothstep(9.,4.5,-v.z);
          gl_PointSize=uS*(1.6+s.w*s.w*5.+near*26.)*(9./max(-v.z,1.));
          vA=mix(.30+.7*s.z,.07,near)*(.6+.4*sin(uT*(.6+s.y*1.4)+s.x*6.28));vB=near;vK=s.y;}`,
      fragmentShader: `uniform vec3 uA,uC;uniform float uO;varying float vA,vB,vK;void main(){${HALO}
          float a=mix(exp(-d*d*26.),smoothstep(.5,.42,d)*.55,vB);if(d>.5)discard;gl_FragColor=vec4(mix(uA,uC,vK)*a*vA*uO,1.);${OUT}}`,
    }) }
  }, [count])
  useEffect(() => () => mat.dispose(), [mat])
  const ph = useRef(0)
  useFrame(({ gl }, dt) => {
    const u = mat.uniforms; ph.current += Math.min(dt, 0.05) * state.partV * (live.reduced ? 0.1 : 1) * 2.2
    u.uP.value = ph.current; u.uO.value = state.part * smooth((live.intro - 0.4) / 0.6); u.uS.value = gl.getPixelRatio() * (live.vh / 900); u.uB.value = state.burst
    u.uA.value.copy(state.partA); u.uC.value.copy(state.partB); u.uM.value.set(live.px, -live.py)
  })
  return <points frustumCulled={false} material={mat} renderOrder={20} userData={{ noReflect: true }}>
    <bufferGeometry key={count}><bufferAttribute attach="attributes-position" args={[geo.pos, 3]} /><bufferAttribute attach="attributes-s" args={[geo.s, 4]} /></bufferGeometry>
  </points>
}

/** Névoa em dois planos: volume simulado, sem ray marching. */
export function Mist() {
  const mats = useMemo(() => [0, 1].map((i) => new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uT: time, uC: { value: new Color() }, uO: { value: 0 }, uS: { value: i * 9.3 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vUv;uniform float uT,uO,uS;uniform vec3 uC;${NOISE}
      void main(){vec2 q=vUv*vec2(5.,2.2);float m=fbm3(vec3(q+vec2(uT*.05*(uS>1.?-1.:1.),0.),uT*.04+uS))*1.14;
      float e=smoothstep(0.,.3,vUv.x)*smoothstep(1.,.7,vUv.x)*smoothstep(0.,.4,vUv.y)*smoothstep(1.,.35,vUv.y);gl_FragColor=vec4(uC*.8,smoothstep(.34,.9,m)*e*uO);${OUT}}`,
  })), [])
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats])
  const refs = useRef<(Mesh | null)[]>([])
  useFrame(({ camera }) => mats.forEach((m, i) => {
    m.uniforms.uC.value.copy(state.mistC); m.uniforms.uO.value = state.mist * [0.34, 0.2][i] * smooth(live.intro)
    const o = refs.current[i]; if (o) { o.quaternion.copy(camera.quaternion); o.visible = m.uniforms.uO.value > 0.01 }
  }))
  return <>{mats.map((m, i) => <mesh key={i} ref={(r) => { refs.current[i] = r }} material={m} position={[0, [-1.2, -1.75][i], [-1.6, 1.9][i]]} renderOrder={i ? 15 : -5} userData={{ noReflect: true }}><planeGeometry args={[15, 4.2]} /></mesh>)}</>
}
