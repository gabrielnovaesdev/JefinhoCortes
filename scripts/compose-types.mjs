// Builds the hair-type section's photos from the hero cutouts: each client over the barbershop,
// in the same portrait frame as the hero card (the cutouts end square at the sides, so the client
// has to fill the width). The room slides a little per type so the four don't look pasted
// onto the same spot. Output goes to assets-src/, then `npm run images -- tipo-` makes the sizes.
import sharp from 'sharp'
import { join } from 'node:path'

const SRC = 'assets-src'
const W = 1024
const H = 1536
const types = ['liso', 'ondulado', 'cacheado', 'crespo']

const room = sharp(join(SRC, 'hero-fundo.webp'))
const { width: rw, height: rh } = await room.metadata()
// The room scaled to the frame's height, then a window that moves left to right by type.
const scale = H / rh
const roomW = Math.round(rw * scale)
const roomBuf = await room.clone().resize(roomW, H).toBuffer()

for (const [i, t] of types.entries()) {
  const left = Math.round(((roomW - W) * i) / (types.length - 1))
  const bg = await sharp(roomBuf).extract({ left, top: 0, width: W, height: H }).toBuffer()
  // The client fills the frame, as in the hero cards.
  const person = await sharp(join(SRC, `hero-${t}.webp`)).resize({ height: H }).toBuffer()
  const { width: pw, height: ph } = await sharp(person).metadata()
  await sharp(bg)
    .composite([{ input: person, left: Math.round((W - pw) / 2), top: H - ph }])
    .webp({ quality: 92 })
    .toFile(join(SRC, `tipo-${t}.webp`))
  console.log(`tipo-${t}.webp`)
}
