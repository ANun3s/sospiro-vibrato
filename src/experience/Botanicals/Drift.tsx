import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { InstancedBufferAttribute, InstancedBufferGeometry, Mesh, Vector4, type Material } from 'three'
import type { Pack } from '../Materials/assets'
import { botanicalMaterial, fx } from '../Materials/materials'
import { state } from '../Scene/director'
import { live } from '../../utils/live'

const rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s) }
/** fora da coluna de texto: 1 = texto à esquerda, -1 = à direita */
interface Kind { side: 1 | -1; key: string; n: number; w: () => number; size: number; mode: 'fall' | 'rise' | 'orbit' }
const KINDS: Kind[] = [
  { side: 1, key: 'gota', n: 70, w: () => state.top, size: 0.07, mode: 'rise' },
  { side: 1, key: 'fatia_bergamota', n: 5, w: () => state.top, size: 0.62, mode: 'orbit' },
  { side: 1, key: 'gomo', n: 6, w: () => state.top, size: 0.6, mode: 'orbit' },
  { side: -1, key: 'petala_magnolia', n: 22, w: () => state.heart, size: 0.6, mode: 'fall' },
  { side: -1, key: 'petala_rosa', n: 20, w: () => state.heart, size: 0.5, mode: 'fall' },
  { side: 1, key: 'lasca', n: 16, w: () => Math.max(state.heart * 0.7, state.root), size: 0.42, mode: 'orbit' },
]

/**
 * O percurso de cada peça é calculado no vértice a partir de quatro números fixos (aS).
 * Atualizar matrizes por frame a partir da CPU bloqueava a GPU no Windows e cortava os quadros para metade.
 */
const HEAD = `#include <common>
attribute vec4 aS;uniform float dT,dW;uniform vec4 dK;
mat2 dR(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
vec3 dSpin(vec3 v,vec3 r){v.xy=dR(r.z)*v.xy;v.xz=dR(-r.y)*v.xz;v.yz=dR(r.x)*v.yz;return v;}`
const PATH = `#include <beginnormal_vertex>
float dP=aS.x*6.283,dF=1.;vec3 dO;
if(dK.x>1.5){float q=dP+dT*(.05+aS.y*.05),r=(2.5+aS.z*1.7)*(1.6-.6*dW);dO=vec3(cos(q)*r*dK.w,(aS.y-.5)*4.4+sin(dT*.4+dP)*.16,sin(q)*r*.75-.7);}
else{float fall=step(.5,dK.x),sp=mix(.07+aS.y*.09,-(.1+aS.y*.1),fall),y=mod(aS.w*6.+dT*sp,6.)-3.,q=dP+fall*sin(dT*.3+dP)*.5,r=.95+aS.z*2.7;
dO=vec3((cos(q)*r+sin(y*1.3+dP)*.3)*dK.w,y,sin(q)*r*.8+.2);dF=clamp((3.-abs(y))*1.6,0.,1.);}
if(dK.z!=0.)dF*=clamp((dO.x*dK.z+2.7)/.6,0.,1.);
vec3 dA=dK.x<.5?vec3(0.):vec3(dP+dT*(.1+aS.y*.25),aS.z*6.28+dT*.12,aS.w*6.28+sin(dT*.5+dP)*.5);
objectNormal=dSpin(objectNormal,dA);`
interface Uni { dT: { value: number }; dW: { value: number }; dK: { value: Vector4 } }
const MODE = { rise: 0, fall: 1, orbit: 2 }
function drifting(m: Material, u: Uni) {
  const base = m.onBeforeCompile, key = m.customProgramCacheKey()
  m.onBeforeCompile = (s, r) => {
    base.call(m, s, r); Object.assign(s.uniforms, u)
    s.vertexShader = s.vertexShader.replace('#include <common>', HEAD).replace('#include <beginnormal_vertex>', PATH)
      .replace('vObj=position;', 'vObj=position;transformed=dSpin(transformed,dA)*max(1e-4,dK.y*(.55+aS.w*.75)*dW*dF)+dO;')
  }
  m.customProgramCacheKey = () => key + 'drift'
  return m
}

/** Pétalas, gotas, gomos e lascas em suspensão. Instanciados: um draw call por material. */
export function Drift({ pack, density }: { pack: Pack; density: number }) {
  const sets = useMemo(() => KINDS.map((k, ki) => {
    const n = Math.max(3, Math.round(k.n * density)), seed = new Float32Array(n * 4)
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) seed[i * 4 + j] = rnd(i + ki * 97, j + 1)
    const aS = new InstancedBufferAttribute(seed, 4), u: Uni = { dT: { value: 0 }, dW: { value: 0 }, dK: { value: new Vector4(MODE[k.mode], k.size, 0, 1) } }
    return { k, u, m: pack.model[k.key].map((p) => {
      const g = new InstancedBufferGeometry(); g.index = p.geo.index; Object.assign(g.attributes, p.geo.attributes); g.setAttribute('aS', aS); g.instanceCount = n
      const i = new Mesh(g, drifting(botanicalMaterial(p, pack.tex, fx()), u)); i.frustumCulled = false; i.visible = false; return i
    }) }
  }), [pack, density])
  useEffect(() => () => sets.forEach((s) => s.m.forEach((m) => { m.geometry.dispose(); (m.material as Material).dispose() })), [sets])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * (live.reduced ? 0.1 : 1)
    for (const { k, u, m } of sets) {
      const w = k.w(); for (const x of m) x.visible = w > 0.02
      u.dT.value = t; u.dW.value = w; u.dK.value.w = live.mobile ? 0.6 : 1
      u.dK.value.z = live.mobile ? 0 : k.key === 'lasca' && state.heart > state.root ? -1 : k.side
    }
  })
  return <>{sets.flatMap((s) => s.m.map((m) => <primitive key={m.uuid} object={m} />))}</>
}
