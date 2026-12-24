/** Tries another answer against an exercise's checks, to make sure every sensible solution is accepted.
 *  Usage: node scripts/try-web.ts react/forms#web2 src/App.jsx=/tmp/other.jsx [more files]
 *         node scripts/try-web.ts projects/tabs#1 app.js=/tmp/other.js        (milestone 1) */
import { existsSync, readFileSync } from 'node:fs';
import { loadContent } from './load-content.ts';
import type { Files, Kit, TestResult } from '../src/web/types.ts';
import { chrome, serve } from '../tests/browser.ts';
const [id, ...pairs] = process.argv.slice(2), { lessons, projects } = loadContent(), extra = Object.fromEntries(pairs.map((p) => { const i = p.indexOf('='); return [p.slice(0, i), readFileSync(p.slice(i + 1), 'utf8')]; }));
let files: Files, kit: Kit, tests: string, url: string | undefined;
if (id.startsWith('projects/')) { const [p, n] = id.slice(9).split('#'), P = projects.find((x) => x.id === p)!, k = +(n ?? 1); files = P.milestones.slice(0, k).reduce<Files>((a, m) => ({ ...a, ...m.solution }), P.files); kit = P.kit as Kit; tests = P.milestones.slice(0, k).map((m) => `{\n${m.tests}\n}`).join('\n'); url = P.url; }
else { const s = lessons.flatMap((l) => l.steps).find((x) => x.id === id); if (!s || (s.t !== 'web' && s.t !== 'demo')) { console.log(`No web step ${id}. Steps: ${lessons.find((l) => l.id === id?.split('#')[0])?.steps.filter((x) => x.t === 'web').map((x) => x.id).join(', ')}`); process.exit(1); } files = { ...s.files, ...(s.t === 'web' ? s.solution : {}) }; kit = s.kit; tests = s.tests; url = s.url; }
const s = serve(0, existsSync('.check') ? '.check' : 'dist'), b = await chrome(), p = await (await b.newContext({ serviceWorkers: 'block' })).newPage(); await p.goto(s.url); await p.waitForFunction(() => 'pz' in window);
const r = await p.evaluate(([f, k, t, u]) => (window as unknown as { pz: { runChecks: (f: Files, k: Kit, t: string, on?: undefined, u?: string) => Promise<{ results: TestResult[]; error?: { file?: string; line?: number; message: string } }> } }).pz.runChecks(f, k, t, undefined, u), [{ ...files, ...extra }, kit, tests, url] as const);
if (r.error) console.log(`✗ ${r.error.file}:${r.error.line} ${r.error.message}`); for (const x of r.results) console.log(x.ok ? '✓' : '✗', x.name, x.error ?? ''); await b.close(); s.close();
