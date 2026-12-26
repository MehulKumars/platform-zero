/** Runs axe on every finished web project, in the state its picture shows. Usage: npm run build && node tests/a11y-projects.ts [id ...] */
import { existsSync, readFileSync } from 'node:fs';
import { loadContent } from '../scripts/load-content.ts';
import type { Files } from '../src/web/types.ts';
import { chrome, serve } from './browser.ts';
const only = process.argv.slice(2), axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8'), s = serve(), b = await chrome(), c = await b.newContext({ serviceWorkers: 'block' }), p = await c.newPage(); let bad = 0, n = 0; await p.goto(s.url); await p.waitForFunction(() => 'pz' in window);
for (const P of loadContent().projects.filter((x) => !['py', 'js', 'ts', 'go', 'cpp', 'sql', 'api', 'design'].includes(x.kit) && (!only.length || only.includes(x.id)))) {
  const files = P.milestones.reduce<Files>((f, m) => ({ ...f, ...m.solution }), P.files), use = existsSync(`content/shots/${P.id}.js`) ? readFileSync(`content/shots/${P.id}.js`, 'utf8') : '';
  const test = `for (const [w, dark] of [[1200, false], [360, false]]) test('width ' + w, async () => { await viewport(w, 800); await wait(400); ${use}\n await wait(500); (0, eval)(${JSON.stringify(axe)}); const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); if (r.violations.length) throw new Error(r.violations.map((v) => v.id + ' x' + v.nodes.length + ' at ' + v.nodes.slice(0, 2).map((q) => q.target[0] + ' (' + (q.any[0]?.message ?? q.failureSummary).slice(0, 130) + ')').join('; ')).join('\\n     ')); });`;
  const r = await p.evaluate(([f, k, t, u]) => (window as unknown as { pz: { runChecks: (...a: unknown[]) => Promise<{ error?: { message: string }; results: { name: string; ok: boolean; error?: string }[] }> } }).pz.runChecks(f, k, t, undefined, u), [files, P.kit, test, P.url] as const); n++;
  for (const x of r.error ? [{ name: 'compile', ok: false, error: r.error.message }] : r.results) if (!x.ok) { bad++; console.log(`✗ ${P.id}, ${x.name}:\n     ${x.error}`); }
}
await b.close(); s.close(); console.log(bad ? `\n${bad} problems` : `No accessibility problems in ${n} finished projects, wide and narrow.`); process.exit(bad ? 1 : 0);
