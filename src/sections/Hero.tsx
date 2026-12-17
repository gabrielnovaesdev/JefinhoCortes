import { useRef } from 'react'
import { Glass } from '../components/glass'
import { Img, Pill } from '../components/ui'
import type { SplitText } from '../lib/motion'
import { guides, offer, pages, pagesLabel, type Photo } from '../content'
import { afterIntro, gsap, linesUp, MQ, useMotion } from '../lib/motion'

const totalPages = guides.reduce((n, g) => n + g.pages, 0)
const num = (v: string) => Number(v.replace(/\./g, '').replace(',', '.'))
// Discount shown next to the struck price, only when there is a real "de" price.
const off = offer.priceFrom ? Math.round((1 - num(offer.price) / num(offer.priceFrom)) * 100) : 0

/** The one picture of the first screen: a real client of Jefinho, curls with golden highlights. */
const SHOT: Photo = {
  src: 'real-reflexo-cachos',
  alt: 'Cliente do Jefinho de perfil, com cachos longos, definidos e com reflexo dourado',
  w: 1080,
  h: 1350,
  pos: '62% 24%',
}

/**
 * The first screen, set like this year's award pages (Son Daven, Premotio): the product's name
 * across the whole width, one word to each side, two small lines of facts in the top corners,
 * and under it the offer on the left and one wide real photograph on the right. Solid ground,
 * so it runs straight into the next section. The pointer moves the photo inside its frame.
 */
export function Hero({ onPreview }: { onPreview: (from?: Element | null) => void }) {
  const root = useRef<HTMLElement>(null)
  const shot = useRef<HTMLDivElement>(null)

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, (ctx) => {
      gsap.set(q('.hero-meta, .hero-copy > *, .hero-pdf-hit'), { autoAlpha: 0 })
      gsap.set(shot.current, { clipPath: 'inset(100% 0% 0% 0% round 20px)' })
      let split: SplitText | null = null
      const enter = () =>
        ctx.add(() => {
          split = linesUp(q('.hero-title')[0], { scroll: false, delay: 0.15, stagger: 0.12 })
          gsap.fromTo(q('.hero-meta'), { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, delay: 0.1, stagger: 0.08 })
          gsap.to(shot.current, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.4, delay: 0.35, ease: 'expo.inOut' })
          gsap.fromTo(q('.hero-shot-img'), { scale: 1.25 }, { scale: 1.08, duration: 1.9, delay: 0.35, ease: 'expo.out' })
          gsap.fromTo(q('.hero-copy > *'), { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, delay: 0.55, stagger: 0.08 })
          gsap.fromTo(q('.hero-pdf-hit'), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, delay: 1.2, ease: 'expo.out' })
        })
      const cancel = afterIntro(enter)
      return () => {
        cancel()
        split?.revert()
      }
    })
    // The photo drifts inside its frame toward the pointer; the glass card drifts the other way,
    // so it reads as floating in front of it.
    mm.add(MQ.fine, () => {
      const s = shot.current
      if (!s) return
      const img = q('.hero-shot-img')[0]
      const card = q('.hero-pdf-hit')[0]
      const ix = gsap.quickTo(img, 'x', { duration: 1.2, ease: 'expo.out' })
      const iy = gsap.quickTo(img, 'y', { duration: 1.2, ease: 'expo.out' })
      const cx = gsap.quickTo(card, 'x', { duration: 1, ease: 'expo.out' })
      const cy = gsap.quickTo(card, 'y', { duration: 1, ease: 'expo.out' })
      const move = (e: PointerEvent) => {
        const nx = e.clientX / innerWidth - 0.5
        const ny = e.clientY / innerHeight - 0.5
        ix(nx * -34)
        iy(ny * -22)
        cx(nx * 18)
        cy(ny * 12)
      }
      const leave = () => (ix(0), iy(0), cx(0), cy(0))
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerleave', leave)
      return () => {
        el.removeEventListener('pointermove', move)
        el.removeEventListener('pointerleave', leave)
      }
    })
  }, [], true)

  return (
    <section className="hero" id="inicio" ref={root} aria-labelledby="hero-title">
      <div className="wrap hero-grid">
        <p className="hero-meta">
          O guia do Jefinho
          <br />
          liso, ondulado, cacheado e crespo
        </p>
        <p className="hero-meta hero-meta-r">
          {guides.length} PDFs · {pagesLabel(totalPages)}
          <br />
          pagamento único, sem mensalidade
        </p>

        <h1 className="display hero-title" id="hero-title">
          <span className="line">Ressecado</span> <span className="line hero-title-accent">nunca mais.</span>
        </h1>

        <div className="hero-copy">
          <p className="hero-sub">
            O tratamento certo pro seu tipo de cabelo, feito em casa com produto de mercado: 11 receitas, 4 cronogramas e 2 bônus.
          </p>
          <div className="hero-price" role="group" aria-label={`${offer.priceFrom ? `De R$ ${offer.priceFrom} por ` : ''}R$ ${offer.price}, pagamento único`}>
            {offer.priceFrom && (
              <span className="hero-price-from" aria-hidden>
                De <s>R$&nbsp;{offer.priceFrom}</s>
                {off > 0 && <em>−{off}%</em>}
              </span>
            )}
            <span className="hero-price-now" aria-hidden>
              <small>{offer.priceFrom ? 'por R$' : 'R$'}</small>
              <b>{offer.price}</b>
            </span>
            <span className="hero-price-note" aria-hidden>
              7 dias pra desistir
            </span>
          </div>
          <div className="hero-actions">
            <Pill href="#oferta" size="lg" cta="hero">
              Quero o guia
            </Pill>
            <Pill variant="dark" size="lg" icon="eye" onClick={(e) => onPreview(e.currentTarget)} cta="hero-preview">
              Ver por dentro
            </Pill>
          </div>
        </div>

        <div className="hero-shot" ref={shot}>
          <div className="hero-shot-img">
            <Img photo={SHOT} eager sizes="(max-width: 960px) 92vw, 62vw" />
          </div>
          <button type="button" className="hero-pdf-hit" onClick={(e) => onPreview(e.currentTarget)}>
            <Glass tone="dark" blur={8} radius={18} className="hero-pdf">
              <span className="hero-pdf-page">
                <Img photo={pages.sumario} page sizes="200px" alt="" />
              </span>
              <strong>
                {guides.length} guias · {pagesLabel(totalPages)}
              </strong>
              <span>Folhear as páginas</span>
            </Glass>
          </button>
        </div>
      </div>
    </section>
  )
}
