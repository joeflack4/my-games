// Side-scrolling level: physics, camera, player, enemies, shots, pickups, checkpoints, HUD and boss bar.
import { H, W, clock, input, text, type Scene } from './core';
import { rot, spr, sprite, white, type Img } from './paint';
import { Story } from './story';
import { audio, sfx, type Song } from './audio';
type G = CanvasRenderingContext2D;
export interface Solid { x: number; y: number; w: number; h: number; one?: boolean; img?: Img; dy?: number }
export interface Layer { img: Img; speed: number; y: number; drift?: number }
export interface Shot { x: number; y: number; vx: number; vy: number; g?: number; life: number; dmg: number; foe?: boolean; img: Img; spin?: number; a?: number; r: number; pierce?: boolean; hits?: Set<Ent>; dead?: boolean; tough?: boolean }
interface Part { x: number; y: number; vx: number; vy: number; g: number; life: number; c?: string; s?: number; img?: Img; txt?: string }

export class Ent {
  x = 0; y = 0; w = 16; h = 16; vx = 0; vy = 0; g = 0.24; dir = -1; hp = 1; maxHp = 1; t = 0; dead = false; ground = false; inv = 0; solid = true; harm = true; stomp = true; flash = 0; awake = false; bossName = '';
  update(_l: Level) {} draw(_g: G, _l: Level) {} hurt(l: Level, d: number) { this.hp -= d; this.flash = 4; sfx('hit'); if (this.hp <= 0) this.die(l); }
  die(l: Level) { this.dead = true; l.poof(this.cx, this.cy); sfx('pop'); l.onKill?.(this); }
  get cx() { return this.x + this.w / 2; } get cy() { return this.y + this.h / 2; }
}
/** Ready-made behaviours for ordinary enemies. `x` is the middle, `y` the feet. */
export type Mode = 'walk' | 'hop' | 'fly' | 'swoop' | 'throw';
export interface FoeKind { mode: Mode; frames: Img[]; w: number; h: number; hp?: number; speed?: number; every?: number; shot?: Img; range?: number; wake?: string; act?: Img; rate?: number; oy?: number }
export class Foe extends Ent {
  x0: number; y0: number; acting = 0;
  constructor(public k: FoeKind, x: number, y: number) { super(); this.w = k.w; this.h = k.h; this.x = x - k.w / 2; this.y = y - k.h; this.hp = this.maxHp = k.hp ?? 1; this.x0 = this.x; this.y0 = this.y; if (k.mode === 'fly' || k.mode === 'swoop') this.g = 0; }
  update(l: Level) {
    const k = this.k, sp = k.speed ?? 0.5, dx = l.p.cx - this.cx; if (!this.awake) { if (Math.abs(dx) > (k.mode === 'swoop' ? 150 : 215)) return; this.awake = true; if (k.wake) sfx(k.wake); } this.t++; if (this.acting) this.acting--;
    if (k.mode === 'walk') { this.vx = this.dir * sp; const lim = k.range ?? 48; if (this.x < this.x0 - lim) this.dir = 1; if (this.x > this.x0 + lim) this.dir = -1; const px = this.x; l.phys(this); if (this.x === px) this.dir *= -1; }
    if (k.mode === 'hop') { if (this.ground) { this.vx = 0; if (this.t % (k.every ?? 80) === 0) { this.vy = -3.4; this.dir = Math.sign(dx) || 1; this.vx = this.dir * sp * 2; } } const kx = this.vx; l.phys(this); if (!this.ground) this.vx = kx; }
    if (k.mode === 'fly') { this.dir = Math.sign(dx) || 1; this.x += this.dir * sp * 0.6; this.y = this.y0 + Math.sin(this.t / 28) * 18; }
    if (k.mode === 'swoop') { this.vx = this.dir * sp; this.x += this.vx; this.y = this.y0 + Math.sin(Math.min(Math.PI, this.t / 55)) * (l.ground - 26 - this.y0); if (this.t > 260) this.dead = true; }
    if (k.mode === 'throw') { this.dir = Math.sign(dx) || 1; l.phys(this); if (this.t % (k.every ?? 130) === 60) { this.acting = 22; sfx('spit'); const d = Math.max(40, Math.min(170, Math.abs(dx))); l.shots.push({ x: this.cx, y: this.y + 6, vx: (this.dir * d) / 58, vy: -3, g: 0.11, life: 150, dmg: 1, foe: true, img: k.shot!, spin: 0.2, r: 4 }); } }
  }
  draw(g: G) { const f = this.k.act && this.acting ? this.k.act : this.k.frames[Math.floor(this.t / (this.k.rate ?? 9)) % this.k.frames.length]; spr(g, this.flash ? white(f) : f, this.cx - f.width / 2, this.y + this.h - f.height + (this.k.oy ?? 0), this.dir > 0); }
}
export interface Hero {
  w: number; h: number; feet: [number, number]; hp: number; speed: number; jump: number; cd: number; idle: Img[]; run: Img[]; jumpImg: Img; fallImg: Img; act: Img[]; hurtImg: Img; every?: number;
  attack(l: Level): void; special?: { name: string; ready: string; use(l: Level): boolean }; face: Img;
}
export interface Item { x: number; y: number; img: Img; take(l: Level): void; got?: boolean }

export class Player extends Ent {
  cd = 0; coyote = 0; buf = 0; act = 0; knock = 0; power = 0; safe = { x: 0, y: 0 }; pose?: Img;
  constructor(public k: Hero) { super(); this.w = k.w; this.h = k.h; this.hp = this.maxHp = k.hp; this.dir = 1; }
  update(l: Level) {
    const k = this.k, on = l.control; this.t++; for (const f of ['cd', 'inv', 'act', 'knock', 'power', 'coyote', 'buf'] as const) if (this[f] > 0) this[f]--;
    const mv = on && !this.knock ? (input.held('right') ? 1 : 0) - (input.held('left') ? 1 : 0) : 0;
    if (!this.knock) { this.vx += Math.max(-0.22, Math.min(0.22, mv * k.speed - this.vx)); if (mv) this.dir = mv; }
    if (on && input.hit('jump')) this.buf = 7; if (this.ground) this.coyote = 7;
    if (this.buf && this.coyote) { this.vy = -k.jump; this.buf = this.coyote = 0; sfx('jump'); l.dust(this.cx, this.y + this.h); }
    this.g = this.vy < 0 && on && !input.held('jump') ? 0.42 : 0.23;
    if (on && input.held('attack') && !this.cd) { this.cd = k.cd; this.act = 14; k.attack(l); }
    if (on && k.special && input.hit('special') && l.energy >= 100 && k.special.use(l)) l.energy = 0;
    const was = this.ground; l.phys(this); if (!was && this.ground) l.dust(this.cx, this.y + this.h); this.x = Math.max(l.lock ? l.lock[0] : 0, Math.min((l.lock ? l.lock[1] : l.width) - this.w, this.x));
    if (this.ground && this.t % 10 === 0 && l.solids.some((s) => !s.one && s.w > 60 && this.x > s.x + 14 && this.x + this.w < s.x + s.w - 14 && Math.abs(s.y - this.y - this.h) < 2)) this.safe = { x: this.x, y: this.y };
    if (this.y > H + 30) { this.damage(l, 0); this.x = this.safe.x; this.y = this.safe.y - 6; this.vx = this.vy = 0; this.inv = 110; }
  }
  damage(l: Level, from: number) {
    if (this.inv || !l.control) return; this.hp--; this.inv = 100; this.knock = 14; this.vx = from * 2; this.vy = -2.4; l.shake = 8; sfx('hurt'); if (this.hp <= 0) l.lose();
  }
  draw(g: G) {
    if (this.inv && this.inv % 8 < 4 && this.hp > 0) return; const k = this.k;
    const f = this.pose ?? (this.knock || this.hp <= 0 ? k.hurtImg : this.act ? k.act[this.act > 9 ? 0 : k.act.length - 1] : !this.ground ? (this.vy < 0 ? k.jumpImg : k.fallImg) : Math.abs(this.vx) > 0.3 ? k.run[Math.floor(this.t / (k.every ?? 5)) % k.run.length] : k.idle[Math.floor(this.t / 32) % k.idle.length]);
    spr(g, f, this.cx - (this.dir > 0 ? k.feet[0] : f.width - k.feet[0]), this.y + this.h - k.feet[1], this.dir < 0);
  }
}
const heartP = (q: import('./paint').Pix, a: string) => q.ell(3, 3, 2, 2, a).ell(7, 3, 2, 2, a).poly([1, 4, 10, 4, 6, 10, 5, 10], a);
export const heart = (full = true, big = 1) => sprite(11 * big, 11 * big, (p) => { if (big > 1) { p.part((q) => q.ell(3 * big, 3.4 * big, 2.3 * big, 2.3 * big, '#f0385c').ell(7.4 * big, 3.4 * big, 2.3 * big, 2.3 * big, '#f0385c').poly([0.9 * big, 4.6 * big, 9.6 * big, 4.6 * big, 5.4 * big, 10 * big, 5 * big, 10 * big], '#f0385c').ell(5.4 * big, 4.8 * big, big * 1.2, big * 1.2, '#f0385c')); p.ell(2.6 * big, 2.6 * big, big * 0.7, big * 0.6, '#ffd0d8'); } else { p.part((q) => heartP(q, full ? '#f0385c' : '#4a3a5a')); if (full) p.px(3, 2, '#fff').px(2, 3, '#fff'); } });
let hF: Img, hE: Img;

export class Level implements Scene {
  solids: Solid[] = []; ents: Ent[] = []; shots: Shot[] = []; items: Item[] = []; parts: Part[] = []; layers: Layer[] = []; decor: { img: Img; x: number; y: number; front?: boolean }[] = []; triggers: { x: number; f: (l: Level) => void; done?: boolean }[] = []; checks: number[] = [];
  p: Player; cam = 0; ground = 186; shake = 0; energy = 0; boss: Ent | null = null; lock: [number, number] | null = null; story = new Story(); control = true; t = 0; over = 0; freeze = 0; checkX = 30; tries = 0; msg = { s: '', t: 0 };
  onKill?: (e: Ent) => void; onLose?: () => void; extra?: (g: G) => void; under?: (g: G) => void; /** Drawn over everything, in screen space. */ front?: (g: G) => void; /** True while the player has to press attack to go on (used by the test bot). */ mash = false; tick?: () => void; song?: Song; pit = '#120c1e'; name = '';
  constructor(public width: number, hero: Hero) { this.p = new Player(hero); this.p.x = 30; this.p.y = this.ground - hero.h; hF ??= heart(true); hE ??= heart(false); }
  enter() { audio.play(this.song); }
  /** Standing things use the middle and the ground line. */
  foe(k: FoeKind, x: number, y = this.ground) { this.ents.push(new Foe(k, x, y)); }
  prop(img: Img, x: number, y = this.ground, front = false) { this.decor.push({ img, x: x - img.width / 2, y: y - img.height, front }); }
  block(img: Img, x: number, y = this.ground, o: { inset?: number; top?: number; one?: boolean } = {}) { const i = o.inset ?? 0, top = o.top ?? 0; this.solids.push({ x: x - img.width / 2 + i, y: y - img.height + top, w: img.width - i * 2, h: img.height - top, one: o.one, img: undefined }); this.decor.push({ img, x: x - img.width / 2, y: y - img.height }); }
  item(img: Img, x: number, y: number, take: (l: Level) => void) { this.items.push({ img, x, y, take }); }
  phys(e: Ent) {
    e.vy = Math.min(5.5, e.vy + e.g); e.x += e.vx;
    if (e.solid) for (const s of this.solids) if (!s.one && e.x < s.x + s.w && e.x + e.w > s.x && e.y < s.y + s.h && e.y + e.h > s.y + 1) { if (e.vy >= 0 && e.y + e.h - s.y < 6) { e.y = s.y - e.h; continue; } if (e.vx > 0) e.x = s.x - e.w; else if (e.vx < 0) e.x = s.x + s.w; e.vx = 0; }
    const oy = e.y; e.y += e.vy; e.ground = false;
    if (e.solid) for (const s of this.solids) if (e.x < s.x + s.w && e.x + e.w > s.x && e.y < s.y + s.h && e.y + e.h > s.y) { if (e.vy >= 0 && oy + e.h <= s.y + 1.5) { e.y = s.y - e.h; e.vy = 0; e.ground = true; } else if (!s.one && e.vy < 0) { e.y = s.y + s.h; e.vy = 0; } }
  }
  /** Gentle aim help: vertical speed that leads a shot to the nearest enemy ahead. */
  aim(y: number, vx: number, reach = 170) { const p = this.p; let best = reach, vy = 0; for (const e of this.ents) { const d = (e.cx - p.cx) * p.dir; if (!e.dead && e.harm && d > 4 && d < best) { best = d; vy = Math.max(-1.6, Math.min(1.6, ((e.cy - y) * Math.abs(vx)) / Math.max(24, d))); } } return vy; }
  dust(x: number, y: number) { for (let i = 0; i < 4; i++) this.parts.push({ x: x + i * 4 - 6, y: y - 1, vx: (i - 1.5) * 0.4, vy: -0.4, g: 0, life: 14, c: '#e8e4dc', s: 2 }); }
  poof(x: number, y: number, n = 12, cs = ['#fff', '#ffe08a', '#ff9a5a']) { for (let i = 0; i < n; i++) { const a = (i / n) * 6.28; this.parts.push({ x, y, vx: Math.cos(a) * (1 + (i % 3) * 0.5), vy: Math.sin(a) * (1 + (i % 3) * 0.5), g: 0.03, life: 22 + (i % 4) * 4, c: cs[i % cs.length], s: 3 }); } }
  float(s: string, x: number, y: number, c = '#fff') { this.parts.push({ x, y, vx: 0, vy: -0.6, g: 0, life: 50, txt: s, c }); }
  tell(s: string, t = 170) { this.msg = { s, t }; }
  play(s: import('./story').Script, end?: () => void) { this.control = false; this.story.run(s, () => { this.control = true; end?.(); }); }
  /** In a cutscene: the hero walks to x (middle). */
  *walk(x: number, sp = 1.4): import('./story').Script { const p = this.p; p.vx = 0; while (Math.abs(p.cx - x) > sp) { p.dir = Math.sign(x - p.cx); p.x += p.dir * sp; p.pose = p.k.run[Math.floor(this.t / 5) % p.k.run.length]; yield; } p.pose = undefined; }
  lose() { if (!this.over) { this.over = 1; this.tries++; } }
  update() {
    this.t++; if (this.shake) this.shake--; if (this.msg.t) this.msg.t--; if (this.freeze) { this.freeze--; return; } const p = this.p;
    if (this.over) { this.over++; p.vy += 0.2; p.y += Math.min(p.vy, 3); if (this.over > 80) { this.over = 0; p.hp = p.maxHp; p.x = Math.max(this.checkX, this.lock ? this.lock[0] + 30 : 0); p.y = this.ground - p.h - 4; p.vx = p.vy = 0; p.inv = 150; this.shots = []; this.tell('TRY AGAIN! YOU CAN DO IT!'); this.onLose?.(); } return; }
    if (this.story.active) this.story.update(); p.update(this); this.tick?.();
    for (const c of this.checks) if (p.x > c && this.checkX < c) { this.checkX = c; this.tell('CHECKPOINT!', 90); sfx('heal'); p.hp = Math.min(p.maxHp, p.hp + 1); }
    for (const t of this.triggers) if (!t.done && p.x > t.x) { t.done = true; t.f(this); }
    for (const e of this.ents) {
      if (e.flash) e.flash--; e.update(this); if (e.y > H + 60) e.dead = true; if (e.dead || !e.harm) continue;
      if (p.x < e.x + e.w && p.x + p.w > e.x && p.y < e.y + e.h && p.y + p.h > e.y && this.control) {
        if (e.stomp && p.vy > 0.6 && p.y + p.h < e.y + Math.max(12, e.h * 0.55)) { p.vy = input.held('jump') ? -4.6 : -3.2; p.y = e.y - p.h; e.hurt(this, 2); } else if (!p.inv) p.damage(this, p.cx < e.cx ? -1 : 1);
      }
    }
    for (const s of this.shots) {
      s.vy += s.g ?? 0; s.x += s.vx; s.y += s.vy; s.life--; if (s.spin) s.a = (s.a ?? 0) + s.spin * (Math.sign(s.vx) || 1); if (s.life <= 0) s.dead = true;
      if (s.foe) { if (!p.inv && this.control && Math.abs(s.x - p.cx) < s.r + p.w / 2 && Math.abs(s.y - p.cy) < s.r + p.h / 2) { p.damage(this, Math.sign(s.vx) || 1); s.dead = true; } if (s.y > this.ground) { s.dead = true; this.poof(s.x, s.y, 5); } }
      else {
        for (const e of this.ents) if (!e.dead && e.hp > 0 && e.maxHp < 900 && !s.dead && !s.hits?.has(e) && Math.abs(s.x - e.cx) < s.r + e.w / 2 && Math.abs(s.y - e.cy) < s.r + e.h / 2) { e.hurt(this, s.dmg); this.poof(s.x, s.y, 5, ['#fff', '#cfe8ff']); if (s.pierce) (s.hits ??= new Set()).add(e); else s.dead = true; }
        for (const o of this.shots) if (o.foe && !o.dead && !o.tough && Math.abs(o.x - s.x) < o.r + s.r + 3 && Math.abs(o.y - s.y) < o.r + s.r + 3) { o.dead = true; this.poof(o.x, o.y, 6); }
      }
    }
    for (const i of this.items) if (!i.got && Math.abs(i.x - p.cx) < 15 && Math.abs(i.y - p.cy) < 24) { i.got = true; i.take(this); }
    for (const q of this.parts) { q.vy += q.g; q.x += q.vx; q.y += q.vy; q.life--; }
    this.parts = this.parts.filter((q) => q.life > 0); this.shots = this.shots.filter((s) => !s.dead); this.ents = this.ents.filter((e) => !e.dead);
    const lo = this.lock ? this.lock[0] : 0, hi = (this.lock ? this.lock[1] : this.width) - W, want = Math.max(lo, Math.min(hi, p.cx - W / 2 + p.dir * 34)); this.cam += Math.max(-4, Math.min(4, (want - this.cam) * 0.07));
  }
  draw(g: G) {
    const cx = Math.round(this.cam); g.fillStyle = this.pit; g.fillRect(0, 0, W, H); if (this.shake) g.translate(((this.t % 3) - 1) * 2, (this.t % 2) * 2 - 1);
    for (const l of this.layers) { const w = l.img.width; let x = -Math.round((this.cam * l.speed + (l.drift ?? 0) * this.t) % w); if (x > 0) x -= w; for (; x < W; x += w) g.drawImage(l.img, x, l.y); }
    g.save(); g.translate(-cx, 0); this.under?.(g);
    for (const s of this.solids) if (s.img && s.x < cx + W && s.x + s.w > cx) { const im = s.img, iw = im.width; for (let x = Math.max(0, Math.floor((cx - s.x) / iw) * iw); x < s.w && s.x + x < cx + W; x += iw) { const w = Math.min(iw, s.w - x); g.drawImage(im, 0, 0, w, im.height, s.x + x, s.y + (s.dy ?? 0), w, im.height); } }
    const see = (d: { x: number; img: Img }) => d.x < cx + W && d.x + d.img.width > cx; for (const d of this.decor) if (!d.front && see(d)) g.drawImage(d.img, Math.round(d.x), Math.round(d.y));
    for (const i of this.items) if (!i.got && i.x > cx - 20 && i.x < cx + W + 20) spr(g, i.img, i.x - i.img.width / 2, i.y - i.img.height / 2 + Math.sin(this.t / 14 + i.x) * 2.4);
    for (const e of this.ents) if (e.x < cx + W + 60 && e.x + e.w > cx - 60) e.draw(g, this); this.p.draw(g);
    for (const s of this.shots) if (s.spin) rot(g, s.img, s.x, s.y, s.a ?? 0); else spr(g, s.img, s.x - s.img.width / 2, s.y - s.img.height / 2, s.vx < 0);
    for (const q of this.parts) if (q.txt) text(g, q.txt, q.x, q.y, { al: 'c', c: q.c }); else if (q.img) spr(g, q.img, q.x - q.img.width / 2, q.y - q.img.height / 2); else { g.fillStyle = q.c!; const s = q.life < 8 ? 1 : q.s!; g.fillRect(Math.round(q.x), Math.round(q.y), s, s); }
    for (const d of this.decor) if (d.front && see(d)) g.drawImage(d.img, Math.round(d.x), Math.round(d.y));
    this.extra?.(g); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); this.front?.(g); this.hud(g); this.story.draw(g);
  }
  hud(g: G) {
    const p = this.p, k = p.k; if (this.story.box) return; g.fillStyle = '#1d1230'; g.fillRect(5, 5, 26, 26); g.fillStyle = '#ffd860'; g.fillRect(6, 6, 24, 24); g.drawImage(k.face, 7, 7, 22, 22);
    for (let i = 0; i < p.maxHp; i++) g.drawImage(i < p.hp ? hF : hE, 35 + i * 12, 5);
    const bar = (x: number, y: number, w: number, v: number, a: string, b: string) => { g.fillStyle = '#1d1230'; g.fillRect(x, y, w, 9); g.fillStyle = '#5a5470'; g.fillRect(x + 1, y + 1, w - 2, 7); const n = Math.round((w - 4) * Math.max(0, Math.min(1, v))); g.fillStyle = a; g.fillRect(x + 2, y + 2, n, 5); g.fillStyle = b; g.fillRect(x + 2, y + 2, n, 2); };
    if (k.special) { const r = this.energy >= 100, on = r && clock() % 20 < 10; bar(35, 20, 76, this.energy / 100, on ? '#ffb020' : '#2fa8e0', on ? '#fff2a0' : '#9fe8ff'); text(g, r ? (document.body.classList.contains('touch') ? `TAP ${k.special.name}!` : k.special.ready) : k.special.name, 115, 21, { c: r ? '#ffe45a' : '#fff' }); }
    if (this.boss && this.boss.hp > 0) { text(g, this.boss.bossName, W - 6, 6, { al: 'r', c: '#ffb0b0' }); bar(W - 128, 17, 122, this.boss.hp / this.boss.maxHp, '#d8283c', '#ff8a8a'); }
    if (this.msg.t && (this.msg.t > 20 || this.msg.t % 4 < 2)) { const w = this.msg.s.length * 8 + 14; g.fillStyle = '#1d1230'; g.globalAlpha = 0.82; g.fillRect(W / 2 - w / 2, 40, w, 19); g.globalAlpha = 1; text(g, this.msg.s, W / 2, 46, { al: 'c', c: '#ffe45a' }); }
  }
}
