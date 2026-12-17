/**
 * The curl of each hair type drawn as strands: straight, an open S, loose loops and a tight coil.
 * Paths are traced from the curves below once, at load; they inherit the tab's text colour.
 */
export type Curl = 'liso' | 'ondulado' | 'cacheado' | 'crespo'

const TOP = 7
const BOTTOM = 33

/** Samples a strand: `at(u)` gives the offset from the strand's centre line for u in 0..1. */
function strand(cx: number, at: (u: number) => [number, number], steps = 90) {
  let d = ''
  for (let k = 0; k <= steps; k++) {
    const u = k / steps
    const [dx, dy] = at(u)
    const x = cx + dx
    const y = TOP + u * (BOTTOM - TOP) + dy
    d += `${k ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`
  }
  return d
}

/** A trochoid: a point on a wheel rolling down the strand. Loops once the arm is longer than the wheel. */
const loops = (turns: number, arm: number, phase = 0) => (u: number): [number, number] => {
  const t = u * turns * 2 * Math.PI + phase
  return [arm * Math.sin(t), -arm * 0.9 * Math.cos(t)]
}

const PATHS: Record<Curl, string[]> = {
  liso: [12, 20, 28].map((cx, k) => strand(cx, (u) => [(k - 1) * 1.6 * u, 0], 2)),
  ondulado: [12, 20, 28].map((cx) => strand(cx, (u) => [2.6 * Math.sin(u * 3 * Math.PI), 0])),
  cacheado: [13, 27].map((cx, k) => strand(cx, loops(3, 3.4, k * Math.PI), 140)),
  crespo: [11, 20, 29].map((cx, k) => strand(cx, (u) => {
    const t = u * 7 * 2 * Math.PI + k * 2
    return [1.9 * Math.sin(t), -1.4 * Math.cos(t)]
  }, 220)),
}

/** Tighter curls get a finer line so the coils stay open at 44px. */
const WIDTH: Record<Curl, number> = { liso: 2, ondulado: 2, cacheado: 1.7, crespo: 1.3 }

export function HairGlyph({ curl }: { curl: Curl }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth={WIDTH[curl]} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {PATHS[curl].map((d, k) => (
        <path key={k} d={d} />
      ))}
    </svg>
  )
}
