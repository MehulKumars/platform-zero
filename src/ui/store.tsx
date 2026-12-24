import { useEffect, useState, useSyncExternalStore } from 'react';
import { STORE_KEY } from '../brand.ts';
import { dayKey } from '../engine/dates.ts';
import { earn, grade, newCard, totalKm, type Grade } from '../engine/progress.ts';
import { fresh, revive, type ProblemState, type Saved, type StepState } from '../engine/state.ts';
import type { ContentIndex, Lesson, Problem } from '../engine/types.ts';

let state: Saved = (() => { try { return revive(JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null'), dayKey()) ?? fresh(dayKey()); } catch { return fresh(dayKey()); } })();
const subs = new Set<() => void>();
export let storageOk = true;
let timer: ReturnType<typeof setTimeout> | undefined;
const flush = () => { clearTimeout(timer); timer = undefined; try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); storageOk = true; } catch { storageOk = false; } };
export const get = () => state;
export function set(f: (s: Saved) => Saved) { const n = f(state); if (n === state) return; state = n; subs.forEach((x) => x()); timer ??= setTimeout(flush, 250); }
const pending = () => { if (timer) flush(); };
addEventListener('pagehide', pending); document.addEventListener('visibilitychange', () => { if (document.hidden) pending(); });
// Another tab saved: take its version so two open tabs don't overwrite each other.
window.addEventListener('storage', (e) => { if (e.key !== STORE_KEY || !e.newValue) return; try { const s = revive(JSON.parse(e.newValue), dayKey()); if (s) { state = s; subs.forEach((x) => x()); } } catch { /* ignore a broken write */ } });
export const useStore = <T,>(sel: (s: Saved) => T): T => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => sel(state));

type Ping = { km: number; text: string; n: number };
let ping: Ping | null = null; const pings = new Set<() => void>();
export const usePing = () => useSyncExternalStore((f) => { pings.add(f); return () => pings.delete(f); }, () => ping);
export function gain(km: number, text: string) { if (km <= 0) return; set((s) => earn(s, km, dayKey())); ping = { km, text, n: (ping?.n ?? 0) + 1 }; pings.forEach((f) => f()); }

export const setStep = (id: string, f: (s: StepState) => StepState) => set((s) => ({ ...s, steps: { ...s.steps, [id]: f(s.steps[id] ?? { tries: 0 }) } }));
export const setProblem = (id: string, f: (p: ProblemState) => ProblemState) => set((s) => ({ ...s, problems: { ...s.problems, [id]: f(s.problems[id] ?? { attempts: 0, hints: 0 }) } }));
export const setCode = (id: string, code: string | null) => set((s) => { const c = { ...s.code }; if (code === null) delete c[id]; else c[id] = code; return { ...s, code: c }; });
export const setSettings = (p: Partial<Saved['settings']>) => set((s) => ({ ...s, settings: { ...s.settings, ...p } }));
export const addCards = (ids: string[]) => set((s) => { const c = { ...s.cards }; for (const id of ids) c[id] ??= newCard(new Date()); return { ...s, cards: c }; });
export const rate = (id: string, g: Grade) => set((s) => (s.cards[id] ? { ...s, cards: { ...s.cards, [id]: grade(s.cards[id], g, new Date()) } } : s));
export const exportFile = () => new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' });
export function importText(t: string): boolean { try { const s = revive(JSON.parse(t), dayKey()); if (!s) return false; set(() => s); flush(); return true; } catch { return false; } }
export const erase = () => { set(() => fresh(dayKey())); flush(); };
export { totalKm };

const cache = new Map<string, Promise<unknown>>();
function json<T>(path: string): Promise<T> {
  if (!cache.has(path)) cache.set(path, fetch(new URL(`content/${path}.json`, document.baseURI)).then((r) => { if (!r.ok || !r.headers.get('content-type')?.includes('json')) throw new Error(r.ok || r.status === 404 ? 'missing' : 'offline'); return r.json(); }).catch((e) => { cache.delete(path); throw e; }));
  return cache.get(path) as Promise<T>;
}
export const loadIndex = () => json<ContentIndex>('index');
export const loadLesson = (id: string) => json<Lesson>(id);
export const loadProblem = (id: string) => json<Problem>(`p/${id}`);
export function useLoad<T>(f: () => Promise<T>, key: string): { data?: T; error?: string; retry: () => void } {
  const [r, setR] = useState<{ key: string; data?: T; error?: string }>({ key }); const [n, setN] = useState(0);
  useEffect(() => { let live = true; f().then((data) => live && setR({ key, data }), (e) => live && setR({ key, error: e.message === 'missing' ? 'missing' : 'offline' })); return () => { live = false; }; }, [key, n]);
  return { ...(r.key === key ? r : {}), retry: () => { setR({ key }); setN(n + 1); } };
}

export const useRoute = () => useSyncExternalStore((f) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, () => decodeURIComponent(location.hash.replace(/^#/, '')) || '/');
export const go = (to: string) => { location.hash = to; };
