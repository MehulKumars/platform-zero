/** The words lessons teach with "@word". Other lessons get dots under them, and a tap shows what they mean. */
import type { Lesson } from '../src/engine/types.ts';
export interface Entry { word: string; html: string; lesson: string; title: string; common?: boolean }
export function glossary(lessons: Lesson[]) {
  const all = new Map<string, Entry>();
  for (const l of lessons) for (const s of l.steps) if (s.t === 'words') for (const w of s.items) for (const f of w.forms) if (!all.has(f.toLowerCase())) all.set(f.toLowerCase(), { word: w.word, html: w.html, lesson: l.id, title: l.title, ...(w.common ? { common: true } : {}) });
  return all;
}
const quote = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const matcher = (words: string[]) => new RegExp(`(?<![\\w-])(${[...words].sort((a, b) => b.length - a.length).map(quote).join('|')})(?![\\w-])`, 'gi');
/** Marks the first time a lesson uses a word that another lesson taught. Headings, links, code and bold text stay as they are. */
export function mark(lessons: Lesson[]) {
  const all = glossary(lessons), words = [...all].filter(([, e]) => !e.common).map(([f]) => f); if (!words.length) return all; const re = matcher(words);
  for (const l of lessons) {
    const seen = new Set<string>();
    for (const s of l.steps) {
      if (s.t !== 'text' && s.t !== 'note') continue; let skip = 0;
      s.html = s.html.replace(/<(\/?)(\w+)[^>]*>|[^<]+/g, (part, end: string | undefined, tag: string | undefined) => {
        if (tag) { if (/^(a|code|pre|h\d|strong|b|button|math|th)$/i.test(tag)) skip += end ? -1 : 1; return part; }
        return skip > 0 ? part : part.replace(re, (w) => { const e = all.get(w.toLowerCase())!; if (e.lesson === l.id || seen.has(e.word)) return w; seen.add(e.word); return `<button type="button" class="gloss" data-w="${w.toLowerCase()}">${w}</button>`; });
      });
    }
  }
  return all;
}
