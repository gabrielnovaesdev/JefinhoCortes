import '@fontsource-variable/funnel-display/wght.css'
import '@fontsource-variable/funnel-sans/wght.css'
import './privacidade.css'
import { getConsent, onConsent, setConsent } from './lib/consent'

// The ad-cookie choice, shown and changed right in the policy.
const status = document.getElementById('escolha')!
const buttons = document.querySelectorAll<HTMLButtonElement>('[data-consent]')
const show = () => {
  const c = getConsent()
  status.textContent = c === 'sim' ? 'Você aceitou os cookies de anúncio.' : c === 'nao' ? 'Você recusou os cookies de anúncio.' : 'Você ainda não escolheu. Enquanto isso, eles ficam desligados.'
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.consent === c)))
}
buttons.forEach((b) => b.addEventListener('click', () => setConsent(b.dataset.consent as 'sim' | 'nao')))
onConsent(show)
show()
