import { useRef } from 'react'
import { Glass } from '../components/glass'
import { Icon, Pill } from '../components/ui'
import { recipes } from '../content'
import { gsap, MQ, useMotion, useTilt } from '../lib/motion'

/**
 * Three of the guide's recipes as market receipts: what you buy, what it costs, what one
 * application comes to. How to make it stays in the guide, under glass.
 */
export function Receipts() {
  const root = useRef<HTMLElement>(null)

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, () => {
      // Each receipt prints out of the slot, one after the other.
      gsap.from(q('.receipt'), {
        clipPath: 'inset(0% 0% 100% 0%)',
        y: -24,
        stagger: 0.16,
        duration: 1.3,
        ease: 'expo.out',
        scrollTrigger: { trigger: q('.receipts')[0], start: 'top 80%', once: true },
      })
    })
  })

  return (
    <section className="section receipts-sec" id="receitas" ref={root} aria-labelledby="receipts-title">
      <div className="wrap">
        <header className="sec-head">
          <h2 className="h2" id="receipts-title">
            Cabelo de salão, conta de mercado.
          </h2>
          <p className="sec-sub">Os três segredos de salão do guia, com o preço que ele mesmo calcula. A medida e o modo de usar estão lá dentro, junto com as receitas de cada tipo de fio.</p>
        </header>
        <ol className="receipts">
          {recipes.map((r, k) => (
            <Receipt key={r.name} r={r} n={k + 1} />
          ))}
        </ol>
        <div className="receipts-foot">
          <p>Os produtos-base do guia custam de R$ 6 a R$ 12 e rendem várias aplicações.</p>
          <Pill href="#oferta" cta="receitas">
            Quero as 11 receitas
          </Pill>
        </div>
      </div>
    </section>
  )
}

function Receipt({ r, n }: { r: (typeof recipes)[number]; n: number }) {
  const ref = useRef<HTMLLIElement>(null)
  useTilt(ref, 4)
  return (
    <li className="receipt" ref={ref}>
      <div className="receipt-paper">
        <p className="receipt-shop">
          <span>JefinhoDoCorte</span>
          <span>Receita {String(n).padStart(2, '0')}</span>
        </p>
        <h3>{r.name}</h3>
        <p className="receipt-for">Pra: {r.for}</p>
        {r.items.length > 0 && (
          <ul className="receipt-items">
            {r.items.map(([item, price]) => (
              <li key={item}>
                <span>{item}</span>
                <span>R$ {price}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="receipt-total">
          <span>Por aplicação</span>
          <strong>{r.perUse}</strong>
        </p>
        <div className="receipt-how">
          <span className="receipt-how-title">Modo de usar</span>
          <i />
          <i />
          <i />
          <Glass tone="light" material="regular" radius={999} refraction={10} className="receipt-lock">
            <Icon n="lock" /> No guia
          </Glass>
        </div>
      </div>
    </li>
  )
}
