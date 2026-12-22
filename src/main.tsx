import { StrictMode } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/funnel-display/wght.css'
import '@fontsource-variable/funnel-sans/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import { App } from './App'
import { inPageLinks, startSmoothScroll } from './lib/motion'
import { startPixel } from './lib/pixel'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {/* Vercel: visitas (Web Analytics) e velocidade medida em visitantes reais (Speed Insights). */}
    <Analytics />
    <SpeedInsights />
  </StrictMode>,
)

startSmoothScroll()
inPageLinks()
startPixel()

// Conversion events: every element with data-cta reports which call to action was used.
// Hook other analytics here (GA4…). The Meta Pixel lives in lib/pixel.ts.
document.addEventListener('click', (e) => {
  const el = (e.target as Element | null)?.closest?.('[data-cta]') as HTMLElement | null
  if (!el) return
  const detail = { cta: el.dataset.cta }
  window.dispatchEvent(new CustomEvent('cta-click', { detail }))
  ;(window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({ event: 'cta_click', ...detail })
})

// Campaign tags of this visit (utm_*, ad click ids) travel with the buyer to the checkout, so the
// sale is credited to the ad or post that brought them. Only what arrived in this visit's address.
const CAMPAIGN = /^(utm_[a-z]+|fbclid|gclid|ttclid|src|sck)$/
document.addEventListener('click', (e) => {
  const a = (e.target as Element | null)?.closest?.('a[href^="https://pay.kiwify.com.br/"]') as HTMLAnchorElement | null
  if (!a) return
  const url = new URL(a.href)
  new URLSearchParams(location.search).forEach((v, k) => {
    if (CAMPAIGN.test(k) && !url.searchParams.has(k)) url.searchParams.set(k, v)
  })
  a.href = url.toString()
})
