# JefinhoDoCorte · Ressecado Nunca Mais — landing page v3

React 19 + TypeScript + Vite + Tailwind v4, GSAP (ScrollTrigger/SplitText), Lenis (rolagem suave
no desktop) e o LiquidGlass "Tahoe" em `src/components/ui/`. Fontes: Funnel Display (títulos) e Funnel Sans
(texto), servidas pelo próprio site via Fontsource.

## Rodar

```
npm install
npm run dev        # http://localhost:5173
npm run build      # gera dist/ para publicar
npm run images     # regera public/media a partir de assets-src/ (AVIF + WebP; os originais ficam só na máquina, fora do Git)
```

## Antes de publicar (src/content.ts)

- `offer.checkoutUrl`: cole o link do checkout (hoje aponta para `#oferta`). Em modo dev a página
  avisa enquanto ele não estiver preenchido.
- `offer.priceFrom` ("de R$ 99,90"): só mantenha se esse preço for praticado de verdade (ex.: valor
  cheio depois do lançamento). Preço de referência inventado é publicidade enganosa pelo CDC.
  Vazio = some o riscado, o selo de desconto e o "de/por".
- `comparisons`: pares reais (crespo → nevou; cacheado → cachos definidos). Cada par vira um
  comparador, um embaixo do outro. `pos` alinha os rostos no quadro.
- `recipes`: as três receitas da seção "Cabelo de salão, conta de mercado", com preços da página 9
  do guia. O modo de usar fica de propósito só no PDF.
- Texto da FAQ "Como eu recebo?": confirme com a plataforma de pagamento.
- Página "Cada fio é diferente" do bônus Finalização tem imagens quebradas no próprio PDF
  (ficou fora da prévia; o card desse bônus usa uma capa tipográfica).

## Seções (ordem da página)

Hero (lente de vidro sobre o cacho) → faixa de casos + manifesto → O que você aprende (lista +
painel interativo) → Química (abas + foto anotada) → Antes e depois → Jefinho → Os três PDFs → Receitas (conta de mercado) →
Oferta → Dúvidas → Fechamento e rodapé. No celular, botão de compra flutuante.

## Vidro e tema

- Todo o vidro da página usa o LiquidGlass "Tahoe" (`src/components/ui/apple-tahoe-liquid-glass-button.tsx`),
  por meio de `Glass`/`GlassButton` em `src/components/glass.tsx`. Refração de verdade no Chrome/Edge;
  no Safari e no Firefox ele vira vidro fosco (o botão de compra fica sólido).
- `tone="dark"` é para vidro sobre foto (lê igual nos dois temas); sem `tone`, ele segue o tema.
- Modo claro/escuro: toggle de água no header (`src/components/ui/liquid-glass-toggle.tsx`), escolha
  salva no navegador. Escuro é o padrão. Cores do tema claro em `html:not(.dark)` no topo do styles.css.

## Imagens geradas

Regra: nenhuma pessoa gerada por IA. Gente na página é sempre foto real de cliente do Jefinho.
As imagens geradas (ChatGPT e Gemini) são só fios, texturas, objetos e cenário:

- `hero-fundo.jpg`: barbearia à noite desfocada, fundo do hero (Gemini).
- `hero-jefinho.png`: recorte de uma foto real do Jefinho (Instagram @jefinhodocortee, fundo removido com rembg), camada da frente do hero.
- `fio-nevou`, `fio-reflexo`, `fio-liso/ondulado/cacheado/crespo`: fios vistos de perto (química e tipos de fio).
- `cuidado-hid/nut/rec`: texturas de babosa, óleo e máscara (cards do cronograma).
- `finalizacao-kit`: capa do bônus Finalizando. `oferta-ingredientes`: fundo da oferta. `fios-onda`: cartão final.

Fotos reais do Instagram @jefinhodocortee: `real-nevou-*` e `real-reflexo-*` formam o mural "Na cadeira do barbeiro" (lista `wall` em `src/content.ts`).

Para trocar, substitua o arquivo com o mesmo nome em `assets-src/` e rode `npm run images`.

## Onde mexer

- `src/sections/*` — uma seção por arquivo.
- `src/styles.css` — tokens (cores, tipografia, curvas) e estilos.
- `src/lib/motion.ts` — rolagem suave, revelações de título, botões magnéticos e tilt dos cards.
- Cliques em CTA disparam `cta-click` e `dataLayer.push({event:'cta_click'})` (src/main.tsx).
