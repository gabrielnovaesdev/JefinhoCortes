import { StrictMode } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/funnel-display/wght.css'
import '@fontsource-variable/funnel-sans/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import { App } from './App'
import { startSmoothScroll } from './lib/motion'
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

// Conversion events: every element with data-cta reports which call to action was used.
// Hook your analytics here (Meta Pixel, GA4, plataforma de checkout…).
document.addEventListener('click', (e) => {
  const el = (e.target as Element | null)?.closest?.('[data-cta]') as HTMLElement | null
  if (!el) return
  const detail = { cta: el.dataset.cta }
  window.dispatchEvent(new CustomEvent('cta-click', { detail }))
  ;(window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({ event: 'cta_click', ...detail })
})
