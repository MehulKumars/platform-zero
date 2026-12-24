import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { parseLesson, parseProblem, parseProject, type ProblemSource } from '../src/engine/parse.ts';
import type { Lesson, LineDef, Problem, RouteDef } from '../src/engine/types.ts';
import { highlight, md } from './highlight.ts';
const read = (p: string) => readFileSync(p, 'utf8');
export function loadContent() {
  const { lines, routes, areas } = JSON.parse(read('content/map.json')) as { lines: LineDef[]; routes: RouteDef[]; areas: { id: string; name: string; about: string }[] };
  const projects = (existsSync('content/projects') ? readdirSync('content/projects') : []).filter((f) => f.endsWith('.md')).sort().map((f) => parseProject(read(`content/projects/${f}`), `content/projects/${f}`, f.slice(0, -3), md));
  const lessons: Lesson[] = [];
  for (const l of lines) { if (!existsSync(`content/${l.id}`)) continue; readdirSync(`content/${l.id}`).filter((f) => f.endsWith('.md')).sort().forEach((f, i) => lessons.push(parseLesson(read(`content/${l.id}/${f}`), `content/${l.id}/${f}`, `${l.id}/${f.replace(/^\d+-|\.md$/g, '')}`, l.id, i + 1, md, highlight))); }
  const problems: (Problem & { src: ProblemSource })[] = [];
  if (existsSync('content/problems')) for (const f of readdirSync('content/problems').filter((x) => x.endsWith('.md')).sort()) {
    const id = f.slice(0, -3), src = parseProblem(read(`content/problems/${f}`), `content/problems/${f}`, id, md), cp = `content/cases/${id}.json`;
    const cases = existsSync(cp) ? JSON.parse(read(cp)) : [];
    problems.push({ ...src.problem, examples: src.problem.examples.map((e, i) => ({ ...e, out: cases[i]?.out ?? e.out })), cases, src });
  }
  return { lines, routes, areas, lessons, problems, projects };
}
