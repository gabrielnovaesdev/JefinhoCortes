import type { Curl } from './components/HairGlyph'
// ─────────────────────────────────────────────────────────────────────────────
//  Conteúdo e configuração comercial da landing page.
//  Tudo que muda sem mexer no layout fica aqui.
// ─────────────────────────────────────────────────────────────────────────────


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

/** ID do Pixel da Meta (Gerenciador de Eventos). Vazio = pixel desligado. */
export const metaPixelId = '1166462162411339'

/** Botão de suporte no canto da tela: o mini chat e a conversa que ele abre no WhatsApp. */
export const support = {
  /** Só números, com 55 e DDD. */
  whatsapp: '5521990459736',
  /** Foto quadrada do Jefinho no topo do chat. */
  photo: '/media/jefinho-suporte.webp',
  messages: ['Oi! Ficou com alguma dúvida sobre o guia?', 'Me chama no WhatsApp que eu te ajudo por lá.'],
  /** Texto que já aparece escrito quando a conversa abre. */
  prefilled: 'Oi, Jefinho! Vim pelo site e tenho uma dúvida sobre o guia Ressecado Nunca Mais.',
}

/** "1 página", "12 páginas". */

export type Photo = { src: string; alt: string; w: number; h: number; pos?: string }

/** Fotografias do cliente (geradas por `npm run images` em public/media). */
export const photos = {
  platinado: { src: 'platinado', alt: 'Cliente sorrindo com o cabelo curto platinado, o famoso nevou', w: 1086, h: 1448, pos: '50% 30%' },
  crespo: { src: 'crespo', alt: 'Cliente de frente, com cabelo crespo curto, na cadeira da barbearia', w: 1086, h: 1448, pos: '50% 30%' },
  jefinho: {
    src: 'jefinho-cliente',
    alt: 'Jefinho, de cabelo cacheado e camisa rubro-negra, atrás de um cliente na cadeira',
    w: 1086,
    h: 1448,
    pos: '50% 25%',
  },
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
  sumario: { src: 'pagina-sumario', alt: 'O que você aprende no guia Ressecado Nunca Mais: oito partes, do diagnóstico à finalização', w: 1450, h: 981 },
  tipos: { src: 'pagina-tipos', alt: 'Os 4 tipos de cabelo masculino, do bônus Descobrindo Meu Tipo de Cabelo', w: 1450, h: 816 },
}

// Na ordem e numeração dos próprios PDFs (o guia chama Finalizando de Bônus 1).
export const guides = [
  {
    title: 'Ressecado Nunca Mais',
    kind: 'Guia principal',
    note: 'Receitas caseiras pra cada tipo de cabelo, 4 cronogramas capilares e os produtos baratos que salvam.',
  },
  {
    title: 'Finalizando Meu Cabelo',
    kind: 'Bônus exclusivo',
    note: 'Fitagem, dedoliss e amassar: a finalização do seu tipo, mais o modo turbo pros dias de pressa.',
  },
  {
    title: 'Descobrindo Meu Tipo de Cabelo',
    kind: 'Bônus exclusivo',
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
    id: 'nevou',
    label: 'Nevou',
    before: { ...photos.crespo, pos: '50% 10%' },
    after: { ...photos.platinado, alt: 'O mesmo cliente depois do nevou, cabelo curto platinado', pos: '50% 58%' },
    note: 'Nevou feito na cadeira do barbeiro',
    demo: false,
  },
  {
    id: 'reflexo',
    label: 'Reflexo',
    before: { src: 'reflexo-antes', alt: 'Antes: cliente de frente, com cabelo crespo curto e escuro, na barbearia', w: 864, h: 1152, pos: '50% 22%' },
    after: { src: 'reflexo-depois', alt: 'Depois: o mesmo cliente de perfil, com reflexo em bolinhas loiras no cabelo crespo', w: 800, h: 800, pos: '50% 50%' },
    note: 'Reflexo feito na cadeira do barbeiro',
    demo: false,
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
  /** The tab's picture: a photo, or for the hair types the curl drawn as strands. */
  thumb?: Photo
  curl?: Curl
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
/** The four clients of the hero, each over the barbershop (scripts/compose-types.mjs). */
const types = {
  liso: { src: 'tipo-liso', alt: 'Cabelo preto e liso visto de cima, com o redemoinho à mostra, na barbearia', w: 1024, h: 1536, pos: '50% 22%' },
  ondulado: { src: 'tipo-ondulado', alt: 'Cliente de perfil, com cabelo curto ondulado e barba, na barbearia', w: 1024, h: 1536, pos: '50% 22%' },
  cacheado: { src: 'tipo-cacheado', alt: 'Cachos definidos e brilhantes, com degradê na lateral, na barbearia', w: 1024, h: 1536, pos: '50% 22%' },
  crespo: { src: 'tipo-crespo', alt: 'Cliente de frente, com cabelo crespo curto e barba, na barbearia', w: 1024, h: 1536, pos: '50% 22%' },
} satisfies Record<string, Photo>

export const hairTypes: (ChemCase & { label: string })[] = [
  {
    id: 'liso',
    label: 'Liso',
    title: 'Liso',
    kicker: 'Tipo 1',
    diagnosis: 'Raiz oleosa, ponta seca.',
    text: 'No fio reto a oleosidade desce fácil e pesa na raiz, enquanto a ponta fica sem nada. O cuidado do liso é dar brilho e maciez sem deixar o cabelo murcho.',
    visual: types.liso,
    curl: 'liso',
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
    visual: types.ondulado,
    curl: 'ondulado',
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
    visual: types.cacheado,
    curl: 'cacheado',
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
    visual: types.crespo,
    curl: 'crespo',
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
    a: 'Na hora. Assim que o pagamento confirma, o acesso chega e você abre direto no celular, no tablet ou no computador.',
  },
  {
    q: 'E se eu não gostar?',
    a: 'Compra pela internet tem 7 dias de direito de arrependimento (art. 49 do Código de Defesa do Consumidor). Pede o reembolso nesse prazo e o dinheiro volta pra você.',
  },
  {
    q: 'É um aplicativo?',
    a: 'Não precisa baixar nada. Abre direto no celular e fica com você pra consultar sempre que precisar.',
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
