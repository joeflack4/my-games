import { Pix, rng, sprite, type Img } from '../../engine/paint';
const K = '#1d1230';
// ---- enemies ----
const germ = (sq: number, c: string) => sprite(30, 28, (p) => {
  p.part((q) => { for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; q.line(15, 17 + sq, 15 + Math.cos(a) * 13, 17 + sq + Math.sin(a) * (13 - sq), c, 2); q.ell(15 + Math.cos(a) * 13, 17 + sq + Math.sin(a) * (13 - sq), 1, 1, c); } });
  p.part((q) => { q.ell(15, 18 + sq / 2, 10 + sq / 2, 9 - sq / 2, c); q.rect(8, 24, 4, 3, c).rect(18, 24, 4, 3, c); });
  p.ell(10, 16 + sq, 2, 3, '#fff').ell(17, 16 + sq, 2, 3, '#fff').rect(9, 16 + sq, 2, 3, K).rect(16, 16 + sq, 2, 3, K); p.line(7, 12 + sq, 11, 14 + sq, K).line(20, 12 + sq, 16, 14 + sq, K); p.rect(9, 21 + sq, 9, 2, K).px(10, 21 + sq, '#fff').px(15, 21 + sq, '#fff');
});
const virus = (a0: number) => sprite(32, 32, (p) => {
  p.part((q) => { for (let i = 0; i < 8; i++) { const a = a0 + (i / 8) * Math.PI * 2; q.line(16, 16, 16 + Math.cos(a) * 12, 16 + Math.sin(a) * 12, '#c03a78', 2); q.ell(16 + Math.cos(a) * 13, 16 + Math.sin(a) * 13, 1.6, 1.6, '#ff8ac0'); } });
  p.part((q) => q.ell(16, 16, 9, 9, '#e8559a')); p.ell(12, 14, 2, 2, '#fff').ell(19, 14, 2, 2, '#fff').rect(11, 14, 2, 2, K).rect(18, 14, 2, 2, K); p.ell(15, 20, 3, 2, K).rect(13, 19, 2, 1, '#fff').rect(16, 19, 1, 1, '#fff');
});
const skeleton = (n: number) => sprite(36, 48, (p) => { // faces left
  const W = '#ece6d2', b = n === 1 ? 1 : 0;
  p.part((q) => { q.line(16, 33, 14, 39, W, 3).line(14, 39, 14, 45, W, 3).rect(10, 44, 6, 2, W); q.line(21, 33, 23, 39, W, 3).line(23, 39, 23, 45, W, 3).rect(19, 44, 6, 2, W); });
  p.part((q) => { q.rect(18, 19 + b, 2, 14, W); q.rect(14, 32, 10, 3, W); for (let y = 20; y < 30; y += 3) q.rect(12, y + b, 13, 2, W); });
  p.part((q) => { if (n === 2) q.line(24, 21, 30, 15, W, 3).line(30, 15, 28, 7, W, 3); else q.line(24, 21 + b, 28, 27 + b, W, 3).line(28, 27 + b, 24, 32 + b, W, 3); q.line(13, 21 + b, 8, 27 + b, W, 3).line(8, 27 + b, 5, 23 + b, W, 3); });
  p.part((q) => { q.ell(17, 10 + b, 8, 7, W); q.rect(11, 14 + b, 9, 5, W); }); p.ell(12, 10 + b, 2, 2, K).ell(18, 10 + b, 2, 2, K).px(12, 10 + b, '#ff5a5a').px(18, 10 + b, '#ff5a5a').rect(14, 13 + b, 2, 2, K); for (let x = 12; x < 20; x += 2) p.rect(x, 16 + b, 1, 3, '#8a8070');
});
export const bone = sprite(14, 8, (p) => p.part((q) => { q.rect(3, 3, 8, 2, '#f4eedc'); for (const [x, y] of [[2, 2], [2, 5], [11, 2], [11, 5]]) q.ell(x, y, 1, 1, '#f4eedc'); }));
const blade = (c: string, h: string) => sprite(18, 8, (p) => p.part((q) => { q.rect(1, 3, 8, 2, h); q.poly([9, 2, 14, 2, 17, 5, 9, 6], c); }, { shade: 0.5 }));
export const scalpel = blade('#eef6ff', '#8aa0b8'), goldScalpel = blade('#fff2a0', '#e09a20');
const bug = (n: number) => sprite(84, 76, (p) => { // King Superbug, faces left. 0 idle, 1 squash, 2 leap, 3 spit
  const sq = n === 1 ? 6 : n === 2 ? -4 : 0, c = '#6ab83e', cy = 44 + sq / 2, rx = 27 + sq / 2, ry = 24 - sq / 2;
  p.part((q) => { for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + 0.2; q.line(42, cy, 42 + Math.cos(a) * (rx + 7), cy + Math.sin(a) * (ry + 6), '#4a8a34', 4); q.ell(42 + Math.cos(a) * (rx + 8), cy + Math.sin(a) * (ry + 6), 3, 3, '#a0e05a'); } });
  p.part((q) => { q.ell(28, 71, 8, 3, '#4a8a34'); q.ell(56, 71, 8, 3, '#4a8a34'); });
  p.part((q) => q.ell(42, cy, rx, ry, c)); for (const [x, y, r] of [[58, -8, 4], [62, 6, 3], [52, 14, 3], [24, 14, 2], [46, -17, 3]]) p.ell(x, cy + y, r, r, '#4a8a34').ell(x, cy + y - 1, r - 1, r - 1, '#8ad04e');
  p.part((q) => q.poly([4, 40, 12, 36, 14, 48, 8, 50], c)); p.part((q) => q.poly([72, 40, 80, 36, 80, 48, 72, 50], c));
  const ey = cy - 5; for (const x of [27, 44]) { p.ell(x, ey, 7, 7, K).ell(x, ey, 6, 6, '#fff').ell(x - 2, ey + 1, 3, 3, '#d8283c').ell(x - 2, ey + 1, 1, 2, K); } p.part((q) => { q.poly([17, ey - 9, 34, ey - 3, 34, ey, 17, ey - 5], '#2f5a24'); q.poly([54, ey - 9, 37, ey - 3, 37, ey, 54, ey - 5], '#2f5a24'); }, { shade: 0 });
  if (n === 3) { p.ell(34, cy + 12, 8, 7, K).ell(34, cy + 15, 5, 3, '#d8485a'); } else { p.poly([20, cy + 7, 50, cy + 7, 44, cy + 17, 26, cy + 17], K); for (let x = 22; x < 48; x += 6) p.poly([x, cy + 7, x + 5, cy + 7, x + 2, cy + 12], '#fff'); for (let x = 27; x < 42; x += 6) p.poly([x + 2, cy + 12, x + 5, cy + 17, x, cy + 17], '#fff'); }
  p.part((q) => { const y = cy - ry - 1; q.poly([28, y + 5, 26, y - 9, 34, y - 2, 41, y - 12, 48, y - 2, 57, y - 9, 55, y + 5], '#ffcc30'); }); const y = cy - ry; p.ell(41, y + 1, 2, 2, '#e23c4c').ell(33, y + 2, 1, 1, '#50a0f0').ell(49, y + 2, 1, 1, '#50a0f0');
});
export const boss = [0, 1, 2, 3].map(bug);
export const glob = sprite(14, 14, (p) => { p.part((q) => q.ell(7, 7, 5, 5, '#b4f05a')); p.ell(5, 5, 1, 1, '#fff'); });
export const foes = { germ: [germ(0, '#7ad04a'), germ(3, '#7ad04a')], blue: [germ(0, '#4aa8e0'), germ(3, '#4aa8e0')], virus: [virus(0), virus(0.4)], skel: [skeleton(0), skeleton(1)], skelAct: skeleton(2) };
// ---- things ----
export const coffee = sprite(18, 20, (p) => { p.part((q) => { q.rect(4, 7, 9, 11, '#fff'); q.rect(13, 9, 3, 5, '#fff'); q.rect(4, 6, 9, 2, '#6a3a24'); }); p.rect(6, 11, 5, 3, '#e23c4c'); p.px(7, 3, '#fff').px(8, 2, '#fff').px(10, 4, '#fff').px(9, 1, '#fff'); });
export const gurney = sprite(64, 30, (p) => { p.part((q) => { q.line(12, 14, 50, 25, '#98a4b8', 2).line(50, 14, 12, 25, '#98a4b8', 2); q.ell(10, 26, 2, 2, '#505868').ell(52, 26, 2, 2, '#505868'); }); p.part((q) => { q.rect(3, 6, 57, 7, '#dfe9f5'); q.rect(3, 12, 57, 3, '#98a4b8'); }); p.part((q) => q.rect(5, 2, 14, 6, '#fff')); p.part((q) => q.rect(24, 5, 34, 7, '#6ac0c8')); });
export const boxes = sprite(34, 32, (p) => { p.part((q) => q.rect(2, 2, 30, 29, '#d8a868')); p.rect(3, 15, 28, 1, '#a87a44').rect(14, 3, 5, 27, '#c08f50'); p.rect(5, 19, 8, 8, '#fff').rect(8, 20, 2, 6, '#e23c4c').rect(6, 22, 6, 2, '#e23c4c'); });
export const box1 = sprite(26, 20, (p) => { p.part((q) => q.rect(2, 2, 22, 17, '#d8a868')); p.rect(11, 3, 4, 15, '#c08f50').rect(4, 9, 6, 2, '#e23c4c').rect(6, 7, 2, 6, '#e23c4c'); });
export const shelf = sprite(72, 12, (p) => { p.part((q) => q.rect(1, 1, 70, 6, '#c8d4e4')); p.part((q) => q.poly([8, 7, 14, 7, 8, 11], '#8a96aa').poly([58, 7, 64, 7, 64, 11], '#8a96aa')); });
const iv = sprite(18, 62, (p) => { p.part((q) => { q.rect(8, 6, 2, 50, '#a8b4c8'); q.rect(3, 5, 12, 2, '#a8b4c8'); q.line(3, 59, 9, 55, '#a8b4c8', 2).line(15, 59, 9, 55, '#a8b4c8', 2); }); p.part((q) => q.rect(1, 9, 7, 13, '#d8f0ff')); p.rect(2, 15, 5, 6, '#ff9a9a'); p.line(4, 22, 7, 40, '#ff9a9a'); });
const plant = sprite(30, 40, (p) => { p.part((q) => { for (const [x, y] of [[4, 10], [10, 3], [16, 1], [22, 5], [26, 13]]) q.line(15, 28, x, y, '#3a9a50', 3); }); p.part((q) => q.poly([8, 26, 22, 26, 20, 38, 10, 38], '#c86a48')); });
const vend = sprite(38, 66, (p) => { p.part((q) => q.rect(1, 1, 36, 64, '#d83a50')); p.rect(4, 6, 22, 38, '#2a3a60'); const cs = ['#ffd860', '#6ad08a', '#7ab8ff', '#ff9ad0']; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) p.rect(6 + x * 5, 9 + y * 9, 3, 5, cs[(x + y) % 4]); p.rect(29, 12, 5, 8, '#20202c').rect(30, 14, 3, 2, '#8aff9a').rect(6, 50, 20, 8, '#3a1a28').rect(29, 24, 5, 2, '#fff'); });
const door = sprite(54, 88, (p) => { p.part((q) => q.rect(1, 1, 52, 86, '#7a90a8')); p.rect(4, 4, 22, 83, '#a8c0d4').rect(28, 4, 22, 83, '#a8c0d4'); for (const x of [9, 33]) { p.rect(x, 14, 12, 22, '#4a6a8a').line(x + 2, 32, x + 9, 16, '#9ad0f0'); } p.rect(22, 46, 2, 10, '#50607a').rect(30, 46, 2, 10, '#50607a').rect(4, 76, 22, 11, '#8a9eb4').rect(28, 76, 22, 11, '#8a9eb4'); });
const poster = (a: string, f: (p: Pix) => void) => sprite(28, 34, (p) => { p.part((q) => q.rect(1, 1, 26, 32, a), { shade: 0.4 }); f(p); });
const heartPoster = poster('#fff4e0', (p) => { p.ell(10, 12, 4, 4, '#e23c4c').ell(17, 12, 4, 4, '#e23c4c').poly([6, 14, 22, 14, 14, 24, 13, 24], '#e23c4c'); p.rect(6, 27, 16, 2, '#8a8090'); });
const eyePoster = poster('#ffffff', (p) => { p.rect(11, 4, 6, 1, K).rect(11, 7, 4, 1, K).rect(11, 4, 1, 7, K).rect(11, 10, 6, 1, K); for (let r = 0; r < 4; r++) for (let i = 0; i < 3 + r; i++) p.rect(14 - (3 + r) * 2 + i * 4, 14 + r * 4, 2, 2, K); });
const desk = sprite(96, 46, (p) => { p.part((q) => { q.rect(2, 12, 92, 33, '#3a8a94'); q.rect(1, 8, 94, 6, '#e8d8b8'); }); p.part((q) => { q.rect(14, 0, 18, 9, '#404a60'); }); p.rect(16, 2, 14, 5, '#7ae0c0'); p.rect(44, 22, 8, 16, '#fff').rect(40, 26, 16, 8, '#fff').rect(46, 23, 4, 14, '#e23c4c').rect(41, 28, 14, 4, '#e23c4c'); });
export const chair = sprite(30, 34, (p) => p.part((q) => { q.rect(4, 2, 4, 20, '#8a6040').rect(4, 18, 20, 4, '#8a6040').rect(5, 22, 3, 11, '#8a6040').rect(20, 22, 3, 11, '#8a6040'); }));
const sign = (n: number) => sprite(n * 8 + 14, 18, (p) => p.part((q) => q.rect(1, 1, n * 8 + 12, 15, '#2a6a8a'), { shade: 0.7 }));
export const props = { iv, plant, vend, door, heartPoster, eyePoster, desk }; export const signs = { er: sign(9), lab: sign(3), or: sign(14) };
// ---- hospital walls, with holes for windows ----
export const city = sprite(384, 216, (p) => {
  p.grad(0, 0, 384, 190, ['#141038', '#2a1f5c', '#54307a', '#8a4a86']); const r = rng(4); for (let i = 0; i < 70; i++) p.px(r() * 384, r() * 90, r() > 0.6 ? '#fff' : '#8a88c8'); p.ell(310, 34, 13, 13, '#fff4d0').ell(305, 31, 3, 3, '#e8d8a8').ell(314, 39, 2, 2, '#e8d8a8');
  for (const [c, h, l] of [['#2c1f58', 70, '#6a4a90'], ['#1a1238', 40, '#ffd870']] as const) for (let x = 0; x < 384;) { const w = Math.min(384 - x, 18 + Math.floor(r() * 22)), y = 190 - h - Math.floor(r() * 44); p.rect(x, y, w - 1, 216 - y, c); for (let a = x + 3; a < x + w - 4; a += 5) for (let b = y + 4; b < 190; b += 7) if (r() > 0.55) p.rect(a, b, 2, 3, l); x += w; }
});
export const wall = sprite(384, 186, (p) => {
  p.rect(0, 0, 384, 186, '#bfe0dc'); for (let y = 0; y < 116; y += 12) p.rect(0, y, 384, 1, '#aed2ce'); for (let x = 0; x < 384; x += 24) for (let y = 0; y < 116; y += 12) p.rect(x + ((y / 12) % 2) * 12, y, 1, 12, '#aed2ce');
  p.rect(0, 0, 384, 14, '#8ab4b8').rect(0, 14, 384, 2, '#5a8a94'); p.rect(0, 116, 384, 5, '#f0faf4').rect(0, 121, 384, 2, '#5a9aa0').rect(0, 123, 384, 55, '#6cb4b4'); for (let x = 0; x < 384; x += 32) p.rect(x, 123, 1, 55, '#5aa0a2').rect(x + 1, 123, 1, 55, '#80c4c2'); p.rect(0, 178, 384, 8, '#3a6a78').rect(0, 178, 384, 1, '#8ad0d0');
  for (const x of [40, 232]) { p.rect(x - 4, 32, 104, 66, '#e8f4f0').rect(x - 4, 98, 104, 3, '#7aa4a8').rect(x - 6, 96, 108, 3, '#fff'); p.clear(x, 36, 46, 58).clear(x + 50, 36, 46, 58); }
  for (const x of [96, 288]) p.rect(x - 22, 8, 44, 6, '#fffbe0').rect(x - 24, 6, 48, 2, '#5a8a94').rect(x - 20, 14, 40, 2, '#fff6c0');
});
export const floor = sprite(64, 40, (p) => { p.rect(0, 0, 64, 40, '#8a9ab8'); for (const [x, y] of [[0, 0], [32, 0], [16, 16], [48, 16]]) p.rect(x - 0, y + 4, 16, 14, '#a8b8d0'); for (let x = 0; x < 64; x += 32) p.rect(x, 4, 16, 12, '#dbe6f2').rect(x + 16, 16, 16, 12, '#dbe6f2').rect(x + 16, 4, 16, 12, '#9fb0cc').rect(x, 16, 16, 12, '#9fb0cc'); p.rect(0, 0, 64, 1, '#ffffff').rect(0, 1, 64, 3, '#c8d6e8').rect(0, 28, 64, 12, '#4a5678').rect(0, 28, 64, 1, '#2c3454'); });
// ---- cutscenes ----
export const porsche = (n: number): Img => sprite(100, 36, (p) => { // black 911 facing right
  const B = '#23222e';
  p.part((q) => { q.poly([3, 19, 10, 15, 22, 11, 34, 5, 44, 3, 56, 4, 68, 12, 82, 14, 93, 18, 96, 23, 95, 28, 4, 28, 2, 23], B); });
  p.poly([35, 11, 40, 7, 46, 6, 46, 12, 34, 12], '#7ab0d0').poly([49, 5, 55, 6, 64, 12, 49, 12], '#7ab0d0').line(38, 10, 42, 7, '#d8f4ff').line(51, 11, 55, 7, '#d8f4ff'); p.line(12, 16, 30, 13, '#6a6a86').line(66, 14, 90, 18, '#8a8aa8').line(8, 22, 92, 22, '#3c3c50').line(47, 13, 47, 26, '#12101a').line(66, 14, 64, 26, '#12101a').rect(50, 16, 5, 1, '#8a8aa8'); p.poly([8, 14, 20, 9, 22, 11, 12, 16], '#17151f');
  p.part((q) => q.ell(88, 19, 3, 3, '#fffbd0'), { shade: 0.3 }); p.rect(3, 19, 5, 2, '#ff4a4a').rect(93, 24, 3, 2, '#ffb040').rect(70, 25, 12, 1, '#c8c8d8');
  for (const x of [21, 77]) { p.ell(x, 28, 8, 8, '#0e0c14'); p.part((q) => q.ell(x, 28, 6, 6, '#26242e'), { shade: 0 }); p.ell(x, 28, 4, 4, '#d0d4e0'); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28 + n * 0.6; p.line(x, 28, x + Math.cos(a) * 4, 28 + Math.sin(a) * 4, '#5a5a6a'); } p.px(x, 28, '#e23c4c'); }
});
export const bedroom = sprite(384, 216, (p) => {
  p.rect(0, 0, 384, 150, '#3a3a6a'); for (let x = 0; x < 384; x += 16) p.rect(x, 0, 6, 150, '#404074'); p.rect(0, 144, 384, 8, '#28264e').rect(0, 152, 384, 64, '#5a3a4a'); for (let y = 152; y < 216; y += 9) { p.rect(0, y, 384, 1, '#452c3c'); for (let x = (y * 7) % 60; x < 384; x += 60) p.rect(x, y, 1, 9, '#452c3c'); }
  p.rect(236, 26, 92, 74, '#e0d8f0').clear(242, 32, 38, 62).clear(284, 32, 38, 62); const sky = new Pix(384, 216).grad(236, 26, 92, 74, ['#141038', '#4a3080']); sky.ell(304, 50, 9, 9, '#fff4d0').px(252, 44, '#fff').px(262, 58, '#fff').px(272, 40, '#fff').px(292, 80, '#fff'); for (let y = 32; y < 94; y++) for (let x = 242; x < 322; x++) if (!p.has(x, y)) { const i = (y * 384 + x) * 4; p.d.set(sky.d.subarray(i, i + 4), i); }
  p.part((q) => q.poly([222, 20, 240, 20, 236, 60, 228, 106, 222, 106], '#7a4a8a')); p.part((q) => q.poly([342, 20, 324, 20, 328, 60, 336, 106, 342, 106], '#7a4a8a'));
  p.part((q) => q.rect(96, 40, 46, 34, '#c89a58')); p.rect(100, 44, 38, 26, '#6ab0d0').poly([100, 70, 114, 54, 124, 64, 130, 58, 138, 70], '#4a8a5a'); p.part((q) => q.ell(120, 184, 100, 12, '#7a3a58'), { shade: 0.5 });
});
export const bed = sprite(130, 76, (p) => { p.part((q) => { q.rect(3, 4, 10, 70, '#8a5a38'); q.rect(118, 28, 9, 46, '#8a5a38'); q.rect(10, 50, 110, 14, '#7a4a2c'); }); p.part((q) => q.rect(12, 38, 108, 14, '#f0ecf8')); p.part((q) => q.ell(28, 34, 15, 7, '#ffffff')); });
export const blanket = sprite(92, 34, (p) => { p.part((q) => q.poly([4, 10, 18, 4, 50, 3, 88, 9, 90, 31, 2, 31], '#4a7ac8')); for (let x = 12; x < 88; x += 14) p.line(x, 12, x - 3, 29, '#7aa4e8'); });
export const stand = sprite(40, 60, (p) => { p.part((q) => q.rect(3, 24, 34, 35, '#8a5a38')); p.rect(7, 36, 26, 1, '#5a3420').rect(18, 30, 4, 2, '#ffd860').rect(18, 44, 4, 2, '#ffd860'); p.part((q) => { q.rect(27, 12, 3, 12, '#c8a050'); q.poly([22, 1, 35, 1, 38, 13, 19, 13], '#ffe6a0'); }); });
export const phone = (on: boolean) => sprite(14, 10, (p) => { p.part((q) => q.rect(1, 3, 11, 5, '#20202c'), { shade: 0 }); if (on) p.rect(2, 4, 9, 3, '#8affc8'); });
export const roadBg = sprite(384, 216, (p) => { p.rect(0, 150, 384, 66, '#3a3650').rect(0, 146, 384, 5, '#8a86a0').rect(0, 150, 384, 1, '#c0bcd0'); for (let x = 0; x < 384; x += 48) p.rect(x, 184, 26, 3, '#ffe08a'); p.noise(0, 152, 384, 60, '#454060', 500); p.clear(0, 0, 384, 146); });
export const lamp = sprite(30, 100, (p) => { p.part((q) => { q.rect(4, 10, 3, 89, '#5a5a78'); q.rect(4, 8, 20, 3, '#5a5a78'); q.rect(18, 9, 9, 4, '#ffe6a0'); }); });
export const house = sprite(150, 110, (p) => { p.part((q) => q.rect(10, 44, 130, 65, '#8a7aa8')); p.part((q) => q.poly([0, 46, 36, 8, 114, 8, 150, 46], '#4a3a6a')); p.part((q) => q.rect(22, 62, 22, 47, '#7a3a4a')); p.ell(40, 86, 1, 1, '#ffd860'); for (const x of [60, 100]) { p.part((q) => q.rect(x, 60, 26, 22, '#fff')); p.rect(x + 2, 62, 22, 18, '#ffd870').rect(x + 12, 62, 2, 18, '#fff'); } });
export const hospital = sprite(200, 140, (p) => { p.part((q) => q.rect(6, 14, 188, 125, '#c8d4e8')); for (let y = 40; y < 100; y += 20) for (let x = 16; x < 184; x += 22) if (x < 78 || x > 104) p.rect(x, y, 13, 12, (x + y) % 3 ? '#ffe08a' : '#4a5a88'); p.part((q) => q.rect(76, 4, 48, 44, '#fff')); p.rect(95, 10, 10, 32, '#e23c4c').rect(84, 21, 32, 10, '#e23c4c'); p.part((q) => q.rect(70, 96, 60, 8, '#e23c4c')); p.rect(78, 104, 44, 35, '#9ae0f0').rect(99, 104, 2, 35, '#4a5a88'); });
export const orRoom = sprite(384, 216, (p) => { p.rect(0, 0, 384, 150, '#5aa8a6').rect(0, 0, 384, 34, '#3a8288').rect(0, 34, 384, 30, '#4a969a'); for (let y = 0; y < 150; y += 14) p.rect(0, y, 384, 1, '#3f8a8e'); for (let x = 0; x < 384; x += 14) p.rect(x, 0, 1, 150, '#3f8a8e'); p.rect(0, 150, 384, 66, '#a8c4cc'); for (let x = 0; x < 384; x += 32) p.rect(x, 150, 1, 66, '#90b0ba'); p.rect(0, 150, 384, 3, '#2a5a64').rect(0, 172, 384, 1, '#90b0ba').rect(0, 198, 384, 1, '#90b0ba'); });
export const orLamp = sprite(110, 60, (p) => { p.part((q) => { q.rect(53, 0, 4, 20, '#c8d0dc'); q.poly([24, 20, 86, 20, 98, 36, 12, 36], '#e8eef8'); }); for (const x of [28, 46, 64, 82]) p.ell(x, 36, 7, 4, '#fffbd0'); });
export const table = sprite(150, 60, (p) => { p.part((q) => { q.rect(66, 30, 18, 24, '#8a96aa'); q.rect(48, 52, 54, 6, '#68748a'); }); p.part((q) => { q.ell(22, 17, 9, 8, '#f0bd94'); q.poly([13, 14, 20, 7, 30, 10, 26, 13, 15, 18], '#a86a3a'); }); p.part((q) => q.rect(4, 24, 142, 7, '#c8d4e4')); p.part((q) => q.poly([32, 14, 60, 10, 100, 11, 142, 15, 146, 36, 30, 36], '#3a9a98')); p.line(17, 17, 20, 17, K).line(20, 21, 24, 21, '#a8503f'); });
export const sheet: Record<string, Img> = { a: foes.germ[0], b: foes.germ[1], c: foes.virus[0], d: foes.skel[0], e: foes.skel[1], f: foes.skelAct, b0: boss[0], b1: boss[1], b2: boss[2], b3: boss[3], glob, bone, scalpel, goldScalpel, coffee, gurney, boxes, box1, shelf, ...props, por: porsche(0), bed, blanket, stand, lamp, house, hospital, orLamp, table, city, wall, bedroom, orRoom };
