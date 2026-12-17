import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Glass } from './glass'
import { Icon, Img, Pill } from './ui'
import type { ChemCase } from '../content'
import { blurIn, gsap, MQ, riseIn, useMotion } from '../lib/motion'
import { PICK, picked } from '../lib/pick'

/**
 * A row of tabs over one panel: the picture (annotated when the case has marks), how the hair
 * tells you, and what the guide has for it. Used for the four hair types and for the chemistry.
 */
export function CaseTabs({ cases, label, cta, id, variant }: { cases: ChemCase[]; label: string; cta: (c: ChemCase) => ReactNode; id: string; variant?: string }) {
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const [i, setI] = useState(() => Math.max(0, cases.findIndex((c) => c.id === picked[id])))
  const cur = cases[i]

  // A link elsewhere on the page (the hero's four cards) can open this on a given case.
  useEffect(() => {
    const pick = (e: Event) => {
      const d = (e as CustomEvent<{ group: string; id: string }>).detail
      const n = cases.findIndex((c) => c.id === d.id)
      if (d.group === id && n >= 0) setI(n)
    }
    addEventListener(PICK, pick)
    return () => removeEventListener(PICK, pick)
  }, [cases, id])

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, () => {
      riseIn(q('.chem-tab'), q('.chem-tabs')[0], { stagger: 0.07 })
      gsap.fromTo(stage.current, { y: 60, autoAlpha: 0 }, {
        y: 0,
        autoAlpha: 1,
        duration: 1.2,
        scrollTrigger: { trigger: stage.current, start: 'top 88%', once: true },
      })
    })
  })

  // Every case change: the picture settles from a slight zoom and the copy resolves out of a blur.
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const s = stage.current
    if (!s || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const q = gsap.utils.selector(s)
    // Crossfade with blur, inside the 400 ms a tap should answer in. The pill (glass) only fades.
    gsap.fromTo(q('.chem-visual img'), { scale: 1.05 }, { scale: 1, duration: 0.7, ease: 'expo.out' })
    blurIn(q('.chem-visual, .chem-copy > :not(.pill), .chem-signs li'), {
      stagger: 0.025,
    })
    gsap.fromTo(q('.chem-copy > .pill'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, delay: 0.12 })
  }, [i])

  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const n = (i + d + cases.length) % cases.length
    setI(n)
    tabs.current[n]?.focus()
  }

  return (
    <div className={variant ? `case-tabs ${variant}` : 'case-tabs'} ref={root}>
      <div className="chem-tabs" role="tablist" aria-label={label} onKeyDown={onKey}>
        {cases.map((c, k) => (
          // Each tab is clear glass with a light frost, no rim: the outline is a faint hairline.
          <Glass asChild key={c.id} blur={4} radius={22} shadow="var(--card-shadow)">
            <button
              ref={(b) => {
                tabs.current[k] = b
              }}
              role="tab"
              id={`${id}-tab-${c.id}`}
              aria-selected={k === i}
              aria-controls={`${id}-panel`}
              tabIndex={k === i ? 0 : -1}
              className="chem-tab"
              onClick={() => setI(k)}
            >
              <span className="chem-thumb" aria-hidden>
                <Img photo={c.thumb} sizes="56px" alt="" />
              </span>
              <span className="chem-text">
                <span className="chem-name">{c.title}</span>
                <span className="chem-kicker">{c.kicker}</span>
              </span>
            </button>
          </Glass>
        ))}
      </div>

      <Glass asChild blur={4} radius="var(--r-xl)" shadow="var(--card-shadow)">
        <div className="chem-stage" ref={stage} role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${cur.id}`}>
          <div className="chem-left">
            <figure className="chem-visual" key={cur.id}>
              <Img photo={cur.visual} sizes="(max-width: 960px) 92vw, 680px" />
              {cur.marks.map((m, k) => (
                <span
                  key={k}
                  className={`mark ${m.x > 60 ? 'mark-l' : 'mark-r'}`}
                  style={{
                    left: `${m.x}%`,
                    top: `${m.y}%`,
                    animationDelay: `${0.35 + k * 0.18}s`,
                  }}
                >
                  <i aria-hidden />
                  <em>{m.label}</em>
                </span>
              ))}
            </figure>
            <div className="chem-signs">
              <p className="chem-label">Como o fio avisa</p>
              <ul>
                {cur.signs.map((s, k) => (
                  <li key={s}>
                    <span aria-hidden>{String(k + 1).padStart(2, '0')}</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="chem-copy">
            <h3>{cur.diagnosis}</h3>
            <p>{cur.text}</p>
            <div className="chem-guide">
              <p className="chem-label">O que o guia te dá</p>
              <ul>
                {cur.guide.map((g) => (
                  <li key={g}>
                    <Icon n="check" />
                    {g}
                  </li>
                ))}
              </ul>
            </div>
            <p className="chem-avoid">
              <strong>Evite:</strong> {cur.avoid}
            </p>
            <Pill href="#oferta" variant="dark" cta={`${id}-${cur.id}`}>
              {cta(cur)}
            </Pill>
          </div>
        </div>
      </Glass>
    </div>
  )
}
