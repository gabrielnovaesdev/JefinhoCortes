import { env, planeCanvas, type PlaneOptions } from './glass-maps'

// Workers have a synchronous FileReader; the DOM typings used here do not declare it.
declare const FileReaderSync: { new (): { readAsDataURL(blob: Blob): string } }

type Job = { id: number; w: number; h: number; radius: number; o: PlaneOptions; dpr: number }

const url = async (c: OffscreenCanvas | HTMLCanvasElement | null) => {
  if (!c) return ''
  const blob = await (c as OffscreenCanvas).convertToBlob({ type: 'image/png' })
  return new FileReaderSync().readAsDataURL(blob)
}

self.onmessage = async (e: MessageEvent<Job>) => {
  const { id, w, h, radius, o, dpr } = e.data
  try {
    env.dpr = dpr
    const field = await url(planeCanvas('field', w, h, radius, o))
    const overlay = await url(planeCanvas('overlay', w, h, radius, o))
    ;(self as unknown as Worker).postMessage({ id, field, overlay })
  } catch {
    ;(self as unknown as Worker).postMessage({ id, error: true })
  }
}
