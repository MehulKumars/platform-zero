/** Downloads each starter as a project, installs it and builds it, the way a learner would. Slow, and needs the network.
 *  Usage: node tests/export.ts [kit ...]        the starters
 *         node tests/export.ts projects [id ...] finished web projects: installed, built, started and opened in Chrome
 *         node tests/export.ts projects next/    the same for the solutions of every web exercise whose id starts with next/ */
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { loadContent } from '../scripts/load-content.ts';
import { STARTERS } from '../src/ui/starters.ts';
import { projectFiles } from '../src/web/export.ts';
import type { Files, Kit } from '../src/web/types.ts';
import { chrome } from './browser.ts';
const only = process.argv.slice(2), projects = only[0] === 'projects', root = mkdtempSync(join(process.env.PZ_TMP ?? tmpdir(), 'pz-export-')); let bad = 0;
if (projects) await finished(only.slice(1));
else for (const kit of Object.keys(STARTERS) as Kit[]) {
  if (only.length && !only.includes(kit)) continue; const dir = join(root, kit), files = projectFiles(STARTERS[kit], kit, `My ${kit} project`);
  for (const [f, s] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), s); }
  const sh = (c: string, ...a: string[]) => execFileSync(c, a, { cwd: dir, stdio: 'pipe', timeout: 400000, env: { ...process.env, CI: '1', NEXT_TELEMETRY_DISABLED: '1' } }).toString();
  try {
    sh('npm', 'install', '--no-audit', '--no-fund'); const scripts = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).scripts as Record<string, string>; let note = '';
    if (scripts.build) { sh('npm', 'run', 'build'); note = 'builds'; }
    const server = scripts.start && kit === 'api' ? scripts.start : scripts['dev:server']?.replace('--watch ', '');
    if (server) { const [c, ...a] = server.split(' '), p = spawn(c, a, { cwd: dir, stdio: 'pipe' }); let out = ''; p.stderr.on('data', (d) => (out += d)); await new Promise((r) => setTimeout(r, 2500)); const path = kit === 'api' ? '/books' : '/api/tasks', r = await fetch(`http://localhost:3000${path}`).then((x) => x.json(), (e) => { throw new Error(`${e.message} ${out.slice(0, 400)}`); }).finally(() => p.kill()); if (!Array.isArray(r) || !r.length) throw new Error(`the server answered ${JSON.stringify(r)}`); note += `${note ? ', and' : ''} the server answers`; }
    console.log(`✓ ${kit}: installs, ${note}`);
  } catch (e) { bad++; const x = e as { stdout?: Buffer; stderr?: Buffer; message: string }; console.log(`✗ ${kit}: ${x.message.split('\n')[0]}\n${String(x.stderr ?? '').slice(-900)}\n${String(x.stdout ?? '').slice(-900)}`); }
}
process.exit(bad ? 1 : 0);

/** Every milestone's solution applied, then used the way its author would: npm install, build, start, open. */
async function finished(ids: string[]) {
  interface One { id: string; kit: Kit; title: string; files: Files }
  const b = await chrome(), all = loadContent(), web: One[] = ids.some((x) => x.includes('/'))
    ? all.lessons.flatMap((l) => l.steps.flatMap((x) => (x.t === 'web' && ids.some((i) => x.id.startsWith(i)) ? [{ id: x.id, kit: x.kit, title: l.title, files: { ...x.files, ...x.solution } }] : [])))
    : all.projects.filter((p) => !['py', 'js', 'ts', 'go', 'cpp', 'sql'].includes(p.kit) && (ids.length ? ids.includes(p.id) : p.kind === 'capstone')).map((p) => ({ id: p.id, kit: p.kit as Kit, title: p.title, files: p.milestones.reduce<Files>((f, m) => ({ ...f, ...m.solution }), p.files) }));
  for (const P of web) {
    const kit = P.kit, name = P.id.replace(/\W/g, '-'), dir = join(root, name), files = projectFiles(P.files, kit, P.title), kids: ReturnType<typeof spawn>[] = []; let out = '';
    for (const [f, s] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), s); }
    const env = { ...process.env, CI: '1', NEXT_TELEMETRY_DISABLED: '1' }, sh = (c: string, ...a: string[]) => execFileSync(c, a, { cwd: dir, stdio: 'pipe', timeout: 400000, env }).toString();
    const start = (c: string, ...a: string[]) => { const k = spawn(c, a, { cwd: dir, stdio: 'pipe', env, detached: true }); k.stdout!.on('data', (d) => (out += d)); k.stderr!.on('data', (d) => (out += d)); kids.push(k); };
    try {
      sh('npm', 'install', '--no-audit', '--no-fund'); const scripts = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).scripts as Record<string, string>; if (scripts.build) sh('npm', 'run', 'build');
      const server = kit === 'api' ? scripts.start : scripts['dev:server']?.replace('--watch ', ''); if (server) { const [c, ...a] = server.split(' '); start(c, ...a); }
      let url = 'http://localhost:3000/'; if (kit === 'next') start('npx', 'next', 'start', '-p', '3000'); else if (kit !== 'api') { start('npx', 'vite', ...(scripts.build ? ['preview'] : []), '--port', '4173', '--strictPort'); url = 'http://localhost:4173/'; }
      for (let i = 0; ; i++) { try { await fetch(url); break; } catch { if (i > 120) throw new Error(`nothing answers at ${url}: ${out.slice(-600)}`); await new Promise((r) => setTimeout(r, 500)); } }
      const p = await b.newPage(), wrong: string[] = []; p.on('pageerror', (e) => wrong.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ 40[134] |favicon/.test(m.text() + m.location().url)) wrong.push(m.text()); }); p.on('response', (r) => { const u = new URL(r.url()); if (r.status() === 404 && !/^\/api|favicon/.test(u.pathname)) wrong.push(`missing file ${u.pathname}`); });
      await p.goto(url); await p.waitForTimeout(2500); for (const f of Object.keys(files).filter((x) => kit === 'html' && x.endsWith('.html') && x !== 'index.html')) if (!(await fetch(url + f).then((r) => r.text())).includes(files[f].match(/<title>(.*?)<\/title>/)?.[1] ?? f)) wrong.push(`${f} is missing`); const text = (await p.locator('body').innerText()).trim(); await p.screenshot({ path: join(root, `${name}.png`) }); await p.close();
      if (wrong.length) throw new Error(`the page reports: ${wrong.slice(0, 3).join(' | ')}`); if (kit !== 'api' && text.length < 3) throw new Error(`the page is nearly empty: "${text}" ${out.slice(-500)}`);
      console.log(`✓ ${P.id} (${kit}): installs, ${scripts.build ? 'builds, ' : ''}starts and opens`);
    } catch (e) { bad++; const x = e as { stdout?: Buffer; stderr?: Buffer; message: string }; console.log(`✗ ${P.id} (${kit}): ${x.message.slice(0, 900)}\n${String(x.stderr ?? '').slice(-900)}\n${String(x.stdout ?? '').slice(-1200)}`); }
    for (const k of kids) try { process.kill(-k.pid!, 'SIGKILL'); } catch { /* already gone */ } await new Promise((r) => setTimeout(r, 400));
  }
  await b.close(); console.log(`Screenshots in ${root}`);
}
