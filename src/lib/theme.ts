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

/**
 * Switches the whole page. Where view transitions exist, the new theme opens as a circle out of
 * the point the switch was flipped from (reveal with a mask), instead of a flat cross-fade.
 */
export function setTheme(t: Theme, at?: { x: number; y: number }) {
  if (t === read()) return
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { ready: Promise<void> }
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!doc.startViewTransition || reduce) return apply(t)
  const html = document.documentElement
  if (at) html.dataset.vt = 'circle'
  const vt = doc.startViewTransition(() => apply(t))
  if (!at) return
  vt.ready
    .then(() => {
      const r = Math.hypot(Math.max(at.x, innerWidth - at.x), Math.max(at.y, innerHeight - at.y))
      const anim = html.animate(
        {
          clipPath: [`circle(0px at ${at.x}px ${at.y}px)`, `circle(${r}px at ${at.x}px ${at.y}px)`],
        },
        {
          duration: 760,
          easing: 'cubic-bezier(0.76, 0, 0.24, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      )
      anim.finished.finally(() => delete html.dataset.vt)
    })
    .catch(() => delete html.dataset.vt)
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
