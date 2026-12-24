import type { Lang } from '../engine/types.ts';
import type { Progress, RunRequest, RunResult } from './protocol.ts';

/** How long code may run before it's stopped, not counting the first download and compiling. */
const LIMIT: Record<Lang, number> = { py: 12000, js: 8000, ts: 15000, sql: 8000, go: 30000, cpp: 40000 };
interface Slot { w: Worker; busy?: { id: number; done: (r: RunResult) => void; timer?: ReturnType<typeof setTimeout>; onProgress?: Progress } }
const slots = new Map<string, Slot>();
const group = (l: Lang) => (l === 'js' || l === 'ts' ? 'web' : l);
let nextId = 1;

function open(l: Lang): Slot {
  const k = group(l), have = slots.get(k); if (have) return have;
  const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module', name: document.baseURI.replace(/[#?].*$/, '').replace(/[^/]*$/, '') });
  const s: Slot = { w }; slots.set(k, s);
  w.onmessage = (e) => {
    const b = s.busy; if (!b) return;
    if (e.data.t === 'progress') { b.onProgress?.(e.data.msg, e.data.frac); arm(s, l); }
    if (e.data.t === 'done' && e.data.id === b.id) { clearTimeout(b.timer); s.busy = undefined; b.done(e.data.r); }
  };
  w.onerror = (e) => fail(l, `The ${l} runner stopped: ${e.message || 'unknown reason'}. Try again.`, 'internal');
  return s;
}
function arm(s: Slot, l: Lang) { const b = s.busy!; clearTimeout(b.timer); b.timer = setTimeout(() => fail(l, 'Stopped: this ran for too long. Look for a loop that never ends, or a slow approach.', 'timeout'), LIMIT[l]); }
function fail(l: Lang, message: string, kind: 'timeout' | 'internal') { const k = group(l), s = slots.get(k); if (!s) return; s.w.terminate(); slots.delete(k); clearTimeout(s.busy?.timer); s.busy?.done({ stdout: '', checks: [], ms: 0, error: { kind, message } }); }

export function run(req: RunRequest & { traceCase?: number }, onProgress?: Progress): Promise<RunResult> {
  const s = open(req.lang);
  if (s.busy) { stop(req.lang); return run(req, onProgress); }
  return new Promise((done) => {
    const id = nextId++; s.busy = { id, done, onProgress };
    // The first run includes a download, so the clock starts generously and tightens on each progress message.
    s.busy.timer = setTimeout(() => fail(req.lang, 'Stopped: this ran for too long. Look for a loop that never ends, or a slow approach.', 'timeout'), LIMIT[req.lang] + 60000 * (warmed.has(group(req.lang)) ? 0 : 1));
    s.w.postMessage({ id, req });
  }).then((r) => { if ((r as RunResult).error?.kind !== 'internal' && (r as RunResult).error?.kind !== 'timeout') warmed.add(group(req.lang)); else warmed.delete(group(req.lang)); return r as RunResult; });
}
const warmed = new Set<string>();
export function stop(l: Lang) { fail(l, 'Stopped.', 'timeout'); warmed.delete(group(l)); }
