// Developer page: every character in every pose.
import { cast, bentleyDog, pixieDog, pixieRocket, faces, loadFaces } from './cast';
import { flackFace } from './portrait';
const s = document.querySelector('#s')!;
const row = (name: string, o: Record<string, HTMLCanvasElement>, k = 2) => { const d = document.createElement('div'); d.append(name); for (const c of Object.values(o)) { const e = document.createElement('canvas'); e.width = c.width * k; e.height = c.height * k; const g = e.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, e.width, e.height); d.append(e); } s.append(d); };
await loadFaces(); const only = new URLSearchParams(location.search).get('k');
if (!only || only === 'cast') { row('faces', faces, 3); row('flack portrait', { a: flackFace(false, 0), b: flackFace(false, 1), c: flackFace(false, 2), d: flackFace(true, 0) }, 5); row('bentley', bentleyDog); row('pixie', pixieDog); row('rocket', pixieRocket); for (const [k, v] of Object.entries(cast)) row(k, v); }
const mods = import.meta.glob<{ sheet?: Record<string, HTMLCanvasElement> }>('./*/art.ts');
for (const [k, m] of Object.entries(mods)) if (!only || k.includes(only)) { const x = (await m()).sheet; if (x) row(k, x, 2); }
document.title = 'ready';
