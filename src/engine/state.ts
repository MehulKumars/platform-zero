import type { Card as Fsrs } from 'ts-fsrs';
import { reviveOwn, type OwnRoute } from './route.ts';
import type { Lang } from './types.ts';
export interface StepState { ok?: boolean; first?: boolean; tries: number; hints?: number; peeked?: boolean }
export interface ProblemState { solved?: string; unaided?: boolean; attempts: number; hints: number; peeked?: boolean; lang?: Lang; ms?: number }
export interface Saved {
  v: 1; started: string;
  steps: Record<string, StepState>; lessons: Record<string, string>; problems: Record<string, ProblemState>;
  cards: Record<string, Fsrs>; days: Record<string, number>; code: Record<string, string>; notes: Record<string, string>; drafts: Record<string, string>; marks: Record<string, string>; projects: Record<string, { step: number; done?: string; at?: string }>; missions: Record<string, string>;
  interviews: { at: string; problem: string; mins: number; score: number; solved: boolean }[];
  settings: { goal: number; route?: string; theme: 'auto' | 'light' | 'dark'; name: string; lang: Lang; font: number; text?: number; welcomed?: boolean; /** Routes you made yourself. */ own?: OwnRoute[] };
}
export const fresh = (today: string): Saved => ({ v: 1, started: today, steps: {}, lessons: {}, problems: {}, cards: {}, days: {}, code: {}, notes: {}, drafts: {}, marks: {}, projects: {}, missions: {}, interviews: [], settings: { goal: 4, theme: 'auto', name: '', lang: 'py', font: 15 } });

/** Lessons that now live in another course. Finished stays finished. */
const MOVED: Record<string, string> = { 'js/types': 'ts/types', 'js/unions': 'ts/unions', 'js/generics': 'ts/generics', 'ai/gradients': 'ml/gradients', 'ai/attention': 'ml/attention', 'work/shipping': 'ship/pipelines' };
const moved = <T>(r: Record<string, T>) => Object.fromEntries(Object.entries(r).map(([k, v]) => [MOVED[k] ?? k, v])) as Record<string, T>;
/** Accepts a saved or imported file only if its shape is right, and drops anything it doesn't recognise. */
export function revive(raw: unknown, today: string): Saved | null {
  if (!raw || typeof raw !== 'object' || (raw as Saved).v !== 1) return null;
  const base = fresh(today), r = raw as Record<string, unknown>;
  const rec = (x: unknown) => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, never>) : {});
  const s = { ...base.settings, ...rec(r.settings) } as Saved['settings'];
  if (![2, 3, 4, 5, 6, 7].includes(s.goal)) s.goal = 4;
  if (!['auto', 'light', 'dark'].includes(s.theme)) s.theme = 'auto';
  if (!['py', 'js', 'ts', 'go', 'cpp'].includes(s.lang)) s.lang = 'py';
  if (typeof s.font !== 'number' || s.font < 11 || s.font > 22) s.font = 15;
  s.name = String(s.name ?? '').slice(0, 40);
  if (s.own !== undefined) s.own = reviveOwn(s.own);
  const cards: Saved['cards'] = {};
  for (const [k, c] of Object.entries(rec(r.cards) as Record<string, Fsrs>)) { const due = new Date(c?.due), last = c?.last_review ? new Date(c.last_review) : undefined; if (!Number.isNaN(+due)) cards[k] = { ...c, due, last_review: last && !Number.isNaN(+last) ? last : undefined }; }
  const nums = Object.fromEntries(Object.entries(rec(r.days) as Record<string, number>).filter(([k, v]) => /^\d{4}-\d\d-\d\d$/.test(k) && typeof v === 'number' && v >= 0));
  return { ...base, started: typeof r.started === 'string' ? r.started : today, steps: rec(r.steps), lessons: moved(rec(r.lessons)), problems: rec(r.problems), cards, days: nums, code: rec(r.code), notes: rec(r.notes), drafts: rec(r.drafts), marks: rec(r.marks), projects: rec(r.projects), missions: rec(r.missions), interviews: Array.isArray(r.interviews) ? (r.interviews as Saved['interviews']) : [], settings: s };
}
