import { createElement, useEffect, useRef, type ReactNode } from 'react'

let io: IntersectionObserver | null = null
const observe = (el: Element) => {
  io ??= new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io!.unobserve(e.target) } }), { rootMargin: '0px 0px -12% 0px', threshold: 0.05 })
  io.observe(el)
  return () => io?.unobserve(el)
}

/** Título que sobe palavra a palavra por trás de uma máscara. O leitor de ecrã recebe a frase inteira. */
export function Words({ as = 'h2', children, className, id }: { as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'; children: string; className?: string; id?: string }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => (ref.current ? observe(ref.current) : undefined), [])
  const words = children.split(' ')
  return createElement(as, { ref, id, className: `words ${className ?? ''}` },
    <span className="sr">{children}</span>,
    <span aria-hidden="true">{words.map((w, i) => <span key={i}><span className="mask"><span className="w" style={{ '--i': i } as React.CSSProperties}>{w}</span></span>{i < words.length - 1 ? ' ' : ''}</span>)}</span>)
}

export function Fade({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => (ref.current ? observe(ref.current) : undefined), [])
  return <div ref={ref} className={`fade ${className ?? ''}`} style={{ '--d': `${delay}ms` } as React.CSSProperties}>{children}</div>
}
