import { brand, faq, offer } from '../content'

const SITE = 'https://jefinhocortes.vercel.app/'
const num = (v: string) => v.replace(/\./g, '').replace(',', '.')

/** JSON-LD built only from what the page shows: the product and its price, and the visible FAQ. */
export function StructuredData() {
  const data = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: brand.name, url: SITE, inLanguage: 'pt-BR' },
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: offer.product,
      description:
        'Guia digital em PDF pra tratar cabelo ressecado em casa com produto de mercado: receitas pra liso, ondulado, cacheado e crespo, 4 cronogramas capilares e 2 bônus.',
      image: `${SITE}og-image.jpg`,
      brand: { '@type': 'Brand', name: brand.name },
      offers: {
        '@type': 'Offer',
        price: num(offer.price),
        priceCurrency: 'BRL',
        availability: 'https://schema.org/InStock',
        url: offer.checkoutUrl,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ]
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}
