// Plays a whole game with a bot and reports time, damage and errors: node scripts/playtest.mjs dr-flack [baseUrl] [seconds between shots]
import { open } from './play.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const [, , game = 'dr-flack', base = 'http://localhost:5199', every = '6'] = process.argv; const { b, p, errors } = await open(`${base}/${game}/`); mkdirSync(`out/${game}`, { recursive: true });
let i = 0, won = false, last = -9, stuck = 0; for (; i < 420 / +every && !won; i++) {
  const s = await p.evaluate((n) => { window.__bot(n); const s = window.__game.scene; return { won: !!window.__won, x: s.p ? Math.round(s.p.x) : -1, hp: s.p?.hp, tries: s.tries, boss: s.boss?.hp, png: document.querySelector('canvas').toDataURL() }; }, +every * 60);
  writeFileSync(`out/${game}/${String(i).padStart(3, '0')}.png`, Buffer.from(s.png.split(',')[1], 'base64')); won = s.won; delete s.png; console.log(i * +every + 's', JSON.stringify(s)); stuck = s.x === last && s.x > 0 && s.boss === undefined ? stuck + 1 : 0; last = s.x; if (errors.length || stuck > 3) break;
}
console.log(won ? 'WON' : 'NOT WON', 'in about', i * +every, 's of game time'); if (errors.length) console.log('ERRORS', errors); await b.close(); process.exit(won && !errors.length ? 0 : 1);
