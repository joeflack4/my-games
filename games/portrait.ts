// Dr. Flack's portrait for dialogue windows: drawn in code, with blinking and talking frames.
import { sprite, type Img } from '../engine/paint';
const K = '#1d1230';
/** mouth: 0 closed, 1 half open, 2 open. */
export const flackFace = (blink: boolean, mouth: 0 | 1 | 2): Img => sprite(48, 48, (p) => {
  p.grad(0, 0, 48, 48, ['#4a5a9a', '#7a8ac4', '#a8b4e0']);
  // white coat, shirt and purple tie
  p.part((q) => q.poly([3, 48, 6, 41, 17, 37, 32, 37, 43, 41, 46, 48], '#f2f5fb')); p.poly([18, 37, 31, 37, 25, 48, 24, 48], '#ffffff'); p.part((q) => q.poly([22, 40, 27, 40, 28, 48, 21, 48], '#8a5a9a')); p.line(17, 38, 22, 47, '#b9c4d8').line(32, 38, 27, 47, '#b9c4d8');
  // back of the hair, ears, head
  const hair = '#c9c6cc'; p.part((q) => { for (const [x, y, r] of [[11, 18, 4], [10, 13, 4], [13, 8, 5], [19, 5, 4], [25, 4, 4], [31, 6, 5], [36, 11, 4], [37, 17, 4]]) q.ell(x, y, r, r, hair); });
  p.part((q) => q.ell(11, 23, 2, 4, '#e8ae86').ell(37, 23, 2, 4, '#e8ae86')); p.part((q) => q.ell(24, 21, 12, 15, '#f0bd94'));
  // short grey beard and moustache
  p.part((q) => { q.poly([12, 25, 15, 28, 19, 28, 24, 27, 29, 28, 33, 28, 36, 25, 35, 32, 30, 38, 24, 40, 18, 38, 13, 32], '#dcd8da'); }, { line: null, shade: 0.7 }); p.noise(14, 29, 21, 10, '#b4b0b8', 26, 3);
  if (mouth === 0) p.rect(20, 32, 9, 1, '#a8503f').px(29, 31, '#a8503f'); else p.rect(20, 31, 9, mouth + 2, '#6a2430').rect(21, 31, 7, 1, '#ffffff'); p.rect(19, 29, 11, 1, '#f0ecee');
  // curls falling on the forehead
  p.part((q) => { for (const [x, y, r] of [[14, 9, 3], [19, 7, 3], [24, 6, 3], [29, 7, 3], [34, 10, 3]]) q.ell(x, y, r, r, hair); }); for (const [x, y] of [[13, 7], [18, 4], [24, 3], [30, 4], [35, 9], [9, 13], [10, 18]]) p.px(x, y, '#fff').px(x + 1, y, '#fff').px(x + 1, y + 3, '#8d8a96').px(x + 2, y + 2, '#8d8a96');
  // eyebrows, eyes, nose, black glasses
  p.rect(15, 16, 6, 1, '#a09ca6').rect(27, 16, 6, 1, '#a09ca6');
  for (const x of [16, 28]) { if (blink) p.rect(x, 22, 5, 1, '#a8704f'); else p.rect(x, 20, 5, 3, '#fff').rect(x + 2, 20, 2, 3, '#5a3a28').px(x + 2, 20, K).px(x + 3, 21, K); }
  p.rect(24, 21, 1, 5, '#dca07a').rect(23, 26, 4, 1, '#c88a66').px(25, 23, '#ffdcba');
  for (const x of [14, 26]) p.rect(x, 18, 9, 1, K).rect(x, 19, 9, 1, K).rect(x, 25, 9, 1, K).rect(x - 1, 19, 1, 6, K).rect(x + 9, 19, 1, 6, K); p.rect(23, 20, 3, 1, K).rect(11, 20, 2, 1, K).rect(36, 20, 2, 1, K);
});
const open = ([0, 1, 2] as const).map((m) => flackFace(false, m)), shut = ([0, 1, 2] as const).map((m) => flackFace(true, m));
export const flackStill = open[0];
/** The frame to show now: lips move while talking, eyes blink every few seconds. */
export const flackAnim = (talking: boolean, t: number): Img => (t % 170 < 8 ? shut : open)[talking ? [0, 1, 2, 1][Math.floor(t / 5) % 4] : 0];
