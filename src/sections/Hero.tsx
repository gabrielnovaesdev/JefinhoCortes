import { useEffect, useRef, useState } from 'react'
import { Img, Pill } from '../components/ui'
import type { SplitText } from '../lib/motion'
import { guides, offer, pagesLabel, type Photo } from '../content'
import { afterIntro, gsap, linesUp, MQ, useMotion } from '../lib/motion'

const totalPages = guides.reduce((n, g) => n + g.pages, 0)
const num = (v: string) => Number(v.replace(/\./g, '').replace(',', '.'))
// Discount shown next to the struck price, only when there is a real "de" price.
const off = offer.priceFrom ? Math.round((1 - num(offer.price) / num(offer.priceFrom)) * 100) : 0

/** The four hair types, each a client cut out on its own layer, in front of one shared barbershop. */
const cut = (src: string, alt: string, pos: string): Photo => ({ src, alt, w: 1024, h: 1536, pos })
const TYPES = [
  { label: 'Liso', person: cut('hero-liso', 'Cabelo preto e liso visto de cima, com o redemoinho à mostra', '50% 20%') },
  { label: 'Ondulado', person: cut('hero-ondulado', 'Cliente de perfil, com cabelo curto ondulado e barba', '50% 22%') },
  { label: 'Cacheado', person: cut('hero-cacheado', 'Cachos definidos e brilhantes, com degradê na lateral', '50% 18%') },
  { label: 'Crespo', person: cut('hero-crespo', 'Cliente de frente, com cabelo crespo curto e barba', '50% 24%') },
]
const SCENE: Photo = { src: 'hero-fundo', alt: '', w: 1672, h: 941, pos: '50% 50%' }

/**
 * The first screen, set like this year's award pages (Son Daven, Premotio): the product's name
 * across the whole width, one word to each side, two small lines of facts in the top corners,
 * and under it the offer on the left and the four hair types on the right. Each type is its own
 * card over one barbershop that runs across all four: the one pointed at comes forward, the others
 * soften behind it, and inside it the client drifts a little more than the room behind.
 */
export function Hero({ onPreview }: { onPreview: (from?: Element | null) => void }) {
  const root = useRef<HTMLElement>(null)
  const shot = useRef<HTMLDivElement>(null)
  // The card tapped (phones) or clicked: it stays forward until another one or the page is tapped.
  const [picked, setPicked] = useState<number | null>(null)
  useEffect(() => {
    if (picked === null) return
    const away = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.('.hero-type')) setPicked(null)
    }
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setPicked(null)
    addEventListener('pointerdown', away)
    addEventListener('keydown', key)
    return () => {
      removeEventListener('pointerdown', away)
      removeEventListener('keydown', key)
    }
  }, [picked])

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, (ctx) => {
      gsap.set(q('.hero-meta, .hero-copy > *'), { autoAlpha: 0 })
      gsap.set(shot.current, { clipPath: 'inset(100% 0% 0% 0% round 20px)' })
      let split: SplitText | null = null
      const enter = () =>
        ctx.add(() => {
          split = linesUp(q('.hero-title')[0], { scroll: false, delay: 0.15, stagger: 0.12 })
          gsap.fromTo(q('.hero-meta'), { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, delay: 0.1, stagger: 0.08 })
          gsap.to(shot.current, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.4, delay: 0.35, ease: 'expo.inOut' })
          gsap.fromTo(q('.hero-type'), { yPercent: 12 }, { yPercent: 0, duration: 1.6, delay: 0.4, stagger: 0.07, ease: 'expo.out' })
          gsap.fromTo(q('.hero-copy > *'), { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, delay: 0.55, stagger: 0.08 })
        })
      const cancel = afterIntro(enter)
      return () => {
        cancel()
        split?.revert()
      }
    })
    // Inside the card pointed at, the client drifts more than the room behind: a small parallax.
    mm.add(MQ.fine, () => {
      const layers = q('.hero-type').map((t) => {
        const at = (sel: string, prop: 'x' | 'y') => gsap.quickTo(t.querySelector(sel), prop, { duration: 1.1, ease: 'expo.out' })
        return { t, px: at('.hero-type-person', 'x'), py: at('.hero-type-person', 'y'), bx: at('.hero-type-bg', 'x'), by: at('.hero-type-bg', 'y') }
      })
      const move = (e: PointerEvent) => {
        for (const l of layers) {
          const r = l.t.getBoundingClientRect()
          const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
          const nx = inside ? (e.clientX - r.left) / r.width - 0.5 : 0
          const ny = inside ? (e.clientY - r.top) / r.height - 0.5 : 0
          l.px(nx * -18)
          l.py(ny * -12)
          l.bx(nx * -6)
          l.by(ny * -4)
        }
      }
      const leave = () => {
        for (const l of layers) (l.px(0), l.py(0), l.bx(0), l.by(0))
      }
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
          <ul className="hero-types" data-picked={picked !== null || undefined}>
            {TYPES.map((t, i) => (
              <li key={t.label} className="hero-type" data-on={picked === i || undefined} style={{ '--i': i, '--m': i % 2, '--r': Math.floor(i / 2) } as React.CSSProperties}>
                <button type="button" className="hero-type-card" aria-label={`Destacar o cabelo ${t.label.toLowerCase()}`} aria-pressed={picked === i} onClick={() => !matchMedia('(hover: hover) and (pointer: fine)').matches && setPicked((p) => (p === i ? null : i))}>
                  <span className="hero-type-media">
                    <span className="hero-type-bg">
                      <Img photo={SCENE} eager sizes="(max-width: 960px) 184vw, 66vw" alt="" />
                    </span>
                    <span className="hero-type-person">
                      <Img photo={t.person} eager sizes="(max-width: 960px) 46vw, 17vw" />
                    </span>
                  </span>
                  <span className="hero-type-tag">{t.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
