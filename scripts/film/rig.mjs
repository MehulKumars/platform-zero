/** Films the real site on a 3D stage. Time only moves when a frame is taken, so nothing is ever dropped, and fast moves get real motion blur. */
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url)), OUT = join(ROOT, '.film'), DIST = process.env.PZ_DIST ?? join(ROOT, 'dist');
const sharp = createRequire(process.env.SHARP_FROM ?? import.meta.url)('sharp'); // npm install --no-save sharp
mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
export const FPS = +(process.env.FPS ?? 60), DT = 1000 / FPS, BAR = 2; // 120 beats a minute, so one bar lasts two seconds
export const io = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2), soft = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), out = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - 2 ** (-10 * t)), inn = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t ** 4), mix = (a, b, k) => a + (b - a) * k;
export const spring = (t) => (t <= 0 ? 0 : 1 - Math.exp(-7.5 * t) * Math.cos(9 * t));
const rad = Math.PI / 180, mul = (a, b) => a.map((r) => b[0].map((_, j) => r.reduce((s, x, k) => s + x * b[k][j], 0)));
const tr = (x, y, z) => [[1, 0, 0, x], [0, 1, 0, y], [0, 0, 1, z], [0, 0, 0, 1]], sc = (s) => [[s, 0, 0, 0], [0, s, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
const rx = (d) => { const c = Math.cos(d * rad), s = Math.sin(d * rad); return [[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1]]; }, ry = (d) => { const c = Math.cos(d * rad), s = Math.sin(d * rad); return [[c, 0, s, 0], [0, 1, 0, 0], [-s, 0, c, 0], [0, 0, 0, 1]]; }, rz = (d) => { const c = Math.cos(d * rad), s = Math.sin(d * rad); return [[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]; };
const lerp = (a, b, k) => (typeof a === 'number' && typeof b === 'number' ? mix(a, b, k) : Array.isArray(b) ? b.map((x, i) => (a?.[i] === undefined ? x : lerp(a[i], x, k))) : b && typeof b === 'object' ? Object.fromEntries(Object.entries(b).map(([q, x]) => [q, a?.[q] === undefined ? x : lerp(a[q], x, k)])) : b);
const TICK = `(dt) => { if (document.body) document.body.offsetWidth; for (const a of document.getAnimations()) { if (a.__t === undefined) { a.__t = 0; try { a.pause(); } catch {} } else a.__t += dt; const e = a.effect && a.effect.getComputedTiming().endTime; try { if (e !== Infinity && a.__t >= e) a.finish(); else a.currentTime = a.__t; } catch {} } }`;
const LEARNER = { v: 1, started: '2026-12-01', steps: {}, lessons: {}, problems: {}, cards: {}, days: { '2026-12-21': 34, '2026-12-22': 14, '2026-12-24': 12 }, code: {}, notes: {}, drafts: {}, marks: {}, projects: {}, missions: {}, interviews: [], settings: { goal: 4, route: 'fullstack', theme: 'dark', name: '', lang: 'py', font: 15, welcomed: true } };

/** When each scene starts, so the light behind them moves on without a jump. */
const START = { '01-hook': 0, '02-name': 7, '03-touch': 11, '04-path': 23, '05-code': 31, '06-design': 44, '07-keep': 52, '08-work': 62, '09-end': 68.5 };

export async function rig(name, len) {
  const srv = createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname); let f = u.startsWith('/platform-zero/') ? join(DIST, u.slice(15)) : u === '/display.woff2' ? join(ROOT, 'src/fonts/display.woff2') : join(ROOT, 'scripts/film', u); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html'); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[extname(f)] ?? 'application/octet-stream', 'access-control-allow-origin': '*' }); r.end(readFileSync(f)); }).listen(0);
  const base = `http://localhost:${srv.address().port}`, b = await chromium.launch({ executablePath: process.env.CHROME, channel: process.env.CHROME ? undefined : 'chrome', args: ['--no-sandbox', '--force-color-profile=srgb', '--hide-scrollbars', '--font-render-hinting=none'] });
  const c = await b.newContext({ viewport: { width: 1920, height: 1080 }, serviceWorkers: 'block' });
  /* Every window on the stage is a learner of its own: its saved work comes from its name. */
  await c.addInitScript(() => { if (!window.name.startsWith('pz:')) return; const K = 'platform-zero.v1', g = Storage.prototype.getItem, s = Storage.prototype.setItem; let mine = window.name.slice(3) || null; Storage.prototype.getItem = function (k) { return k === K ? mine : g.call(this, k); }; Storage.prototype.setItem = function (k, v) { if (k === K) mine = v; else s.call(this, k, v); };
    /* On a tilted stage the browser can't tell what's in view. Everything filmed is. */
    window.IntersectionObserver = class { constructor(f) { this.f = f; } observe(e) { queueMicrotask(() => this.f([{ target: e, isIntersecting: true, intersectionRatio: 1 }], this)); } unobserve() {} disconnect() {} takeRecords() { return []; } };
  });
  const p = await c.newPage(); p.on('pageerror', (e) => console.log(name, 'page error', e.message.slice(0, 160)));
  await p.clock.install({ time: new Date('2026-12-24T18:30:00') }); await p.goto(`${base}/stage.html`); await p.evaluate(() => document.fonts.load('760 100px ZD'));
  const S = { t: 0, gt: START[name], g: [[12, 14, 20], [40, 60, 110], [30, 34, 60]], cam: { x: 0, y: 0, z: 0, rx: 0, ry: 0 }, cards: {}, words: {}, wipes: [], m: { x: 1700, y: 1240, k: 1, o: 0 }, rip: 0, roll: { o: 0, p: 0 }, x: {} };
  const cards = {}, ups = [], events = []; let n = 0, prev = null, blurred = 0;
  const tmp = join(OUT, `${name}.part.mp4`), dry = process.env.DRY?.split(',').map(Number);
  const ff = dry ? null : spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '15', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-video_track_timescale', '15360', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  const draw = (s) => p.evaluate((x) => window.set(x), s), snap = (q) => p.screenshot({ type: 'jpeg', quality: q });
  /** How many pixels the fastest thing on the stage moved since the last frame. */
  const speed = (a, z) => { let v = Math.hypot(z.cam.x - a.cam.x, z.cam.y - a.cam.y) + Math.abs(z.cam.z - a.cam.z) * 0.45 + (Math.abs(z.cam.rx - a.cam.rx) + Math.abs(z.cam.ry - a.cam.ry)) * 14; for (const list of ['cards', 'words']) for (const [id, o] of Object.entries(z[list])) { const q = a[list][id]; if (!q || o.o === 0) continue; const w = list === 'cards' ? cards[id].w : 600; v = Math.max(v, Math.hypot(o.x - q.x, o.y - q.y) + Math.abs((o.z || 0) - (q.z || 0)) * 0.45 + Math.abs((o.s ?? 1) - (q.s ?? 1)) * w * 0.5 + (Math.abs((o.ry || 0) - (q.ry || 0)) + Math.abs((o.rx || 0) - (q.rx || 0)) + Math.abs((o.rz || 0) - (q.rz || 0))) * rad * w * 0.5); } return Math.max(v, z.x.speed ?? 0); };
  const api = {
    p, S, base, events, get t() { return n / FPS; }, frames: [],
    note(what, at = n / FPS, v) { events.push(v === undefined ? [at, what] : [at, what, v]); },
    ground(g, s = 0, ease = soft, delay = 0) { if (!s) { S.g = g; return; } const a = S.g; api.go(s, (k) => { S.g = lerp(a, g, ease(k)); }, delay); },
    /** Puts part of the site on the stage. Give the size of the window it thinks it's in, and what to cut out of it. */
    async card(id, { path, W = 1440, H = 1000, state = {}, theme = 'dark', fresh = false, cut, pad = [0, 0, 0, 0], r = 18, before }, at = {}) {
      const saved = fresh ? '' : JSON.stringify({ ...LEARNER, ...state, settings: { ...LEARNER.settings, theme, ...state.settings } });
      await p.evaluate(([id, u, W, H, saved]) => { const d = document.createElement('div'); d.className = 'card'; d.id = id; const f = document.createElement('iframe'); f.name = 'pz:' + saved; f.style.width = W + 'px'; f.style.height = H + 'px'; f.src = u; const q = document.createElement('div'); q.className = 'clip'; q.append(f); d.append(q); document.querySelector('#world').append(d); d.style.opacity = 0; d.style.width = W + 'px'; d.style.height = H + 'px'; }, [id, `/platform-zero/#${path}`, W, H, saved]);
      const site = await (await p.waitForSelector(`#${id} iframe`, { state: 'attached' })).contentFrame(); await site.waitForSelector('main h1', { state: 'attached' }); if (fresh) await site.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme); await site.evaluate(() => document.fonts.ready); await site.addStyleTag({ content: '::selection{background:#4d7cff66} *{scrollbar-width:none!important} body{padding-bottom:2400px}' });
      api.frames.push(site); await api.hidden(async () => true); if (before) await before(site); let settle = 0; await api.hidden(async () => settle++ > 34);
      const box = typeof cut === 'function' ? await cut(site) : typeof cut === 'string' ? await site.evaluate((q) => { const e = document.querySelector(q); let b = e.getBoundingClientRect(); if (b.top < 0 || b.bottom > innerHeight) { scrollTo(0, scrollY + b.top - 72); b = e.getBoundingClientRect(); } return { x: b.x, y: b.y, w: b.width, h: b.height }; }, cut) : (cut ?? { x: 0, y: 0, w: W, h: H });
      const k = { x: box.x - pad[3], y: box.y - pad[0], w: box.w + pad[1] + pad[3], h: box.h + pad[0] + pad[2] }; cards[id] = { ...k, site };
      await p.evaluate(([id, k, r]) => { const d = document.getElementById(id); Object.assign(d.style, { width: k.w + 'px', height: k.h + 'px', left: -k.w / 2 + 'px', top: -k.h / 2 + 'px', borderRadius: r + 'px' }); d.style.setProperty('--r', r + 'px'); Object.assign(d.firstChild.firstChild.style, { left: -k.x + 'px', top: -k.y + 'px' }); }, [id, k, r]);
      S.cards[id] = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, o: 1, ...at }; return { site, w: k.w, h: k.h, k };
    },
    /** A plain element on the stage, such as a picture. */
    async plain(id, html, w, h, at = {}, r = 18, bare = false) { await p.evaluate(([id, html, w, h, r, bare]) => { const d = document.createElement('div'); d.className = 'card pic' + (bare ? ' bare' : ''); d.id = id; d.innerHTML = html; Object.assign(d.style, { width: w + 'px', height: h + 'px', left: -w / 2 + 'px', top: -h / 2 + 'px', borderRadius: r + 'px' }); document.querySelector('#world').append(d); }, [id, html, w, h, r, bare]); cards[id] = { x: 0, y: 0, w, h }; S.cards[id] = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, o: 1, ...at }; },
    async words(id, text, look, at = {}) { const [w, h] = await p.evaluate(([i, t, l]) => window.words(i, t, l), [id, text, look]); S.words[id] = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, o: 1, in: 1e6, out: 2e6, ...at }; return { w, h }; },
    say(id, from, to = 1e6) { S.words[id].in = from; S.words[id].out = to; },
    /** Where a point of a window is on the screen right now. */
    project(id, x, y) { const o = S.cards[id], k = cards[id], q = S.cam; const M = [tr(0, 0, q.z), rx(q.rx), ry(q.ry), tr(-q.x, -q.y, 0), tr(o.x, o.y, o.z), rx(o.rx), ry(o.ry), rz(o.rz), sc(o.s)].reduce(mul); const v = mul(M, [[x - k.x - k.w / 2], [y - k.y - k.h / 2], [0], [1]]).map((r) => r[0]), f = 2000 / (2000 - v[2]); return { x: 960 + v[0] * f, y: 540 + v[1] * f, s: f * o.s }; },
    /** Follows a thing inside a window, wherever the camera goes. */
    async spot(id, l, fx = 0.5, fy = 0.5) { const r = await l.evaluate((e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; }); return api.project(id, r[0] + r[2] * fx, r[1] + r[3] * fy); },
    /** Runs real work (loading, compiling, checking) without filming it. */
    async hidden(f, ms = 90000) { const end = Date.now() + ms; while (!(await f())) { if (Date.now() > end) throw new Error(`${name}: nothing happened`); await p.clock.runFor(40); for (const x of api.frames) await x.evaluate(`(${TICK})(40)`).catch(() => {}); await new Promise((r) => setTimeout(r, 15)); } },
    async frame() {
      S.t = n / FPS; S.gt = START[name] + S.t; for (const u of [...ups]) u(); const now = structuredClone(S), t = n / FPS;
      if (S.m.o > 0) await p.mouse.move(S.m.x, S.m.y); await p.clock.runFor(DT); await p.evaluate(`(${TICK})(${DT})`); for (const f of api.frames) await f.evaluate(`(${TICK})(${DT})`).catch(() => {});
      const want = !dry || dry.some((x) => Math.abs(x - t) < DT / 2000 + 1e-6);
      if (want) {
        const v = prev ? speed(prev, now) * (FPS / 60) : 0, k = v > 9 && !process.env.SHARP_ONLY ? Math.min(16, Math.max(3, Math.ceil(v / 8))) : 1; let img;
        if (k === 1) { await draw(now); img = await snap(93); }
        else { blurred++; const sum = new Float32Array(1920 * 1080 * 3); for (let i = 0; i < k; i++) { await draw(lerp(prev, now, 0.42 + (0.58 * (i + 1)) / k)); const raw = await sharp(await snap(90)).raw().toBuffer(); for (let j = 0; j < raw.length; j++) sum[j] += raw[j]; } const o = Buffer.allocUnsafe(sum.length); for (let j = 0; j < o.length; j++) o[j] = sum[j] / k + 0.5; img = await sharp(o, { raw: { width: 1920, height: 1080, channels: 3 } }).jpeg({ quality: 94, chromaSubsampling: '4:4:4' }).toBuffer(); await draw(now); }
        if (dry) writeFileSync(join(OUT, `dry-${name}-${t.toFixed(2)}.jpg`), img); else if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r));
      } else await draw(now);
      prev = now; n++;
    },
    async wait(s) { const to = n + Math.round(s * FPS); while (n < to) await api.frame(); },
    async until(t) { while (n < Math.round(t * FPS)) await api.frame(); },
    /** Runs f(k) while the script goes on. k goes from 0 to 1. */
    go(s, f, delay = 0) { const a = n + Math.round(delay * FPS), N = Math.max(1, Math.round(s * FPS)); const u = () => { if (n < a) return; const k = Math.min(1, (n - a + 1) / N); f(k); if (k === 1) ups.splice(ups.indexOf(u), 1); }; ups.push(u); },
    always(f) { ups.push(() => f(n / FPS)); },
    async during(s, f) { api.go(s, f); await api.wait(s); },
    move(o, to, s, ease = io, delay = 0) { let a; api.go(s, (k) => { a ??= { ...o }; const e = ease(k); for (const q of Object.keys(to)) o[q] = q === 's' ? Math.exp(mix(Math.log(a[q]), Math.log(to[q]), e)) : mix(a[q] ?? 0, to[q], e); }, delay); },
    async to(target, s = 0.6) { const a = { x: S.m.x, y: S.m.y }, N = Math.round(s * FPS); for (let i = 1; i <= N; i++) { const q = await target(), k = soft(soft(i / N) * 0.6 + io(i / N) * 0.4), bow = Math.sin(k * Math.PI) * Math.min(70, Math.hypot(q.x - a.x, q.y - a.y) * 0.09); S.m.x = mix(a.x, q.x, k) + bow * 0.5; S.m.y = mix(a.y, q.y, k) - bow; await api.frame(); } },
    async down() { await p.mouse.down(); api.note('down'); api.go(0.1, (k) => { S.m.k = 1 - 0.16 * k; }); }, async up() { await p.mouse.up(); api.go(0.3, (k) => { S.m.k = 0.84 + 0.16 * spring(k); }); },
    async click() { await api.down(); api.go(0.5, (k) => { S.rip = out(k); }); await api.wait(0.08); await api.up(); },
    /** Looks like a click, but leaves the page as it is. */
    async tap() { api.note('down'); api.go(0.1, (k) => { S.m.k = 1 - 0.16 * k; }); api.go(0.5, (k) => { S.rip = out(k); }); await api.wait(0.08); api.go(0.3, (k) => { S.m.k = 0.84 + 0.16 * spring(k); }); },
    /** Rolls a number with the mouse wheel: so many notches in so many seconds, slow at both ends. */
    async roll(l, notches, s) { api.go(0.2, (k) => { S.roll.o = k; }); let done = 0; const read = () => l.getAttribute('aria-valuenow'); let v = await read(); const N = Math.round(s * FPS), up = notches > 0, all = Math.abs(notches); for (let i = 1; i <= N; i++) { const e = soft(i / N) * all; S.roll.p = (up ? -1 : 1) * e * 0.42; while (done + 0.5 < e || (i === N && done < all)) { await p.mouse.wheel(0, up ? -100 : 100); done++; } await api.frame(); const w = await read(); if (w !== v) { api.note('tick', n / FPS, +w); v = w; } } api.go(0.25, (k) => { S.roll.o = 1 - k; }, 0.15); },
    async type(text, cps = 20) { for (const ch of text) { await p.keyboard.type(ch); api.note('key'); await api.wait((1 / cps) * (ch === ' ' ? 1.4 : 0.75 + ((ch.charCodeAt(0) * 7) % 5) / 10)); } },
    wipe(x, y, c, s, { from = 0, to = 1300, ease = io, delay = 0 } = {}) { const w = { x, y, c, r: from }; S.wipes.push(w); api.go(s, (k) => { w.r = mix(from, to, ease(k)); }, delay); return w; },
    async done() { const want = Math.round(len * FPS); if (n > want + 1) console.log(`${name}: ${((n - want) / FPS).toFixed(2)} s too long`); while (n < want) await api.frame(); if (ff) { ff.stdin.end(); await new Promise((r, j) => ff.on('exit', (k) => (k ? j(new Error('ffmpeg')) : r()))); renameSync(tmp, join(OUT, `${name}.mp4`)); } writeFileSync(join(OUT, `${name}.json`), JSON.stringify({ len, events })); await b.close(); srv.close(); console.log(name, 'done', (n / FPS).toFixed(2), 's,', blurred, 'blurred frames'); },
  };
  return api;
}
