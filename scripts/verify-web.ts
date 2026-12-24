/** Runs every web exercise, live example, studio mission and web project in real Chrome.
 *  An exercise can't ship if its solution fails, its starter already passes, or a known-wrong answer gets through.
 *  Usage: node scripts/verify-web.ts [lesson or line prefix, or projects/<id>] ... [--shard=1/4]   Needs a build: npm run build */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join } from 'node:path';
import { broken, loadContent } from './load-content.ts';
import { critique, parse, toHtml } from '../src/studio/model.ts';
import type { Files, Kit, TestResult } from '../src/web/types.ts';
import { chrome, serve } from '../tests/browser.ts';
/* Several people may check at once on a small machine. Two at a time keeps the timings honest. */
const locks = [0, 1].map((i) => join(tmpdir(), `pz-check-${i}`)); let mine = '';
for (let told = false; !mine;) { for (const l of locks) { try { mkdirSync(l); writeFileSync(join(l, 'pid'), String(process.pid)); mine = l; break; } catch { try { process.kill(+readFileSync(join(l, 'pid'), 'utf8'), 0); } catch (e) { if ((e as NodeJS.ErrnoException).code === 'ESRCH') rmSync(l, { recursive: true, force: true }); } } } if (!mine) { if (!told) console.log('Waiting for a free slot…'); told = true; await new Promise((r) => setTimeout(r, 700)); } }
process.on('exit', () => rmSync(mine, { recursive: true, force: true })); for (const x of ['SIGINT', 'SIGTERM'] as const) process.on(x, () => process.exit(1));
const shard = /^--shard=(\d+)\/(\d+)$/.exec(process.argv.find((x) => x.startsWith('--shard')) ?? ''), only = process.argv.slice(2).filter((x) => !x.startsWith('--')).map((x) => x.replace(/^content\//, '').replace(/\/$/, '')); const { lessons, projects } = loadContent();
const s = serve(0, process.env.PZ_DIST ?? (existsSync('.check') ? '.check' : 'dist')), b = await chrome(); const N = Math.min(4, Math.max(2, availableParallelism() - 1)), pages = await Promise.all(Array.from({ length: N }, async () => { const c = await b.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 900 } }), p = await c.newPage(); await p.goto(s.url); await p.waitForFunction(() => 'pz' in window); return p; }));
let ran = 0; const bad: string[] = []; const say = (id: string, m: string) => { bad.push(id); console.log(`  ✗ ${id}: ${m}`); };
for (const b of broken) if (!only.length || only.some((o) => b.file.startsWith(o))) say(b.file, b.message);
type Out = { results: TestResult[]; error?: { file?: string; line?: number; message: string } };
const jobs: ((p: (typeof pages)[number]) => Promise<void>)[] = [];
const run = async (p: (typeof pages)[number], files: Files, kit: Kit, tests: string, url?: string): Promise<Out> => { ran++; const t = setTimeout(() => {}, 0); clearTimeout(t); return p.evaluate(([f, k, x, u]) => (window as unknown as { pz: { runChecks: (f: Files, k: Kit, t: string, on?: undefined, u?: string) => Promise<Out> } }).pz.runChecks(f, k, x, undefined, u), [files, kit, tests, url] as const); };
const all = (r: Out) => !r.error && r.results.length > 0 && r.results.every((x) => x.ok);
const report = (id: string, what: string, r: Out) => { if (r.error) say(id, `${what}: ${r.error.file ?? ''}:${r.error.line ?? ''} ${r.error.message}`); else if (!r.results.length) say(id, `${what}: no checks ran`); for (const x of r.results) if (!x.ok) say(id, `${what} fails "${x.name}": ${x.error}`); };
/* With 'use cache', `next build` refuses pages that wait for request data outside <Suspense>. No solution may teach that. */
const builds = async (p: (typeof pages)[number], id: string, files: Files) => { if (!Object.values(files).some((f) => /['"]use cache/.test(f))) return;
  const at = Object.keys(files).filter((f) => /^(src\/)?app\/(.*\/)?page\.[jt]sx?$/.test(f)).map((f) => `/${f.replace(/^(src\/)?app\//, '').replace(/\/?page\.\w+$/, '').split('/').filter((x) => x && !/^\(/.test(x)).map((x) => (x.startsWith('[') ? '1' : x)).join('/')}`);
  report(id, 'solution', await run(p, files, 'next', at.map((u) => `test('next build accepts ${u}', async () => { const why = await prerenders('${u}'); if (why) throw new Error(why); });`).join('\n'))); };
const exercise = (id: string, kit: Kit, before: Files, solution: Files, allTests: string, newTests: string, wrong: { files: Files; note: string }[], url?: string) => jobs.push(async (p) => {
  const sol = { ...before, ...solution }; report(id, 'solution', await run(p, sol, kit, allTests, url)); if (kit === 'next') await builds(p, id, sol); const st = await run(p, before, kit, newTests, url); if (all(st)) say(id, 'the starting files already pass'); else if (st.error) say(id, `the starting files don't compile: ${st.error.file}:${st.error.line} ${st.error.message}`);
  for (const [i, w] of wrong.entries()) { for (const f of Object.keys(w.files)) if (!(f in sol)) say(id, `wrong answer ${i + 1} changes ${f}, which isn't in the workspace`); if (all(await run(p, { ...sol, ...w.files }, kit, allTests, url))) say(id, `wrong answer ${i + 1} passes (${w.note})`); }
});
for (const l of lessons) { if (only.length && !only.some((o) => l.id.startsWith(o))) continue; for (const x of l.steps) {
  if (x.t === 'web') { for (const f of Object.keys(x.solution)) if (x.locked.includes(f)) say(x.id, `the solution changes ${f}, which is locked`); if (!Object.keys(x.solution).length) say(x.id, 'no "== solve"'); if (!x.wrong.length) say(x.id, 'no "== wrong": add the mistake people really make'); exercise(x.id, x.kit, x.files, x.solution, x.tests, x.tests, x.wrong, x.url); }
  if (x.t === 'demo') { if (!x.tests) say(x.id, 'a demo needs "== tests" that prove what the text claims'); jobs.push(async (p) => report(x.id, 'demo', await run(p, x.files, x.kit, x.tests || "test('loads', () => { expect(errors()).toEqual([]); });", x.url))); }
  if (x.t === 'studio') jobs.push(async (p) => { let a, z; try { a = parse(x.start); z = parse(x.solution); } catch (e) { return say(x.id, (e as Error).message); } const f = (t: typeof a): Files => { const h = toHtml(t); return { 'index.html': h.html, 'style.css': h.css }; }; report(x.id, 'solution', await run(p, f(z), 'html', x.tests)); if (all(await run(p, f(a), 'html', x.tests))) say(x.id, 'the starting page already passes'); for (const n of critique(z).filter((c) => c.level === 'fix')) say(x.id, `the critic objects to the solution: ${n.title}. ${n.why}`); });
  if (x.t === 'inspect') jobs.push(async (p) => { const n = await p.evaluate(([h, c, sels]) => { const d = document.createElement('div'), r = d.attachShadow({ mode: 'open' }); r.innerHTML = `<style>${c}</style>${h}`; return (sels as string[]).map((q) => { try { return r.querySelectorAll(q).length; } catch { return -1; } }); }, [x.html, x.css, x.issues.map((i) => i.sel)] as const); ran++; n.forEach((k, i) => { if (k < 1) say(x.id, `issue selector "${x.issues[i].sel}" matches ${k < 0 ? 'nothing: it is not valid' : 'nothing'}`); }); if (x.issues.length < 3) say(x.id, 'an inspect step needs at least three issues'); });
} }
for (const p of projects) { if (only.length && !only.some((o) => o === p.id || `projects/${p.id}`.startsWith(o))) continue; if (['py', 'js', 'ts', 'go', 'cpp', 'sql'].includes(p.kit)) continue; let files = p.files, tests = ''; for (const [i, m] of p.milestones.entries()) { tests += `\n{\n${m.tests}\n}`; const id = `${p.id}#${i + 1}`; if (!m.names.length) say(id, 'no checks'); exercise(id, p.kit as Kit, files, m.solution, tests, m.tests, m.wrong, p.url); files = { ...files, ...m.solution }; } }
if (shard) jobs.splice(0, jobs.length, ...jobs.filter((_, i) => i % +shard[2] === +shard[1] - 1));
let k = 0; await Promise.all(pages.map(async (p) => { while (k < jobs.length) { const j = jobs[k++]; try { await j(p); } catch (e) { say('verifier', (e as Error).message.split('\n')[0]); } } }));
await b.close(); s.close(); if (only.length && !ran && !bad.length) console.log(`${only.join(' ')}: nothing to run in a browser. If you expected something, check the id (such as react/state).`);
console.log(bad.length ? `\n${bad.length} problems in ${ran} runs` : `\nAll good: ${ran} web runs in Chrome, nothing wrong.`); process.exit(bad.length ? 1 : 0);
