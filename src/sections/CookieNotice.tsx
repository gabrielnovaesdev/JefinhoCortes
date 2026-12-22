import { useEffect, useState } from 'react'
import { metaPixelId } from '../content'
import { setConsent, useConsent } from '../lib/consent'
import { afterIntro } from '../lib/motion'

/** Asks once about the ad cookies. Both answers weigh the same; the choice can be changed on /privacidade/. */
export function CookieNotice() {
  const consent = useConsent()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const off = afterIntro(() => setReady(true))
    return () => void (typeof off === 'function' && off())
  }, [])
  if (!metaPixelId || !ready || consent) return null
  return (
    <section className="cookies" aria-label="Aviso de cookies">
      <p>
        Posso usar cookies da Meta pra saber quais anúncios trazem gente pra cá? O site funciona igual se você recusar.{' '}
        <a href="/privacidade/">Política de privacidade</a>
      </p>
      <div>
        <button type="button" onClick={() => setConsent('nao')}>
          Recusar
        </button>
        <button type="button" onClick={() => setConsent('sim')}>
          Aceitar
        </button>
      </div>
    </section>
  )
}
