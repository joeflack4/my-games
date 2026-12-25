// Records README media by stepping a game with the bot: node scripts/gif.mjs dr-flack [baseUrl]. Needs ffmpeg.
import { open } from './play.mjs'; import { execFileSync } from 'node:child_process'; import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
// Each clip: seconds of game time to start at, and how long it lasts.
const CLIPS = { 'dr-flack': [[1, 1.2], [9.8, 2.4], [27, 4.5], [57.5, 5], [92.5, 2]], bentley: [[1, 1.2], [33, 2.5], [51, 3.5], [79.2, 4.6], [115, 2.4]] };
const [, , game, base = 'http://localhost:5199'] = process.argv, { b, p } = await open(`${base}/${game}/`), dir = `out/gif-${game}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); let f = 0, n = 0;
for (const [at, len] of CLIPS[game]) { await p.evaluate((k) => window.__bot(k), Math.max(1, Math.round(at * 60) - f)); f = Math.round(at * 60); for (let i = 0; i < len * 15; i++) { const u = await p.evaluate(() => { window.__bot(4); return document.querySelector('canvas').toDataURL(); }); f += 4; writeFileSync(`${dir}/${String(n++).padStart(4, '0')}.png`, Buffer.from(u.split(',')[1], 'base64')); } }
await b.close(); mkdirSync('docs/media', { recursive: true });
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '15', '-i', `${dir}/%04d.png`, '-vf', 'split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', `docs/media/${game}.gif`]); console.log('ok', n, 'frames');
