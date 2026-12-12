import { useEffect, useRef, useState } from 'react'
import { Glass } from '../components/glass'
import { Seg } from '../components/seg'
import { Img } from '../components/ui'
import { hairTypes, lessons, photos, routines } from '../content'
import { blurIn, gsap, MQ, riseIn, useMotion } from '../lib/motion'

const ADVANCE_MS = 7000
const care: Record<string, string> = {
  Hidratação: 'hid',
  Nutrição: 'nut',
  Reconstrução: 'rec',
}
// Macro shots generated for the site: gel for water, oil for lipids, a dense mask for protein.
const careShots: Record<string, { img: { src: string; alt: string; w: number; h: number }; what: string }> = {
  Hidratação: {
    img: { src: 'cuidado-hid', alt: '', w: 402, h: 1254 },
    what: 'Água de volta: babosa, glicerina, pantenol',
  },
  Nutrição: {
    img: { src: 'cuidado-nut', alt: '', w: 400, h: 1254 },
    what: 'Óleo que sela e segura o frizz',
  },
  Reconstrução: {
    img: { src: 'cuidado-rec', alt: '', w: 402, h: 1254 },
    what: 'Proteína pro fio que quebra',
  },
}

export function Learn() {
  const root = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true)
  const [visible, setVisible] = useState(false)

  useMotion(root, (mm, el) => {
    const q = gsap.utils.selector(el)
    mm.add(MQ.motion, () => {
      riseIn(q('.lesson'), q('.lessons')[0], { stagger: 0.08 })
      gsap.from(panel.current, {
        clipPath: 'inset(8% 8% 8% 8% round 40px)',
        scale: 0.96,
        duration: 1.3,
        ease: 'expo.inOut',
        scrollTrigger: { trigger: panel.current, start: 'top 85%', once: true },
      })
    })
  })

  // Auto-advance only while the section is on screen, never under reduced motion, never after a choice.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) setAuto(false)
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: 0.35,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Each change of lesson: a quick crossfade (Doherty: answer inside 400 ms).
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (!panel.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // The new lesson answers at once: the view settles in and its pictures resolve out of a blur.
    const v = panel.current.querySelector('.view')
    if (!v) return
    gsap.fromTo(
      v,
      { autoAlpha: 0, scale: 0.985 },
      {
        autoAlpha: 1,
        scale: 1,
        duration: 0.45,
        ease: 'power3.out',
        clearProps: 'transform',
      },
    )
    blurIn(v.querySelectorAll('picture'), { y: 0 })
  }, [active])

  const choose = (i: number) => {
    setAuto(false)
    setActive(i)
  }
  const id = lessons[active].id

  return (
    <section className="section learn" id="conteudo" ref={root} aria-labelledby="learn-title">
      <div className="wrap">
        <header className="sec-head">
          <h2 className="h2" id="learn-title">
            Tudo que o seu cabelo pede. Nada que ele não precisa.
          </h2>
          <p className="sec-sub">Quatro coisas que o guia te ensina a fazer sozinho, na ordem em que você vai precisar.</p>
        </header>

        <div className="learn-grid">
          <ol className="lessons" data-auto={auto && visible ? 'on' : 'off'}>
            {lessons.map((l, i) => (
              <li key={l.id} className="lesson" data-active={i === active}>
                <button type="button" aria-expanded={i === active} aria-controls="learn-panel" onClick={() => choose(i)}>
                  <span className="lesson-title">{l.title}</span>
                  <span className="lesson-plus" aria-hidden />
                </button>
                <div className="lesson-body">
                  <div>
                    <p>{l.text}</p>
                  </div>
                </div>
                {i === active && auto && (
                  <span
                    className="lesson-progress"
                    aria-hidden
                    style={{ animationDuration: `${ADVANCE_MS}ms` }}
                    onAnimationEnd={() => setActive((n) => (n + 1) % lessons.length)}
                  />
                )}
              </li>
            ))}
          </ol>

          <div className="learn-panel" id="learn-panel" ref={panel} aria-live="polite">
            <div className="view" key={id}>
              {id === 'tipo' && <TypeView />}
              {id === 'cronograma' && <RoutineView />}
              {id === 'receitas' && <RecipeView />}
              {id === 'finalizar' && <FinishView />}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** The four curvatures, up close and platinum: what each one is and what changes after bleaching. */
function TypeView() {
  const [t, setT] = useState(2)
  const h = hairTypes[t]
  return (
    <div className="type-view">
      <Seg label="Tipo de fio" value={h.id} onChange={(v) => setT(hairTypes.findIndex((x) => x.id === v))} options={hairTypes.map((x) => ({ value: x.id, label: x.label }))} />
      <figure className="type-shot" key={h.id}>
        <Img photo={h.img} sizes="(max-width: 960px) 80vw, 340px" />
      </figure>
      <div className="type-tip">
        <strong>
          Tipo {h.n}, {h.label.toLowerCase()}
        </strong>
        <dl>
          <div>
            <dt>Como ele é</dt>
            <dd>{h.tip}</dd>
          </div>
          <div>
            <dt>Depois da química</dt>
            <dd>{h.chem}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}

/** The week as the guide plans it: pick what the hair feels like, see the three care days. */
function RoutineView() {
  const [r, setR] = useState(0)
  const cur = routines[r]
  return (
    <div className="routine-view">
      <p className="routine-q">O que o seu cabelo está sentindo?</p>
      <Seg label="Sintoma" value={cur.id} onChange={(v) => setR(routines.findIndex((x) => x.id === v))} options={routines.map((x) => ({ value: x.id, label: x.label }))} />
      <div className="week-wrap">
        <p className="week-head">
          <b>{cur.focus}</b> <span>Semana 1 de 4</span>
        </p>
        <ol className="week" key={cur.id}>
          {cur.week.map((w, i) => (
            <li key={i} className={`day ${care[w]}`} style={{ animationDelay: `${i * 90}ms` }}>
              <Img photo={careShots[w].img} sizes="(max-width: 960px) 92vw, 220px" alt="" />
              <span className="day-n">{['Segunda', 'Quarta', 'Sexta'][i]}</span>
              <span className="day-care">{w}</span>
              <span className="day-what">{careShots[w].what}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

function RecipeView() {
  return (
    <div className="recipe-view" data-cursor-label="Receita da barbearia">
      <Img photo={photos.receita} sizes="(max-width: 960px) 92vw, 640px" />
      <Glass tone="dark" material="regular" radius={18} className="recipe-chip">
        <strong>Maizena com leite de coco</strong>
        <span>Hidratação pra cacheados: uma das 11 receitas do guia, com medida, pausa e o preço de cada ingrediente.</span>
      </Glass>
    </div>
  )
}

/** A real client in profile: the three textures of one head, marked where the cream goes on. */
// A technical barber plate (generated illustration, line art, no real person): the three hair zones mapped on a profile.
const bust = {
  src: 'zonas-cabelo',
  alt: 'Ilustração técnica de uma cabeça de perfil com cachos dourados no topo, laterais em degradê pontilhado e nuca rente, separados por linhas pontilhadas',
  w: 1448,
  h: 1086,
}

function FinishView() {
  const zones = [
    {
      id: 'topo',
      label: 'Topo',
      note: 'Mais cacheado e com volume: fitagem ou dedoliss com creme.',
      x: 40,
      y: 13,
    },
    {
      id: 'lateral',
      label: 'Laterais',
      note: 'Lisas ou onduladas: creme leve e amassar.',
      x: 34,
      y: 44,
    },
    {
      id: 'nuca',
      label: 'Nuca',
      note: 'A parte mais lisa: pouco produto, só pra alinhar.',
      x: 18,
      y: 64,
    },
  ]
  return (
    <div className="finish-view">
      <div className="finish-photo">
        <div className="finish-frame">
          <Img photo={bust} sizes="(max-width: 960px) 120vw, 760px" />
          {zones.map((z, i) => (
            <span
              key={z.id}
              className="mark mark-r"
              style={{
                left: `${z.x}%`,
                top: `${z.y}%`,
                animationDelay: `${0.3 + i * 0.25}s`,
              }}
            >
              <i aria-hidden />
              <em>{z.label}</em>
            </span>
          ))}
        </div>
      </div>
      <Glass tone="dark" material="regular" radius={20} className="zones-card">
        <ol className="zones">
          {zones.map((z) => (
            <li key={z.id}>
              <b>{z.label}</b> {z.note}
            </li>
          ))}
        </ol>
      </Glass>
    </div>
  )
}
