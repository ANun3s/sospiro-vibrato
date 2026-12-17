import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Group, InstancedBufferAttribute, InstancedBufferGeometry, MeshBasicMaterial, ShaderMaterial, TubeGeometry, Vector3, Mesh } from 'three'
import { NOISE } from '../Shaders/noise'
import { time } from '../Materials/materials'
import { state } from './director'
import { OUT } from './Atmosphere'
import { live, damp, smooth, lerp } from '../../utils/live'
import { orbitPoint, orbitScale, ORBITS, PYR, pyr, pyrY } from '../Botanicals/layout'
import { NOTE_BY_ID, type Stage } from '../../data/perfume'

const STAGES = ['saida', 'coracao', 'fundo'] as Stage[]
const glowMat = (o: ConstructorParameters<typeof ShaderMaterial>[0]) => new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, ...o })

/** Ondas de projeção: anéis que nascem no frasco. A linha do tempo encolhe e acalma a vibração. */
export function Rings() {
  const N = 11
  const { geo, mat } = useMemo(() => {
    const S = 220, pos: number[] = [], idx: number[] = []
    for (let i = 0; i <= S; i++) for (let k = 0; k < 4; k++) { const b = (k / 4) * 6.2832; pos.push((i / S) * 6.2832, Math.cos(b), Math.sin(b)) }
    for (let i = 0; i < S; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + ((k + 1) % 4); idx.push(a, a + 4, b, b, a + 4, b + 4) }
    const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx)
    g.setAttribute('k', new InstancedBufferAttribute(new Float32Array(Array.from({ length: N }, (_, i) => i / N)), 1)); g.instanceCount = N
    return { geo: g, mat: glowMat({
      uniforms: { uP: { value: 0 }, uO: { value: 0 }, uR: { value: 5 }, uV: { value: 0.2 }, uT: time, uC: { value: new Color() } },
      vertexShader: `attribute float k;uniform float uP,uR,uV,uT;varying float vA;void main(){float f=fract(k+uP);float a=position.x;float r=1.02+f*uR;
        float w=(sin(a*9.+uT*2.2+k*20.)*.6+sin(a*14.-uT*2.9+k*9.)*.4)*uV*(.04+f*1.15);float th=.004+.004*(1.-f);
        vec3 c=vec3(cos(a),0.,sin(a));vec3 q=c*(r+position.y*th+w*.25)+vec3(0.,position.z*th+w*.55,0.);
        vA=smoothstep(0.,.10,f)*pow(1.-f,1.5);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
      fragmentShader: `uniform vec3 uC;uniform float uO;varying float vA;void main(){gl_FragColor=vec4(uC*vA*uO,1.);${OUT}}`,
    }) }
  }, [])
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])
  const m = useRef<Mesh>(null), p = useRef({ ph: 0, perf: 0 })
  useFrame((_, dt) => {
    const u = mat.uniforms, s = p.current; dt = Math.min(dt, 0.05); s.perf = damp(s.perf, live.perf, 3, dt)
    const e = smooth(s.perf); s.ph += dt * lerp(0.2, 0.05, e) * (live.reduced ? 0.15 : 1)
    u.uP.value = s.ph; u.uR.value = lerp(5.2, 0.75, e); u.uV.value = lerp(0.22, 0.04, e); u.uO.value = state.rings * lerp(0.75, 0.5, e)
    u.uC.value.set('#e9d48f').lerp(tmpC.set('#c47f3c'), e); m.current!.visible = state.rings > 0.01
  })
  return <mesh ref={m} geometry={geo} material={mat} frustumCulled={false} position-y={0.1} renderOrder={8} />
}
const tmpC = new Color()

/** Cordas: linhas douradas em vibração que se desfazem em partículas aromáticas. */
export function Strings({ points }: { points: number }) {
  const FN = `uniform float uT,uQ;float env(float x){return smoothstep(0.,.10,x)*smoothstep(1.,.90,x);}
    vec3 str(float x,float k){float f=k*2.-1.;float e=env(x);float a=(.16+.5*abs(f))*e;
      float y=f*mix(.35,2.5,smoothstep(0.,.75,x))+a*(sin(x*9.42+uT*.9+f*2.6)*.55+sin(x*18.85-uT*1.3+f*4.)*.28+sin(x*47.+uT*5.+k*30.)*.05);
      float z=sin(x*5.+f*3.+uT*.4)*1.5*f+cos(f*9.)*.5;return vec3((x-.5)*19.,y,z);}`
  const { lines, lm, pts, pm } = useMemo(() => {
    const N = 34, S = 260, pos: number[] = [], idx: number[] = []
    for (let i = 0; i <= S; i++) pos.push(i / S, -1, 0, i / S, 1, 0)
    for (let i = 0; i < S; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3) }
    const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx)
    g.setAttribute('k', new InstancedBufferAttribute(new Float32Array(Array.from({ length: N }, (_, i) => i / (N - 1))), 1)); g.instanceCount = N
    const un = { uT: time, uQ: { value: 0 }, uO: { value: 0 }, uS: { value: 1 } }
    const lm = glowMat({ side: 2, uniforms: un,
      vertexShader: `attribute float k;varying float vX,vK;${FN}void main(){vX=position.x;vK=k;vec4 a=modelViewMatrix*vec4(str(vX,k),1.),b=modelViewMatrix*vec4(str(vX+.004,k),1.);
        vec2 d=normalize(b.xy-a.xy);a.xy+=vec2(-d.y,d.x)*position.y*(.0055+.006*step(.97,fract(k*17.)));gl_Position=projectionMatrix*a;}`,
      fragmentShader: `uniform float uQ,uO,uT;varying float vX,vK;${NOISE}void main(){float n=n3(vec3(vX*22.,vK*31.,uT*.15));float cut=1.35-uQ*1.5;
        float a=smoothstep(cut+.12,cut-.12,vX+n*.35);float s=exp(-pow(fract(vX*1.-uT*.09+vK*.7)-.5,2.)*46.);
        gl_FragColor=vec4(mix(vec3(.46,.31,.13),vec3(.95,.76,.44),s)*a*uO*(.35+.85*s)*smoothstep(0.,.12,vX)*smoothstep(1.,.88,vX),1.);${OUT}}` })
    const pg = new BufferGeometry(), a = new Float32Array(points * 3), b = new Float32Array(points * 3)
    for (let i = 0; i < points; i++) { a.set([Math.random(), Math.floor(Math.random() * N) / (N - 1), Math.random()], i * 3); b.set([Math.random(), Math.random(), Math.random()], i * 3) }
    pg.setAttribute('position', new BufferAttribute(a, 3)); pg.setAttribute('s', new BufferAttribute(b, 3))
    const pm = glowMat({ uniforms: un,
      vertexShader: `attribute vec3 s;uniform float uS;varying float vA;${NOISE}${FN}void main(){float x=position.x;float n=n3(vec3(x*22.,position.y*31.,uT*.15));float cut=1.35-uQ*1.5;
        float f=clamp((x+n*.35-cut)*1.5,0.,1.);vec3 q=str(x,position.y);float l=fract(s.x+uT*.035);
        q+=((vec3(n3(q*.6+s*3.+uT*.1),n3(q*.6+s*3.+9.-uT*.08),n3(q*.6+s*3.+20.))-.5)*vec3(1.6,2.6,2.6)+vec3(.8,.7,.3)*l)*f*1.6;
        vec4 v=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=uS*(1.8+s.y*s.y*5.)*(9./-v.z);vA=smoothstep(0.,.15,f)*(1.-l*.6)*(.4+.6*s.z);}`,
      fragmentShader: `uniform float uO;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.98,.76,.42)*exp(-d*d*24.)*vA*uO,1.);${OUT}}` })
    return { lines: g, lm, pts: pg, pm }
  }, [points]) // eslint-disable-line
  useEffect(() => () => { lines.dispose(); lm.dispose(); pts.dispose(); pm.dispose() }, [lines, lm, pts, pm])
  const g = useRef<Group>(null)
  useFrame(({ gl }) => { const u = lm.uniforms; g.current!.visible = state.strings > 0.01; u.uO.value = state.strings; u.uQ.value = state.stringP; u.uS.value = gl.getPixelRatio() * (live.vh / 900); g.current!.rotation.x = live.py * 0.05; g.current!.scale.x = live.mobile ? 0.55 : 1 })
  return <group ref={g}><mesh geometry={lines} material={lm} frustumCulled={false} /><points geometry={pts} material={pm} frustumCulled={false} /></group>
}

/** Traçado das três órbitas do explorador. */
export function Orbits() {
  const m = useMemo(() => STAGES.map((s) => {
    const c = new CatmullRomCurve3(Array.from({ length: 64 }, (_, i) => { const v = orbitPoint(s, (i / 64) * Math.PI * 2, new Vector3()); return v.divideScalar(orbitScale()) }), true)
    return new Mesh(new TubeGeometry(c, 220, 0.0055, 4, true), new MeshBasicMaterial({ color: '#C6A15B', transparent: true, depthWrite: false, opacity: 0 }))
  }), [])
  useEffect(() => () => m.forEach((x) => { x.geometry.dispose(); x.material.dispose() }), [m])
  useFrame((_, dt) => m.forEach((x, i) => {
    const sel = live.explorer ? NOTE_BY_ID[live.explorer].stage : null, o = smooth(state.orbit)
    x.material.opacity = damp(x.material.opacity, o * (sel ? (sel === STAGES[i] ? 0.8 : 0.1) : 0.42), 5, dt); x.visible = o > 0.01; x.scale.setScalar(orbitScale() * lerp(0.7, 1, o))
  }))
  return <>{m.map((x, i) => <primitive key={ORBITS[STAGES[i]].r} object={x} />)}</>
}

const PC: Record<Stage, [string, string]> = { saida: ['#D6D77A', '#DE796A'], coracao: ['#F2EDE1', '#D9A79B'], fundo: ['#AD773D', '#E1C78E'] }
/** Pirâmide: três membranas suspensas com ondas estacionárias. Em cima, rápida e leve; em baixo, lenta e densa. */
export function Pyramid({ density }: { density: number }) {
  const L = useMemo(() => STAGES.map((s, i) => {
    const R = PYR[s].r, [a, b] = PC[s], n = Math.round([150, 260, 520][i] * density)
    const disc = glowMat({ side: 2, uniforms: { uT: time, uO: { value: 0 }, uA: { value: new Color(a) }, uB: { value: new Color(b) }, uV: { value: [1.5, 0.8, 0.35][i] }, uN: { value: [7, 5, 3][i] } },
      vertexShader: 'varying vec2 vP;uniform float uT,uV,uN;void main(){vP=position.xy;vec3 q=position;float r=length(vP);q.z+=sin(atan(vP.y,vP.x)*uN+uT*uV*1.6)*.07*r*r+sin(r*9.-uT*uV*2.)*.025;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}',
      fragmentShader: `varying vec2 vP;uniform float uT,uO,uV,uN;uniform vec3 uA,uB;void main(){float r=length(vP),a=atan(vP.y,vP.x);
        float w=r*13.+sin(a*uN+uT*uV)*.55-uT*uV*.35;float f=fwidth(w);float l=smoothstep(f*1.3,0.,abs(fract(w)-.5)-.0)*.0+smoothstep(f*1.5,0.,min(fract(w),1.-fract(w)));
        float rim=smoothstep(.02,0.,abs(r-.985));float k=smoothstep(1.,.97,r);vec3 c=mix(uA,uB,r)*(l*.42*smoothstep(.1,.5,r)+.045)+vec3(.95,.74,.42)*rim*.9;gl_FragColor=vec4(c*k*uO,1.);${OUT}}` })
    const pg = new BufferGeometry(), p = new Float32Array(n * 3), sd = new Float32Array(n)
    for (let j = 0; j < n; j++) { const r = Math.sqrt(Math.random()) * R, q = Math.random() * 6.283; p.set([Math.cos(q) * r, (Math.random() - 0.3) * 0.9, Math.sin(q) * r], j * 3); sd[j] = Math.random() }
    pg.setAttribute('position', new BufferAttribute(p, 3)); pg.setAttribute('s', new BufferAttribute(sd, 1))
    const pm = glowMat({ uniforms: { uT: time, uO: { value: 0 }, uS: { value: 1 }, uV: disc.uniforms.uV, uA: disc.uniforms.uA, uB: disc.uniforms.uB },
      vertexShader: 'attribute float s;uniform float uT,uS,uV;varying float vA,vK;void main(){vec3 q=position;float h=fract(s+uT*.05*uV+q.y*.2);q.y=h*.95-.1;q.x+=sin(uT*uV+s*30.)*.06;vec4 v=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=uS*(2.+s*4.)*(9./-v.z);vA=sin(h*3.14159);vK=fract(s*7.);}',
      fragmentShader: `uniform vec3 uA,uB;uniform float uO;varying float vA,vK;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(uA,uB,vK)*exp(-d*d*24.)*vA*uO,1.);${OUT}}` })
    return { s, R, disc, pg, pm }
  }), [density])
  useEffect(() => () => L.forEach((l) => { l.disc.dispose(); l.pg.dispose(); l.pm.dispose() }), [L])
  const root = useRef<Group>(null), gs = useRef<(Group | null)[]>([])
  useFrame(({ gl }, dt) => {
    dt = Math.min(dt, 0.05); const o = smooth(state.pyr), P = live.pyramid; root.current!.visible = o > 0.01
    if (!P.drag) { P.rot += P.vel * dt; P.vel *= Math.exp(-2.4 * dt) }
    pyr.rot = damp(pyr.rot, P.rot, 8, dt); pyr.spin += dt * (live.reduced ? 0.1 : 1); pyr.open = damp(pyr.open, P.open * o, 3, dt)
    L.forEach((l, i) => {
      pyr.sel[l.s] = damp(pyr.sel[l.s], P.stage === l.s ? 1 : 0, 4, dt); const g = gs.current[i]!, e = pyr.sel[l.s], dim = P.stage && P.stage !== l.s ? 0.25 : 1
      g.position.set(0, pyrY(l.s) + e * 0.12, e * 0.55); g.rotation.y = -pyr.rot; g.scale.setScalar(0.55 + 0.45 * pyr.open)
      l.disc.uniforms.uO.value = damp(l.disc.uniforms.uO.value, o * dim * (1 + e * 0.5), 5, dt); l.pm.uniforms.uO.value = l.disc.uniforms.uO.value * 0.9; l.pm.uniforms.uS.value = gl.getPixelRatio() * (live.vh / 900)
    })
  })
  return <group ref={root}>{L.map((l, i) => <group key={l.s} ref={(r) => { gs.current[i] = r }}>
    <mesh material={l.disc} rotation-x={-Math.PI / 2} scale={l.R}><circleGeometry args={[1, 96]} /></mesh>
    <points geometry={l.pg} material={l.pm} />
  </group>)}</group>
}
