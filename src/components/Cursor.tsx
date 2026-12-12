import { useEffect, useRef } from 'react'
import { gsap, MQ } from '../lib/motion'

/**
 * Contextual cursor label, desktop only. It never replaces the system cursor: it appears
 * beside it only over zones that carry `data-cursor-label`, telling what the zone does
 * ("Arraste", "Ver páginas"). Everywhere else it is gone.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !matchMedia(MQ.fine).matches) return
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'expo.out' })
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'expo.out' })
    let current = ''
    const move = (e: PointerEvent) => {
      x(e.clientX)
      y(e.clientY)
      const zone = (e.target as Element | null)?.closest?.('[data-cursor-label]') as HTMLElement | null
      const label = zone?.dataset.cursorLabel ?? ''
      if (label === current) return
      current = label
      if (label && text.current) text.current.textContent = label
      el.dataset.on = label ? 'true' : 'false'
    }
    const out = () => {
      current = ''
      el.dataset.on = 'false'
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', out)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', out)
    }
  }, [])

  return (
    <div ref={ref} className="cursor" data-on="false" aria-hidden>
      <span ref={text} className="cursor-label" />
    </div>
  )
}
