import '../../engine/shell.css';
import { H, W, clock, go, input, panel, start, text, type Scene } from '../../engine/core';
import { audio, sfx } from '../../engine/audio';
import { Cutscene, Title, type Actor, type Script } from '../../engine/story';
import { Ent, Foe, Level, heart, type FoeKind, type Hero } from '../../engine/level';
import { rot, spr, white } from '../../engine/paint';
import { DFEET } from '../../engine/dogs';
import { bentleyDog as B, cast, closeup, faces, loadFaces, pixieDog, pixieRocket, who } from '../cast';
import * as A from './art'; import * as M from './songs';
type G2 = CanvasRenderingContext2D;
const CX = W / 2, RUN = [B.run0, B.run1, B.run2, B.run3];
const steps = (c: (typeof cast)['mom']) => [c.run0, c.run1, c.run2, c.run3, c.run4, c.run5];
const BENTLEY = who('BENTLEY', faces.bentley), GRANDMA = who('GRANDMA', closeup(cast.grandma.idle, 8, 0, 26)), MOM = who('MOM', closeup(cast.mom.idle)), AUNT = who('AUNTIE', closeup(cast.aunt.idle)), SLIM = who('SLIM', closeup(cast.crookA.idle, 10, 0, 24, '#4a3a5a')), LUMPY = who('LUMPY', closeup(cast.crookB.idle, 10, 0, 24, '#4a3a5a'));
const flame = (g: G2, x: number, y: number, t: number) => { for (let i = 0; i < 6; i++) { g.fillStyle = ['#fff6b0', '#ffd23c', '#ff8a2a', '#e23c4c'][Math.min(3, i >> 1) + (t % 2 && i > 3 ? 0 : 0)]; const s = 6 - i * 0.7; g.fillRect(Math.round(x - i * 4), Math.round(y - s / 2 + ((t + i) % 3) - 1), 4, Math.round(s)); } };
const outdoors = (g: G2, cam = 0, t = 0) => { g.drawImage(A.sky, 0, 0); const rep = (im: HTMLCanvasElement, s: number, y: number, d = 0) => { let x = -((cam * s + d) % im.width); if (x > 0) x -= im.width; for (; x < W; x += im.width) g.drawImage(im, Math.round(x), y); }; rep(A.clouds, 0.1, 6, t * 0.06); rep(A.hills, 0.2, 90); rep(A.houses, 0.45, 72); rep(A.yard, 0.8, 142); for (let x = -(cam % 64); x < W; x += 64) g.drawImage(A.grass, Math.round(x), 186); };

const title = () => { audio.play(M.stroll); return new Title((g, t) => {
  outdoors(g, t * 1.6, t); spr(g, RUN[Math.floor(t / 6) % 4], 110, 150); const y = 96 + Math.sin(t / 22) * 8, x = 288 + Math.sin(t / 40) * 14; flame(g, x + 4, y + 13, t); spr(g, pixieRocket.fly, x, y);
}, [{ s: 'BENTLEY', y: 26, k: 4, c: '#ffffff', sh: '#1f6a5c' }, { s: 'COMES HOME', y: 68, k: 2, c: '#ffd23c', sh: '#8a1a3a' }], ['ARROWS: MOVE   Z: JUMP   X: BARK   C: PIXIE'], () => go(intro())); };

// ---- opening ----
const intro = () => new Cutscene(function* (c): Script {
  audio.play(M.home); let open = false, van = 420, vt = 0; const HX = 232, DX = HX - 4;
  const homes = [A.home(false), A.home(true)], vans = [0, 1, 2, 3].map((i) => A.van(i));
  c.bg = (g) => { outdoors(g, 0, c.t); spr(g, A.tree, -8, 68); spr(g, homes[open ? 1 : 0], HX - 120, 16); spr(g, A.mailbox, 60, 152); }; c.over = (g) => { if (van < 400) spr(g, vans[Math.floor(vt) % 4], van, 146); };
  yield* c.story.wait(50); open = true; sfx('door'); const gm = c.put(cast.grandma.idle, DX, 190, { flip: true, z: 1 }); yield* c.story.wait(26); yield* c.story.say(GRANDMA, 'What a lovely day! I will just go and check the mail.');
  yield* c.move(gm, 86, 0.95, steps(cast.grandma), cast.grandma.idle, 7); yield* c.story.wait(16); const b = c.put(B.idle, DX, 188, { z: 2 }); yield* c.story.wait(20); yield* c.story.say(BENTLEY, 'Ooh! The door is open! A little sniff will not hurt...'); yield* c.move(b, 318, 1.5, RUN, B.idle, 5);
  b.flip = false; gm.img = cast.grandma.work; yield* c.story.wait(30); yield* c.story.say(GRANDMA, 'Bills, bills, bills... Now, did I leave the oven on?'); yield* c.move(gm, DX, 1.2, steps(cast.grandma), cast.grandma.idle, 6); gm.hide = true; yield* c.story.wait(14); open = false; sfx('door'); c.shake = 8;
  yield* c.story.wait(24); b.img = B.bark; sfx('bark'); yield* c.story.wait(24); yield* c.move(b, DX + 22, 2.4, RUN, B.idle, 4); b.flip = true; for (let i = 0; i < 3; i++) { b.img = B.scratch; sfx('scratch'); yield* c.story.wait(16); b.img = B.sit; yield* c.story.wait(12); } yield* c.story.say(BENTLEY, 'Hello? Grandma? I am still out here!');
  audio.play(M.sneaky); sfx('engine'); for (; van > 262; van -= Math.max(0.7, (van - 256) / 20)) { vt += 0.3; yield; } sfx('screech'); yield* c.story.wait(20); const s = c.put(cast.crookA.idle, 274, 196, { flip: true, z: 3 }), l = c.put(cast.crookB.idle, 330, 196, { flip: true, z: 3 }); sfx('door'); b.flip = false; b.img = B.idle; yield* c.story.wait(20);
  yield* c.story.say(SLIM, 'Look, Lumpy! A fluffy one! He must be worth a fortune!'); yield* c.story.say(LUMPY, 'Duh... here, doggy doggy!'); b.img = B.bark; sfx('bark'); yield* c.move(s, DX + 46, 1.6, steps(cast.crookA as any), cast.crookA.hug, 5); sfx('pick'); b.img = B.hurt; for (let i = 0; i < 12; i++) { b.y -= 2; b.x += 1; yield; }
  s.img = cast.crookA.work; for (; s.x < 300; ) { s.x += 1.8; b.x += 1.8; s.flip = false; s.img = steps(cast.crookA as any)[Math.floor(c.t / 5) % 6]; yield; } s.hide = b.hide = l.hide = true; sfx('door'); yield* c.story.wait(24); sfx('engine'); for (let v = 0; van > -130; van -= v) { v = Math.min(6, v + 0.08); vt += v * 0.15; yield; } yield* c.story.wait(20); yield* c.story.say(GRANDMA, '...Bentley? Dinner time! Now where is that dog?');
}, () => go(warehouse()));

// ---- hero and helpers ----
let cageHits = 0;
const hero = (): Hero => ({
  w: 22, h: 20, feet: DFEET, hp: 6, speed: 1.85, jump: 5.1, cd: 18, idle: [B.idle, B.idle2], run: RUN, jumpImg: B.jump, fallImg: B.fall, act: [B.bark], hurtImg: B.hurt, face: faces.bentley,
  attack(l) { sfx('bark'); if (cageHits > 0) { cageHits--; l.shake = 8; sfx('clang'); l.poof(l.p.cx + 26, l.p.y, 6, ['#fff', '#a8b2c4']); if (!cageHits) freed(l); return; } const p = l.p, y = p.y + 4; l.shots.push({ x: p.cx + p.dir * 18, y, vx: p.dir * 4, vy: l.aim(y, 4, 120), life: 26, dmg: 1, img: A.wave, r: 10, pierce: true }); },
  special: { name: 'PIXIE', ready: 'PRESS C!', use(l) { if (l.ents.some((e) => e instanceof Pixie)) return false; l.ents.push(new Pixie(l)); return true; } },
});
class Pixie extends Ent {
  phase = 0; tx = 0; ty = 0; trail: number[][] = []; a = 0;
  constructor(l: Level) { super(); this.harm = false; this.maxHp = 999; this.hp = 999; this.w = 30; this.h = 24; this.g = 0; this.x = l.cam - 60; this.y = -30; l.freeze = 0; sfx('rocket'); sfx('pugbark'); this.t = 0; }
  update(l: Level) {
    this.t++; l.p.inv = Math.max(l.p.inv, 2); if (this.t < 45) return; if (this.t === 45) { this.x = l.cam - 50; this.y = -20; sfx('rocket'); }
    if (this.phase === 0) {
      const foes = l.ents.filter((e) => e.harm && !e.dead && e.x > l.cam - 20 && e.x < l.cam + W + 20), t = foes.sort((a, b) => b.maxHp - a.maxHp || Math.abs(a.cx - l.p.cx) - Math.abs(b.cx - l.p.cx))[0]; this.tx = t ? t.cx : l.p.cx + 90; this.ty = t ? t.cy : l.ground - 16;
      const dx = this.tx - this.cx, dy = this.ty - this.cy, d = Math.hypot(dx, dy); this.vx = (dx / d) * 7.5; this.vy = (dy / d) * 7.5; if (d < 12) { this.phase = 1; this.t = 100; sfx('boom'); l.shake = 24; l.freeze = 5; for (let i = 0; i < 3; i++) l.poof(this.cx + i * 14 - 14, this.cy - i * 5, 16, ['#fff', '#ffd23c', '#ff8a2a', '#e23c4c']); for (const e of foes) e.hurt(l, e === l.boss ? 8 : 5); l.shots = l.shots.filter((s) => !s.foe); this.vx = 1.5; this.vy = -3; }
    } else { this.vx += 0.12; this.vy = Math.max(-5, this.vy - 0.06); if (this.y < -50 || this.x > l.cam + W + 60) this.dead = true; if (this.t === 130) sfx('pugbark'); }
    this.x += this.vx; this.y += this.vy; this.a = Math.atan2(this.vy, this.vx); this.trail.unshift([this.cx, this.cy]); this.trail.length = Math.min(this.trail.length, 14);
  }
  draw(g: G2) { if (this.t < 45) return; this.trail.forEach(([x, y], i) => { if (i < 2) return; g.fillStyle = i < 5 ? '#ffd23c' : i < 8 ? '#ff8a2a' : '#e8e4f0'; const s = i < 8 ? 8 - i / 2 : 6 - (i - 8) / 2; g.fillRect(Math.round(x - s / 2 + ((i * 5 + clock()) % 5) - 2), Math.round(y - 8 - s / 2 + ((i * 3) % 4)), Math.round(s), Math.round(s)); }); rot(g, pixieRocket.fly, this.cx, this.cy, this.a); }
}
/** The big "Pixie to the rescue" picture that slides over the screen. */
const cutIn = (l: Level) => (g: G2) => { const p = l.ents.find((e): e is Pixie => e instanceof Pixie); if (!p || p.t > 58 || p.phase) return; const k = Math.min(1, p.t / 10) * Math.min(1, (58 - p.t) / 8), x = Math.round(-W + W * k); g.fillStyle = '#ffd23c'; g.fillRect(x, 70, W, 64); g.fillStyle = '#e23c4c'; g.fillRect(x, 74, W, 56); g.fillStyle = '#ff7a4a'; for (let i = 0; i < 12; i++) g.fillRect(((i * 47 + p.t * 14) % W) + x, 78 + ((i * 17) % 48), 40, 2); g.fillStyle = '#1d1230'; g.fillRect(x + 46, 76, 52, 52); g.drawImage(faces.pixie, x + 48, 78, 48, 48); text(g, 'PIXIE', x + 116, 82, { k: 3, sh: '#1d1230' }); text(g, 'TO THE RESCUE!', x + 116, 112, { c: '#ffe45a' }); };
const eat = (n: number, s = '+ENERGY') => (l: Level) => { sfx('pick'); l.energy = Math.min(100, l.energy + n); l.float(s, l.p.cx, l.p.y - 8, '#9fe8ff'); };
const steak = (l: Level) => { sfx('heal'); l.p.hp = Math.min(l.p.maxHp, l.p.hp + 2); l.energy = Math.min(100, l.energy + 20); l.float('YUM!', l.p.cx, l.p.y - 8, '#ffb0b0'); };
const setup = (l: Level) => { l.front = cutIn(l); l.onKill = (e) => { l.energy = Math.min(100, l.energy + 12); if (e instanceof Foe) l.parts.push({ img: e.k.frames[0], x: e.cx, y: e.cy, vx: l.p.dir * 2.4, vy: -4, g: 0.24, life: 70 }); }; };
const K: Record<string, FoeKind> = {
  rat: { mode: 'walk', frames: A.foes.rat, w: 24, h: 16, speed: 0.55, range: 44 }, roach: { mode: 'hop', frames: A.foes.roach, w: 18, h: 10, speed: 0.4, every: 85, rate: 6 }, cat: { mode: 'hop', frames: A.foes.cat, w: 24, h: 20, speed: 0.6, every: 95, rate: 24 }, coon: { mode: 'walk', frames: A.foes.coon, w: 26, h: 18, hp: 2, speed: 0.5, range: 50 },
  sq: { mode: 'throw', frames: A.foes.sq, act: A.foes.sqAct, shot: A.acorn, w: 18, h: 24, hp: 1, every: 150, rate: 18 }, crow: { mode: 'swoop', frames: A.foes.crow, w: 22, h: 14, speed: 1.5, wake: 'caw', rate: 8 }, goose: { mode: 'walk', frames: A.foes.goose, w: 24, h: 34, hp: 2, speed: 0.7, range: 56, wake: 'honk' },
};

// ---- part 1: the dirty warehouse ----
function freed(l: Level) { l.mash = false; l.solids = l.solids.filter((s) => s.h !== 77); l.poof(l.p.cx, l.p.cy, 20, ['#fff', '#a8b2c4', '#ffe45a']); sfx('boom'); l.shake = 16; l.tell('YOU ARE FREE! RUN!', 160); l.p.inv = 60; }
function warehouse(): Scene {
  const l = new Level(1240, hero()), g0 = l.ground; setup(l); l.song = M.sneaky; l.layers = [{ img: A.brick, speed: 1, y: 0 }]; l.solids.push({ x: 0, y: g0, w: 1240, h: 60, img: A.concrete });
  cageHits = 5; l.mash = true; l.p.x = 80; l.p.y = g0 - 20; l.checkX = 60; l.solids.push({ x: 48, y: g0 - 77, w: 12, h: 77 }, { x: 122, y: g0 - 77, w: 12, h: 77 }, { x: 48, y: g0 - 126, w: 86, h: 77 });
  l.extra = (g) => { if (cageHits > 0) spr(g, A.cage, 61 + (l.shake ? (l.t % 3) - 1 : 0), g0 - 48); if (l.cam < 420) { spr(g, A.seat, 268, g0 - 40); spr(g, cast.crookB.idle2, 256, g0 - 56 + (l.t % 90 < 45 ? 0 : 1), true); const z = (l.t % 90) / 90; text(g, 'z', 292 + z * 10, g0 - 58 - z * 20); text(g, 'Z', 300 + z * 14, g0 - 64 - z * 24); } if (cageHits > 0 && l.control) { text(g, 'BARK! BARK! BARK!', 92, g0 - 78 + Math.sin(l.t / 8) * 2, { al: 'c', c: '#ffe45a' }); } };
  for (const x of [200, 470, 740, 1010]) l.decor.push({ img: A.bulb, x: x - 20, y: 0 }); for (const x of [30, 400, 690, 1090]) l.prop(A.garbage, x); l.prop(A.exit, 1190);
  l.block(A.crate, 420); l.block(A.crate, 620); l.block(A.crate, 652); l.block(A.crate, 930); l.foe(K.rat, 340); l.foe(K.roach, 520); l.foe(K.rat, 780); l.foe(K.roach, 850); l.foe(K.rat, 1040); l.item(A.bone, 420, 136, eat(25)); l.item(A.bone, 636, 130, eat(25)); l.item(A.bone, 990, 160, eat(25));
  l.triggers.push({ x: 1176, f: () => { l.play((function* (): Script { yield* l.walk(1190); sfx('jump'); yield* l.story.wait(10); })(), () => go(suburbs(l.energy))); l.control = false; } });
  const enter = l.enter.bind(l); l.enter = () => { enter(); l.play((function* (): Script { yield* l.story.wait(40); yield* l.story.say(BENTLEY, 'Yuck, this place is filthy! Lumpy is asleep. I can bark this rusty cage open!'); })()); }; return l;
}

// ---- part 2: the suburbs ----
class Van extends Ent {
  mode = 'in'; n = 0; bossName = 'THE DOGNAPPERS'; light = false; roll = 0; hatch = 0; helper = 0; frames = [0, 1, 2, 3].map((i) => A.van(i)); lit = [0, 1, 2, 3].map((i) => A.van(i, true)); round = 0;
  constructor(public home: number, public left: number) { super(); this.w = 92; this.h = 40; this.hp = this.maxHp = 28; this.x = home + 260; this.y = 146; this.g = 0; this.solid = false; }
  update(l: Level) {
    this.t++; this.y = l.ground - this.h; if (this.hatch) this.hatch--; const mv = (v: number) => { this.x += v; this.roll += v * 0.12; };
    if (this.mode === 'in') { if (this.x > this.home) mv(-Math.max(0.8, (this.x - this.home) / 18)); return; } if (this.mode !== 'nets' && this.mode !== 'rev' && this.mode !== 'go' && this.mode !== 'back') return; this.n++;
    if (this.mode === 'nets') { if (this.n % 95 === 50) { this.hatch = 34; } if (this.n % 95 === 66) { sfx('throw'); const d = Math.max(60, Math.min(230, this.x + 60 - l.p.cx)); l.shots.push({ x: this.x + 60, y: this.y - 26, vx: -d / 84, vy: -2.6, g: 0.085, life: 240, dmg: 1, foe: true, img: A.net, r: 7, spin: 0.08 }); } if (this.n > 300) { this.mode = 'rev'; this.n = 0; sfx('horn'); } }
    else if (this.mode === 'rev') { this.light = this.n % 10 < 6; if (this.n === 1) l.tell('JUMP OVER THE VAN!', 80); if (this.n === 45) sfx('horn'); if (this.n > 85) { this.mode = 'go'; this.light = true; sfx('engine'); } }
    else if (this.mode === 'go') { mv(-2.3); if (this.x < this.left) { this.mode = 'back'; this.light = false; sfx('screech'); } }
    else if (this.mode === 'back') { mv(1.3); if (this.x >= this.home) { this.mode = 'nets'; this.n = 0; this.round++; l.item(this.round % 2 ? A.steak : A.bone, this.left - 30, 150, this.round % 2 ? steak : eat(50)); } }
    if (this.hp < 16 && !this.helper && this.mode === 'nets') { this.helper = 1; sfx('door'); l.ents.push(new Foe({ mode: 'walk', frames: steps(cast.crookB as any).filter((_, i) => i % 2 === 0), w: 20, h: 40, hp: 3, speed: 0.6, range: 130, rate: 8 }, this.x - 10, l.ground)); }
  }
  draw(g: G2) { if (this.hatch) { const up = Math.min(22, (34 - this.hatch) * 2, this.hatch * 2), f = this.hatch > 18 ? cast.crookA.throw0 : cast.crookA.throw1; g.save(); g.beginPath(); g.rect(this.x - 20, 0, 140, this.y - 16); g.clip(); spr(g, f, this.x + 40, this.y - 14 - up, true); g.restore(); } const f = (this.light ? this.lit : this.frames)[Math.floor(Math.abs(this.roll)) % 4]; spr(g, this.flash ? white(f) : f, this.x - 10 + (this.mode === 'rev' ? (this.t % 3) - 1 : 0), this.y + this.h - 60); }
  hurt(l: Level, d: number) { if (this.mode === 'in' || this.mode === 'dying') return; l.energy = Math.min(100, l.energy + 4); super.hurt(l, d); }
  die(l: Level) { this.hp = 0; if (this.mode === 'dying') return; this.mode = 'dying'; this.harm = false; l.shots = []; for (const e of l.ents) if (e !== this && !(e instanceof Pixie)) e.dead = true; beaten(l, this); }
}
const HOME = 3640; let atDoor = false, doorOpen = false; let family: Actor[] = [];
function suburbs(energy = 0): Scene {
  const l = new Level(3840, hero()), g0 = l.ground; setup(l); l.energy = energy; l.song = M.stroll; atDoor = doorOpen = false; family = []; l.layers = [{ img: A.sky, speed: 0, y: 0 }, { img: A.clouds, speed: 0.1, y: 6, drift: 0.06 }, { img: A.hills, speed: 0.2, y: 90 }, { img: A.houses, speed: 0.45, y: 72 }, { img: A.yard, speed: 0.8, y: 142 }];
  const pool = [1560, 1720]; l.solids.push({ x: 0, y: g0, w: pool[0], h: 60, img: A.grass }, { x: pool[1], y: g0, w: 3840 - pool[1], h: 60, img: A.grass }); l.pit = '#2a7ac0'; for (const x of [1602, 1676]) { l.solids.push({ x: x - 26, y: g0 + 2, w: 52, h: 12, one: true }); l.decor.push({ img: A.float, x: x - 28, y: g0 }); }
  const homes = [A.home(false), A.home(true)];
  l.under = (g) => { g.fillStyle = '#e8f4ff'; g.fillRect(pool[0] - 4, g0 - 2, 168, 4); g.fillStyle = '#3aa8e8'; g.fillRect(pool[0], g0 + 6, 160, 40); g.fillStyle = '#a8e8ff'; for (let i = 0; i < 9; i++) g.fillRect(pool[0] + ((i * 19 + l.t / 6) % 150), g0 + 7 + (i % 3) * 7, 10, 1); spr(g, homes[doorOpen ? 1 : 0], HOME - 120, g0 - 170); };
  for (const x of [120, 700, 1240, 1900, 2500, 2960]) l.prop(A.tree, x); for (const x of [260, 900, 1420, 2140, 2720, 3160]) l.prop(A.bush, x); l.prop(A.mailbox, HOME - 150); 
  l.block(A.fence, 480, g0, { top: 4, inset: 2 }); l.block(A.hydrant, 760, g0, { top: 3, inset: 2 }); l.block(A.trash, 1010, g0, { top: 3 }); l.block(A.trash, 1038, g0, { top: 3 }); l.block(A.doghouse, 1330, g0, { top: 8, inset: 6 }); l.block(A.fence, 1980, g0, { top: 4, inset: 2 }); l.block(A.mailbox, 2240, g0, { top: 6, inset: 3 }); l.block(A.doghouse, 2420, g0, { top: 8, inset: 6 }); l.block(A.hydrant, 2660, g0, { top: 3, inset: 2 }); l.block(A.fence, 2900, g0, { top: 4, inset: 2 }); l.block(A.fence, 2948, g0, { top: 4, inset: 2 });
  l.foe(K.cat, 380); l.foe(K.sq, 620); l.foe(K.coon, 860); l.foe(K.crow, 980, 70); l.foe(K.cat, 1160); l.foe(K.sq, 1330, g0 - 34); l.foe(K.goose, 1480); l.foe(K.crow, 1800, 70); l.foe(K.coon, 1860); l.foe(K.cat, 2060); l.foe(K.goose, 2160); l.foe(K.sq, 2420, g0 - 34); l.foe(K.crow, 2560, 64); l.foe(K.coon, 2580); l.foe(K.goose, 2790); l.foe(K.cat, 3030); l.foe(K.sq, 3100);
  for (const [x, y] of [[240, 162], [480, 130], [760, 130], [1024, 124], [1639, 140], [1980, 130], [2240, 120], [2660, 130], [2924, 126]]) l.item(A.bone, x, y, eat(20)); for (const [x, y] of [[1330, 110], [2330, 160], [3150, 160]]) l.item(A.steak, x, y, steak); l.checks = [1260, 2100, 3190];
  l.triggers.push({ x: 40, f: () => l.tell('GO HOME, BENTLEY!  GET BONES TO CALL PIXIE!', 230) }, { x: 3330, f: () => {
    const v = new Van(3560, 3330); l.ents.push(v); l.boss = v; l.lock = [3290, 3290 + W]; l.shots = []; audio.play(undefined); sfx('horn');
    l.play((function* (): Script { yield* l.walk(3350); l.p.dir = 1; sfx('engine'); yield* l.story.wait(80); sfx('screech'); yield* l.story.say(BENTLEY, 'I can see my house! ...Oh no. That van!'); yield* l.story.say(SLIM, 'There you are, fluffball! Back in the van with you!'); yield* l.story.say(BENTLEY, 'GRRRR! Not today! Pixie, I need you!'); })(), () => { v.mode = 'nets'; l.energy = 100; audio.play(M.boss); });
  } });
  l.extra = (g) => { for (const a of family) if (!a.hide) spr(g, a.img, a.x - a.img.width / 2, a.y - a.img.height, a.flip); if (atDoor && l.control) { text(g, l.p.cx > HOME - 40 && l.p.cx < HOME + 34 ? 'PRESS BARK TO SCRATCH!' : 'GO TO THE DOOR!', HOME - 6, g0 - 108 + Math.sin(l.t / 9) * 2, { al: 'c', c: '#ffe45a' }); } };
  l.tick = () => { if (atDoor && l.control) { const near = l.p.cx > HOME - 40 && l.p.cx < HOME + 34; l.mash = near; if (near && input.hit('attack')) { atDoor = false; reunion(l); } } }; return l;
}
function beaten(l: Level, v: Van) {
  audio.play(undefined); l.play((function* (): Script {
    for (let i = 0; i < 90; i++) { v.flash = i % 8 < 4 ? 2 : 0; if (i % 14 === 0) { sfx('boom'); l.shake = 10; l.poof(v.x + ((i * 11) % 90), v.y + ((i * 7) % 36), 12, ['#fff', '#8a8290', '#ff8a2a']); } yield; } l.boss = null; yield* l.story.say(SLIM, 'Yikes! This dog is too much for us! Drive, Lumpy, drive!'); sfx('siren'); sfx('engine'); v.light = true;
    while (v.x < l.cam + W + 60) { v.x += 3.2; v.roll += 0.4; if (l.t % 5 === 0) l.poof(v.x, v.y + 10, 4, ['#6a6478', '#a8a4b0']); yield; } v.dead = true; sfx('siren'); yield* l.story.wait(60); yield* l.story.say(BENTLEY, 'And stay away! Now... home at last!'); audio.play(M.home); atDoor = true;
  })(), () => { l.p.hp = l.p.maxHp; l.shots = []; l.lock = null; });
}
function reunion(l: Level) {
  const D = HOME - 4, y = l.ground + 2; l.play((function* (): Script {
    yield* l.walk(D + 4); l.p.dir = -1; for (let i = 0; i < 4; i++) { l.p.pose = B.scratch; sfx('scratch'); yield* l.story.wait(16); l.p.pose = B.sit; yield* l.story.wait(12); } sfx('bark'); yield* l.story.wait(30); audio.play(M.love); doorOpen = true; sfx('door'); yield* l.walk(D - 40, 1.2); l.p.dir = 1; l.p.pose = B.sit;
    const add = (c: any) => { const a: Actor = { img: c.idle, x: D, y, flip: true }; family.push(a); return a; }, gm = add(cast.grandma); yield* l.story.wait(20); yield* l.story.say(GRANDMA, 'Bentley!! Oh, my sweet boy! I am so sorry!'); const go2 = function* (a: Actor, c: any, x: number): Script { let i = 0; while (Math.abs(a.x - x) > 1.5) { a.x += Math.sign(x - a.x) * 1.4; a.flip = x < a.x; a.img = steps(c)[Math.floor(i++ / 5) % 6]; yield; } a.img = c.idle; };
    yield* go2(gm, cast.grandma, D - 74); gm.flip = false; const m = add(cast.mom); yield* l.story.wait(12); yield* l.story.say(MOM, 'BENTLEY! We looked everywhere for you!'); yield* go2(m, cast.mom, D - 12); m.flip = true; const a = add(cast.aunt); a.x = D + 6; yield* l.story.wait(12); yield* l.story.say(AUNT, 'Group hug! Get in here, you brave little fluffball!'); yield* go2(a, cast.aunt, D + 14); a.flip = true;
    gm.img = cast.grandma.hug; m.img = cast.mom.hug; a.img = cast.aunt.hug; l.p.pose = B.bark; for (let i = 0; i < 4; i++) { sfx('heart'); l.parts.push({ img: heart(true, 2), x: D - 60 + i * 20, y: l.ground - 60, vx: 0, vy: -0.5, g: 0, life: 70 }); yield* l.story.wait(22); }
  })(), () => go(ending())); l.control = false;
}

// ---- the end ----
const ending = () => new Cutscene(function* (c): Script {
  let end = 0; const hs = [1, 2, 3, 4].map((k) => heart(true, k)), giant = heart(true, 13), home = A.home(true); const fl = Array.from({ length: 26 }, (_, i) => ({ x: (i * 67) % W, y: H + ((i * 41) % 220), k: i % 4, s: 0.5 + (i % 5) * 0.14 })); audio.play(M.love);
  c.bg = (g) => { outdoors(g, 0, c.t); spr(g, home, CX - 116, 16); const s = 1 + Math.sin(c.t / 12) * 0.05, w = giant.width * s * Math.min(1, c.t / 40); if (end < 2) { g.globalAlpha = 0.92; g.drawImage(giant, Math.round(CX - w / 2), Math.round(118 - w / 2), Math.round(w), Math.round(w)); g.globalAlpha = 1; } else g.drawImage(giant, Math.round(CX - w / 2), Math.round(118 - w / 2), Math.round(w), Math.round(w)); };
  const f = [c.put(cast.grandma.hug, CX - 52, 192), c.put(cast.mom.hug, CX + 34, 192, { flip: true }), c.put(cast.aunt.hug, CX + 62, 192, { flip: true })], b = c.put(B.sit, CX - 8, 192, { z: 2 }), px = c.put(pixieDog.sit, CX + 150, 192, { z: 2, flip: true, hide: true });
  c.over = (g) => { for (const h of fl) { h.y -= h.s; if (h.y < -40) h.y = H + 20; spr(g, hs[h.k], h.x + Math.sin((h.y + h.x) / 18) * 6, h.y); } if (end) { text(g, 'THE END', CX, 14, { al: 'c', k: 4, c: '#ffe45a', sh: '#8a1a3a' }); text(g, 'STARRING BENTLEY AND PIXIE', CX, 52, { al: 'c' }); if (end > 1 && c.t % 60 < 42) { panel(g, CX - 56, 198, 112, 16); text(g, 'PLAY AGAIN?', CX, 202, { al: 'c' }); } } };
  yield* c.story.wait(90); sfx('heart'); px.hide = false; px.x = 420; yield* c.move(px, CX - 92, 2.6, [pixieDog.run0, pixieDog.run1, pixieDog.run2, pixieDog.run3], pixieDog.sit, 4); px.flip = false; sfx('pugbark'); yield* c.story.wait(20); f[0].img = cast.grandma.cheer; f[1].img = cast.mom.cheer; f[2].img = cast.aunt.cheer; b.img = B.bark; sfx('bark'); end = 1; (window as any).__won = true; for (let i = 0; i < 5; i++) { sfx('heart'); yield* c.story.wait(26); } b.img = B.sit; end = 2; while (!input.hit('attack', 'jump', 'start')) yield;
}, () => go(title()), false);

await loadFaces(); await start(title); (window as any).__scenes = { title, intro, warehouse, suburbs, ending };
