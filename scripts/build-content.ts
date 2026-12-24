import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { loadContent } from './load-content.ts';
import type { ContentIndex, SearchDoc } from '../src/engine/types.ts';
const { lines, routes, lessons, problems } = loadContent();
const OUT = 'public/content'; rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
const text = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
const search: SearchDoc[] = [];
for (const l of lessons) {
  mkdirSync(`${OUT}/${l.line}`, { recursive: true }); writeFileSync(`${OUT}/${l.id}.json`, JSON.stringify(l));
  search.push({ id: l.id, kind: 'lesson', title: l.title, text: `${l.goal} ${l.steps.map((s) => (s.t === 'text' ? text(s.html) : '')).join(' ')}`.slice(0, 900) });
  for (const s of l.steps) if (s.t === 'ask') for (const q of s.items) search.push({ id: l.id, kind: 'question', title: q.q, text: text(q.a).slice(0, 320) });
}
mkdirSync(`${OUT}/p`, { recursive: true });
for (const { src: _src, ...p } of problems) { writeFileSync(`${OUT}/p/${p.id}.json`, JSON.stringify(p)); search.push({ id: p.id, kind: 'problem', title: p.title, text: text(p.statement).slice(0, 400) }); }
const idx: ContentIndex = {
  lines, routes, search, built: new Date().toISOString().slice(0, 10),
  lessons: lessons.map(({ steps, cards: _c, ...m }) => ({ ...m, activities: steps.filter((s) => s.t !== 'text' && s.t !== 'ask').length })),
  problems: problems.map((p) => ({ id: p.id, title: p.title, pattern: p.pattern, level: p.level, core: p.core, lesson: p.lesson })),
  cards: lessons.flatMap((l) => l.cards.map((c) => ({ ...c, lesson: l.id }))),
};
writeFileSync(`${OUT}/index.json`, JSON.stringify(idx));
const acts = lessons.flatMap((l) => l.steps).reduce<Record<string, number>>((m, s) => { m[s.t] = (m[s.t] ?? 0) + 1; return m; }, {});
console.log(`${lessons.length} lessons, ${problems.length} problems, ${idx.cards.length} cards`, acts);
