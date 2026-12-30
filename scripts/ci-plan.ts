/** Decides what GitHub has to check, so nobody waits for work that's already done.
 *  - Exactly this code passed on its branch: nothing to check again, build and publish.
 *  - Only documents changed (README, docs, templates): nothing to check.
 *  - Only lessons, problems or projects changed: check those, and the structure of the whole course.
 *  - Anything else changed: check everything.
 *  Prints "checks=[...]" for the matrix in .github/workflows/site.yml.
 *  The push guard and "check.sh --all" ask it too, with EVENT=local: then uncommitted and new files count as changed. */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const sh = (c: string, ...a: string[]) => execFileSync(c, a, { encoding: 'utf8', maxBuffer: 1 << 26 }).trim(), quiet = <T,>(f: () => T, or: T) => { try { return f(); } catch { return or; } };
const { EVENT = 'workflow_dispatch', BASE = '', GITHUB_REPOSITORY: repo = '' } = process.env;
const split = (name: string, run: string, n: number) => Array.from({ length: n }, (_, i) => ({ name: `${name} ${i + 1}`, run: `${run} --shard=${i + 1}/${n}` }));
const out = (why: string, checks: { name: string; run: string }[]) => { console.error(why); for (const c of checks) console.error(`  ${c.name}: ${c.run}`); console.log(`checks=${JSON.stringify(checks)}`); process.exit(0); };

/* After a merge the files are often the very ones that passed on the branch. Same tree, same result. */
if (EVENT === 'push') {
  const tree = sh('git', 'rev-parse', 'HEAD^{tree}');
  const passed = quiet(() => JSON.parse(sh('gh', 'api', `repos/${repo}/actions/workflows/site.yml/runs?event=pull_request&status=success&per_page=15`)).workflow_runs as { head_sha: string; html_url: string; head_repository?: { full_name: string } }[], []);
  for (const r of passed) if (r.head_repository?.full_name === repo && quiet(() => sh('gh', 'api', `repos/${repo}/git/commits/${r.head_sha}`, '--jq', '.tree.sha'), '') === tree) out(`These files already passed: ${r.html_url}`, []);
}

const rest = [{ name: 'unit tests', run: 'bash scripts/check.sh' }, { name: 'journeys and workspaces', run: 'npm run e2e -- flows pages && npm run workshop' }];
const list = (...a: string[]) => sh('git', ...a).split('\n').filter(Boolean);
const files = BASE && !/^0+$/.test(BASE) ? quiet(() => (EVENT === 'local' ? [...list('diff', '--name-only', '--no-renames', BASE), ...list('ls-files', '--others', '--exclude-standard')] : list('diff', '--name-only', '--no-renames', BASE, 'HEAD')), null) : null;
const lessons = new Set<string>(), problems = new Set<string>(), projects = new Set<string>();
const paper = (f: string) => /^(docs\/|[A-Z][A-Z_]*(\.md)?$|CITATION\.cff$|\.github\/(ISSUE_TEMPLATE\/|PULL_REQUEST_TEMPLATE\.md$|CODEOWNERS$))/.test(f);
if (files?.length && files.every(paper)) out('Only documents changed.', []);
let code = !files;
for (const f of files ?? []) {
  /* These names end up in a command, so only plain ones count. Any other name means "check everything". */
  let m: RegExpExecArray | null;
  const here = existsSync(f);
  if ((m = /^content\/projects\/([a-z0-9-]+)\.md$/.exec(f))) here && projects.add(m[1]);
  else if ((m = /^content\/(?:problems\/([a-z0-9-]+)\.md|cases\/([a-z0-9-]+)\.json)$/.exec(f))) here && problems.add(m[1] ?? m[2]);
  else if ((m = /^content\/([a-z]+)\/\d+-([a-z0-9-]+)\.md$/.exec(f))) here && lessons.add(`${m[1]}/${m[2]}`);
  else if (!paper(f) && !/^(content\/(viz\/|map\.json|sources\.json)|public\/film\/)/.test(f)) code = true;
}
/* A learner's path through everything that changed, shared out in packs of 50. The sample covers every kind of exercise in every language once. */
const changed = [...lessons, ...problems], packs = Array.from({ length: Math.ceil(changed.length / 50) }, (_, i) => changed.slice(i * 50, i * 50 + 50).join(' '));
const robots = [...(code ? ['sample'] : []), ...packs].map((x, i) => ({ name: `robot learner ${i + 1}`, run: `node tests/e2e.ts ${x}` }));
if (code || lessons.size > 60 || problems.size > 40)
  out(code ? 'The site itself changed, so everything is checked.' : 'Many lessons changed, so everything is checked.', [
    /* GitHub runs 20 jobs at once. With more than that, the last ones wait in line, so these numbers keep it to 19. */
    ...split('web exercises', 'node scripts/verify-web.ts', 7), ...split('programs', 'node scripts/verify-content.ts', 5), ...split('problem cases', 'python3 scripts/cases.py --check', 2),
    ...rest, { name: 'accessibility', run: 'npm run a11y && node tests/a11y-projects.ts' }, { name: 'everything fits', run: 'node tests/fit.ts' }, ...robots,
  ]);
const ids = [...lessons, ...[...projects].map((x) => `projects/${x}`)];
out(`Only content changed: ${ids.length} lessons and projects, ${problems.size} problems.`, [
  ...rest, ...(ids.length ? [{ name: 'changed programs', run: `node scripts/verify-content.ts ${ids.join(' ')}` }, { name: 'changed web exercises', run: `node scripts/verify-web.ts ${ids.join(' ')}` }] : []),
  ...(problems.size ? [{ name: 'changed problems', run: `python3 scripts/cases.py --check ${[...problems].join(' ')}` }] : []), ...robots,
]);
