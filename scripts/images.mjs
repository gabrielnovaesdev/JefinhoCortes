// Gera as versões otimizadas (AVIF + WebP) das fotos e páginas do guia.
// Originais em assets-src/, saída em public/media/.  Rode com: npm run images
// Só algumas: npm run images -- hero-   (processa os nomes que começam com o filtro)
import sharp from 'sharp'
import { mkdir, readdir } from 'node:fs/promises'
import { basename, extname, join } from 'node:path'

const SRC = 'assets-src'
const OUT = 'public/media'
await mkdir(OUT, { recursive: true })

const photoWidths = [480, 800, 1200]
const pageWidths = [720, 1450]

const only = process.argv[2]
const files = (await readdir(SRC)).filter((f) => !only || f.startsWith(only))
for (const file of files) {
  const name = basename(file, extname(file))
  const isPage = name.startsWith('pagina-')
  const widths = isPage ? pageWidths : photoWidths
  const input = sharp(join(SRC, file)).rotate()
  const { width: original } = await input.metadata()
  for (const w of widths) {
    const width = Math.min(w, original)
    const base = input.clone().resize({ width, withoutEnlargement: true })
    await base.clone().avif({ quality: isPage ? 62 : 52, effort: 6 }).toFile(join(OUT, `${name}-${w}.avif`))
    await base.clone().webp({ quality: isPage ? 82 : 76 }).toFile(join(OUT, `${name}-${w}.webp`))
  }
  console.log('ok', name)
}
