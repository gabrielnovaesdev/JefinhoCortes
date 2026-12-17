import { useRef } from 'react'
import { Icon, Img } from '../components/ui'
import { guides } from '../content'
import { gsap, MQ, useMotion, useTilt } from '../lib/motion'

// Each guide gets a photo of its own, in one series: warm lamp light, dark room.
// The title is set over the top of the picture by the page (with a shade behind it), not baked in.
const covers = [
  { img: { src: 'capa-ressecado', alt: '', w: 1086, h: 1448, pos: '50% 30%' }, lines: ['Ressecado', 'Nunca Mais'], tag: 'Receitas · Cronograma · Produtos' },
  { img: { src: 'capa-finalizando', alt: '', w: 1086, h: 1448, pos: '50% 30%' }, lines: ['Finalizando', 'Meu Cabelo'], tag: 'Fitagem · Dedoliss · Amassar' },
  { img: { src: 'capa-descobrindo', alt: '', w: 1086, h: 1448, pos: '50% 30%' }, lines: ['Descobrindo', 'Meu Tipo'], tag: 'Liso · Ondulado · Cacheado · Crespo' },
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
            Aprenda. Aplique. Tenha sempre à mão.
          </h2>
          <p className="sec-sub">Um guia direto ao ponto e dois bônus exclusivos. Abre no celular, sem instalar nada.</p>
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
      {/* Frosted with a plain CSS blur, not Glass: the SVG refraction on its edge was barely visible
          over the photo and three of them dropped scrolling here to about half the frame rate. */}
      <div className="guide-info">
        <h3>{g.title}</h3>
        <span className="guide-kind">{g.kind}</span>
        <p>{g.note}</p>
        {onPreview && (
          <span className="guide-more">
            Ver por dentro <Icon n="arrow" />
          </span>
        )}
      </div>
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
