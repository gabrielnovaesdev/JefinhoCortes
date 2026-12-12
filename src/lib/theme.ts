import { useSyncExternalStore } from 'react'

export type Theme = 'dark' | 'light'

const KEY = 'jdc-theme'
const listeners = new Set<() => void>()
const read = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

function apply(t: Theme) {
  const html = document.documentElement
  html.classList.toggle('dark', t === 'dark')
  html.style.colorScheme = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#0c0c0d' : '#f4f1ec')
  try {
    localStorage.setItem(KEY, t)
  } catch {
    /* private mode: the choice just isn't remembered */
  }
  listeners.forEach((l) => l())
}

/** Switches the whole page; a cross-fade where the browser supports view transitions. */
export function setTheme(t: Theme) {
  if (t === read()) return
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (doc.startViewTransition && !reduce) doc.startViewTransition(() => apply(t))
  else apply(t)
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    read,
    () => 'dark',
  )
}
