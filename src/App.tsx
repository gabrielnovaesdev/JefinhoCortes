import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Cursor } from './components/Cursor'
import { StructuredData } from './components/StructuredData'
import { CookieNotice } from './sections/CookieNotice'
import { Header } from './sections/Header'
import { Intro } from './sections/Intro'
import { gsap, linesUp, MQ } from './lib/motion'
import { Hero } from './sections/Hero'
import { Support } from './sections/Support'

// The page-preview dialog loads only the first time someone asks for it.
const loadPreview = () => import('./sections/Preview')
const Preview = lazy(() => loadPreview().then((m) => ({ default: m.Preview })))
// Everything under the first screen comes in its own file, fetched while the hero is up.
const loadBelow = () => import('./Below')
const Sections = lazy(() => loadBelow().then((m) => ({ default: m.Sections })))
const Closing = lazy(() => loadBelow().then((m) => ({ default: m.Closing })))

/**
 * Every section headline comes up line by line out of its own mask, once, as it enters.
 * A headline is split only once the fonts are in (so it is not split again when they arrive) and
 * once it is within a screen of the viewport, so the first load does not measure every heading.
 */
function useHeadlines(ready: boolean) {
  useLayoutEffect(() => {
    if (!ready) return
    const mm = gsap.matchMedia()
    mm.add(MQ.motion, () => {
      const splits: { revert: () => void }[] = []
      let io: IntersectionObserver | null = null
      let live = true
      document.fonts.ready.then(() => {
        if (!live) return
        io = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (!e.isIntersecting) continue
              io?.unobserve(e.target)
              splits.push(linesUp(e.target))
            }
          },
          { rootMargin: '100% 0px' },
        )
        gsap.utils.toArray<HTMLElement>('main .h2, .close-head h2').forEach((h) => io!.observe(h))
      })
      return () => {
        live = false
        io?.disconnect()
        splits.forEach((s) => s.revert())
      }
    })
    return () => mm.revert()
  }, [ready])
}

export function App() {
  const [preview, setPreview] = useState(false)
  const [wanted, setWanted] = useState(false)
  // The element the preview was opened from: the dialog grows out of it and shrinks back into it.
  const origin = useRef<Element | null>(null)
  const open = (from?: Element | null) => {
    origin.current = from ?? null
    setWanted(true)
    setPreview(true)
  }
  const [done, setDone] = useState(false)
  useHeadlines(done)
  // Doherty threshold: fetch the dialog while the browser is idle, so the first click answers at once.
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void) => number
    }
    const go = () => void loadPreview()
    if (w.requestIdleCallback) w.requestIdleCallback(go)
    else setTimeout(go, 2500)
  }, [])
  return (
    <>
      <a className="skip" href="#oferta">
        Pular para a oferta
      </a>
      <Intro />
      <Header />
      <main>
        <Hero onPreview={open} />
        <Suspense fallback={null}>
          <Sections onPreview={open} onDone={() => setDone(true)} />
        </Suspense>
      </main>
      {done && (
        <Suspense fallback={null}>
          <Closing />
        </Suspense>
      )}
      <CookieNotice />
      <Support />
      <Cursor />
      <StructuredData />
      {wanted && (
        <Suspense fallback={null}>
          <Preview open={preview} onOpenChange={setPreview} origin={origin} />
        </Suspense>
      )}
    </>
  )
}
