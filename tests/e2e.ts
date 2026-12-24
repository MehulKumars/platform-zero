/** A robot learner. It opens lessons and problems in real Chrome and completes them through the page itself.
 *  Usage: npm run build && node tests/e2e.ts [filter ...]   (set CHROME to a browser path if needed) */
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { chromium, type Locator, type Page } from 'playwright-core';
import type { ContentIndex, Lesson, Problem, Step } from '../src/engine/types.ts';
import { KNOBS, MISSIONS, type Knob } from '../src/sims/design.ts';

const MIME: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const BASE = '/platform-zero/';
const server = createServer((q, r) => { const u = decodeURIComponent(new URL(q.url!, 'http://x').pathname); let f = join('dist', u.startsWith(BASE) ? u.slice(BASE.length) : 'nope'); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html'); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[extname(f)] ?? 'application/octet-stream', 'content-length': statSync(f).size }); r.end(readFileSync(f)); }).listen(0);
const URL0 = `http://localhost:${(server.address() as { port: number }).port}${BASE}`;
const only = process.argv.slice(2), idx = JSON.parse(readFileSync('dist/content/index.json', 'utf8')) as ContentIndex, bad: string[] = [];
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const phone = process.env.PHONE === '1';
const ctx = await browser.newContext(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' } : { viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
const page = await ctx.newPage(); page.setDefaultTimeout(20000); page.on('dialog', (d) => d.accept());
const say = (w: string, m: string) => { bad.push(`${w}: ${m}`); console.log(`  ✗ ${w}: ${m}`); };
let where = ''; page.on('pageerror', (e) => say(where, `page error: ${e.message.slice(0, 200)}`)); page.on('console', (m) => { if (m.type() === 'error') say(where, `console: ${m.text().slice(0, 200)}`); });
const saved = () => page.evaluate(() => new Promise((r) => setTimeout(() => r(JSON.parse(localStorage.getItem('platform-zero.v1') ?? '{}')), 320))) as Promise<{ steps: Record<string, { ok?: boolean }>; lessons: Record<string, string>; problems: Record<string, { solved?: string }>; days: Record<string, number>; cards: Record<string, unknown> }>;
async function type(box: Locator, text: string) { await box.locator('.cm-content').click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Delete'); await page.keyboard.insertText(text); }

async function solve(b: Locator, s: Step) {
  const act = (n: string) => b.getByRole('button', { name: n, exact: true });
  switch (s.t) {
    case 'text': case 'ask': return;
    case 'predict': if (s.options) { const k = s.options.findIndex((o) => o === s.output || (o === '(nothing)' && !s.output)); await b.locator('.opt').filter({ has: page.locator('pre', { hasText: new RegExp(`^${s.options[k].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }) }).first().click(); } else { await b.locator('textarea').fill(s.output); await act('Check my prediction').click(); } await b.locator('.why.right').waitFor(); return;
    case 'quiz': for (const [i, o] of s.options.entries()) if (o.ok) await b.locator(`[data-i="${i}"]`).click(); if (s.multi) await act('Check').click(); await b.locator('.opt.ok').first().waitFor(); return;
    case 'fill': for (const [i, x] of s.blanks.entries()) await b.getByLabel(`Blank ${i + 1}`, { exact: true }).fill(x[0]); await act('Run it').click(); await b.locator('.why.right').waitFor({ timeout: 90000 }); return;
    case 'order': for (const i of s.lines.keys()) await b.locator(`.pool [data-i="${i}"]`).click(); await act('Run it').click(); await b.locator('.why.right').waitFor({ timeout: 90000 }); return;
    case 'code': await type(b.locator('.editor'), s.solution); await act('Check it').click(); await b.locator('.checks li').first().waitFor({ timeout: 120000 }).catch(() => {}); await b.locator('.why.right').waitFor({ timeout: 5000 }).catch(async () => { throw new Error(`the solution failed in the browser: ${(await b.locator('.checks .bad, .err').allInnerTexts()).join(' | ').slice(0, 300)}`); }); return;
    case 'sim': if ((await b.locator('.stage').innerText()).length < 10 && !(await b.locator('.stage svg, .stage button').count())) throw new Error('the simulation is empty'); await act('Skip this one').click().catch(() => {}); return;
    case 'open': await b.locator('textarea').fill('This is a long enough answer to unlock the model answer, written by the robot learner in the test.'); await act('Compare with a model answer').click(); await b.locator('.model').waitFor(); return;
    case 'term': for (const c of s.solution.split('\n')) { await b.getByLabel('Command').fill(c); await page.keyboard.press('Enter'); } await b.locator('.why').waitFor({ timeout: 5000 }).catch(async () => { throw new Error(`goals not met: ${(await b.locator('.goals li:not(.ok)').allInnerTexts()).join(', ')}`); }); return;
    case 'chat': { const best = (n: string): [number, number[]] => { const x = s.nodes[n]; if (!x.picks) return [0, []]; return x.picks.map((p, i) => { const [v, path] = best(p.to); return [v + p.pts, [i, ...path]] as [number, number[]]; }).sort((a, c) => c[0] - a[0])[0]; }; for (const i of best(s.start)[1]) await b.locator(`.opts [data-i="${i}"]`).click(); await b.getByText('A good outcome.').waitFor(); return; }
    case 'design': { const m = MISSIONS.find((x) => x.id === s.mission)!; for (const k of m.allow as Knob[]) { const v = m.solution[k], n = KNOBS[k].name; if (typeof v === 'boolean') { if ((await b.getByRole('switch', { name: n }).getAttribute('aria-checked')) !== String(v)) await b.getByRole('switch', { name: n }).click(); } else for (let d = +v - +m.start[k]; d; d += d > 0 ? -1 : 1) await b.getByRole('button', { name: `${d > 0 ? 'More' : 'Fewer'}: ${n}`, exact: true }).click(); } await b.locator('.why.right').waitFor(); return; }
  }
}
async function overflow(w: string) { const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 1) say(w, `the page is ${o}px wider than the screen`); }

await page.goto(URL0); await page.getByRole('radio', { name: /I'll explore/ }).click(); await page.getByRole('button', { name: 'Start', exact: true }).click(); await page.locator('.board').waitFor();
let acts = 0, t0 = Date.now(); const lessons = idx.lessons.filter((l) => !only.length || only.some((o) => l.id.startsWith(o)));
for (const l of lessons) {
  where = l.id; const L = JSON.parse(readFileSync(`dist/content/${l.id}.json`, 'utf8')) as Lesson;
  await page.goto(`${URL0}#/learn/${l.id}`); await page.locator('.sign h1', { hasText: l.title }).waitFor(); await overflow(l.id);
  for (const s of L.steps) { const b = page.locator(`[data-step="${s.id}"]`); try { await b.waitFor(); await solve(b, s); if (s.t !== 'text' && s.t !== 'ask') acts++; } catch (e) { say(s.id, `${s.t}: ${(e as Error).message.split('\n')[0]}`); break; } }
  await page.locator('.arrival .stamp').waitFor({ timeout: 4000 }).catch(() => say(l.id, 'finished everything, but the lesson is not marked done')); await overflow(l.id);
}
const st = await saved(); if (lessons.length && Object.keys(st.lessons).length !== lessons.length) say('saved', `${Object.keys(st.lessons).length} lessons saved, expected ${lessons.length}`);
console.log(`${lessons.length} lessons, ${acts} activities completed in ${Math.round((Date.now() - t0) / 1000)} s`);

const probs = idx.problems.filter((p) => !only.length || only.includes('problems') || only.includes(p.id)); t0 = Date.now();
for (const p of probs) {
  where = p.id; const P = JSON.parse(readFileSync(`dist/content/p/${p.id}.json`, 'utf8')) as Problem; await page.goto(`${URL0}#/problem/${p.id}`); await page.locator('.read h1', { hasText: P.title }).waitFor(); await overflow(p.id);
  try { if (phone) await page.getByRole('tab', { name: 'Code' }).click(); await type(page.locator('.write .editor'), P.solution); await page.getByRole('button', { name: 'Submit', exact: true }).click(); await page.locator('.verdict, .err').first().waitFor({ timeout: 60000 }); if (!(await page.getByText('Accepted.').count())) throw new Error((await page.locator('.write [aria-live]').innerText()).slice(0, 200)); if (phone) await page.getByRole('tab', { name: 'Problem' }).click(); await page.locator('.after .opt').filter({ hasText: P.time }).first().click(); await page.locator('.after .good').waitFor(); } catch (e) { say(p.id, (e as Error).message.split('\n')[0]); }
}
if (probs.length) console.log(`${probs.length} problems solved in ${Math.round((Date.now() - t0) / 1000)} s`);

where = 'pages'; for (const h of ['', 'problems', 'review', 'labs', 'labs/code', 'labs/terminal', 'routes', 'me', 'interview', 'line/py', 'learn/no/such', 'nowhere', ...MISSIONS.map((m) => `labs/design/${m.id}`), ...Array.from({ length: 17 }, (_, i) => `labs/toy/${i}`)]) { where = `#/${h}`; await page.goto(`${URL0}#/${h}`); await page.locator('h1').first().waitFor().catch(() => say(where, 'no heading')); await overflow(where); }
console.log(bad.length ? `\n${bad.length} problems` : '\nThe robot learner finished everything.'); await browser.close(); server.close(); process.exit(bad.length ? 1 : 0);
