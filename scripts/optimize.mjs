// Comprime modelos (meshopt + quantização) e texturas (WebP) para public/.
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'
import fs from 'node:fs'
const cli = 'node_modules/@gltf-transform/cli/bin/cli.js'
const run = (...a) => execFileSync(process.execPath, [cli, ...a], { stdio: ['ignore', 'ignore', 'inherit'] })
fs.mkdirSync('public/models', { recursive: true }); fs.mkdirSync('public/textures', { recursive: true })
for (const n of ['bottle', 'botanicals']) {
  run('optimize', `assets-src/${n}.glb`, `public/models/${n}.glb`, '--compress', 'meshopt', '--texture-compress', 'webp', '--texture-size', '512', '--simplify', 'false', '--join', 'false', '--flatten', 'false', '--instance', 'false', '--palette', 'false', '--prune-attributes', 'false')
  console.log(n, (fs.statSync(`public/models/${n}.glb`).size / 1024) | 0, 'KB')
}
const T = { medallion_normal: [1536, 90], medallion_color: [1024, 88], medallion_orm: [1024, 85], cap_normal: [1536, 90], velvet_normal: [1024, 82], metal_orm: [512, 80], grapefruit_color: [768, 84], grapefruit_normal: [512, 80], bergamot_color: [768, 84], mandarin_color: [768, 84], peel_normal: [512, 82], magnolia_color: [512, 84], magnolia_normal: [512, 82], rose_color: [512, 84], leaf_color: [768, 82], leaf_normal: [512, 84], bean_normal: [512, 84] }
let tot = 0
for (const [n, [w, q]] of Object.entries(T)) { const i = await sharp(`assets-src/textures/${n}.png`).resize({ width: w }).webp({ quality: q, effort: 6 }).toFile(`public/textures/${n}.webp`); tot += i.size }
for (const n of ['oak_veneer_01_Diffuse', 'oak_veneer_01_nor_gl']) { const i = await (n.includes('nor') ? sharp(`assets-src/textures/${n}.jpg`) : sharp(`assets-src/textures/${n}.jpg`).normalise().modulate({ saturation: 0.75 }).linear(0.62, 92)).resize({ width: 512 }).webp({ quality: 80 }).toFile(`public/textures/${n.includes('nor') ? 'wood_normal' : 'wood_color'}.webp`); tot += i.size }
console.log('texturas', (tot / 1024) | 0, 'KB')
