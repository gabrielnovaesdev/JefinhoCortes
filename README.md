<div align="center">

<img src=".github/readme/banner.svg" alt="Jefinho do Corte: página do guia Ressecado Nunca Mais" width="100%">

<br>

<p>Página de venda do <b>Ressecado Nunca Mais</b>, guia do JefinhoDoCorte para tratar cabelo ressecado em casa: escolha do tipo de cabelo, antes e depois e prévia do guia.</p>

<a href="https://jefinhodocorte.com/"><img src="https://img.shields.io/badge/ver_ao_vivo-jefinhodocorte.com-ff8a6b?style=for-the-badge&labelColor=0b0b0c" alt="Ver ao vivo"></a>

<img src="https://img.shields.io/badge/React-19-1a1a1c?style=for-the-badge&labelColor=0b0b0c&logo=react&logoColor=ff8a6b" alt="React 19">
<img src="https://img.shields.io/badge/TypeScript-7-1a1a1c?style=for-the-badge&labelColor=0b0b0c&logo=typescript&logoColor=ff8a6b" alt="TypeScript 7">
<img src="https://img.shields.io/badge/Tailwind-4-1a1a1c?style=for-the-badge&labelColor=0b0b0c&logo=tailwindcss&logoColor=ff8a6b" alt="Tailwind 4">
<img src="https://img.shields.io/badge/GSAP-3.15-1a1a1c?style=for-the-badge&labelColor=0b0b0c&logo=greensock&logoColor=ff8a6b" alt="GSAP 3.15">
<img src="https://img.shields.io/badge/Vite-8-1a1a1c?style=for-the-badge&labelColor=0b0b0c&logo=vite&logoColor=ff8a6b" alt="Vite 8">

<br>

<sub>

**[Sobre](#-sobre)** &nbsp;·&nbsp; **[Destaques](#-destaques)** &nbsp;·&nbsp; **[A página](#-a-página)** &nbsp;·&nbsp; **[Rodando localmente](#-rodando-localmente)** &nbsp;·&nbsp; **[Onde editar](#-onde-editar)** &nbsp;·&nbsp; **[Estrutura](#-estrutura)** &nbsp;·&nbsp; **[Imagens](#-imagens)**

</sub>

</div>

<br>

<a href="https://jefinhodocorte.com/"><img src=".github/readme/preview.webp" alt="Topo da página: Ressecado nunca mais, com fotos dos quatro tipos de cabelo" width="100%"></a>

<br>

## ◆ Sobre

Página de venda do **Ressecado Nunca Mais**, o guia digital do **JefinhoDoCorte** para tratar cabelo ressecado em casa com produto de mercado. A ideia é mostrar o que o guia ensina para cada tipo de cabelo antes de falar de preço.

Projeto de cliente, feito em **React 19, TypeScript e Tailwind 4**, com GSAP nas animações e tema claro e escuro.

## ◆ Destaques

- **Escolha do tipo de cabelo:** liso, ondulado, cacheado e crespo, cada um com o cuidado certo
- **Antes e depois** com uma linha para arrastar, sobre fotos reais de clientes
- **Guia aberto para olhar:** páginas do PDF em uma prévia antes da compra
- **Vidro com refração de verdade** no Chrome e no Edge; no Safari e no Firefox ele vira vidro fosco
- **Tema claro e escuro**, com a escolha salva no navegador
- **Carregamento em partes:** a primeira tela aparece antes, e o resto da página é montado uma seção por vez
- **Cookies com consentimento:** a página funciona igual para quem recusa

## ◆ A página

| Seção | Conteúdo |
| --- | --- |
| Topo | Título, preço e os quatro tipos de cabelo |
| Manifesto e tipos de cabelo | A promessa do guia e o cuidado para cada tipo |
| O que você aprende | Lista com painel interativo |
| Química | Abas e foto anotada |
| Antes e depois | Comparadores com fotos reais |
| Os três PDFs e receitas | O guia, os bônus e as receitas com conta de mercado |
| Oferta | Preço, garantia e botão de compra |
| Dúvidas e fechamento | Perguntas frequentes, suporte pelo WhatsApp e rodapé |

## ◆ Rodando localmente

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # confere os tipos e gera dist/
npm run preview   # serve dist/ em http://localhost:4173
npm run images    # refaz public/media a partir de assets-src/ (AVIF e WebP)
```

> [!NOTE]
> Os originais das fotos (`assets-src/`) ficam só na máquina, fora do Git. As versões prontas já estão em `public/media/`.

## ◆ Onde editar

Tudo o que muda sem mexer no layout fica em **`src/content.ts`**:

| Campo | O que é |
| --- | --- |
| `offer` | Produto, preço, preço anterior e link do checkout |
| `support` | WhatsApp e mensagens do suporte |
| `comparisons` | Pares de antes e depois |
| `recipes` | Receitas da seção de conta de mercado |
| `metaPixelId` | Pixel da Meta; vazio desliga |

> [!IMPORTANT]
> O preço anterior (`priceFrom`) só deve aparecer se tiver sido praticado de verdade. Preço de referência inventado é publicidade enganosa pelo Código de Defesa do Consumidor. Deixar o campo vazio esconde o riscado e o selo de desconto.

## ◆ Estrutura

```text
├── index.html, 404.html, privacidade/
├── public/media/         Fotos e vídeos otimizados (AVIF e WebP)
├── scripts/              Preparação das imagens
└── src/
    ├── content.ts        Textos, preços e links
    ├── App.tsx           Primeira tela; Below.tsx traz o resto
    ├── sections/         Uma seção por arquivo
    ├── components/       Vidro, cursor, abas e ícones de cabelo
    ├── lib/              Movimento, tema, consentimento e pixel
    └── styles.css        Cores, tipografia e estilos
```

## ◆ Imagens

Nenhuma pessoa da página foi gerada por IA: todas as pessoas são clientes reais ou o próprio Jefinho. As imagens geradas são só fios, texturas, objetos e cenário.

<br>

---

<div align="center">

<sub>Feito por <a href="https://github.com/gabrielnovaesdev"><b>Gabriel Novaes</b></a> &nbsp;·&nbsp; <a href="https://linkedin.com/in/gabrielnovaesdev">LinkedIn</a> &nbsp;·&nbsp; <a href="https://www.instagram.com/gb__novaes/">Instagram</a> &nbsp;·&nbsp; <a href="https://gabrielnovaesdev.vercel.app/">Portfólio</a></sub>

</div>
