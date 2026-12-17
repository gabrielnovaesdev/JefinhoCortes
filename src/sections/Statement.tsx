import { useRef } from 'react'
import { gsap, linesUp, MQ, useMotion } from '../lib/motion'
import type { SplitText } from '../lib/motion'

/**
 * The promise in one headline and its answer in one line. The four types themselves come right
 * after, in HairTypes, so they are not listed here. On scroll the headline rises line by line,
 * a rule draws under it from the left and the answer follows.
 */
export function Statement() {
  const root = useRef<HTMLElement>(null)

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, () => {
      // Split once the fonts are in, so the headline is measured once rather than again on load.
      let split: SplitText | null = null
      let live = true
      document.fonts.ready.then(() => {
        if (live) split = linesUp(q('.manifesto-title')[0], { stagger: 0.08, start: 'top 82%' })
      })
      const tl = gsap.timeline({ scrollTrigger: { trigger: q('.manifesto-end')[0], start: 'top 90%', once: true } })
      tl.fromTo(q('.manifesto-end'), { '--rule': 0 }, { '--rule': 1, duration: 1.2, ease: 'expo.inOut' }).fromTo(
        q('.manifesto-end span'),
        { y: 18, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.9, ease: 'expo.out' },
        0.45,
      )
      return () => {
        live = false
        split?.revert()
        tl.scrollTrigger?.kill()
        tl.kill()
      }
    })
  })

  return (
    <section className="statement" ref={root} aria-labelledby="manifesto-title">
      <div className="wrap manifesto">
        <p className="manifesto-eyebrow">O problema não é o produto</p>
        <h2 className="manifesto-title" id="manifesto-title">
          Cabelo ressecado não é falta de produto caro. <span>É cuidado errado pro tipo de fio.</span>
        </h2>
        <p className="manifesto-end">
          <span>Acertou o tipo, acertou o cuidado.</span>
        </p>
      </div>
    </section>
  )
}
