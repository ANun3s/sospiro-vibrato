import { AdditiveBlending, Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, Vector2, type IUniform, type Material, type Texture } from 'three'
import { NOISE } from '../Shaders/noise'
import type { TexSet, Part } from './assets'

export interface FxUniforms { uReveal: IUniform<number>; uDim: IUniform<number>; uTrans: IUniform<number>; uTime: IUniform<number>; uEdge: IUniform<Color> }
export const time = { value: 0 }
export const fx = (trans = 0): FxUniforms => ({ uReveal: { value: 1 }, uDim: { value: 0 }, uTrans: { value: trans }, uTime: time, uEdge: { value: new Color('#e8b45a') } })

/** Dissolução por ruído com aresta incandescente, atenuação de foco e translucidez simulada. */
export function patch<M extends Material>(m: M, u: FxUniforms, extra: { vert?: string; frag?: string; key?: string } = {}) {
  m.userData.fx = u
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj;uniform float uTime;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj=position;' + (extra.vert ?? ''))
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vObj;uniform float uReveal,uDim,uTrans,uTime;uniform vec3 uEdge;${NOISE}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float fxEdge=0.;
        if(uReveal<.999){float q=1.-fbm3(vObj*5.+2.)/.875;float c=mix(1.05,-.12,uReveal);if(q<c)discard;fxEdge=smoothstep(.10,0.,q-c);}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (extra.frag ?? ''))
      .replace('#include <opaque_fragment>', `float fxFr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.);
        outgoingLight+=diffuseColor.rgb*uTrans*(.35+.9*fxFr);outgoingLight+=uEdge*fxEdge*2.2;
        outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.25,.6,.15)))*vec3(.12,.2,.16),uDim*.86);
        #include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => 'fx' + (extra.key ?? '')
  return m
}

export function bottleMaterials(t: TexSet, u: FxUniforms): Record<string, Material> {
  t.velvetN.repeat.set(1.6, 1.6)
  const gold = new Color('#d9b06a')
  const metal = (o: object) => new MeshStandardMaterial({ color: gold, metalness: 1, vertexColors: true, ...o })
  return {
    // Veludo: absorve de frente, devolve luz rasante; o pelo varia em grandes manchas ("nap") e em grão fino.
    velvet: patch(new MeshPhysicalMaterial({
      color: '#02271f', roughness: 1, metalness: 0, vertexColors: true, normalMap: t.velvetN, normalScale: new Vector2(1.0, 1.0),
      sheen: 1, sheenColor: new Color('#1a8a6c'), sheenRoughness: 0.42, envMapIntensity: 0.32, specularIntensity: 0.12,
    }), u, { key: 'velvet', frag: 'float nap=fbm3(vObj*vec3(1.6,1.1,1.6)+4.)*1.14;float gr=h31(floor(vObj*210.));diffuseColor.rgb*=.5+.95*nap;diffuseColor.rgb*=.62+.76*gr;' }),
    gold: patch(metal({ roughness: 0.34, roughnessMap: t.metalO }), u),
    gold_engraved: patch(metal({ roughness: 0.17, normalMap: t.capN, normalScale: new Vector2(0.65, 0.65) }), u),
    medallion: patch(metal({ color: '#ffffff', map: t.medallionC, roughness: 1, roughnessMap: t.medallionO, metalnessMap: t.medallionO, normalMap: t.medallionN, normalScale: new Vector2(0.65, 0.65) }), u),
  }
}

const v = (a: number) => new Vector2(a, a)
/** Cada nota recebe os seus uniforms, mas programas e texturas são partilhados. */
export function botanicalMaterial(p: Part, t: TexSet, u: FxUniforms): Material {
  const S = (o: ConstructorParameters<typeof MeshStandardMaterial>[0]) => new MeshStandardMaterial({ color: '#b4b4b4', vertexColors: true, roughness: 0.7, side: DoubleSide, envMapIntensity: 0.5, ...o })
  const go = (m: Material, trans: number, x?: Parameters<typeof patch>[2]) => { u.uTrans.value = trans; return patch(m, u, x) }
  switch (p.mat) {
    case 'cut_grapefruit': case 'cut_bergamot': case 'cut_mandarin':
      return go(new MeshPhysicalMaterial({ color: '#a2a2a2', envMapIntensity: 0.45, vertexColors: true, map: t[p.mat], normalMap: t.cutN, normalScale: v(0.9), roughness: 0.44, clearcoat: 0.12, clearcoatRoughness: 0.4, specularIntensity: 0.6, side: DoubleSide }), 0.14)
    case 'peel': return go(S({ normalMap: t.peelN, normalScale: v(0.75), roughness: 0.42 }), 0.06)
    case 'flesh': return go(new MeshPhysicalMaterial({ color: '#b0b0b0', envMapIntensity: 0.45, vertexColors: true, roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.3, normalMap: t.peelN, normalScale: v(0.2), side: DoubleSide }), 0.16)
    case 'needle': return go(S({ roughness: 0.52 }), 0.1)
    case 'magnolia': return go(S({ map: t.magnolia, normalMap: t.petalN, normalScale: v(0.5), roughness: 0.56 }), 0.2)
    case 'rose': return go(S({ map: t.rose, normalMap: t.petalN, normalScale: v(0.5), roughness: 0.62 }), 0.16)
    case 'leaf': return go(S({ map: t.leaf, normalMap: t.leafN, normalScale: v(0.9), roughness: 0.6 }), 0.1)
    case 'wood': return go(S({ color: '#e6e6e6', map: t.wood, normalMap: t.woodN, normalScale: v(1), roughness: 0.82 }), 0.03)
    case 'bean': return go(S({ normalMap: t.beanN, normalScale: v(1.1), roughness: 0.42 }), 0.02)
    case 'ginger': return go(S({ map: p.map as Texture, normalMap: p.nmap as Texture, roughness: 0.72 }), 0.07)
    case 'amber': return go(new MeshPhysicalMaterial({ color: '#a5581a', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.3 }), 0.2, {
      key: 'amber',
      frag: `float th=saturate(dot(normalize(vNormal),normalize(vViewPosition)));float inc=fbm3(vObj*7.+3.)*1.14;float vein=smoothstep(.02,.0,abs(n3(vObj*5.)-.5));
        diffuseColor.rgb=mix(vec3(.16,.035,.004),vec3(1.0,.46,.09),pow(th,1.6)*(.45+.85*inc));diffuseColor.rgb+=vein*vec3(.35,.2,.06)*th;`,
    })
    case 'musk': return go(new MeshPhysicalMaterial({ color: '#efe9dc', emissive: '#4a4436', roughness: 1, transparent: true, depthWrite: false }), 0.25, {
      key: 'musk',
      vert: 'transformed+=normal*(sin(position.y*9.+uTime*.8)*.02+sin(position.x*13.-uTime*.6)*.016);',
      frag: 'float f2=saturate(dot(normalize(vNormal),normalize(vViewPosition)));float sm=fbm3(vec3(vObj.x*3.,vObj.y*8.+sin(vObj.x*6.+uTime*.3)*1.2,vObj.z*3.)+vec3(0.,-uTime*.12,uTime*.05))*1.14;diffuseColor.a=pow(f2,2.2)*smoothstep(.18,.95,sm)*.62;diffuseColor.rgb*=1.15;',
    })
    case 'water': return go(new MeshPhysicalMaterial({ color: '#000000', roughness: 0.03, transparent: true, depthWrite: false, blending: AdditiveBlending, envMapIntensity: 2.4, ior: 1.6 }), 0)
    default: return go(S({ roughness: 0.8 }), 0.04)
  }
}
