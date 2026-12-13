import { CaseTabs } from '../components/CaseTabs'
import { hairTypes } from '../content'

/** The heart of the page: pick your hair, see why it dries out and what the guide has for it. */
export function HairTypes() {
  return (
    <section className="section types-sec" id="seu-cabelo" aria-labelledby="types-title">
      <div className="wrap">
        <header className="sec-head">
          <h2 className="h2" id="types-title">
            Qual é o seu cabelo?
          </h2>
          <p className="sec-sub">Cada curvatura resseca de um jeito. Escolhe a sua e vê o que o guia tem pra ela.</p>
        </header>
        <CaseTabs cases={hairTypes} id="tipo" label="Seu tipo de cabelo" variant="case-types" cta={(c) => <>Quero o cuidado pro {c.title.toLowerCase()}</>} />
      </div>
    </section>
  )
}
