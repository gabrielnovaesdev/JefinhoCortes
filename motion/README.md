# Nevou

Composição para o hero de **Ressecado Nunca Mais**. O ciclo dura 12 segundos a 24 fps. O quadro seguinte ao 287 é o 0. Os dois pôsteres vêm desse primeiro quadro.

## Abrir e editar

Execute `npm run studio` nesta pasta e escolha **Nevou-Desktop** ou **Nevou-Mobile**. As dependências estão instaladas localmente. Para reinstalar em outra máquina, use `npm ci` com Node.js 24. A composição precisa de WebGL 2 e antialiasing por MSAA 4×.

| Arquivo | O que ajustar |
| --- | --- |
| `src/index.jsx` | Composições Remotion e prévia quadro a quadro |
| `src/film.js` | Relógio, câmera, passes WebGL e carregamento das texturas |
| `src/hair.js` | Geometria dos cachos, onda de seda, reflexos e avanço do platinado |
| `src/scene.js` | Fibra, abertura da cutícula, gota, recortes, luz e transições |
| `src/lens.js` | Neve, cristal, grão, halation e escurecimento sob os cartões |
| `recortes.py` | Contornos manuais em curvas de Bézier e recorte da textura da fibra |

As coordenadas das cenas usam a altura do quadro como unidade, com a origem no centro. O parâmetro `mobile` altera escala e posição antes da projeção. Os dois cantos do desktop e os 22% inferiores do retrato ficam reservados aos cartões. A revisão pode mostrar guias temporárias nessas áreas. Elas não fazem parte dos vídeos.

## Fontes visuais

A pasta local `motion/public/` já contém todas as texturas necessárias. Só é preciso executar `python recortes.py` se os contornos forem alterados. O script lê `platinado.jpg`, `real-reflexo-barba.jpg`, `real-nevou-perfil.jpg` e `fio-nevou.jpg` de `../assets-src/`. As três primeiras são as únicas imagens de pessoas usadas. A última fornece a textura da cutícula. Os cachos, os fios alinhados, as gotas, as luzes e as partículas são calculados em código.

## Exportar

Com Google Chrome instalado, Python 3, NumPy, Pillow, OpenCV e imageio-ffmpeg, execute os comandos dentro de `motion/`.

```powershell
npm run render
npm run verify
npm run review
```

O renderizador local usa exatamente a função de desenho da composição Remotion. Ele faz a leitura na GPU, entrega os quadros ao FFmpeg e guarda intermediários YUV 4:2:0 BT.709 em `work/`. Reserve 2 GB para esses intermediários. O comando de renderização substitui as seis entregas em `out/`. Para usar outro binário do FFmpeg, defina a variável de ambiente `FFMPEG`.

A verificação usa o FFprobe fornecido pelo Remotion para Windows, decodifica os quatro vídeos e mede o salto de luminância na emenda. A revisão reproduz cada arquivo três vezes no Chrome local e cria folhas de contato em `work/`. O segundo ciclo contém as guias dos cartões.

Os arquivos servidos no hero são os dois pares MP4 e WebM e os dois JPEG de `out/`. Mantenha o título e os cartões no HTML. Use os atributos `autoplay`, `muted`, `loop` e `playsinline` no vídeo.
