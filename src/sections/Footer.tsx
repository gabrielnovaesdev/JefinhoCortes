import { useRef } from 'react'
import { Img, Pill } from '../components/ui'
import { brand, offer } from '../content'
import { gsap, MQ, SplitText, useMotion } from '../lib/motion'

// Platinum strands in a wave (generated render, no people).
const strands = { src: 'fios-onda', alt: '', w: 1916, h: 821 }

export function Footer() {
  const root = useRef<HTMLElement>(null)

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, () => {
      gsap.from(q('.closer')[0], {
        scale: 0.92,
        borderRadius: 64,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: q('.closer')[0], start: 'top 90%', once: true },
      })
      // The strands drift across the closing card as it scrolls through.
      gsap.fromTo(
        q('.closer-strand img'),
        { xPercent: -4, scale: 1.12 },
        { xPercent: 4, scale: 1.04, ease: 'none', scrollTrigger: { trigger: q('.closer')[0], start: 'top bottom', end: 'bottom top', scrub: true } },
      )
      const mark = SplitText.create(q('.wordmark')[0], { type: 'chars', charsClass: 'ch' })
      gsap.from(mark.chars, {
        yPercent: 100,
        stagger: 0.035,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: q('.wordmark')[0], start: 'top 98%', once: true },
      })
      return () => {
        mark.revert()
      }
    })
  })

  return (
    <footer className="footer" ref={root}>
      <div className="wrap">
        <div className="closer">
          <div className="closer-strand" aria-hidden>
            <Img photo={strands} sizes="(max-width: 960px) 100vw, 1400px" alt="" />
          </div>{' '}
          <h2>Ressecado nunca mais. Começa hoje.</h2>
          <p>Três PDFs com o tratamento do Jefinho pro seu tipo de cabelo, R$&nbsp;{offer.price}.</p>
          <Pill href="#oferta" size="lg" cta="final">
            Quero o guia
          </Pill>
        </div>

        <div className="foot-row">
          <p>Guia digital do {brand.name}. Cuidado de cabelo masculino em casa, sem gastar muito.</p>
          <nav aria-label="Rodapé">
            <a href="#seu-cabelo">Seu cabelo</a>
            <a href="#conteudo">Conteúdo</a>
            <a href="#quimica">Química</a>
            <a href="#antes-e-depois">Antes e depois</a>
            <a href="#duvidas">Dúvidas</a>
          </nav>
          <p className="foot-copy">
            © {new Date().getFullYear()} {brand.name}
          </p>
        </div>
      </div>
      <p className="wordmark" aria-hidden>
        Jefinho<b>DoCorte</b>
      </p>
    </footer>
  )
}
