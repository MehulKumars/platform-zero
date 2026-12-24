/** Downloads each starter as a project, installs it and builds it, the way a learner would. Slow, and needs the network.
 *  Usage: node tests/export.ts [kit ...] */
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { STARTERS } from '../src/ui/starters.ts';
import { projectFiles } from '../src/web/export.ts';
import type { Kit } from '../src/web/types.ts';
const only = process.argv.slice(2), root = mkdtempSync(join(process.env.PZ_TMP ?? tmpdir(), 'pz-export-')); let bad = 0;
for (const kit of Object.keys(STARTERS) as Kit[]) {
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
