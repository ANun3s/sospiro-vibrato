import { useRef } from 'react'
import { FACTS, STAGES, notesOf, type Stage } from '../../data/perfume'
import { useSectionProgress } from '../../hooks/useScroll'
import { Fade, Words } from '../typography/Reveal'
import { StringLink } from '../interactions/StringLink'

export function Hero() {
  return <section id="inicio" className="hero" aria-label="Abertura">
    <p className="hero-over">Sospiro · The Classica Collection</p>
    <h1 id="h-hero" className="hero-title">Vibrato</h1>
    <div className="hero-foot">
      <p className="hero-line">A fragrância que transforma frescor em presença.</p>
      <StringLink to="composicao">Explore a composição</StringLink>
      <p className="hero-scroll" aria-hidden="true"><i />Scroll to experience</p>
    </div>
  </section>
}

export function Essence() {
  const rows = [['Casa', FACTS.brand], ['Fragrância', FACTS.name], ['Concentração', FACTS.concentration], ['Volume', FACTS.volume], ['Coleção', 'Classica'], ['Lançamento', FACTS.year], ['Perfumista', FACTS.perfumer], ['Uso', 'Compartilhável']]
  return <section id="essencia" className="essence" aria-labelledby="h-ess">
    <div className="col">
      <Words id="h-ess" className="t1">Uma presença impossível de ignorar.</Words>
      <Fade className="lede"><p>Vibrato começa alto. Toranja, bergamota e mandarina entram quase ao mesmo tempo, com o gengibre dando tremor ao conjunto e o alecrim mantendo a linha reta.</p></Fade>
      <Fade className="prose" delay={120}><p>Depois, a luz muda de lugar. O frescor não desaparece: desce de tom, encontra pétalas claras e se apoia em madeiras, vetiver e âmbar. É esse percurso, do brilho à profundidade, que dá sentido ao nome.</p></Fade>
    </div>
    <div className="col sheet"><dl>{rows.map(([k, v], i) => <Fade key={k} delay={i * 45}><dt>{k}</dt><dd>{v}</dd></Fade>)}</dl></div>
  </section>
}

export function Overture() {
  return <section id="composicao" className="overture" aria-labelledby="h-comp">
    <Words id="h-comp" className="t0">Uma sinfonia em três movimentos.</Words>
    <Fade className="lede"><p>A seguir, a composição divulgada pela Sospiro, na ordem em que se revela. As imagens interpretam as notas olfativas e não comprovam o uso de ingredientes naturais na fórmula.</p></Fade>
  </section>
}

export function Movement({ stage, side }: { stage: Stage; side: 'l' | 'r' }) {
  const ref = useRef<HTMLElement>(null), list = useRef<HTMLUListElement>(null), s = STAGES[stage], notes = notesOf(stage)
  useSectionProgress(ref, (p) => { const k = Math.min(notes.length - 1, Math.floor(p * notes.length * 0.999)); Array.from(list.current?.children ?? []).forEach((c, i) => c.classList.toggle('on', i === k)) })
  return <section ref={ref} id={stage} className={`movement ${side} ${stage}`} aria-labelledby={`h-${stage}`}>
    <div className="pin">
      <div className="m-body">
        <p className="m-name">{s.movement}</p>
        <Words id={`h-${stage}`} className="t1">{s.title}</Words>
        <Fade className="prose"><p>{s.intro}</p></Fade>
        <ul ref={list} className="m-notes" aria-label={`Notas de ${s.name.toLowerCase()}`}>{notes.map((n, i) => <li key={n.id} className={i ? '' : 'on'} style={{ '--c': n.tint } as React.CSSProperties}><b>{n.name}</b><span>{n.profile}</span></li>)}</ul>
      </div>
    </div>
  </section>
}
