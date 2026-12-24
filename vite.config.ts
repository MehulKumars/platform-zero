import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';
/** Writes the service worker after the build, so it knows this build's exact files. */
const offline = (): Plugin => ({ name: 'offline', apply: 'build', closeBundle() {
  const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
  const files = walk('dist').map((f) => relative('dist', f).replaceAll('\\', '/')).filter((f) => f !== 'sw.js'), h = createHash('sha256'); for (const f of files.filter((x) => !x.startsWith('tc/'))) h.update(f).update(readFileSync(`dist/${f}`));
  const t = createHash('sha256'); for (const f of files.filter((x) => x.startsWith('tc/'))) t.update(f + statSync(`dist/${f}`).size);
  const shell = files.filter((f) => /^(index\.html|icon|manifest|theme|content\/(index|search|cards)|kits\/shell)/.test(f) || (/^assets\/(index|display|onest|jetbrains).*\.(js|css|woff2)$/.test(f) && !/cyrillic|vietnamese/.test(f)));
  writeFileSync('dist/sw.js', readFileSync('src/sw.js', 'utf8').replace('__APP__', h.digest('hex').slice(0, 12)).replace('__TC__', t.digest('hex').slice(0, 12)).replace('__SHELL__', JSON.stringify(shell)));
} });
export default defineConfig({
  // The preview frame has no origin of its own, so its scripts need open cross-origin access. GitHub Pages allows it too.
  server: { cors: true },
  preview: { cors: true }, base: './', plugins: [react(), offline()], worker: { format: 'es' }, build: { target: 'es2023', chunkSizeWarningLimit: 6000 }, optimizeDeps: { exclude: ['pyodide'] }, test: { include: ['tests/*.test.ts'], testTimeout: 60000 } } as never);
