import { useEffect, useRef } from 'react'
import { Glass } from '../components/glass'
import { Icon, Pill } from '../components/ui'
import { guides, offer, pagesLabel } from '../content'
import { gsap, MQ, ScrollTrigger, useMotion } from '../lib/motion'

/** Percentage off, from the two prices in content.ts ("99,90" → 99.9). */
const toNumber = (v: string) => Number(v.replace(/\./g, '').replace(',', '.'))
const off = offer.priceFrom ? Math.round((1 - toNumber(offer.price) / toNumber(offer.priceFrom)) * 100) : 0

export function Offer() {
  const root = useRef<HTMLElement>(null)

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, () => {
      gsap.fromTo(q('.offer-wall')[0], { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'center center', scrub: true } })
      // The card itself never fades: opacity under 1 switches its backdrop blur off, and the blur
      // would then snap on at the end. The glass fades in on its own, slowly, under the words,
      // and it does so every time the card comes back on screen, from above or below: the browser
      // stops drawing the section while it is away, and the blur would otherwise snap back in.
      const card = q('.offer-card')[0]
      const go = { trigger: card, start: 'top 90%', once: true }
      gsap.fromTo(card, { y: 90 }, { y: 0, duration: 1.3, scrollTrigger: go })
      gsap.fromTo(q('.offer-card > :not([aria-hidden])'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1, delay: 0.15, scrollTrigger: go })
      gsap.set(card, { '--glass-in': 0 })
      const fadeIn = () => gsap.fromTo(card, { '--glass-in': 0 }, { '--glass-in': 1, duration: 1.6, delay: 0.1, ease: 'power1.inOut', overwrite: true })
      const hide = () => gsap.set(card, { '--glass-in': 0, overwrite: true })
      ScrollTrigger.create({ trigger: card, start: 'top bottom', end: 'bottom top', onEnter: fadeIn, onEnterBack: fadeIn, onLeave: hide, onLeaveBack: hide })
      gsap.fromTo(q('.offer-list li'), { x: -16, autoAlpha: 0 }, { x: 0, autoAlpha: 1, stagger: 0.07, duration: 0.8, scrollTrigger: { trigger: q('.offer-card')[0], start: 'top 70%', once: true } })
      // The old price gets struck through in front of the visitor.
      gsap.from(q('.price-from-line'), { scaleX: 0, duration: 0.9, ease: 'expo.inOut', delay: 0.5, scrollTrigger: { trigger: q('.offer-card')[0], start: 'top 75%', once: true } })
    })
  })

  // The photo behind the offer is a CSS background, which the browser would fetch at once:
  // it only gets its picture once the section is within a screen of the viewport.
  useEffect(() => {
    const wall = root.current?.querySelector<HTMLElement>('.offer-wall')
    if (!wall) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        wall.dataset.near = ''
        io.disconnect()
      },
      { rootMargin: '100% 0px' },
    )
    io.observe(wall)
    return () => io.disconnect()
  }, [])

  const [main, ...bonus] = guides
  const items = [
    <>
      <b>{main.title}</b>, guia principal com {pagesLabel(main.pages)}
    </>,
    <>11 receitas pra liso, ondulado, cacheado e crespo, com o preço de cada ingrediente</>,
    <>4 cronogramas capilares de 4 semanas</>,
    ...bonus.map((g) => (
      <>
        <b>{g.title}</b>, {g.kind.toLowerCase()} com {pagesLabel(g.pages)}
      </>
    )),
    <>Lê no celular, no tablet ou no computador</>,
  ]

  return (
    <section className="section offer" id="oferta" ref={root} aria-labelledby="offer-title">
      <div className="offer-frame">
        <div className="offer-wall" aria-hidden />
        <div className="offer-inner">
          <h2 className="h2" id="offer-title">
            Leva os três guias juntos.
          </h2>
          <Glass tone="dark" blur={10} radius={30} className="offer-card" shadow="none">
            <div className="offer-top">
              {off > 0 && <span className="offer-badge">Preço de lançamento · {off}% off</span>}
              <span className="offer-name">{offer.product} + 2 bônus</span>
              {offer.priceFrom && (
                <p className="price-from">
                  De{' '}
                  <span className="price-from-val">
                    R$ {offer.priceFrom}
                    <i className="price-from-line" aria-hidden />
                  </span>{' '}
                  por
                </p>
              )}
              <p className="price">
                <small>R$</small>
                {offer.price}
              </p>
              <span className="offer-terms">Pagamento único, sem mensalidade</span>
            </div>
            <ul className="offer-list">
              {items.map((it, k) => (
                <li key={k}>
                  <Icon n="check" />
                  <span>{it}</span>
                </li>
              ))}
            </ul>
            <Pill href={offer.checkoutUrl} size="lg" cta="oferta" className="offer-cta">
              Quero os 3 guias por <span className="pill-price">R$&nbsp;{offer.price}</span>
            </Pill>
            <div className="offer-safe">
              <Icon n="shield" />
              <p>
                <b>7 dias pra desistir.</b> Não gostou? Pede o reembolso pela plataforma, como garante o Código de Defesa do Consumidor.
              </p>
            </div>
            <p className="offer-fine">Depois da confirmação do pagamento, o acesso chega pela plataforma de compra.</p>
            {import.meta.env.DEV && offer.priceIsDraft && <p className="dev-note">Preço ilustrativo: confirme o preço e o preço "de" em src/content.ts</p>}
            {import.meta.env.DEV && offer.checkoutUrl.startsWith('#') && <p className="dev-note">Falta colar a URL do checkout em src/content.ts</p>}
          </Glass>
        </div>
      </div>
    </section>
  )
}
