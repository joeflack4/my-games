// Side-view dogs, facing right: a fluffy shih tzu and a pug share the skeleton.
import { Pix, type Img } from './paint';
export type DogPose = 'idle' | 'idle2' | 'run0' | 'run1' | 'run2' | 'run3' | 'jump' | 'fall' | 'bark' | 'hurt' | 'sit' | 'scratch' | 'fly';
export interface DogLook { breed: 'shihtzu' | 'pug'; coat: string; dark: string; ear: string; scarf?: string; rocket?: boolean; goggles?: boolean }
export const DW = 50, DH = 40, DFEET: [number, number] = [23, 37];
export function dog(o: DogLook, pose: DogPose): Img {
  const p = new Pix(DW, DH), fluffy = o.breed === 'shihtzu', run = pose.startsWith('run') ? +pose[3] : -1;
  const up = pose === 'sit' || pose === 'scratch', bob = run === 1 || run === 3 ? -1 : pose === 'idle2' ? 1 : 0;
  const by = 25 + (run >= 0 ? bob : 0), c = o.coat;
  // legs: x position and foot offset
  const L: Record<string, number[]> = { idle: [0, 0, 0, 0], idle2: [0, 0, 0, 0], run0: [6, 4, -6, -4], run1: [2, 0, -2, 1], run2: [-5, -3, 5, 4], run3: [0, 3, 1, -2], jump: [6, 7, -6, -7], fall: [4, 5, -3, -4], fly: [7, 8, -7, -8], bark: [1, 1, -1, -1], hurt: [3, 5, -4, -5], sit: [0, 0, 0, 0], scratch: [0, 0, 0, 0] };
  const f = L[pose], lift = pose === 'jump' || pose === 'fly' ? 4 : run === 1 ? 2 : 0, wide = fluffy ? 5 : 4;
  const leg = (x: number, dx: number, l: number, back: boolean) => p.part((q) => { q.line(x, by + 3, x + dx, 35 - l, back ? o.dark : c, wide); q.rect(Math.round(x + dx) - 2, 34 - l, 6, 3, back ? o.dark : c); });
  if (up) {
    // upright on the hind legs
    p.part((q) => { q.ell(15, 33, 6, 4, c); q.rect(12, 34, 9, 3, c); }); p.part((q) => q.ell(8, 27, fluffy ? 5 : 3, fluffy ? 6 : 3, o.dark));
    p.part((q) => q.poly([12, 35, 24, 35, 28, 18, 18, 16, 11, 26], c)); if (pose === 'sit') p.part((q) => q.line(25, 24, 26, 35, c, 5));
  } else {
    leg(30, f[1], run === 3 ? 2 : lift, true); leg(16, f[3], run === 0 ? 0 : lift, true);
    // tail
    if (fluffy) p.part((q) => { const w = run >= 0 || pose === 'idle2' ? 1 : 0; q.ell(9, by - 6 - w, 5, 6, c); q.ell(6, by - 4 - w, 4, 6, o.dark); q.ell(11, by - 9 - w, 4, 3, c); });
    else p.part((q) => { q.ell(9, by - 5, 3, 3, c); q.px(9, by - 5, o.dark).px(10, by - 5, o.dark); q.rect(7, by - 8, 3, 2, o.dark); });
    p.part((q) => { q.ell(21, by, 12, fluffy ? 8 : 8, c); q.ell(28, by - 1, 7, 8, c); if (fluffy) for (let x = 11; x < 32; x += 4) q.rect(x, by + 7, 2, 3, c); });
    if (fluffy) for (let i = 0; i < 6; i++) p.px(13 + i * 3, by - 3 + (i % 3) * 3, o.dark).px(14 + i * 3, by - 2 + (i % 3) * 3, o.dark);
    leg(32, f[0], lift, false); leg(13, f[2], run === 2 ? 2 : lift, false);
  }
  if (o.rocket) {
    p.part((q) => { q.rect(10, by - 14, 16, 6, '#d8dce8'); q.poly([26, by - 14, 32, by - 11, 26, by - 8], '#e23c4c'); q.rect(8, by - 13, 3, 4, '#707890'); q.rect(14, by - 14, 2, 6, '#e23c4c'); }); p.part((q) => q.rect(18, by - 8, 3, 12, '#5a3a4a'), { shade: 0 });
  }
  // scarf, then head
  const hx = up ? 28 : 36, hy = (up ? 13 : by - 9) + (pose === 'idle2' ? 1 : 0) + (pose === 'bark' ? -1 : 0);
  if (o.scarf) p.part((q) => { q.poly([hx - 9, hy + 5, hx + 6, hy + 6, hx - 1, hy + 15], o.scarf!); q.rect(hx - 9, hy + 4, 15, 3, o.scarf!); q.rect(hx - 3, hy + 8, 2, 2, '#e23c4c').rect(hx, hy + 8, 2, 2, '#e23c4c').px(hx - 1, hy + 9, '#ffd860').px(hx - 5, hy + 8, '#fff').px(hx - 1, hy + 12, '#fff'); });
  if (fluffy) p.part((q) => q.ell(hx + 5, hy + 2, 3, 6, o.ear));
  p.part((q) => { q.ell(hx, hy, fluffy ? 9 : 8, fluffy ? 8 : 8, c); if (fluffy) { q.ell(hx + 5, hy + 4, 5, 4, c); q.ell(hx, hy - 6, 5, 3, c); } else q.ell(hx + 5, hy + 3, 4, 4, '#4a3a40'); });
  if (fluffy) p.part((q) => { const s = pose === 'fall' || pose === 'fly' ? -4 : run === 1 ? -1 : 0; q.ell(hx - 7, hy + 2 + s, 3, 7, o.ear); q.ell(hx - 6, hy - 3, 3, 3, o.ear); });
  else { p.part((q) => q.poly([hx - 8, hy - 6, hx - 1, hy - 7, hx - 5, hy + 1], o.ear)); p.part((q) => q.poly([hx + 3, hy - 7, hx + 8, hy - 7, hx + 7, hy - 2], o.ear)); p.line(hx - 1, hy - 5, hx + 3, hy - 5, o.dark).line(hx, hy - 3, hx + 2, hy - 3, o.dark); }
  const K = '#160e22', e1 = hx + 1, e2 = hx + 7, ey = hy;
  if (pose === 'hurt') p.line(e1 - 1, ey - 1, e1 + 1, ey + 1, K).line(e1 + 1, ey - 1, e1 - 1, ey + 1, K).line(e2, ey - 1, e2 + 1, ey + 1, K);
  else for (const x of [e1, e2]) { p.ell(x, ey, 1, 1, K); p.px(x - 1, ey - 1, '#fff'); if (fluffy) p.px(x - 2, ey - 2, o.ear).px(x, ey - 3, o.ear); }
  p.rect(hx + 5, hy + 2, 3, 2, K); p.px(hx + 5, hy + 2, '#8a8090');
  if (pose === 'bark') { p.ell(hx + 7, hy + 7, 3, 2, K); p.rect(hx + 6, hy + 7, 3, 2, '#e86a7a'); } else p.line(hx + 4, hy + 6, hx + 8, hy + 6, fluffy ? '#7a6a70' : K);
  if (run >= 0 || pose === 'sit') p.rect(hx + 6, hy + 7, 2, 2, '#e86a7a');
  if (o.goggles) p.part((q) => { q.ell(e1, ey, 3, 3, '#ffb030').ell(e2, ey, 2, 3, '#ffb030').ell(e1, ey, 1, 1, '#8ff0ff').ell(e2, ey, 1, 1, '#8ff0ff'); q.rect(hx - 8, ey - 1, 6, 2, '#5a3a2a'); }, { shade: 0.4 });
  if (pose === 'scratch') p.part((q) => { q.line(26, 22, 37, 20, c, 4); }); if (pose === 'sit') p.part((q) => q.line(22, 24, 23, 35, c, 5));
  return p.canvas();
}
const POSES: DogPose[] = ['idle', 'idle2', 'run0', 'run1', 'run2', 'run3', 'jump', 'fall', 'bark', 'hurt', 'sit', 'scratch', 'fly'];
export type Dog = Record<DogPose, Img>;
export const dogs = (o: DogLook) => Object.fromEntries(POSES.map((q) => [q, dog(o, q)])) as Dog;
