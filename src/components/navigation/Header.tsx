import { useEffect, useRef, useState } from 'react'
import { goTo, lockScroll, useCurrent } from '../../hooks/useScroll'
import { Soundscape } from '../../utils/audio'

const NAV = [
  { id: 'essencia', label: 'A experiência', has: ['essencia'] },
  { id: 'composicao', label: 'Composição', has: ['composicao', 'saida', 'coracao', 'fundo', 'explorador', 'piramide'] },
  { id: 'performance', label: 'Performance', has: ['performance', 'relatos'] },
  { id: 'frasco', label: 'O frasco', has: ['frasco'] },
  { id: 'perfumista', label: 'Sobre', has: ['perfumista', 'arte', 'ficha'] },
]
const MOOD: Record<string, string> = { saida: 'saida', coracao: 'coracao', fundo: 'fundo', essencia: 'coracao', performance: 'saida', arte: 'coracao', encerramento: 'fundo' }

function Sound() {
  const s = useRef<Soundscape | null>(null), [on, setOn] = useState(false), [vol, setVol] = useState(50), cur = useCurrent()
  useEffect(() => { if (on) s.current?.chapter(MOOD[cur] ?? 'base') }, [cur, on])
  useEffect(() => { const h = () => { if (document.hidden) s.current?.stop(); else if (on) void s.current?.start() }; document.addEventListener('visibilitychange', h); return () => document.removeEventListener('visibilitychange', h) }, [on])
  const toggle = () => { s.current ??= new Soundscape(); s.current.volume = vol / 100; if (on) s.current.stop(); else void s.current.start(); setOn(!on) }
  return <div className={`sound ${on ? 'on' : ''}`}>
    <button type="button" onClick={toggle} aria-pressed={on} aria-label={on ? 'Desligar som ambiente' : 'Ligar som ambiente'} title={on ? 'Desligar som' : 'Ligar som'}>
      <svg viewBox="0 0 28 16" aria-hidden="true">{[3, 8.5, 14, 19.5, 25].map((x, i) => <line key={x} x1={x} x2={x} y1="2" y2="14" style={{ animationDelay: `${i * -0.23}s` }} />)}</svg>
    </button>
    {on && <input type="range" min={0} max={100} value={vol} aria-label="Volume do som ambiente" onChange={(e) => { const v = +e.target.value; setVol(v); s.current?.setVolume(v / 100) }} style={{ '--v': `${vol}%` } as React.CSSProperties} />}
  </div>
}

export function Header() {
  const cur = useCurrent(), [open, setOpen] = useState(false), [end, setEnd] = useState(false), btn = useRef<HTMLButtonElement>(null), menu = useRef<HTMLDivElement>(null)
  const jump = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); if (open) { setOpen(false); lockScroll(false) } goTo(id) }
  useEffect(() => {
    if (!open) return
    lockScroll(true); menu.current?.querySelector('a')?.focus()
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); btn.current?.focus() }
      if (e.key === 'Tab') { const f = [btn.current!, ...menu.current!.querySelectorAll('a')], i = f.indexOf(document.activeElement as any); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus() }
    }
    addEventListener('keydown', k)
    return () => { removeEventListener('keydown', k); lockScroll(false) }
  }, [open])
  useEffect(() => { // o rodapé empurra o texto final para baixo do cabeçalho
    const f = document.querySelector('.foot'); if (!f) return
    const io = new IntersectionObserver(([e]) => setEnd(e.isIntersecting), { rootMargin: '0px 0px -60px 0px' }); io.observe(f); return () => io.disconnect()
  }, [])
  const tone = end ? 'veil solid' : cur === 'inicio' || cur === 'encerramento' ? '' : cur === 'ficha' ? 'veil paper' : 'veil'
  return <header className={`top ${tone} ${open ? 'open' : ''}`}>
    <a className="brand" href="#inicio" onClick={jump('inicio')} aria-label="Sospiro, voltar ao início">Sospiro</a>
    <nav aria-label="Principal"><ul>{NAV.map((n) => <li key={n.id}><a href={`#${n.id}`} onClick={jump(n.id)} aria-current={n.has.includes(cur) ? 'true' : undefined}>{n.label}</a></li>)}</ul></nav>
    <div className="acts">
      <Sound />
      <a className="cta" href="#essencia" onClick={jump('essencia')}>Descobrir Vibrato</a>
      <button ref={btn} type="button" className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Fechar menu' : 'Abrir menu'} onClick={() => setOpen(!open)}><i /><i /></button>
    </div>
    <div id="menu" ref={menu} className="menu" hidden={!open}><ul>{NAV.map((n, i) => <li key={n.id} style={{ '--i': i } as React.CSSProperties}><a href={`#${n.id}`} onClick={jump(n.id)}>{n.label}</a></li>)}</ul></div>
  </header>
}
