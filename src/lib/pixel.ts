import { metaPixelId, offer } from '../content'
import { getConsent, onConsent } from './consent'

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue: unknown[][]; push: unknown; loaded: boolean; version: string }
type PixelWindow = Window & { fbq?: Fbq; _fbq?: Fbq }

/**
 * Meta Pixel, only for visitors who accepted the ad cookies: PageView on load (or on accepting), InitiateCheckout when a buy button opens the Kiwify checkout and
 * Contact when the support chat goes to WhatsApp. The sale itself (Purchase) happens on Kiwify, which
 * reports it with the same pixel ID set up there. Published build only, so development is not counted.
 */
export function startPixel() {
  if (!metaPixelId || !import.meta.env.PROD) return
  const w = window as PixelWindow
  const sync = () => {
    const yes = getConsent() === 'sim'
    if (w.fbq) w.fbq('consent', yes ? 'grant' : 'revoke')
    else if (yes) load(w)
  }
  onConsent(sync)
  sync()
}

function load(w: PixelWindow) {
  // Meta's standard loader: calls wait in the queue until fbevents.js arrives.
  const fbq = ((...args: unknown[]) => (fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args))) as Fbq
  fbq.push = fbq
  fbq.loaded = true
  fbq.version = '2.0'
  fbq.queue = []
  w.fbq = w._fbq = fbq
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.append(script)

  fbq('init', metaPixelId)
  fbq('track', 'PageView')

  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
    if (!a || getConsent() !== 'sim') return
    if (a.href.startsWith(offer.checkoutUrl)) {
      fbq('track', 'InitiateCheckout', { content_name: offer.product, value: Number(offer.price.replace(/\./g, '').replace(',', '.')), currency: 'BRL', num_items: 1 })
    } else if (a.dataset.cta === 'whatsapp') {
      fbq('track', 'Contact')
    }
  })
}
