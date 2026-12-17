"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { fieldKey, overlayKey, planeCanvas, resolveRadius, squircleOutline, type AnyCanvas, type PlaneOptions } from "./glass-maps";

const POSITION = new Set(["static", "fixed", "absolute", "relative", "sticky"]);

function cn(...inputs: Array<string | false | null | undefined>): string {
  const classes = inputs.filter(Boolean).join(" ").split(/\s+/).filter(Boolean);
  let lastPos = -1;
  classes.forEach((c, i) => {
    if (POSITION.has(c)) lastPos = i;
  });
  return classes.filter((c, i) => !(POSITION.has(c) && i !== lastPos)).join(" ");
}

// --------------------------------------------------------------------------
// Public types
// --------------------------------------------------------------------------

export type LiquidGlassMode = "auto" | "refract" | "frost";
export type GlassMaterial = "clear" | "regular";
export type GlassAppearance = "light" | "dark";
export type GlassMotion = "full" | "reduced" | "none";
export type GlassEngine = "chromium" | "webkit" | "gecko";

export interface LiquidGlassOptions {
  /** Glass fill. "clear" = pure refraction, "regular" = frosted. Default "clear". */
  material?: GlassMaterial;
  /** Light or dark calibration of tone, rim and glow. Default "light". */
  appearance?: GlassAppearance;
  /** Rim pull in px, per usage: 0 disables the bend entirely, small values
   * (5–8) suit thumbs and chips, 18 the default suits buttons and cards,
   * large surfaces can take 40–60. Nested glass caps its default at 8. */
  refraction?: number;
  /** Width (px) of the curved edge. Default half the short side, capped at 32. */
  bezel?: number;
  /** Smoothing blur (px) applied after the bend. Default 1. */
  blur?: number;
  /** Fallback saturation where the filter chain can't run. Default 1.2. */
  saturation?: number;
  /** Fallback brightness where the filter chain can't run. Default 1.05. */
  brightness?: number;
  /** Chromatic split at the rim, 0–1. Default 0. */
  dispersion?: number;
  /** Blur (px) where the browser can't refract. Default 10. */
  fallbackBlur?: number;
  /** "auto" refracts on Chromium, frosts elsewhere. Default "auto". */
  mode?: LiquidGlassMode;
  /**
   * Opt in to press/drag spring physics and the pointer-tracked glow
   * (hover highlight, click grow, drag squish). Off by default — plain
   * surfaces stay inert; enable for buttons and controls.
   */
  interactive?: boolean;
  /** Motion level; "full" respects prefers-reduced-motion. Default "full". */
  motion?: GlassMotion;
  /** Spring the glass outline when its size changes. Default false. */
  fluid?: boolean;
  /** Tint color as #rrggbb. Colors transmitted light like pigmented glass. */
  tint?: string;
  /**
   * Lens profile, 0–1.45 (the "Refraction" slider of a photo lens: 0.55 = 55 %).
   * When set, the edge pulls the backdrop inward over a wide band that scales with
   * the element (a 283×389 card bends 43 px at 0.55), and `refraction`/`bezel`
   * are derived from the size unless given.
   */
  lens?: number;
  /** Rim light, 0–1. 0 = no specular edge at all. Default 1. */
  highlight?: number;
  /** No tone curve: the backdrop passes through untouched apart from the bend. Default false. */
  pure?: boolean;
}

export interface LiquidGlassProps
  extends React.HTMLAttributes<HTMLDivElement>,
    LiquidGlassOptions,
    Omit<VariantProps<typeof glassVariants>, "material"> {
  /** Render the single child element as the glass surface instead of a div. */
  asChild?: boolean;
}

export interface LiquidGlassButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    LiquidGlassOptions,
    Omit<VariantProps<typeof glassButtonVariants>, "material"> {
  /** Render the single child element as the glass surface instead of a button. */
  asChild?: boolean;
}

// --------------------------------------------------------------------------
// Tokens & variants
// --------------------------------------------------------------------------

const COMPONENT_THEME = {
  "--lg-spring": "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
  "--lg-shadow": "0 2px 8px rgb(0 0 0 / 0.1), 0 8px 24px -6px rgb(0 0 0 / 0.16)",
} as React.CSSProperties;

const glassVariants = cva("relative isolate rounded-3xl", {
  variants: { material: { clear: "", regular: "" } },
  defaultVariants: { material: "clear" },
});

const glassButtonVariants = cva(
  [
    "relative isolate inline-flex cursor-pointer select-none items-center justify-center gap-2",
    "rounded-full border-0 bg-transparent outline-none text-foreground",
    "focus-visible:ring-2 focus-visible:ring-white/70",
  ].join(" "),
  {
    variants: {
      material: { clear: "", regular: "" },
      size: {
        default: "px-12 py-5 text-sm font-semibold tracking-wide",
        sm: "px-6 py-2.5 text-xs font-semibold tracking-wide",
        lg: "px-14 py-6 text-base font-semibold tracking-wide",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: { material: "clear", size: "default" },
  }
);

// --------------------------------------------------------------------------
// Environment
// --------------------------------------------------------------------------

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

let detectedEngine: GlassEngine | null = null;

/** Chromium renders SVG filters in backdrop-filter; the others frost.
 * Chrome's UA contains "Safari/", so Safari is detected by NOT having any
 * Chromium token — never by the presence of "Safari" alone. */
export function detectEngine(): GlassEngine {
  if (detectedEngine) return detectedEngine;
  if (typeof navigator === "undefined") return "webkit";
  const ua = navigator.userAgent;
  if (/Firefox\//.test(ua)) {
    detectedEngine = "gecko";
    return detectedEngine;
  }
  const brands = (
    navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }
  ).userAgentData?.brands;
  if (brands && brands.length) {
    const chromium = brands.some((b) =>
      /Chromium|Google Chrome|Microsoft Edge/i.test(b.brand)
    );
    detectedEngine = chromium ? "chromium" : "webkit";
    return detectedEngine;
  }
  // userAgentData is missing on non-secure origins; fall back to the UA.
  const chromium =
    /(Chrome|Chromium|Edg|SamsungBrowser)\/\d+/.test(ua) && !/Firefox\//.test(ua);
  detectedEngine = chromium ? "chromium" : "webkit";
  return detectedEngine;
}

let detectedMode: "refract" | "frost" | null = null;

function detectMode(): "refract" | "frost" {
  if (detectedMode) return detectedMode;
  // auto genuinely tries refraction: only a definitively non-Chromium
  // engine frosts. If map generation then fails per element, that element
  // degrades to frost on its own (field === "" path).
  detectedMode = detectEngine() === "chromium" ? "refract" : "frost";
  return detectedMode;
}

// --------------------------------------------------------------------------
// Springs — verbatim port of core/spring.ts
// --------------------------------------------------------------------------

interface SpringOptions {
  duration: number;
  bounce: number;
}

const springs = {
  press: { duration: 0.24, bounce: 0.2 },
  release: { duration: 0.5, bounce: 0.42 },
  glow: { duration: 0.42, bounce: 0 },
  track: { duration: 0.18, bounce: 0 },
  /** A surface flowing to a new layout (core/spring.ts springs.layout). */
  layout: { duration: 0.4, bounce: 0.16 },
} as const satisfies Record<string, SpringOptions>;

class Spring {
  value: number;
  velocity = 0;
  target: number;
  private stiffness = 0;
  private damping = 0;
  constructor(value: number, options: SpringOptions) {
    this.value = value;
    this.target = value;
    this.configure(options);
  }
  configure({ duration, bounce }: SpringOptions): this {
    const omega = (2 * Math.PI) / duration;
    this.stiffness = omega * omega;
    this.damping =
      bounce >= 0
        ? (4 * Math.PI * (1 - bounce)) / duration
        : (4 * Math.PI) / (duration * (1 + bounce));
    return this;
  }
  jump(value: number): this {
    this.value = this.target = value;
    this.velocity = 0;
    return this;
  }
  get settled(): boolean {
    return this.value === this.target && this.velocity === 0;
  }
  step(dt: number): this {
    if (this.settled || !(dt > 0)) return this;
    const omega = Math.sqrt(this.stiffness);
    const zeta = this.damping / (2 * omega);
    const x0 = this.value - this.target;
    const v0 = this.velocity;
    let x: number, v: number;
    if (zeta < 1) {
      const wd = omega * Math.sqrt(1 - zeta * zeta);
      const decay = Math.exp(-zeta * omega * dt);
      const a = x0;
      const b = (v0 + zeta * omega * x0) / wd;
      const cos = Math.cos(wd * dt);
      const sin = Math.sin(wd * dt);
      x = decay * (a * cos + b * sin);
      v = decay * ((b * wd - zeta * omega * a) * cos - (a * wd + zeta * omega * b) * sin);
    } else if (zeta === 1) {
      const decay = Math.exp(-omega * dt);
      const b = v0 + omega * x0;
      x = decay * (x0 + b * dt);
      v = decay * (b - omega * (x0 + b * dt));
    } else {
      const root = omega * Math.sqrt(zeta * zeta - 1);
      const r1 = -zeta * omega + root;
      const r2 = -zeta * omega - root;
      const c2 = (v0 - r1 * x0) / (r2 - r1);
      const c1 = x0 - c2;
      const e1 = Math.exp(r1 * dt);
      const e2 = Math.exp(r2 * dt);
      x = c1 * e1 + c2 * e2;
      v = c1 * r1 * e1 + c2 * r2 * e2;
    }
    const scale = Math.max(1, Math.abs(this.target), Math.abs(x0));
    if (Math.abs(x) < 1e-4 * scale && Math.abs(v) < 1e-3 * scale) {
      this.value = this.target;
      this.velocity = 0;
    } else {
      this.value = this.target + x;
      this.velocity = v;
    }
    return this;
  }
}

function rubberBand(offset: number, limit: number, coefficient = 0.55): number {
  if (limit <= 0) return 0;
  const magnitude = Math.abs(offset);
  return Math.sign(offset) * limit * (1 - 1 / (magnitude * coefficient / limit + 1));
}

let reducedQuery: MediaQueryList | undefined;

function resolveMotion(motion: GlassMotion | undefined): GlassMotion {
  if (motion === "none" || motion === "reduced") return motion;
  if (typeof matchMedia !== "function") return "full";
  reducedQuery ??= matchMedia("(prefers-reduced-motion: reduce)");
  return reducedQuery.matches ? "reduced" : "full";
}

// --------------------------------------------------------------------------
// Material presets — core/materials.ts
// --------------------------------------------------------------------------

const MATERIALS = {
  clear: {
    light: { shadowLift: 0.18, highlightRolloff: 0 },
    dark: { shadowLift: 0.25, highlightRolloff: 0.2 },
  },
  regular: {
    // Matched to iOS 26 (camera mode pill, Music tab bar): the backdrop stays
    // legible, softened — a sharp edge spreads ≈ 5 pt (10–90 %) through it.
    blur: 1.6,
    light: { fillSigma: 4, fillOpacity: 0.34, tone: [0.349, 0.67, -0.1113, 1.1031] as const },
    dark: { fillSigma: 4, fillOpacity: 0.65, tone: [0.105, 0.83, -0.2091, 1.0648] as const },
  },
} as const;

// --------------------------------------------------------------------------
// Tone tables — dom/material-graph.ts (nested adds the in-glass light
// response: a dark clear glass inside another glass reads differently)
// --------------------------------------------------------------------------

const toneTableCache = new Map<string, string>();

function toneTable(material: GlassMaterial, appearance: GlassAppearance, nested: boolean): string {
  const key = `${material}|${appearance}|${nested ? "n" : ""}`;
  const cached = toneTableCache.get(key);
  if (cached) return cached;
  const dark = appearance === "dark";
  let values: number[];
  if (material === "regular") {
    const [a, b, q] = (dark ? MATERIALS.regular.dark : MATERIALS.regular.light).tone;
    const toneWeight = dark ? 0.9 : 0.8;
    values = Array.from({ length: 33 }, (_, n) => {
      const v = n / 32;
      return toneWeight * (a + b * v + q * v * v) + (1 - toneWeight) * v;
    });
  } else {
    const spec = dark ? MATERIALS.clear.dark : MATERIALS.clear.light;
    values = Array.from({ length: 33 }, (_, n) => {
      const v = n / 32;
      const tone = v + spec.shadowLift * (1 - v) ** 3 - spec.highlightRolloff * v ** 3;
      const tinted = dark ? 0.38 * v + 0.2 : 0.78 * v + 0.26;
      const tintWeight = dark ? 0.14 : 0.06;
      const layerLight = nested ? (dark ? 0.08 : 0.14) * (1 - v) : 0;
      return Math.max(0, Math.min(1, (1 - tintWeight) * tone + tintWeight * tinted + layerLight));
    });
  }
  const table = values.map((v) => v.toFixed(5)).join(" ");
  toneTableCache.set(key, table);
  return table;
}

function tintChannels(tint: string | undefined): [number, number, number] | undefined {
  if (!tint || !/^#[\da-f]{6}$/i.test(tint)) return undefined;
  return [
    parseInt(tint.slice(1, 3), 16) / 255,
    parseInt(tint.slice(3, 5), 16) / 255,
    parseInt(tint.slice(5, 7), 16) / 255,
  ];
}

// --------------------------------------------------------------------------
// Map URL caches. The maps themselves live in glass-maps.ts; a worker bakes them when it can.
// --------------------------------------------------------------------------

const sqrt = Math.sqrt;
const fieldCache = new Map<string, string>();
const overlayCache = new Map<string, string>();
const CACHE_LIMIT = 64;

function remember(cache: Map<string, string>, key: string, make: () => string): string {
  const cached = cache.get(key);
  if (cached) return cached;
  const value = make();
  if (!value) return value;
  store(cache, key, value);
  return value;
}
function store(cache: Map<string, string>, key: string, value: string) {
  cache.set(key, value);
  if (cache.size > CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
}

const encode = (c: AnyCanvas | null) => (c && "toDataURL" in c ? c.toDataURL("image/png") : "");

function fieldURL(w: number, h: number, radius: number, o: PlaneOptions): string {
  return remember(fieldCache, fieldKey(w, h, radius, o), () => encode(planeCanvas("field", w, h, radius, o)));
}

function overlayURL(w: number, h: number, radius: number, o: PlaneOptions): string {
  return remember(overlayCache, overlayKey(w, h, radius, o), () => encode(planeCanvas("overlay", w, h, radius, o)));
}

// The per-pixel pass runs in a worker (OffscreenCanvas), so baking a screenful of glass never
// blocks the page. Requests for the same maps share one job.
let bakeWorker: Worker | null | undefined;
const bakeJobs = new Map<string, Promise<boolean>>();
let jobId = 0;
const bakeReplies = new Map<number, (r: { field: string; overlay: string } | null) => void>();
function worker(): Worker | null {
  if (bakeWorker !== undefined) return bakeWorker;
  try {
    if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") throw 0;
    bakeWorker = new Worker(new URL("./glass-maps.worker.ts", import.meta.url), { type: "module" });
    bakeWorker.onmessage = (e: MessageEvent<{ id: number; field: string; overlay: string } | { id: number; error: true }>) => {
      const done = bakeReplies.get(e.data.id);
      bakeReplies.delete(e.data.id);
      done?.("error" in e.data ? null : e.data);
    };
    bakeWorker.onerror = () => {
      bakeWorker = null;
      bakeReplies.forEach((f) => f(null));
      bakeReplies.clear();
    };
  } catch {
    bakeWorker = null;
  }
  return bakeWorker;
}
/** Bakes both planes off the main thread; resolves true once they are in the caches. */
function bakeAsync(w: number, h: number, radius: number, o: PlaneOptions): Promise<boolean> | null {
  const fk = fieldKey(w, h, radius, o), ok = overlayKey(w, h, radius, o);
  if (fieldCache.has(fk) && overlayCache.has(ok)) return null;
  const wk = worker();
  if (!wk) return null;
  const key = fk + "|" + ok;
  let job = bakeJobs.get(key);
  if (!job) {
    job = new Promise<boolean>((resolve) => {
      const id = ++jobId;
      bakeReplies.set(id, (r) => {
        bakeJobs.delete(key);
        if (!r) return resolve(false);
        if (r.field) store(fieldCache, fk, r.field);
        if (r.overlay) store(overlayCache, ok, r.overlay);
        resolve(true);
      });
      wk.postMessage({ id, w, h, radius, o, dpr: window.devicePixelRatio || 1 });
    });
    bakeJobs.set(key, job);
  }
  return job;
}

// --------------------------------------------------------------------------
// Shared filter host — scene-level composition, lite: identical geometry +
// params share ONE <filter> in a single document-level defs host, so a
// toolbar of identical buttons costs one filter and one set of maps.
// --------------------------------------------------------------------------

let defsHost: SVGSVGElement | null = null;
const filterRefs = new Map<string, { el: SVGFilterElement; count: number }>();

function host(): SVGSVGElement {
  if (defsHost) return defsHost;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "fixed";
  svg.style.width = "0";
  svg.style.height = "0";
  svg.style.overflow = "hidden";
  svg.style.pointerEvents = "none";
  document.body.appendChild(svg);
  defsHost = svg;
  return svg;
}

// One shared observer for every glass on the page: when several come near the viewport in the
// same frame, all sizes are read first (one layout), then all maps are written.
type NearTask = () => () => void;
const nearTasks = new Map<Element, NearTask>();
let nearGate: IntersectionObserver | null = null;
// Each glass bakes in its own task, so a screenful of glass never becomes one long freeze.
const writeQueue: (() => void)[] = [];
let draining = false;
function queueWrites(writes: (() => void)[]) {
  writeQueue.push(...writes);
  if (draining) return;
  draining = true;
  const next = () => {
    const w = writeQueue.shift();
    if (!w) {
      draining = false;
      return;
    }
    w();
    setTimeout(next, 0);
  };
  setTimeout(next, 0);
}
function watchNear(el: Element, task: NearTask): () => void {
  if (typeof IntersectionObserver === "undefined") {
    task()();
    return () => {};
  }
  nearGate ??= new IntersectionObserver(
    (entries) => {
      const writes: (() => void)[] = [];
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const t = nearTasks.get(e.target);
        if (!t) continue;
        nearTasks.delete(e.target);
        nearGate!.unobserve(e.target);
        writes.push(t());
      }
      queueWrites(writes);
    },
    { rootMargin: "100% 0px" }
  );
  nearTasks.set(el, task);
  nearGate.observe(el);
  return () => {
    if (nearTasks.delete(el)) nearGate?.unobserve(el);
  };
}

function acquireFilter(id: string, markup: string): void {
  const existing = filterRefs.get(id);
  if (existing) {
    existing.count++;
    return;
  }
  const filter = document.createElementNS("http://www.w3.org/2000/svg", "filter");
  filter.setAttribute("id", id);
  filter.setAttribute("color-interpolation-filters", "sRGB");
  filter.innerHTML = markup;
  host().appendChild(filter);
  filterRefs.set(id, { el: filter, count: 1 });
}

function releaseFilter(id: string): void {
  const entry = filterRefs.get(id);
  if (!entry) return;
  // Keep the <filter> a moment after its last user lets go: on a theme switch the old id is
  // released before the glass re-renders with the new one, and a backdrop-filter pointing at a
  // missing filter paints nothing for those frames (the glass blinked out).
  if (--entry.count <= 0) {
    setTimeout(() => {
      if (entry.count <= 0 && filterRefs.get(id) === entry) {
        entry.el.remove();
        filterRefs.delete(id);
      }
    }, 1000);
  }
}

/** The reference's per-lens chain (lens-layers.ts:181-204) as markup. */
function filterMarkup(opts: {
  w: number; h: number; field: string; material: GlassMaterial; appearance: GlassAppearance;
  refraction: number; dispersion: number; tint?: [number, number, number]; nested: boolean; pure?: boolean;
}): string {
  const { w, h, field, material, appearance, refraction, dispersion, tint, nested, pure } = opts;
  const dark = appearance === "dark";
  const spec = material === "regular" ? (dark ? MATERIALS.regular.dark : MATERIALS.regular.light) : null;
  const parts: string[] = [
    `<feImage href="${field}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="field"/>`,
  ];
  let base = "SourceGraphic";
  if (spec) {
    parts.push(
      `<feGaussianBlur in="SourceGraphic" stdDeviation="${MATERIALS.regular.blur}" result="frost"/>`,
      `<feGaussianBlur in="SourceGraphic" stdDeviation="${spec.fillSigma}" result="fill"/>`,
      `<feBlend in="frost" in2="fill" mode="${dark ? "darken" : "lighten"}" result="blend"/>`,
      `<feComposite in="blend" in2="frost" operator="arithmetic" k2="${spec.fillOpacity}" k3="${1 - spec.fillOpacity}" result="mix"/>`
    );
    base = "mix";
  }
  if (dispersion > 0) {
    const s = refraction * 2;
    parts.push(
      `<feDisplacementMap in="${base}" in2="field" scale="${s * (1 + dispersion)}" xChannelSelector="R" yChannelSelector="G" result="dr"/>`,
      `<feDisplacementMap in="${base}" in2="field" scale="${s}" xChannelSelector="R" yChannelSelector="G" result="dg"/>`,
      `<feDisplacementMap in="${base}" in2="field" scale="${s * (1 - dispersion)}" xChannelSelector="R" yChannelSelector="G" result="db"/>`,
      `<feColorMatrix in="dr" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r"/>`,
      `<feColorMatrix in="dg" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g"/>`,
      `<feColorMatrix in="db" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b"/>`,
      `<feBlend in="r" in2="g" mode="screen" result="rg"/>`,
      `<feBlend in="rg" in2="b" mode="screen" result="refracted"/>`
    );
  } else {
    // With dispersion the three passes above already did the bend; bending
    // their result a second time doubled the refraction.
    parts.push(
      `<feDisplacementMap in="${base}" in2="field" scale="${refraction * 2}" xChannelSelector="R" yChannelSelector="G" result="refracted"/>`
    );
  }
  let color = "refracted";
  if (!pure) {
    const table = toneTable(material, appearance, nested);
    parts.push(
      `<feComponentTransfer in="refracted" result="tone"><feFuncR type="table" tableValues="${table}"/><feFuncG type="table" tableValues="${table}"/><feFuncB type="table" tableValues="${table}"/></feComponentTransfer>`
    );
    color = "tone";
  }
  if (material === "regular") {
    parts.push(`<feColorMatrix in="${color}" type="saturate" values="${spec!.tone[3]}" result="color"/>`);
    color = "color";
  }
  if (tint) {
    const body = material === "regular" ? 0.78 : 0.68;
    const rest = 1 - body;
    parts.push(
      `<feColorMatrix in="${color}" type="saturate" values="0" result="luminance"/>`,
      `<feComponentTransfer in="luminance" result="tinted">`,
      `<feFuncR type="linear" slope="${tint[0] * rest}" intercept="${tint[0] * body}"/>`,
      `<feFuncG type="linear" slope="${tint[1] * rest}" intercept="${tint[1] * body}"/>`,
      `<feFuncB type="linear" slope="${tint[2] * rest}" intercept="${tint[2] * body}"/>`,
      `<feFuncA type="linear" slope="${rest}" intercept="${body}"/>`,
      `</feComponentTransfer>`
    );
    color = "tinted";
  }
  parts.push(`<feComposite in="${color}" in2="field" operator="in"/>`);
  return parts.join("");
}

// --------------------------------------------------------------------------
// Interaction — dom/interaction.ts port
// --------------------------------------------------------------------------

const claimed = new WeakSet<Event>();
const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

function disabled(element: HTMLElement): boolean {
  return element.matches(":disabled, [data-disabled], [aria-disabled='true']");
}

function attachInteraction(element: HTMLElement, motion: () => GlassMotion): { dispose(): void } {
  const view = element.ownerDocument.defaultView!;
  const saved = { translate: element.style.translate, scale: element.style.scale };
  const tx = new Spring(0, springs.track);
  const ty = new Spring(0, springs.track);
  const press = new Spring(0, springs.press);
  const glow = new Spring(0, springs.glow);
  let pointer: {
    id: number; x: number; y: number; cx: number; cy: number;
    clientX: number; clientY: number;
  } | null = null;
  let keyboard = false, hovering = false, previous = 0, written = false;
  let glowX = 0, glowY = 0;
  let raf = 0, awake = false;

  const writeStyle = (name: string, value: string) => {
    if (element.style.getPropertyValue(name) !== value) element.style.setProperty(name, value);
  };
  const size = () => ({ width: element.offsetWidth || 1, height: element.offsetHeight || 1 });
  const layout = () => {
    const rect = element.getBoundingClientRect();
    const { width, height } = size();
    return {
      cx: rect.left + rect.width / 2 - tx.value,
      cy: rect.top + rect.height / 2 - ty.value,
      width, height, rect,
    };
  };
  const light = (x: number, y: number) => {
    const { rect, width, height } = layout();
    glowX = ((x - rect.left) * width) / (rect.width || 1);
    glowY = ((y - rect.top) * height) / (rect.height || 1);
  };
  const set = (spring: Spring, target: number, options: SpringOptions) => {
    spring.configure(options).target = target;
  };

  function move(event: PointerEvent) {
    if (!pointer || event.pointerId !== pointer.id) return;
    pointer.clientX = event.clientX;
    pointer.clientY = event.clientY;
  }
  function release(event?: PointerEvent) {
    if (event && (!pointer || event.pointerId !== pointer.id)) return;
    pointer = null;
    view.removeEventListener("pointermove", move);
    view.removeEventListener("pointerup", release);
    view.removeEventListener("pointercancel", release);
    set(press, 0, springs.release);
    set(tx, 0, springs.release);
    set(ty, 0, springs.release);
    set(glow, hovering ? 0.35 : 0, springs.glow);
  }
  function down(event: PointerEvent) {
    if (claimed.has(event) || event.button !== 0 || disabled(element)) return;
    claimed.add(event);
    const { cx, cy } = layout();
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, cx, cy, clientX: event.clientX, clientY: event.clientY };
    light(event.clientX, event.clientY);
    set(press, 1, springs.press);
    set(glow, 1, springs.press);
    const { width, height } = size();
    const follow = { duration: springs.track.duration + 0.0005 * Math.max(width, height), bounce: 0 };
    set(tx, 0, follow);
    set(ty, 0, follow);
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", release);
    view.addEventListener("pointercancel", release);
  }
  function hover(event: PointerEvent) {
    if (event.pointerType === "touch" || !view.matchMedia(HOVER_QUERY).matches) return;
    hovering = event.type !== "pointerleave";
    if (hovering) light(event.clientX, event.clientY);
    if (!pointer && !keyboard) set(glow, hovering ? 0.35 : 0, springs.glow);
  }
  function key(event: KeyboardEvent) {
    if (event.key !== " " && event.key !== "Enter") return;
    if (event.type === "keydown") {
      if (event.repeat || claimed.has(event) || disabled(element) || pointer) return;
      claimed.add(event);
      keyboard = true;
      const { width, height } = size();
      glowX = width / 2;
      glowY = height / 2;
      set(press, 1, springs.press);
      set(glow, 1, springs.press);
    } else if (keyboard) {
      keyboard = false;
      set(press, 0, springs.release);
      set(glow, hovering ? 0.35 : 0, springs.glow);
    }
  }
  function drag(event: DragEvent) {
    if (!pointer) return;
    const origin = event.target as Node | null;
    const source = origin?.nodeType === 1 ? (origin as Element) : origin?.parentElement;
    if (!source?.closest('[draggable="true"]')) event.preventDefault();
  }
  const blur = () => {
    if (keyboard) {
      keyboard = false;
      set(press, 0, springs.release);
      set(glow, 0, springs.glow);
    }
  };

  function frame(now: number): boolean {
    const dt = previous ? Math.max(0, (now - previous) / 1000) : 1 / 60;
    previous = now;
    const level = motion();
    const { width, height } = size();
    if (pointer) {
      const { cx, cy } = layout();
      const small = Math.max(width, height) <= 72;
      const ox = small
        ? pointer.clientX - pointer.x - (cx - pointer.cx)
        : pointer.clientX - Math.max(cx - width / 2, Math.min(cx + width / 2, pointer.clientX));
      const oy = small
        ? pointer.clientY - pointer.y - (cy - pointer.cy)
        : pointer.clientY - Math.max(cy - height / 2, Math.min(cy + height / 2, pointer.clientY));
      const limit = small
        ? 4 + 0.15 * Math.max(width, height)
        : Math.min(10, 3 + 0.04 * Math.max(width, height));
      tx.target = rubberBand(ox, limit);
      ty.target = rubberBand(oy, limit);
      light(pointer.clientX, pointer.clientY);
    }
    for (const spring of [tx, ty, press, glow]) spring.step(dt);
    const elastic = level === "full";
    const grow = elastic ? Math.min(0.16, 8 / Math.max(width, height)) * press.value : 0;
    const cap = Math.max(width, height) <= 72 ? 0.2 : 0.12;
    const ex = elastic ? Math.min(cap, 0.5 * Math.abs(tx.value) / width + 0.00007 * Math.abs(tx.velocity)) : 0;
    const ey = elastic ? Math.min(cap, 0.5 * Math.abs(ty.value) / height + 0.00007 * Math.abs(ty.velocity)) : 0;
    const sx = ((1 + grow) * (1 + ex)) / sqrt(1 + ey);
    const sy = ((1 + grow) * (1 + ey)) / sqrt(1 + ex);
    const moved = elastic && (Math.abs(tx.value) > 0.01 || Math.abs(ty.value) > 0.01);
    const scaled = Math.abs(sx - 1) > 1e-4 || Math.abs(sy - 1) > 1e-4;
    const lit = glow.value > 0.001;
    if (moved || scaled || lit || pointer || keyboard) {
      written = true;
      writeStyle("translate", moved ? `${tx.value.toFixed(3)}px ${ty.value.toFixed(3)}px` : saved.translate);
      writeStyle("scale", scaled ? `${sx.toFixed(5)} ${sy.toFixed(5)}` : saved.scale);
      writeStyle("--lg-glow", lit ? glow.value.toFixed(4) : "0");
      writeStyle("--lg-glow-x", `${glowX.toFixed(2)}px`);
      writeStyle("--lg-glow-y", `${glowY.toFixed(2)}px`);
      writeStyle("--lg-glow-size", `${Math.max(36, Math.min(180, Math.max(width, height) * 0.9)).toFixed(1)}px`);
      if (pointer || keyboard) {
        if (element.dataset.glassPressed !== "") element.dataset.glassPressed = "";
      } else if (element.dataset.glassPressed !== undefined) delete element.dataset.glassPressed;
    } else if (written) {
      written = false;
      element.style.translate = saved.translate;
      element.style.scale = saved.scale;
      for (const name of ["--lg-glow", "--lg-glow-x", "--lg-glow-y", "--lg-glow-size"])
        element.style.removeProperty(name);
      delete element.dataset.glassPressed;
    }
    const active = Boolean(pointer) || [tx, ty, press, glow].some((spring) => !spring.settled);
    if (!active) previous = 0;
    return active;
  }

  const loop = (now: number) => {
    const active = frame(now);
    if (active) raf = view.requestAnimationFrame(loop);
    else awake = false;
  };
  const wake = () => {
    if (!awake) {
      awake = true;
      raf = view.requestAnimationFrame(loop);
    }
  };

  element.addEventListener("pointerdown", down);
  element.addEventListener("dragstart", drag);
  element.addEventListener("pointerenter", hover);
  element.addEventListener("pointermove", hover);
  element.addEventListener("pointerleave", hover);
  element.addEventListener("keydown", key);
  element.addEventListener("keyup", key);
  element.addEventListener("focusout", blur);
  element.addEventListener("pointerdown", wake);
  element.addEventListener("pointerenter", wake);
  element.addEventListener("keydown", wake);

  return {
    dispose() {
      release();
      view.cancelAnimationFrame(raf);
      awake = false;
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("dragstart", drag);
      element.removeEventListener("pointerenter", hover);
      element.removeEventListener("pointermove", hover);
      element.removeEventListener("pointerleave", hover);
      element.removeEventListener("keydown", key);
      element.removeEventListener("keyup", key);
      element.removeEventListener("focusout", blur);
      element.removeEventListener("pointerdown", wake);
      element.removeEventListener("pointerenter", wake);
      element.removeEventListener("keydown", wake);
      element.style.translate = saved.translate;
      element.style.scale = saved.scale;
      for (const name of ["--lg-glow", "--lg-glow-x", "--lg-glow-y", "--lg-glow-size"])
        element.style.removeProperty(name);
      delete element.dataset.glassPressed;
    },
  };
}

// --------------------------------------------------------------------------
// Hook
// --------------------------------------------------------------------------

interface MapState {
  field: string;
  overlay: string;
  clip: string;
  w: number;
  h: number;
  filterId: string;
}

function useLiquidGlass(options: LiquidGlassOptions, rootRef: React.RefObject<HTMLElement | null>) {
  const {
    material = "clear",
    appearance = "light",
    refraction,
    bezel,
    blur = 1,
    saturation = 1.2,
    brightness = 1.05,
    dispersion = 0,
    fallbackBlur = 10,
    mode: requestedMode = "auto",
    interactive = false,
    motion,
    fluid = false,
    tint,
    lens: lensBend,
    highlight = 1,
    pure = false,
  } = options;

  const lensRef = React.useRef<HTMLSpanElement | null>(null);
  const mapRef = React.useRef<MapState | null>(null);
  const [mode, setMode] = React.useState<"refract" | "frost">("frost");
  const [map, setMap] = React.useState<MapState | null>(null);
  // Fluid layout: the glass springs from its old size to the new one.
  const [fluidFrame, setFluidFrame] = React.useState<{ w: number; h: number } | null>(null);
  const [elementSize, setElementSize] = React.useState<{ w: number; h: number } | null>(null);
  const fluidRef = useRefLatest({ fluid });
  const tintRGB = React.useMemo(() => tintChannels(tint), [tint]);
  const dark = appearance === "dark";
  const engine = React.useMemo(() => (typeof window === "undefined" ? "chromium" : detectEngine()), []);

  useIsoLayoutEffect(() => {
    setMode(requestedMode === "auto" ? detectMode() : requestedMode);
  }, [requestedMode]);

  useIsoLayoutEffect(() => {
    if (!interactive) return;
    const element = rootRef.current;
    if (!element) return;
    const interaction = attachInteraction(element, () => resolveMotion(motion));
    return () => interaction.dispose();
  }, [interactive, motion, rootRef]);

  // Measure + maps + shared filter acquisition. offsetWidth ignores
  // transforms, so press/hover scaling never regenerates.
  useIsoLayoutEffect(() => {
    const lens = lensRef.current;
    const element = rootRef.current;
    if (!lens || !element) return;
    let raf = 0;
    let disposed = false;
    let heldFilter: string | null = null;
    // Glass nested inside another glass reads differently (material-graph.ts).
    const nested = Boolean(element.parentElement?.closest("[data-liquid-glass]"));
    let ws: Spring | null = null;
    let hs: Spring | null = null;
    let fluidRaf = 0;

    let latest = "";
    const build = (w: number, h: number, radius: number, sync = false) => {
      // Lens profile: band and pull scale with the element, measured on a 283×389 card.
      const ls = Math.min(w / 283, h / 389);
      const amount = refraction ?? (lensBend !== undefined ? 77.75 * lensBend * ls : nested ? 8 : 18);
      const bz = Math.max(
        1,
        Math.round(bezel ?? (lensBend !== undefined ? Math.min(107 * ls, Math.min(w, h) / 2) : Math.min(32, Math.min(w, h) / 2)))
      );
      const planes = { bezel: bz, dark, tint: tintRGB, nested, lens: lensBend !== undefined };
      // Maps not baked yet: the worker bakes them and this runs again with them in the caches.
      // Fluid frames stay synchronous (capsule slicing keeps those cheap).
      latest = `${w}x${h}r${radius}`;
      const job = sync ? null : bakeAsync(w, h, radius, planes);
      if (job) {
        const want = latest;
        void job.then(() => {
          if (!disposed && latest === want) build(w, h, radius, true);
        });
        return;
      }
      const outline = squircleOutline(w, h, radius);
      const overlay = overlayURL(w, h, radius, planes);
      if (mode !== "refract") {
        if (heldFilter) {
          releaseFilter(heldFilter);
          heldFilter = null;
        }
        setMap((prev) => {
          const id = `frost|${w}|${h}|${radius}|${appearance}|${material}|${tint ?? ""}`;
          return prev && prev.filterId === id
            ? prev
            : { field: "", overlay, clip: outline.polygon, w, h, filterId: id };
        });
        return;
      }
      const field = fieldURL(w, h, radius, planes);
      const filterId = `lgf${w}x${h}r${radius}b${bz}f${Math.round(amount * 10)}${appearance === "dark" ? "d" : "l"}${material === "regular" ? "R" : "C"}${tint ?? ""}p${Math.round(dispersion * 1000)}${nested ? "n" : ""}${lensBend !== undefined ? "L" : ""}${pure ? "P" : ""}`
        .replace(/[^a-zA-Z0-9-]/g, "");
      if (field) {
        const markup = filterMarkup({
          w, h, field, material, appearance, refraction: amount, dispersion, tint: tintRGB, nested, pure,
        });
        if (heldFilter && heldFilter !== filterId) releaseFilter(heldFilter);
        acquireFilter(filterId, markup);
        heldFilter = filterId;
      } else if (heldFilter) {
        releaseFilter(heldFilter);
        heldFilter = null;
      }
      setMap((prev) =>
        prev && prev.filterId === filterId
          ? prev
          : { field, overlay, clip: outline.polygon, w, h, filterId }
      );
    };

    // Reading the size and writing the maps are split, so many glasses entering together read
    // their sizes in one layout pass before any of them writes a filter into the page.
    const read = () => {
      const w = Math.round(lens.offsetWidth);
      const h = Math.round(lens.offsetHeight);
      if (w < 2 || h < 2) return null;
      return { w, h, radius: Math.round(resolveRadius(getComputedStyle(lens).borderTopLeftRadius, w, h)) };
    };
    const measure = (known?: { w: number; h: number; radius: number } | null) => {
      raf = 0;
      const m = known === undefined ? read() : known;
      if (!m) return;
      const { w, h, radius } = m;
      setElementSize((prev) => (prev && prev.w === w && prev.h === h ? prev : { w, h }));
      const prev = mapRef.current;
      if (
        fluidRef.current?.fluid &&
        prev && prev.w > 1 && prev.h > 1 &&
        (prev.w !== w || prev.h !== h) &&
        resolveMotion(motion) === "full"
      ) {
        // Fluid: spring the glass from its old outline to the new size,
        // regenerating maps along the way (capsule slicing keeps pills cheap).
        ws = new Spring(prev.w, springs.layout);
        hs = new Spring(prev.h, springs.layout);
        ws.target = w;
        hs.target = h;
        const step = () => {
          if (disposed) return;
          ws!.step(1 / 60);
          hs!.step(1 / 60);
          const fw = Math.max(2, Math.round(ws!.value));
          const fh = Math.max(2, Math.round(hs!.value));
          setFluidFrame({ w: fw, h: fh });
          build(fw, fh, radius, true);
          if (!ws!.settled || !hs!.settled) fluidRaf = requestAnimationFrame(step);
          else setFluidFrame(null);
        };
        cancelAnimationFrame(fluidRaf);
        fluidRaf = requestAnimationFrame(step);
        return;
      }
      setFluidFrame(null);
      build(w, h, radius);
    };

    const observer = new ResizeObserver(() => {
      if (!raf) raf = requestAnimationFrame(() => measure());
    });
    // The maps are the costly part (pixel loops per element). Each glass waits until it comes
    // within a screen of the viewport, so the first load only bakes what can be seen, and the
    // check never forces a layout during React's commit.
    const unwatch = watchNear(element, () => {
      const m = read();
      return () => {
        if (disposed) return;
        measure(m);
        observer.observe(lens);
      };
    });
    return () => {
      disposed = true;
      unwatch();
      observer.disconnect();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(fluidRaf);
      if (heldFilter) releaseFilter(heldFilter);
    };
  }, [mode, bezel, appearance, material, tint, dark, tintRGB, refraction, dispersion, lensBend, pure, fluid, motion, rootRef]);

  // Keep the latest map for fluid's previous-size detection.
  React.useEffect(() => {
    mapRef.current = map;
  }, [map]);

  const refracting = mode === "refract" && map !== null && map.field !== "";
  const spec = material === "regular" ? (dark ? MATERIALS.regular.dark : MATERIALS.regular.light) : null;

  // Fallback tone; the overlay plane still paints the rim everywhere.
  // Dark appearance darkens the fallback so the two are visibly distinct.
  const cssTone = `saturate(${saturation}) brightness(${dark ? brightness * 0.88 : brightness})`;
  const engineBlur =
    engine === "webkit" ? Math.min(fallbackBlur, 16) : fallbackBlur;
  const backdrop = refracting
    ? `url(#${map!.filterId})${blur > 0 ? ` blur(${blur}px)` : ""}`
    : material === "regular"
      ? `blur(${Math.max(2, engineBlur * 0.5)}px) ${cssTone}`
      : `blur(${engineBlur}px) ${cssTone}`;

  // During a fluid frame the glass is smaller than the element: the maps,
  // clip and overlay are built at the spring's size and stretched to fill,
  // so the whole material flows instead of popping.
  const fluidTransform =
    fluidFrame && elementSize && (fluidFrame.w !== elementSize.w || fluidFrame.h !== elementSize.h)
      ? `scale(${(elementSize.w / fluidFrame.w).toFixed(4)}, ${(elementSize.h / fluidFrame.h).toFixed(4)})`
      : undefined;

  const layers = (
    <>
      {/* Lens: the backdrop, refracted through the field and toned. Clipped
       * to the same squircle the maps were built from. */}
      <span
        ref={lensRef}
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          zIndex: -1,
          borderRadius: "inherit",
          pointerEvents: "none",
          backdropFilter: backdrop,
          WebkitBackdropFilter: backdrop,
          clipPath: map?.clip,
          transform: fluidTransform,
          transformOrigin: "0 0",
        } as React.CSSProperties}
      />
      {map ? (
        <>
          {/* Overlay plane: the shader's rim light, its own alpha the mask. */}
          {highlight > 0 ? <span
            aria-hidden
            style={{
              position: "absolute",
              inset: -2,
              zIndex: -1,
              pointerEvents: "none",
              backgroundImage: `url(${map.overlay})`,
              backgroundSize: "100% 100%",
              backgroundRepeat: "no-repeat",
              opacity: Math.min(1, highlight),
              transform: fluidTransform,
              transformOrigin: "0 0",
            }}
          /> : null}
          {/* Fills (fallback path; the filter bakes regular when refracting).
           * Dark appearance gets a veil so light/dark read distinctly. */}
          {!refracting && (material === "regular" || dark) ? (
            <span
              aria-hidden
              style={{
                position: "absolute",
                inset: 0,
                zIndex: -1,
                borderRadius: "inherit",
                pointerEvents: "none",
                backgroundColor:
                  material === "regular"
                    ? tintRGB
                      ? `rgb(${tintRGB.map((c) => Math.round(c * 255)).join(" ")} / ${spec!.fillOpacity})`
                      : dark
                        ? `rgb(16 16 18 / ${spec!.fillOpacity})`
                        : `rgb(255 255 255 / ${spec!.fillOpacity})`
                    : "rgb(8 8 10 / 0.16)",
              }}
            />
          ) : null}
          {/* iOS 26 clear glass on dark ground lifts the backdrop (+17 luminance over dark green);
           * the old darkening veil is gone. */}
        </>
      ) : null}
      {/* Pointer glow — styles.css: --lg-glow drives position and strength. */}
      {interactive ? (
        <span
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            zIndex: -1,
            borderRadius: "inherit",
            pointerEvents: "none",
            ["--lg-glow-color" as string]: dark ? "rgb(255 255 255 / 0.16)" : "rgb(255 255 255 / 0.3)",
            backgroundImage:
              "radial-gradient(var(--lg-glow-size, 64px) circle at var(--lg-glow-x, 50%) var(--lg-glow-y, 50%), color-mix(in srgb, var(--lg-glow-color) calc(var(--lg-glow, 0) * 100%), transparent), transparent 65%)",
          } as React.CSSProperties}
        />
      ) : null}
    </>
  );

  return { mode: refracting ? ("refract" as const) : ("frost" as const), layers, lensRef } as const;
}

function useRefLatest<T>(value: T): React.RefObject<T> {
  const ref = React.useRef(value);
  ref.current = value;
  return ref as React.RefObject<T>;
}

function mergeRefs<T>(...refs: Array<React.Ref<T> | undefined>) {
  return (value: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(value);
      else (ref as React.MutableRefObject<T | null>).current = value;
    }
  };
}

// --------------------------------------------------------------------------
// asChild — a minimal in-file replacement for Radix's Slot. The single child
// element becomes the glass surface: our props are merged onto it (handlers
// composed, className/style/refs combined) and the glass layers are injected
// as its first children.
// --------------------------------------------------------------------------

type AnyProps = Record<string, any>;

function renderSurface(
  asChild: boolean | undefined,
  tag: "div" | "button",
  props: AnyProps,
  layers: React.ReactNode,
  children: React.ReactNode
): React.ReactElement {
  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<AnyProps>;
    const childProps = child.props;
    const merged: AnyProps = { ...props, ...childProps };
    // Compose event handlers: child's runs first, then ours.
    for (const key of Object.keys(props)) {
      if (/^on[A-Z]/.test(key) && typeof props[key] === "function" && typeof childProps[key] === "function") {
        merged[key] = (...args: unknown[]) => {
          childProps[key](...args);
          props[key](...args);
        };
      }
    }
    merged.className = cn(props.className, childProps.className);
    merged.style = { ...props.style, ...childProps.style };
    // React 19 exposes ref as a prop; earlier versions keep it on the element.
    const childRef =
      childProps.ref ??
      (parseInt(React.version, 10) >= 19 ? undefined : (child as unknown as { ref?: React.Ref<unknown> }).ref);
    merged.ref = mergeRefs(props.ref, childRef);
    return React.cloneElement(child, merged, layers, childProps.children);
  }
  return React.createElement(tag, props, layers, children);
}

// --------------------------------------------------------------------------
// Components
// --------------------------------------------------------------------------

/** Any surface: cards, navbars, sheets, toolbars, popovers. */
export const LiquidGlass = React.forwardRef<HTMLDivElement, LiquidGlassProps>(
  (
    {
      material = "clear",
      appearance = "light",
      refraction,
      bezel,
      blur,
      saturation,
      brightness,
      dispersion,
      fallbackBlur,
      mode,
      interactive = false,
      motion,
      fluid,
      tint,
      lens,
      highlight,
      pure,
      asChild,
      className,
      style,
      children,
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const glass = useLiquidGlass(
      { material, appearance, refraction, bezel, blur, saturation, brightness, dispersion, fallbackBlur, mode, interactive, motion, fluid, tint, lens, highlight, pure },
      rootRef
    );
    return renderSurface(
      asChild,
      "div",
      {
        ref: mergeRefs(ref, rootRef),
        "data-liquid-glass": glass.mode,
        "data-material": material,
        "data-appearance": appearance,
        ...props,
        className: cn(glassVariants({ material }), "text-foreground", className),
        style: { ...COMPONENT_THEME, boxShadow: "var(--lg-shadow)", ...style } as React.CSSProperties,
      },
      glass.layers,
      children
    );
  }
);
LiquidGlass.displayName = "LiquidGlass";

export const LiquidGlassButton = React.forwardRef<HTMLButtonElement, LiquidGlassButtonProps>(
  (
    {
      material = "clear",
      appearance = "light",
      size,
      refraction,
      bezel,
      blur,
      saturation,
      brightness,
      dispersion,
      fallbackBlur,
      mode,
      interactive = false,
      motion,
      fluid,
      tint,
      lens,
      highlight,
      pure,
      asChild,
      className,
      style,
      children,
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLButtonElement | null>(null);
    const glass = useLiquidGlass(
      { material, appearance, refraction, bezel, blur, saturation, brightness, dispersion, fallbackBlur, mode, interactive, motion, fluid, tint, lens, highlight, pure },
      rootRef
    );
    return renderSurface(
      asChild,
      "button",
      {
        ref: mergeRefs(ref, rootRef),
        "data-liquid-glass": glass.mode,
        "data-material": material,
        "data-appearance": appearance,
        ...props,
        className: cn(glassButtonVariants({ material, size }), className),
        style: { ...COMPONENT_THEME, boxShadow: "var(--lg-shadow)", ...style } as React.CSSProperties,
      },
      glass.layers,
      children
    );
  }
);
LiquidGlassButton.displayName = "LiquidGlassButton";

// --------------------------------------------------------------------------
// Back-compat
// --------------------------------------------------------------------------

export interface LiquidGlassViewportProps extends React.HTMLAttributes<HTMLDivElement> {
  bgImage?: string;
  /** Ignored. Kept so existing call sites compile. */
  fallbackMode?: "webgl" | "blur";
}

/** Not needed any more: glass refracts whatever is behind it. */
export const LiquidGlassViewport = React.forwardRef<HTMLDivElement, LiquidGlassViewportProps>(
  ({ bgImage, fallbackMode: _fallbackMode, className, style, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("relative h-full w-full overflow-hidden bg-black", className)}
      style={
        bgImage
          ? { backgroundImage: `url(${bgImage})`, backgroundSize: "cover", backgroundPosition: "center", ...style }
          : style
      }
      {...props}
    >
      {children}
    </div>
  )
);
LiquidGlassViewport.displayName = "LiquidGlassViewport";

export { glassVariants, glassButtonVariants };
