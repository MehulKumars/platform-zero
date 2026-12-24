import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { STORE_KEY } from '../brand.ts';
import { dayKey } from '../engine/dates.ts';
import { earn, grade, newCard, totalKm, type Grade } from '../engine/progress.ts';
import { fresh, revive, type ProblemState, type Saved, type StepState } from '../engine/state.ts';
import type { CardText, ContentIndex, Lesson, Problem, Project, SearchDoc } from '../engine/types.ts';

let state: Saved = (() => {
  try {
    return revive(JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null'), dayKey()) ?? fresh(dayKey());
  } catch {
    return fresh(dayKey());
  }
})();
const subs = new Set<() => void>();
let storageOk = true;
export const useStorageOk = () =>
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => storageOk,
  );
let timer: ReturnType<typeof setTimeout> | undefined;
const flush = () => {
  clearTimeout(timer);
  timer = undefined;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
    if (!storageOk) {
      storageOk = true;
      subs.forEach((x) => x());
    }
  } catch {
    if (storageOk) {
      storageOk = false;
      subs.forEach((x) => x());
    }
  }
};
export const get = () => state;
export function set(f: (s: Saved) => Saved) {
  const n = f(state);
  if (n === state) return;
  state = n;
  subs.forEach((x) => x());
  timer ??= setTimeout(flush, 250);
}
const pending = () => {
  if (timer) flush();
};
addEventListener('pagehide', pending);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pending();
});
// Another tab saved: take its version so two open tabs don't overwrite each other.
window.addEventListener('storage', (e) => {
  if (e.key !== STORE_KEY || !e.newValue) return;
  try {
    const s = revive(JSON.parse(e.newValue), dayKey());
    if (s) {
      state = s;
      subs.forEach((x) => x());
    }
  } catch {
    /* ignore a broken write */
  }
});
export const useStore = <T,>(sel: (s: Saved) => T): T =>
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => sel(state),
  );

export function gain(km: number) {
  if (km > 0) set((s) => earn(s, km, dayKey()));
}

export const setStep = (id: string, f: (s: StepState) => StepState) =>
  set((s) => ({ ...s, steps: { ...s.steps, [id]: f(s.steps[id] ?? { tries: 0 }) } }));
export const setProblem = (id: string, f: (p: ProblemState) => ProblemState) =>
  set((s) => ({ ...s, problems: { ...s.problems, [id]: f(s.problems[id] ?? { attempts: 0, hints: 0 }) } }));
export const setCode = (id: string, code: string | null) =>
  set((s) => {
    const c = { ...s.code };
    if (code === null) delete c[id];
    else c[id] = code;
    return { ...s, code: c };
  });
/** Work in progress that isn't code: a half-filled blank, a conversation, a terminal session. */
export function useDraft<T>(id: string, first: T): [T, (v: T | null) => void] {
  const raw = useStore((s) => s.drafts[id]);
  const v = useMemo(() => {
    if (raw === undefined) return first;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return first;
    }
  }, [raw, id]);
  return [
    v,
    (x) =>
      set((s) => {
        const d = { ...s.drafts };
        if (x === null) delete d[id];
        else d[id] = JSON.stringify(x);
        return { ...s, drafts: d };
      }),
  ];
}
export const setSettings = (p: Partial<Saved['settings']>) => set((s) => ({ ...s, settings: { ...s.settings, ...p } }));
export const addCards = (ids: string[]) =>
  set((s) => {
    const c = { ...s.cards };
    for (const id of ids) c[id] ??= newCard(new Date());
    return { ...s, cards: c };
  });
export const rate = (id: string, g: Grade) =>
  set((s) => (s.cards[id] ? { ...s, cards: { ...s.cards, [id]: grade(s.cards[id], g, new Date()) } } : s));
export const exportFile = () => new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' });
export function importText(t: string): boolean {
  try {
    const s = revive(JSON.parse(t), dayKey());
    if (!s) return false;
    set(() => s);
    flush();
    return true;
  } catch {
    return false;
  }
}
export const erase = () => {
  set(() => fresh(dayKey()));
  flush();
};
export { totalKm };

const cache = new Map<string, Promise<unknown>>();
function json<T>(path: string): Promise<T> {
  if (!cache.has(path))
    cache.set(
      path,
      fetch(new URL(`content/${path}.json`, document.baseURI))
        .then((r) => {
          if (!r.ok || !r.headers.get('content-type')?.includes('json')) throw new Error(r.ok || r.status === 404 ? 'missing' : 'offline');
          return r.json();
        })
        .catch((e) => {
          cache.delete(path);
          throw e;
        }),
    );
  return cache.get(path) as Promise<T>;
}
export const loadIndex = () => json<ContentIndex>('index');
export const loadLesson = (id: string) => json<Lesson>(id);
export const loadProblem = (id: string) => json<Problem>(`p/${id}`);
export const loadSearch = () => json<SearchDoc[]>('search');
export const loadCards = () => json<CardText>('cards');
export const loadProject = (id: string) => json<Project>(`j/${id}`);
export function useLoad<T>(f: () => Promise<T>, key: string): { data?: T; error?: string; retry: () => void } {
  const [r, setR] = useState<{ key: string; data?: T; error?: string }>({ key });
  const [n, setN] = useState(0);
  useEffect(() => {
    let live = true;
    f().then(
      (data) => live && setR({ key, data }),
      (e) => live && setR({ key, error: e.message === 'missing' ? 'missing' : 'offline' }),
    );
    return () => {
      live = false;
    };
  }, [key, n]);
  return {
    ...(r.key === key ? r : {}),
    retry: () => {
      setR({ key });
      setN(n + 1);
    },
  };
}

/* Changing page cross-fades, and a course's symbol travels from its card to the page it opens. Without support, or with less motion asked for, it just changes. */
const listeners = new Set<() => void>();
addEventListener('hashchange', () => {
  const tell = () => listeners.forEach((f) => f());
  if (
    !document.startViewTransition ||
    document.hidden ||
    !document.querySelector('[style*="view-transition-name"]') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return tell();
  const late = setTimeout(() => t.skipTransition(), 100), // A browser that is slow to draw must not hold the page back.
    t = document.startViewTransition(() => {
      clearTimeout(late);
      flushSync(tell);
    }),
    quiet = () => {};
  t.ready.catch(quiet);
  t.finished.catch(quiet);
});
export const useRoute = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => decodeURIComponent(location.hash.replace(/^#/, '')) || '/',
  );
export const go = (to: string) => {
  location.hash = to;
};

/** Going back returns to the place on the page you left. Going forward starts at the top.
 *  Every history entry gets a number, so a number we've seen before means a step back or forward. */
const places = new Map<number, number>();
let back = false,
  entry = 0,
  count = Date.now();
export const restoring = () => back;
history.scrollRestoration = 'manual';
addEventListener(
  'scroll',
  () => {
    places.set(entry, scrollY);
  },
  { passive: true },
);
export function settleScroll() {
  const seen = (history.state as { k?: number } | null)?.k;
  back = seen !== undefined && seen !== entry;
  entry = seen ?? ++count;
  if (seen === undefined) history.replaceState({ k: entry }, '');
  const y = back ? places.get(entry) : 0;
  if (!y) {
    scrollTo(0, 0);
    setTimeout(() => {
      back = false;
    }, 400);
    return;
  }
  const t0 = Date.now();
  const step = () => {
    scrollTo(0, y);
    if (Math.abs(scrollY - y) > 4 && Date.now() - t0 < 1500) requestAnimationFrame(step);
    else back = false;
  };
  step();
}
