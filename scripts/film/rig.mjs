/** Films the real site. Every window faces you, and only what's inside it moves. Time only moves when a frame is taken, so nothing is ever dropped. */
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url)), OUT = join(ROOT, '.film');
export const DIST = process.env.PZ_DIST ?? join(ROOT, 'dist');
const sharp = createRequire(process.env.SHARP_FROM ?? import.meta.url)('sharp'); // npm install --no-save sharp
mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
export const FPS = +(process.env.FPS ?? 60), DT = 1000 / FPS;
export const mix = (a, b, k) => a + (b - a) * k, soft = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), io = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), out = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - (1 - t) ** 4);
const lerp = (a, b, k) => (typeof a === 'number' && typeof b === 'number' ? mix(a, b, k) : Array.isArray(b) ? b.map((x, i) => lerp(a[i], x, k)) : b && typeof b === 'object' ? Object.fromEntries(Object.entries(b).map(([q, x]) => [q, a?.[q] === undefined ? x : lerp(a[q], x, k)])) : b);
const TICK = `(dt) => { if (document.body) document.body.offsetWidth; for (const a of document.getAnimations()) { if (a.__t === undefined) { a.__t = 0; try { a.pause(); } catch {} } else a.__t += dt; const e = a.effect && a.effect.getComputedTiming().endTime; try { if (e !== Infinity && a.__t >= e) a.finish(); else a.currentTime = a.__t; } catch {} } }`;
const LEARNER = { v: 1, started: '2026-12-01', steps: {}, lessons: {}, problems: {}, cards: {}, days: {}, code: {}, notes: {}, drafts: {}, marks: {}, projects: {}, missions: {}, interviews: [], settings: { goal: 4, theme: 'light', name: '', lang: 'py', font: 15, welcomed: true } };

/** One scene. It comes up over the last picture of the scene before it, like the next sheet of paper. */
export async function rig(name, len, ground, before = '') {
  const srv = createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname); let f = u.startsWith('/platform-zero/') ? join(DIST, u.slice(15)) : u === '/display.woff2' ? join(ROOT, 'src/fonts/display.woff2') : u === '/text.woff2' ? join(ROOT, 'node_modules/@fontsource-variable/onest/files/onest-latin-wght-normal.woff2') : u.startsWith('/last/') ? join(OUT, u.slice(6)) : join(ROOT, 'scripts/film', u); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html'); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[extname(f)] ?? 'application/octet-stream', 'access-control-allow-origin': '*' }); r.end(readFileSync(f)); }).listen(0);
  const base = `http://localhost:${srv.address().port}`, b = await chromium.launch({ executablePath: process.env.CHROME, channel: process.env.CHROME ? undefined : 'chrome', args: ['--no-sandbox', '--force-color-profile=srgb', '--hide-scrollbars', '--font-render-hinting=none'] });
  const c = await b.newContext({ viewport: { width: 1920, height: 1080 }, serviceWorkers: 'block' });
  /* Every window is a learner of its own: its saved work comes from its name. */
  await c.addInitScript(() => { if (!window.name.startsWith('pz:')) return; const K = 'platform-zero.v1', g = Storage.prototype.getItem, s = Storage.prototype.setItem; let mine = window.name.slice(3) || null; Storage.prototype.getItem = function (k) { return k === K ? mine : g.call(this, k); }; Storage.prototype.setItem = function (k, v) { if (k === K) mine = v; else s.call(this, k, v); };
    /* The windows are taller than what you see of them. Everything in them counts as seen. */
    window.IntersectionObserver = class { constructor(f) { this.f = f; } observe(e) { queueMicrotask(() => this.f([{ target: e, isIntersecting: true, intersectionRatio: 1 }], this)); } unobserve() {} disconnect() {} takeRecords() { return []; } };
  });
  const p = await c.newPage(); p.on('pageerror', (e) => console.log(name, 'page error', e.message.slice(0, 160)));
  await p.clock.install({ time: new Date('2026-12-27T10:00:00') }); await p.goto(`${base}/stage.html`); await p.evaluate(() => Promise.all([document.fonts.load('700 100px ZD'), document.fonts.load('500 32px Onest')]));
  const S = { t: 0, up: before ? 0 : 1, g: ground, wins: {}, plain: {}, words: {}, m: { x: 1500, y: 1200, k: 1, o: 0 }, rip: 0 };
  const ups = [], events = [], frames = []; let n = 0, prev = null, blurred = 0, last = null;
  if (before && existsSync(join(OUT, `${before}-last.jpg`))) await p.evaluate(async (u) => { const i = new Image(); i.src = u; await i.decode(); document.querySelector('#under').style.backgroundImage = `url(${u})`; }, `${base}/last/${before}-last.jpg`);
  const tmp = join(OUT, `${name}.part.mp4`), dry = process.env.DRY?.split(',').map(Number);
  const ff = dry ? null : spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '14', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-video_track_timescale', '15360', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  const draw = (s) => p.evaluate((x) => window.set(x), s), snap = (q) => p.screenshot({ type: 'jpeg', quality: q });
  /** How many pixels the fastest thing moved since the last frame. */
  const speed = (a, z) => { let v = Math.abs(z.up - a.up) * 1080; for (const [id, o] of Object.entries(z.wins)) { const q = a.wins[id]; if (q && o.o) v = Math.max(v, Math.hypot(o.cx * o.s - q.cx * q.s, o.cy * o.s - q.cy * q.s), Math.hypot(o.x - q.x, o.y - q.y)); } for (const [id, o] of Object.entries(z.plain)) { const q = a.plain[id]; if (q && o.o) v = Math.max(v, Math.hypot(o.x - q.x, o.y - q.y)); } return v; };
  const api = {
    p, S, events, get t() { return n / FPS; },
    note(what, at = n / FPS, v) { events.push(v === undefined ? [at, what] : [at, what, v]); },
    /** A window with a page of the site in it. W and H are the size the page thinks it has. */
    async win(id, { path, W = 1200, H = 3200, state = {}, fresh = false, r = 22, prepare }, at) {
      const saved = fresh ? '' : JSON.stringify({ ...LEARNER, ...state, settings: { ...LEARNER.settings, ...state.settings } });
      await p.evaluate(([id, u, W, H, saved, r]) => { const d = document.createElement('div'); d.className = 'win'; d.id = id; d.style.borderRadius = r + 'px'; const f = document.createElement('iframe'); f.name = 'pz:' + saved; f.style.width = W + 'px'; f.style.height = H + 'px'; f.src = u; d.append(f); document.querySelector('#sheet').append(d); }, [id, `/platform-zero/#${path}`, W, H, saved, r]);
      const site = await (await p.waitForSelector(`#${id} iframe`, { state: 'attached' })).contentFrame(); await site.waitForSelector('main h1', { state: 'attached' }); await site.evaluate(() => document.fonts.ready); await site.addStyleTag({ content: '::selection{background:#4d7cff66} *{scrollbar-width:none!important}' });
      if (fresh) await site.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
      frames.push(site); S.wins[id] = { x: 160, y: 208, w: 1600, h: 800, cx: W / 2, cy: 400, s: 1600 / W, o: 1, ...at }; await api.hidden(async () => true); if (prepare) await prepare(site); let settle = 0; await api.hidden(async () => settle++ > 34); return site;
    },
    /** Where to look so that this fills the window: a place, and how much room to leave around it. */
    async view(l, { pad = 40, id, fy = 0.5, s: fixed }) { const k = await l.evaluate((e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; }), w = S.wins[id], s = fixed ?? Math.min(w.w / (k[2] + pad * 2), w.h / (k[3] + pad * 2)); return { cx: k[0] + k[2] / 2, cy: k[1] + k[3] * fy, s }; },
    async plain(id, html, css, at = {}) { await p.evaluate(([id, html, css]) => { const d = document.createElement('div'); d.className = 'plain'; d.id = id; d.innerHTML = html; d.style.cssText = css; document.querySelector('#sheet').append(d); }, [id, html, css]); S.plain[id] = { x: 0, y: 0, s: 1, o: 1, ...at }; },
    async words(id, text, look, at = {}) { const [w, h] = await p.evaluate(([i, t, l]) => window.words(i, t, l), [id, text, look]); S.words[id] = { x: 160, y: 78, in: 1e6, out: 2e6, ...at }; return { w, h }; },
    say(id, from, to = 1e6) { S.words[id].in = from; S.words[id].out = to; },
    /** Follows a thing inside a window. */
    async spot(id, l, fx = 0.5, fy = 0.5) { const r = await l.evaluate((e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; }), o = S.wins[id]; return { x: o.x + o.w / 2 + (r[0] + r[2] * fx - o.cx) * o.s, y: o.y + o.h / 2 + (r[1] + r[3] * fy - o.cy) * o.s }; },
    /** Runs real work (loading, compiling, checking) without filming it. */
    async hidden(f, ms = 90000) { const end = Date.now() + ms; while (!(await f())) { if (Date.now() > end) throw new Error(`${name}: nothing happened`); await p.clock.runFor(40); for (const x of frames) await x.evaluate(`(${TICK})(40)`).catch(() => {}); await new Promise((r) => setTimeout(r, 15)); } },
    async frame() {
      S.t = n / FPS; for (const u of [...ups]) u(); const now = structuredClone(S), t = n / FPS;
      if (S.m.o > 0) await p.mouse.move(S.m.x, S.m.y); await p.clock.runFor(DT); await p.evaluate(`(${TICK})(${DT})`); for (const f of frames) await f.evaluate(`(${TICK})(${DT})`).catch(() => {});
      if (!dry || dry.some((x) => Math.abs(x - t) < DT / 2000 + 1e-6)) {
        const v = prev ? speed(prev, now) * (FPS / 60) : 0, k = v > 10 ? Math.min(10, Math.max(3, Math.ceil(v / 7))) : 1; let img;
        if (k === 1) { await draw(now); img = await snap(94); }
        else { blurred++; const sum = new Float32Array(1920 * 1080 * 3); for (let i = 0; i < k; i++) { await draw(lerp(prev, now, 0.5 + (0.5 * (i + 1)) / k)); const raw = await sharp(await snap(90)).raw().toBuffer(); for (let j = 0; j < raw.length; j++) sum[j] += raw[j]; } const o = Buffer.allocUnsafe(sum.length); for (let j = 0; j < o.length; j++) o[j] = sum[j] / k + 0.5; img = await sharp(o, { raw: { width: 1920, height: 1080, channels: 3 } }).jpeg({ quality: 94, chromaSubsampling: '4:4:4' }).toBuffer(); await draw(now); }
        last = img; if (dry) writeFileSync(join(OUT, `dry-${name}-${t.toFixed(2)}.jpg`), img); else if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r));
      } else await draw(now);
      prev = now; n++;
    },
    async wait(s) { const to = n + Math.round(s * FPS); while (n < to) await api.frame(); },
    async until(t) { while (n < Math.round(t * FPS)) await api.frame(); },
    /** Runs f(k) while the script goes on. k goes from 0 to 1. */
    go(s, f, delay = 0) { const a = n + Math.round(delay * FPS), N = Math.max(1, Math.round(s * FPS)); const u = () => { if (n < a) return; const k = Math.min(1, (n - a + 1) / N); f(k); if (k === 1) ups.splice(ups.indexOf(u), 1); }; ups.push(u); },
    move(o, to, s, ease = io, delay = 0) { let a; api.go(s, (k) => { a ??= { ...o }; const e = ease(k); for (const q of Object.keys(to)) o[q] = mix(a[q] ?? 0, to[q], e); }, delay); },
    async to(target, s = 0.6) { const a = { x: S.m.x, y: S.m.y }, N = Math.round(s * FPS); for (let i = 1; i <= N; i++) { const q = await target(), k = soft(i / N) * 0.5 + io(i / N) * 0.5; S.m.x = mix(a.x, q.x, k); S.m.y = mix(a.y, q.y, k); await api.frame(); } },
    async click() { await p.mouse.down(); api.note('down'); api.go(0.08, (k) => { S.m.k = 1 - 0.14 * k; }); api.go(0.45, (k) => { S.rip = out(k); }); await api.wait(0.08); await p.mouse.up(); api.go(0.16, (k) => { S.m.k = 0.86 + 0.14 * soft(k); }); },
    /** Rolls a number with the mouse wheel: so many notches in so many seconds, slow at both ends. */
    async roll(l, notches, s) { let done = 0; const read = () => l.getAttribute('aria-valuenow'); let v = await read(); const N = Math.round(s * FPS), all = Math.abs(notches); for (let i = 1; i <= N; i++) { const e = soft(i / N) * all; while (done + 0.5 < e || (i === N && done < all)) { await p.mouse.wheel(0, notches > 0 ? -100 : 100); done++; } await api.frame(); const w = await read(); if (w !== v) { api.note('tick', n / FPS, +w); v = w; } } },
    async type(text, cps = 20) { for (const ch of text) { await p.keyboard.type(ch); api.note('key'); await api.wait((1 / cps) * (ch === ' ' ? 1.3 : 0.75 + ((ch.charCodeAt(0) * 7) % 5) / 10)); } },
    /** The next sheet comes up. */
    async start(sound = true) { if (before) { if (sound) api.note('whoosh', 0); api.go(0.55, (k) => { S.up = io(k); }); } },
    async done() { const want = Math.round(len * FPS); if (n > want + 1) console.log(`${name}: ${((n - want) / FPS).toFixed(2)} s too long`); while (n < want) await api.frame(); if (ff) { ff.stdin.end(); await new Promise((r, j) => ff.on('exit', (k) => (k ? j(new Error('ffmpeg')) : r()))); renameSync(tmp, join(OUT, `${name}.mp4`)); } if (last && (!dry || dry.some((x) => x >= len - 0.1))) writeFileSync(join(OUT, `${name}-last.jpg`), last); writeFileSync(join(OUT, `${name}.json`), JSON.stringify({ len, events })); await b.close(); srv.close(); console.log(name, 'done', (n / FPS).toFixed(2), 's,', blurred, 'blurred frames'); },
  };
  return api;
}
