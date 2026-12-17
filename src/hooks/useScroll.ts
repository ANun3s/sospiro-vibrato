import { useEffect, useState, useSyncExternalStore } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { live } from '../utils/live'

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)
let lenis: Lenis | null = null

/** Vai até uma âncora e leva o foco junto, para quem navega por teclado. */
export function goTo(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const done = () => { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }) }
  if (lenis && !live.reduced) lenis.scrollTo(el, { duration: Math.min(3.2, 1.1 + Math.abs(el.getBoundingClientRect().top) / 9000), easing: (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2), onComplete: done, force: true })
  else { el.scrollIntoView(); done() }
}
export const lockScroll = (on: boolean) => { if (on) lenis?.stop(); else lenis?.start(); document.documentElement.classList.toggle('locked', on) }

/** Liga a rolagem real (Lenis + ScrollTrigger) e o ponteiro ao estado vivo da cena. */
export function useScrollEngine() {
  useEffect(() => {

    const mq = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(pointer: fine)').matches
    live.reduced = mq.matches; live.vw = innerWidth; live.vh = innerHeight; live.scrollY = scrollY
    const onMq = () => { live.reduced = mq.matches }
    if (!mq.matches) lenis = new Lenis({ lerp: 0.1, autoRaf: false })
    const tick = (t: number) => { lenis?.raf(t * 1000); live.scrollY = scrollY; live.velocity = lenis?.velocity ?? 0 }
    lenis?.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0)
    let tx = 0, ty = 0
    const move = (e: PointerEvent) => { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1 }
    const ease = () => { live.px += (tx - live.px) * 0.06; live.py += (ty - live.py) * 0.06 }
    if (fine) { addEventListener('pointermove', move, { passive: true }); gsap.ticker.add(ease) }
    mq.addEventListener('change', onMq)
    return () => { gsap.ticker.remove(tick); gsap.ticker.remove(ease); removeEventListener('pointermove', move); mq.removeEventListener('change', onMq); lenis?.destroy(); lenis = null }
  }, [])
}

/** Secção atual, para a navegação e para o áudio. */
let current = 'inicio'
const subs = new Set<() => void>()
export const useCurrent = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => current, () => 'inicio')
export function useSectionTracker(ids: string[]) {
  useEffect(() => {
    const els = ids.map((i) => document.getElementById(i)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && e.target.id !== current) { current = e.target.id; subs.forEach((f) => f()) } }), { rootMargin: '-50% 0px -49% 0px' })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [ids])
}

/** Verdadeiro quando o elemento ocupa o centro do ecrã. */
export function useInCenter(ref: React.RefObject<HTMLElement | null>, margin = '-45% 0px -45% 0px') {
  const [on, set] = useState(false)
  useEffect(() => { const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: margin }); if (ref.current) io.observe(ref.current); return () => io.disconnect() }, [ref, margin])
  return on
}

/** Progresso 0..1 de uma secção fixa (sticky), sem re-render por frame. */
export function useSectionProgress(ref: React.RefObject<HTMLElement | null>, cb: (p: number) => void) {
  useEffect(() => {
    if (!ref.current) return
    const t = ScrollTrigger.create({ trigger: ref.current, start: 'top top', end: 'bottom bottom', onUpdate: (s) => cb(s.progress), onRefresh: (s) => cb(s.progress) })
    return () => t.kill()
  }, []) // eslint-disable-line
}
