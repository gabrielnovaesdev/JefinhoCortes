import { useEffect, useRef, useState } from 'react'
import { Glass } from '../components/glass'
import { Img, Pill } from '../components/ui'
import type { SplitText } from '../lib/motion'
import { guides, offer, pages, pagesLabel } from '../content'
import { afterIntro, gsap, linesUp, MQ, useMotion } from '../lib/motion'

const totalPages = guides.reduce((n, g) => n + g.pages, 0)

// The hero stage is a cinematic loop ("nevou": snow falls on dark hair and turns it platinum, then the care
// seals it), made with HyperFrames/Remotion from the site's renders and real client photos. Glass sits on top.
const film = {
  desktop: {
    mp4: '/media/hero-desktop.mp4?v=2',
    webm: '/media/hero-desktop.webm?v=2',
    poster: '/media/hero-poster-desktop.jpg?v=2',
  },
  mobile: {
    mp4: '/media/hero-mobile.mp4?v=2',
    webm: '/media/hero-mobile.webm?v=2',
    poster: '/media/hero-poster-mobile.jpg?v=2',
  },
}

/** Plays only while on screen, never for reduced motion; the phone gets its own portrait cut. */
function HeroFilm() {
  const ref = useRef<HTMLVideoElement>(null)
  const [cut, setCut] = useState<typeof film.desktop | null>(null)
  useEffect(() => {
    const mq = matchMedia('(max-width: 960px)')
    const pick = () => setCut(mq.matches ? film.mobile : film.desktop)
    pick()
    mq.addEventListener('change', pick)
    return () => mq.removeEventListener('change', pick)
  }, [])
  useEffect(() => {
    const v = ref.current
    if (!v || !cut) return
    v.load()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return v.pause()
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.15 })
    io.observe(v)
    return () => io.disconnect()
  }, [cut])
  if (!cut) return null
  return (
    <video ref={ref} className="hero-film" poster={cut.poster} muted autoPlay loop playsInline preload="auto" aria-hidden>
      <source src={cut.webm} type="video/webm" />
      <source src={cut.mp4} type="video/mp4" />
    </video>
  )
}

export function Hero({ onPreview }: { onPreview: (from?: Element | null) => void }) {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, (ctx) => {
      // Hidden until the intro curtain starts to lift, then everything comes in under it.
      gsap.set(q('.hero-sub, .hero-actions, .hero-proof'), { autoAlpha: 0 })
      gsap.set(stage.current, { autoAlpha: 0 })
      let split: SplitText | null = null
      const enter = () =>
        ctx.add(() => {
          split = linesUp(q('.display')[0], {
            scroll: false,
            delay: 0.25,
            stagger: 0.1,
          })
          gsap.fromTo(q('.hero-sub, .hero-actions, .hero-proof'), { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, delay: 0.6, stagger: 0.09 })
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
          gsap.from(q('.hero-chip, .hero-pdf'), {
            y: 30,
            autoAlpha: 0,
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
        <h1 className="display" id="hero-title">
          <span className="line">O nevou é na cadeira.</span> <span className="line">O cuidado é em casa.</span>
        </h1>
        <p className="hero-sub">
          O guia do Jefinho pra tratar o cabelo depois do nevou e do reflexo, com produto de mercado e a ordem certa. 11 receitas, 4 cronogramas e 2 bônus.
        </p>
        <div className="hero-actions">
          <Pill href="#oferta" size="lg" cta="hero">
            Quero o guia <span className="pill-price">· R$&nbsp;{offer.price}</span>
          </Pill>
          <Pill variant="dark" size="lg" icon="eye" onClick={(e) => onPreview(e.currentTarget)} cta="hero-preview">
            Ver por dentro
          </Pill>
        </div>
        <p className="hero-proof">
          {offer.priceFrom && <s>R$ {offer.priceFrom}</s>} <b>R$ {offer.price}</b> · pagamento único · 7 dias pra desistir
        </p>
      </div>

      <div className="hero-stage" ref={stage}>
        <div className="hero-media">
          <div className="hero-layer hero-backdrop" data-depth="10">
            <HeroFilm />
          </div>
        </div>
        <div className="hero-float hero-float-a" data-depth="80">
          <Glass tone="dark" material="regular" radius={18} className="hero-chip">
            <strong>Nevou feito na cadeira do Jefinho</strong>
            <span>O que fazer depois, em casa, está no guia.</span>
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
