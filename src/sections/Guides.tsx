import { useRef } from 'react'
import { Glass } from '../components/glass'
import { Icon, Img } from '../components/ui'
import { guides, pagesLabel } from '../content'
import { gsap, MQ, useMotion, useTilt } from '../lib/motion'

// Each guide gets a still life of its own (generated, no people), in one series: dark stone, warm side light.
// The title is set over the empty top third by the page, not baked into the picture.
const covers = [
  { img: { src: 'capa-guia', alt: '', w: 1055, h: 1491, pos: '50% 100%' }, lines: ['Ressecado', 'Nunca Mais'], tag: 'Receitas · Cronograma · Produtos' },
  { img: { src: 'finalizacao-kit', alt: '', w: 1086, h: 1448 }, lines: ['Finalizando', 'Meu Cabelo'], tag: 'Topo · Laterais · Nuca' },
  { img: { src: 'capa-tipos', alt: '', w: 1055, h: 1491, pos: '50% 100%' }, lines: ['Descobrindo', 'Meu Tipo'], tag: 'Liso · Ondulado · Cacheado · Crespo' },
]
// Real page captures exist for these two: the card opens the page viewer.
const hasPages = [true, false, true]

export function Guides({ onPreview }: { onPreview: (from?: Element | null) => void }) {
  const root = useRef<HTMLElement>(null)

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, () => {
      gsap.fromTo(q('.guide'), { y: 110, rotation: (k: number) => [-4, 0, 4][k] ?? 0, autoAlpha: 0 }, {
        y: 0,
        rotation: 0,
        autoAlpha: 1,
        stagger: 0.12,
        duration: 1.3,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: q('.guides')[0],
          start: 'top 85%',
          once: true,
        },
      })
    })
  })

  return (
    <section className="section guides-sec" id="guias" ref={root} aria-labelledby="guides-title">
      <div className="wrap">
        <header className="sec-head">
          <h2 className="h2" id="guides-title">
            Três PDFs. Lê no celular, consulta sempre.
          </h2>
          <p className="sec-sub">O guia principal e dois bônus, organizados por capítulo. Não precisa instalar nada.</p>
        </header>
        <ul className="guides">
          {guides.map((g, k) => (
            <Guide key={g.title} g={g} cover={covers[k]} onPreview={hasPages[k] ? onPreview : undefined} />
          ))}
        </ul>
      </div>
    </section>
  )
}

function Guide({ g, cover, onPreview }: { g: (typeof guides)[number]; cover: (typeof covers)[number]; onPreview?: (from?: Element | null) => void }) {
  const ref = useRef<HTMLLIElement>(null)
  useTilt(ref, 3.5)
  const body = (
    <>
      <div className="guide-cover guide-cover-type">
        <div className="type-cover" aria-hidden>
          <Img photo={cover.img} sizes="(max-width: 960px) 92vw, 440px" alt="" />
          {cover.lines.map((l) => (
            <span key={l}>{l}</span>
          ))}
          <i>{cover.tag}</i>
        </div>
      </div>
      <Glass tone="dark" material="regular" radius={20} className="guide-info">
        <h3>{g.title}</h3>
        <span className="guide-kind">
          {g.kind} · {pagesLabel(g.pages)}
        </span>
        <p>{g.note}</p>
        {onPreview && (
          <span className="guide-more">
            Ver páginas <Icon n="arrow" />
          </span>
        )}
      </Glass>
    </>
  )
  return (
    <li className="guide" ref={ref}>
      {onPreview ? (
        <button type="button" className="guide-hit" onClick={(e) => onPreview(e.currentTarget)} data-cursor-label="Ver páginas" data-cta="guia-preview">
          {body}
        </button>
      ) : (
        <div className="guide-hit">{body}</div>
      )}
    </li>
  )
}
