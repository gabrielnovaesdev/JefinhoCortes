import { useRef, type CSSProperties } from 'react'
import { Pill } from '../components/ui'
import { WordmarkFooter, type FooterColumn } from '../components/ui/wordmark-footer'
import { brand, offer } from '../content'
import { gsap, MQ, useMotion } from '../lib/motion'

const instagram = `https://www.instagram.com/${brand.handle.slice(1)}/`

const columns: FooterColumn[] = [
  {
    title: 'O guia',
    links: [
      { href: '#seu-cabelo', label: 'Seu cabelo' },
      { href: '#conteudo', label: 'O que tem dentro' },
      { href: '#quimica', label: 'Nevou e reflexo' },
      { href: '#receitas', label: 'Receitas' },
    ],
  },
  {
    title: 'Compra',
    links: [
      { href: '#oferta', label: 'Preço e garantia' },
      { href: '#antes-e-depois', label: 'Antes e depois' },
      { href: '#duvidas', label: 'Dúvidas' },
    ],
  },
  {
    title: 'Jefinho',
    links: [
      { href: instagram, label: 'Instagram' },
      { href: '/privacidade/', label: 'Privacidade' },
      { href: '/privacidade/#cookies', label: 'Escolha de cookies' },
    ],
  },
]

// The footer's colours are the site's own, in both themes: text, muted text, and the amber
// that the big name fades from.
const tokens = {
  '--ui-background': 'var(--bg)',
  '--ui-foreground': 'var(--text)',
  '--ui-muted': 'var(--mute)',
  '--ui-primary': 'var(--nut)',
  '--color-primary': 'var(--nut)',
  '--font-display': 'var(--display)',
} as CSSProperties

/**
 * The last call and its button, then the footer: a line about the guide, three short columns
 * (folded on phones), one line of small print, and the name set large, fading into the floor.
 */
export function Footer() {
  const root = useRef<HTMLDivElement>(null)

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, () => {
      // The big name rises out of the floor once as it comes into view.
      const word = q('footer > p[aria-hidden]')[0]
      gsap.from(word, { yPercent: 35, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: word, start: 'top 95%', once: true } })
    })
  })

  return (
    <div className="closing" ref={root}>
      <section className="wrap close-head" aria-labelledby="close-title">
        <div>
          <h2 id="close-title">Ressecado nunca mais. Começa hoje.</h2>
          <p>O tratamento do Jefinho pro seu tipo de cabelo, por R$&nbsp;{offer.price} uma vez só.</p>
        </div>
        <Pill href="#oferta" size="lg" cta="final">
          Quero meu guia
        </Pill>
      </section>

      <WordmarkFooter
        className="wordmark-footer"
        style={tokens}
        name={brand.name}
        legalName={`${brand.name} · Pagamento processado pela Kiwify`}
        year={new Date().getFullYear()}
        description="O cuidado de barbeiro pro seu cabelo, feito em casa com produto de mercado."
        status="Pagamento único, acesso na hora"
        navLabel="Rodapé"
        columns={columns}
        credit={{ label: 'Feito por @gb__novaes', href: 'https://www.instagram.com/gb__novaes/' }}
      />
    </div>
  )
}
