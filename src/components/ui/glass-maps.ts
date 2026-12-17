/**
 * The liquid glass maps (refraction field and rim overlay), as pure arithmetic over a canvas.
 * Shared by the page and by glass-maps.worker.ts, which bakes them off the main thread.
 */
export type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;
type Ctx2D = CanvasRenderingContext2D;

/** Where the maps are drawn: the page's canvases, or OffscreenCanvas inside the worker. */
export const env: { dpr: number; canvas: (w: number, h: number) => AnyCanvas } = {
  dpr: typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1,
  canvas: (w, h) => {
    if (typeof document === "undefined") return new OffscreenCanvas(w, h);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  },
};
// --------------------------------------------------------------------------
// Lissé squircle outline — exact port of @lisse/core 0.7.2's corner
// construction (path.js Y() + buildSquircle TR segment), tessellated like
// core/shape.ts:51-71 so the maps and the clip share one outline.
// --------------------------------------------------------------------------

const SMOOTHING = 0.8125;
const rad = (d: number) => (d * Math.PI) / 180;

/** Corner control parameters (lisse path.js `Y`), preserveSmoothing=true. */
function cornerParams(radius: number, budget: number) {
  const e = radius;
  let p = (1 + SMOOTHING) * e;
  const o = 90 * (1 - SMOOTHING);
  const i = Math.sin(rad(o / 2)) * e * Math.SQRT2;
  const g = e * Math.tan(rad((90 - o) / 4));
  const c = g * Math.cos(rad(45 * SMOOTHING));
  const d = c * Math.tan(rad(45 * SMOOTHING));
  let u = (p - i - c - d) / 3;
  let a = 2 * u;
  if (p > budget) {
    const rem = budget - d - i - c;
    const m = rem / 6;
    const l = rem - m;
    u = Math.min(u, l);
    a = rem - u;
    p = budget;
  }
  return { a, b: u, c, d, p, i, radius: e };
}

export interface SquircleOutline {
  /** Corner point/normal runs [x,y,nx,ny]*n, centered coords, per corner: TR BR BL TL. */
  corners: [Float64Array, Float64Array, Float64Array, Float64Array];
  /** p extent per side (corner start distance from the edge midpoint frame). */
  extent: number;
  /** CSS polygon() for clip-path, in element coordinates. */
  polygon: string;
  width: number;
  height: number;
  radius: number;
}

const outlineCache = new Map<string, SquircleOutline>();

function bezier(
  out: number[],
  x0: number, y0: number,
  x1: number, y1: number,
  x2: number, y2: number,
  x3: number, y3: number,
  steps: number
) {
  for (let s = 1; s <= steps; s++) {
    const t = s / steps, w = 1 - t;
    out.push(
      x0 * w * w * w + 3 * w * w * t * x1 + 3 * w * t * t * x2 + t * t * t * x3,
      y0 * w * w * w + 3 * w * w * t * y1 + 3 * w * t * t * y2 + t * t * t * y3
    );
  }
}

/** Tessellated squircle outline in centered coordinates (y down). */
export function squircleOutline(w: number, h: number, radius: number): SquircleOutline {
  const key = `${w}|${h}|${radius}`;
  const cached = outlineCache.get(key);
  if (cached) return cached;
  const hw = w / 2, hh = h / 2;
  const budget = Math.min(hw, hh);
  const r = Math.min(radius, budget);
  if (r < 0.5) {
    // Sharp rectangle: no corner runs, plain box polygon.
    const outline: SquircleOutline = {
      corners: [new Float64Array(0), new Float64Array(0), new Float64Array(0), new Float64Array(0)],
      extent: 0,
      polygon: `polygon(0px 0px, ${w}px 0px, ${w}px ${h}px, 0px ${h}px)`,
      width: w,
      height: h,
      radius: 0,
    };
    outlineCache.set(key, outline);
    return outline;
  }
  const { a, b, c, d, p, i } = cornerParams(r, budget);

  // Top-right corner, wound from the top edge to the right edge (clockwise
  // on screen), exactly like lisse's TR pathSegment:
  //   c a 0 ab 0 abc d   →   a r r 0 0 1 i i   →   c d c d bc d abc
  const pts: number[] = [];
  const x0 = hw - p, y0 = -hh;
  bezier(pts, x0, y0, x0 + a, y0, x0 + a + b, y0, x0 + a + b + c, y0 + d, 24);
  const ax = x0 + a + b + c, ay = y0 + d;
  // Circular arc section (same math as core/shape.ts's `a` branch).
  const chord = i * Math.SQRT2;
  const dx = i, dy = i;
  const offset = Math.sqrt(Math.max(0, r * r - (chord * chord) / 4));
  const cx = ax + dx / 2 - (dy / chord) * offset;
  const cy = ay + dy / 2 + (dx / chord) * offset;
  const angle = Math.atan2(ay - cy, ax - cx);
  const extent = 2 * Math.asin(Math.min(1, chord / (2 * r)));
  for (let s = 1; s <= 8; s++) {
    const theta = angle + (extent * s) / 8;
    pts.push(cx + r * Math.cos(theta), cy + r * Math.sin(theta));
  }
  const qx = ax + dx, qy = ay + dy;
  bezier(pts, qx, qy, qx + d, qy + c, qx + d, qy + b + c, qx + d, qy + a + b + c, 24);

  // TR normals: outward is right of travel, (dy, -dx), for this clockwise
  // winding (top edge travel +x → outward (0,-1); right edge travel +y →
  // outward (1,0)). Anchors keep the end tangents exact.
  const withAnchors = [x0, y0, ...pts, hw, -hh + p];
  const count = withAnchors.length / 2;
  const trPts = new Float64Array(count * 2);
  const trNormals = new Float64Array(count * 2);
  for (let k = 0; k < count; k++) {
    const px = withAnchors[2 * k]!, py = withAnchors[2 * k + 1]!;
    const prevX = withAnchors[2 * Math.max(0, k - 1)]!, prevY = withAnchors[2 * Math.max(0, k - 1) + 1]!;
    const nextX = withAnchors[2 * Math.min(count - 1, k + 1)]!, nextY = withAnchors[2 * Math.min(count - 1, k + 1) + 1]!;
    let tdx = nextX - prevX, tdy = nextY - prevY;
    if (k === 0) { tdx = 1; tdy = 0; }
    if (k === count - 1) { tdx = 0; tdy = 1; }
    const len = Math.hypot(tdx, tdy) || 1;
    trPts[2 * k] = px;
    trPts[2 * k + 1] = py;
    trNormals[2 * k] = tdy / len;
    trNormals[2 * k + 1] = -tdx / len;
  }

  /** Mirror points and normals with the same axis flips (normals transform
   * with the reflection), producing the BR/BL/TL corner runs. */
  const mirror = (mx: boolean, my: boolean): Float64Array => {
    const run = new Float64Array(count * 4);
    const sx = mx ? -1 : 1, sy = my ? -1 : 1;
    for (let k = 0; k < count; k++) {
      run[4 * k] = sx * trPts[2 * k]!;
      run[4 * k + 1] = sy * trPts[2 * k + 1]!;
      run[4 * k + 2] = sx * trNormals[2 * k]!;
      run[4 * k + 3] = sy * trNormals[2 * k + 1]!;
    }
    return run;
  };
  const tr = mirror(false, false);
  const br = mirror(false, true);
  const bl = mirror(true, true);
  const tl = mirror(true, false);

  // Clip polygon: corner curve points in clockwise order; polygon() draws the
  // straight edges between them. Mirroring across one axis flips a run's
  // direction, so BR (bottom edge → right edge) and TL (top edge → left edge)
  // are walked backwards. Walking BR forwards made the polygon cross itself
  // and clip a wedge out of the lens's bottom-right.
  const poly: string[] = [];
  const push = (run: Float64Array, step: number) => {
    for (let k = step > 0 ? 0 : count - 1; step > 0 ? k < count : k >= 0; k += step) {
      poly.push(`${(run[4 * k]! + hw).toFixed(2)}px ${(run[4 * k + 1]! + hh).toFixed(2)}px`);
    }
  };
  push(tr, 1);
  push(br, -1);
  push(bl, 1);
  push(tl, -1);

  const outline: SquircleOutline = {
    corners: [tr, br, bl, tl],
    extent: p,
    polygon: `polygon(${poly.join(", ")})`,
    width: w,
    height: h,
    radius: r,
  };
  if (outlineCache.size > 256) outlineCache.delete(outlineCache.keys().next().value!);
  outlineCache.set(key, outline);
  return outline;
}

/**
 * Signed distance and outward unit normal of the squircle, centered coords.
 * Straight edges are exact; corner boxes scan the tessellated corner run
 * (the same nearest-segment approach as the WGSL shape() function).
 */
export function outlineField(
  px: number, py: number, outline: SquircleOutline
): { d: number; nx: number; ny: number } {
  const hw = outline.width / 2, hh = outline.height / 2, p = outline.extent;
  const ax = Math.abs(px), ay = Math.abs(py);
  const qx = ax - (hw - p), qy = ay - (hh - p);
  if (qx > 0 && qy > 0) {
    const run =
      (px >= 0 ? (py < 0 ? outline.corners[0] : outline.corners[1]) : py < 0 ? outline.corners[3] : outline.corners[2])!;
    if (run.length === 0) {
      // Sharp corner (radius 0): the corner point is the nearest outline.
      const dx = ax - hw, dy = ay - hh;
      const distance = Math.hypot(dx, dy);
      return { d: distance, nx: dx / (distance || 1), ny: dy / (distance || 1) };
    }
    // Nearest point ON each polyline segment (the WGSL shape() approach:
    // segment.xy + edge * sat(dot(p-s, edge)/dot(edge,edge))), not to the
    // sample points — point-to-point overestimates where the curve runs
    // parallel to an edge and rotates the normal along with it.
    let best2 = Infinity, bx = 0, by = 0, bnx = 0, bny = 0;
    const n = run.length / 4;
    for (let k = 0; k < n - 1; k++) {
      const x1 = run[4 * k]!, y1 = run[4 * k + 1]!;
      const ex = run[4 * k + 4]! - x1, ey = run[4 * k + 5]! - y1;
      const len2 = ex * ex + ey * ey;
      const t = len2 > 1e-12 ? sat(((px - x1) * ex + (py - y1) * ey) / len2) : 0;
      const qx = x1 + ex * t, qy = y1 + ey * t;
      const dx = px - qx, dy = py - qy;
      const d2 = dx * dx + dy * dy;
      if (d2 < best2) {
        best2 = d2;
        bx = qx; by = qy; bnx = run[4 * k + 2]!; bny = run[4 * k + 3]!;
      }
    }
    const distance = Math.sqrt(best2);
    const delta = distance > 1e-5 ? 1 / distance : 0;
    const dx = px - bx, dy = py - by;
    const direction = dx * bnx + dy * bny >= 0 ? 1 : -1;
    return {
      d: distance * direction,
      // The normal must point OUTWARD like the shader's (delta*direction/
      // distance, maps.wgsl shape()): the raw delta points inward for
      // interior pixels, which flips the bend inside every corner box.
      nx: distance > 1e-5 ? (dx * delta) * direction : bnx,
      ny: distance > 1e-5 ? (dy * delta) * direction : bny,
    };
  }
  // Straight-edge regions: the frame is inset by the corner extent p, so the
  // edge itself sits p beyond it. The closer axis names the nearest edge.
  if (qx > qy) return { d: qx - p, nx: Math.sign(px) || 1, ny: 0 };
  return { d: qy - p, nx: 0, ny: Math.sign(py) || 1 };
}

export function resolveRadius(value: string, w: number, h: number): number {
  const n = parseFloat(value);
  if (!Number.isFinite(n)) return 0;
  const r = value.trim().endsWith("%") ? (n / 100) * Math.min(w, h) : n;
  return Math.max(0, Math.min(r, w / 2, h / 2));
}

// --------------------------------------------------------------------------
// Map planes — canvas port of gpu/maps.wgsl over the squircle outline
// --------------------------------------------------------------------------

const sat = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const pow = Math.pow;
const sqrt = Math.sqrt;
const COS_SPREAD = Math.cos(1.08);
const COS_DIFFUSE = Math.cos(1.08 * 0.65);
const COS_SIDE = Math.cos(0.98);

interface MapCanvases {
  field: AnyCanvas | null;
  overlay: AnyCanvas | null;
}

const pixelScale = (w: number, h: number) =>
  w * h > 250_000 ? 0.5 : Math.min(Math.max(env.dpr || 1, 1), w * h > 60_000 ? 2 : 3);

// --------------------------------------------------------------------------
// Rim light, measured on iOS 26 (Apple's "Introducing Liquid Glass" film, 4K,
// the camera mode pill over flat grey; see .reanimate/ios-glass/spec.md):
//   - one device pixel wide, white;
//   - strength by the edge normal: light from the top left, a weaker catch
//     on the opposite corner. Measured at 3 px/pt (the phone's own density):
//     peak alpha ≈ .40–.47 top-left, .39 top, .29 top-right, .39 bottom-right;
//   - inside it the edge brightens +6, +4 device px, then flat;
//   - no dark outline outside the shape.
// --------------------------------------------------------------------------

const KEY_LIGHT = [-0.8, -0.6] as const; // towards the top left (y down)
const FILL_LIGHT = [0.8, 0.6] as const; // the opposite catch

function rimStrength(nx: number, ny: number): number {
  const key = Math.max(0, nx * KEY_LIGHT[0] + ny * KEY_LIGHT[1]);
  const fill = Math.max(0, nx * FILL_LIGHT[0] + ny * FILL_LIGHT[1]);
  return 0.27 + 0.3 * key ** 4 + 0.1 * fill ** 4;
}

/** Render both planes at exact size. The expensive per-pixel pass. */
function renderCanvases(
  w: number, h: number, radius: number, bezel: number, dark: boolean, tint?: [number, number, number], nested = false, lensFalloff = false
): MapCanvases {
  try {
    const outline = squircleOutline(w, h, radius);
    const hw = w / 2, hh = h / 2, p = outline.extent;
    const bz = Math.max(1, Math.min(bezel, hw, hh));
    // A wide lens band bends smoothly over dozens of pixels: one sample per CSS pixel is all the
    // displacement needs (the crisp rim lives on the overlay, which keeps the screen's density).
    const k = bz > 24 || lensFalloff ? Math.min(pixelScale(w, h), 1) : pixelScale(w, h);
    const mw = Math.max(1, Math.round(w * k));
    const mh = Math.max(1, Math.round(h * k));

    const fieldCanvas = env.canvas(mw, mh);
    const fctx = fieldCanvas.getContext("2d") as Ctx2D | null;
    if (!fctx) return { field: null, overlay: null };
    const fimg = fctx.createImageData(mw, mh);

    // The overlay canvas pads 2px beyond the shape: the side shade and half
    // the specular stroke live in that outside band (dom/index.ts x-2 w+4).
    const pad = 2;
    const bw = w + pad * 2, bh = h + pad * 2;
    const ok = pixelScale(bw, bh);
    const omw = Math.max(1, Math.round(bw * ok));
    const omh = Math.max(1, Math.round(bh * ok));
    const overlayCanvas = env.canvas(omw, omh);
    const octx = overlayCanvas.getContext("2d") as Ctx2D | null;
    if (!octx) return { field: null, overlay: null };
    const oimg = octx.createImageData(omw, omh);

    for (let pass = 0; pass < 2; pass++) {
      const isField = pass === 0;
      const cw = isField ? w : bw, ch = isField ? h : bh;
      const scale = isField ? k : ok;
      const width = isField ? mw : omw, height = isField ? mh : omh;
      const img = isField ? fimg : oimg;
      const data = img.data;
      // Anti-alias over one device pixel, so the edge is as crisp as the screen allows.
      const aa = 1 / scale;
      if (isField) {
        // The outline is symmetric about both axes: trace one quadrant and mirror it. The normal's
        // x flips across the vertical axis, its y across the horizontal one.
        const put = (o: number, nx: number, ny: number, edge: number, a: number) => {
          data[o] = Math.round(255 * (0.5 - nx * edge * 0.5));
          data[o + 1] = Math.round(255 * (0.5 - ny * edge * 0.5));
          data[o + 2] = 128;
          data[o + 3] = a;
        };
        const qw = Math.ceil(width / 2), qh = Math.ceil(height / 2);
        for (let j = 0; j < qh; j++) {
          const py = (j + 0.5) / scale - ch / 2;
          const jm = height - 1 - j;
          for (let i = 0; i < qw; i++) {
            const px = (i + 0.5) / scale - cw / 2;
            const im = width - 1 - i;
            const o1 = (j * width + i) * 4, o2 = (j * width + im) * 4;
            const o3 = (jm * width + i) * 4, o4 = (jm * width + im) * 4;
            let nx = 0, ny = 0, edge = 0, a = 255;
            if (Math.max(Math.abs(px) - (hw - p), Math.abs(py) - (hh - p)) >= -(bz + 4)) {
              const f = outlineField(px, py, outline);
              if (f.d >= -(bz + 4)) {
                const depth = sat(-f.d / bz);
                edge = lensFalloff ? (1 - depth) ** 4.44 : 1 - sat(sqrt((2 - depth) * depth));
                nx = f.nx; ny = f.ny;
                a = Math.round(255 * sat(0.5 - f.d / aa));
              }
            }
            put(o1, nx, ny, edge, a);
            put(o2, -nx, ny, edge, a);
            put(o3, nx, -ny, edge, a);
            put(o4, -nx, -ny, edge, a);
          }
        }
        fctx.putImageData(img, 0, 0);
        continue;
      }
      // Overlay rows across the middle only carry the left and right rims: jump over the inside.
      const innerX = hw - p - 10;
      const skipTo = Math.ceil((innerX + cw / 2) * scale - 0.5);
      for (let j = 0; j < height; j++) {
        const py = (j + 0.5) / scale - ch / 2;
        const middleRow = Math.abs(py) - (hh - p) < -10 && innerX > 0;
        for (let i = 0; i < width; i++) {
          const px = (i + 0.5) / scale - cw / 2;
          if (middleRow && px > -innerX && i < skipTo) {
            i = skipTo - 1;
            continue;
          }
          const o = (j * width + i) * 4;
          // Inside the inner frame (inset by the corner extent p) the outline is at least
          // -max(qx, qy) away, so the deep interior is known without tracing the outline.
          if (isField && Math.max(Math.abs(px) - (hw - p), Math.abs(py) - (hh - p)) < -(bz + 4)) {
            data[o] = 128; data[o + 1] = 128; data[o + 2] = 128; data[o + 3] = 255;
            continue;
          }
          if (!isField) {
            // Overlay: only a thin band around the outline carries anything. Outside the padded
            // shape and deep inside it (where the rim's glow has faded below one level) skip the trace.
            const qx = Math.abs(px) - (hw - p), qy = Math.abs(py) - (hh - p);
            if (Math.max(qx, qy) - p > pad + 6 || Math.max(qx, qy) < -10) continue;
          }
          const { d, nx, ny } = outlineField(px, py, outline);
          if (isField) {
            const coverage = sat(0.5 - d / aa);
            // Deep interior: neutral displacement, full coverage.
            if (d < -(bz + 4)) {
              data[o] = 128; data[o + 1] = 128; data[o + 2] = 128; data[o + 3] = 255;
              continue;
            }
            // core/optics.ts: circular falloff, full at the lip. The lens profile instead
            // eases off over the whole band, (1 - depth)^4.44, like a thick photo lens.
            const depth = sat(-d / bz);
            const edge = lensFalloff ? (1 - depth) ** 4.44 : 1 - sat(sqrt((2 - depth) * depth));
            data[o] = Math.round(255 * (0.5 - nx * edge * 0.5));
            data[o + 1] = Math.round(255 * (0.5 - ny * edge * 0.5));
            data[o + 2] = 128;
            data[o + 3] = Math.round(255 * coverage);
          } else {
            // Overlay plane: skip clearly-empty pixels quickly. qx/qy are
            // distances beyond the INNER frame (inset by the corner extent
            // p); the boundary lies up to p further out, so the true distance
            // is at least max(qx, qy) - p.
            const coverage = sat(0.5 - d / aa);
            // Rim: one device pixel just inside the outline (d in CSS px, < 0 inside).
            // Nested glass (the selected segment) and glass on dark ground (the lock-screen card over
            // dark green, film 2:04) carry a brighter rim, two device pixels wide.
            const px1 = (nested || dark ? 1.7 : 1) / scale;
            const rim = sat((d + px1) / px1 + 0.5) * coverage;
            const strength = Math.min(1, rimStrength(nx, ny) * (dark ? 1.35 : 1) * (nested ? 1.45 : 1));
            // The lens darkens its outermost pixels a little (the bend and blur reach the backdrop
            // just outside); the glow is sized so the net edge reads like iOS: +6, +4, then flat.
            const glow = (nested ? 0.6 : 0.55) * strength * Math.exp(Math.min(0, d + px1) / 0.85) * coverage;
            const highlight = sat(strength * rim + glow * (1 - rim));
            const shade = 0;
            const alpha = highlight + shade * (1 - highlight);
            if (alpha <= 0.002) continue;
            if (tint) {
              const base = highlight / Math.max(alpha, 1e-5);
              data[o] = Math.round(255 * Math.min(1, base * (0.45 + 0.55 * tint[0])));
              data[o + 1] = Math.round(255 * Math.min(1, base * (0.45 + 0.55 * tint[1])));
              data[o + 2] = Math.round(255 * Math.min(1, base * (0.45 + 0.55 * tint[2])));
              data[o + 3] = Math.round(255 * alpha);
            } else {
              const light = ((dark ? 0.82 : 1) * highlight) / Math.max(alpha, 1e-5);
              data[o] = data[o + 1] = data[o + 2] = Math.round(255 * Math.min(1, light));
              data[o + 3] = Math.round(255 * alpha);
            }
          }
        }
      }
      (isField ? fctx : octx).putImageData(img, 0, 0);
    }
    return { field: fieldCanvas, overlay: overlayCanvas };
  } catch {
    return { field: null, overlay: null };
  }
}

// --------------------------------------------------------------------------
// Capsule 3-slice baking — dom/map-image.ts:13-17. Beyond two heights, a
// capsule's ends don't depend on its width: bake once at 3×height and slice
// the caps, stretching only the uniform middle.
// --------------------------------------------------------------------------

const bakeCache = new Map<string, MapCanvases>();

function capsuleShape(w: number, h: number, radius: number): boolean {
  return radius >= Math.min(w, h) / 2 - 0.75 && w >= h * 2;
}

function slicedCanvases(
  baked: MapCanvases, w: number, h: number
): MapCanvases {
  const cap = h / 2;
  /** Slice one plane. `sourcePad` is the pad already baked into the source
   * canvas (0 for the field, 2 for the overlay); `destPad` the destination's.
   * Caps stay unstretched; only the uniform middle stretches, running half a
   * pixel under each cap so slices never seam. */
  const bake = (source: AnyCanvas, sourcePad: number, destPad: number): AnyCanvas => {
    const cw = w + destPad * 2, ch = h + destPad * 2;
    const scale = pixelScale(cw, ch);
    const canvas = env.canvas(Math.max(1, Math.round(cw * scale)), Math.max(1, Math.round(ch * scale)));
    const ctx = canvas.getContext("2d") as Ctx2D;
    const sh = source.height;
    const sk = sh / (h + sourcePad * 2); // baked canvas scale
    const startX = sourcePad * sk;
    const capPx = cap * sk;
    const destCap = cap * scale;
    const startDest = destPad * scale;
    // Each cap carries its pad with it: source [0, pad + cap] lands on
    // destination [0, pad + cap], so the overlay's outside band (the outer
    // half of the specular stroke and the side shade) stays registered with
    // the shape. Drawing the cap without its pad shifted the left cap out by
    // the pad width and notched the rim where it met the middle slice.
    // The slices meet edge to edge on whole destination pixels. Overlapping
    // them (to hide seams) paints the translucent rim twice at each join and
    // leaves bright dots on the overlay.
    const capSrc = startX + capPx;
    const capDest = Math.round(startDest + destCap);
    const midDest = Math.max(1, canvas.width - 2 * capDest);
    ctx.drawImage(source, 0, 0, capSrc, sh, 0, 0, capDest, canvas.height);
    ctx.drawImage(source, capSrc, 0, Math.max(1, source.width - 2 * capSrc), sh, capDest, 0, midDest, canvas.height);
    ctx.drawImage(
      source, source.width - capSrc, 0, capSrc, sh,
      canvas.width - capDest, 0, capDest, canvas.height
    );
    return canvas;
  };
  return {
    field: baked.field ? bake(baked.field, 0, 0) : null,
    overlay: baked.overlay ? bake(baked.overlay, 2, 2) : null,
  };
}

export interface PlaneOptions {
  bezel: number;
  dark: boolean;
  tint?: [number, number, number];
  /** Glass inside another glass (a selected segment): brighter, wider rim. */
  nested?: boolean;
  /** Wide lens falloff instead of the circular lip. */
  lens?: boolean;
}

// The field and the overlay come out of the same pass: render once, hand out both.
const renderCache = new Map<string, MapCanvases>();
function rendered(w: number, h: number, radius: number, o: PlaneOptions): MapCanvases {
  const key = `${w}x${h}r${radius}b${o.bezel}${o.dark ? "d" : "l"}${o.tint ?? ""}${o.nested ? "n" : ""}${o.lens ? "L" : ""}`;
  let r = renderCache.get(key);
  if (!r) {
    r = renderCanvases(w, h, radius, o.bezel, o.dark, o.tint, o.nested, o.lens);
    if (renderCache.size > 8) renderCache.delete(renderCache.keys().next().value!);
    renderCache.set(key, r);
  }
  return r;
}

export const fieldKey = (w: number, h: number, radius: number, o: PlaneOptions) =>
  `${w}x${h}r${radius}b${o.bezel}${o.lens ? "L" : ""}`;
export const overlayKey = (w: number, h: number, radius: number, o: PlaneOptions) =>
  `${w}x${h}r${radius}${o.dark ? "d" : "l"}${o.tint ?? ""}${o.nested ? "n" : ""}`;

/** One map plane as a canvas: capsules are baked once per height and sliced, the rest rendered. */
export function planeCanvas(kind: "field" | "overlay", w: number, h: number, radius: number, o: PlaneOptions): AnyCanvas | null {
  if (capsuleShape(w, h, radius)) {
    const baked = capsuleBake(h, radius, o);
    if (baked[kind]) return slicedCanvases(baked, w, h)[kind];
  }
  return rendered(w, h, radius, o)[kind];
}

function capsuleBake(h: number, radius: number, o: PlaneOptions): MapCanvases {
  const key = `bake|h${h}|r${radius}|b${o.bezel}|${o.dark ? "d" : "l"}|${o.tint ?? ""}|${o.nested ? "n" : ""}|${o.lens ? "L" : ""}`;
  let baked = bakeCache.get(key);
  if (!baked) {
    // Overlay tint/dark matter, field only geometry; bake once with both.
    baked = renderCanvases(h * 3, h, radius, o.bezel, o.dark, o.tint, o.nested, o.lens);
    if (bakeCache.size > 16) bakeCache.delete(bakeCache.keys().next().value!);
    bakeCache.set(key, baked);
  }
  return baked;
}

