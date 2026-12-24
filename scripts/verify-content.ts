/** Runs every answer in the course. A lesson can't ship if its own solution fails, its starter already passes, or a known-wrong answer gets through. */
import { loadContent } from './load-content.ts';
import { makeRunners } from '../src/run/runners.ts';
import { nodeAssets } from './node-assets.ts';
import { fillBlanks } from '../src/engine/parse.ts';
import { starter } from '../src/run/harness.ts';
import { Shell } from '../src/sims/shell.ts';
import { MISSIONS } from '../src/sims/design.ts';
import { SIMS } from '../src/sims/names.ts';
import type { ChatStep, CodeStep, Lang } from '../src/engine/types.ts';

const only = process.argv.slice(2);
const { lines, routes, lessons, problems } = loadContent();
const R = makeRunners(nodeAssets);
const bad: string[] = []; let ran = 0;
const say = (id: string, m: string) => { bad.push(`${id}: ${m}`); console.log(`  ✗ ${id}: ${m}`); };
const clean = (s: string) => s.replace(/^\(nothing\)$/, '').split('\n').map((l) => l.trimEnd()).join('\n').trim();
async function output(id: string, lang: Lang, code: string, want: string, what: string) {
  ran++; const r = await R[lang].run({ lang, code });
  const got = lang === 'sql' && r.tables ? r.tables.map((t) => t.rows.map((x) => x.map((v) => (v === null ? 'NULL' : v)).join(' | ')).join('\n')).join('\n') : r.stdout + (r.error ? `\n${r.error.message.split('\n')[0]}` : '');
  if (clean(got) !== clean(want)) say(id, `${what} printed ${JSON.stringify(clean(got))}, the lesson says ${JSON.stringify(clean(want))}`);
}
const testsOf = (s: CodeStep) => (s.lang === 'sql' ? JSON.stringify({ solution: s.solution, ordered: s.ordered, seed2: s.seed2, after: s.tests || undefined }) : s.tests);
async function code(id: string, s: CodeStep) {
  if (!s.tests && s.lang !== 'sql') return say(id, 'no tests');
  if (!s.hints.length) say(id, 'no hints');
  const go = (c: string) => { ran++; return R[s.lang].run({ lang: s.lang, code: c, tests: testsOf(s), seed: s.seed }); };
  const good = await go(s.solution);
  if (good.error) say(id, `solution: ${good.error.message} (line ${good.error.line})`);
  else if (!good.checks.length) say(id, 'solution ran no checks');
  else for (const c of good.checks.filter((x) => !x.ok)) say(id, `solution fails "${c.label}": got ${c.got}, want ${c.want}`);
  const passes = async (c: string) => { const r = await go(c); return !r.error && r.checks.length > 0 && r.checks.every((x) => x.ok); };
  if (await passes(s.starter)) say(id, 'the starter already passes');
  for (const [i, w] of s.wrong.entries()) if (await passes(w)) say(id, `wrong answer ${i + 1} passes`);
}
function chat(id: string, s: ChatStep) {
  const best = (n: string, seen: Set<string>): number => { const x = s.nodes[n]; if (!x) { say(id, `missing chat node ${n}`); return -99; } if (seen.has(n)) { say(id, `chat loops at ${n}`); return -99; } if (!x.picks) { if (!x.end) say(id, `node ${n} has no choices and no ending`); return 0; } return Math.max(...x.picks.map((p) => p.pts + best(p.to, new Set([...seen, n])))); };
  const worst = (n: string): number => { const x = s.nodes[n]; return x?.picks ? Math.min(...x.picks.map((p) => p.pts + worst(p.to))) : 0; };
  const b = best(s.start, new Set()), w = worst(s.start);
  if (b < s.goal) say(id, `best path scores ${b}, below the goal ${s.goal}`);
  if (w >= s.goal) say(id, 'the worst path still reaches the goal');
  const reach = new Set<string>(), q = [s.start]; while (q.length) { const n = q.pop()!; if (reach.has(n)) continue; reach.add(n); q.push(...(s.nodes[n]?.picks?.map((p) => p.to) ?? [])); }
  for (const n of Object.keys(s.nodes)) if (!reach.has(n)) say(id, `chat node ${n} can't be reached`);
}

const ids = new Set(lessons.map((l) => l.id)), lineIds = new Set(lines.map((l) => l.id));
for (const r of routes) for (const s of r.stops) if (!ids.has(s) && !(s.endsWith('/*') && lineIds.has(s.slice(0, -2)))) say(`route ${r.id}`, `unknown stop ${s}`);
for (const l of lessons) {
  if (only.length && !only.some((o) => l.id.startsWith(o))) continue;
  for (const n of l.needs) if (!ids.has(n)) say(l.id, `needs unknown lesson ${n}`);
  const acts = l.steps.filter((s) => s.t !== 'text' && s.t !== 'ask').length;
  if (acts < 3) say(l.id, `only ${acts} activities`);
  if (!l.steps.some((s) => s.t === 'ask')) say(l.id, 'no anticipated questions');
  if (!l.cards.length) say(l.id, 'no review cards');
  if (l.steps[0]?.t === 'ask') say(l.id, 'starts with questions');
  for (const s of l.steps) {
    const id = s.id;
    if (s.t === 'predict') { if (!s.why) say(id, 'no explanation'); if (s.options && !s.options.some((o) => clean(o) === clean(s.output))) say(id, 'the right answer is not among the options'); await output(id, s.lang, s.code, s.output, 'code'); }
    if (s.t === 'quiz' && s.options.some((o) => !o.why)) say(id, 'an option has no feedback');
    if (s.t === 'fill') { if (!s.blanks.length) say(id, 'no blanks'); for (let k = 0; k < Math.max(...s.blanks.map((b) => b.length)); k++) await output(id, s.lang, fillBlanks(s.code, s.blanks.map((b) => b[Math.min(k, b.length - 1)])), s.output, `filled code ${k + 1}`); }
    if (s.t === 'order') await output(id, s.lang, s.lines.join('\n'), s.output, 'ordered code');
    if (s.t === 'code') await code(id, s);
    if (s.t === 'chat') chat(id, s);
    if (s.t === 'design' && !MISSIONS.some((m) => m.id === s.mission)) say(id, `unknown mission ${s.mission}`);
    if (s.t === 'sim' && !SIMS.has(s.name)) say(id, `unknown simulation ${s.name}`);
    if (s.t === 'open' && s.rubric.length < 2) say(id, 'rubric too short');
    if (s.t === 'term') {
      ran++; try {
        const sh = new Shell(s.setup); if (s.goals.every((g) => sh.check(g.expr))) say(id, 'goals are met before starting');
        for (const c of s.solution.split('\n')) sh.exec(c);
        for (const g of s.goals) if (!sh.check(g.expr)) say(id, `solution misses "${g.label}" (${g.expr}); last output: ${sh.last}`);
      } catch (e) { say(id, String(e)); }
    }
  }
}
if (!only.length || only.includes('problems')) for (const p of problems) {
  const run = (lang: Lang, c: string) => { ran++; return R[lang].run({ lang, code: c, problem: { sig: p.sig, cmp: p.cmp, cases: p.cases } }); };
  if (!p.cases.length) { say(p.id, 'no cases: run python3 scripts/cases.py'); continue; }
  if (p.lesson && !ids.has(p.lesson)) say(p.id, `unknown lesson ${p.lesson}`);
  if (p.hints.length < 2) say(p.id, 'needs at least two hints');
  for (const [lang, c] of [['py', p.solution], ...Object.entries(p.src.also)] as [Lang, string][]) {
    const r = await run(lang, c); if (r.error) say(p.id, `${lang} solution: ${r.error.message}`); const f = r.cases?.find((x) => !x.ok); if (f || (r.cases?.length ?? 0) !== p.cases.length) say(p.id, `${lang} solution fails case ${f?.i}: ${JSON.stringify(f?.got ?? f?.error)?.slice(0, 120)}, want ${JSON.stringify(p.cases[f?.i ?? 0].out)?.slice(0, 120)}`);
  }
  const st = await run('py', starter(p.sig, 'py')); if (st.cases?.every((c) => c.ok)) say(p.id, 'the empty starter passes');
}
console.log(bad.length ? `\n${bad.length} problems found in ${ran} runs` : `\nAll good: ${ran} programs run, nothing wrong.`);
process.exit(bad.length ? 1 : 0);
