import { useEffect, useRef, useState } from 'react'

// A cinematic loop ("nevou": snow falls on dark hair and turns it platinum, then the care seals it),
// made with HyperFrames/Remotion from the site's renders and real client photos.
const film = {
  desktop: {
    mp4: '/media/hero-desktop.mp4?v=2',
    webm: '/media/hero-desktop.webm?v=2',
    poster: '/media/hero-poster-desktop.jpg?v=2',
  },
  mobile: {
    mp4: '/media/hero-mobile.mp4?v=2',
    webm: '/media/hero-mobile.webm?v=2',
    poster: '/media/hero-poster-mobile.jpg?v=2',
  },
}

/** Plays only while on screen, never for reduced motion; the phone gets its own portrait cut. */
export function NevouFilm({ className }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [cut, setCut] = useState<typeof film.desktop | null>(null)
  useEffect(() => {
    const mq = matchMedia('(max-width: 960px)')
    const pick = () => setCut(mq.matches ? film.mobile : film.desktop)
    pick()
    mq.addEventListener('change', pick)
    return () => mq.removeEventListener('change', pick)
  }, [])
  useEffect(() => {
    const v = ref.current
    if (!v || !cut) return
    v.load()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return v.pause()
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.15 })
    io.observe(v)
    return () => io.disconnect()
  }, [cut])
  if (!cut) return null
  return (
    <video ref={ref} className={className} poster={cut.poster} muted loop playsInline preload="metadata" aria-hidden>
      <source src={cut.webm} type="video/webm" />
      <source src={cut.mp4} type="video/mp4" />
    </video>
  )
}
