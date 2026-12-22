import { useEffect, useRef, useState } from 'react'
import { Pill } from '../components/ui'
import { offer } from '../content'

/** Mobile: a buy button that comes up once the hero is gone, and steps aside while the offer itself is on screen. */
export function Dock() {
  const [shown, setShown] = useState(false)
  const state = useRef({ pastHero: false, onOffer: false, onEnd: false, ctas: new Set<Element>() })
  useEffect(() => {
    const hero = document.getElementById('inicio')
    const off = document.getElementById('oferta')
    const end = document.querySelector('.closing')
    if (!hero || !off) return
    const s = state.current
    // One buy button on screen at a time: the dock steps aside whenever a section's own one shows.
    const update = () => {
      for (const a of s.ctas) if (!a.isConnected) s.ctas.delete(a)
      setShown(s.pastHero && !s.onOffer && !s.onEnd && s.ctas.size === 0)
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.target === hero) s.pastHero = !e.isIntersecting
          else if (e.target === off) s.onOffer = e.isIntersecting
          else if (e.target === end) s.onEnd = e.isIntersecting || e.boundingClientRect.top < 0
          else if (e.isIntersecting) s.ctas.add(e.target)
          else s.ctas.delete(e.target)
        }
        update()
      },
      { threshold: 0, rootMargin: '0px 0px -10% 0px' },
    )
    io.observe(hero)
    io.observe(off)
    if (end) io.observe(end)
    const seen = new WeakSet<Element>()
    const watch = () =>
      document.querySelectorAll('main a[href="#oferta"]').forEach((a) => {
        if (seen.has(a) || a.closest('#inicio, #oferta, .closing')) return
        seen.add(a)
        io.observe(a)
      })
    watch()
    // Sections below the hero mount later, and tab panels swap their button: keep watching.
    const mo = new MutationObserver(watch)
    const main = document.querySelector('main')
    if (main) mo.observe(main, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])
  return (
    <div className="dock" data-shown={shown} aria-hidden={!shown} inert={!shown}>
      <Pill href={offer.checkoutUrl} size="lg" cta="dock" className="dock-btn">
        Quero meu guia <span className="pill-price">· R$&nbsp;{offer.price}</span>
      </Pill>
    </div>
  )
}
