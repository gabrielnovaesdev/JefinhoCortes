import { useEffect, useRef, useState } from 'react'
import { GlassIconReveal } from '../components/ui/liquid-glass-logo-reveal'
import { gsap, intro, lockScroll, releaseIntro, SplitText } from '../lib/motion'
import { useTheme } from '../lib/theme'

// The brand's scissors (public/icon.svg), with a heavier stroke so the glass has more to bend.
// The small cut-line flourish under the left ring is left out: at this scale the glass smears it into a blob.
const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -2 46 46" fill="none" stroke="white" stroke-width="3.4" stroke-linecap="round"><circle cx="8" cy="32" r="6"/><circle cx="31" cy="34" r="6"/><path d="M12 27 37 4Q36 9 26 16M27 29 8 3Q8 9 16 17"/></svg>`

const look = {
  dark: {
    look: 'dark' as const,
    background: '#0c0c0d',
    plateColor: '#141416',
    logoColor: '#f1eee8',
  },
  light: {
    look: 'light' as const,
    background: '#f4f1ec',
    logoColor: '#16140f',
  },
}

/**
 * Entrance, once per visit: a drop of liquid glass lands, spreads into an app-icon tile around the
 * scissors, bends them into colour at the rim, then lets go. The name rises under the mark and the
 * whole curtain lifts off the page while the hero comes in underneath. Click, Esc or "Pular" skips.
 */
export function Intro() {
  const [on, setOn] = useState(intro.pending)
  const root = useRef<HTMLDivElement>(null)
  const word = useRef<HTMLParagraphElement>(null)
  const gone = useRef(false)
  const theme = useTheme()
  const [tone] = useState(theme) // the curtain keeps the colours it opened with

  const leave = (fast = false) => {
    if (gone.current) return
    gone.current = true
    const el = root.current
    document.documentElement.classList.remove('intro-lock')
    lockScroll(false)
    releaseIntro()
    if (!el) return setOn(false)
    gsap
      .timeline({ onComplete: () => setOn(false) })
      .to(
        el.querySelector('.intro-mark'),
        {
          scale: 0.92,
          autoAlpha: 0,
          duration: fast ? 0.3 : 0.6,
          ease: 'power2.in',
        },
        0,
      )
      .to(word.current, { yPercent: -40, autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, 0)
      .to(
        el,
        {
          clipPath: 'inset(0% 0% 100% 0% round 0 0 48px 48px)',
          duration: fast ? 0.7 : 1.05,
          ease: 'expo.inOut',
        },
        fast ? 0 : 0.12,
      )
  }

  useEffect(() => {
    if (!on) return
    document.documentElement.classList.add('intro-lock')
    lockScroll(true)
    const split = word.current ? SplitText.create(word.current, { type: 'chars', charsClass: 'ch' }) : null
    // The name comes up from under the mark as the glass lets go (present ≈ 1.2 s at double speed).
    // Explicit start and end: the name stays out of sight until its moment, whatever ran before.
    if (split) {
      gsap.set(word.current, { autoAlpha: 1 })
      gsap.fromTo(split.chars, { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.02, delay: 1.15, ease: 'expo.out' })
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && leave(true)
    addEventListener('keydown', onKey)
    // Safety net: never hold the page longer than this, whatever the GPU does.
    const t = setTimeout(() => leave(), 3500)
    return () => {
      clearTimeout(t)
      removeEventListener('keydown', onKey)
      split?.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!on) return null
  const c = look[tone]
  return (
    <div ref={root} className="intro" style={{ background: c.background, color: c.logoColor }} onClick={() => leave(true)}>
      <GlassIconReveal
        className="intro-mark"
        logo={MARK}
        label="JefinhoDoCorte"
        loop={false}
        speed={2}
        logoScale={0.62}
        finalScale={0.82}
        {...c}
        tuning={{ startZoom: 1.3 }}
        onEnd={() => setTimeout(() => leave(), 260)}
        onFallback={() => setTimeout(() => leave(), 1400)}
      />
      <p ref={word} className="intro-word" aria-hidden>
        Jefinho<b>DoCorte</b>
      </p>
      <button type="button" className="intro-skip" onClick={() => leave(true)}>
        Pular
      </button>
    </div>
  )
}
