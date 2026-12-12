import { useEffect, useRef, useState } from 'react'
import { Glass, GlassButton } from '../components/glass'
import { Icon, Img, Pill } from '../components/ui'
import { pages } from '../content'
import { lockScroll, scrollToId } from '../lib/motion'

const list = [
  { page: pages.sumario, caption: 'Ressecado Nunca Mais · Sumário' },
  { page: pages.tipos, caption: 'Bônus 02 · Descobrindo Meu Tipo de Cabelo' },
]

/** Native modal <dialog> (focus trap, Esc, inert page) with a liquid glass pane. */
export function Preview({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [i, set] = useState(0)
  const step = (d: number) => set((n) => (n + d + list.length) % list.length)
  const cur = list[i]

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
    lockScroll(open)
  }, [open])

  return (
    <dialog
      ref={ref}
      className="preview"
      aria-labelledby="preview-title"
      aria-describedby="preview-desc"
      onClose={() => onOpenChange(false)}
      onClick={(e) => e.target === ref.current && onOpenChange(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
    >
      <Glass tone="dark" material="regular" refraction={40} radius={28} className="preview-pane" shadow="0 60px 120px -40px rgb(0 0 0 / 0.9)">
        <h2 id="preview-title">Uma espiada no guia</h2>
        <p id="preview-desc">Páginas reais dos PDFs. O pacote completo tem 32 páginas.</p>
        <div className="preview-page">
          <div key={i} className="swap-in" style={{ width: '100%' }}>
            <Img photo={cur.page} page sizes="(max-width: 960px) 94vw, 920px" />
          </div>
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
