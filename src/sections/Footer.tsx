import { useRef } from 'react'
import { Glass } from '../components/glass'
import { Pill } from '../components/ui'
import { brand, offer } from '../content'
import { gsap, MQ, useMotion } from '../lib/motion'

const columns = [
  {
    title: 'O guia',
    links: [
      ['#seu-cabelo', 'Seu cabelo'],
      ['#conteudo', 'O que tem dentro'],
      ['#quimica', 'Nevou e reflexo'],
      ['#receitas', 'Receitas'],
    ],
  },
  {
    title: 'Compra',
    links: [
      ['#oferta', 'Preço e garantia'],
      ['#antes-e-depois', 'Antes e depois'],
      ['#duvidas', 'Dúvidas'],
    ],
  },
  {
    title: 'Jefinho',
    links: [
      ['#jefinho', 'Quem é o Jefinho'],
      [`https://www.instagram.com/${brand.handle.slice(1)}/`, 'Instagram'],
    ],
  },
] as const

/**
 * A quiet close, after the minimal footers of this year's award pages (Edgedrop, Lando Norris):
 * the last call and its button, a hairline, one line about the guide beside three short columns,
 * then the name set as large as the page is wide, and one line of small print.
 */
export function Footer() {
  const root = useRef<HTMLElement>(null)

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, () => {
      // The big name rises out of the floor once, letter by letter, as it comes into view.
      gsap.from(q('.foot-word > span > span'), {
        yPercent: 105,
        duration: 1.2,
        stagger: 0.035,
        ease: 'expo.out',
        scrollTrigger: { trigger: q('.foot-word')[0], start: 'top 92%', once: true },
      })
    })
  })

  return (
    <footer className="footer closing" ref={root}>
      <div className="wrap">
        <div className="close-head">
          <div>
            <h2>Ressecado nunca mais. Começa hoje.</h2>
            <p>Três PDFs com o tratamento do Jefinho pro seu tipo de cabelo, R$&nbsp;{offer.price} uma vez só.</p>
          </div>
          <Pill href="#oferta" size="lg" cta="final">
            Quero o guia
          </Pill>
        </div>

        <div className="foot-main">
          <div className="foot-brand">
            <p>Guia digital de cuidado pro cabelo masculino, feito em casa com produto de mercado.</p>
            <a href={`https://www.instagram.com/${brand.handle.slice(1)}/`} target="_blank" rel="noopener noreferrer">
              {brand.handle}
            </a>
          </div>
          <nav className="foot-cols" aria-label="Rodapé">
            {columns.map((c) => (
              <div key={c.title}>
                <h3>{c.title}</h3>
                <ul>
                  {c.links.map(([href, label]) => (
                    <li key={href}>
                      <a href={href} {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <a className="foot-word" href="#inicio" aria-label={`${brand.name}, voltar ao início`}>
          <span aria-hidden>
            {[...'Jefinho'].map((c, i) => (
              <span key={`a${i}`}>{c}</span>
            ))}
            {[...'DoCorte'].map((c, i) => (
              <span key={`b${i}`} className="foot-word-accent">
                {c}
              </span>
            ))}
          </span>
        </a>

        <div className="foot-legal">
          <p>
            © {new Date().getFullYear()} {brand.name} · Pagamento processado pela Kiwify
          </p>
          <Glass asChild radius={999} blur={2} shadow="inset 0 0 0 1px rgb(var(--ink) / 0.12)">
            <a href="#inicio" className="foot-top">
              Voltar ao topo
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
                <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </Glass>
        </div>
      </div>
    </footer>
  )
}
