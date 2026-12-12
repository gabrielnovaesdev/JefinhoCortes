# Briefing: motion do hero, "Nevou"

Landing page do guia **Ressecado Nunca Mais**, do barbeiro JefinhoDoCorte (R$ 29,90).
O guia não ensina a fazer nevou nem reflexo. Ele ensina o **cuidado em casa depois** da química:
reconstrução, hidratação e nutrição, com produto de mercado e na ordem certa.

O título fica no HTML, por cima do vídeo: "O nevou é na cadeira. O cuidado é em casa."
O vídeo é o palco do hero: fundo, em loop, sem som, atrás de cartões de vidro.

## O que eu quero

Um loop **cinematográfico, autoral e impecável**, de 10 a 12 segundos, com nível de abertura de filme ou de campanha de marca de cabelo premium.
Nada de template, nada de "slideshow com zoom".
O loop precisa ser perfeito: o último quadro encaixa no primeiro sem corte perceptível.

### Ideia central: "nevou", literalmente

Em português de barbearia, "nevou" é o cabelo descolorido até o platinado.
O motion brinca com isso: neva no cabelo.

1. **Abertura (0–3 s).** Macro de fios escuros cacheados, quase no breu, com luz de recorte azul-fria.
   Começa a nevar: cristais e pó claro (pó descolorante virando neve) caem em câmera lenta e pousam nos fios.
   Onde a neve pousa, o fio vira platinado: varredura de luz ou máscara orgânica que se espalha pelo cacho.
2. **O dano (3–5 s).** Close extremo de um fio platinado: a cutícula abre, a ponta desfia, um brilho frio e um leve desvio cromático mostram o fio frágil.
3. **O cuidado (5–8 s).** Uma gota em câmera lenta cai no fio e espalha um brilho âmbar-dourado que sela e alinha a fibra.
   O frio vira morno: azul para âmbar. O fio fica liso, brilhante e vivo, como uma onda de seda.
   A gota pode ser de babosa (gel translúcido) e depois de óleo dourado.
4. **Prova real (8–11 s).** Montagem rítmica e elegante com resultados reais de clientes do Jefinho, nevou e reflexo, com a neve ainda caindo por cima.
   Pode usar parallax 2.5D, recorte por máscara ou transições por luz. Nada de zoom genérico.
5. **Volta (11–12 s).** A neve se adensa, cobre o quadro e devolve ao macro escuro do início, fechando o loop.

Use isso como ponto de partida, não como roteiro fechado. Se tiver uma ideia mais forte e mais autêntica dentro do mesmo tema (neve, fio, cuidado), vá nela.

### Linguagem visual

- Cores:
  - fundo grafite quase preto `#0c0c0d`;
  - platinado `#e9e6df`;
  - acento frio `#8cbeff`, o mesmo azul do hero atual;
  - acento morno âmbar-dourado na parte do cuidado.
- Linguagem de câmera:
  - macro e profundidade de campo rasa, com bokeh;
  - câmera lenta e grão de filme sutil;
  - halation e brilho anamórfico discretos;
  - vazamentos de luz só onde fizerem sentido;
  - movimento de câmera lento e contínuo, nunca parado.
- Ritmo: calmo e luxuoso na maior parte, com uma aceleração na montagem dos clientes.

## Regras que não podem ser quebradas

- **Nenhuma pessoa gerada por IA.** Rosto, mão ou corpo só das fotos reais de clientes listadas abaixo.
  Pode gerar com IA só objetos, texturas, fios, partículas, gotas, pó e fundos.
- **Sem texto, letra, número ou logo** dentro do vídeo. O texto fica no HTML.
- Não mexer em nada de `src/`, `public/` ou `assets-src/`. Trabalhe só dentro de `motion/`.
- **Áreas livres** (ficam cartões de vidro por cima): não ponha o momento principal nelas.
  - no desktop, o canto inferior esquerdo (30% × 25%) e o canto superior direito (22% × 32%);
  - no celular, a faixa de baixo (22% da altura).

## Material disponível (já no projeto)

Pasta `C:\Users\Pichau\Desktop\JefinhoCortes\assets-src\`:

**Fotos reais de clientes** (Instagram @jefinhodocortee), as únicas pessoas permitidas:
- nevou: `real-nevou-perfil.jpg`, `real-nevou-sorriso.jpg`, `platinado.jpg`;
- reflexo: `real-reflexo-barba.jpg`, `real-reflexo-cachos.jpg`, `real-reflexo-listras.jpg`, `real-reflexo-joinha.jpg`, `real-reflexo-rubro.jpg`, `reflexo-cachos.jpg`.

**Renders sem pessoas** (podem virar planos ou placas):
- `fio-nevou.jpg`: fio natural × fio descolorido em macro;
- `fio-reflexo.jpg`;
- `fios-onda.jpg`: fios platinados em onda, com gotas douradas;
- `cuidado-hid.jpg`, `cuidado-nut.jpg`, `cuidado-rec.jpg`: babosa, óleo e máscara;
- `hero-fundo.jpg`: barbearia à noite, desfocada;
- `fio-liso.jpg`, `fio-ondulado.jpg`, `fio-cacheado.jpg`, `fio-crespo.jpg`.

Pode gerar novos planos de textura, partícula ou fio, sem pessoas, se precisar.

## Ferramentas

- **HyperFrames** (HeyGen), plugin para Codex:
  `codex plugin marketplace add heygen-com/hyperframes` e depois `codex plugin add hyperframes@hyperframes`.
  Render: `npx hyperframes render`.
- **Remotion**, skill oficial: `npx skills add remotion-dev/skills`.
  O repositório https://github.com/claude437/remotion-motion-graphics pode servir de referência de projeto Remotion.
  É um repositório pessoal sem histórico: leia antes de rodar qualquer script dele.
- **FFmpeg** para cortar, converter, redimensionar, comprimir e fazer o encaixe do loop.

## Entregas

Tudo em `C:\Users\Pichau\Desktop\JefinhoCortes\motion\out\`:

| Arquivo | Formato | Limite |
|---|---|---|
| `hero-desktop.mp4` | 1920×1080, H.264, `+faststart`, sem áudio, 24 ou 30 fps | até ~4 MB |
| `hero-desktop.webm` | VP9 | até ~3 MB |
| `hero-mobile.mp4` | 1080×1350 (4:5), mesmo conteúdo reenquadrado para retrato, H.264, `+faststart`, sem áudio | até ~2,5 MB |
| `hero-mobile.webm` | VP9 | — |
| `hero-poster-desktop.jpg` e `hero-poster-mobile.jpg` | um quadro bonito do início, usado enquanto o vídeo carrega | — |

O projeto-fonte (HyperFrames ou Remotion) fica em `motion/`, para dar para ajustar depois.

Antes de entregar, assista ao loop inteiro pelo menos 3 vezes seguidas e confira:
- o encaixe do loop;
- a ausência de texto e de pessoas geradas;
- as áreas livres;
- o peso dos arquivos.
