import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useScrollEngine, useSectionTracker } from './hooks/useScroll'
import { Header } from './components/navigation/Header'
import { CHAPTERS, Score } from './components/navigation/Score'
import { Preloader } from './components/layout/Preloader'
import { Essence, Hero, Movement, Overture } from './components/sections/Opening'
import { Explorer, PyramidSection, Timeline, Viewer } from './components/sections/Interactive'
import { Art, Finale, Footer, Perfumer, Reports, Sheet } from './components/sections/Editorial'
import { live } from './utils/live'
import { detectQuality } from './utils/quality'

const Experience = lazy(() => import('./experience/Experience'))
const IDS = CHAPTERS.flatMap((c) => c.has)

class Guard extends Component<{ onFail: () => void; children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.bad ? null : this.props.children }
}
const hasWebGL = () => { try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); detectQuality(g); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g && !new URLSearchParams(location.search).has('nogl') } catch { return false } }

export default function App() {
  const [mode, setMode] = useState<'wait' | 'gl' | 'flat'>('wait'), [progress, setProgress] = useState(0), [ready, setReady] = useState(false)
  useScrollEngine(); useSectionTracker(IDS)
  const onReady = useCallback(() => { setProgress(1); setReady(true) }, [])
  const onFail = useCallback(() => { setMode('flat'); setReady(true); live.intro = 1; live.screen.clear() }, [])
  useEffect(() => { if (hasWebGL()) setMode('gl'); else onFail(); document.fonts?.ready.then(() => ScrollTrigger.refresh()) }, [onFail])
  useEffect(() => { document.documentElement.classList.toggle('flat', mode === 'flat') }, [mode])
  return <>
    <a className="skip" href="#conteudo">Ir para o conteúdo</a>
    <Preloader progress={progress} ready={ready} />
    <div className="stage" aria-hidden="true">
      {mode === 'gl' && <Guard onFail={onFail}><Suspense fallback={null}><Experience onProgress={setProgress} onReady={onReady} onFail={onFail} /></Suspense></Guard>}
      {mode === 'flat' && <img src={`${import.meta.env.BASE_URL}images/vibrato-fallback.webp`} alt="" />}
    </div>
    <Header /><Score />
    <main id="conteudo">
      <Hero /><Essence /><Overture />
      <Movement stage="saida" side="l" /><Movement stage="coracao" side="r" /><Movement stage="fundo" side="l" />
      <Explorer /><PyramidSection /><Timeline /><Reports /><Viewer /><Perfumer /><Art /><Sheet /><Finale />
    </main>
    <Footer />
  </>
}
