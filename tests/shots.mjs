// Capturas: node tests/shots.mjs <largura> <altura> <nome:ancora:fração>... [--q=2] [--out=dir]
import { chromium } from 'playwright-core'
import fs from 'node:fs'
const a = process.argv.slice(2), opt = Object.fromEntries(a.filter((x) => x.startsWith('--')).map((x) => x.slice(2).split('='))), [w, h, ...list] = a.filter((x) => !x.startsWith('--'))
const out = opt.out ?? 'tests/output'; fs.mkdirSync(out, { recursive: true })
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(opt.dpr ?? 1), isMobile: opt.mobile === '1', hasTouch: opt.mobile === '1' })
const seen = new Set(), say = (t) => { if (!seen.has(t) && seen.size < 12) { seen.add(t); console.log(t) } }
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) say(m.type() + ' ' + m.text().slice(0, 700)) }); p.on('pageerror', (e) => say('PAGEERROR ' + e.stack?.slice(0, 600)))
await p.goto((opt.url ?? 'http://localhost:4173/') + (opt.q ? `?q=${opt.q}` : ''), { waitUntil: 'load' })
await p.waitForFunction(() => document.documentElement.classList.contains('revealed'), null, { timeout: 60000 }).catch(() => console.log('não revelou'))
await p.waitForTimeout(6500)
console.log(await p.evaluate(() => { const g = window.__gl; if (!g) return 'sem gl'; const x = g.getContext(), e = x.getExtension('WEBGL_debug_renderer_info'); return x.getParameter(e.UNMASKED_RENDERER_WEBGL) + ' tris ' + g.info.render.triangles + ' prog ' + g.info.programs.length }))
for (const s of list) {
  const [n, id, f = '0', act] = s.split(':')
  await p.evaluate(([id, f]) => { const e = document.getElementById(id), r = e.getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * +f, behavior: 'instant' }) }, [id, f])
  await p.waitForTimeout(3000)
  if (act) { await p.evaluate((q) => document.querySelector(q).click(), act); await p.waitForTimeout(2600) }
  await p.screenshot({ path: `${out}/${n}.png` }); console.log('ok', n)
}
await b.close()
