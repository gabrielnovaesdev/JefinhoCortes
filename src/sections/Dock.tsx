import { useEffect, useRef, useState } from 'react'
import { Pill } from '../components/ui'
import { offer } from '../content'

/** Mobile: a buy button that comes up once the hero is gone, and steps aside while the offer itself is on screen. */
export function Dock() {
  const [shown, setShown] = useState(false)
  const state = useRef({ pastHero: false, onOffer: false, onEnd: false })
  useEffect(() => {
    const hero = document.getElementById('inicio')
    const off = document.getElementById('oferta')
    const end = document.querySelector('.closing')
    if (!hero || !off) return
    const update = () => setShown(state.current.pastHero && !state.current.onOffer && !state.current.onEnd)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.target === hero) state.current.pastHero = !e.isIntersecting
          if (e.target === off) state.current.onOffer = e.isIntersecting
          if (e.target === end) state.current.onEnd = e.isIntersecting || e.boundingClientRect.top < 0
        }
        update()
      },
      { threshold: 0, rootMargin: '0px 0px -10% 0px' },
    )
    io.observe(hero)
    io.observe(off)
    if (end) io.observe(end)
    return () => io.disconnect()
  }, [])
  return (
    <div className="dock" data-shown={shown} aria-hidden={!shown} inert={!shown}>
      <Pill href="#oferta" size="lg" cta="dock" className="dock-btn">
        Quero o guia <span className="pill-price">· R$&nbsp;{offer.price}</span>
      </Pill>
    </div>
  )
}
