import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Glass } from '../components/glass'
import { Img } from '../components/ui'
import { brand, offer, photos, type Photo } from '../content'
import { setTheme, useTheme } from '../lib/theme'

type Card = { photo: Photo; label: string; href: string }
type Menu = { id: string; label: string; links: [string, string][]; cards: Card[] }

const capa = (src: string, alt: string): Photo => ({ src, alt, w: 1055, h: 1491, pos: '50% 66%' })

// The bar's layout follows warrenmiller.com: two chapters that open a panel, two plain links,
// the name in the middle, one icon and one outlined button on the right.
const MENUS: Menu[] = [
  {
    id: 'guia',
    label: 'O guia',
    links: [
      ['#seu-cabelo', 'Seu tipo de cabelo'],
      ['#conteudo', 'O que tem dentro'],
      ['#quimica', 'Nevou e reflexo'],
      ['#guias', 'Os 3 PDFs'],
    ],
    cards: [
      { photo: capa('capa-guia', 'Capa do guia Ressecado Nunca Mais'), label: 'Ressecado Nunca Mais', href: '#guias' },
      { photo: capa('capa-tipos', 'Capa do bônus Descobrindo Meu Tipo de Cabelo'), label: 'Bônus: seu tipo', href: '#guias' },
    ],
  },
  {
    id: 'resultados',
    label: 'Resultados',
    links: [
      ['#antes-e-depois', 'Antes e depois'],
      ['#jefinho', 'Quem é o Jefinho'],
    ],
    cards: [
      { photo: { ...photos.platinado, pos: '50% 22%' }, label: 'Nevou', href: '#antes-e-depois' },
      { photo: { ...photos.cachos, pos: '55% 30%' }, label: 'Cachos', href: '#antes-e-depois' },
    ],
  },
]
const PLAIN = [
  ['#receitas', 'Receitas'],
  ['#duvidas', 'Dúvidas'],
] as const

const Chevron = () => (
  <svg className="bar-chev" viewBox="0 0 10 6" width="10" height="6" aria-hidden>
    <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/**
 * One sheet of liquid glass held 10 px off every edge of the screen. Chapters on the left (two
 * open a panel: the sheet grows down to show big links and two picture cards), the name in the
 * middle, the theme and the purchase on the right. It never hides or changes while scrolling.
 * Under 1024 px it takes two rows: the name on top, the chapters in a line below.
 */
export function Header() {
  const ref = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [panelH, setPanelH] = useState(0)
  const timer = useRef(0)
  const theme = useTheme()
  const menu = MENUS.find((m) => m.id === open)

  const show = (id: string | null) => {
    clearTimeout(timer.current)
    setOpen(id)
  }
  // A short grace period, so the pointer can travel from the chapter down into its panel.
  const hide = () => {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(null), 140)
  }

  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    const away = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(null)
    addEventListener('keydown', key)
    addEventListener('pointerdown', away)
    addEventListener('scroll', () => setOpen(null), { once: true, passive: true })
    return () => {
      removeEventListener('keydown', key)
      removeEventListener('pointerdown', away)
    }
  }, [open])

  // The sheet's open height is the panel's own height, measured whenever it changes.
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const p = panel.current
    if (!p) return
    const ro = new ResizeObserver(() => setPanelH(p.offsetHeight))
    ro.observe(p)
    return () => ro.disconnect()
  }, [])

  const flip = (from: Element) => {
    const r = from.getBoundingClientRect()
    setTheme(theme === 'dark' ? 'light' : 'dark', { x: r.left + r.width / 2, y: r.top + r.height / 2 })
  }

  return (
    <header className="header" ref={ref} data-open={open !== null} style={{ '--panel-h': `${panelH}px` } as React.CSSProperties}>
      <Glass radius={12} lens={1.2} dispersion={0} highlight={0} blur={8} shadow="var(--bar-shadow-now)" className="bar">
        <div className="bar-row">
          <nav className="bar-nav" aria-label="Seções" onPointerLeave={hide}>
            {MENUS.map((m) => (
              <div key={m.id} className="bar-item" onPointerEnter={(e) => e.pointerType === 'mouse' && show(m.id)}>
                <button
                  type="button"
                  className="bar-link"
                  aria-expanded={open === m.id}
                  aria-controls="bar-panel"
                  data-on={open === m.id || undefined}
                  onClick={() => show(open === m.id ? null : m.id)}
                >
                  {m.label}
                  <Chevron />
                </button>
              </div>
            ))}
            {PLAIN.map(([href, label]) => (
              <a key={href} className="bar-link" href={href} onPointerEnter={(e) => e.pointerType === 'mouse' && hide()}>
                {label}
              </a>
            ))}
          </nav>

          <a className="brand" href="#inicio">
            <span className="brand-name">
              Jefinho<b>DoCorte</b>
            </span>
            <span className="brand-sub">guia {offer.product}</span>
          </a>

          <div className="bar-end">
            <button
              type="button"
              className="bar-icon"
              aria-label={theme === 'dark' ? 'Mudar para o modo claro' : 'Mudar para o modo escuro'}
              aria-pressed={theme === 'dark'}
              onClick={(e) => flip(e.currentTarget)}
            >
              <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden>
                {theme === 'dark' ? (
                  <path d="M13.5 9.6A5.8 5.8 0 0 1 6.4 2.5a5.8 5.8 0 1 0 7.1 7.1Z" fill="currentColor" />
                ) : (
                  <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                    <circle cx="8" cy="8" r="2.9" fill="currentColor" stroke="none" />
                    <path d="M8 1.2v1.6M8 13.2v1.6M1.2 8h1.6M13.2 8h1.6M3.2 3.2l1.1 1.1M11.7 11.7l1.1 1.1M3.2 12.8l1.1-1.1M11.7 4.3l1.1-1.1" />
                  </g>
                )}
              </svg>
            </button>
            <a className="bar-cta" href="#oferta" data-cta="header">
              Quero o guia <span>R$&nbsp;{offer.price}</span>
            </a>
          </div>
        </div>

        <div
          id="bar-panel"
          className="bar-panel"
          ref={panel}
          onPointerEnter={() => show(open)}
          onPointerLeave={hide}
          inert={!menu}
          aria-hidden={!menu}
        >
          {MENUS.map((m) => (
            <Panel key={m.id} shown={m.id === open} onPick={() => setOpen(null)} menu={m} />
          ))}
        </div>
      </Glass>
    </header>
  )
}

function Panel({ menu, shown, onPick }: { menu: Menu; shown: boolean; onPick: () => void }): ReactNode {
  return (
    <div className="bar-sub" data-shown={shown}>
      <ul className="bar-sub-links">
        {menu.links.map(([href, label]) => (
          <li key={href}>
            <a href={href} onClick={onPick} tabIndex={shown ? 0 : -1}>
              {label}
            </a>
          </li>
        ))}
      </ul>
      <ul className="bar-sub-cards">
        {menu.cards.map((c) => (
          <li key={c.label}>
            <a href={c.href} onClick={onPick} tabIndex={shown ? 0 : -1}>
              <span className="bar-sub-pic">
                <Img photo={c.photo} sizes="220px" alt="" />
              </span>
              <span className="bar-sub-label">{c.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
