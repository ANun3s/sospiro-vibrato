import { useEffect, useRef } from 'react'
import { goTo, useCurrent } from '../../hooks/useScroll'
import { live } from '../../utils/live'

export const CHAPTERS = [
  { id: 'inicio', label: 'Abertura', has: ['inicio'] }, { id: 'essencia', label: 'A essência', has: ['essencia'] },
  { id: 'composicao', label: 'A composição', has: ['composicao', 'saida', 'coracao', 'fundo', 'explorador', 'piramide'] },
  { id: 'performance', label: 'Performance', has: ['performance', 'relatos'] }, { id: 'frasco', label: 'O frasco', has: ['frasco'] },
  { id: 'perfumista', label: 'O perfumista', has: ['perfumista'] }, { id: 'arte', label: 'A arte da Sospiro', has: ['arte'] },
  { id: 'ficha', label: 'Ficha técnica', has: ['ficha'] }, { id: 'encerramento', label: 'Encerramento', has: ['encerramento'] },
]

/** Progresso vertical em forma de corda. Vibra onde o visitante está e quando é tocada. */
export function Score() {
  const cur = useCurrent(), idx = Math.max(0, CHAPTERS.findIndex((c) => c.has.includes(cur)))
  const path = useRef<SVGPathElement>(null), gold = useRef<SVGPathElement>(null), st = useRef({ amp: 0, at: 0, idx: 0 })
  st.current.idx = idx
  useEffect(() => {
    let id = 0, t = 0
    const N = 60, H = 400
    const draw = () => {
      id = requestAnimationFrame(draw)
      const s = st.current, goal = s.idx / (CHAPTERS.length - 1); s.at += (goal - s.at) * 0.08; t += 0.35
      s.amp = Math.max(s.amp * 0.955, Math.min(7, Math.abs(live.velocity) * 0.14)); if (live.reduced) s.amp = 0
      let d = '', g = ''
      for (let i = 0; i <= N; i++) { const y = i / N, e = Math.sin(y * Math.PI) * Math.exp(-((y - s.at) ** 2) * 14), x = 12 + Math.sin(y * 34 + t) * e * s.amp; const p = `${i ? 'L' : 'M'}${x.toFixed(2)} ${(y * H).toFixed(1)}`; d += p; if (y <= s.at + 0.001) g += p }
      path.current?.setAttribute('d', d); gold.current?.setAttribute('d', g || 'M12 0')
    }
    draw()
    return () => cancelAnimationFrame(id)
  }, [])
  return <nav className={`score ${cur === 'ficha' ? 'paper' : ''}`} aria-label="Capítulos">
    <svg viewBox="0 0 24 400" aria-hidden="true" preserveAspectRatio="none"><path ref={path} /><path ref={gold} className="g" /></svg>
    <ol>{CHAPTERS.map((c, i) => <li key={c.id} style={{ top: `${(i / (CHAPTERS.length - 1)) * 100}%` }}>
      <a href={`#${c.id}`} aria-current={i === idx ? 'step' : undefined} onPointerEnter={() => { st.current.amp = 6 }} onClick={(e) => { e.preventDefault(); goTo(c.id) }}><span>{c.label}</span></a>
    </li>)}</ol>
  </nav>
}
