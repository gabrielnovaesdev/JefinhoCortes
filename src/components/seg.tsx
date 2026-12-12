import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Glass } from './glass'

type Option = { value: string; label: string }

/**
 * Segmented control in liquid glass: a frosted track and a clear drop of glass that slides
 * (and stretches, via `fluid`) to the chosen option. Radio-group semantics, arrow keys move it.
 */
export function Seg({ label, value, options, onChange }: { label: string; value: string; options: Option[]; onChange: (v: string) => void }) {
  const track = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<{ x: number; w: number } | null>(null)

  useLayoutEffect(() => {
    const el = track.current
    if (!el) return
    const place = () => {
      const b = el.querySelector<HTMLElement>('[aria-checked="true"]')
      if (b) setBox({ x: b.offsetLeft, w: b.offsetWidth })
      // When the options are wider than the phone, the row scrolls: keep the chosen one in view.
      const sc = el.closest<HTMLElement>('.seg')
      if (b && sc && sc.scrollWidth > sc.clientWidth) {
        const left = b.offsetLeft - (sc.clientWidth - b.offsetWidth) / 2
        sc.scrollTo({ left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
      }
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(el)
    return () => ro.disconnect()
  }, [value])

  const onKey = (e: KeyboardEvent) => {
    const i = options.findIndex((o) => o.value === value)
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = options[(i + step + options.length) % options.length]
    onChange(next.value)
    track.current?.querySelector<HTMLElement>(`[data-value="${next.value}"]`)?.focus()
  }

  return (
    <Glass material="regular" radius={999} refraction={12} className="seg" shadow="none">
      <div ref={track} className="seg-track" role="radiogroup" aria-label={label} onKeyDown={onKey}>
        {box && <Glass aria-hidden refraction={8} radius={999} className="seg-thumb" style={{ translate: `${box.x}px 0`, width: box.w }} />}
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            data-value={o.value}
            aria-checked={o.value === value}
            tabIndex={o.value === value ? 0 : -1}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </Glass>
  )
}
