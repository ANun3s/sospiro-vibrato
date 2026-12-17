import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { live } from '../../utils/live'
import { lockScroll } from '../../hooks/useScroll'

const W = 600, N = 90
/** Uma linha, uma vibração, uma pauta de cinco linhas. O progresso é o dos recursos reais; nada é retido de propósito. */
export function Preloader({ progress, ready }: { progress: number; ready: boolean }) {
  const root = useRef<HTMLDivElement>(null), lines = useRef<(SVGPathElement | null)[]>([]), [gone, setGone] = useState(false)
  const s = useRef({ amp: 2, spread: 0, open: 0, len: 0 }), left = useRef(false), p = useRef(progress)
  p.current = progress

  useEffect(() => {
    if (scrollY < 40) lockScroll(true)
    const q = s.current, t0 = performance.now(); let id = 0
    if (live.reduced) { q.amp = 0; q.spread = 1; q.len = 1 } else { gsap.to(q, { len: 1, duration: 0.7, ease: 'power3.out' }); gsap.to(q, { amp: 13, duration: 0.8, delay: 0.25 }); gsap.to(q, { spread: 1, duration: 1.1, delay: 0.55, ease: 'power3.inOut' }) }
    const draw = () => {
      id = requestAnimationFrame(draw); const t = (performance.now() - t0) / 1000
      lines.current.forEach((l, k) => {
        if (!l) return; const f = k - 2, half = (W / 2) * q.len; let d = ''
        for (let i = 0; i <= N; i++) { const u = i / N, e = Math.sin(u * Math.PI) ** 1.5, x = W / 2 - half + u * half * 2, y = 100 + f * 15 * q.spread * (1 + q.open * 9 * e) + e * q.amp * (1 + q.open * 3) * Math.sin(u * 22 + t * 7 + f * 0.7 * q.spread) * (0.55 + 0.45 * Math.sin(u * 51 - t * 4)); d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}` }
        l.setAttribute('d', d); l.style.opacity = String(k === 2 ? 1 - q.open : q.spread * 0.55 * (1 - q.open))
      })
    }
    draw()
    return () => cancelAnimationFrame(id)
  }, [])

  const leave = (fast = false) => {
    if (left.current) return
    left.current = true; lockScroll(false)
    const still = fast || live.reduced || scrollY > innerHeight * 0.5
    gsap.to(s.current, { open: 1, duration: still ? 0.3 : 0.9, ease: 'power2.in' })
    gsap.to(root.current, { autoAlpha: 0, duration: still ? 0.35 : 0.9, delay: still ? 0 : 0.3, ease: 'power1.inOut', onComplete: () => setGone(true) })
    if (still) live.intro = 1
    else { gsap.fromTo('.sweep i', { xPercent: -130, opacity: 1 }, { xPercent: 130, duration: 1.7, ease: 'power2.inOut', onComplete: () => { gsap.set('.sweep i', { display: 'none' }) } }); gsap.to(live, { intro: 1, duration: 3.6, delay: 0.25, ease: 'power2.out' }) }
    document.documentElement.classList.add('revealed')
  }
  useEffect(() => { if (ready) leave() }, [ready]) // eslint-disable-line
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') leave(true) }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, []) // eslint-disable-line
  return <>
    <div className="sweep" aria-hidden="true"><i /></div>
    {!gone && <div ref={root} className="pre">
      <svg viewBox={`0 0 ${W} 200`} aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <path key={i} ref={(r) => { lines.current[i] = r }} />)}</svg>
      <p className="pre-name" aria-label="Sospiro">{[...'SOSPIRO'].map((c, i) => <span key={i} aria-hidden="true" style={{ '--i': i } as React.CSSProperties}>{c}</span>)}</p>
      <div className="pre-bar" role="progressbar" aria-label="Carregando a experiência" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}><i style={{ transform: `scaleX(${progress})` }} /></div>
      <button type="button" className="pre-skip" onClick={() => leave(true)}>Pular introdução</button>
    </div>}
  </>
}
