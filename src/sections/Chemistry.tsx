import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Icon, Img, Pill } from '../components/ui'
import { chemistry } from '../content'
import { blurIn, gsap, MQ, riseIn, useMotion } from '../lib/motion'

export function Chemistry() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const [i, setI] = useState(0)
  const cur = chemistry[i]

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, () => {
      riseIn(q('.chem-tab'), q('.chem-tabs')[0], { stagger: 0.07 })
      gsap.from(stage.current, {
        y: 60,
        autoAlpha: 0,
        duration: 1.2,
        scrollTrigger: { trigger: stage.current, start: 'top 88%', once: true },
      })
    })
  })

  // Every case change: the strand settles from a slight zoom and the copy comes up line by line.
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
    const n = (i + d + chemistry.length) % chemistry.length
    setI(n)
    tabs.current[n]?.focus()
  }

  return (
    <section className="section chem" id="quimica" ref={root} aria-labelledby="chem-title">
      <div className="wrap">
        <header className="sec-head">
          <h2 className="h2" id="chem-title">
            Fez nevou ou reflexo? O cuidado começa depois.
          </h2>
          <p className="sec-sub">O guia não ensina a descolorir. Ensina o que fazer em casa depois que você sai da barbearia, pro fio não quebrar.</p>
        </header>

        <div className="chem-tabs" role="tablist" aria-label="Química que você fez" onKeyDown={onKey}>
          {chemistry.map((c, k) => (
            <button
              key={c.id}
              ref={(b) => {
                tabs.current[k] = b
              }}
              role="tab"
              id={`chem-tab-${c.id}`}
              aria-selected={k === i}
              aria-controls="chem-panel"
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
          ))}
        </div>

        <div className="chem-stage" ref={stage} role="tabpanel" id="chem-panel" aria-labelledby={`chem-tab-${cur.id}`}>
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
            <Pill href="#oferta" variant="dark" cta={`quimica-${cur.id}`}>
              Quero o cuidado {cur.title.toLowerCase()}
            </Pill>
          </div>
        </div>
      </div>
    </section>
  )
}
