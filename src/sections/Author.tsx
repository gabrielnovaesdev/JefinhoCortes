import { useRef } from 'react'
import { Glass } from '../components/glass'
import { Img } from '../components/ui'
import { photos } from '../content'
import { gsap, MQ, riseIn, useMotion } from '../lib/motion'

const points = [
  ['Na cadeira todo dia', 'Liso, ondulado, cacheado e crespo: o guia sai do que ele vê no cabelo dos clientes todo dia.'],
  ['Produto que você acha', 'Nada de marca de salão. Creme de pote, óleo e receita com ingrediente de mercado.'],
  ['Do jeito que ele explica', 'Direto, sem termo difícil, como ele fala pro cliente antes de ir embora.'],
]

export function Author() {
  const root = useRef<HTMLElement>(null)

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, () => {
      // The portrait opens like a door, and keeps drifting a little slower than the page.
      gsap.from(q('.author-photo')[0], {
        clipPath: 'inset(0% 0% 100% 0% round 28px)',
        duration: 1.4,
        ease: 'expo.inOut',
        scrollTrigger: { trigger: el, start: 'top 72%', once: true },
      })
      gsap.fromTo(q('.author-photo img'), { yPercent: -7, scale: 1.14 }, { yPercent: 7, scale: 1.14, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
      riseIn(q('.author-copy > p, .author-points li'), q('.author-copy')[0], { stagger: 0.08, start: 'top 75%' })
    })
  })

  return (
    <section className="section author" id="jefinho" ref={root} aria-labelledby="author-title">
      <div className="wrap author-grid">
        <div className="author-photo">
          <Img photo={photos.jefinho} sizes="(max-width: 960px) 92vw, 600px" />
          <Glass tone="dark" material="regular" radius={999} refraction={10} className="author-tag">
            Jefinho, atrás da cadeira
          </Glass>
        </div>
        <div className="author-copy">
          <h2 className="h2" id="author-title">
            Da cadeira do barbeiro pra sua casa.
          </h2>
          <p>
            Todo cliente sai da barbearia perguntando como manter o cabelo assim. O guia é a resposta inteira, escrita do jeito que o Jefinho explica, pra você fazer sozinho no banheiro de casa.
          </p>
          <ul className="author-points">
            {points.map(([t, d]) => (
              <li key={t}>
                <b>{t}</b>
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
