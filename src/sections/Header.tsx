import { useEffect, useRef, useState } from 'react'
import { Glass } from '../components/glass'
import { LiquidToggle, NimbusToggleIcons } from '../components/ui/liquid-glass-toggle'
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

const THEME_ICONS = { off: NimbusToggleIcons.sun, on: NimbusToggleIcons.moon }

export function Header() {
  const ref = useRef<HTMLElement>(null)
  const nav = useRef<HTMLElement>(null)
  const [active, setActive] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [lens, setLens] = useState<{ x: number; w: number } | null>(null)
  const theme = useTheme()

  // Out of the way while reading down, back as soon as the visitor scrolls up.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    let last = window.scrollY
    const check = () => {
      raf = 0
      const y = window.scrollY
      el.dataset.scrolled = y > 24 ? 'true' : 'false'
      if (Math.abs(y - last) > 6) {
        el.dataset.hidden = y > last && y > 640 ? 'true' : 'false'
        last = y
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    check()
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Which chapter the visitor is reading: the one crossing the middle of the screen.
  useEffect(() => {
    const seen = new Map<string, boolean>()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting))
        setActive(links.find(([id]) => seen.get(id))?.[0] ?? null)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    links.forEach(([id]) => {
      const s = document.getElementById(id)
      if (s) io.observe(s)
    })
    return () => io.disconnect()
  }, [])

  // The lens sits under the link being pointed at, else under the chapter being read.
  const target = hover ?? active
  useEffect(() => {
    const n = nav.current
    const a = target ? n?.querySelector<HTMLElement>(`a[href="#${target}"]`) : null
    setLens(a ? { x: a.offsetLeft, w: a.offsetWidth } : null)
  }, [target])

  return (
    <header className="header" ref={ref} onFocus={() => ref.current && (ref.current.dataset.hidden = 'false')}>
      {/* Frosted glass: headlines scrolling under it turn into colour and light; the bend lives at the rim. */}
      <Glass material="regular" refraction={22} blur={1} radius={999} className="bar" shadow="var(--bar-shadow)">
        <a className="brand" href="#inicio" aria-label={`${brand.name}, voltar ao início`}>
          <img src="/icon.svg" alt="" width={24} height={24} />
          <span>
            Jefinho<b>DoCorte</b>
          </span>
        </a>
        <nav ref={nav} className="bar-nav" aria-label="Seções" onPointerLeave={() => setHover(null)}>
          {/* A drop of clear glass that slides to the link pointed at, or the chapter being read. */}
          <Glass
            className="bar-lens"
            aria-hidden
            data-on={!!lens}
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
          <LiquidToggle
            size={28}
            tone={theme}
            checked={theme === 'dark'}
            onCheckedChange={(on) => {
              const r = document.querySelector('.theme-toggle')?.getBoundingClientRect()
              setTheme(on ? 'dark' : 'light', r && { x: r.left + r.width / 2, y: r.top + r.height / 2 })
            }}
            icons={THEME_ICONS}
            label="Modo escuro"
            className="theme-toggle"
          />
          <Pill href="#oferta" cta="header" icon="arrowUpRight" className="header-cta">
            Quero o guia <span className="header-price">· R$&nbsp;{offer.price}</span>
          </Pill>
        </div>
      </Glass>
    </header>
  )
}
