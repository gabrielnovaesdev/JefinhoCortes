import { useSyncExternalStore } from 'react'

/** The visitor's answer to the ad cookies: null until they choose. Nothing of Meta loads without a "sim". */
export type Consent = 'sim' | 'nao' | null

const KEY = 'jdc-cookies'
const listeners = new Set<() => void>()
// Private mode without storage: the answer holds for this page only.
let memory: Consent = null

export function getConsent(): Consent {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'sim' || v === 'nao' ? v : memory
  } catch {
    return memory
  }
}

export function setConsent(v: 'sim' | 'nao') {
  memory = v
  try {
    localStorage.setItem(KEY, v)
  } catch {
    /* kept in memory */
  }
  if (v === 'nao') forgetMeta()
  listeners.forEach((l) => l())
}

/** Meta keeps its cookies on the top domain, so they are cleared there and on the current host. */
function forgetMeta() {
  const top = location.hostname.split('.').slice(-2).join('.')
  for (const name of ['_fbp', '_fbc'])
    for (const domain of ['', `; domain=${location.hostname}`, `; domain=.${top}`]) document.cookie = `${name}=; path=/; max-age=0${domain}`
}

export function onConsent(fn: () => void) {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}
// The choice can change on the privacy page, in another tab or before coming back to this one.
const refresh = () => listeners.forEach((l) => l())
addEventListener('storage', (e) => e.key === KEY && refresh())
addEventListener('pageshow', (e) => e.persisted && refresh())

export const useConsent = () => useSyncExternalStore(onConsent, getConsent, () => null)
