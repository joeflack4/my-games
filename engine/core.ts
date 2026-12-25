// Game loop, input, screen, text and fades.
import fontUrl from '@fontsource/press-start-2p/files/press-start-2p-latin-400-normal.woff2?url';
import { audio } from './audio';
export const W = 384, H = 216;
export interface Scene { update(): void; draw(g: CanvasRenderingContext2D): void; enter?(): void }

// ---- input ----
export type Btn = 'left' | 'right' | 'up' | 'down' | 'jump' | 'attack' | 'special' | 'start';
const KEYS: Record<string, Btn> = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', ArrowDown: 'down', KeyS: 'down',
  Space: 'jump', KeyZ: 'jump', KeyX: 'attack', KeyJ: 'attack', KeyC: 'special', KeyK: 'special', Enter: 'start', Escape: 'start',
};
const pad: [number, Btn][] = [[0, 'jump'], [2, 'attack'], [1, 'attack'], [3, 'special'], [9, 'start'], [14, 'left'], [15, 'right'], [12, 'up'], [13, 'down']];
class Input {
  keys = new Set<Btn>(); touch = new Set<Btn>(); bot = new Set<Btn>(); queued = new Set<Btn>();
  now = new Set<Btn>(); prev = new Set<Btn>();
  tick() {
    this.prev = this.now; this.now = new Set([...this.keys, ...this.touch, ...this.bot, ...this.queued]); this.queued.clear();
    for (const p of navigator.getGamepads?.() ?? []) if (p) {
      for (const [i, b] of pad) if (p.buttons[i]?.pressed) this.now.add(b);
      if (p.axes[0] < -0.4) this.now.add('left'); if (p.axes[0] > 0.4) this.now.add('right');
    }
  }
  held(b: Btn) { return this.now.has(b); }
  hit(...bs: Btn[]) { return bs.some((b) => this.now.has(b) && !this.prev.has(b)); }
}
export const input = new Input();

// ---- text ----
let font: HTMLCanvasElement; const tints = new Map<string, HTMLCanvasElement>();
async function loadFont() {
  const f = new FontFace('PS2P', `url(${fontUrl})`); await f.load(); document.fonts.add(f);
  font = document.createElement('canvas'); font.width = 96 * 8; font.height = 8;
  const g = font.getContext('2d', { willReadFrequently: true })!; g.font = '8px PS2P'; g.textBaseline = 'top'; g.fillStyle = '#fff';
  for (let i = 1; i < 95; i++) g.fillText(String.fromCharCode(32 + i), i * 8, 0);
  const d = g.getImageData(0, 0, font.width, 8); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; g.putImageData(d, 0, 0);
}
function tint(c: string) {
  let t = tints.get(c);
  if (!t) { t = document.createElement('canvas'); t.width = font.width; t.height = 8; const g = t.getContext('2d')!; g.drawImage(font, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, t.width, 8); tints.set(c, t); }
  return t;
}
export function text(g: CanvasRenderingContext2D, s: string, x: number, y: number, o: { c?: string; sh?: string | null; al?: 'l' | 'c' | 'r'; k?: number } = {}) {
  const k = o.k ?? 1, w = s.length * 8 * k; x = Math.round(o.al === 'c' ? x - w / 2 : o.al === 'r' ? x - w : x); y = Math.round(y);
  const put = (t: HTMLCanvasElement, dx: number, dy: number) => { for (let i = 0; i < s.length; i++) { const n = s.charCodeAt(i) - 32; if (n > 0 && n < 95) g.drawImage(t, n * 8, 0, 8, 8, x + i * 8 * k + dx, y + dy, 8 * k, 8 * k); } };
  if (o.sh !== null) { const s2 = tint(o.sh ?? '#1d1230'); if (k > 1) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [2, 2], [1, 2], [2, 1]]) put(s2, a, b); else { put(s2, 1, 1); } }
  put(tint(o.c ?? '#ffffff'), 0, 0);
}
export function wrap(s: string, n: number) {
  const out: string[] = []; let l = '';
  for (const w of s.split(' ')) { if (l && (l + ' ' + w).length > n) { out.push(l); l = w; } else l = l ? l + ' ' + w : w; }
  out.push(l); return out;
}
/** SNES-style blue window. */
export function panel(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  g.fillStyle = '#1d1230'; g.fillRect(x, y, w, h); g.fillStyle = '#f4f0ff'; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = '#8c86c8'; g.fillRect(x + 2, y + 2, w - 3, h - 3);
  const n = 8; for (let i = 0; i < n; i++) { g.fillStyle = `rgb(${34 - i * 2},${44 - i * 3},${124 - i * 8})`; g.fillRect(x + 3, y + 3 + Math.floor(((h - 6) * i) / n), w - 6, Math.ceil((h - 6) / n)); }
}

// ---- scenes and loop ----
let scene: Scene, next: Scene | null = null, fade = 0, frame = 0; export let manual = false;
export const clock = () => frame;
export function go(s: Scene) { next = s; }
function step() {
  frame++; input.tick();
  if (next) { fade += 0.06; if (fade >= 1) { fade = 1; scene = next; next = null; scene.enter?.(); } }
  else { if (fade > 0) fade = Math.max(0, fade - 0.06); scene.update(); }
}
function render(g: CanvasRenderingContext2D) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1; scene.draw(g); g.setTransform(1, 0, 0, 1, 0, 0);
  if (fade > 0) { g.globalAlpha = Math.round(fade * 8) / 8; g.fillStyle = '#0a0614'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
}
export async function start(first: () => Scene) {
  const cv = document.querySelector('canvas')!; cv.width = W; cv.height = H; const g = cv.getContext('2d')!;
  await loadFont(); setupTouch();
  const fit = () => {
    const r = window.devicePixelRatio || 1, box = cv.parentElement!.getBoundingClientRect();
    const raw = Math.min((box.width * r) / W, (box.height * r) / H), k = raw >= 2 ? Math.floor(raw) : raw;
    cv.style.width = (W * k) / r + 'px'; cv.style.height = (H * k) / r + 'px';
  };
  fit(); addEventListener('resize', fit); new ResizeObserver(fit).observe(cv.parentElement!);
  addEventListener('keydown', (e) => {
    audio.unlock(); if (e.code === 'KeyM' && !e.repeat) toggleMute();
    const b = KEYS[e.code]; if (b && !e.ctrlKey && !e.metaKey) { e.preventDefault(); if (!e.repeat) input.queued.add(b); input.keys.add(b); }
  });
  addEventListener('keyup', (e) => { const b = KEYS[e.code]; if (b) input.keys.delete(b); });
  addEventListener('blur', () => { input.keys.clear(); input.touch.clear(); });
  cv.addEventListener('pointerdown', () => { audio.unlock(); input.queued.add('attack'); });
  document.addEventListener('visibilitychange', () => audio.hidden(document.hidden));
  scene = first(); scene.enter?.(); fade = 1;
  let last = performance.now(), acc = 0;
  const loop = (t: number) => {
    requestAnimationFrame(loop); if (manual) return;
    acc = Math.min(acc + (t - last), 100); last = t; let did = false;
    while (acc >= 1000 / 60 - 0.5) { step(); acc = Math.max(0, acc - 1000 / 60); did = true; } if (did) render(g);
  };
  requestAnimationFrame(loop);
  // For the automated playtest and the GIF recorder: step the game frame by frame.
  (window as any).__game = { input, manual: (v: boolean) => { manual = v; }, step: (n = 1) => { for (let i = 0; i < n; i++) step(); }, render: () => render(g), get scene() { return scene; }, get busy() { return !!next || fade > 0; }, go };
}
function toggleMute() { audio.mute(!audio.muted); const b = document.querySelector('#mute'); if (b) { b.textContent = audio.muted ? 'SOUND OFF' : 'SOUND ON'; b.setAttribute('aria-pressed', String(audio.muted)); } }
function setupTouch() {
  document.querySelector('#mute')?.addEventListener('click', (e) => { audio.unlock(); toggleMute(); (e.target as HTMLElement).blur(); });
  if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
  addEventListener('touchstart', () => document.body.classList.add('touch'), { passive: true });
  const btns = [...document.querySelectorAll<HTMLElement>('[data-b]')], where = new Map<number, HTMLElement>();
  const sync = () => { input.touch.clear(); for (const el of where.values()) input.touch.add(el.dataset.b as Btn); btns.forEach((b) => b.classList.toggle('on', [...where.values()].includes(b))); };
  const at = (e: PointerEvent) => (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-b]');
  const pad = document.querySelector('.pad'); if (!pad) return;
  pad.addEventListener('pointerdown', (ev) => { const e = ev as PointerEvent; e.preventDefault(); audio.unlock(); const b = at(e); if (b) { (e.target as Element).releasePointerCapture?.(e.pointerId); where.set(e.pointerId, b); input.queued.add(b.dataset.b as Btn); sync(); } });
  addEventListener('pointermove', (e) => { if (where.has(e.pointerId)) { const b = at(e); if (b && b !== where.get(e.pointerId)) { where.set(e.pointerId, b); sync(); } } });
  for (const n of ['pointerup', 'pointercancel'] as const) addEventListener(n, (e) => { if (where.delete(e.pointerId)) sync(); });
  document.addEventListener('contextmenu', (e) => { if ((e.target as Element).closest?.('.pad')) e.preventDefault(); });
}
