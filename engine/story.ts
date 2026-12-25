// Cutscenes are generator functions: "yield" waits one frame, "yield* say(...)" shows a dialogue window.
import { H, W, clock, input, panel, text, wrap, type Scene } from './core';
import { spr, type Img } from './paint';
import { sfx } from './audio';
export type Script = Generator<void, void, void>;
export interface Speaker { name: string; face?: Img; voice?: string; /** Animated face, instead of `face`. */ anim?: (talking: boolean, t: number) => Img }
interface Box { who?: Speaker; lines: string[]; n: number; total: number; hold: number }

export class Story {
  box: Box | null = null; private g: Script | null = null; onEnd?: () => void;
  run(s: Script, onEnd?: () => void) { this.g = s; this.onEnd = onEnd; }
  get active() { return !!this.g; }
  stop() { this.g = null; this.box = null; const f = this.onEnd; this.onEnd = undefined; f?.(); }
  update() { if (this.g && this.g.next().done) this.stop(); }
  *wait(n: number): Script { for (let i = 0; i < n; i++) yield; }
  *say(who: Speaker | undefined, s: string): Script {
    const lines = wrap(s, who?.face ? 36 : 44), b: Box = (this.box = { who, lines, n: 0, total: lines.join('').length, hold: 0 }); yield;
    while (true) {
      const press = input.hit('attack', 'jump');
      if (b.n < b.total) { b.n = press ? b.total : b.n + 0.75; if (clock() % 4 === 0) sfx(who?.voice ?? 'blip'); } else { b.hold++; if (press || b.hold > 100 + b.total * 1.6) break; }
      yield;
    }
    this.box = null; yield;
  }
  draw(g: CanvasRenderingContext2D) {
    const b = this.box; if (!b) return; const h = 60, y = H - h - 5, x = 6; panel(g, x, y, W - 12, h); let tx = x + 10;
    if (b.who?.face) { g.fillStyle = '#1d1230'; g.fillRect(x + 6, y + 5, 50, 50); g.drawImage(b.who.anim?.(b.n < b.total, clock()) ?? b.who.face, x + 7, y + 6, 48, 48); tx = x + 64; }
    if (b.who) text(g, b.who.name, tx, y + 7, { c: '#ffd860' }); let n = Math.floor(b.n), ly = y + (b.who ? 21 : 12);
    for (const l of b.lines) { text(g, l.slice(0, n), tx, ly); n = Math.max(0, n - l.length); ly += 12; } if (b.n >= b.total && clock() % 40 < 24) text(g, 'v', W - 22, y + h - 12, { c: '#ffd860' });
  }
}
export interface Actor { img: Img; x: number; y: number; flip?: boolean; hide?: boolean; z?: number }
/** A stage with actors. Enter skips it. Actor x,y is the middle of the feet when made with `put`. */
export class Cutscene implements Scene {
  story = new Story(); actors: Actor[] = []; bg: (g: CanvasRenderingContext2D) => void = () => {}; over?: (g: CanvasRenderingContext2D) => void; t = 0; shake = 0; hint = true; private ended = false;
  constructor(private script: (c: Cutscene) => Script, private done: () => void, public skippable = true) {}
  enter() { this.story.run(this.script(this), () => this.end()); }
  private end() { if (!this.ended) { this.ended = true; this.done(); } }
  put(img: Img, x: number, y: number, o: Partial<Actor> = {}) { const a: Actor = { img, x, y, ...o }; this.actors.push(a); return a; }
  *move(a: Actor, x: number, sp: number, frames?: Img[], idle?: Img, every = 5): Script {
    a.flip = x < a.x; let i = 0; while (Math.abs(a.x - x) > sp) { a.x += Math.sign(x - a.x) * sp; if (frames) a.img = frames[Math.floor(i++ / every) % frames.length]; yield; } a.x = x; if (idle) a.img = idle;
  }
  update() { this.t++; if (this.shake > 0) this.shake--; if (this.skippable && !this.ended && input.hit('start')) { this.story.stop(); return; } if (!this.ended) this.story.update(); }
  draw(g: CanvasRenderingContext2D) {
    if (this.shake) g.translate(((this.t % 3) - 1) * 2, (this.t % 2) * 2 - 1); this.bg(g);
    for (const a of [...this.actors].sort((p, q) => (p.z ?? 0) - (q.z ?? 0))) if (!a.hide) spr(g, a.img, a.x - a.img.width / 2, a.y - a.img.height, a.flip);
    this.over?.(g); g.setTransform(1, 0, 0, 1, 0, 0); this.story.draw(g);
    if (this.skippable && this.hint && this.t < 260) text(g, 'ENTER: SKIP', W - 6, 5, { al: 'r', c: '#c8c4e8' });
  }
}
/** Title screen: big name, picture, "press start". */
export class Title implements Scene {
  t = 0; private gone = false; constructor(private back: (g: CanvasRenderingContext2D, t: number) => void, private lines: { s: string; y: number; c: string; k: number; sh?: string }[], private help: string[], private onStart: () => void) {}
  update() { this.t++; if (this.t > 10 && !this.gone && input.hit('attack', 'jump', 'start', 'special')) { this.gone = true; sfx('select'); this.onStart(); } }
  draw(g: CanvasRenderingContext2D) {
    this.back(g, this.t); for (const l of this.lines) text(g, l.s, W / 2, l.y, { al: 'c', k: l.k, c: l.c, sh: l.sh });
    if (this.t % 60 < 42) text(g, document.body.classList.contains('touch') ? 'TAP TO START' : 'PRESS ENTER TO START', W / 2, 114, { al: 'c', c: '#ffffff' });
    const h = document.body.classList.contains('touch') ? [] : this.help; h.forEach((s, i) => text(g, s, W / 2, 184 + i * 12, { al: 'c', c: '#ffe9a8' }));
  }
}
