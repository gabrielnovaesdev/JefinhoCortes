import { forwardRef, type CSSProperties } from 'react'
import { useTheme } from '../lib/theme'
import { LiquidGlass, LiquidGlassButton, type LiquidGlassButtonProps, type LiquidGlassProps } from './ui/apple-tahoe-liquid-glass-button'

type Tone = 'auto' | 'light' | 'dark'
type Extra = { tone?: Tone; radius?: number | string; shadow?: string }

const style = (radius: Extra['radius'], shadow: Extra['shadow'], s?: CSSProperties): CSSProperties => ({
  ...(radius !== undefined && { borderRadius: radius }),
  ...(shadow !== undefined && { boxShadow: shadow }),
  ...s,
})

/**
 * The site's glass, set like the photo lens it was matched to: refraction 55 %, dispersion 250 %,
 * no blur, no highlight, no tint. 100 % transparent: only the edge bends what is behind it.
 * Dispersion 250 % there splits each channel by 8 % of the bend, which is 0.08 here.
 */
export const GLASS_DEFAULTS = { material: 'clear', lens: 0.55, dispersion: 0.08, highlight: 0, blur: 0, pure: true } as const

/**
 * Apple-style liquid glass for every surface on the page. `tone="auto"` follows the site theme;
 * glass that always sits on a photo passes `tone="dark"` so it reads the same in both themes.
 */
export const Glass = forwardRef<HTMLDivElement, LiquidGlassProps & Extra>(function Glass({ tone = 'auto', radius, shadow, style: s, ...p }, ref) {
  const theme = useTheme()
  return <LiquidGlass ref={ref} {...GLASS_DEFAULTS} appearance={tone === 'auto' ? theme : tone} style={style(radius, shadow, s)} {...p} />
})

export const GlassButton = forwardRef<HTMLButtonElement, LiquidGlassButtonProps & Extra>(function GlassButton(
  { tone = 'auto', radius, shadow, style: s, ...p },
  ref,
) {
  const theme = useTheme()
  return <LiquidGlassButton ref={ref} {...GLASS_DEFAULTS} appearance={tone === 'auto' ? theme : tone} style={style(radius, shadow, s)} {...p} />
})
