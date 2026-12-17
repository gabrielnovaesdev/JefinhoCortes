import { useEffect, useState } from 'react'
import { Author } from './sections/Author'
import { BeforeAfter } from './sections/BeforeAfter'
import { Chemistry } from './sections/Chemistry'
import { Dock } from './sections/Dock'
import { Faq } from './sections/Faq'
import { Footer } from './sections/Footer'
import { Guides } from './sections/Guides'
import { HairTypes } from './sections/HairTypes'
import { Learn } from './sections/Learn'
import { Offer } from './sections/Offer'
import { Receipts } from './sections/Receipts'
import { Statement } from './sections/Statement'

/**
 * Everything under the first screen, in its own file: it downloads while the hero is already on
 * screen, and mounts one section per task, so the page never spends a second rendering all of it
 * in one go. A deep link (#oferta) gets the whole page at once.
 */
export function Sections({ onPreview, onDone }: { onPreview: (from?: Element | null) => void; onDone: () => void }) {
  const list = [
    <Statement key="st" />,
    <HairTypes key="ht" />,
    <Learn key="le" />,
    <Chemistry key="ch" />,
    <BeforeAfter key="ba" />,
    <Author key="au" />,
    <Guides key="gu" onPreview={onPreview} />,
    <Receipts key="re" />,
    <Offer key="of" />,
    <Faq key="fa" />,
  ]
  const total = list.length
  const [n, setN] = useState(() => (location.hash ? total : 1))
  useEffect(() => {
    if (n >= total) return onDone()
    const t = setTimeout(() => setN((v) => v + 1), 0)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, total])
  return <>{list.slice(0, n)}</>
}

/** The closing block and the phone's buy bar: mounted once every section above them is in. */
export function Closing() {
  return (
    <>
      <Footer />
      <Dock />
    </>
  )
}
