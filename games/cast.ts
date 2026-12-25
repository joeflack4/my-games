// The family and friends, shared by all games.
import { people, type Look } from '../engine/people';
import { dogs } from '../engine/dogs';
import type { Speaker } from '../engine/story';
import { flackAnim, flackStill } from './portrait';
import bentley from './assets/face-bentley.png'; import pixie from './assets/face-pixie.png';
export const LOOKS = {
  flack: { hair: '#c9c6cc', style: 'curly', beard: '#d6d2d2', glasses: '#17121c', top: '#5a3b3a', shirt: '#ffffff', tie: '#8a5a9a', coat: '#f2f5fb', legs: '#3b3550', shoes: '#2a1f26' },
  flackPj: { hair: '#c9c6cc', style: 'curly', beard: '#d6d2d2', glasses: '#17121c', top: '#5a86c8', stripes: '#9cc0f0', legs: '#5a86c8', shoes: '#8a5a3a' },
  flackOr: { hair: '#c9c6cc', style: 'curly', glasses: '#17121c', top: '#2f8f86', legs: '#2f8f86', mask: '#a8e0e8' },
  nurseA: { hair: '#3a2430', style: 'bun', skin: '#b87a52', top: '#4a9ad0', shirt: '#fff', legs: '#4a9ad0', shoes: '#fff', lashes: true },
  nurseB: { hair: '#c8803a', style: 'short', top: '#58b07a', shirt: '#fff', legs: '#58b07a', shoes: '#fff' },
  tech: { hair: '#20202c', style: 'bob', skin: '#e8b080', top: '#d86a8a', shirt: '#fff', legs: '#d86a8a', shoes: '#fff', lashes: true, glasses: '#6a3a8a' },
  grandma: { hair: '#ece8ee', style: 'bun', glasses: '#8a5a9a', top: '#9a6ac0', shirt: '#fff', legs: '#5a4a88', skirt: true, shoes: '#7a4a5a', lashes: true },
  mom: { hair: '#8a5230', style: 'long', top: '#2f9a8a', shirt: '#fff', legs: '#3a4a88', shoes: '#fff', lashes: true },
  aunt: { hair: '#d8a850', style: 'bob', top: '#e0607c', shirt: '#fff', legs: '#40384e', shoes: '#c04a5a', lashes: true },
  crookA: { style: 'beanie', hat: '#3a3a4c', bandit: true, top: '#f0f0f0', stripes: '#2a2432', legs: '#4a4a5a', shoes: '#1d1830' },
  crookB: { style: 'beanie', hat: '#7a3030', bandit: true, top: '#8a8a40', stripes: '#4a4a20', legs: '#3a3040', shoes: '#1d1830', wide: 3 },
} satisfies Record<string, Look>;
export const cast = Object.fromEntries(Object.entries(LOOKS).map(([k, v]) => [k, people(v as Look)])) as Record<keyof typeof LOOKS, ReturnType<typeof people>>;
export const bentleyDog = dogs({ breed: 'shihtzu', coat: '#f6efe2', dark: '#dccdb4', ear: '#9a9390', scarf: '#1f6a5c' });
export const pixieDog = dogs({ breed: 'pug', coat: '#e6c896', dark: '#c49c68', ear: '#2e2630' });
export const pixieRocket = dogs({ breed: 'pug', coat: '#e6c896', dark: '#c49c68', ear: '#2e2630', rocket: true, goggles: true });
const load = async (u: string) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 48; c.getContext('2d')!.drawImage(i, 0, 0); return c; };
const face = document.createElement.bind(document);
const blank = () => { const c = face('canvas'); c.width = c.height = 48; return c; };
export const faces = { flack: flackStill, bentley: blank(), pixie: blank() };
export async function loadFaces() { for (const [k, u] of Object.entries({ bentley, pixie })) faces[k as keyof typeof faces].getContext('2d')!.drawImage(await load(u), 0, 0); }
/** Close-up of a sprite's head, for people without a photo. */
export function closeup(img: HTMLCanvasElement, x = 10, y = 0, s = 24, bg = '#6a8ab8') { const c = blank(), g = c.getContext('2d')!; g.imageSmoothingEnabled = false; g.fillStyle = bg; g.fillRect(0, 0, 48, 48); g.drawImage(img, x, y, s, s, 0, 0, 48, 48); return c; }
export const FLACK: Speaker = { name: 'DR. FLACK', face: flackStill, anim: flackAnim };
export const who = (name: string, f?: HTMLCanvasElement, voice?: string): Speaker => ({ name, face: f, voice });
