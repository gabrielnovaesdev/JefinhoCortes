import { useRef, useState } from 'react'
import { Glass } from '../components/glass'
import { faq } from '../content'
import { gsap, MQ, riseIn, useMotion } from '../lib/motion'

export function Faq() {
  const root = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<number | null>(0)

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, () => {
      riseIn(q('.faq-item'), q('.faq-list')[0], { stagger: 0.06 })
    })
  })

  return (
    <section className="section faq" id="duvidas" ref={root} aria-labelledby="faq-title">
      <div className="wrap faq-wrap">
        <header className="faq-head">
          <h2 className="h2" id="faq-title">
            Perguntas, respondidas.
          </h2>
          <p className="sec-sub">O que mais perguntam antes de comprar o guia.</p>
        </header>
        <div className="faq-list">
          {faq.map((f, k) => {
            const on = open === k
            return (
              <Glass asChild key={f.q} blur={4} radius={22} shadow="var(--card-shadow)">
                <div className="faq-item" data-open={on}>
                  <h3>
                    <button type="button" id={`faq-q-${k}`} aria-expanded={on} aria-controls={`faq-a-${k}`} onClick={() => setOpen(on ? null : k)}>
                      <span>{f.q}</span>
                      <span className="faq-icon" aria-hidden />
                    </button>
                  </h3>
                  <div className="faq-a" id={`faq-a-${k}`} role="region" aria-labelledby={`faq-q-${k}`}>
                    <div>
                      <p>{f.a}</p>
                    </div>
                  </div>
                </div>
              </Glass>
            )
          })}
        </div>
      </div>
    </section>
  )
}
