/* Executado dentro da página. Cada pintor devolve { sufixo: dataURL }. */
export function painters() {
  let seed = 7
  const R = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const rr = (a, b) => a + (b - a) * R()
  const TAU = Math.PI * 2
  const mk = (w, h = w, fill) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h
    const g = c.getContext('2d', { willReadFrequently: true })
    if (fill) { g.fillStyle = fill; g.fillRect(0, 0, w, h) }
    return [c, g]
  }
  const png = (c) => c.toDataURL('image/png')
  // height (cinza) -> normal map tangente (OpenGL, +Y para cima)
  const normal = (c, strength, wrap = false) => {
    const { width: w, height: h } = c
    const s = c.getContext('2d').getImageData(0, 0, w, h).data
    const [o, g] = mk(w, h); const im = g.createImageData(w, h)
    const at = (x, y) => {
      if (wrap) { x = (x + w) % w; y = (y + h) % h } else { x = Math.min(w - 1, Math.max(0, x)); y = Math.min(h - 1, Math.max(0, y)) }
      return s[(y * w + x) * 4] / 255
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y - 1) - at(x, y + 1)) * strength
      const l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4
      im.data[i] = (-dx / l * .5 + .5) * 255; im.data[i + 1] = (-dy / l * .5 + .5) * 255; im.data[i + 2] = (1 / l * .5 + .5) * 255; im.data[i + 3] = 255
    }
    g.putImageData(im, 0, 0); return o
  }
  const blur = (c, px) => { const [o, g] = mk(c.width, c.height); g.drawImage(c, 0, 0); g.filter = `blur(${px}px)`; g.drawImage(c, 0, 0); return o }
  const tiled = (w, n, draw) => { // desenha com repetição nas margens
    return (g) => { for (let i = 0; i < n; i++) { const x = R() * w, y = R() * w, st = seed
      for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) { if (x + ox < -90 || x + ox > w + 90 || y + oy < -90 || y + oy > w + 90) continue; seed = st; g.save(); g.translate(x + ox, y + oy); draw(g); g.restore() } } }
  }

  const P = (window.__paint = {})

  // ---------- Medalhão: coordenadas traçadas sobre a fotografia frontal (1400 x 1000) ----------
  P.medallion = () => {
    const K = 2048 / 1296, W = 2048, H = Math.round(924 * K)
    const setup = (g) => { g.setTransform(K, 0, 0, K, -52 * K, -43 * K) }
    const butterfly = ['M775 283 C700 290 615 340 612 445', 'M775 283 C738 318 728 350 735 380', 'M612 445 C640 400 690 382 735 380 C800 415 795 500 752 555',
      'M625 405 C648 340 688 320 715 312 C704 340 704 355 712 372 C670 375 642 390 625 405Z', 'M612 395 C596 440 606 500 634 545 C616 480 655 455 692 458 C742 466 772 505 765 555',
      'M690 415 C700 470 745 478 757 540', 'M600 375 C550 390 538 440 553 490 C570 560 640 592 705 580 C742 572 756 556 738 552', 'M582 432 C560 500 592 575 690 580',
      'M535 525 C508 570 528 650 620 668 C700 680 770 650 790 600 C808 560 783 543 803 520 C812 510 815 500 815 488', 'M535 525 C550 568 594 568 601 588 C590 612 600 640 628 641 C690 645 762 610 756 572 C750 548 744 552 738 552',
      'M808 500 C803 420 848 290 905 262 C942 254 952 300 932 310 C914 302 925 290 920 280 C880 285 830 360 812 440', 'M815 490 C830 420 860 365 900 354 C942 348 946 412 918 430 C898 426 908 404 920 400 C925 370 900 364 880 380 C840 410 830 460 815 490',
      'M693 725 C700 680 740 650 805 615 C800 650 780 670 750 680 C720 690 705 700 693 725Z'].map((d) => new Path2D(d))
    const topText = (g, fn) => {
      const s = 'SOSPIRO COLLECTION EAU DE PARFUM', rx = 548, ry = 347, cx = 700, cy = 512
      g.font = '500 70px "Times New Roman"'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'
      const N = 900, L = [0], pt = (t) => [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]
      for (let i = 1; i <= N; i++) { const a = pt(Math.PI + Math.PI * i / N), b = pt(Math.PI + Math.PI * (i - 1) / N); L[i] = L[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1]) }
      const wd = [...s].map((c) => g.measureText(c).width), tot = wd.reduce((a, b) => a + b, 0), gap = (L[N] - tot) / (s.length - 1)
      let d = 0
      ;[...s].forEach((c, i) => { const m = d + wd[i] / 2; d += wd[i] + gap; const k = Math.max(1, L.findIndex((v) => v >= m)); const t = Math.PI + Math.PI * k / N, [x, y] = pt(t)
        g.save(); g.translate(x, y); g.rotate(Math.atan2(ry * Math.cos(t), -rx * Math.sin(t))); fn(g, c); g.restore() })
    }
    const name = (g, fn) => {
      g.font = '150px "Times New Roman"'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'
      const xs = [462, 527, 590, 690, 787, 872, 962]
      ;[...'VIBRATO'].forEach((c, i) => { const dx = xs[i] - 705; g.save(); g.translate(xs[i], 914 - 7.6e-4 * dx * dx); g.rotate(-Math.atan(2 * 7.6e-4 * dx)); fn(g, c); g.restore() })
    }
    const [c, g] = mk(W, H, '#808080'); setup(g); g.lineJoin = g.lineCap = 'round'
    topText(g, (q, ch) => { q.strokeStyle = '#303030'; q.lineWidth = 9; q.strokeText(ch, 0, 0); q.fillStyle = '#a8a8a8'; q.fillText(ch, 0, 0) })
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 11; butterfly.forEach((p) => g.stroke(p)); g.strokeStyle = '#8c8c8c'; g.lineWidth = 2; butterfly.forEach((p) => g.stroke(p))
    name(g, (q, ch) => { q.fillStyle = '#303030'; q.fillText(ch, 0, 0) })
    const [col, cg] = mk(W, H, '#d9b06a'); setup(cg); name(cg, (q, ch) => { q.fillStyle = '#05705a'; q.fillText(ch, 0, 0) })
    // ORM: G = roughness, B = metalness
    const [orm, og] = mk(W, H, 'rgb(255,46,255)'); setup(og); og.lineJoin = 'round'
    topText(og, (q, ch) => { q.strokeStyle = 'rgb(255,86,255)'; q.lineWidth = 8; q.strokeText(ch, 0, 0) }); og.strokeStyle = 'rgb(255,86,255)'; og.lineWidth = 8; butterfly.forEach((p) => og.stroke(p))
    name(og, (q, ch) => { q.fillStyle = 'rgb(255,90,40)'; q.fillText(ch, 0, 0) })
    return { normal: png(normal(blur(c, 1.6), 7)), color: png(col), orm: png(orm) }
  }

  // ---------- Gravação SOSPIRO na tampa: UV frontal, 1.2 x 1.2 unidades ----------
  P.cap = () => {
    const W = 2048, u = W / 1.2, [c, g] = mk(W, W, '#808080')
    g.font = `500 ${.148 * u}px "Times New Roman"`; g.textAlign = 'center'; g.lineJoin = 'round'
    const s = 'SOSPIRO', wd = [...s].map((k) => g.measureText(k).width), T = .555 * u, gap = (T - wd.reduce((a, b) => a + b)) / 6
    let x = W / 2 - T / 2; const y = W - .058 * u
    ;[...s].forEach((k, i) => { const cx = x + wd[i] / 2; x += wd[i] + gap; g.strokeStyle = '#2c2c2c'; g.lineWidth = 9; g.strokeText(k, cx, y); g.fillStyle = '#9c9c9c'; g.fillText(k, cx, y) })
    return { normal: png(normal(blur(c, 2), 7)) }
  }

  // ---------- Microimperfeições do metal ----------
  P.metal = () => {
    const w = 512, [c, g] = mk(w, w, '#808080')
    tiled(w, 500, (q) => { const r = rr(4, 60); const k = q.createRadialGradient(0, 0, 0, 0, 0, r), a = rr(.01, .06), v = R() > .5 ? 255 : 0; k.addColorStop(0, `rgba(${v},${v},${v},${a})`); k.addColorStop(1, `rgba(${v},${v},${v},0)`); q.fillStyle = k; q.fillRect(-r, -r, 2 * r, 2 * r) })(g)
    tiled(w, 160, (q) => { q.rotate(R() * TAU); q.strokeStyle = `rgba(255,255,255,${rr(.02, .12)})`; q.lineWidth = rr(.4, .9); q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(rr(10, 40), rr(-6, 6), rr(30, 80), rr(-8, 8)); q.stroke() })(g)
    const im = g.getImageData(0, 0, w, w); for (let i = 0; i < im.data.length; i += 4) { const v = im.data[i]; im.data[i] = 255; im.data[i + 1] = Math.max(0, Math.min(255, 128 + (v - 128) * 1.6)); im.data[i + 2] = 255 } g.putImageData(im, 0, 0)
    return { orm: png(c) }
  }

  // ---------- Veludo: pelo curto, direção dominante descendente ----------
  P.velvet = () => {
    const w = 1024, [c, g] = mk(w, w, '#707070')
    tiled(w, 60000, (q) => { q.rotate(Math.PI / 2 + rr(-.75, .75)); const l = rr(4, 11), v = R() > .46 ? 255 : 0; q.strokeStyle = `rgba(${v},${v},${v},${rr(.08, .34)})`; q.lineWidth = rr(.7, 1.6); q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(l / 2, rr(-1.5, 1.5), l, rr(-2, 2)); q.stroke() })(g)
    return { normal: png(normal(c, 2.6, true)), height: png(c) }
  }

  // ---------- Citrinos cortados ----------
  const citrus = (o) => () => {
    const W = 1024, C = W / 2, RO = W * .492
    const [c, g] = mk(W, W, o.rind), [h, q] = mk(W, W, '#8a8a8a')
    const disc = (ctx, r, f) => { ctx.fillStyle = f; ctx.beginPath(); ctx.arc(C, C, r, 0, TAU); ctx.fill() }
    let gr = g.createRadialGradient(C, C, RO * .9, C, C, RO); gr.addColorStop(0, o.pith2); gr.addColorStop(.45, o.rind2); gr.addColorStop(1, o.rind)
    disc(g, RO, gr); const pr = RO * (1 - o.pithW * .35)
    gr = g.createRadialGradient(C, C, RO * .5, C, C, pr); gr.addColorStop(0, o.pith); gr.addColorStop(1, o.pith2); disc(g, pr, gr)
    for (let i = 0; i < 2600; i++) { const a = R() * TAU, r = rr(.86, .99) * pr; g.fillStyle = `rgba(255,255,255,${rr(.02, .12)})`; g.beginPath(); g.arc(C + Math.cos(a) * r, C + Math.sin(a) * r, rr(1, 5), 0, TAU); g.fill() }
    const ri = RO * (1 - o.pithW), r0 = RO * .065, n = o.n; let a0 = .2; const ws = Array.from({ length: n }, () => rr(.86, 1.14)), sum = ws.reduce((a, b) => a + b)
    for (let s = 0; s < n; s++) {
      const da = ws[s] / sum * TAU, m = a0 + da / 2, half = da / 2; a0 += da
      const gapW = RO * .011, rOut = ri * rr(.975, 1.01)
      const path = (ctx) => { // gomo com cantos arredondados
        const e = half - gapW / rOut, p = (r, a) => [C + Math.cos(m + a) * r, C + Math.sin(m + a) * r]
        ctx.beginPath(); ctx.moveTo(...p(r0 + RO * .035, 0)); ctx.lineTo(...p(rOut * .86, -e * .985))
        ctx.quadraticCurveTo(...p(rOut * 1.0, -e), ...p(rOut, -e * .62)); ctx.arc(C, C, rOut, m - e * .62, m + e * .62); ctx.quadraticCurveTo(...p(rOut, e), ...p(rOut * .86, e * .985)); ctx.closePath()
      }
      g.save(); path(g); g.clip()
      gr = g.createRadialGradient(C, C, r0, C, C, rOut); gr.addColorStop(0, o.in); gr.addColorStop(.55, o.mid); gr.addColorStop(1, o.out); g.fillStyle = gr; g.fillRect(0, 0, W, W)
      q.save(); path(q); q.fillStyle = '#707070'; q.fill(); q.clip()
      for (let k = 0; k < o.ves; k++) { // vesículas de sumo
        const t = Math.pow(R(), .62), a = m + rr(-half, half), r = r0 + (rOut - r0) * t, len = RO * rr(.09, .2) * (.5 + t * .6), wd = RO * rr(.011, .024) * (.5 + t)
        const bend = rr(-.12, .12), x = C + Math.cos(a) * r, y = C + Math.sin(a) * r
        const cell = (ctx) => { ctx.beginPath(); ctx.moveTo(-len, 0); ctx.quadraticCurveTo(-len * .2, -wd * 1.3, len * .1, -wd); ctx.quadraticCurveTo(len * .32, 0, len * .1, wd); ctx.quadraticCurveTo(-len * .2, wd * 1.3, -len, 0) }
        g.save(); g.translate(x, y); g.rotate(a + bend); cell(g); const z = g.createLinearGradient(0, -wd, 0, wd); const col = o.cells[(R() * o.cells.length) | 0]
        z.addColorStop(0, `rgba(${col},.05)`); z.addColorStop(.5, `rgba(${col},${rr(.25, .6)})`); z.addColorStop(1, `rgba(${o.deep},.28)`); g.fillStyle = z; g.fill(); g.strokeStyle = `rgba(255,244,225,${rr(.03, .16)})`; g.lineWidth = .8; g.stroke()
        if (R() > .72) { g.strokeStyle = `rgba(255,255,255,${rr(.12, .4)})`; g.lineWidth = rr(.8, 2); g.beginPath(); g.moveTo(-len * .3, -wd * .35); g.lineTo(0, -wd * .3); g.stroke() } g.restore()
        q.save(); q.translate(x, y); q.rotate(a + bend); cell(q); const v = q.createLinearGradient(0, -wd, 0, wd); v.addColorStop(0, '#3c3c3c'); v.addColorStop(.5, '#b8b8b8'); v.addColorStop(1, '#3c3c3c'); q.fillStyle = v; q.globalAlpha = .7; q.fill(); q.restore()
      }
      g.restore(); q.restore()
      g.save(); path(g); g.strokeStyle = o.memb; g.globalAlpha = .55; g.lineWidth = 3; g.stroke(); g.restore()
    }
    gr = g.createRadialGradient(C, C, 0, C, C, r0 * 1.6); gr.addColorStop(0, o.pith); gr.addColorStop(.6, o.pith); gr.addColorStop(1, 'rgba(255,255,255,0)'); disc(g, r0 * 1.6, gr)
    return { color: png(c), normal: png(normal(blur(h, 1.2), 4)) }
  }
  P.grapefruit = citrus({ n: 11, pithW: .13, ves: 190, rind: '#e39a4c', rind2: '#eeb566', pith: '#f7e6d3', pith2: '#f6ddc2', in: '#e0604f', mid: '#d94b43', out: '#e2695a', memb: '#f9dccb', deep: '120,16,22', cells: ['255,140,118', '236,92,80', '250,168,140', '214,60,58'] })
  P.bergamot = citrus({ n: 12, pithW: .17, ves: 170, rind: '#9aa83a', rind2: '#c3c65a', pith: '#f4f2da', pith2: '#eef0c9', in: '#dcd98a', mid: '#ced072', out: '#d8d982', memb: '#fafae6', deep: '110,118,30', cells: ['246,246,178', '222,224,130', '236,232,150', '200,204,96'] })
  P.mandarin = citrus({ n: 10, pithW: .075, ves: 180, rind: '#e0701c', rind2: '#ee8d30', pith: '#fbe3bd', pith2: '#f8cf98', in: '#f09a35', mid: '#ee8520', out: '#f2952f', memb: '#ffe6bd', deep: '160,60,0', cells: ['255,186,84', '250,150,40', '255,204,120', '236,118,20'] })

  P.peel = () => {
    const w = 512, [c, g] = mk(w, w, '#909090')
    tiled(w, 1500, (q) => { const r = rr(3, 8), k = q.createRadialGradient(0, 0, 0, 0, 0, r); k.addColorStop(0, `rgba(20,20,20,${rr(.3, .75)})`); k.addColorStop(1, 'rgba(20,20,20,0)'); q.fillStyle = k; q.fillRect(-r, -r, 2 * r, 2 * r) })(g)
    tiled(w, 90, (q) => { const r = rr(30, 80), k = q.createRadialGradient(0, 0, 0, 0, 0, r); k.addColorStop(0, `rgba(255,255,255,.12)`); k.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = k; q.fillRect(-r, -r, 2 * r, 2 * r) })(g)
    return { normal: png(normal(c, 2.4, true)) }
  }

  // ---------- Pétalas (v: 0 base, 1 ponta -> no canvas a base fica em baixo) ----------
  const petal = (o) => () => {
    const w = 512, [c, g] = mk(w), [h, q] = mk(w, w, '#808080')
    let k = g.createLinearGradient(0, w, 0, 0); o.stops.forEach(([p, v]) => k.addColorStop(p, v)); g.fillStyle = k; g.fillRect(0, 0, w, w)
    for (let i = 0; i < 46; i++) { const t = (i / 45 - .5) * 2, al = rr(.04, .13)
      for (const [ctx, st] of [[g, `rgba(${o.vein},${al})`], [q, `rgba(30,30,30,${al * 2.2})`]]) { ctx.strokeStyle = st; ctx.lineWidth = rr(1, 2.6); ctx.beginPath(); ctx.moveTo(w / 2 + t * w * .07, w); ctx.bezierCurveTo(w / 2 + t * w * .3, w * .66, w / 2 + t * w * .56, w * .4, w / 2 + t * w * .62, -10); ctx.stroke() } }
    for (let i = 0; i < 260; i++) { const r = rr(8, 60), x = R() * w, y = R() * w, z = g.createRadialGradient(x, y, 0, x, y, r), v = R() > .5 ? o.hi : o.lo; z.addColorStop(0, `rgba(${v},${rr(.02, .08)})`); z.addColorStop(1, `rgba(${v},0)`); g.fillStyle = z; g.fillRect(x - r, y - r, 2 * r, 2 * r) }
    return { color: png(c), normal: png(normal(blur(h, 1), 2.4)) }
  }
  P.magnolia = petal({ stops: [[0, '#c98a93'], [.16, '#e6c3bf'], [.42, '#f3e6d8'], [1, '#f7f0e2']], vein: '176,120,112', hi: '255,252,240', lo: '214,190,160' })
  P.rose = petal({ stops: [[0, '#efd9b8'], [.16, '#e3a3a0'], [.5, '#d5747f'], [1, '#c95c6e']], vein: '130,24,52', hi: '255,190,190', lo: '140,24,56' })

  P.leaf = () => {
    const w = 1024, [c, g] = mk(w), [h, q] = mk(w, w, '#787878')
    let k = g.createLinearGradient(0, 0, w, 0); k.addColorStop(0, '#35562c'); k.addColorStop(.5, '#4f7a3c'); k.addColorStop(1, '#31512a'); g.fillStyle = k; g.fillRect(0, 0, w, w)
    for (let i = 0; i < 5000; i++) { const r = rr(3, 16), x = R() * w, y = R() * w, v = R() > .5; for (const [ctx, s] of [[g, v ? 'rgba(150,180,96,.07)' : 'rgba(16,36,14,.09)'], [q, v ? 'rgba(230,230,230,.16)' : 'rgba(20,20,20,.16)']]) { ctx.fillStyle = s; ctx.beginPath(); ctx.ellipse(x, y, r, r * rr(.4, 1), R() * 3, 0, TAU); ctx.fill() } }
    const vein = (x0, y0, x1, y1, lw, d) => { const mx = (x0 + x1) / 2 + (y1 - y0) * .08, my = (y0 + y1) / 2 - Math.abs(x1 - x0) * .1
      for (const [ctx, s, f] of [[g, 'rgba(176,196,120,.75)', 1], [q, 'rgba(12,12,12,.8)', 1.6]]) { ctx.strokeStyle = s; ctx.lineWidth = lw * f; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke() }
      if (d) for (let i = 1; i < 8; i++) { const t = i / 8, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; const s = i % 2 ? 1 : -1; vein(x, y, x + (x1 - x0) * .16 * (s > 0 ? 1 : .5), y - s * 46 - 22, lw * .32, 0) } }
    vein(w / 2, w, w / 2, 10, 11, 0); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const y = w * (.93 - i * .112); vein(w / 2, y, w / 2 + s * w * .47, y - w * .19, 5.4, 1) }
    return { color: png(c), normal: png(normal(blur(h, 2), 5)) }
  }

  P.bean = () => { // rugas longitudinais da fava-tonka
    const w = 512, [c, g] = mk(w, w, '#808080')
    tiled(w, 420, (q) => { q.rotate(Math.PI / 2 + rr(-.35, .35)); const l = rr(40, 130), v = R() > .5 ? 235 : 15; q.strokeStyle = `rgba(${v},${v},${v},${rr(.08, .35)})`; q.lineWidth = rr(1, 5); q.beginPath(); q.moveTo(-l / 2, 0); q.bezierCurveTo(-l / 4, rr(-14, 14), l / 4, rr(-14, 14), l / 2, rr(-6, 6)); q.stroke() })(g)
    return { normal: png(normal(blur(c, 1.4), 4.5, true)) }
  }
}
