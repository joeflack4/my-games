import '../../engine/shell.css';
import { go, input, start, text, W, H, type Scene } from '../../engine/core';
import { audio, sfx } from '../../engine/audio';
import { Cutscene, Title, type Actor, type Script } from '../../engine/story';
import { Ent, Level, heart, type Hero } from '../../engine/level';
import { spr, white } from '../../engine/paint';
import { FEET } from '../../engine/people';
import { cast, closeup, faces, loadFaces, who } from '../cast';
import * as A from './art'; import * as M from './songs';

const doc = cast.flack, team = [cast.nurseA, cast.tech, cast.nurseB] as const;
const FLACK = who('DR. FLACK', faces.flack), PHONE = who('HOSPITAL'), BUG = who('KING SUPERBUG', closeup(A.boss[0], 12, 4, 60, '#3a1a4a')), NURSE = who('NURSE', closeup(cast.nurseA.idle));
const CX = W / 2;

const title = () => { audio.play(M.drive); const cars = [0, 1, 2, 3, 4].map(A.porsche); return new Title((g, t) => {
  g.drawImage(A.city, 0, 0); g.drawImage(A.roadBg, -Math.floor((t * 3) % 48), 0); g.drawImage(A.roadBg, 384 - Math.floor((t * 3) % 48), 0); spr(g, cars[Math.floor(t / 4) % 5], 250, 146); spr(g, doc.throw1, 60, 132); for (let i = 0; i < 2; i++) spr(g, A.scalpel, 104 + ((t * 2 + i * 60) % 120), 152);
}, [{ s: 'DR. FLACK', y: 34, k: 4, c: '#ffffff', sh: '#2a6ad0' }, { s: 'SCALPEL NINJA', y: 78, k: 2, c: '#ffd23c', sh: '#8a1a3a' }], ['ARROWS: MOVE    Z: JUMP    X: THROW'], () => go(intro())); };

// ---- opening ----
const intro = () => new Cutscene(function* (c): Script {
  audio.play(M.night); let mode = 0, ring = false, x = 0, car = -110, spd = 0; const wheel = [0, 1, 2, 3].map(A.porsche); let asleep = true, z = 0;
  c.bg = (g) => {
    if (mode === 0) {
      g.drawImage(A.bedroom, 0, 0); spr(g, A.bed, 40, 104); if (asleep) { g.save(); g.translate(64, 142); g.rotate(-Math.PI / 2); g.drawImage(cast.flackPj.cheer, 0, 0, 44, 25, -22, -14, 44, 25); g.restore(); spr(g, A.blanket, 76, 126); z = (c.t % 120) / 120; text(g, 'z', 86 + z * 16, 116 - z * 34, { c: '#c8d8ff' }); if (z > 0.3) text(g, 'Z', 96 + z * 16, 118 - z * 40, { c: '#c8d8ff' }); } else spr(g, A.blanket, 84, 134);
      spr(g, A.stand, 176, 120); spr(g, A.phone(ring), 180 + (ring ? c.t % 3 : 0), 136); if (ring && c.t % 20 < 12) { g.fillStyle = '#8affc8'; for (const [a, b, w, h] of [[176, 128, 2, 5], [186, 124, 2, 5], [197, 128, 2, 5]]) g.fillRect(a, b, w, h); }
    } else {
      const s = Math.floor(x); g.drawImage(A.city, -((s * 0.15) % 384), 0); g.drawImage(A.city, 384 - ((s * 0.15) % 384), 0);
      const r = -(s % 48); g.drawImage(A.roadBg, r, 0); g.drawImage(A.roadBg, r + 384, 0); if (mode === 1) spr(g, A.house, 10 - s, 40); if (mode === 3) spr(g, A.hospital, 170, 8);
      for (let i = 0; i < 4; i++) { const lx = ((((i * 130 - s) % 520) + 520) % 520) - 40; if (mode !== 1 || s > 150) if (mode !== 3) spr(g, A.lamp, lx, 50); }
      if (car > -120) { spr(g, wheel[Math.floor(c.t / (spd > 2 ? 2 : 5)) % 4], car, 150 + (spd > 2 && c.t % 8 < 4 ? 1 : 0)); g.globalAlpha = 0.28; g.fillStyle = '#fff6b0'; g.beginPath(); g.moveTo(car + 94, 168); g.lineTo(car + 170, 160); g.lineTo(car + 170, 188); g.lineTo(car + 94, 174); g.fill(); g.globalAlpha = 1; }
      if (spd > 4) { g.fillStyle = '#ffffff'; g.globalAlpha = 0.5; for (let i = 0; i < 9; i++) g.fillRect(W - ((c.t * 14 + i * 97) % 480), 20 + ((i * 53) % 170), 40, 1); g.globalAlpha = 1; }
    }
  };
  yield* c.story.wait(130); ring = true; for (let i = 0; i < 3; i++) { sfx('phone'); yield* c.story.wait(48); }
  asleep = false; const me = c.put(cast.flackPj.idle, 160, 196); yield* c.story.wait(20); yield* c.story.say(FLACK, 'Huh? Who is calling at this hour...'); ring = false; me.img = cast.flackPj.work;
  yield* c.story.say(PHONE, 'Dr. Flack! It is an emergency! Germs are running wild and your whole team is missing!'); audio.play(undefined); yield* c.story.say(PHONE, 'We need you in surgery RIGHT NOW!');
  audio.play(M.drive); me.img = doc.cheer; sfx('power'); for (let i = 0; i < 40; i++) { me.img = i % 6 < 3 && i < 24 ? white(doc.idle) : doc.idle; yield; } yield* c.story.say(FLACK, 'Hang on, everybody. The doctor is IN.');
  yield* c.move(me, 420, 3, [doc.run0, doc.run1, doc.run2, doc.run3, doc.run4, doc.run5], undefined, 3);
  mode = 1; car = 110; me.x = 40; me.y = 186; me.img = doc.idle; sfx('door'); yield* c.move(me, 156, 2.2, [doc.run0, doc.run1, doc.run2, doc.run3, doc.run4, doc.run5], undefined, 4); me.hide = true; sfx('door'); yield* c.story.wait(24); sfx('engine'); yield* c.story.wait(40); sfx('screech');
  for (let i = 0; i < 90; i++) { spd = Math.min(9, spd + 0.12); x += spd; yield; } mode = 2; sfx('engine');
  for (let i = 0; i < 150; i++) { x += 10; car = 130 + Math.sin(i / 20) * 26; yield; }
  mode = 3; x = 0; spd = 5; for (car = -110; car < 90; car += Math.max(0.6, (92 - car) / 14)) yield; sfx('screech'); spd = 0; yield* c.story.wait(26); me.hide = false; me.x = 150; me.y = 186; sfx('door'); yield* c.move(me, 270, 2.6, [doc.run0, doc.run1, doc.run2, doc.run3, doc.run4, doc.run5], undefined, 3); me.hide = true; yield* c.story.wait(10);
}, () => go(hospital()));

// ---- the hero ----
const throwOne = (l: Level, vy: number, gold: boolean) => { const p = l.p; l.shots.push({ x: p.cx + p.dir * 12, y: p.y + 16, vx: p.dir * 5, vy: vy + l.aim(p.y + 16, 5), life: 62, dmg: gold ? 2 : 1, img: gold ? A.goldScalpel : A.scalpel, r: 6 }); };
const hero = (): Hero => ({
  w: 14, h: 36, feet: FEET, hp: 6, speed: 1.75, jump: 4.9, cd: 15, idle: [doc.idle, doc.idle2], run: [doc.run0, doc.run1, doc.run2, doc.run3, doc.run4, doc.run5], jumpImg: doc.jump, fallImg: doc.fall, act: [doc.throw0, doc.throw1], hurtImg: doc.hurt, face: faces.flack,
  attack(l) { sfx('throw'); throwOne(l, 0, l.p.power > 0); if (l.p.power) { throwOne(l, -0.9, true); throwOne(l, 0.7, true); } },
});

// ---- the boss ----
class Superbug extends Ent {
  mode = 'wait'; n = 0; img = A.boss[0]; bossName = 'KING SUPERBUG'; minions = 0;
  constructor(public x0: number, public x1: number) { super(); this.w = 54; this.h = 50; this.hp = this.maxHp = 26; this.x = x1 - 60; this.y = 60; this.g = 0.2; }
  update(l: Level) {
    const was = this.ground; if (this.mode !== 'wait') this.t++; const kx = this.vx; l.phys(this); if (!this.ground) this.vx = kx; this.x = Math.max(this.x0, Math.min(this.x1 - this.w, this.x));
    if (!was && this.ground) { this.vx = 0; l.shake = 12; sfx('boom'); this.img = A.boss[1]; this.n = 14; l.dust(this.x + 6, this.y + this.h); l.dust(this.x + this.w - 6, this.y + this.h); }
    if (this.n && --this.n === 0) this.img = A.boss[0]; if (this.mode !== 'fight') return; const T = this.t % 260, dx = l.p.cx - this.cx; this.dir = Math.sign(dx) || -1;
    if (T === 60 || T === 90 || (T === 120 && this.hp < 14)) { this.img = A.boss[3]; this.n = 16; sfx('spit'); l.shots.push({ x: this.cx + this.dir * 20, y: this.cy, vx: this.dir * 1.5, vy: -2.2, g: 0.05, life: 240, dmg: 1, foe: true, img: A.glob, r: 5, spin: 0.1 }); }
    if (T === 170) { this.img = A.boss[1]; this.n = 26; } if (T === 196) { this.vy = -5; this.vx = Math.max(-1.7, Math.min(1.7, dx / 48)); this.img = A.boss[2]; sfx('jump'); }
    if (T === 20 && this.minions < 2 && this.hp < 18 - this.minions * 8) { this.minions++; sfx('roar'); l.foe({ mode: 'hop', frames: A.foes.germ, w: 20, h: 18, every: 80, speed: 0.6 }, this.x0 + 40, 60); l.item(A.coffee, this.x0 + 90, 150, sip); }
  }
  draw(g: CanvasRenderingContext2D) { spr(g, this.flash ? white(this.img) : this.img, this.cx - 42, this.y + this.h - 74, this.dir > 0); }
  hurt(l: Level, d: number) { if (this.mode === 'fight') super.hurt(l, d); }
  die(l: Level) { this.hp = 0; if (this.mode === 'dying') return; this.mode = 'dying'; this.harm = false; l.shots = []; for (const e of l.ents) if (e !== this) e.dead = true; victory(l, this); }
}
const sip = (l: Level) => { sfx('heal'); l.p.hp = Math.min(l.p.maxHp, l.p.hp + 2); l.float('+COFFEE', l.p.cx, l.p.y - 10, '#ffe08a'); };
const gild = (l: Level) => { sfx('power'); l.p.power = 900; l.tell('GOLDEN SCALPELS!'); };

// ---- the hospital ----
let rescued: (Actor & { base: (typeof team)[number]; free?: boolean })[] = [];
function hospital(): Scene {
  const l = new Level(3180, hero()); l.song = M.action; l.layers = [{ img: A.city, speed: 0.25, y: -40 }, { img: A.wall, speed: 1, y: 0 }]; const G = l.ground;
  const pits = [[1010, 1056], [1730, 1780]]; let x = 0; for (const [a, b] of [...pits, [3180, 3180]]) { l.solids.push({ x, y: G, w: a - x, h: 60, img: A.floor }); x = b; }
  const germ = { mode: 'hop' as const, frames: A.foes.germ, w: 20, h: 18, every: 90, speed: 0.45, rate: 22 }, walk = { mode: 'walk' as const, frames: A.foes.blue, w: 20, h: 18, speed: 0.5, range: 40, rate: 12 }, virus = { mode: 'fly' as const, frames: A.foes.virus, w: 20, h: 20, speed: 0.7, rate: 14 }, skel = { mode: 'throw' as const, frames: A.foes.skel, act: A.foes.skelAct, w: 18, h: 40, hp: 3, shot: A.bone, every: 150, rate: 28 };
  l.prop(A.props.desk, 170); for (const px of [330, 1130, 1500, 2480]) l.prop(A.props.plant, px); for (const px of [470, 1240, 2010, 2620]) l.prop(A.props.door, px); for (const px of [610, 1920, 2360]) l.prop(A.props.vend, px); for (const px of [720, 1650, 2230]) l.prop(A.props.iv, px);
  for (const [px, i] of [[384 * 1 + 190, 0], [384 * 3 + 190, 1], [384 * 5 + 190, 0], [384 * 6 + 190, 1]]) l.prop(i ? A.props.eyePoster : A.props.heartPoster, px, 92);
  l.prop(A.signs.er, 190, 60); l.prop(A.signs.or, 2700, 34); l.under = (g) => { text(g, 'EMERGENCY', 190, 47, { al: 'c' }); };
  l.extra = (g) => { if (l.cam > 2200) { text(g, 'OPERATING ROOM', 2700, 21, { al: 'c' }); } for (const r of rescued) spr(g, r.free ? r.img : r.base.tied, r.x - 21, r.y - 48 - (r.free ? Math.max(0, Math.sin(l.t / 5 + r.x)) * 4 : l.t % 50 < 4 ? 1 : 0), true); };
  // what to jump on, and who to throw at
  l.block(A.gurney, 560, G, { top: 6 }); l.block(A.box1, 860); l.block(A.boxes, 900); l.block(A.gurney, 1400, G, { top: 6 }); l.block(A.boxes, 1830); l.block(A.boxes, 1864); l.block(A.box1, 1896); l.block(A.gurney, 2300, G, { top: 6 }); for (const px of [1033, 1755, 2120]) { l.block(A.shelf, px, 140, { one: true }); }
  l.foe(germ, 400); l.foe(germ, 660); l.foe(walk, 780); l.foe(virus, 960, 120); l.foe(skel, 1180); l.foe(walk, 1300); l.foe(germ, 1470); l.foe(virus, 1580, 110); l.foe(virus, 1640, 140); l.foe(skel, 1960); l.foe(germ, 2090); l.foe(walk, 2180); l.foe(virus, 2350, 115); l.foe(skel, 2440); l.foe(germ, 2540); l.foe(walk, 2600);
  l.item(A.coffee, 900, 130, sip); l.item(A.goldScalpel, 1400, 128, gild); l.item(A.coffee, 1755, 112, sip); l.item(A.goldScalpel, 2120, 112, gild); l.item(A.coffee, 2660, 160, sip); l.checks = [1100, 1990, 2700];
  rescued = team.map((base, i) => ({ base, img: base.tied, x: 3080 + i * 32, y: G }));
  l.triggers.push({ x: 60, f: () => l.tell('FIND YOUR TEAM! THROW SCALPELS!', 200) }, { x: 2860, f: () => {
    const b = new Superbug(2810, 3060); l.ents.push(b); l.boss = b; l.lock = [2796, 3180]; l.p.power = 0; audio.play(undefined); l.shots = [];
    l.play((function* (): Script { yield* l.walk(2880); l.p.dir = 1; yield* l.story.wait(70); sfx('roar'); yield* l.story.say(BUG, 'HA HA HA! Your team is all tied up, doctor!'); yield* l.story.say(FLACK, 'You picked the wrong hospital, germ.'); yield* l.story.say(BUG, 'I eat antibiotics for BREAKFAST!'); })(), () => { b.mode = 'fight'; audio.play(M.boss); });
  } }); return l;
}
function victory(l: Level, b: Superbug) {
  audio.play(undefined); l.p.power = 0; l.play((function* (): Script {
    for (let i = 0; i < 100; i++) { b.flash = i % 8 < 4 ? 2 : 0; if (i % 12 === 0) { sfx('boom'); l.shake = 10; l.poof(b.x + ((i * 7) % 54), b.y + ((i * 13) % 46), 12, ['#fff', '#b4f05a', '#6ab83e']); } yield; } b.dead = true; l.boss = null; for (let i = 0; i < 4; i++) l.poof(b.cx + i * 8 - 12, b.cy, 18, ['#ffe08a', '#b4f05a', '#fff']); sfx('power'); yield* l.story.wait(50);
    audio.play(M.win); yield* l.story.say(FLACK, 'Hold still, team. I have just the tool for this.');
    for (const r of rescued) { yield* l.walk(r.x - 22, 1.8); l.p.dir = 1; l.p.pose = doc.throw1; sfx('untie'); r.free = true; r.img = r.base.cheer; l.poof(r.x, r.y - 22, 10, ['#e0b878', '#c99a55', '#fff']); yield* l.story.wait(34); l.p.pose = undefined; }
    yield* l.story.say(NURSE, 'Dr. Flack! You saved us! But the patient is still waiting!'); l.p.pose = doc.cheer; yield* l.story.say(FLACK, 'Then scrub in, everyone. We have work to do!'); yield* l.story.wait(20);
  })(), () => go(operating())); l.control = false;
}

// ---- the end ----
const operating = () => new Cutscene(function* (c): Script {
  const ors = { a: { ...cast.nurseA }, b: cast.tech, d: cast.nurseB }; let end = 0; const big = heart(true, 3); const drops: { x: number; y: number; s: number; c: string }[] = [];
  c.bg = (g) => {
    g.drawImage(A.orRoom, 0, 0); spr(g, A.orLamp, CX - 55, 0); g.globalAlpha = 0.16; g.fillStyle = '#fffbd0'; g.beginPath(); g.moveTo(CX - 42, 38); g.lineTo(CX + 42, 38); g.lineTo(CX + 104, 150); g.lineTo(CX - 104, 150); g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#1d1230'; g.fillRect(292, 60, 68, 46); g.fillStyle = '#0e3a30'; g.fillRect(295, 63, 62, 40); g.fillStyle = '#6affa0'; for (let i = 0; i < 60; i++) { const p = (i + c.t) % 40, y = p === 18 ? -12 : p === 19 ? 10 : p === 17 ? -5 : 0; g.fillRect(296 + i, 84 + y, 1, 3); } g.fillStyle = '#8a96aa'; g.fillRect(324, 106, 4, 60); if (c.t % 40 === 18 && end < 1) sfx('beep');
  };
  const back = [c.put(ors.a.work, 150, 158), c.put(ors.b.work, 226, 158, { flip: true })]; c.put(A.table, CX, 186, { z: 1 }); const me = c.put(cast.flackOr.work, 112, 200, { z: 2 }), n2 = c.put(ors.d.work, 280, 200, { z: 2, flip: true }); let busy = true;
  c.over = (g) => { if (busy && c.t % 26 < 8) { g.fillStyle = '#fff'; g.fillRect(140 + ((c.t * 7) % 60), 150, 2, 2); } for (const d of drops) { g.fillStyle = d.c; g.fillRect(d.x, d.y, 3, 3); d.y += d.s; d.x += Math.sin((d.y + d.s * 50) / 12); if (d.y > H) d.y = -4; } if (end) { for (let i = 0; i < 2; i++) spr(g, big, i ? 334 : 18, 36 + Math.sin(c.t / 14 + i) * 4); text(g, 'THE END', CX, 38, { al: 'c', k: 4, c: '#ffe45a', sh: '#8a1a3a' }); text(g, 'STARRING DR. FLACK', CX, 82, { al: 'c' }); if (end > 1 && c.t % 60 < 42) text(g, 'PLAY AGAIN?', CX, 200, { al: 'c', c: '#ffffff' }); } };
  const bob = function* (n: number): Script { for (let i = 0; i < n; i++) { me.img = Math.floor(i / 14) % 2 ? cast.flackOr.work : cast.flackOr.throw1; back[0].img = Math.floor(i / 20) % 2 ? ors.a.work : ors.a.hug; back[1].img = Math.floor(i / 17) % 2 ? ors.b.work : ors.b.idle; yield; } me.img = cast.flackOr.work; };
  yield* bob(110); yield* c.story.say(FLACK, 'Scalpel.'); sfx('clang'); yield* bob(60); yield* c.story.say(NURSE, 'Scalpel. Um... Doctor, this one has germ on it.'); yield* bob(70); yield* c.story.say(FLACK, 'Then a clean one, please. ...And done. The patient is going to be just fine!');
  busy = false; sfx('power'); me.img = cast.flackOr.cheer; back[0].img = ors.a.cheer; back[1].img = ors.b.cheer; n2.img = ors.d.cheer; for (let i = 0; i < 46; i++) drops.push({ x: (i * 83) % W, y: -((i * 37) % 200), s: 0.7 + (i % 5) * 0.2, c: ['#ffd23c', '#e23c4c', '#5ac8f0', '#8ae05a', '#fff'][i % 5] });
  end = 1; (window as any).__won = true; yield* c.story.wait(120); end = 2; while (!input.hit('attack', 'jump', 'start')) yield;
}, () => go(title()), false);

await loadFaces(); await start(title); (window as any).__scenes = { title, intro, hospital, operating };

