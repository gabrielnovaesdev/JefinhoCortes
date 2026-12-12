import { useEffect, useRef, useState, type RefObject } from 'react'
import { Glass, GlassButton } from '../components/glass'
import { Icon, Img, Pill } from '../components/ui'
import { guides, pages, pagesLabel } from '../content'
import { blurIn, gsap, lockScroll, scrollToId } from '../lib/motion'

const list = [
  { page: pages.sumario, caption: 'Ressecado Nunca Mais · Sumário' },
  { page: pages.tipos, caption: 'Bônus 02 · Descobrindo Meu Tipo de Cabelo' },
]

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Transform that lays the pane over the element it was opened from (FLIP "first" frame). */
function fromRect(pane: HTMLElement, origin: Element | null) {
  const to = pane.getBoundingClientRect()
  const from = origin?.getBoundingClientRect()
  if (!from || !from.width) return { x: 0, y: 40, scaleX: 0.94, scaleY: 0.94 }
  return {
    x: from.left + from.width / 2 - (to.left + to.width / 2),
    y: from.top + from.height / 2 - (to.top + to.height / 2),
    scaleX: from.width / to.width,
    scaleY: from.height / to.height,
  }
}

/**
 * Native modal <dialog> (focus trap, Esc, inert page) with a liquid glass pane.
 * It expands out of the button or card that opened it and folds back into it on close,
 * so the visitor never loses track of where the pages came from.
 */
export function Preview({ open, onOpenChange, origin }: { open: boolean; onOpenChange: (o: boolean) => void; origin?: RefObject<Element | null> }) {
  const ref = useRef<HTMLDialogElement>(null)
  const pane = useRef<HTMLDivElement>(null)
  const [i, set] = useState(0)
  const step = (d: number) => set((n) => (n + d + list.length) % list.length)
  const cur = list[i]
  const first = useRef(true)

  useEffect(() => {
    const d = ref.current
    const p = pane.current
    if (!d || !p) return
    if (open && !d.open) {
      d.showModal()
      lockScroll(true)
      if (reduced()) return
      gsap.killTweensOf([p, d])
      gsap.fromTo(d, { '--veil': 0 }, { '--veil': 1, duration: 0.45, ease: 'power2.out' })
      gsap.fromTo(
        p,
        { ...fromRect(p, origin?.current ?? null), autoAlpha: 0.35 },
        {
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          autoAlpha: 1,
          duration: 0.62,
          ease: 'expo.out',
          clearProps: 'transform',
        },
      )
      gsap.fromTo(p.children, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, delay: 0.2, stagger: 0.03 })
    }
    if (!open && d.open) {
      const done = () => {
        d.close()
        lockScroll(false)
      }
      if (reduced()) return done()
      gsap.killTweensOf([p, d])
      gsap.to(p.children, { autoAlpha: 0, duration: 0.15 })
      gsap.to(d, { '--veil': 0, duration: 0.4, ease: 'power2.in' })
      gsap.to(p, {
        ...fromRect(p, origin?.current ?? null),
        autoAlpha: 0,
        duration: 0.42,
        ease: 'expo.in',
        onComplete: () => {
          gsap.set([p, p.children], { clearProps: 'all' })
          done()
        },
      })
    }
  }, [open, origin])

  // Page change: the new spread resolves out of a short blur instead of popping in.
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const img = pane.current?.querySelector('.preview-page picture')
    if (img && !reduced()) blurIn(img, { y: 0 })
  }, [i])

  return (
    <dialog
      ref={ref}
      className="preview"
      aria-labelledby="preview-title"
      aria-describedby="preview-desc"
      onCancel={(e) => {
        // Esc: let the pane fold back instead of vanishing.
        e.preventDefault()
        onOpenChange(false)
      }}
      onClose={() => onOpenChange(false)}
      onClick={(e) => e.target === ref.current && onOpenChange(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
    >
      <Glass ref={pane} tone="dark" material="regular" refraction={40} radius={28} className="preview-pane" shadow="0 60px 120px -40px rgb(0 0 0 / 0.9)">
        <h2 id="preview-title">Uma espiada no guia</h2>
        <p id="preview-desc">Páginas reais dos PDFs. O pacote completo tem {pagesLabel(guides.reduce((n, g) => n + g.pages, 0))}.</p>
        <div className="preview-page">
          <Img photo={cur.page} page sizes="(max-width: 960px) 94vw, 920px" />
        </div>
        <div className="preview-nav">
          <GlassButton tone="dark" interactive size="icon" radius={999} aria-label="Página anterior" onClick={() => step(-1)}>
            <Icon n="left" />
          </GlassButton>
          <span aria-live="polite">
            {i + 1} / {list.length} · {cur.caption}
          </span>
          <GlassButton tone="dark" interactive size="icon" radius={999} aria-label="Próxima página" onClick={() => step(1)}>
            <Icon n="right" />
          </GlassButton>
        </div>
        <div className="preview-foot">
          <Pill variant="dark" icon={null} onClick={() => onOpenChange(false)}>
            Fechar
          </Pill>
          <Pill
            cta="preview"
            onClick={() => {
              onOpenChange(false)
              setTimeout(() => scrollToId('oferta'), 60)
            }}
          >
            Quero o guia
          </Pill>
        </div>
      </Glass>
    </dialog>
  )
}
