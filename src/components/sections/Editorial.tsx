import { useEffect, useRef } from 'react'
import { ALT_PYRAMID, CONSULTED, FACTS, OCCASIONS, OFFICIAL_URL, PERFORMANCE, SOURCES, notesOf, type Stage } from '../../data/perfume'
import { useSectionProgress } from '../../hooks/useScroll'
import { Fade, Words } from '../typography/Reveal'
import { StringLink } from '../interactions/StringLink'
import { live } from '../../utils/live'

const KIND = { relato: 'Relato de usuários e revendedores', oficial: 'Informação da marca', editorial: 'Leitura editorial' }
export function Reports() {
  return <section id="relatos" className="reports" aria-labelledby="h-rel">
    <Words id="h-rel" className="t2">O que se diz dele, e quem diz.</Words>
    <dl className="r-list">{PERFORMANCE.map((p) => <Fade key={p.term}><dt>{p.term}</dt><dd><p>{p.text}</p><p className="fine">{KIND[p.kind]}</p></dd></Fade>)}</dl>
    <h3 className="t3">Quando usar</h3>
    <ul className="occ">{OCCASIONS.map((o) => <li key={o.name}><b>{o.name}</b><span>{o.text}</span></li>)}</ul>
    <p className="fine">Sugestões subjetivas. Nenhuma duração aqui é garantia, e não há medições de laboratório por trás destes relatos.</p>
  </section>
}

export function Perfumer() {
  return <section id="perfumista" className="perfumer" aria-labelledby="h-prov">
    <h2 id="h-prov" className="p-name"><Words as="span">Christian</Words><Words as="span">Provenzano</Words></h2>
    <div className="p-cols">
      <Fade className="lede"><p>Mais de cinquenta anos de ofício e uma assinatura reconhecível: aberturas luminosas que se resolvem em fundos longos, polidos, de madeira e almíscar.</p></Fade>
      <div className="p-text">
        <Fade><p>Em 1989, já com experiência internacional, entrou na CPL Aromas como perfumista sênior, e mais tarde tornou-se diretor global de perfumaria da casa. Em 2021, ao completar cinquenta anos na indústria, recebeu o título de Master Perfumer.</p></Fade>
        <Fade><p>Trabalha a partir do centro criativo de Dubai, de onde lidera os perfumistas da CPL. A imersão na cultura do Golfo fez dele uma referência em âmbares e em fragrâncias árabes.</p></Fade>
        <Fade><p>Para a Sospiro, assinou Vibrato, Opera Grande, Maraschino e Erba Leather. A própria marca resume a sua escrita em uma palavra: estrutura. Em Vibrato, ela se ouve na passagem do cítrico ao amadeirado, sem degrau.</p></Fade>
        <p className="fine">Fontes: CPL Aromas e Sospiro. O frasco em cena substitui um retrato, que não temos autorização para reproduzir.</p>
      </div>
    </div>
  </section>
}

const BEATS = [
  { h: 'Sospiro quer dizer suspiro.', p: 'A casa nasceu na Itália em 2011 com uma ideia precisa: compor perfume como a Itália compõe música. Em movimentos que crescem e se resolvem, como em uma ópera.' },
  { h: 'Cada nome vem da partitura.', p: 'Basso, Contralto, Mezzo, Bel Canto. Primeiro existe o nome, depois a estrutura que o interpreta. Em 2022 a casa abriu um novo capítulo a partir de Dubai, e Vibrato é desse ano.' },
  { h: 'Vibrato é a nota que respira.', p: 'Na música, é a oscilação leve de altura que dá vida a um som sustentado. Aqui, é o vaivém entre frescor e profundidade: a mesma nota, nunca parada.' },
]
export function Art() {
  const ref = useRef<HTMLElement>(null), list = useRef<HTMLDivElement>(null)
  useSectionProgress(ref, (p) => { const k = Math.min(2, Math.floor(p * 2.999)); Array.from(list.current?.children ?? []).forEach((c, i) => { c.classList.toggle('on', i === k); c.classList.toggle('past', i < k) }) })
  return <section ref={ref} id="arte" className="art" aria-label="A arte da Sospiro"><div className="pin"><div ref={list} className="beats">{BEATS.map((b, i) => <div key={b.h} className={i ? '' : 'on'}><h2 className="t1">{b.h}</h2><p>{b.p}</p></div>)}</div></div></section>
}

const list = (s: Stage) => notesOf(s).map((n) => n.name).join(', ')
export function Sheet() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => { // o papel cobre tudo: a cena 3D descansa
    const f = () => { const r = ref.current?.getBoundingClientRect(); live.paused = !!r && r.top <= 0 && r.bottom >= innerHeight }
    addEventListener('scroll', f, { passive: true }); f()
    return () => removeEventListener('scroll', f)
  }, [])
  const rows: [string, React.ReactNode][] = [
    ['Nome comercial', `${FACTS.name} ${FACTS.concentration}`], ['Marca', FACTS.brand], ['Coleção', FACTS.collection], ['Concentração', FACTS.concentration], ['Volume', FACTS.volume], ['Ano de lançamento', FACTS.year], ['Perfumista', FACTS.perfumer],
    ['Perfil olfativo', 'Cítrico aromático, com fundo amadeirado e ambarado. A Sospiro classifica a fragrância como fresca.'],
    ['Notas de saída', list('saida')], ['Notas de coração', list('coracao')], ['Notas de fundo', list('fundo')],
    ['Características aromáticas', 'Luminosa, especiada e levemente amarga na abertura. Cremosa no coração. Seca, morna e aveludada no fundo.'],
    ['Público', 'Compartilhável, sem distinção de gênero.'],
    ['Performance relatada', 'De 8 a 10 horas é a faixa mais citada por revendedores e usuários, com relatos abaixo e acima. Não é garantia.'],
    ['Ocasiões recomendadas', 'Primavera, verão, encontros, eventos, trabalho com dose contida. Sugestão editorial.'],
    ['Armazenamento', 'Longe de luz direta, calor e umidade, com a tampa fechada. O veludo pede pano seco e macio. Orientação geral de perfumaria.'],
    ['Aplicação', 'Em pontos de pulso, a cerca de um palmo da pele, sem esfregar. Comece com duas borrifadas. Orientação geral de perfumaria.'],
  ]
  return <section ref={ref} id="ficha" className="sheet-page" aria-labelledby="h-ficha">
    <div className="s-head"><Words id="h-ficha" className="t0">Ficha técnica</Words><p className="lede">O libreto de Vibrato: o que se sabe, o que se percebe e o que a casa guarda para si.</p></div>
    <dl className="s-table">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <div className="s-comp">
      <h3 className="t2">Composição e ingredientes</h3>
      <div className="s-four">
        <article><h4>Notas divulgadas pela marca</h4><p>A pirâmide desta página é a publicada no site oficial da Sospiro, consultado em {CONSULTED}. Notas descrevem uma impressão olfativa. Não são lista de matérias-primas.</p></article>
        <article><h4>Acordes percebidos por consumidores</h4><p>Plataformas e revendedores publicam outra pirâmide, que não misturamos com a oficial. Saída: {ALT_PYRAMID.top.toLowerCase()}. Coração: {ALT_PYRAMID.heart.toLowerCase()}. Fundo: {ALT_PYRAMID.base.toLowerCase()}. Fontes: {ALT_PYRAMID.sources}.</p></article>
        <article><h4>Ingredientes declarados na embalagem</h4><p>Não encontramos lista oficial nem imagem legível da embalagem. Por isso, nenhuma lista é reproduzida aqui. Se você tem alergias, consulte a caixa do produto.</p></article>
        <article><h4>Fórmula proprietária</h4><p>Não é divulgada. Moléculas, proporções e percentual de concentração são desconhecidos para nós, e não fazemos estimativas.</p></article>
      </div>
    </div>
  </section>
}

export function Finale() {
  return <section id="encerramento" className="finale" aria-labelledby="h-fim"><div className="pin">
    <Words id="h-fim" className="f-title">Vibrato</Words>
    <Fade className="f-line2"><p>Algumas fragrâncias são percebidas. Outras ressoam.</p></Fade>
    <div className="f-acts"><StringLink to="inicio">Explorar novamente</StringLink><StringLink href={OFFICIAL_URL}>Conhecer no site oficial</StringLink></div>
  </div></section>
}

export function Footer() {
  return <footer className="foot">
    <p>Projeto conceitual independente. Não é uma página oficial da Sospiro, não vende produtos e não tem vínculo com a marca. Sospiro e Vibrato pertencem aos seus titulares.</p>
    <details><summary>Fontes consultadas em {CONSULTED}</summary><ul>{SOURCES.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a><span>{s.use}</span></li>)}</ul>
      <p>O modelo 3D foi feito a partir de fotos frontais, e o volume lateral é interpretação. Gengibre e textura de madeira: Poly Haven, licença CC0. As demais formas, texturas e sons são originais e gerados por código.</p></details>
  </footer>
}
