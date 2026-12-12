import { type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import type { Photo } from '../content'
import { useTheme } from '../lib/theme'
import { GlassButton } from './glass'

// ─── Icons (traço próprio, 24px grid) ────────────────────────────────────────
const paths = {
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  arrowUpRight: 'M7 17 17 7M8 7h9v9',
  check: 'M5 12.5 10 17 19 7',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  phone: 'M8 3h8a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 16 21H8a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 8 3Zm3 15h2',
  wallet: 'M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3M4 7.5v9A2.5 2.5 0 0 0 6.5 19H20v-11H6.5A2.5 2.5 0 0 1 4 5.5m12 8h1',
  file: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5m-5 4h5',
  drop: 'M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5Z',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  drag: 'M9 7l-5 5 5 5M15 7l5 5-5 5',
  sparkle: 'M12 4v4m0 8v4M4 12h4m8 0h4',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9.5h-13z',
  shield: 'M12 3l7.5 3v5.5c0 4.6-3.1 8-7.5 9.5-4.4-1.5-7.5-4.9-7.5-9.5V6Zm-3.2 9.2 2.3 2.3 4.2-4.6',
}
export type IconName = keyof typeof paths

export function Icon({ n, className, style }: { n: IconName; className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={paths[n]} />
    </svg>
  )
}

// ─── Responsive image (AVIF → WebP) ──────────────────────────────────────────
const photoWidths = [480, 800, 1200]
const pageWidths = [720, 1450]

export function Img({
  photo,
  sizes,
  eager = false,
  className,
  page = false,
  alt,
}: {
  photo: Photo | { src: string; alt: string; w: number; h: number; pos?: string }
  sizes: string
  eager?: boolean
  className?: string
  page?: boolean
  alt?: string
}) {
  const widths = page ? pageWidths : photoWidths
  const set = (ext: string) => widths.map((w) => `/media/${photo.src}-${w}.${ext} ${Math.min(w, photo.w)}w`).join(', ')
  const fallback = `/media/${photo.src}-${page ? 720 : 800}.webp`
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        src={fallback}
        alt={alt ?? photo.alt}
        width={photo.w}
        height={photo.h}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        fetchPriority={eager ? 'high' : 'auto'}
        className={className}
        style={'pos' in photo && photo.pos ? { objectPosition: photo.pos } : undefined}
        draggable={false}
      />
    </picture>
  )
}

// ─── Pill button ─────────────────────────────────────────────────────────────
// One shape for every action, in liquid glass. Light = the purchase (glass tinted with the
// text colour, so it reads as the solid call to action), dark = clear glass for everything else.
// Press, drag and the pointer glow come from the glass itself.
type PillProps = {
  children: ReactNode
  variant?: 'light' | 'dark'
  size?: 'md' | 'lg'
  href?: string
  onClick?: (e: MouseEvent<HTMLElement>) => void
  cta?: string
  icon?: IconName | null
  className?: string
  ariaLabel?: string
}
export function Pill({ children, variant = 'light', size = 'md', href, onClick, cta, icon = 'arrow', className = '', ariaLabel }: PillProps) {
  const theme = useTheme()
  const solid = variant === 'light'
  const inner = (
    <span className="pill-label" data-label>
      {children}
      {icon && (
        <span className="pill-icon" aria-hidden>
          <Icon n={icon} />
          <Icon n={icon} />
        </span>
      )}
    </span>
  )
  const cls = `pill pill-${variant} pill-${size} ${className}`
  // Pulse to confirm: one ring leaves the pill on every press, so the tap reads as received.
  const press = (e: MouseEvent<HTMLElement>) => {
    const el = e.currentTarget
    delete el.dataset.pulse
    void el.offsetWidth
    el.dataset.pulse = ''
    onClick?.(e)
  }
  return (
    <GlassButton
      asChild
      interactive
      material={solid ? 'regular' : 'clear'}
      tint={solid ? (theme === 'dark' ? '#f1eee8' : '#17150f') : undefined}
      refraction={solid ? 10 : 16}
      shadow={solid ? undefined : 'none'}
      className={cls}
    >
      {href ? (
        <a
          href={href}
          data-cta={cta}
          aria-label={ariaLabel}
          data-cursor="hide"
          onClick={press}
          onAnimationEnd={(e) => e.animationName === 'pill-pulse' && delete e.currentTarget.dataset.pulse}
        >
          {inner}
        </a>
      ) : (
        <button
          type="button"
          onClick={press}
          data-cta={cta}
          aria-label={ariaLabel}
          data-cursor="hide"
          onAnimationEnd={(e) => e.animationName === 'pill-pulse' && delete e.currentTarget.dataset.pulse}
        >
          {inner}
        </button>
      )}
    </GlassButton>
  )
}
