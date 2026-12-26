/** Runs every answer in the course. A lesson can't ship if its own solution fails, its starter already passes, or a known-wrong answer gets through. */
import { readFileSync } from 'node:fs';
import { broken, loadContent, stale } from './load-content.ts';
import { makeRunners } from '../src/run/runners.ts';
import { nodeAssets } from './node-assets.ts';
import { fillBlanks } from '../src/engine/parse.ts';
import { shown } from '../src/run/protocol.ts';
import { starter } from '../src/run/harness.ts';
import { Shell } from '../src/sims/shell.ts';
import { MISSIONS } from '../src/sims/design.ts';
import { SIMS } from '../src/sims/names.ts';
import { leans, spread } from '../src/engine/route.ts';
import { orderProblems } from './order.ts';
import { QUIET, type ChatStep, type CodeStep, type Lang, type Lesson, type RouteDef, type ShowStep, type Step } from '../src/engine/types.ts';

/** --shard=2/4 does every fourth lesson, project and problem, so four machines can share the work. */
const share = /^--shard=(\d+)\/(\d+)$/.exec(process.argv.find((x) => x.startsWith('--shard')) ?? ''), mine = (i: number) => !share || i % +share[2] === +share[1] - 1;
const only = process.argv.slice(2).filter((x) => !x.startsWith('--'));
const { lines, links, routes, lessons, problems, projects } = loadContent(only);
const R = makeRunners(nodeAssets);
/* A program can wait for something that never comes. In the page a clock stops it after a while, so here too: without one, Node sees nothing left to do and quits in the middle of the list. */
for (const lang of ['js', 'ts'] as const) { const run = R[lang].run.bind(R[lang]); R[lang].run = async (q) => { let t: NodeJS.Timeout | undefined; const late = new Promise<Awaited<ReturnType<typeof run>>>((ok) => { t = setTimeout(() => ok({ stdout: '', checks: [], ms: 20000, error: { kind: 'runtime', message: 'It never finished' } }), 20000); }); try { return await Promise.race([run(q), late]); } finally { clearTimeout(t); } }; }
const bad: string[] = []; let ran = 0;
const say = (id: string, m: string) => { bad.push(`${id}: ${m}`); console.log(`  ✗ ${id}: ${m}`); };
/* Code that fails after it has returned, in a timer or a promise nobody waits for, is a fault in that lesson, not in this script. */
let now = ''; for (const e of ['unhandledRejection', 'uncaughtException'] as const) process.on(e, (x: unknown) => say(now, `an error nobody caught: ${x instanceof Error ? x.message : String(x)}`));
const clean = (s: string) => s.replace(/^\(nothing\)$/, '').split('\n').map((l) => l.trimEnd()).join('\n').trim();
async function output(id: string, lang: Lang, code: string, want: string, what: string) {
  ran++; const r = await R[lang].run({ lang, code });
  const got = shown(r) + (r.error ? `\n${r.error.message.split('\n')[0]}` : '');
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
/** A walkthrough may not say anything the real program doesn't: its output is compared with a run, and every line of a derivation must have the same value and type as the one above. */
const PROBE: Partial<Record<Lang, (given: string, e: string[]) => string>> = {
  py: (g, e) => `${g}\n${e.map((x) => `_v = (${x})\nprint(type(_v).__name__, repr(_v))`).join('\n')}`,
  go: (g, e) => `package main\nimport "fmt"\nfunc main() {\n${g}\n${e.map((x) => `fmt.Printf("%T %v\\n", (${x}), (${x}))`).join('\n')}\n}`,
  js: (g, e) => `${g}\nconst show__ = (v) => console.log(typeof v, Object.is(v, -0) ? '-0' : typeof v === 'object' && v ? JSON.stringify(v) : String(v));\n${e.map((x) => `show__((${x}));`).join('\n')}`,
};
async function walk(id: string, s: ShowStep, inGuess = false) {
  if (s.code && s.out !== undefined && s.lang in R) await output(id, s.lang as Lang, s.code, s.out, 'the walkthrough\'s code');
  if (!inGuess && s.from === 'walk' && s.code && s.out === undefined && !s.exprs?.length && !s.frames.some((f) => f.parts.length)) say(id, 'show some state: what a name holds, what is printed, or an "expr:" line');
  const probe = PROBE[s.lang === 'ts' ? 'js' : (s.lang as Lang)]; if (!s.exprs?.length || !probe) return;
  for (const e of s.exprs.filter((x) => x.length)) {
  ran++; const r = await R[s.lang === 'ts' ? 'js' : (s.lang as Lang)].run({ lang: s.lang === 'ts' ? 'js' : (s.lang as Lang), code: probe(s.given ?? '', e) }), got = r.stdout.trimEnd().split('\n');
  if (r.error) { say(id, `an "expr:" line fails: ${r.error.message}. Put what it needs in "== given", or write "expr~:" for a line that isn't real code`); continue; }
  got.forEach((g, i) => { if (g !== got[0]) say(id, `"${e[i]}" is ${g}, but the first line is ${got[0]}`); });
  }
}
function chat(id: string, s: ChatStep) {
  const best = (n: string, seen: Set<string>): number => { const x = s.nodes[n]; if (!x) { say(id, `missing chat node ${n}`); return -99; } if (seen.has(n)) { say(id, `chat loops at ${n}`); return -99; } if (!x.picks) { if (!x.end) say(id, `node ${n} has no choices and no ending`); return 0; } return Math.max(...x.picks.map((p) => p.pts + best(p.to, new Set([...seen, n])))); };
  const worst = (n: string, seen: string[] = []): number => { const x = s.nodes[n]; return x?.picks && !seen.includes(n) ? Math.min(...x.picks.map((p) => p.pts + worst(p.to, [...seen, n]))) : 0; };
  const b = best(s.start, new Set()), w = worst(s.start);
  if (b < s.goal) say(id, `best path scores ${b}, below the goal ${s.goal}`);
  if (w >= s.goal) say(id, 'the worst path still reaches the goal');
  const reach = new Set<string>(), q = [s.start]; while (q.length) { const n = q.pop()!; if (reach.has(n)) continue; reach.add(n); q.push(...(s.nodes[n]?.picks?.map((p) => p.to) ?? [])); }
  for (const n of Object.keys(s.nodes)) if (!reach.has(n)) say(id, `chat node ${n} can't be reached`);
}

const strip = (h: string) => h.replace(/<math[\s\S]*?<\/math>/g, ' ').replace(/<pre[\s\S]*?<\/pre>/g, ' ').replace(/<code>[\s\S]*?<\/code>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const proseOf = (s: Step): string => strip(s.t === 'text' || s.t === 'note' ? `${s.t === 'note' ? `${s.title}. ` : ''}${s.html}` : s.t === 'show' ? `${s.prompt} ${s.frames.map((f) => `${f.note} ${f.ask?.q ?? ''}`).join(' ')} ${s.why}` : s.t === 'predict' ? `${s.why} ${s.walk ? proseOf(s.walk) : ''}` : s.t === 'ask' ? s.items.map((x) => `${x.q} ${x.a}`).join(' ') : s.t === 'quiz' ? `${s.q} ${s.options.map((o) => `${o.html} ${o.why}`).join(' ')}` : 'prompt' in s ? `${s.prompt} ${'why' in s ? s.why : ''}` : '');
const STYLE: [string, RegExp][] = [['em dash or en dash in prose', /[—]|\s–\s/], ['a phrase to avoid', /\b(delve|dive (in|into)|let's explore|in this lesson,? (we|you) will|simply put|it's important to note|leverag(e|ing)|seamless(ly)?|robust|powerful|under the hood|game.?changer|unlock the|supercharge|cutting.edge|at the end of the day|in today's)\b/i]];
for (const b of broken) if (!only.length || only.some((o) => b.file.startsWith(o) || b.file.startsWith(`problems/${o.slice(2)}`))) say(b.file, b.message);
const ids = new Set(lessons.map((l) => l.id)), lineIds = new Set(lines.map((l) => l.id));
for (const l of lines) { const have = lessons.filter((x) => x.line === l.id).map((x) => x.id.split('/')[1]).join(), listed = l.units.flatMap((u) => u.lessons).join(); if (have !== listed && (!only.length || only.includes(l.id))) say(`course ${l.id}`, `its units don't list its lessons in order.\n    lessons: ${have}\n    units:   ${listed}`); }
if (!only.length) {
  const written = JSON.parse(readFileSync('content/map.json', 'utf8')) as { routes: RouteDef[] };
  for (const r of written.routes) for (const s of [...spread(r.stages ? r.stages.flatMap((x) => x.stops) : r.stops), ...(r.knows ?? [])]) if (!ids.has(s) && !(s.endsWith('/*') && lineIds.has(s.slice(0, -2)))) say(`route ${r.id}`, `unknown stop ${s}`);
  /* The lines between courses: real courses, a reason for each, no circles, nobody left alone, and nothing the lessons contradict. */
  const tree = leans({ lines, links }), needs = new Map<string, number>();
  for (const x of links) { if (!lineIds.has(x.from) || !lineIds.has(x.to)) say('links', `unknown course in ${x.from} and ${x.to}`); if (!x.why?.endsWith('.')) say('links', `${x.from} and ${x.to} have no reason`); if (links.filter((y) => [x.from, x.to].every((e) => e === y.from || e === y.to)).length > 1) say('links', `${x.from} and ${x.to} are linked twice`); }
  for (const l of lines) { if (tree.up(l.id).has(l.id)) say(l.id, 'comes before itself'); if (!links.some((x) => x.from === l.id || x.to === l.id)) say(l.id, 'is linked to nothing'); }
  for (const l of lessons) for (const n of l.needs) { const a = n.split('/')[0]; if (a !== l.line) needs.set(`${a} ${l.line}`, (needs.get(`${a} ${l.line}`) ?? 0) + 1); }
  for (const [k, n] of needs) { const [a, b] = k.split(' '); if (n > 1 && !tree.up(b).has(a) && !tree.beside.get(b)!.includes(a)) say(b, `${n} lessons need ${a}, but the map doesn't link them`); if (tree.up(a).has(b)) say(b, `a lesson needs ${a}, which comes after it on the map`); }
}
/** Lessons in parts: one idea each, little text at a time, something to look at and something to do in every part. */
const count = (h: string) => strip(h.replace(/<pre[\s\S]*?<\/pre>/g, ' ').replace(/<table[\s\S]*?<\/table>/g, ' ')).split(/\s+/).filter(Boolean).length;
const LOOK = new Set(['see', 'anatomy', 'flow', 'nest', 'pic', 'show', 'demo', 'inspect', 'sim', 'design']), HANDS = new Set(['code', 'web', 'studio', 'term', 'chat', 'open', 'design']);
function parts(l: (typeof lessons)[number], did: typeof l.steps) {
  const end = l.checkpoint || l.capstone, list: { name: string; steps: typeof l.steps }[] = [];
  for (const s of l.steps) { const h = s.t === 'text' ? /^<h2[^>]*>([\s\S]*?)<\/h2>/.exec(s.html) : null; if (h || !list.length) list.push({ name: h ? h[1].replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&') : 'Start here', steps: [] }); list.at(-1)!.steps.push(s); }
  if (list.length < (end ? 2 : 3) || list.length > 8) say(l.id, `${list.length} parts: a lesson has 3 to 6 parts, each with a "## heading"`);
  for (const p of list) {
    if (p.name.length > 42) say(l.id, `the heading "${p.name}" is too long for the list of parts (42 characters at most)`);
    if (!p.steps.some((s) => !QUIET.has(s.t))) say(l.id, `nothing to do in the part "${p.name}"`);
    /* Under one heading there can be a few paragraphs. After that it needs a subheading, or something that isn't text. */
    let run = 0; for (const s of p.steps) if (s.t === 'text') for (const [k, piece] of s.html.split(/(?=<h3)/).entries()) { if (k || /^<h3/.test(piece)) run = 0; run += count(piece); if (run > 130) { say(s.id, `${run} words in a row in "${p.name}": put a "### subheading", a picture, an example or something to do in between (130 at most)`); run = 0; } } else if (s.t !== 'note') run = 0;
    for (const s of p.steps) if (s.t === 'text' || s.t === 'note') for (const m of s.html.matchAll(/<p>([\s\S]*?)<\/p>/g)) if (count(m[1]) > 65) say(s.id, `a paragraph of ${count(m[1])} words: "${strip(m[1]).slice(0, 50)}…" (65 at most)`);
    for (const s of p.steps) if (s.t === 'note' && s.kind !== 'deep' && count(s.html) > 150) say(s.id, `a box of ${count(s.html)} words (150 at most)`);
  }
  const blind = list.filter((p) => !p.steps.some((s) => LOOK.has(s.t) || (s.t === 'predict' && s.walk) || s.t === 'web' || s.t === 'studio')); if (!end && blind.length > list.length / 3) say(l.id, `nothing to look at in ${blind.map((p) => `"${p.name}"`).join(', ')}: most parts need a picture, code beside its result, or a walkthrough`);
  if (did.length < 4) say(l.id, `only ${did.length} things to do (4 to 8)`); if (new Set(did.map((s) => s.t)).size < 3) say(l.id, 'fewer than three different kinds of activity');
  if (!l.steps.some((s) => HANDS.has(s.t))) say(l.id, 'nothing to make or write: add a @web, @code, @term, @open or @chat'); if (!end && !l.steps.some((s) => LOOK.has(s.t) || (s.t === 'predict' && s.walk))) say(l.id, 'nothing to look at: add a @see, @anatomy, @flow, @nest, @walk or @viz');
  const fresh = l.steps.flatMap((s) => (s.t === 'words' ? s.items.filter((w) => !w.common) : [])).length; if (fresh > 7) say(l.id, `${fresh} new words in one lesson (7 at most): split it`);
  if (l.min > (end ? 45 : 22)) say(l.id, `${l.min} minutes is too long: split it`);
}
/** A lesson in a rebuilt course has to explain fully, not only be correct. */
function depth(l: (typeof lessons)[number]) {
  const did = l.steps.filter((s) => !QUIET.has(s.t)), acts = did.length; if (l.v) { parts(l, did); return acts; }
  const course = lines.find((x) => x.id === l.line);
  if ((process.env.DEEP || course?.deep) && !course?.later?.includes(l.id.split('/')[1]) && !l.checkpoint && !l.capstone) {
    const words = l.steps.map(proseOf).join(' ').split(/\s+/).filter(Boolean).length;
    if (words < 500) say(l.id, `only ${words} words of explanation: say how it works, in what order, and why it was made that way`);
    if (acts < 6) say(l.id, `only ${acts} things to do`);
    if (new Set(did.map((s) => s.t)).size < 4) say(l.id, 'fewer than four different kinds of activity');
    if (!l.steps.some((s) => s.t === 'show' || (s.t === 'predict' && s.walk))) say(l.id, 'nothing to step through: add a @walk, a @viz or "== step" lines in a @predict');
    if (!l.steps.some((s) => s.t === 'note' && s.kind !== 'deep')) say(l.id, 'no @rule or @why');
  }
  return acts;
}
/* --map stops after the structure: courses, routes and links between lessons. It takes seconds, so run it before every push. */
if (process.argv.includes('--map')) {
  for (const l of lessons) depth(l);
  for (const x of orderProblems({ lessons: lessons as Lesson[], lines, links, routes })) { const [at, ...rest] = x.split(' '); say(at, `${rest.join(' ')} before it's explained`); }
  for (const l of lessons) for (const n of l.needs) if (!ids.has(n)) say(l.id, `needs unknown lesson ${n}`);
  for (const p of projects) for (const n of p.needs) if (!ids.has(n)) say(p.id, `needs unknown lesson ${n}`);
  for (const p of problems) { if (p.lesson && !ids.has(p.lesson)) say(p.id, `unknown lesson ${p.lesson}`); if (!p.cases.length) say(p.id, 'no cases'); }
  for (const x of stale) say(x, 'no picture');
  for (const [k, v] of Object.entries(JSON.parse(readFileSync('content/sources.json', 'utf8')) as Record<string, string[][]>)) { if (!ids.has(k)) say(k, 'sources for a lesson that does not exist'); for (const [who, page, url] of v) if (!who || !page || !/^https:\/\/[^\s]+$/.test(url ?? '')) say(k, `a source is incomplete: ${page}`); if (new Set(v.map((x) => x[2])).size < v.length) say(k, 'the same source twice'); }
  console.log(bad.length ? `${bad.length} problems` : 'The map holds together.'); process.exit(bad.length ? 1 : 0);
}
for (const [k, l] of lessons.entries()) {
  if (!mine(k)) continue;
  if (only.length && !only.some((o) => l.id.startsWith(o))) continue;
  for (const n of l.needs) if (!ids.has(n)) say(l.id, `needs unknown lesson ${n}`);
  const acts = depth(l);
  if (acts < 3) say(l.id, `only ${acts} activities`);
  if (!l.steps.some((s) => s.t === 'ask')) say(l.id, 'no anticipated questions');
  if (!l.cards.length) say(l.id, 'no review cards');
  if (l.steps[0]?.t === 'ask') say(l.id, 'starts with questions');
  for (const [w, re] of STYLE) for (const s of l.steps) { const m = re.exec(proseOf(s)); if (m) say(s.id, `${w}: “…${proseOf(s).slice(Math.max(0, m.index - 30), m.index + 40).replace(/\s+/g, ' ')}…”`); }
  for (const s of l.steps) {
    const id = now = s.id;
    if (s.t === 'predict') { if (!s.why) say(id, 'no explanation'); if (s.options && !s.options.some((o) => clean(o) === clean(s.output))) say(id, 'the right answer is not among the options'); await output(id, s.lang, s.code, s.output, 'code'); if (s.walk) await walk(id, s.walk, true); }
    if (s.t === 'show') { await walk(id, s); if (stale.includes(id)) say(id, `no picture yet: run python3 scripts/frames.py ${l.id}`); }
    if (s.t === 'quiz' && s.options.some((o) => !o.why)) say(id, 'an option has no feedback');
    if (s.t === 'fill') { if (!s.blanks.length) say(id, 'no blanks'); for (let k = 0; k < Math.max(...s.blanks.map((b) => b.length)); k++) await output(id, s.lang, fillBlanks(s.code, s.blanks.map((b) => b[Math.min(k, b.length - 1)])), s.output, `filled code ${k + 1}`); }
    if (s.t === 'see' && !s.doc && s.output !== undefined && s.lang in R) await output(id, s.lang as Lang, s.panes[0].code, s.output ?? '', 'code');
    if (s.t === 'order' && s.lang !== 'text') await output(id, s.lang, s.lines.join('\n'), s.output, 'ordered code');
    if (s.t === 'code') await code(id, s);
    if (s.t === 'chat') chat(id, s);
    if (s.t === 'design' && !MISSIONS.some((m) => m.id === s.mission)) say(id, `unknown mission ${s.mission}`);
    if (s.t === 'sim' && !SIMS.has(s.name)) say(id, `unknown simulation ${s.name}`);
    if (s.t === 'spot') { if (!s.why) say(id, 'no explanation'); if (Object.keys(s.near).length < 1) say(id, 'mark at least one innocent line with "  ~~ why it is fine"'); }
    if (s.t === 'sort') { if (s.items.length < 4) say(id, 'needs at least 4 items'); if (new Set(s.items.map((x) => x.bucket)).size !== s.buckets.length) say(id, 'a bucket is never used'); }
    if (s.t === 'web' || s.t === 'studio') { if (!s.hints.length) say(id, 'no hints'); if (s.names.length < 2) say(id, 'needs at least two checks'); if (!s.why) say(id, 'no explanation'); if (new Set(s.names).size !== s.names.length) say(id, 'two checks share a name'); }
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
for (const [k, p] of projects.entries()) {
  if (!mine(k)) continue;
  if (only.length && !only.some((o) => o === p.id || `projects/${p.id}`.startsWith(o))) continue;
  if (!lineIds.has(p.line)) say(p.id, `unknown line ${p.line}`); for (const n of p.needs) if (!ids.has(n)) say(p.id, `needs unknown lesson ${n}`);
  for (const [w, re] of STYLE) for (const [i, m] of p.milestones.entries()) { const x = re.exec(strip(`${m.brief} ${m.why} ${m.hints.join(' ')}`)); if (x) say(`${p.id}#${i + 1}`, `${w}: "${x[0]}"`); }
  if (p.kind === 'capstone' && p.milestones.length < 4) say(p.id, 'a capstone needs at least four milestones'); for (const [i, m] of p.milestones.entries()) { if (!m.hints.length) say(`${p.id}#${i + 1}`, 'no hints'); if (!m.why) say(`${p.id}#${i + 1}`, 'no explanation'); }
  if (p.kind === 'portfolio') {
    if (p.subjects!.length < 5) say(p.id, 'a portfolio piece needs at least five subjects to choose from'); if (p.milestones.length < 5) say(p.id, 'a portfolio piece needs at least five stages');
    for (const [i, m] of p.milestones.entries()) { if (!m.fields!.some((f) => f.kind !== 'picture')) say(`${p.id}#${i + 1}`, 'nothing to write or link'); if (m.checks!.length < 3) say(`${p.id}#${i + 1}`, 'fewer than three lines in the bar'); for (const [w, re] of STYLE) { const x = re.exec(strip([...m.checks!.flatMap((c) => [c.text, c.why]), ...m.fields!.map((f) => `${f.label} ${f.help}`)].join(' '))); if (x) say(`${p.id}#${i + 1}`, `${w}: "${x[0]}"`); } }
    const heads = new Set(p.milestones.flatMap((m) => m.fields!.map((f) => f.head)).filter(Boolean)); if (heads.size < 5) say(p.id, `the case study only has ${heads.size} headings`); continue;
  }
  if (!(p.kit in R)) continue; const lang = p.kit as Lang; let before = p.files.main, tests = '';
  for (const [i, m] of p.milestones.entries()) { const id = `${p.id}#${i + 1}`; tests += `\n${m.tests}`; const go = (c: string, t: string) => { ran++; return R[lang].run({ lang, code: c, tests: t }); }; if (!m.solution.main) { say(id, 'no "== solution"'); break; }
    const pass = (r: Awaited<ReturnType<typeof go>>) => !r.error && r.checks.length > 0 && r.checks.every((x) => x.ok); const good = await go(m.solution.main, tests); if (good.error) say(id, `solution: ${good.error.message} (line ${good.error.line})`); else for (const c of good.checks.filter((x) => !x.ok)) say(id, `solution fails "${c.label}": got ${c.got}, want ${c.want}`); if (!good.error && !good.checks.length) say(id, 'no checks ran');
    if (pass(await go(before, m.tests))) say(id, 'the work from the milestone before already passes'); before = m.solution.main; }
}
for (const [k, p] of problems.entries()) {
  if (!mine(k)) continue;
  if (only.length && !only.includes('problems') && !only.includes(`p-${p.id}`)) continue;
  for (const [w, re] of STYLE) { const t = strip(`${p.title}. ${p.statement} ${p.hints.join(' ')} ${p.approach} ${p.pitfalls} ${p.followups.map((f) => `${f.q} ${f.a}`).join(' ')} ${p.show?.frames.map((f) => f.note).join(' ') ?? ''}`), m = re.exec(t); if (m) say(p.id, `${w}: “…${t.slice(Math.max(0, m.index - 30), m.index + 40)}…”`); }
  if (process.env.DEEP && !p.show) say(p.id, 'no "== draw" picture');
  const run = (lang: Lang, c: string) => { ran++; return R[lang].run({ lang, code: c, problem: { sig: p.sig, cmp: p.cmp, cases: p.cases } }); };
  if (!p.cases.length) { say(p.id, 'no cases: run python3 scripts/cases.py'); continue; }
  if (p.lesson && !ids.has(p.lesson)) say(p.id, `unknown lesson ${p.lesson}`);
  if (p.hints.length < 2) say(p.id, 'needs at least two hints'); if (p.show && stale.includes(p.show.id)) say(p.id, `no picture yet: run python3 scripts/frames.py p-${p.id}`);
  for (const [lang, c] of [['py', p.solution], ...Object.entries(p.src.also)] as [Lang, string][]) {
    const r = await run(lang, c); if (r.error) say(p.id, `${lang} solution: ${r.error.message}`); const f = r.cases?.find((x) => !x.ok); if (f || (r.cases?.length ?? 0) !== p.cases.length) say(p.id, `${lang} solution fails case ${f?.i}: ${JSON.stringify(f?.got ?? f?.error)?.slice(0, 120)}, want ${JSON.stringify(p.cases[f?.i ?? 0].out)?.slice(0, 120)}`);
  }
  const st = await run('py', starter(p.sig, 'py')); if (st.cases?.every((c) => c.ok)) say(p.id, 'the empty starter passes');
}
if (only.length && !ran && !bad.length) console.log(`${only.join(' ')}: no programs to run here (web exercises are checked by verify-web.ts). If you expected some, check the id, such as react/state.`);
console.log(bad.length ? `\n${bad.length} problems found in ${ran} runs` : `\nAll good: ${ran} programs run, nothing wrong.`);
process.exit(bad.length ? 1 : 0);
