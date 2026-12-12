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
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: -24, duration: 1.4 })
  else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' })
}

/** Runs GSAP code scoped to a section with matchMedia, reverted on unmount. */
export function useMotion(scope: RefObject<HTMLElement | null>, build: (mm: gsap.MatchMedia, root: HTMLElement) => void, deps: unknown[] = []) {
  useLayoutEffect(() => {
    const root = scope.current
    if (!root) return
    const mm = gsap.matchMedia(root)
    build(mm, root)
    return () => mm.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/**
 * Headline entrance: each word rises out of a soft blur, a short stagger, once.
 * The text is visible by default; the tween only runs when motion is allowed.
 */
export function wordsUp(el: Element, opts: { delay?: number; scroll?: boolean; stagger?: number; start?: string } = {}) {
  return SplitText.create(el, {
    type: 'words',
    wordsClass: 'w',
    autoSplit: true,
    onSplit(self) {
      return gsap.from(self.words, {
        yPercent: 40,
        opacity: 0,
        filter: 'blur(10px)',
        duration: 1.1,
        stagger: opts.stagger ?? 0.045,
        delay: opts.delay ?? 0,
        ease: 'expo.out',
        clearProps: 'filter',
        scrollTrigger: opts.scroll === false ? undefined : { trigger: el, start: opts.start ?? 'top 85%', once: true },
      })
    },
  })
}

/** Quiet fade-rise for supporting copy and controls. */
export function riseIn(targets: gsap.TweenTarget, trigger: Element, opts: { y?: number; stagger?: number; delay?: number; start?: string } = {}) {
  return gsap.from(targets, {
    y: opts.y ?? 22,
    autoAlpha: 0,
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
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'expo.out' })
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'expo.out' })
    gsap.set(el, { transformPerspective: 1100 })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width
      const py = (e.clientY - r.top) / r.height
      ry((px - 0.5) * max * 2)
      rx(-(py - 0.5) * max * 2)
      el.style.setProperty('--mx', `${px * 100}%`)
      el.style.setProperty('--my', `${py * 100}%`)
    }
    const leave = () => {
      rx(0)
      ry(0)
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
