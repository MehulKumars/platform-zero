import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { broken, loadContent } from './load-content.ts';
import { mark } from './glossary.ts';
import { QUIET, type ContentIndex, type SearchDoc } from '../src/engine/types.ts';
const { lines, routes, links, areas, lessons, problems, projects } = loadContent();
for (const b of broken) console.error(`  ✗ ${b.file}: ${b.message}`);
if (broken.length && process.env.CI) process.exit(1);
const OUT = 'public/content';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const text = (h: string) =>
  h
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
const search: SearchDoc[] = [];
const words = mark(lessons, lines);
for (const l of lessons) {
  mkdirSync(`${OUT}/${l.line}`, { recursive: true });
  writeFileSync(`${OUT}/${l.id}.json`, JSON.stringify(l));
  search.push({
    id: l.id,
    kind: 'lesson',
    title: l.title,
    text: `${l.goal} ${l.steps.map((s) => (s.t === 'text' ? text(s.html) : '')).join(' ')}`.slice(0, 900),
  });
  for (const s of l.steps)
    if (s.t === 'ask') for (const q of s.items) search.push({ id: l.id, kind: 'question', title: text(q.q), text: text(q.a).slice(0, 320) });
}
mkdirSync(`${OUT}/p`, { recursive: true });
for (const { src: _src, ...p } of problems) {
  writeFileSync(`${OUT}/p/${p.id}.json`, JSON.stringify(p));
  search.push({ id: p.id, kind: 'problem', title: p.title, text: text(p.statement).slice(0, 400) });
}
mkdirSync(`${OUT}/j`, { recursive: true });
for (const p of projects) {
  writeFileSync(`${OUT}/j/${p.id}.json`, JSON.stringify(p));
  search.push({ id: p.id, kind: 'project', title: p.title, text: `${p.pitch} ${p.skills.join(', ')}` });
}
const idx: ContentIndex = {
  lines,
  routes,
  links,
  areas,
  projects: projects.map((p) => ({
    id: p.id,
    kind: p.kind,
    title: p.title,
    pitch: p.pitch,
    line: p.line,
    kit: p.kit,
    level: p.level,
    hours: p.hours,
    skills: p.skills,
    milestones: p.milestones.length,
    ...(existsSync(`public/shots/${p.id}.webp`) ? { shot: true } : {}),
  })),
  built: new Date().toISOString().slice(0, 10),
  lessons: lessons.map(({ steps, cards: _c, ...m }) => ({ ...m, activities: steps.filter((s) => !QUIET.has(s.t)).length })),
  problems: problems.map((p) => ({ id: p.id, title: p.title, pattern: p.pattern, level: p.level, core: p.core, lesson: p.lesson })),
  cards: lessons.flatMap((l) => l.cards.map((c) => ({ id: c.id, lesson: l.id }))),
};
writeFileSync(`${OUT}/index.json`, JSON.stringify(idx));
writeFileSync(`${OUT}/words.json`, JSON.stringify(Object.fromEntries([...words].map(([f, e]) => [f, [e.word, e.html, e.lesson, e.title]]))));
/* Loaded only when they're needed: the search text, and the words on the review cards. */
writeFileSync(`${OUT}/search.json`, JSON.stringify(search));
writeFileSync(
  `${OUT}/cards.json`,
  JSON.stringify(Object.fromEntries(lessons.flatMap((l) => l.cards.map((c) => [c.id, [c.front, c.back]])))),
);
const acts = lessons
  .flatMap((l) => l.steps)
  .reduce<Record<string, number>>((m, s) => {
    m[s.t] = (m[s.t] ?? 0) + 1;
    return m;
  }, {});
console.log(`${lessons.length} lessons, ${problems.length} problems, ${projects.length} projects, ${idx.cards.length} cards`, acts);
