// Gera a imagem alternativa (sem WebGL) e a de partilha a partir da própria cena. Requer `npm run preview` ativo.
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import fs from 'node:fs'
fs.mkdirSync('public/images', { recursive: true })
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const [name, w, h, ui] of [['vibrato-fallback.webp', 1920, 1080, false], ['og.jpg', 1200, 630, true]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto('http://localhost:4173/?q=2'); await p.waitForTimeout(11000)
  await p.addStyleTag({ content: '.top,.score,main{visibility:hidden!important}' })
  if (!ui) await p.evaluate(() => { const t = window.__scene.children.find((c) => c.renderOrder === -10); t.position.y = 999; t.onBeforeRender = () => {}; t.material.uniforms.uA = { get value() { return 0 }, set value(_) {} } })
  await p.waitForTimeout(800); const s = sharp(await p.screenshot()); await (name.endsWith('webp') ? s.webp({ quality: 80 }) : s.jpeg({ quality: 86, mozjpeg: true })).toFile('public/images/' + name); console.log(name, fs.statSync('public/images/' + name).size); await p.close()
}
await b.close()
