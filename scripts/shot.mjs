// Screenshot any page headlessly: node scripts/shot.mjs URL out.png [w] [h]
import { chromium } from 'playwright-core';
const [, , url, out, w = 1600, h = 1200] = process.argv;
const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
await p.goto(url); await p.waitForTimeout(1800); await p.screenshot({ path: out }); await b.close();
