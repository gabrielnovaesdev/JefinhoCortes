# Nevou • da neve ao brilho

O projeto editável fica em `motion/v2`. Os dois masters e os seis arquivos da hero ficam em `motion/out/v2`. Abra `revisao.html` no navegador para ver os dois cortes. A página de revisão é local. Os arquivos originais do site e de `motion/out` permanecem nos lugares anteriores.

## Cena e direção

A câmera acompanha o ponto de parâmetro zero do cacho. A gota chega no quadro 171, em 7,125 s. A fibra cede e o filme se alarga nos doze quadros seguintes. A câmera recua entre 8,16 e 9,99 s. A volta escura passa diante da câmera perto de 11,25 s. Revise a emenda de 11,958 s para 0 s.

- `nevou.py` contém as câmeras, a duração, a amostragem temporal e a composição. A função `camera` usa o parâmetro m para distinguir o 4:5 do 16:9.
- `scene.glsl` define as curvas no espaço, o raio R, o instante hit, a reação da fibra e a projeção. `curl.vert` e `curl.frag` formam as fitas orientadas para a câmera, a platinação, os reflexos e o relevo aparente das cutículas.
- `stage.frag` compõe os planos de foco. `ice.vert` e `ice.frag` fazem os cristais e os pontos de luz. `lens.frag` calcula o líquido por uma superfície implícita, com refração sobre a cena renderizada, absorção, reflexos de estúdio e deformação animada. A aderência é dirigida por curvas de tempo e pela posição da fibra. É uma aproximação óptica e cinemática, sem simulação hidrodinâmica.
- Toda a arte nasce do código. Não há imagens externas, fotografias ou dependências de retratos. O vídeo é silencioso e sem tipografia. As referências serviram apenas à análise de direção.

## Render no Windows

Use Python 3.13 x64 e driver com OpenGL 4.3. Execute em `motion/v2`. O FFmpeg vem com imageio-ffmpeg. A instalação em `work/lib` é local e pode ser reaproveitada. A pasta work contém também as provas e prévias.

```powershell
py -m pip install --target work/lib -r requirements.txt
py render.py proof
py render.py proxy
py render.py master
py render.py web
```

`py render.py all` refaz todas as etapas e substitui os arquivos v2. Para testar um novo enquadramento rode `py nevou.py look mobile 0 60 171 183 241 287` ou use desktop. Os JPEGs de trabalho aparecem em `work`. O master usa 11 amostras por quadro na resolução final. O shader acumula em ponto flutuante e entrega RGB de 8 bits com dither ao FFmpeg para codificação ProRes 422 HQ de 10 bits. O ajuste Rec.709 está em `rec709.py`. Os encodes web usam duas passagens a partir do MOV redimensionado.

## Revisão e dependências opcionais

Para inspecionar a mídia, use ffprobe no PATH ou `npm install --prefix work --ignore-scripts @ffprobe-installer/win32-x64@5.1.0` e rode `py verify.py`. O script decodifica os vídeos inteiros, verifica as especificações e grava medições e folhas de quadros em work.

O teste de integração depende de Node 24, Chrome, puppeteer-core do diretório motion e do build existente em `../../dist`. Execute `node review.mjs webm hero` para testar os seis tamanhos e `node review.mjs mp4 hero` para forçar o fallback. Sem hero, cada comando reproduz três voltas dos dois cortes. O servidor temporário só escuta em 127.0.0.1 e substitui as rotas de mídia durante o teste.
