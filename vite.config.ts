import { defineConfig } from 'vite';
import { resolve } from 'node:path';
const p = (s: string) => resolve(import.meta.dirname, s);
export default defineConfig({
  build: { target: 'es2022', assetsInlineLimit: 0, rollupOptions: { input: { home: p('index.html'), flack: p('dr-flack/index.html'), bentley: p('bentley/index.html') } } },
});
