# Nevou • Registro da entrega

Todos os seis vídeos têm 12,000 segundos, 288 quadros, 24 fps constantes, cor Rec.709 SDR e uma única faixa de vídeo. Os valores abaixo são bytes medidos após a gravação dos metadados. Os arquivos ficam em `motion/out/v2`.

| Arquivo | Formato | Dimensões | Bytes | Limite em bytes |
| --- | --- | --- | ---: | ---: |
| hero-master-desktop-4k.mov | ProRes 422 HQ | 3840 × 2160 | 932.863.529 | — |
| hero-master-mobile.mov | ProRes 422 HQ | 2160 × 2700 | 644.768.119 | — |
| hero-desktop.mp4 | H.264 High | 1920 × 1080 | 3.903.638 | 4.000.000 |
| hero-desktop.webm | VP9 | 1920 × 1080 | 2.893.734 | 3.000.000 |
| hero-mobile.mp4 | H.264 High | 1080 × 1350 | 2.444.137 | 2.500.000 |
| hero-mobile.webm | VP9 | 1080 × 1350 | 2.400.274 | 2.500.000 |
| hero-poster-desktop.jpg | JPEG | 1920 × 1080 | 172.549 | — |
| hero-poster-mobile.jpg | JPEG | 1080 × 1350 | 129.930 | — |

Os dois masters foram calculados diretamente nas dimensões de entrega. A conversão dos vídeos web usa yuv420p e os MP4 têm faststart. Os posters derivam do primeiro quadro. A análise com ffprobe e a decodificação integral com OpenCV estão registradas por arquivo em `work/hero-*.json`.

## Leitura do movimento

- **5,875 a 8,625 s** • A prova tem 66 quadros por corte. A revisão levou à correção da base do líquido para acompanhar a fibra curva durante a deformação.
- **7,125 s** • O quadro 171 marca o primeiro toque. A acomodação é visível no quadro 183, em 7,625 s. O âmbar se estende pelos fios próximos.
- **10,042 s** • A volta da mecha reaparece no quadro 241. O primeiro plano cobre o retorno por volta de 11,25 s.
- **11,958 s a 0 s** • O último quadro é o 287. O teste de continuidade do quadro virtual 288 reproduziu a abertura. A diferença média absoluta de luminosidade na emenda foi de 2,095 níveis no master desktop e 1,834 no mobile, em escala de 0 a 255, próxima às diferenças dos quadros vizinhos. Entre as quatro versões comprimidas, a diferença ficou entre 1,958 e 2,459. A compressão suaviza detalhes dos fios mais finos.

## Integração

O Chrome reproduziu os proxies em tamanho de hero e em tela cheia. Os quatro vídeos web foram testados por três voltas na composição existente, em servidor local, com a fonte WebM e o fallback MP4. As emendas observadas passaram de 287 para 0. A reprodução simultânea com capturas descartou alguns quadros no desktop. A decodificação integral confirmou os 288 quadros em cada arquivo.

A verificação usou 1440×900, 1024×768, 961×768, 960×768, 390×844 e 360×800. As folhas [WebM](work/webm-site.jpg) e [MP4](work/mp4-site.jpg) seguem essa ordem de cima para baixo. As colunas mostram abertura, cristais, contato, revelação e último quadro. O contato permaneceu fora dos cartões, inclusive na troca de corte entre 961 e 960 px. Em 960×768, a altura máxima do palco amplia o recorte vertical. A preferência por movimento reduzido foi verificada em 1440 e 360 px. Os testes usaram o Chrome local com janelas redimensionadas.

A cena editável e os vídeos são originais, sem fotos de pessoas, textos ou marcas. Os cartões visíveis nas folhas de revisão pertencem à página. O site não foi publicado nem alterado.
Em três voltas adicionais do desktop em tela cheia, o Chrome registrou zero descartes no MP4 e dois no WebM entre 864 quadros. As seis emendas passaram do quadro 287 para o 0. O teste simultâneo na hero registrou zero descartes nos dois cortes mobile.
