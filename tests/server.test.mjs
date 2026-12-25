import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'; import { server } from '../server/server.mjs';
let base; before(async () => { await new Promise((r) => server.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${server.address().port}`; }); after(() => server.close());
const get = (p, o) => fetch(base + p, { redirect: 'manual', ...o });
test('health', async () => assert.deepEqual(await (await get('/api/health')).json(), { ok: true }));
test('home and both games are served with security headers', async () => { for (const [p, t] of [['/', 'Flack Family Arcade'], ['/dr-flack/', 'Scalpel Ninja'], ['/bentley/', 'Bentley Comes Home']]) { const r = await get(p); assert.equal(r.status, 200); assert.match(await r.text(), new RegExp(t)); assert.match(r.headers.get('content-security-policy'), /default-src 'none'/); } });
test('a missing slash redirects', async () => { const r = await get('/bentley'); assert.equal(r.status, 301); assert.equal(r.headers.get('location'), '/bentley/'); });
test('nothing outside the build is served', async () => { for (const p of ['/..%2fpackage.json', '/%2e%2e/%2e%2e/package.json', '/nope', '/%00']) assert.equal((await get(p)).status, 404); assert.equal((await get('/', { method: 'POST' })).status, 405); });
test('robots stay away', async () => assert.match(await (await get('/robots.txt')).text(), /^Disallow: \/$/m));
