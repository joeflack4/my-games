// Serves the built games. No dependencies, no data, nothing stored.
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize, sep } from 'node:path';
const ROOT = join(import.meta.dirname, '..', 'dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.gif': 'image/gif', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const HEADERS = { 'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'", 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Strict-Transport-Security': 'max-age=31536000', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()' };
export const server = createServer(async (req, res) => {
  const send = (code, body, type, extra = {}) => { res.writeHead(code, { ...HEADERS, 'Content-Type': type, 'Content-Length': Buffer.byteLength(body), ...extra }); res.end(req.method === 'HEAD' ? undefined : body); };
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, 'Not allowed', TYPES['.txt'], { Allow: 'GET, HEAD' });
  let path; try { path = decodeURIComponent((req.url ?? '/').split('?')[0]); } catch { return send(400, 'Bad request', TYPES['.txt']); }
  if (path === '/api/health') return send(200, '{"ok":true}', 'application/json');
  if (path === '/dr-flack' || path === '/bentley') return send(301, '', TYPES['.txt'], { Location: path + '/' });
  const file = normalize(join(ROOT, path.endsWith('/') ? path + 'index.html' : path));
  if (!file.startsWith(ROOT + sep) || path.includes('\0')) return send(404, 'Not found', TYPES['.txt']);
  try { send(200, await readFile(file), TYPES[extname(file)] ?? 'application/octet-stream', { 'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' }); } catch { send(404, 'Not found', TYPES['.txt']); }
});
if (process.argv[1] === import.meta.filename) { server.listen(Number(process.env.PORT) || 8080, process.env.HOST || '0.0.0.0', () => console.log('ready')); process.on('SIGTERM', () => server.close(() => process.exit(0))); }
