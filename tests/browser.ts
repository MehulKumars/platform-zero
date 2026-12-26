/** Shared by the tests: serves dist/ under the same path as GitHub Pages and opens Chrome. */
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';
const MIME: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
export const BASE = '/platform-zero/';
export function serve(port = 0, dist = process.env.PZ_DIST ?? 'dist') { const server = createServer((q, r) => { const u = decodeURIComponent(new URL(q.url!, 'http://x').pathname); let f = join(dist, u.startsWith(BASE) ? u.slice(BASE.length) : 'nope'); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html'); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[extname(f)] ?? 'application/octet-stream', 'content-length': statSync(f).size, 'cache-control': 'max-age=600', 'access-control-allow-origin': '*' }); r.end(readFileSync(f)); }).listen(port); return { url: `http://localhost:${(server.address() as { port: number }).port}${BASE}`, close: () => server.close() }; }
export const chrome = (...more: string[]) => chromium.launch({ executablePath: process.env.CHROME ?? (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined), args: ['--no-sandbox', ...more] });
