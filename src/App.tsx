import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Cursor } from './components/Cursor'
import { DataToggle } from './components/DataToggle'
import { Author } from './sections/Author'
import { BeforeAfter } from './sections/BeforeAfter'
import { Chemistry } from './sections/Chemistry'
import { Dock } from './sections/Dock'
import { Faq } from './sections/Faq'
import { Footer } from './sections/Footer'
import { Guides } from './sections/Guides'
import { HairTypes } from './sections/HairTypes'
import { Header } from './sections/Header'
import { Intro } from './sections/Intro'
import { gsap, linesUp, MQ } from './lib/motion'
import { Hero } from './sections/Hero'
import { Learn } from './sections/Learn'
import { Offer } from './sections/Offer'
import { Receipts } from './sections/Receipts'
import { Statement } from './sections/Statement'

// The page-preview dialog loads only the first time someone asks for it.
const loadPreview = () => import('./sections/Preview')
const Preview = lazy(() => loadPreview().then((m) => ({ default: m.Preview })))

/** Every section headline comes up line by line out of its own mask, once, as it enters. */
function useHeadlines() {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MQ.motion, () => {
      const splits = gsap.utils.toArray<HTMLElement>('main .h2, .closer h2').map((h) => linesUp(h))
      return () => splits.forEach((s) => s.revert())
    })
    return () => mm.revert()
  }, [])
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
  useHeadlines()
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
        <Statement />
        <HairTypes />
        <Learn />
        <Chemistry />
        <BeforeAfter />
        <Author />
        <Guides onPreview={open} />
        <Receipts />
        <Offer />
        <Faq />
      </main>
      <Footer />
      <Dock />
      <Cursor />
      {import.meta.env.DEV && <DataToggle />}
      {wanted && (
        <Suspense fallback={null}>
          <Preview open={preview} onOpenChange={setPreview} origin={origin} />
        </Suspense>
      )}
    </>
  )
}
