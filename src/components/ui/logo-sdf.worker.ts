import { sdfFromAlpha } from './logo-sdf'

self.onmessage = (e: MessageEvent<{ alpha: Uint8ClampedArray; tex: number }>) => {
  const sdf = sdfFromAlpha(e.data.alpha, e.data.tex)
  ;(self as unknown as Worker).postMessage(sdf, [sdf.buffer])
}
