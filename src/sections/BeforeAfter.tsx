import { useCallback, useEffect, useRef, type KeyboardEvent, type PointerEvent as RPointerEvent } from 'react'
import { Glass } from '../components/glass'
import { Icon, Img } from '../components/ui'
import { comparisons, wall } from '../content'
import { gsap, MQ, riseIn, rubber, ScrollTrigger, useMotion } from '../lib/motion'

const conveyor = wall.length >= 6
const clamp = (v: number) => Math.min(100, Math.max(0, v))
type Pair = (typeof comparisons)[number]

export function BeforeAfter() {
  const root = useRef<HTMLElement>(null)
  useMotion(root, (mm, el) => {
    mm.add(MQ.motion, () => {
      const q = gsap.utils.selector(el)
      riseIn(q('.sec-sub'), el, { start: 'top 75%' })
    })
  })

  return (
    <section className="section ba" id="antes-e-depois" ref={root} aria-labelledby="ba-title">
      <div className="wrap">
        <header className="sec-head">
          <h2 className="h2" id="ba-title">
            Arrasta a linha. Vê a diferença.
          </h2>
          <p className="sec-sub">Clientes reais, na cadeira do barbeiro. O que mantém o resultado depois que ele sai da barbearia é o cuidado em casa.</p>
        </header>
        <div className="ba-list">
          {comparisons.map((c) => (
            <Compare key={c.id} pair={c} />
          ))}
        </div>
        <div className="wall" aria-labelledby="wall-title">
          <div className="wall-head">
            <h3 id="wall-title">Na cadeira do barbeiro</h3>
            <p>Nevou e reflexo de clientes reais, direto do Instagram dele.</p>
          </div>
          {/* A conveyor: the list runs twice end to end and slides by exactly one copy, so it never jumps.
              It only runs with enough photos (6+) for one copy to be wider than the widest screen plus a card,
              so a photo only comes back in after it left. With fewer, the row stands still and scrolls by hand. */}
          <div className="wall-view" data-static={!conveyor || undefined}>
            <div className="wall-track">
              {(conveyor ? [0, 1] : [0]).map((copy) => (
                <ul key={copy} className="wall-run" aria-hidden={copy === 1 || undefined}>
                  {wall.map((w) => (
                    <li key={w.src} className="wall-item">
                      <Img photo={w} sizes="(max-width: 960px) 64vw, 24vw" alt={copy === 1 ? '' : w.alt} />
                      <span className="wall-tag">{w.tag}</span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Compare({ pair }: { pair: Pair }) {
  const card = useRef<HTMLDivElement>(null)
  const handle = useRef<HTMLDivElement>(null)
  const before = useRef<HTMLSpanElement>(null)
  const after = useRef<HTMLSpanElement>(null)
  const pos = useRef(50)
  const drag = useRef<{
    id: number
    left: number
    width: number
    armed: boolean
    startX: number
    startY: number
  } | null>(null)
  const intro = useRef<gsap.core.Animation | null>(null)

  /** Writes the position straight to CSS: no React render, no layout, same frame. */
  const apply = useCallback((p: number) => {
    const x = clamp(p)
    pos.current = x
    card.current?.style.setProperty('--x', `${x}%`)
    if (before.current) before.current.style.opacity = x > 16 ? '1' : '0'
    if (after.current) after.current.style.opacity = x < 84 ? '1' : '0'
    handle.current?.setAttribute('aria-valuenow', String(Math.round(x)))
    handle.current?.setAttribute('aria-valuetext', `${Math.round(x)}% antes, ${100 - Math.round(x)}% depois`)
  }, [])

  const stopIntro = () => {
    intro.current?.kill()
    intro.current = null
  }

  // Rubber band: dragged past either edge, the photo follows the finger a little, ever more
  // reluctantly, then springs back on release, so the end of the range is felt, not hit.
  const band = useRef(0)
  const stretch = (px: number) => {
    band.current = px
    if (card.current) card.current.style.translate = px ? `${px}px 0` : ''
  }
  const fromEvent = (e: { clientX: number }) => {
    const d = drag.current
    if (!d) return
    const over = e.clientX < d.left ? e.clientX - d.left : e.clientX > d.left + d.width ? e.clientX - d.left - d.width : 0
    if (matchMedia(MQ.motion).matches) stretch(over ? rubber(over, d.width * 0.08) : 0)
    apply(((e.clientX - d.left) / d.width) * 100)
  }
  const springBack = () => {
    if (!band.current) return
    const o = { v: band.current }
    gsap.to(o, {
      v: 0,
      duration: 0.7,
      ease: 'elastic.out(1, 0.7)',
      onUpdate: () => stretch(o.v),
    })
  }

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const el = card.current
    if (!el) return
    stopIntro()
    const r = el.getBoundingClientRect()
    const onHandle = handle.current?.contains(e.target as Node) ?? false
    // Mouse and pen, or a finger on the handle: the line follows at once.
    // A finger elsewhere on the photo waits for a sideways move, so a vertical swipe still scrolls the page.
    const armed = e.pointerType !== 'touch' || onHandle
    drag.current = {
      id: e.pointerId,
      left: r.left,
      width: r.width,
      armed,
      startX: e.clientX,
      startY: e.clientY,
    }
    el.setPointerCapture(e.pointerId)
    if (armed) {
      el.dataset.dragging = ''
      fromEvent(e)
    }
  }
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    if (!d.armed) {
      const dx = Math.abs(e.clientX - d.startX)
      const dy = Math.abs(e.clientY - d.startY)
      if (dx > 6 && dx > dy) {
        d.armed = true
        card.current!.dataset.dragging = ''
      } else if (dy > 8) {
        drag.current = null
        return
      } else return
    }
    fromEvent(e)
  }
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (d && !d.armed && e.type === 'pointerup' && e.pointerType === 'touch') {
      // A plain tap on the photo moves the line there.
      apply(((e.clientX - d.left) / d.width) * 100)
    }
    drag.current = null
    delete card.current?.dataset.dragging
    springBack()
  }

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2
    const keys: Record<string, number> = {
      ArrowLeft: pos.current - step,
      ArrowDown: pos.current - step,
      ArrowRight: pos.current + step,
      ArrowUp: pos.current + step,
      Home: 0,
      End: 100,
      PageDown: pos.current - 10,
      PageUp: pos.current + 10,
    }
    if (e.key in keys) {
      e.preventDefault()
      stopIntro()
      apply(keys[e.key])
    }
  }

  useEffect(() => apply(50), [apply])

  useMotion(card, (mm) => {
    mm.add(MQ.motion, () => {
      gsap.from(card.current, {
        clipPath: 'inset(14% 10% 14% 10% round 48px)',
        duration: 1.3,
        ease: 'expo.inOut',
        scrollTrigger: { trigger: card.current, start: 'top 85%', once: true },
      })
      // One discreet demonstration of what the line does, the first time the card is in view.
      const st = ScrollTrigger.create({
        trigger: card.current,
        start: 'top 55%',
        once: true,
        onEnter: () => {
          const proxy = { p: pos.current }
          intro.current = gsap
            .timeline({ delay: 0.5, onUpdate: () => apply(proxy.p) })
            .to(proxy, { p: 66, duration: 0.75, ease: 'power2.inOut' })
            .to(proxy, { p: 36, duration: 0.9, ease: 'power2.inOut' })
            .to(proxy, { p: 50, duration: 0.7, ease: 'power3.out' })
        },
      })
      return () => st.kill()
    })
  })

  return (
    <figure className="ba-item">
      <div
        ref={card}
        className="compare"
        data-cursor-label="Arraste"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onLostPointerCapture={onUp}
      >
        <div className="compare-layer" key={`b-${pair.id}`}>
          <Img photo={pair.before} sizes="(max-width: 960px) 100vw, 1120px" alt={`Antes: ${pair.before.alt}`} />
        </div>
        <div className="compare-after">
          <div className="compare-layer" key={`a-${pair.id}`}>
            <Img photo={pair.after} sizes="(max-width: 960px) 100vw, 1120px" alt={`Depois: ${pair.after.alt}`} />
          </div>
        </div>

        <Glass asChild tone="dark" material="regular" radius={999} refraction={8}>
          <span ref={before} className="compare-label before">
            Antes
          </span>
        </Glass>
        <Glass asChild tone="dark" material="regular" radius={999} refraction={8}>
          <span ref={after} className="compare-label after">
            Depois
          </span>
        </Glass>

        <div className="compare-divider">
          <span className="seam" aria-hidden />
          <Glass asChild tone="light" material="regular" refraction={20} bezel={26} dispersion={0.12} radius="50%">
            <div
              ref={handle}
              className="compare-handle"
              role="slider"
              tabIndex={0}
              aria-label={`Comparar antes e depois: ${pair.label}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={50}
              aria-orientation="horizontal"
              onKeyDown={onKey}
            >
              <Icon n="drag" />
            </div>
          </Glass>
        </div>
      </div>

      <figcaption className="ba-meta">
        <p className="ba-note">
          <Icon n="drop" /> {pair.note}
        </p>
        {pair.demo && (
          <span className="demo-chip" title="Troque pelas fotos reais em src/content.ts">
            Fotos ilustrativas
          </span>
        )}
      </figcaption>
    </figure>
  )
}
