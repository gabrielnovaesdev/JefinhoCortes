import { lazy, Suspense, useState } from 'react'
import { Cursor } from './components/Cursor'
import { Author } from './sections/Author'
import { BeforeAfter } from './sections/BeforeAfter'
import { Chemistry } from './sections/Chemistry'
import { Dock } from './sections/Dock'
import { Faq } from './sections/Faq'
import { Footer } from './sections/Footer'
import { Guides } from './sections/Guides'
import { Header } from './sections/Header'
import { Hero } from './sections/Hero'
import { Learn } from './sections/Learn'
import { Offer } from './sections/Offer'
import { Receipts } from './sections/Receipts'
import { Statement } from './sections/Statement'

// The page-preview dialog loads only the first time someone asks for it.
const Preview = lazy(() => import('./sections/Preview').then((m) => ({ default: m.Preview })))

export function App() {
  const [preview, setPreview] = useState(false)
  const [wanted, setWanted] = useState(false)
  const open = () => {
    setWanted(true)
    setPreview(true)
  }
  return (
    <>
      <a className="skip" href="#oferta">
        Pular para a oferta
      </a>
      <Header />
      <main>
        <Hero onPreview={open} />
        <Statement />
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
      {wanted && (
        <Suspense fallback={null}>
          <Preview open={preview} onOpenChange={setPreview} />
        </Suspense>
      )}
    </>
  )
}
