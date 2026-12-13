# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Homens de 18 a 35 anos que cuidam do próprio cabelo em casa: liso, ondulado, cacheado ou crespo, muitos com química (platinado "nevou", reflexo, tinta preta). Chegam pelo celular, quase sempre vindos do Instagram/TikTok do barbeiro, e decidem a compra em poucos minutos.

## Product Purpose

Vender "Ressecado Nunca Mais", um guia digital em PDF do barbeiro Jefinho (JefinhoDoCorte), com dois bônus: "Descobrindo Meu Tipo de Cabelo" e "Finalizando Meu Cabelo". Sucesso é o clique no checkout.

## Positioning

Foco principal (decisão do cliente, 2026-12-12): tratamento em casa pra todos os tipos de cabelo, liso, ondulado, cacheado e crespo, com o conteúdo do guia Ressecado Nunca Mais. Nevou e reflexo continuam na página, mas como seção secundária (com o vídeo que antes abria o hero). A landing mostra o porquê e o que o guia tem; medidas, modo de preparo e tabelas completas ficam só no PDF.


Um barbeiro de verdade, com cadeira e clientes reais, ensinando o que ele faz na barbearia para o cliente repetir em casa com produto barato. Três crenças precisam ser conquistadas: dá para cuidar em casa gastando pouco; o Jefinho sabe do que fala; dá para fazer química sem estragar o fio.

## Capabilities and Constraints

- Guia digital (PDF), não "e-book" nem aplicativo. Três arquivos: guia principal e dois bônus.
- Cronograma capilar: hidratação, nutrição, reconstrução. Receitas caseiras (ex.: maizena no creme), finalização mecha por mecha, teste de tipo de fio.
- Preço confirmado: R$ 29,90.
- Checkout existe; a URL ainda precisa ser colada em `src/content.ts` (`offer.checkoutUrl`).
- Stack existente: Vite + React + TypeScript, GSAP, Liquid Glass UI (WebGL).

## Brand Commitments

- Nome: JefinhoDoCorte. Voz direta, jovem, de barbearia, sem jargão de marketing.
- Referência binding do usuário: material "liquid glass" no estilo Apple, transparente; hovers que se sentem em botões e cards.
- Antes e depois: duas fotos sobrepostas e alinhadas, a linha segue o ponteiro/dedo sem atraso e sem redimensionar as fotos.

## Evidence on Hand

- Fotos reais da barbearia em `assets-src/`: platinado, ondulado, crespo, jefinho-cliente (é o próprio Jefinho), liso-topo, receita-maizena, reflexo-cachos, cachos-definidos.
- Páginas reais do guia: sumário, tipos de cabelo, finalização (esta tem imagens quebradas no próprio PDF).
- Fotos reais de antes e depois do mesmo cliente existem com o usuário, ainda não enviadas: os pares atuais são demonstração.
- Não há depoimentos, números de vendas ou de clientes: não inventar.

## Product Principles

1. Mostrar o cuidado acontecendo (foto real, página real) antes de prometer.
2. Uma ideia por tela; nada amontoado.
3. Comprar a um toque em todo momento decisivo, sem pressão falsa.
4. Honestidade: nada de contagem regressiva, depoimento ou número inventado.

## Accessibility & Inclusion

Contraste AA, navegação por teclado, respeito a prefers-reduced-motion, alvos de toque ≥ 44px no celular.

## Visual Direction Preference

O usuário escolheu, de propósito, o padrão da categoria executado com acabamento máximo (rodada de direção de 2026-12-12). Régua de qualidade: o template Long Exposure (kedhar-components.pages.dev) para estrutura e separação de seções, e sites do ano/mês do Awwwards para acabamento e movimento. apple.com foi descartado como régua. Fontes com cara de IA (incluindo Bricolage) foram rejeitadas.
