// Pixel painter: every sprite and background is drawn in code with hard edges, then shaded and outlined like SNES art.
const cache = new Map<string, [number, number, number]>();
export function rgb(c: string): [number, number, number] {
  let v = cache.get(c);
  if (!v) {
    const h = c.length === 4 ? c.slice(1).split('').map((x) => x + x).join('') : c.slice(1);
    v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    cache.set(c, v);
  }
  return v;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export class Pix {
  d: Uint8ClampedArray<ArrayBuffer>;
  constructor(public w: number, public h: number) { this.d = new Uint8ClampedArray(w * h * 4); }
  has(x: number, y: number) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0; }
  px(x: number, y: number, c: string) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this;
    const [r, g, b] = rgb(c), i = (y * this.w + x) * 4;
    this.d[i] = r; this.d[i + 1] = g; this.d[i + 2] = b; this.d[i + 3] = 255;
    return this;
  }
  clear(x: number, y: number, w: number, h: number) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (this.has(i, j)) this.d[(j * this.w + i) * 4 + 3] = 0;
    return this;
  }
  rect(x: number, y: number, w: number, h: number, c: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c);
    return this;
  }
  ell(cx: number, cy: number, rx: number, ry: number, c: string) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) this.px(x, y, c);
    return this;
  }
  line(x0: number, y0: number, x1: number, y1: number, c: string, t = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (t <= 1) this.px(x, y, c); else this.rect(Math.round(x - t / 2), Math.round(y - t / 2), t, t, c);
    }
    return this;
  }
  poly(p: number[], c: string) {
    const ys = p.filter((_, i) => i % 2);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs: number[] = [];
      for (let i = 0; i < p.length; i += 2) {
        const [ax, ay] = [p[i], p[i + 1]], [bx, by] = [p[(i + 2) % p.length], p[(i + 3) % p.length]];
        if ((ay <= y + 0.5 && by > y + 0.5) || (by <= y + 0.5 && ay > y + 0.5)) xs.push(ax + ((y + 0.5 - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.px(x, y, c);
    }
    return this;
  }
  /** Vertical gradient with ordered dithering. */
  grad(x: number, y: number, w: number, h: number, cs: string[]) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = (j / h) * (cs.length - 1), k = Math.floor(v);
      this.px(x + i, y + j, v - k > (BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16 ? cs[k + 1] : cs[k]);
    }
    return this;
  }
  /** Sprinkle single pixels of a colour over an area (texture). */
  noise(x: number, y: number, w: number, h: number, c: string, n: number, seed = 1) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) { const a = x + Math.floor(r() * w), b = y + Math.floor(r() * h); if (this.has(a, b)) this.px(a, b, c); }
    return this;
  }
  private mix(i: number, c: [number, number, number], k: number) { for (let j = 0; j < 3; j++) this.d[i + j] += (c[j] - this.d[i + j]) * k; }
  /** Light from the top left, cool shadow at the bottom right. */
  shade(k = 1) {
    const D: [number, number, number] = [30, 16, 70], L: [number, number, number] = [255, 246, 214], jobs: [number, number][] = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (!this.has(x, y)) continue;
      const i = (y * this.w + x) * 4;
      if (!this.has(x, y + 1) || !this.has(x + 1, y)) jobs.push([i, -0.36]);
      else if (!this.has(x, y + 2) || !this.has(x + 2, y)) jobs.push([i, -0.16]);
      else if (!this.has(x, y - 1) || !this.has(x - 1, y)) jobs.push([i, 0.34]);
    }
    for (const [i, a] of jobs) this.mix(i, a < 0 ? D : L, Math.abs(a) * k);
    return this;
  }
  outline(c = '#1d1230') {
    const add: [number, number][] = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
      if (!this.has(x, y) && (this.has(x - 1, y) || this.has(x + 1, y) || this.has(x, y - 1) || this.has(x, y + 1))) add.push([x, y]);
    for (const [x, y] of add) this.px(x, y, c);
    return this;
  }
  stamp(o: Pix, dx = 0, dy = 0) {
    for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) if (o.has(x, y)) {
      const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue;
      const i = (y * o.w + x) * 4; this.d.set(o.d.subarray(i, i + 4), (Y * this.w + X) * 4);
    }
    return this;
  }
  /** Draw on a separate layer, shade and outline it, then put it on this one. */
  part(f: (p: Pix) => void, o: { shade?: number; line?: string | null } = {}) {
    const p = new Pix(this.w, this.h); f(p);
    if (o.shade !== 0) p.shade(o.shade ?? 1);
    if (o.line !== null) p.outline(o.line);
    return this.stamp(p);
  }
  canvas(): HTMLCanvasElement {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    c.getContext('2d')!.putImageData(new ImageData(this.d, this.w, this.h), 0, 0);
    return c;
  }
}
export const sprite = (w: number, h: number, f: (p: Pix) => void) => { const p = new Pix(w, h); f(p); return p.canvas(); };
export function rng(seed: number) { let s = seed * 9301 + 49297; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

export type Img = HTMLCanvasElement;
/** Draw a sprite on whole pixels, optionally mirrored. */
export function spr(g: CanvasRenderingContext2D, c: Img, x: number, y: number, flip = false) {
  x = Math.round(x); y = Math.round(y);
  if (!flip) { g.drawImage(c, x, y); return; }
  g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore();
}
const whites = new WeakMap<Img, Img>();
/** An all-white copy, for the hit flash. */
export function white(c: Img): Img {
  let w = whites.get(c);
  if (!w) {
    w = document.createElement('canvas'); w.width = c.width; w.height = c.height;
    const g = w.getContext('2d')!; g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, w.width, w.height);
    whites.set(c, w);
  }
  return w;
}
/** Rotated in 16 steps, hard edged. */
export function rot(g: CanvasRenderingContext2D, c: Img, cx: number, cy: number, a: number) {
  g.save(); g.translate(Math.round(cx), Math.round(cy)); g.rotate(Math.round(a / (Math.PI / 8)) * (Math.PI / 8)); g.drawImage(c, -c.width >> 1, -c.height >> 1); g.restore();
}
