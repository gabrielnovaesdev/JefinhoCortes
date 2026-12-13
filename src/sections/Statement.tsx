import { useRef } from 'react'
import { Icon } from '../components/ui'
import { gsap, MQ, ScrollTrigger, SplitText, useMotion } from '../lib/motion'

const topics = ['Liso', 'Ondulado', 'Cacheado', 'Crespo', 'Hidratação', 'Nutrição', 'Reconstrução', 'Pós-química']

/**
 * A running band of the cases the guide covers, then the promise in one paragraph
 * that lights up word by word as it is read.
 */
export function Statement() {
  const root = useRef<HTMLElement>(null)

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, () => {
      // The band runs on its own and leans into the direction of the scroll.
      const track = q('.band-track')[0]
      const loop = gsap.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 })
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = gsap.utils.clamp(-3, 3, self.getVelocity() / 400)
          gsap.to(loop, { timeScale: (self.direction === 1 ? 1 : -1) * (1 + Math.abs(v)), duration: 0.4, overwrite: true })
          gsap.to(track, { skewX: -v * 2.2, duration: 0.5, overwrite: 'auto' })
        },
      })

      const split = SplitText.create(q('.manifesto p')[0], { type: 'words', wordsClass: 'mw' })
      gsap.fromTo(
        split.words,
        { opacity: 0.16 },
        { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: q('.manifesto')[0], start: 'top 78%', end: 'bottom 52%', scrub: 0.6 } },
      )
      return () => {
        st.kill()
        split.revert()
      }
    })
  })

  return (
    <section className="statement" ref={root} aria-label="Pra quem é o guia">
      <div className="band" aria-hidden>
        <div className="band-track">
          {[0, 1].map((k) => (
            <div className="band-set" key={k}>
              {topics.map((t) => (
                <span key={t} className="band-item">
                  {t}
                  <Icon n="drop" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="sr-only">O guia cobre: {topics.join(', ')}.</p>

      <div className="wrap manifesto">
        <p>
          Cabelo ressecado não é falta de produto caro. É cuidado errado pro tipo de fio. O liso quer brilho sem pesar, o ondulado quer definição sem perder a leveza, o cacheado e o crespo pedem água e óleo na medida. Acertou o tipo, acertou o cuidado.
        </p>
      </div>
    </section>
  )
}
