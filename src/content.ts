// ─────────────────────────────────────────────────────────────────────────────
//  Conteúdo e configuração comercial da landing page.
//  Tudo que muda sem mexer no layout fica aqui.
// ─────────────────────────────────────────────────────────────────────────────

import { applyMin, applyWorst } from './content.worst'

/** ⚠ Antes de publicar: preço real e URL do checkout (Hotmart, Kiwify, Eduzz…). */
export const offer = {
  product: 'Ressecado Nunca Mais',
  price: '29,90',
  /**
   * Preço "de", riscado ao lado do preço atual. Deixe vazio para não exibir.
   * ⚠ Pelo Código de Defesa do Consumidor, o preço "de" precisa ter sido praticado de verdade
   * (ex.: o valor cheio fora do lançamento). Preço de referência inventado é publicidade enganosa.
   */
  priceFrom: '99,90',
  checkoutUrl: 'https://pay.kiwify.com.br/M8dmlxX',
  /** Enquanto for true, o servidor de desenvolvimento mostra o aviso de preço ilustrativo no card da oferta. */
  priceIsDraft: true,
}

export const brand = {
  name: 'JefinhoDoCorte',
  handle: '@jefinhodocortee',
}

/** "1 página", "12 páginas". */
export const pagesLabel = (n: number) => `${n} ${n === 1 ? 'página' : 'páginas'}`

export type Photo = { src: string; alt: string; w: number; h: number; pos?: string }

/** Fotografias do cliente (geradas por `npm run images` em public/media). */
export const photos = {
  cachos: {
    src: 'cachos-definidos',
    alt: 'Cachos definidos e brilhantes, com degradê na lateral, em frente a um muro grafitado',
    w: 1232,
    h: 1277,
    pos: '58% 30%',
  },
  platinado: { src: 'platinado', alt: 'Cliente sorrindo com o cabelo curto platinado, o famoso nevou', w: 1086, h: 1448, pos: '50% 30%' },
  ondulado: { src: 'ondulado', alt: 'Cabelo curto ondulado, molhado e finalizado, visto de perfil', w: 1086, h: 1448, pos: '50% 35%' },
  crespo: { src: 'crespo', alt: 'Cliente de frente, com cabelo crespo curto, na cadeira da barbearia', w: 1086, h: 1448, pos: '50% 30%' },
  jefinho: {
    src: 'jefinho-cliente',
    alt: 'Jefinho, de cabelo cacheado e camisa rubro-negra, atrás de um cliente na cadeira',
    w: 1086,
    h: 1448,
    pos: '50% 25%',
  },
  liso: { src: 'liso-topo', alt: 'Cabelo preto e liso visto de cima, com brilho depois do tratamento', w: 960, h: 1280, pos: '55% 50%' },
  receita: {
    src: 'receita-maizena',
    alt: 'Jefinho despejando maizena na tampa de um pote de creme de tratamento que o cliente segura',
    w: 960,
    h: 1280,
    pos: '50% 40%',
  },
  cacheadoAntes: {
    src: 'cacheado-antes',
    alt: 'Cliente de frente com cachos longos, volumosos e sem definição, com Jefinho atrás',
    w: 960,
    h: 1280,
    pos: '50% 50%',
  },
  /** Miniatura do pós-reflexo: reflexo em pontos bem visível no topo da cabeça. */
  reflexoPontos: { src: 'real-reflexo-barba', alt: 'Cliente de barba com reflexo em pontos loiros no cabelo crespo', w: 1080, h: 1350, pos: '50% 8%' },
  reflexo: { src: 'reflexo-cachos', alt: 'Cliente com cachos volumosos e reflexos dourados, com Jefinho ao fundo', w: 960, h: 1280, pos: '50% 35%' },
} satisfies Record<string, Photo>

/** Páginas reais do guia (capturas dos PDFs). */
export const pages = {
  sumario: { src: 'pagina-sumario', alt: 'Página do sumário do guia Ressecado Nunca Mais, com oito capítulos', w: 1450, h: 981 },
  tipos: { src: 'pagina-tipos', alt: 'Página "Os 4 tipos de cabelo masculino" do bônus Descobrindo Meu Tipo de Cabelo', w: 1450, h: 816 },
}

// Na ordem e numeração dos próprios PDFs (o guia chama Finalizando de Bônus 1).
export const guides = [
  {
    title: 'Ressecado Nunca Mais',
    kind: 'Guia principal',
    pages: 12,
    note: 'Receitas caseiras pra cada tipo de cabelo, 4 cronogramas capilares e os produtos baratos que salvam.',
  },
  {
    title: 'Finalizando Meu Cabelo',
    kind: 'Bônus 01',
    pages: 10,
    note: 'Fitagem, dedoliss e amassar: a finalização do seu tipo, mais o modo turbo pros dias de pressa.',
  },
  {
    title: 'Descobrindo Meu Tipo de Cabelo',
    kind: 'Bônus 02',
    pages: 10,
    note: 'O teste em 3 passos e o teste do encolhimento pra saber se o seu fio é tipo 1, 2, 3 ou 4.',
  },
]

/**
 * Antes e depois: pares reais do mesmo cliente.
 * `pos` alinha o rosto das duas fotos no quadro (o "depois" foi tirado de outro ângulo).
 * Para um par ilustrativo, ponha `demo: true` e o selo "Fotos ilustrativas" aparece.
 */
export const comparisons = [
  {
    id: 'cachos',
    label: 'Cachos',
    before: { ...photos.cacheadoAntes, pos: '50% 45%' },
    after: { ...photos.cachos, alt: 'Depois: cachos curtos definidos e brilhantes, com degradê na lateral', pos: '50% 50%' },
    note: 'Corte com degradê e cacho definido mecha por mecha',
    demo: false,
  },
  {
    id: 'nevou',
    label: 'Nevou',
    before: { ...photos.crespo, pos: '50% 10%' },
    after: { ...photos.platinado, alt: 'O mesmo cliente depois do nevou, cabelo curto platinado', pos: '50% 58%' },
    note: 'Nevou feito na cadeira do barbeiro',
    demo: false,
  },
]

/** Mural "Na cadeira do barbeiro": resultados reais de clientes, tirados do Instagram @jefinhodocortee. */
export const wall: (Photo & { tag: 'Nevou' | 'Reflexo' })[] = [
  { src: 'real-nevou-perfil', alt: 'Cliente de perfil com o cabelo curto todo platinado', w: 1080, h: 1350, tag: 'Nevou' },
  { src: 'real-reflexo-barba', alt: 'Cliente de barba com reflexo em pontos loiros no cabelo crespo', w: 1080, h: 1350, tag: 'Reflexo' },
  { src: 'real-reflexo-cachos', alt: 'Cliente de perfil com cachos longos e reflexo dourado', w: 1080, h: 1350, tag: 'Reflexo' },
  { src: 'real-nevou-sorriso', alt: 'Cliente sorrindo na cadeira com o cabelo crespo platinado', w: 1080, h: 1350, tag: 'Nevou' },
  { src: 'real-reflexo-listras', alt: 'Menino com reflexo em listras e degradê baixo', w: 1080, h: 1350, tag: 'Reflexo' },
  { src: 'real-reflexo-joinha', alt: 'Cliente fazendo joinha, com reflexo em pontos no topo', w: 1080, h: 1350, tag: 'Reflexo' },
  {
    src: 'real-reflexo-rubro',
    alt: 'Cliente de camisa rubro-negra com reflexo em pontos e risco na lateral',
    w: 1440,
    h: 1800,
    pos: '50% 30%',
    tag: 'Reflexo',
  },
]

/** One tab of a care panel: a hair type, or a chemical process. */
export type ChemCase = {
  id: string
  title: string
  kicker: string
  diagnosis: string
  text: string
  visual: Photo
  thumb: Photo
  /** Points annotated on the visual (only on the strand renders). */
  marks: { x: number; y: number; label: string }[]
  /** How the hair tells you it needs care. */
  signs: string[]
  /** What the guide has for this case: real recipes and routines from the PDFs. */
  guide: string[]
  avoid: string
}

/** Visuals generated for the site (render of the strand up close). Not client photos. */
export const renders = {
  nevou: {
    src: 'fio-nevou',
    alt: 'Dois fios vistos de perto: em cima o fio natural escuro, com a cutícula fechada; embaixo o mesmo fio descolorido, claro, com a cutícula aberta e a ponta desfiada',
    w: 1536,
    h: 1024,
    pos: '50% 50%',
  },
  reflexo: {
    src: 'fio-reflexo',
    alt: 'Mecha de cabelo escuro cacheado vista de perto, com fios de reflexo loiro mais ressecados e arrepiados que os fios naturais',
    w: 1536,
    h: 1024,
    pos: '50% 50%',
  },
} satisfies Record<string, Photo>

// O guia ensina o cuidado em casa DEPOIS da química. Ele não ensina a fazer nevou nem reflexo.
export const chemistry: ChemCase[] = [
  {
    id: 'nevou',
    title: 'Pós-nevou',
    kicker: 'Platinado',
    diagnosis: 'O nevou tira o pigmento e abre o fio.',
    text: 'Pra clarear, o descolorante passa pela cutícula e leva o pigmento. O fio sai mais leve, poroso e sem a proteção de antes. Nas primeiras semanas ele precisa de proteína de volta, e é isso que o guia te ensina a repor em casa.',
    visual: renders.nevou,
    thumb: photos.platinado,
    marks: [
      { x: 16, y: 30, label: 'Natural: cutícula fechada' },
      { x: 14, y: 66, label: 'Descolorido: cutícula aberta' },
      { x: 88, y: 70, label: 'Ponta abrindo' },
    ],
    signs: ['Estica molhado e não volta: falta proteína', 'Seca rápido e fica áspero: está poroso', 'Ponta branca, fina e quebrando'],
    guide: [
      'Cronograma com foco em reconstrução, 4 semanas',
      'Reconstrução com Neutrox e queratina líquida, cerca de R$ 2 por vez',
      'Leave-in antes de praia e piscina, onde cloro e sal ressecam',
    ],
    avoid: 'Água quente e dormir com o cabelo molhado.',
  },
  {
    id: 'reflexo',
    title: 'Pós-reflexo',
    kicker: 'Mechas',
    diagnosis: 'A mecha clara resseca primeiro.',
    text: 'No reflexo só as mechas passam pelo descolorante, então o cabelo fica com duas texturas. Se você trata tudo igual, a raiz fica oleosa e a mecha continua seca. O guia mostra onde vai cada coisa.',
    visual: renders.reflexo,
    thumb: photos.reflexoPontos,
    marks: [
      { x: 36, y: 40, label: 'Reflexo: aberto e seco' },
      { x: 62, y: 60, label: 'Fio natural: fechado' },
    ],
    signs: ['Mecha clara áspera, o resto macio', 'Frizz só onde tem reflexo', 'Ponta da mecha abrindo antes do resto'],
    guide: [
      'Máscara do comprimento às pontas, sem passar na raiz',
      'Umectação com óleo de cozinha, menos de R$ 0,50 por vez',
      'Lavar com água morna ou fria, que ajuda a fechar a cutícula',
    ],
    avoid: 'Máscara pesada na raiz, que não passou pela química.',
  },
]

// O foco da página: o guia trata os 4 tipos. A landing conta o porquê e o que tem no guia, nunca a receita inteira.
export const hairTypes: (ChemCase & { label: string })[] = [
  {
    id: 'liso',
    label: 'Liso',
    title: 'Liso',
    kicker: 'Tipo 1',
    diagnosis: 'Raiz oleosa, ponta seca.',
    text: 'No fio reto a oleosidade desce fácil e pesa na raiz, enquanto a ponta fica sem nada. O cuidado do liso é dar brilho e maciez sem deixar o cabelo murcho.',
    visual: photos.liso,
    thumb: photos.liso,
    marks: [],
    signs: ['Raiz oleosa já no segundo dia', 'Ponta áspera e sem brilho', 'Fica murcho com creme pesado'],
    guide: ['Duas receitas caseiras feitas pro liso', 'Onde passar o produto e onde não passar', 'Cronograma pra fio opaco e sem vida'],
    avoid: 'Máscara na raiz e lavar com água muito quente.',
  },
  {
    id: 'ondulado',
    label: 'Ondulado',
    title: 'Ondulado',
    kicker: 'Tipo 2',
    diagnosis: 'Pesou, a onda some. Secou, vira frizz.',
    text: 'O ondulado vive no meio do caminho: produto demais desmancha o S, produto de menos arma o cabelo. O guia mostra como hidratar e definir sem tirar a leveza.',
    visual: photos.ondulado,
    thumb: photos.ondulado,
    marks: [],
    signs: ['A onda some no meio do dia', 'Frizz em dia úmido', 'Raiz lisa e ponta armada'],
    guide: ['Duas receitas caseiras feitas pro ondulado', 'A finalização que define sem pesar (bônus)', 'Cronograma pra frizz e falta de definição'],
    avoid: 'Creme pesado e pentear o cabelo seco.',
  },
  {
    id: 'cacheado',
    label: 'Cacheado',
    title: 'Cacheado',
    kicker: 'Tipo 3',
    diagnosis: 'Cacho seco perde a definição.',
    text: 'Quanto mais curva, mais difícil a oleosidade natural chegar até a ponta. O cacho precisa de umectação e hidratação na frequência certa pra continuar definido e não embaraçar.',
    visual: photos.cachos,
    thumb: photos.cachos,
    marks: [],
    signs: ['Embaraça fácil', 'O cacho abre e vira só volume', 'Ponta ressecada e espigada'],
    guide: ['Duas receitas caseiras feitas pro cacheado', 'Fitagem mecha por mecha (bônus)', 'Cronograma de nutrição pra cachos e crespos'],
    avoid: 'Desembaraçar seco e dormir com o cabelo molhado.',
  },
  {
    id: 'crespo',
    label: 'Crespo',
    title: 'Crespo',
    kicker: 'Tipo 4',
    diagnosis: 'É o fio que mais resseca.',
    text: 'A curva fechada em espiral segura a oleosidade perto da raiz, e o comprimento fica com sede. Hidratar e nutrir é o que deixa o crespo macio, com brilho e sem quebrar.',
    visual: photos.crespo,
    thumb: photos.crespo,
    marks: [],
    signs: ['Áspero mesmo depois de lavar', 'Quebra quando penteia', 'Encolhe e parece menor do que é'],
    guide: ['Duas receitas caseiras feitas pro crespo', 'Umectação com óleo de cozinha, menos de R$ 0,50', 'Cronograma de nutrição pra cachos e crespos'],
    avoid: 'Pente fino e água quente.',
  },
]

/** Semana 1 de cada cronograma do guia (página 6). As semanas 2 a 4 ficam no PDF. */
export const routines = [
  { id: 'opaco', label: 'Opaco', focus: 'Cronograma com foco em hidratação', week: ['Hidratação', 'Hidratação', 'Nutrição'] },
  { id: 'frizz', label: 'Frizz', focus: 'Cronograma com foco em nutrição', week: ['Nutrição', 'Hidratação', 'Nutrição'] },
  { id: 'quebra', label: 'Quebra', focus: 'Cronograma com foco em reconstrução', week: ['Nutrição', 'Hidratação', 'Reconstrução'] },
  { id: 'embaraca', label: 'Embaraça', focus: 'Cronograma de nutrição pra crespos e cacheados', week: ['Nutrição', 'Nutrição', 'Hidratação'] },
]

/** Três receitas do guia com o custo por aplicação calculado no próprio PDF (página 9). O modo de usar fica no guia. */
export const recipes = [
  {
    name: 'Umectação com óleo de cozinha',
    for: 'Ressecamento severo e frizz',
    items: [['Óleo de girassol, 900 ml', '8,00']],
    perUse: 'menos de R$ 0,50',
  },
  {
    name: 'Hidratação rápida',
    for: 'Fio opaco, sem maciez',
    items: [
      ['Creme Yamasterol, 200 g', '7,00'],
      ['Glicerina bidestilada, 100 ml', '6,00'],
    ],
    perUse: 'menos de R$ 1,00',
  },
  {
    name: 'Reconstrução simples',
    for: 'Fio quebrando, pós-química',
    items: [
      ['Creme Neutrox, 300 ml', '9,00'],
      ['Queratina líquida', '12,00'],
    ],
    perUse: 'cerca de R$ 2,00',
  },
]

export const faq = [
  {
    q: 'Serve pro meu tipo de cabelo?',
    a: 'Serve. O guia tem receitas separadas pra cabelo liso, ondulado, cacheado e crespo, e cronogramas escolhidos pelo que o seu fio está sentindo. Se você ainda não sabe a sua curvatura, o bônus Descobrindo Meu Tipo de Cabelo te ajuda a descobrir.',
  },
  {
    q: 'Preciso comprar produto caro?',
    a: 'Não. Os produtos-base do guia custam entre R$ 6 e R$ 12 no mercado ou na farmácia, e cada receita vem com o preço de cada ingrediente.',
  },
  {
    q: 'Em quanto tempo eu vejo diferença?',
    a: 'Cada cronograma do guia é montado pra 4 semanas, com três cuidados por semana. A ideia é seguir as 4, observar como o fio responde e ajustar.',
  },
  {
    q: 'Fiz nevou ou reflexo. Serve pra mim?',
    a: 'Serve. O guia tem o cronograma com foco em reconstrução, feito pra fio que passou por química e ficou elástico ou quebradiço. Ele não ensina a fazer a química: isso é na barbearia.',
  },
  {
    q: 'Como eu recebo?',
    a: 'São três arquivos em PDF. Depois da confirmação do pagamento, você recebe o acesso pela plataforma de compra e lê no celular, no tablet ou no computador.',
  },
  {
    q: 'E se eu não gostar?',
    a: 'Compra pela internet tem 7 dias de direito de arrependimento (art. 49 do Código de Defesa do Consumidor). Pede o reembolso pela plataforma de compra dentro desse prazo.',
  },
  {
    q: 'É um aplicativo?',
    a: 'Não. É um guia digital em PDF, organizado por capítulos, pra consultar sempre que precisar. Não precisa instalar nada.',
  },
]

/** O que o guia ensina: cada item abre um painel visual. */
export const lessons = [
  {
    id: 'cronograma',
    title: 'Montar o seu cronograma capilar',
    text: 'Quatro cronogramas de 4 semanas. Você escolhe pelo que o fio está sentindo e segue hidratação, nutrição e reconstrução na ordem certa.',
  },
  {
    id: 'receitas',
    title: 'Receitas pro seu tipo de fio',
    text: 'Receitas separadas pra liso, ondulado, cacheado e crespo, mais três segredos de salão. Tudo com ingrediente de mercado, medida, tempo de pausa e preço.',
  },
  {
    id: 'curvatura',
    title: 'Descobrir a curvatura real',
    text: 'O ressecamento esconde a forma de verdade do fio, e aí você compra o produto errado. O guia mostra como enxergar a sua, e o bônus aprofunda com um teste.',
  },
  {
    id: 'finalizar',
    title: 'Finalizar mecha por mecha',
    text: 'Topo, laterais e nuca têm texturas diferentes na mesma cabeça. Você aprende a acertar cada área e a técnica certa pro seu tipo.',
  },
]

// DEV ONLY: ?data=worst / ?data=min swaps in the stress-test content (src/content.worst.ts).
// The branch is dead code in the production build.
if (import.meta.env.DEV) {
  const mode = new URLSearchParams(location.search).get('data')
  const all = { offer, brand, guides, comparisons, wall, chemistry, hairTypes, routines, recipes, faq, lessons }
  if (mode === 'worst') applyWorst(all)
  if (mode === 'min') applyMin(all)
}
