import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { parseLesson, parseProblem, parseProject, type ProblemSource } from '../src/engine/parse.ts';
import { complete, spread } from '../src/engine/route.ts';
import type { Lesson, LessonMeta, LineDef, LinkDef, Problem, RouteDef } from '../src/engine/types.ts';
import { highlight, md } from './highlight.ts';
import { createHash } from 'node:crypto';
import type { ShowStep } from '../src/engine/types.ts';
import { plain, tells, type Frame } from '../src/engine/walk.ts';
/** Pictures are drawn by scripts/frames.py and kept beside the lessons, so building needs no Python. */
export const drawHash = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 16);
export const stale: string[] = [];
function pictures(name: string, shows: ShowStep[]) { if (!shows.length) return; const p = `content/viz/${name}.json`, have = existsSync(p) ? (JSON.parse(read(p)) as Record<string, Frame[]>) : {}; for (const s of shows) { const f = have[drawHash(s.draw!)]; if (f) s.frames = f.map((x) => ({ ...x, note: md(x.note), ...(x.ask && tells(x.note, x.ask.o[0]) ? { veil: true } : {}), ...(x.ask ? { ask: { q: plain(x.ask.q), o: x.ask.o.map(plain) } } : {}) })); else stale.push(s.id); } }
const read = (p: string) => readFileSync(p, 'utf8');
/** One broken file shouldn't stop someone working on another, so problems are collected and reported by name. */
export const broken: { file: string; message: string }[] = [];
const safe = <T,>(file: string, f: () => T): T[] => { try { return [f()]; } catch (e) { broken.push({ file, message: (e as Error).message }); return []; } };
/** With a list of id prefixes, only those are read in full. The rest are names, which is all a check of a few lessons needs. */
export function loadContent(only: string[] = []) {
  const want = (id: string) => !only.length || only.some((o) => id.startsWith(o));
  broken.length = 0; stale.length = 0;
  const { lines, routes, links, areas } = JSON.parse(read('content/map.json')) as { lines: LineDef[]; routes: RouteDef[]; links: LinkDef[]; areas: { id: string; name: string; about: string }[] };
  const projects = (existsSync('content/projects') ? readdirSync('content/projects') : []).filter((f) => f.endsWith('.md') && (want(`projects/${f.slice(0, -3)}`) || want(f.slice(0, -3)))).sort().flatMap((f) => safe(`projects/${f}`, () => parseProject(read(`content/projects/${f}`), `content/projects/${f}`, f.slice(0, -3), md)));
  const lessons: Lesson[] = [];
  for (const l of lines) { if (!existsSync(`content/${l.id}`)) continue; readdirSync(`content/${l.id}`).filter((f) => f.endsWith('.md')).sort().forEach((f, i) => lessons.push(...(want(`${l.id}/${f.replace(/^\d+-|\.md$/g, '')}`) ? safe(`${l.id}/${f.replace(/^\d+-|\.md$/g, '')}`, () => parseLesson(read(`content/${l.id}/${f}`), `content/${l.id}/${f}`, `${l.id}/${f.replace(/^\d+-|\.md$/g, '')}`, l.id, i + 1, md, highlight)) : [{ id: `${l.id}/${f.replace(/^\d+-|\.md$/g, '')}`, line: l.id, title: '', goal: '', min: 0, n: i + 1, needs: [], capstone: false, steps: [], cards: [] } as Lesson]))); }
  /* A course that was rebuilt gets new step names, so half-finished answers to old exercises can't mark new ones as done. */
  const rebuilt = new Set(lines.filter((l) => l.deep).map((l) => l.id)); for (const l of lessons) if (l.v || rebuilt.has(l.line)) { const n = l.v ? '#3' : '#2'; for (const s of l.steps) { s.id = s.id.replace('#', n); if (s.t === 'predict' && s.walk) s.walk.id = s.walk.id.replace('#', n); } }
  /* Before the first part heading there's only the title of the lesson above a subheading, so it counts as a level higher. */
  for (const l of lessons) for (const s of l.steps) { if (s.t !== 'text') continue; if (/^<h2/.test(s.html)) break; s.html = s.html.replaceAll('<h3>', '<h3 aria-level="2">'); }
  const sources = JSON.parse(read('content/sources.json')) as Record<string, [string, string, string][]>;
  for (const l of lessons) if (sources[l.id]) l.sources = sources[l.id];
  for (const l of lessons) pictures(l.id.replace('/', '-'), l.steps.filter((s): s is ShowStep => s.t === 'show' && s.from === 'viz'));
  const problems: (Problem & { src: ProblemSource })[] = [];
  if (existsSync('content/problems')) for (const f of readdirSync('content/problems').filter((x) => x.endsWith('.md') && (want('problems') || want(`p-${x.slice(0, -3)}`))).sort()) {
    const id = f.slice(0, -3), src = parseProblem(read(`content/problems/${f}`), `content/problems/${f}`, id, md, highlight), cp = `content/cases/${id}.json`;
    const cases = existsSync(cp) ? JSON.parse(read(cp)) : [];
    if (src.problem.show) pictures(`p-${id}`, [src.problem.show]);
    problems.push({ ...src.problem, examples: src.problem.examples.map((e, i) => ({ ...e, out: cases[i]?.out ?? e.out })), cases, src });
  }
  /* A route is written down short. Whatever its lessons need goes in here, in front of them, so its length is the real one. */
  for (const r of routes) { r.stops = spread(r.stages ? r.stages.flatMap((s) => s.stops) : r.stops); if (!only.length) r.stops = complete(r, lessons as unknown as LessonMeta[]); }
  return { lines, routes, links, areas, lessons, problems, projects };
}
