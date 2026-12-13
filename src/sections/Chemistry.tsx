import { useRef } from 'react'
import { CaseTabs } from '../components/CaseTabs'
import { NevouFilm } from '../components/NevouFilm'
import { chemistry } from '../content'
import { gsap, MQ, useMotion } from '../lib/motion'

/**
 * The second audience: whoever bleached. The film that used to open the page sets the scene,
 * then the two cases, with the strand up close.
 */
export function Chemistry() {
  const root = useRef<HTMLElement>(null)

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, () => {
      // The screen opens out of a smaller window as it comes up, and the film drifts against the scroll.
      gsap.fromTo(
        q('.chem-film')[0],
        { clipPath: 'inset(6% 5% 6% 5% round 40px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: q('.chem-film')[0], start: 'top 90%', end: 'top 30%', scrub: true } },
      )
      gsap.fromTo(q('.chem-film video'), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: q('.chem-film')[0], start: 'top bottom', end: 'bottom top', scrub: true } })
    })
  })

  return (
    <section className="section chem" id="quimica" ref={root} aria-labelledby="chem-title">
      <div className="wrap">
        <div className="chem-film">
          <NevouFilm className="chem-film-video" />
          <header className="chem-film-copy">
            <span className="chem-film-kicker">Nevou e reflexo</span>
            <h2 className="h2" id="chem-title">
              Fez química? O fio pede mais.
            </h2>
            <p className="sec-sub">O descolorante abre o fio. O guia tem o cuidado de casa pra depois da barbearia, pro platinado e pro reflexo não quebrarem.</p>
          </header>
        </div>

        <CaseTabs cases={chemistry} id="quimica" label="Química que você fez" cta={(c) => <>Quero o cuidado {c.title.toLowerCase()}</>} />
      </div>
    </section>
  )
}
