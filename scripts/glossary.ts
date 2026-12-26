/** The words lessons teach with "@word". Other lessons get dots under them, and a tap shows what they mean. */
import type { Lesson, LineDef } from '../src/engine/types.ts';
export interface Entry { word: string; html: string; lesson: string; title: string; common?: boolean }
export function glossary(lessons: Lesson[]) {
  const all = new Map<string, Entry>();
  for (const l of lessons) for (const s of l.steps) if (s.t === 'words') for (const w of s.items) for (const f of w.forms) if (!all.has(f.toLowerCase())) all.set(f.toLowerCase(), { word: w.word, html: w.html, lesson: l.id, title: l.title, ...(w.common ? { common: true } : {}) });
  return all;
}
const quote = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const matcher = (words: string[]) => new RegExp(`(?<![\\w-])(${[...words].sort((a, b) => b.length - a.length).map(quote).join('|')})(?![\\w-])`, 'gi');
/** Marks the first time a lesson uses a word that an earlier lesson taught. Not a word this lesson explains itself, which may mean something else here,
 *  and not the first words of another course: whoever builds a server knows what a function is. Headings, links, code and bold text stay as they are. */
export function mark(lessons: Lesson[], lines: LineDef[]) {
  const all = glossary(lessons), words = [...all].filter(([, e]) => !e.common).map(([f]) => f); if (!words.length) return all; const re = matcher(words);
  const basic = new Set(lines.flatMap((l) => l.units.slice(0, 2).flatMap((u) => u.lessons.map((s) => `${l.id}/${s}`))));
  for (const l of lessons) {
    const seen = new Set<string>(), own = l.steps.map((s) => ('html' in s ? s.html : '')).join(' ').match(/<strong>[\s\S]*?<\/strong>/g)?.join(' ').toLowerCase() ?? '';
    for (const s of l.steps) {
      if (s.t !== 'text' && s.t !== 'note') continue; let skip = 0;
      s.html = s.html.replace(/<(\/?)(\w+)[^>]*>|[^<]+/g, (part, end: string | undefined, tag: string | undefined) => {
        if (tag) { if (/^(a|code|pre|h\d|strong|b|button|math|th)$/i.test(tag)) skip += end ? -1 : 1; return part; }
        return skip > 0 ? part : part.replace(re, (w) => { const e = all.get(w.toLowerCase())!; if (e.lesson === l.id || seen.has(e.word) || own.includes(e.word.toLowerCase()) || (basic.has(e.lesson) && e.lesson.split('/')[0] !== l.line)) return w; seen.add(e.word); return `<span role="button" tabindex="0" class="gloss" data-w="${w.toLowerCase()}">${w}</span>`; });
      });
    }
  }
  return all;
}
