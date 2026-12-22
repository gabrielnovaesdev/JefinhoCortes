import { useEffect, useRef, useState } from 'react'
import { Glass } from '../components/glass'
import { Pill } from '../components/ui'
import { brand, offer } from '../content'
import { setTheme, useTheme } from '../lib/theme'

const links = [
  ['seu-cabelo', 'Seu cabelo'],
  ['conteudo', 'Conteúdo'],
  ['quimica', 'Nevou'],
  ['receitas', 'Receitas'],
  ['duvidas', 'Dúvidas'],
] as const

// Clear glass with a light blur: what scrolls under it stays visible, only softened, never whitened.
const GLASS = { material: 'clear', refraction: 16, blur: 6, fallbackBlur: 8, lens: undefined, dispersion: 0, highlight: 0.35, pure: true } as const

/**
 * One wide pill of nearly clear liquid glass, lightly blurred: the name on the left, the chapters in the middle with a
 * drop of clear glass under the one pointed at (or being read), the theme and the purchase on the right.
 */
export function Header() {
  const ref = useRef<HTMLElement>(null)
  const nav = useRef<HTMLElement>(null)
  const [active, setActive] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [lens, setLens] = useState<{ x: number; w: number } | null>(null)
  const theme = useTheme()

  const [menu, setMenu] = useState(false)

  // Which chapter the visitor is reading: the one crossing the middle of the screen. The sections
  // under the hero mount a little after the header, so each is observed as soon as it appears.
  useEffect(() => {
    const seen = new Map<string, boolean>()
    const watched = new Set<string>()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting))
        setActive(links.find(([id]) => seen.get(id))?.[0] ?? null)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    const attach = () => {
      for (const [id] of links) {
        const s = document.getElementById(id)
        if (s && !watched.has(id)) {
          watched.add(id)
          io.observe(s)
        }
      }
      if (watched.size === links.length) mo.disconnect()
    }
    const mo = new MutationObserver(attach)
    const main = document.querySelector('main')
    if (main) mo.observe(main, { childList: true })
    attach()
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])

  // The phone menu closes on Esc, on a tap outside the bar, and when the screen grows past phone size.
  useEffect(() => {
    if (!menu) return
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMenu(false)
      ref.current?.querySelector<HTMLElement>('.bar-menu')?.focus()
    }
    const away = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setMenu(false)
    const wide = matchMedia('(min-width: 961px)')
    const grow = () => wide.matches && setMenu(false)
    addEventListener('keydown', key)
    addEventListener('pointerdown', away)
    wide.addEventListener('change', grow)
    return () => {
      removeEventListener('keydown', key)
      removeEventListener('pointerdown', away)
      wide.removeEventListener('change', grow)
    }
  }, [menu])

  const flip = (from: Element) => {
    const r = from.getBoundingClientRect()
    setTheme(theme === 'dark' ? 'light' : 'dark', { x: r.left + r.width / 2, y: r.top + r.height / 2 })
  }
  const themeLabel = theme === 'dark' ? 'Mudar para o modo claro' : 'Mudar para o modo escuro'
  const themeIcon = (
    <svg viewBox="0 0 16 16" width="17" height="17" aria-hidden>
      {theme === 'dark' ? (
        <path d="M13.5 9.6A5.8 5.8 0 0 1 6.4 2.5a5.8 5.8 0 1 0 7.1 7.1Z" fill="currentColor" />
      ) : (
        <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          <circle cx="8" cy="8" r="2.9" fill="currentColor" stroke="none" />
          <path d="M8 1.2v1.6M8 13.2v1.6M1.2 8h1.6M13.2 8h1.6M3.2 3.2l1.1 1.1M11.7 11.7l1.1 1.1M3.2 12.8l1.1-1.1M11.7 4.3l1.1-1.1" />
        </g>
      )}
    </svg>
  )

  const target = hover ?? active
  useEffect(() => {
    const a = target ? nav.current?.querySelector<HTMLElement>(`a[href="#${target}"]`) : null
    setLens(a ? { x: a.offsetLeft, w: a.offsetWidth } : null)
  }, [target])

  return (
    <header className="header" ref={ref}>
      <Glass {...GLASS} radius={999} className="bar" shadow="var(--bar-line)">
        <a className="brand" href="#inicio" aria-label={`${brand.name}, voltar ao início`}>
          Jefinho<b>DoCorte</b>
        </a>
        <nav ref={nav} className="bar-nav" aria-label="Seções" onPointerLeave={() => setHover(null)}>
          <Glass
            className="bar-lens"
            aria-hidden
            data-on={!!lens}
            {...GLASS}
            refraction={10}
            radius={999}
            shadow="none"
            style={lens ? { translate: `${lens.x}px 0`, width: lens.w } : undefined}
          />
          {links.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? 'location' : undefined}
              onPointerEnter={() => setHover(id)}
              onFocus={() => setHover(id)}
              onBlur={() => setHover(null)}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="bar-end">
          <button type="button" className="bar-icon bar-theme" aria-label={themeLabel} onClick={(e) => flip(e.currentTarget)}>
            {themeIcon}
          </button>
          <button
            type="button"
            className="bar-icon bar-menu"
            aria-label={menu ? 'Fechar o menu' : 'Abrir o menu'}
            aria-expanded={menu}
            aria-controls="menu-celular"
            data-open={menu || undefined}
            onClick={() => setMenu((v) => !v)}
          >
            <span aria-hidden />
            <span aria-hidden />
          </button>
          <Pill href={offer.checkoutUrl} cta="header" icon="arrowUpRight" className="header-cta">
            Quero meu guia <span className="header-price">· R$&nbsp;{offer.price}</span>
          </Pill>
        </div>
      </Glass>
      {/* Phones and narrow tablets: the chapters drop down under the bar, with the theme switch. */}
      <nav id="menu-celular" className="bar-drop" aria-label="Seções" data-open={menu || undefined} inert={!menu}>
        <ul>
          {links.map(([id, label], k) => (
            <li key={id} style={{ '--k': k } as React.CSSProperties}>
              <a href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => setMenu(false)}>
                {label}
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className="bar-drop-theme" onClick={(e) => flip(e.currentTarget)}>
          {themeIcon}
          {theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
        </button>
      </nav>
    </header>
  )
}
