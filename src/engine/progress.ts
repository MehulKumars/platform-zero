import { createEmptyCard, fsrs, Rating, State, type Card, type Grade } from 'ts-fsrs';
import type { ContentIndex, LessonMeta, ProblemMeta, RouteDef } from './types.ts';
import type { Saved } from './state.ts';
import { addDays, dayKey, weekDays, weekOf } from './dates.ts';

/** Kilometres. First-time work and due recall count. Repeating something easy never does. */
export const KM = { quiz: 1, build: 3, code: 5, lesson: 10, problem: { 1: 10, 2: 20, 3: 30 }, recall: 2, mission: 15, interview: 15 } as const;
/** A day counts towards the week once this much has been done: about one activity-packed quarter of an hour. */
export const ACTIVE_KM = 10;

export const earn = (s: Saved, km: number, today: string): Saved => (km > 0 ? { ...s, days: { ...s.days, [today]: (s.days[today] ?? 0) + km } } : s);
export const totalKm = (s: Saved) => Object.values(s.days).reduce((a, b) => a + b, 0);
export const active = (s: Saved, day: string) => (s.days[day] ?? 0) >= ACTIVE_KM;

/** Weeks kept in a row. The current week only adds to it, and never breaks it before it's over. */
export function weeksKept(s: Saved, today: string): number {
  const kept = (monday: string) => weekDays(monday).filter((d) => active(s, d)).length >= s.settings.goal;
  let w = weekOf(today), n = kept(w) ? 1 : 0;
  for (w = addDays(w, -7); kept(w); w = addDays(w, -7)) n++;
  return n;
}
export const thisWeek = (s: Saved, today: string) => weekDays(today).map((day) => ({ day, on: active(s, day), km: s.days[day] ?? 0, today: day === today, past: day < today }));

const scheduler = fsrs({ enable_fuzz: true, request_retention: 0.9, maximum_interval: 365 });
export const newCard = (now: Date): Card => createEmptyCard(new Date(+now + 20 * 3600e3));
export const grade = (c: Card, g: Grade, now: Date): Card => scheduler.next(c, now, g).card;
export { Rating, State, type Card, type Grade };
export const due = (s: Saved, now: Date): string[] => Object.entries(s.cards).filter(([, c]) => +new Date(c.due) <= +now).sort((a, b) => +new Date(a[1].due) - +new Date(b[1].due)).map(([k]) => k);
/** Mixes sources so neighbours come from different lessons: interleaving, which beats doing one topic at a time. */
export function interleave(ids: string[]): string[] {
  const by = new Map<string, string[]>(); for (const id of ids) { const k = id.split('#')[0]; by.set(k, [...(by.get(k) ?? []), id]); }
  const out: string[] = []; let last = '';
  while (out.length < ids.length) { const next = [...by].filter(([, v]) => v.length).sort((a, b) => (a[0] === last ? 1 : 0) - (b[0] === last ? 1 : 0) || b[1].length - a[1].length)[0]; out.push(next[1].shift()!); last = next[0]; }
  return out;
}

export type Station = 'new' | 'open' | 'done' | 'solid';
/** Solid means every card from the lesson has survived long enough to be expected back in three weeks or more. */
export function station(s: Saved, id: string, cardIds: string[]): Station {
  if (!s.lessons[id]) return Object.keys(s.steps).some((k) => k.startsWith(id + '#')) ? 'open' : 'new';
  const cs = cardIds.map((c) => s.cards[c]);
  return cs.length > 0 && cs.every((c) => c && c.state === State.Review && c.stability >= 21) ? 'solid' : 'done';
}

export function stops(r: RouteDef, idx: ContentIndex): LessonMeta[] {
  /* A lesson can be named early and come again with its whole course. It counts once, where it was first. */
  return [...new Set(r.stops.flatMap((x) => (x.endsWith('/*') ? idx.lessons.filter((l) => l.line === x.slice(0, -2)) : idx.lessons.filter((l) => l.id === x))))];
}
/** The next lesson on the route: the first unfinished one whose prerequisites are done, or the missing prerequisite itself. */
export function nextLesson(s: Saved, idx: ContentIndex, route?: RouteDef): LessonMeta | undefined {
  /* On a route, only what's on it can hold you up. What it leaves out is something you know, or chose to skip. */
  const list = route ? stops(route, idx) : idx.lessons, on = new Set(list.map((l) => l.id)), ready = (s: Saved, l: LessonMeta) => l.needs.every((n) => s.lessons[n] || !on.has(n));
  const open = list.find((l) => !s.lessons[l.id] && Object.keys(s.steps).some((k) => k.startsWith(l.id + '#')) && ready(s, l));
  const first = list.find((l) => !s.lessons[l.id]);
  if (open) return open;
  if (!first || ready(s, first)) return first;
  const seen = new Set<string>();
  const missing = (l: LessonMeta): LessonMeta => { if (seen.has(l.id)) return l; seen.add(l.id); const n = l.needs.find((x) => !s.lessons[x] && on.has(x)); const m = n && idx.lessons.find((x) => x.id === n); return m ? missing(m) : l; };
  return missing(first);
}
/** The problem to try next: its lesson is done, it's easier before harder, and it isn't the pattern you did last. */
export function nextProblem(s: Saved, idx: ContentIndex): ProblemMeta | undefined {
  const lastPattern = idx.problems.filter((p) => s.problems[p.id]?.solved).sort((a, b) => (s.problems[a.id].solved! < s.problems[b.id].solved! ? 1 : -1))[0]?.pattern;
  const open = idx.problems.filter((p) => !s.problems[p.id]?.solved && p.lesson && s.lessons[p.lesson]);
  return open.sort((a, b) => p2(a) - p2(b))[0];
  function p2(p: ProblemMeta) { return p.level * 10 + (p.core ? 0 : 4) + (p.pattern === lastPattern ? 12 : 0); }
}
export interface Departure { kind: 'review' | 'lesson' | 'problem'; title: string; to: string; mins: number; line?: string; detail: string }
export function departures(s: Saved, idx: ContentIndex, now: Date): Departure[] {
  const out: Departure[] = [], n = due(s, now).length, route = idx.routes.find((r) => r.id === s.settings.route);
  if (n) out.push({ kind: 'review', title: 'Review what you learned', to: '/review', mins: Math.max(2, Math.ceil(Math.min(n, 20) * 0.5)), detail: `${n} ${n === 1 ? 'card is' : 'cards are'} due` });
  const l = nextLesson(s, idx, route); if (l) out.push({ kind: 'lesson', title: l.title, to: `/learn/${l.id}`, mins: l.min, line: l.line, detail: l.goal });
  const p = nextProblem(s, idx); if (p) out.push({ kind: 'problem', title: p.title, to: `/problem/${p.id}`, mins: p.level * 12, line: 'dsa', detail: ['', 'Easy', 'Medium', 'Hard'][p.level] });
  return out;
}
export const today = () => dayKey();
