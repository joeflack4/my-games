// Shared by the playtest and the GIF recorder: opens a game headlessly and plays it with a simple bot, frame by frame.
import { chromium } from 'playwright-core';
export async function open(url, viewport = { width: 1152, height: 720 }) {
  const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', args: ['--mute-audio'] }), p = await b.newPage({ viewport }), errors = [];
  p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text()));
  await p.goto(url); await p.waitForFunction(() => window.__game && window.__scenes); await p.evaluate(() => { window.__game.manual(true); window.__bot = bot; function bot(n) {
    const G = window.__game, b = G.input.bot; for (let i = 0; i < n; i++) {
      const s = G.scene, f = (window.__f = (window.__f ?? 0) + 1); b.clear();
      if (s?.p) {
        const p = s.p, d = 1, foe = s.ents.filter((e) => e.harm !== false && Math.abs(e.cx - p.cx) < 170).sort((a, c) => Math.abs(a.cx - p.cx) - Math.abs(c.cx - p.cx))[0];
        if (s.story.active) { if (f % 90 === 0) b.add('attack'); }
        else {
          const near = foe && Math.abs(foe.cx - p.cx) < 70, block = s.solids.some((q) => !q.one && q.x > p.x && q.x < p.x + p.w + 26 && q.y < p.y + p.h - 3 && q.y + q.h > p.y);
          const pit = p.ground && !s.solids.some((q) => q.y >= p.y + p.h - 4 && q.x < p.x + p.w + 14 && q.x + q.w > p.x + p.w + 14), shot = s.shots.some((q) => q.foe && Math.abs(q.x - p.cx) < 40);
          if (foe && s.lock) { const g = foe.cx - p.cx; if (Math.abs(g) < 80) b.add(g > 0 ? 'left' : 'right'); else if (Math.abs(g) > 120 || f % 60 < 4) b.add(g > 0 ? 'right' : 'left'); if (Math.sign(g) !== p.dir && f % 8 < 2) { b.clear(); b.add(g > 0 ? 'right' : 'left'); } if (f % 6 < 4) b.add('attack'); if (shot || Math.abs(g) < 60) b.add('jump'); }
          else { if (!near || foe.cy > p.y + p.h) b.add('right'); else if (foe.cx < p.cx - 4) b.add(f % 40 < 6 ? 'left' : 'right'); else if (p.dir < 0) b.add('right'); if (foe && f % 6 < 4) b.add('attack'); if (block || pit || shot || (near && foe.cy < p.y + 4 && f % 60 < 30) || (near && Math.abs(foe.cx - p.cx) < 34)) b.add('jump'); }
          if (!p.ground && p.vy < 0) b.add('jump'); if (p.ground && p.t % 2) b.delete('jump'); if (s.energy >= 100 && foe && f % 4 === 0) b.add('special'); if (s.mash && f % 14 === 0) b.add('attack');
        }
      } else if (f % 100 === 0) b.add('attack');
      G.step(1);
    } G.render(); } });
  return { b, p, errors };
}
