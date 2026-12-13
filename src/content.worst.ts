// ─────────────────────────────────────────────────────────────────────────────
//  DEV ONLY. Worst-case content for stress-testing the layout (break-ui).
//  Pick it with ?data=worst or ?data=min on the dev server; the switch at the bottom of the
//  page flips between them. Never loaded in production (see the end of content.ts).
//  Every value is something the client could realistically type into content.ts.
// ─────────────────────────────────────────────────────────────────────────────
import type { brand, chemistry, comparisons, faq, guides, hairTypes, lessons, offer, recipes, routines, wall } from './content'

type Content = {
  offer: typeof offer
  brand: typeof brand
  guides: typeof guides
  comparisons: typeof comparisons
  wall: typeof wall
  chemistry: typeof chemistry
  hairTypes: typeof hairTypes
  routines: typeof routines
  recipes: typeof recipes
  faq: typeof faq
  lessons: typeof lessons
}

/** Long but plausible: a price rise, a longer product name, a renamed brand, longer copy. */
export function applyWorst(c: Content) {
  Object.assign(c.offer, {
    product: 'Ressecado Nunca Mais: Tratamento Completo Pós-Química',
    price: '1.299,90',
    priceFrom: '12.499,90',
  })
  Object.assign(c.brand, { name: 'JefinhoDoCorte Barbearia' })

  // Plurals at 1, the longest bonus title, a note that runs on.
  Object.assign(c.guides[0], { pages: 1, note: c.guides[0].note + ' Inclui também a tabela completa de produtos por faixa de preço, do mercado à farmácia.' })
  Object.assign(c.guides[1], { title: 'Finalizando Meu Cabelo Cacheado, Crespo e Ondulado', kind: 'Bônus 01 · Exclusivo da pré-venda' })
  Object.assign(c.guides[2], { title: 'Descobrindo Meu Tipo de Cabelo e a Porosidade do Fio', pages: 148 })

  Object.assign(c.comparisons[1], { note: 'Nevou global feito na cadeira do barbeiro, com matização prata e corte social degradê navalhado na lateral' })

  Object.assign(c.chemistry[0], {
    title: 'Pós-descoloração global',
    kicker: 'Platinado, nevou e luzes',
    diagnosis: 'A descoloração global tira todo o pigmento, abre a cutícula e deixa o fio poroso da raiz à ponta.',
  })
  c.chemistry[0].marks[0].label = 'Natural: cutícula fechada e alinhada'
  c.chemistry[0].marks[2].label = 'Ponta abrindo e quebrando'
  c.chemistry[1].signs.push('Mecha clara arrebentando quando penteia molhado, mesmo com creme de pentear')

  c.hairTypes[1].label = c.hairTypes[1].title = 'Ondulado (2C)'
  c.hairTypes[3].label = c.hairTypes[3].title = 'Crespo (4C)'
  c.routines[0].label = 'Opaco e sem vida'
  c.routines[3].label = 'Embaraça muito'
  c.routines[3].focus = 'Cronograma de nutrição intensiva pra crespos e cacheados com química recente'

  c.recipes[1].name = 'Hidratação profunda com babosa e pantenol'
  c.recipes[1].items.push(['Gel de babosa (Aloe vera) puro, 250 g', '24,90'], ['D-pantenol líquido, 30 ml', '18,50'])
  c.recipes[1].perUse = 'cerca de R$ 3,80'
  c.recipes[2].items[1] = ['Queratina líquida vegetal hidrolisada, 120 ml', '129,90']

  c.faq.unshift({
    q: 'Fiz nevou há três dias, o couro cabeludo ainda está ardendo e o cabelo está quebrando quando eu passo a mão. Posso começar o cronograma agora mesmo?',
    a: 'Com ardência, espera o couro cabeludo acalmar e fala com um dermatologista antes de qualquer tratamento. https://www.sbd.org.br/dermatologia/cabelo/doencas-e-problemas/queda-de-cabelo/',
  })
  c.lessons[2].title = 'Descobrir a curvatura real, a porosidade e a elasticidade do fio'
}

/** The least the client could ship: no reference price, one comparison, a short wall, one question. */
export function applyMin(c: Content) {
  Object.assign(c.offer, { priceFrom: '', price: '9,90' })
  c.comparisons.splice(1)
  c.wall.splice(2)
  c.faq.splice(1)
  c.chemistry[0].signs.splice(1)
  c.recipes[0].items.splice(0)
}
