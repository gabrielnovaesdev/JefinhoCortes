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

let busy = false

/**
 * Switches the whole page. The new theme opens as a circle out of the switch and spreads over the
 * rest of the site, content and all (a view transition: the old page stays underneath as a still
 * picture, the new page is revealed through the circle).
 *
 * Three things keep it from flashing:
 * - the new page starts fully clipped to the switch in CSS, so no frame shows it whole before the
 *   circle animation takes over (styles.css, html[data-vt='circle']);
 * - the snapshot of the new page waits a beat, so the glass has rebuilt its refraction maps for the
 *   new theme and their images have decoded (otherwise the panes were captured blank);
 * - the circle holds its full size until the transition is torn down.
 * Where view transitions don't exist, or motion is reduced, the theme just switches in place.
 */
export function setTheme(t: Theme, at?: { x: number; y: number }) {
  if (t === read() || busy) return
  const doc = document as Document & {
    startViewTransition?: (cb: () => Promise<void> | void) => { ready: Promise<void>; finished: Promise<void> }
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!doc.startViewTransition || reduce) return apply(t)
  busy = true
  const html = document.documentElement
  const x = at?.x ?? innerWidth / 2
  const y = at?.y ?? 0
  html.style.setProperty('--vt-x', `${x}px`)
  html.style.setProperty('--vt-y', `${y}px`)
  html.dataset.vt = 'circle'
  const end = () => {
    delete html.dataset.vt
    busy = false
  }
  const vt = doc.startViewTransition(async () => {
    apply(t)
    await new Promise((r) => setTimeout(r, 90))
  })
  vt.ready
    .then(() => {
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
      html.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        {
          duration: 820,
          easing: 'cubic-bezier(0.76, 0, 0.24, 1)',
          fill: 'forwards',
          pseudoElement: '::view-transition-new(root)',
        },
      )
    })
    .catch(() => {})
  vt.finished.then(end, end)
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
