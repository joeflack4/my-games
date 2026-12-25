// One parametric chibi person: every human in every game is this function with different options.
import { Pix, type Img } from './paint';
export type Pose = 'idle' | 'idle2' | 'run0' | 'run1' | 'run2' | 'run3' | 'run4' | 'run5' | 'jump' | 'fall' | 'throw0' | 'throw1' | 'hurt' | 'cheer' | 'tied' | 'hug' | 'work';
export interface Look {
  skin?: string; hair?: string; style?: 'curly' | 'short' | 'bob' | 'bun' | 'long' | 'bald' | 'beanie' | 'cap'; hat?: string; beard?: string; glasses?: string; mask?: string; bandit?: boolean;
  top: string; shirt?: string; tie?: string; coat?: string; stripes?: string; legs: string; shoes?: string; skirt?: boolean; wide?: number; lashes?: boolean; apron?: string;
}
export const PW = 44, PH = 50, FEET: [number, number] = [21, 48];

export function person(o: Look, pose: Pose): Img {
  const p = new Pix(PW, PH), sk = o.skin ?? '#f0bd94', cx = 21, w = o.wide ?? 0;
  const run = pose.startsWith('run') ? +pose[3] : -1, ph = (run / 6) * Math.PI * 2, bob = run >= 0 ? (run % 3 === 0 ? 1 : 0) : pose === 'idle2' ? 1 : 0, by = bob;
  // legs
  let a = [-3, 0], b = [3, 0];
  if (run >= 0) { a = [Math.cos(ph) * 7, Math.max(0, Math.sin(ph)) * 5]; b = [-Math.cos(ph) * 7, Math.max(0, -Math.sin(ph)) * 5]; }
  if (pose === 'jump') { a = [5, 6]; b = [-5, 2]; } if (pose === 'fall') { a = [4, 3]; b = [-6, 4]; } if (pose === 'throw1') { a = [-6, 0]; b = [5, 0]; } if (pose === 'hurt') { a = [2, 0]; b = [7, 2]; }
  const leg = (f: number[], hx: number, c: string) => p.part((q) => {
    const fx = cx + f[0], fy = 46 - f[1]; q.line(cx + hx, 35 + by, (cx + hx + fx) / 2 + 1, (35 + fy) / 2, c, 5).line((cx + hx + fx) / 2 + 1, (35 + fy) / 2, fx, fy - 2, c, 4);
    q.rect(Math.round(fx) - 2, Math.round(fy) - 1, 7, 3, o.shoes ?? '#3a2a30');
  });
  // arms: [angle in degrees from straight down, positive is forward]
  let af = run >= 0 ? -Math.cos(ph) * 50 : 12, ab = run >= 0 ? Math.cos(ph) * 50 : -8;
  if (pose === 'jump') { af = 105; ab = -60; } if (pose === 'fall') { af = 140; ab = -130; } if (pose === 'throw0') { af = -140; ab = 60; } if (pose === 'throw1') { af = 88; ab = -50; }
  if (pose === 'hurt') { af = 130; ab = -120; } if (pose === 'cheer') { af = 128; ab = -135; } if (pose === 'hug') { af = 85; ab = 70; } if (pose === 'work') { af = 70; ab = 58; }
  const arm = (ang: number, sx: number) => p.part((q) => {
    const r = (ang * Math.PI) / 180, len = Math.abs(ang) > 115 ? 14 : 10, ex = sx + Math.sin(r) * len, ey = 26 + by + Math.cos(r) * len; q.line(sx, 26 + by, ex, ey, o.coat ?? o.top, 5); q.ell(ex + Math.sin(r) * 2, ey + Math.cos(r) * 2, 2, 2, o.mask ? '#a8e0e8' : sk);
  });
  if (pose === 'cheer') arm(-150, cx - 6 - w); else if (pose !== 'tied') arm(ab, cx + 4 + w);
  if (!o.skirt) { leg(b, 2, o.legs); leg(a, -2, o.legs); } else { leg([b[0] * 0.6, b[1]], 2, sk); leg([a[0] * 0.6, a[1]], -2, sk); }
  // body
  p.part((q) => {
    const L = cx - 7 - w, R = cx + 7 + w;
    q.poly([L + 2, 22 + by, R - 1, 22 + by, R + 1, 37 + by, L, 37 + by], o.coat ?? o.top); q.rect(L + 1, 23 + by, R - L - 1, 14, o.coat ?? o.top);
    if (o.stripes) for (let y = 24; y < 37; y += 4) q.rect(L + 1, y + by, R - L - 1, 2, o.stripes);
    if (o.skirt) q.poly([L, 34 + by, R, 34 + by, R + 3, 43 + by, L - 3, 43 + by], o.legs);
    if (o.coat) { // open white coat over shirt and tie
      const s = run >= 0 ? Math.round(Math.sin(ph) * 2) : 0; q.poly([L, 34 + by, R + 1, 34 + by, R + 2 + s, 42 + by, L - 2 + s, 42 + by], o.coat);
      q.poly([cx + 1, 22 + by, cx + 8, 22 + by, cx + 6, 31 + by, cx + 4, 31 + by], o.shirt ?? '#fff'); if (o.tie) { q.rect(cx + 4, 23 + by, 2, 8, o.tie); }
      q.line(cx + 5, 32 + by, cx + 5 + s, 41 + by, '#b9c4d8'); q.rect(cx - 3, 33 + by, 4, 1, '#b9c4d8'); q.rect(cx - 5, 27 + by, 4, 1, '#d8485a');
    } else if (o.shirt) q.poly([cx + 1, 22 + by, cx + 7, 22 + by, cx + 4, 27 + by], o.shirt);
    if (o.apron) q.rect(cx, 27 + by, 7, 12, o.apron);
  });
  if (pose === 'tied') p.part((q) => { for (const y of [25, 29, 33]) q.rect(cx - 9 - w, y, 19 + w * 2, 2, '#c99a55'); q.rect(cx + 2, 27, 4, 5, '#e0b878'); }, { shade: 0.6 });
  if (pose === 'cheer') arm(150, cx + 8 + w); else if (pose !== 'tied' && Math.abs(af) > 100) arm(af, cx - 2 - w);
  // head
  const hx = cx + 1 + (pose === 'hurt' ? -2 : 0), hy = 13 + by, hc = o.hair ?? '#5a3a28';
  if (o.style === 'long') p.part((q) => q.ell(hx - 4, hy + 5, 7, 11, hc)); if (o.style === 'bun') p.part((q) => q.ell(hx - 6, hy - 8, 4, 4, hc)); if (o.style === 'bob') p.part((q) => q.ell(hx - 3, hy + 2, 8, 9, hc));
  p.part((q) => {
    q.ell(hx, hy, 8, 9, sk); q.ell(hx + 9, hy + 2, 1, 1, sk);
    if (o.beard) { q.poly([hx - 6, hy + 2, hx - 3, hy + 3, hx + 9, hy + 4, hx + 8, hy + 8, hx + 3, hy + 11, hx - 3, hy + 9], o.beard); q.rect(hx + 3, hy + 5, 4, 1, '#c07068'); }
  });
  p.part((q) => {
    if (o.style === 'curly') for (const [x, y, r] of [[-7, 2, 2], [-8, -1, 3], [-8, -5, 3], [-5, -8, 3], [-1, -10, 3], [3, -9, 3], [6, -7, 2]]) q.ell(hx + x, hy + y, r, r, hc);
    else if (o.style === 'beanie' || o.style === 'cap') { q.ell(hx - 1, hy - 5, 9, 5, o.hat ?? '#333'); q.rect(hx - 10, hy - 4, 19, 3, o.hat ?? '#333'); if (o.style === 'cap') q.rect(hx + 5, hy - 3, 8, 2, o.hat ?? '#333'); }
    else if (o.style !== 'bald') { q.ell(hx - 1, hy - 7, 8, 4, hc); q.ell(hx - 7, hy - 1, 3, 6, hc); q.ell(hx + 5, hy - 6, 3, 2, hc); }
  });
  if (o.style === 'curly') { p.noise(hx - 11, hy - 13, 20, 16, '#8d8a92', 0); for (const [x, y] of [[-8, -4], [-4, -8], [0, -10], [4, -9], [-7, 0]]) { p.px(hx + x, hy + y, '#ffffff'); p.px(hx + x + 1, hy + y + 1, '#8a8894'); } }
  // face
  const ex = hx + 2, ey = hy, K = '#1d1230';
  if (o.bandit) p.rect(hx - 5, ey - 1, 14, 4, '#26202e');
  if (pose === 'hurt') { p.line(ex - 1, ey - 1, ex + 1, ey + 1, K).line(ex + 1, ey - 1, ex - 1, ey + 1, K).line(ex + 4, ey - 1, ex + 6, ey + 1, K).line(ex + 6, ey - 1, ex + 4, ey + 1, K); }
  else if (pose === 'cheer' || pose === 'hug') { p.rect(ex - 1, ey, 3, 1, K).rect(ex + 4, ey, 3, 1, K); }
  else { p.rect(ex, ey - 1, 2, 3, o.bandit ? '#fff' : K).rect(ex + 5, ey - 1, 2, 3, o.bandit ? '#fff' : K); if (!o.bandit) p.px(ex, ey - 1, '#fff').px(ex + 5, ey - 1, '#fff'); else p.px(ex + 1, ey, K).px(ex + 6, ey, K); }
  if (o.lashes) p.px(ex - 1, ey - 2, K).px(ex + 7, ey - 2, K).px(hx - 1, hy + 4, '#e88a8a').px(hx, hy + 4, '#e88a8a');
  if (o.glasses) { const G = o.glasses; for (const x of [ex - 2, ex + 4]) { p.rect(x, ey - 3, 5, 1, G).rect(x, ey + 2, 5, 1, G).rect(x - 1, ey - 2, 1, 4, G).rect(x + 5, ey - 2, 1, 4, G); } p.rect(hx - 6, ey - 2, 6, 1, G); }
  if (o.mask) p.part((q) => q.poly([hx - 1, hy + 3, hx + 10, hy + 3, hx + 9, hy + 8, hx + 3, hy + 10, hx, hy + 8], o.mask!), { shade: 0.6 });
  else if (!o.beard) p.rect(hx + 3, hy + 5, pose === 'cheer' || pose === 'hug' ? 4 : 3, pose === 'cheer' ? 2 : 1, '#a8503f');
  if (pose === 'tied') p.rect(hx + 2, hy + 4, 7, 3, '#e8e2d0');
  if (pose !== 'tied' && pose !== 'cheer' && Math.abs(af) <= 100) arm(af, cx - 4 - w);
  return p.canvas();
}
const POSES: Pose[] = ['idle', 'idle2', 'run0', 'run1', 'run2', 'run3', 'run4', 'run5', 'jump', 'fall', 'throw0', 'throw1', 'hurt', 'cheer', 'tied', 'hug', 'work'];
export type People = Record<Pose, Img>;
export const people = (o: Look) => { const r = {} as People; for (const q of POSES) { let c: Img | undefined; Object.defineProperty(r, q, { enumerable: true, get: () => (c ??= person(o, q)) }); } return r; };
