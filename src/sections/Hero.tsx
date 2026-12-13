import { useRef } from 'react'
import { Glass } from '../components/glass'
import { Img, Pill } from '../components/ui'
import type { SplitText } from '../lib/motion'
import { guides, hairTypes, offer, pages, pagesLabel } from '../content'
import { afterIntro, gsap, linesUp, MQ, useMotion } from '../lib/motion'

const totalPages = guides.reduce((n, g) => n + g.pages, 0)
const num = (v: string) => Number(v.replace(/\./g, '').replace(',', '.'))
// Discount shown next to the struck price, only when there is a real "de" price.
const off = offer.priceFrom ? Math.round((1 - num(offer.price) / num(offer.priceFrom)) * 100) : 0

// Placeholder stage until the hero creative arrives: one real client per hair type, side by side.
// The nevou film now opens the chemistry section (components/NevouFilm.tsx).
function TypesStrip() {
  return (
    <ul className="hero-types">
      {hairTypes.map((t) => (
        <li key={t.id}>
          <Img photo={t.visual} sizes="(max-width: 960px) 46vw, 25vw" alt={t.visual.alt} />
          <span className="hero-type-tag">{t.label}</span>
        </li>
      ))}
    </ul>
  )
}

export function Hero({ onPreview }: { onPreview: (from?: Element | null) => void }) {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, (ctx) => {
      // Hidden until the intro curtain starts to lift, then everything comes in under it.
      gsap.set(q('.hero-eyebrow, .hero-sub, .hero-price, .hero-actions'), { autoAlpha: 0 })
      gsap.set(stage.current, { autoAlpha: 0 })
      let split: SplitText | null = null
      const enter = () =>
        ctx.add(() => {
          split = linesUp(q('.display')[0], {
            scroll: false,
            delay: 0.25,
            stagger: 0.1,
          })
          gsap.fromTo(q('.hero-eyebrow'), { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, delay: 0.15 })
          gsap.fromTo(q('.hero-sub, .hero-price, .hero-actions'), { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, delay: 0.6, stagger: 0.09 })
          gsap.fromTo(
            stage.current,
            { y: 80, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 1.4,
              delay: 0.45,
              ease: 'expo.out',
            },
          )
          gsap.fromTo(q('.hero-chip, .hero-pdf'), { y: 30, autoAlpha: 0 }, {
            y: 0,
            autoAlpha: 1,
            stagger: 0.12,
            duration: 1.1,
            delay: 1.2,
          })
        })
      const cancel = afterIntro(enter)
      gsap.fromTo(
        stage.current,
        { '--inset': '4.5%', '--r': '32px' },
        {
          '--inset': '0%',
          '--r': '14px',
          ease: 'none',
          scrollTrigger: {
            trigger: stage.current,
            start: 'top 80%',
            end: 'top 10%',
            scrub: true,
          },
        },
      )
      // The film drifts a little against the scroll, so the glass on top reads as nearer.
      const st = {
        trigger: stage.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      }
      gsap.fromTo(q('.hero-backdrop'), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: st })
      return () => {
        cancel()
        split?.revert()
      }
    })
    // Pointer depth: the further forward a layer sits, the more it travels.
    mm.add(MQ.fine, () => {
      const s = stage.current
      if (!s) return
      const layers = (q('[data-depth]') as HTMLElement[]).map((l) => ({
        x: gsap.quickTo(l, 'x', { duration: 1.1, ease: 'expo.out' }),
        y: gsap.quickTo(l, 'y', { duration: 1.1, ease: 'expo.out' }),
        d: Number(l.dataset.depth),
      }))
      const move = (e: PointerEvent) => {
        const r = s.getBoundingClientRect()
        const nx = (e.clientX - r.left) / r.width - 0.5
        const ny = (e.clientY - r.top) / r.height - 0.5
        layers.forEach((l) => {
          l.x(-nx * l.d)
          l.y(-ny * l.d * 0.6)
        })
      }
      const leave = () => layers.forEach((l) => (l.x(0), l.y(0)))
      s.addEventListener('pointermove', move)
      s.addEventListener('pointerleave', leave)
      return () => {
        s.removeEventListener('pointermove', move)
        s.removeEventListener('pointerleave', leave)
      }
    })
  })

  return (
    <section className="hero" id="inicio" ref={root} aria-labelledby="hero-title">
      <div className="wrap hero-top">
        <p className="hero-eyebrow">O guia do Jefinho · liso, ondulado, cacheado e crespo</p>
        <h1 className="display hero-title" id="hero-title">
          <span className="line">Ressecado</span> <span className="line hero-title-accent">nunca mais.</span>
        </h1>
        <p className="hero-sub">
          O tratamento certo pro seu tipo de cabelo, feito em casa com produto de mercado: 11 receitas, 4 cronogramas e 2 bônus.
        </p>
        <div className="hero-price" aria-label={`${offer.priceFrom ? `De R$ ${offer.priceFrom} por ` : ''}R$ ${offer.price}, pagamento único`}>
          {offer.priceFrom && (
            <span className="hero-price-from" aria-hidden>
              De <s>R$&nbsp;{offer.priceFrom}</s>
              {off > 0 && <em>−{off}%</em>}
            </span>
          )}
          <span className="hero-price-now" aria-hidden>
            <small>{offer.priceFrom ? 'por' : 'R$'}</small>
            {offer.priceFrom && <small className="hero-price-cur">R$</small>}
            <b>{offer.price}</b>
          </span>
          <span className="hero-price-note" aria-hidden>
            pagamento único · 7 dias pra desistir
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

      <div className="hero-stage" ref={stage}>
        <div className="hero-media">
          <div className="hero-layer hero-backdrop" data-depth="10">
            <TypesStrip />
          </div>
        </div>
        <div className="hero-float hero-float-a" data-depth="80">
          <Glass tone="dark" material="regular" radius={18} className="hero-chip">
            <strong>Clientes reais do Jefinho</strong>
            <span>Cada tipo de fio tem as suas receitas no guia.</span>
          </Glass>
        </div>
        <div className="hero-float hero-float-b" data-depth="96">
          <button type="button" className="hero-pdf-hit" onClick={(e) => onPreview(e.currentTarget)} aria-label="Ver páginas do guia">
            <Glass tone="dark" material="regular" radius={20} className="hero-pdf">
              <span className="hero-pdf-page">
                <Img photo={pages.sumario} page sizes="220px" alt="" />
              </span>
              <strong>
                {guides.length} guias · {pagesLabel(totalPages)}
              </strong>
              <span>PDF pra ler no celular</span>
            </Glass>
          </button>
        </div>
      </div>
    </section>
  )
}
