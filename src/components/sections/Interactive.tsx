import { useEffect, useRef, useState } from 'react'
import { HOTSPOTS, NOTES, NOTE_BY_ID, STAGES, TIMELINE, notesOf, type Stage } from '../../data/perfume'
import { useInCenter } from '../../hooks/useScroll'
import { Fade, Words } from '../typography/Reveal'
import { clamp, live, onFrame } from '../../utils/live'

const ORDER: Stage[] = ['saida', 'coracao', 'fundo']

/* ------------------------------------------------ explorador orbital */
export function Explorer() {
  const ref = useRef<HTMLElement>(null), inView = useInCenter(ref), [sel, setSel] = useState<string | null>(null)
  const tags = useRef<Record<string, HTMLButtonElement | null>>({}), panel = useRef<HTMLDivElement>(null)
  useEffect(() => { live.explorer = inView ? sel : null; if (!inView) live.explorerHover = null }, [sel, inView])
  useEffect(() => onFrame(() => { // etiquetas presas às peças 3D
    const placed: { x: number; y: number }[] = []
    const near = NOTES.map((n) => ({ n, s: live.screen.get(n.id) })).sort((a, b) => (a.s?.z ?? 9) - (b.s?.z ?? 9))
    for (const { n, s } of near) {
      const el = tags.current[n.id]; if (!el) continue
      const ok = !!s && s.z < 1 && s.x > 30 && s.x < live.vw - 30 && s.y > 80 && s.y < live.vh - 20
      el.style.visibility = ok ? 'visible' : 'hidden'
      if (ok) { el.style.transform = `translate(${s!.x.toFixed(1)}px,${s!.y.toFixed(1)}px) translate(-50%,-50%)`; el.style.opacity = String(clamp((s!.vis - 0.6) * 2.5)); const free = !placed.some((q) => Math.abs(q.x - s!.x) < 118 && Math.abs(q.y - s!.y) < 24); el.classList.toggle('mute', !free); if (free) placed.push(s!) }
    }
  }), [])
  const keys = (e: React.KeyboardEvent) => {
    const i = NOTES.findIndex((n) => n.id === (document.activeElement as HTMLElement)?.dataset.note); if (i < 0) return
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (d) { e.preventDefault(); const n = NOTES[(i + d + NOTES.length) % NOTES.length]; setSel(n.id); panel.current?.querySelector<HTMLElement>(`[data-note=${n.id}]`)?.focus() }
    if (e.key === 'Escape') setSel(null)
  }
  const note = sel ? NOTE_BY_ID[sel] : null
  return <section ref={ref} id="explorador" className="explorer" aria-labelledby="h-exp">
    <div className="pin">
      <div className={`tags ${inView ? 'live' : ''} ${sel ? 'has' : ''}`} aria-hidden="true">{NOTES.map((n) => <button key={n.id} type="button" tabIndex={-1} ref={(r) => { tags.current[n.id] = r }} className={sel === n.id ? 'on' : ''}
        onPointerEnter={() => { live.explorerHover = n.id }} onPointerLeave={() => { live.explorerHover = null }} onClick={() => setSel(sel === n.id ? null : n.id)}><span>{n.name}</span></button>)}</div>
      <div className="x-panel" ref={panel} onKeyDown={keys}>
        <Words id="h-exp" className="t2">Escolha uma nota.</Words>
        <div className="x-list">{ORDER.map((s) => <div key={s} role="group" aria-label={`Notas de ${STAGES[s].name.toLowerCase()}`}><p>{STAGES[s].name}</p><div>{notesOf(s).map((n) => <button key={n.id} type="button" data-note={n.id} aria-pressed={sel === n.id} onClick={() => setSel(sel === n.id ? null : n.id)}>{n.name}</button>)}</div></div>)}</div>
        <div className="x-detail" aria-live="polite">{note
          ? <div key={note.id} className="x-note" style={{ '--c': note.tint } as React.CSSProperties}><h3>{note.name}</h3><p className="x-prof">{note.profile}</p><p>{note.role}</p><p className="dim">{note.text}</p>{note.abstract && <p className="fine">Forma abstrata: interpretação artística deste acorde.</p>}<button type="button" className="plain" onClick={() => setSel(null)}>Ver todas as órbitas</button></div>
          : <p className="dim">Cada órbita é um momento da fragrância: saída por dentro, coração no meio, fundo por fora. Toque em um elemento ou use as setas do teclado.</p>}</div>
      </div>
    </div>
  </section>
}

/* ------------------------------------------------ pirâmide */
export function PyramidSection() {
  const ref = useRef<HTMLElement>(null), inView = useInCenter(ref), [stage, setStage] = useState<Stage | null>(null), [open, setOpen] = useState(true), drag = useRef<HTMLDivElement>(null)
  useEffect(() => { live.pyramid.stage = stage }, [stage])
  useEffect(() => { live.pyramid.open = open ? 1 : 0 }, [open])
  useEffect(() => { if (!inView) setStage(null) }, [inView])
  useEffect(() => {
    const el = drag.current!, P = live.pyramid; let x = 0, t = 0
    const dn = (e: PointerEvent) => { P.drag = true; x = e.clientX; t = e.timeStamp; P.vel = 0; el.setPointerCapture(e.pointerId) }
    const mv = (e: PointerEvent) => { if (!P.drag) return; const d = (e.clientX - x) * -0.0065; P.rot += d; P.vel = d / Math.max(0.008, (e.timeStamp - t) / 1000); x = e.clientX; t = e.timeStamp }
    const up = () => { P.drag = false; P.vel = clamp(P.vel, -6, 6) }
    el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    return () => { el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up) }
  }, [])
  const spin = (d: number) => { live.pyramid.vel = d * 2.2 }
  return <section ref={ref} id="piramide" className="pyramid" aria-labelledby="h-pyr">
    <div className="pin">
      <div ref={drag} className="drag" aria-hidden="true" />
      <div className="p-body">
        <Words id="h-pyr" className="t1">A pirâmide, suspensa.</Words>
        <Fade className="prose"><p>Três membranas vibram em velocidades diferentes. A de cima é leve e rápida. A de baixo é densa e quase parada.</p></Fade>
        <ul className="p-stages">{ORDER.map((s) => <li key={s} className={stage === s ? 'on' : ''}><button type="button" aria-expanded={stage === s} onClick={() => { setStage(stage === s ? null : s); setOpen(true) }}>{STAGES[s].name}</button><div className="p-more"><p>{notesOf(s).map((n) => n.name).join(', ')}.</p></div></li>)}</ul>
        <div className="tools"><button type="button" onClick={() => { setOpen(!open); setStage(null) }}>{open ? 'Fechar a estrutura' : 'Abrir a estrutura'}</button><button type="button" onClick={() => spin(1)}>Girar à esquerda</button><button type="button" onClick={() => spin(-1)}>Girar à direita</button></div>
      </div>
    </div>
  </section>
}

/* ------------------------------------------------ linha do tempo */
export function Timeline() {
  const [v, setV] = useState(0), i = Math.round((v / 100) * (TIMELINE.length - 1)), m = TIMELINE[i]
  const set = (n: number) => { setV(n); live.perf = n / 100 }
  return <section id="performance" className="perf" aria-labelledby="h-perf">
    <div className="pin">
      <div className="f-body">
        <Words id="h-perf" className="t1">O frescor passa. A presença permanece.</Words>
        <div className="f-now" aria-live="polite"><h3 key={m.id}>{m.name}</h3><p>{m.text}</p><dl><div><dt>Projeção</dt><dd>{m.reach}</dd></div><div><dt>Em destaque</dt><dd>{m.notes.map((n) => NOTE_BY_ID[n].name).join(', ')}</dd></div></dl></div>
      </div>
      <div className="f-line">
        <input type="range" min={0} max={100} step={1} value={v} onChange={(e) => set(+e.target.value)} aria-label="Linha do tempo da fragrância" aria-valuetext={m.name} style={{ '--v': `${v}%` } as React.CSSProperties} />
        <ol aria-hidden="true">{TIMELINE.map((t, k) => <li key={t.id} className={k === i ? 'on' : ''}><button type="button" tabIndex={-1} onClick={() => set((k / (TIMELINE.length - 1)) * 100)}>{t.name}</button></li>)}</ol>
        <p className="fine">Evolução ilustrativa, sem escala de tempo. Varia com a pele, o clima, a aplicação e a percepção de cada pessoa.</p>
      </div>
    </div>
  </section>
}

/* ------------------------------------------------ visualizador 360 */
const HOME = { theta: 0, phi: 0.05, dist: 11, y: 0 }
export function Viewer() {
  const ref = useRef<HTMLElement>(null), inView = useInCenter(ref, '-49% 0px -49% 0px'), [hs, setHs] = useState<string | null>(null), [auto, setAuto] = useState(false), drag = useRef<HTMLDivElement>(null), pins = useRef<Record<string, HTMLButtonElement | null>>({})
  const reset = () => { setHs(null); setAuto(false); const w = live.viewer; Object.assign(w, HOME, { theta: Math.round(w.theta / (Math.PI * 2)) * Math.PI * 2 }) }
  useEffect(() => { live.viewer.on = inView; if (inView) Object.assign(live.viewer, HOME); else { setHs(null); setAuto(false); live.screen.forEach((_, k) => { if (k.startsWith('h:')) live.screen.delete(k) }) } }, [inView])
  useEffect(() => { live.viewer.hotspot = hs; const h = HOTSPOTS.find((x) => x.id === hs); if (h) { setAuto(false); const w = live.viewer, turn = Math.round((w.theta - h.view.theta) / (Math.PI * 2)) * Math.PI * 2; Object.assign(w, h.view, { theta: h.view.theta + turn }) } }, [hs])
  useEffect(() => { live.viewer.auto = auto }, [auto])
  useEffect(() => { // rotação automática e hotspots
    let last = performance.now()
    return onFrame(() => {
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now
      if (live.viewer.on && live.viewer.auto) live.viewer.theta -= dt * 0.42
      for (const h of HOTSPOTS) { const el = pins.current[h.id], s = live.screen.get('h:' + h.id); if (!el) continue; el.style.visibility = s ? 'visible' : 'hidden'; if (s) { el.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px) translate(-50%,-50%)`; el.style.opacity = String(s.vis) } }
    })
  }, [])
  useEffect(() => {
    const el = drag.current!, w = live.viewer, pts = new Map<number, { x: number; y: number }>(); let pinch = 0
    const dn = (e: PointerEvent) => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); el.setPointerCapture(e.pointerId); setAuto(false); pinch = 0 }
    const mv = (e: PointerEvent) => {
      const p = pts.get(e.pointerId); if (!p) return
      if (pts.size === 2) { p.x = e.clientX; p.y = e.clientY; const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) w.dist = clamp(w.dist * (pinch / d), 2.6, 14); pinch = d; return }
      w.theta -= (e.clientX - p.x) * 0.0075; if (e.pointerType === 'mouse') w.phi = clamp(w.phi + (e.clientY - p.y) * 0.004, -0.12, 0.95); p.x = e.clientX; p.y = e.clientY
    }
    const up = (e: PointerEvent) => { pts.delete(e.pointerId); pinch = 0 }
    const wh = (e: WheelEvent) => { if (!e.ctrlKey) return; e.preventDefault(); e.stopPropagation(); w.dist = clamp(w.dist * (1 + e.deltaY * 0.004), 2.6, 14) }
    el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('wheel', wh, { passive: false })
    return () => { el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wh) }
  }, [])
  const zoom = (k: number) => { live.viewer.dist = clamp(live.viewer.dist * k, 2.6, 14) }
  const key = (e: React.KeyboardEvent) => {
    const w = live.viewer
    if (e.key === 'Escape') return reset()
    if ((e.target as HTMLElement) !== drag.current) return
    const a = { ArrowLeft: () => (w.theta -= 0.2), ArrowRight: () => (w.theta += 0.2), ArrowUp: () => (w.phi = clamp(w.phi + 0.1, -0.12, 0.95)), ArrowDown: () => (w.phi = clamp(w.phi - 0.1, -0.12, 0.95)), '+': () => zoom(0.85), '=': () => zoom(0.85), '-': () => zoom(1.18) }[e.key]
    if (a) { e.preventDefault(); setAuto(false); a() }
  }
  const h = HOTSPOTS.find((x) => x.id === hs)
  return <section ref={ref} id="frasco" className={`viewer ${hs ? 'inspecting' : ''}`} aria-labelledby="h-fr" onKeyDown={key}>
    <div className="pin">
      <div ref={drag} className="drag" role="application" tabIndex={0} aria-label="Frasco em 3D. Setas para girar, mais e menos para aproximar, Escape para restaurar." />
      <Words id="h-fr" className="t1 v-title">Uma obra de arte antes mesmo da primeira borrifada.</Words>
      <div className={`pins ${inView ? 'live' : ''}`}>{HOTSPOTS.map((x) => <button key={x.id} type="button" ref={(r) => { pins.current[x.id] = r }} className={hs === x.id ? 'on' : ''} aria-label={x.name} aria-pressed={hs === x.id} onClick={() => setHs(hs === x.id ? null : x.id)}><i /></button>)}</div>
      <div className="v-info" aria-live="polite">{h && <div key={h.id}><h3>{h.name}</h3><p>{h.text}</p><button type="button" className="plain" onClick={reset}>Sair da inspeção</button></div>}</div>
      <div className="v-bar">
        <ul aria-label="Detalhes do frasco">{HOTSPOTS.map((x) => <li key={x.id}><button type="button" data-hotspot={x.id} aria-pressed={hs === x.id} onClick={() => setHs(hs === x.id ? null : x.id)}>{x.name}</button></li>)}</ul>
        <div className="tools"><button type="button" aria-pressed={auto} onClick={() => { if (!auto) setHs(null); setAuto(!auto) }}>{auto ? 'Parar apresentação' : 'Apresentação automática'}</button><button type="button" onClick={() => zoom(0.8)}>Aproximar</button><button type="button" onClick={() => zoom(1.25)}>Afastar</button><button type="button" onClick={reset}>Restaurar</button></div>
      </div>
    </div>
  </section>
}
