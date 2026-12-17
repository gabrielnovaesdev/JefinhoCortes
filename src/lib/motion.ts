import { useEffect, useLayoutEffect, type RefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText)
gsap.defaults({ ease: 'expo.out', duration: 0.9 })

export { gsap, ScrollTrigger, SplitText }

export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  desktop: '(min-width: 961px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 960px) and (prefers-reduced-motion: no-preference)',
  fine: '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
}

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// ─── Intro gate ──────────────────────────────────────────────────────────────
// The liquid-glass logo reveal plays once per visit (not for reduced motion, not on a deep link).
// Hero entrances wait for it, so the page comes in as the glass lets go.
const decideIntro = () => {
  try {
    return !reduced() && !location.hash && !sessionStorage.getItem('jdc-intro')
  } catch {
    return false
  }
}
export const intro = { pending: decideIntro() }
const introWaiters = new Set<() => void>()
export function releaseIntro() {
  intro.pending = false
  try {
    sessionStorage.setItem('jdc-intro', '1')
  } catch {
    /* private mode */
  }
  introWaiters.forEach((f) => f())
  introWaiters.clear()
}
/** Runs `fn` now, or as soon as the intro lets go of the page. */
export function afterIntro(fn: () => void) {
  if (!intro.pending) fn()
  else introWaiters.add(fn)
  return () => introWaiters.delete(fn)
}

// ─── Smooth scroll ───────────────────────────────────────────────────────────
// Lenis drives the native scroll position, so ScrollTrigger, anchors and the glass engine
// all keep reading window.scrollY. Off for reduced motion and for touch (native momentum wins).
let lenis: Lenis | null = null
export function startSmoothScroll() {
  if (lenis || reduced() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
  lenis = new Lenis({ lerp: 0.105, anchors: { offset: -24 } })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis?.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}
/** Freezes the page under a modal (Lenis would otherwise keep scrolling it on wheel). */
export const lockScroll = (on: boolean) => (on ? lenis?.stop() : lenis?.start())

export const scrollToId = (id: string) => {
  const el = document.getElementById(id)
  // The section may not be mounted yet in the first second: the browser's own jump finds it later.
  if (!el) return void (location.hash = id)
  if (lenis) lenis.scrollTo(el, { offset: -24, duration: 1.4 })
  else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' })
}

/**
 * Sections are set up only as they come within a screen and a half of the viewport, so opening the
 * page does not split, measure and wire every section at once. One observer serves them all.
 */
type Wake = () => void
const sleepers = new Map<Element, Wake>()
let wakeGate: IntersectionObserver | null = null
function whenNear(el: Element, wake: Wake) {
  if (typeof IntersectionObserver === 'undefined') {
    wake()
    return () => {}
  }
  wakeGate ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        const w = sleepers.get(e.target)
        sleepers.delete(e.target)
        wakeGate!.unobserve(e.target)
        w?.()
      }
    },
    { rootMargin: '150% 0px' },
  )
  sleepers.set(el, wake)
  wakeGate.observe(el)
  return () => {
    if (sleepers.delete(el)) wakeGate?.unobserve(el)
  }
}

/**
 * Runs GSAP code scoped to a section with matchMedia, reverted on unmount.
 * `eager` builds at once (the first screen); everything else waits until it is near the viewport.
 */
export function useMotion(
  scope: RefObject<HTMLElement | null>,
  build: (mm: gsap.MatchMedia, root: HTMLElement) => void,
  deps: unknown[] = [],
  eager = false,
) {
  useLayoutEffect(() => {
    const root = scope.current
    if (!root) return
    let mm: gsap.MatchMedia | null = null
    const run = () => {
      mm = gsap.matchMedia(root)
      build(mm, root)
    }
    const stop = eager ? (run(), () => {}) : whenNear(root, run)
    return () => {
      stop()
      mm?.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/**
 * Mask reveal: each line of a headline slides up out of its own clipping mask, a short stagger, once.
 * Re-splits on resize (autoSplit) so the lines always match the layout.
 */
export function linesUp(
  el: Element,
  opts: {
    delay?: number
    scroll?: boolean
    stagger?: number
    start?: string
  } = {},
) {
  return SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    linesClass: 'ln',
    autoSplit: true,
    onSplit(self) {
      return gsap.from(self.lines, {
        yPercent: 108,
        duration: 1.15,
        stagger: opts.stagger ?? 0.09,
        delay: opts.delay ?? 0,
        ease: 'expo.out',
        scrollTrigger: opts.scroll === false ? undefined : { trigger: el, start: opts.start ?? 'top 88%', once: true },
      })
    },
  })
}

/**
 * Crossfade with blur, for content that swaps in place (a new case, a new lesson): the old state is
 * already gone, the new one resolves out of a short blur. Never pass anything that holds glass:
 * a filter on a glass ancestor breaks the refraction.
 */
export function blurIn(targets: gsap.TweenTarget, opts: { stagger?: number; y?: number } = {}) {
  return gsap.fromTo(
    targets,
    { autoAlpha: 0, filter: 'blur(8px)', y: opts.y ?? 6 },
    {
      autoAlpha: 1,
      filter: 'blur(0px)',
      y: 0,
      duration: 0.42,
      stagger: opts.stagger ?? 0.035,
      ease: 'power3.out',
      clearProps: 'filter,transform',
    },
  )
}

/**
 * Rubber band (iOS): past an edge the motion keeps following the finger, ever more reluctantly.
 * `over` is how far past the edge, `dim` the size of the track.
 */
export const rubber = (over: number, dim: number, c = 0.55) => Math.sign(over) * (1 - 1 / ((Math.abs(over) * c) / dim + 1)) * dim

/** Quiet fade-rise for supporting copy and controls. */
export function riseIn(targets: gsap.TweenTarget, trigger: Element, opts: { y?: number; stagger?: number; delay?: number; start?: string } = {}) {
  // fromTo, never from: a from-tween takes its end state from whatever the element shows when it is
  // built, and an element still hidden by an earlier run would then animate from hidden to hidden.
  return gsap.fromTo(targets, { y: opts.y ?? 22, autoAlpha: 0 }, {
    y: 0,
    autoAlpha: 1,
    duration: 0.9,
    stagger: opts.stagger ?? 0.06,
    delay: opts.delay ?? 0,
    ease: 'expo.out',
    scrollTrigger: { trigger, start: opts.start ?? 'top 86%', once: true },
  })
}

// ─── Felt hover ──────────────────────────────────────────────────────────────

/**
 * Magnetic pull: the element leans toward the pointer and its label leans a little further,
 * so the press target feels physical. Springs back on leave.
 */
/**
 * Card tilt with a light that follows the pointer (--mx/--my feed a radial highlight in CSS).
 * Bounded to a few degrees so it reads as weight, not as a gimmick.
 */
export function useTilt(ref: RefObject<HTMLElement | null>, max = 4) {
  useEffect(() => {
    const el = ref.current
    if (!el || !matchMedia(MQ.fine).matches) return
    // Chromium drops backdrop-filter inside 3D-transformed content, so a card that holds glass
    // drifts flat towards the pointer instead of tilting. It moves on the CSS `translate`
    // property, apart from the transform its entrance animation uses.
    const flat = Boolean(el.querySelector('[data-liquid-glass]'))
    const rx = flat ? null : gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'expo.out' })
    const ry = flat ? null : gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'expo.out' })
    // Keeps the stage-the-focus fade and scale of styles.css running alongside.
    if (flat) el.style.transition = 'translate 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s var(--ease), scale 0.6s var(--ease)'
    else gsap.set(el, { transformPerspective: 1100 })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width
      const py = (e.clientY - r.top) / r.height
      if (flat) el.style.translate = `${((px - 0.5) * max * 2).toFixed(2)}px ${((py - 0.5) * max * 2).toFixed(2)}px`
      else {
        ry!((px - 0.5) * max * 2)
        rx!(-(py - 0.5) * max * 2)
      }
      el.style.setProperty('--mx', `${px * 100}%`)
      el.style.setProperty('--my', `${py * 100}%`)
    }
    const leave = () => {
      if (flat) el.style.translate = ''
      else {
        rx!(0)
        ry!(0)
      }
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [ref, max])
}

if (import.meta.env.DEV) Object.assign(window, { gsap, ScrollTrigger })
