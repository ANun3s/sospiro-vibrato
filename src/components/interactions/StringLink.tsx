import { useEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { goTo } from '../../hooks/useScroll'
import { live } from '../../utils/live'

/** Ligação sublinhada por uma corda dourada: em repouso é uma linha, tocada ela vibra. */
export function StringLink({ href, to, children, className = '' }: { href?: string; to?: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLAnchorElement>(null)
  useEffect(() => { // magnetismo discreto, só com rato
    const el = ref.current!
    if (!matchMedia('(pointer: fine)').matches) return
    const x = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power3' }), y = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3' })
    const move = (e: PointerEvent) => { if (live.reduced) return; const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.16); y((e.clientY - r.top - r.height / 2) * 0.28) }
    const out = () => { x(0); y(0) }
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', out)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', out); gsap.killTweensOf(el) }
  }, [])
  return <a ref={ref} className={`string ${className}`} href={href ?? `#${to}`} {...(href ? { target: '_blank', rel: 'noopener noreferrer' } : { onClick: (e) => { e.preventDefault(); goTo(to!) } })}>
    <span>{children}{href && <span className="sr"> (abre em nova aba)</span>}</span>
    <svg aria-hidden="true" viewBox="0 0 200 12" preserveAspectRatio="none"><path d="M-40 6 Q-30 0 -20 6 T0 6 T20 6 T40 6 T60 6 T80 6 T100 6 T120 6 T140 6 T160 6 T180 6 T200 6 T220 6 T240 6" /></svg>
  </a>
}
