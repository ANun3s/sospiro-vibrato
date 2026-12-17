import { BufferAttribute, BufferGeometry, LoadingManager, Mesh, NoColorSpace, RepeatWrapping, SRGBColorSpace, Texture, TextureLoader, type Object3D } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

const base = import.meta.env.BASE_URL
export interface Part { geo: BufferGeometry; mat: string; map?: Texture | null; nmap?: Texture | null }
export type Model = Record<string, Part[]>

/** Converte a malha quantizada em float, já com a transformação do nó aplicada. */
function bake(m: Mesh): BufferGeometry {
  const g = m.geometry, out = new BufferGeometry()
  for (const [n, a] of Object.entries(g.attributes)) {
    if (!['position', 'normal', 'uv', 'color'].includes(n)) continue
    const s = n === 'color' ? 3 : a.itemSize, f = new Float32Array(a.count * s)
    for (let i = 0; i < a.count; i++) for (let k = 0; k < s; k++) f[i * s + k] = a.getComponent(i, k)
    out.setAttribute(n, new BufferAttribute(f, s))
  }
  out.setIndex(g.index); m.updateWorldMatrix(true, false); out.applyMatrix4(m.matrixWorld); out.computeBoundingSphere(); g.dispose()
  return out
}

function collect(root: Object3D): Model {
  const out: Model = {}
  root.updateMatrixWorld(true)
  root.children.forEach((c) => {
    const key = c.name.replace(/[._]?\d{3}$/, ''), parts: Part[] = []
    c.traverse((o) => {
      const m = o as Mesh
      if (m.isMesh) { const mt = m.material as any; parts.push({ geo: bake(m), mat: mt.name, map: mt.map, nmap: mt.normalMap }) }
    })
    out[key] = parts
  })
  return out
}

/** Só os recursos indispensáveis contam para o progresso do preloader. */
export const essentials = new LoadingManager()
const later = new LoadingManager()

const tex = (mgr: LoadingManager, n: string, srgb = false, repeat = false) => {
  const t = new TextureLoader(mgr).load(`${base}textures/${n}.webp`)
  t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace
  t.flipY = false
  t.anisotropy = 4
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping
  return t
}
const gltf = (mgr: LoadingManager, n: string) =>
  new GLTFLoader(mgr).setMeshoptDecoder(MeshoptDecoder).loadAsync(`${base}models/${n}.glb`).then((g) => collect(g.scene))

export type TexSet = Record<string, Texture>
export interface Pack { model: Model; tex: TexSet }

let bottleP: Promise<Pack> | null = null
export const loadBottle = () => (bottleP ??= (async () => {
  const ready = new Promise<void>((r) => { essentials.onLoad = () => r() })
  const t: TexSet = {
    medallionN: tex(essentials, 'medallion_normal'), medallionC: tex(essentials, 'medallion_color', true), medallionO: tex(essentials, 'medallion_orm'),
    capN: tex(essentials, 'cap_normal'), velvetN: tex(essentials, 'velvet_normal', false, true), metalO: tex(essentials, 'metal_orm', false, true),
  }
  const model = await gltf(essentials, 'bottle')
  await ready
  return { model, tex: t }
})())

let botP: Promise<Pack> | null = null
export const loadBotanicals = () => (botP ??= (async () => {
  const s = (n: string) => tex(later, n, true), n = (k: string, r = false) => tex(later, k, false, r)
  const t: TexSet = {
    cut_grapefruit: s('grapefruit_color'), cut_bergamot: s('bergamot_color'), cut_mandarin: s('mandarin_color'), cutN: n('grapefruit_normal'), peelN: n('peel_normal', true),
    magnolia: s('magnolia_color'), rose: s('rose_color'), petalN: n('magnolia_normal'), leaf: s('leaf_color'), leafN: n('leaf_normal'), beanN: n('bean_normal', true),
    wood: tex(later, 'wood_color', true, true), woodN: n('wood_normal', true),
  }
  return { model: await gltf(later, 'botanicals'), tex: t }
})())
