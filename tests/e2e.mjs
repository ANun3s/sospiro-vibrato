// Testes de ponta a ponta no Chrome real: npm run build && npm run preview & npm test
import { chromium } from 'playwright-core'
const URL_ = process.env.URL ?? 'http://localhost:4173/', only = process.argv[2]
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
let pass = 0, fail = 0
const ok = (c, n, extra = '') => { c ? pass++ : fail++; console.log(`${c ? '  ok  ' : ' FALHA'} ${n}${extra !== '' ? ' · ' + extra : ''}`) }
const open = async (o = {}, q = '?q=1') => {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, ...o }); p.errs = []
  p.on('console', (m) => { if (m.type() === 'error') p.errs.push(m.text().slice(0, 200)) }); p.on('pageerror', (e) => p.errs.push(String(e).slice(0, 200)))
  p.on('response', (r) => { if (r.status() >= 400) p.errs.push(r.status() + ' ' + r.url()) })
  await p.goto(URL_ + q); await p.waitForFunction(() => document.documentElement.classList.contains('revealed'), null, { timeout: 60000 }); await p.waitForTimeout(2500); return p
}
const to = async (p, id, f = 0.5) => { await p.evaluate(([id, f]) => { const r = document.getElementById(id).getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * f, behavior: 'instant' }) }, [id, f]); await p.waitForTimeout(1600) }
const L = (p, f) => p.evaluate(`(()=>{const l=window.__live,s=window.__state;return ${f}})()`)
const suite = async (n, f) => { if (only && !n.includes(only)) return; console.log('\n' + n); try { await f() } catch (e) { ok(false, n + ' rebentou', String(e).slice(0, 300)) } }

await suite('desktop', async () => {
  const p = await open()
  ok(await p.locator('h1').count() === 1, 'um único h1')
  ok(await p.evaluate(() => !document.querySelector('.pre')), 'preloader sai sozinho')
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sem rolagem horizontal')
  for (const t of ['A experiência', 'Composição', 'Performance', 'O frasco', 'Sobre']) { await p.locator('.top nav a', { hasText: t }).click(); await p.waitForTimeout(3900); ok(await p.locator('.top nav a', { hasText: t }).getAttribute('aria-current') === 'true', 'menu leva a ' + t) }
  await to(p, 'explorador')
  await p.locator('[data-note=rosa]').click(); await p.waitForTimeout(500)
  ok(await p.locator('.x-note h3').innerText() === 'Rosa damascena' && await L(p, 'l.explorer') === 'rosa', 'explorador: botão escolhe a nota no DOM e na cena')
  await p.keyboard.press('ArrowRight'); ok(await p.locator('.x-note h3').innerText() === 'Madeiras claras', 'explorador: seta avança')
  await p.keyboard.press('Escape'); ok(await p.locator('.x-note').count() === 0, 'explorador: Escape limpa'); await p.waitForTimeout(1800)
  const t = await p.evaluate(() => { const e = [...document.querySelectorAll('.tags button')].find((x) => { const r = x.getBoundingClientRect(); return x.style.visibility === 'visible' && +x.style.opacity > 0.9 && document.elementFromPoint(r.x + 46, r.y + 46) === x }); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + 46, y: r.y + 46, n: e.textContent } })
  if (t) { await p.mouse.move(t.x, t.y); await p.waitForTimeout(250); const h = await L(p, 'l.explorerHover'); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(300); ok(!!h, 'explorador: hover na peça 3D'); ok(await p.locator('.x-note').count() === 1, 'explorador: clique na peça 3D', t.n) } else ok(false, 'explorador: nenhuma peça clicável')
  await to(p, 'piramide')
  await p.locator('.p-stages button', { hasText: 'Fundo' }).click(); ok(await L(p, 'l.pyramid.stage') === 'fundo', 'pirâmide: escolher fundo')
  await p.locator('button', { hasText: 'Fechar a estrutura' }).click(); ok(await L(p, 'l.pyramid.open') === 0, 'pirâmide: fechar')
  await p.locator('button', { hasText: 'Abrir a estrutura' }).click(); ok(await L(p, 'l.pyramid.open') === 1, 'pirâmide: abrir')
  const r0 = await L(p, 'l.pyramid.rot'); await p.mouse.move(1000, 450); await p.mouse.down(); await p.mouse.move(1200, 450, { steps: 8 }); await p.mouse.up(); ok(Math.abs(await L(p, 'l.pyramid.rot') - r0) > 0.5, 'pirâmide: arrastar gira')
  await to(p, 'performance')
  await p.locator('.f-line input').focus(); await p.keyboard.press('End'); ok(await p.locator('.f-now h3').innerText() === 'Presença residual' && await L(p, 'l.perf') === 1, 'linha do tempo: teclado')
  await p.locator('.f-line li button', { hasText: 'Primeiras horas' }).click(); ok(await p.locator('.f-now h3').innerText() === 'Primeiras horas', 'linha do tempo: clique')
  await to(p, 'frasco')
  for (const h of ['veludo', 'tampa', 'medalhao', 'nome', 'silhueta']) { await p.locator(`[data-hotspot=${h}]`).click(); await p.waitForTimeout(250); ok(await L(p, 'l.viewer.hotspot') === h && await p.locator('.v-info h3').count() === 1, 'frasco: detalhe ' + h) }
  await p.locator('.v-bar button', { hasText: 'Restaurar' }).click(); await p.waitForTimeout(1500); ok(await L(p, 'l.viewer.dist') === 11 && await p.locator('.v-info h3').count() === 0, 'frasco: restaurar')
  const a0 = await L(p, 'l.viewer.theta'); await p.mouse.move(1000, 300); await p.mouse.down(); await p.mouse.move(700, 300, { steps: 8 }); await p.mouse.up(); ok(Math.abs(await L(p, 'l.viewer.theta') - a0) > 1.5, 'frasco: arrastar gira')
  await p.locator('.v-bar button', { hasText: 'Aproximar' }).click(); ok(await L(p, 'l.viewer.dist') < 11, 'frasco: aproximar')
  await p.locator('.v-bar button', { hasText: 'Apresentação' }).click(); const a1 = await L(p, 'l.viewer.theta'); await p.waitForTimeout(800); ok(await L(p, 'l.viewer.theta') < a1 - 0.1, 'frasco: apresentação automática')
  await p.locator('.sound button').click(); await p.waitForTimeout(400); ok(await p.locator('.sound button').getAttribute('aria-pressed') === 'true' && await p.locator('.sound input').count() === 1, 'som: liga e mostra volume')
  await p.locator('.sound button').click(); ok(await p.locator('.sound input').count() === 0, 'som: desliga')
  await to(p, 'ficha', 0.5); ok(await L(p, 'l.paused'), 'a cena 3D descansa sob a ficha')
  await to(p, 'encerramento', 1); ok(!await L(p, 'l.paused'), 'a cena volta no encerramento')
  ok((await p.locator('.f-acts a').last().getAttribute('href')).startsWith('https://sospirointernational.com'), 'ligação ao site oficial')
  await p.locator('.f-acts a').first().click(); await p.waitForTimeout(4200); ok(await p.evaluate(() => scrollY) < 5, 'explorar novamente volta ao início')
  ok(p.errs.length === 0, 'consola sem erros', p.errs.join(' | ')); await p.close()
})
await suite('telemóvel', async () => {
  const p = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && innerWidth === 390), 'sem rolagem horizontal', await p.evaluate(() => innerWidth))
  await p.locator('.burger').tap(); ok(await p.locator('#menu').isVisible(), 'menu abre'); await p.keyboard.press('Escape'); ok(!await p.locator('#menu').isVisible(), 'menu fecha com Escape')
  await p.locator('.burger').tap(); await p.locator('#menu a', { hasText: 'O frasco' }).tap(); await p.waitForTimeout(4000); ok(await L(p, 'l.viewer.on'), 'menu leva ao frasco')
  await to(p, 'explorador'); await p.locator('[data-note=toranja]').tap(); ok(await L(p, 'l.explorer') === 'toranja', 'explorador por toque')
  for (const id of ['saida', 'fundo', 'explorador', 'piramide', 'performance', 'frasco']) { await to(p, id); const c = await p.evaluate((id) => [...document.querySelectorAll(`#${id} .pin :is(h2,p,button,b,input)`)].filter((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && s.visibility !== 'hidden' && !e.closest('.tags,.pins,.v-bar ul,.p-more') && (r.bottom > innerHeight + 1 || r.right > innerWidth + 1) }).map((e) => e.textContent.slice(0, 20)), id); ok(c.length === 0, id + ': nada cortado', c.join(', ')) }
  ok(p.errs.length === 0, 'consola sem erros', p.errs.join(' | ')); await p.close()
})
await suite('saltar', async () => {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.route('**/*.glb', async (r) => { await new Promise((k) => setTimeout(k, 4000)); r.continue().catch(() => {}) })
  await p.goto(URL_, { waitUntil: 'commit' }); await p.locator('.pre-skip').click({ timeout: 8000 }); const t0 = Date.now(), gone = await p.waitForSelector('.pre', { state: 'detached', timeout: 3000 }).then(() => 1, () => 0); ok(gone, 'a introdução pode ser saltada antes de carregar', Date.now() - t0 + ' ms')
  await p.waitForTimeout(8000); ok(await p.evaluate(() => !!window.__scene?.getObjectByName('bottle-anchor')), 'o frasco entra depois'); await p.close()
})
await suite('movimento reduzido', async () => {
  const p = await open({ reducedMotion: 'reduce' }); ok(await L(p, 'l.reduced && l.intro === 1'), 'abertura sem animação'); ok(!await p.evaluate(() => document.documentElement.classList.contains('lenis')), 'rolagem nativa')
  await p.locator('.top nav a', { hasText: 'O frasco' }).click(); await p.waitForTimeout(800); ok(await p.evaluate(() => Math.abs(document.getElementById('frasco').getBoundingClientRect().top) < 3), 'navegação imediata'); ok(p.errs.length === 0, 'consola sem erros', p.errs.join(' | ')); await p.close()
})
await suite('sem WebGL', async () => {
  const p = await open({}, '?nogl'); ok(await p.evaluate(() => { const i = document.querySelector('.stage img'); return !!i && i.naturalWidth > 0 }), 'imagem alternativa carrega'); ok(await p.locator('.stage canvas').count() === 0, 'sem canvas')
  await to(p, 'explorador'); await p.locator('[data-note=ambar]').click(); ok(await p.locator('.x-note').count() === 1, 'explorador continua legível'); ok(p.errs.length === 0, 'consola sem erros', p.errs.join(' | ')); await p.close()
})
await suite('perda de contexto', async () => {
  const p = await open(); await p.evaluate(() => window.__gl.getContext().getExtension('WEBGL_lose_context').loseContext()); await p.waitForTimeout(1200)
  ok(await p.evaluate(() => document.documentElement.classList.contains('flat') && !!document.querySelector('.stage img')), 'passa à versão em imagem'); await p.close()
})
await b.close(); console.log(`\n${pass} passaram, ${fail} falharam`); process.exit(fail ? 1 : 0)
