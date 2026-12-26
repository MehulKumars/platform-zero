import type { Cmp, Lang, ProblemCase, Sig } from '../engine/types.ts';
export interface Check { label: string; ok: boolean; got?: string; want?: string }
export interface CaseResult { i: number; ok: boolean; got?: unknown; ms?: number; error?: string }
export interface TraceFrame { line: number; fn: string; vars: [string, TraceVal][]; out: number; event: 'line' | 'return' | 'exception' }
export type TraceVal = { k: 'v'; s: string } | { k: 'l'; items: string[]; more: number; kind: string } | { k: 'd'; items: [string, string][]; more: number };
export interface Table { cols: string[]; rows: (string | number | null)[][] }
export interface RunRequest {
  lang: Lang; code: string; tests?: string; seed?: string; trace?: boolean;
  problem?: { sig: Sig; cmp: Cmp; cases: ProblemCase[] };
}
export interface RunResult { stdout: string; error?: { message: string; line?: number; kind: 'compile' | 'runtime' | 'timeout' | 'internal' }; checks: Check[]; cases?: CaseResult[]; trace?: TraceFrame[]; tables?: Table[]; ms: number }
/** What a program showed. SQL answers with tables, everything else with text. The page and the checker both use this, so they can't disagree about a right answer. */
export const shown = (r: RunResult) => (r.tables?.length ? r.tables.map((t) => t.rows.map((x) => x.map((v) => (v === null ? 'NULL' : v)).join(' | ')).join('\n')).join('\n') : r.stdout);
export type Progress = (msg: string, frac?: number) => void;
export interface Runner { run(req: RunRequest): Promise<RunResult> }
export const MARK = '\u0001';

/** Pulls marked JSON records (checks and case results) out of a program's stdout. */
export function splitMarked(raw: string): { stdout: string; recs: Record<string, unknown>[] } {
  const recs: Record<string, unknown>[] = [];
  let stdout = '';
  for (const line of raw.split('\n')) {
    const at = line.indexOf(MARK);
    if (at < 0) { stdout += line + '\n'; continue; }
    if (at > 0) stdout += line.slice(0, at);
    try { recs.push(JSON.parse(line.slice(at + 1))); } catch { recs.push({ bad: line.slice(at + 1) }); }
  }
  return { stdout: stdout.replace(/\n$/, ''), recs };
}

const norm = (v: unknown): unknown => (v === null || v === undefined ? [] : v);
const key = (v: unknown) => JSON.stringify(v);
export function same(got: unknown, want: unknown, cmp: Cmp): boolean {
  if (cmp === 'float') {
    if (Array.isArray(want)) return Array.isArray(got) && got.length === want.length && want.every((w, i) => same(got[i], w, 'float'));
    if (typeof want === 'number') return typeof got === 'number' && Math.abs(got - want) <= 1e-6 * Math.max(1, Math.abs(want));
  }
  if (Array.isArray(want) || Array.isArray(got)) {
    let g = norm(got) as unknown[], w = norm(want) as unknown[];
    if (!Array.isArray(g) || !Array.isArray(w) || g.length !== w.length) return false;
    if (cmp === 'deepset') { const s = (x: unknown) => (Array.isArray(x) ? [...x].sort((a, b) => (key(a) < key(b) ? -1 : 1)) : x); g = g.map(s); w = w.map(s); }
    if (cmp === 'set' || cmp === 'deepset') { const by = (a: unknown, b: unknown) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0); g = [...g].sort(by); w = [...w].sort(by); }
    return g.every((x, i) => same(x, w[i], 'exact'));
  }
  return got === want || (got == null && want == null);
}

export function judge(recs: Record<string, unknown>[], cases: ProblemCase[], cmp: Cmp): CaseResult[] {
  return recs.filter((r) => typeof r.i === 'number').map((r) => {
    const i = r.i as number;
    if (r.error) return { i, ok: false, error: String(r.error), ms: r.ms as number };
    return { i, ok: same(r.got, cases[i].out, cmp), got: r.got, ms: r.ms as number };
  });
}
export const checksOf = (recs: Record<string, unknown>[]): Check[] => recs.filter((r) => typeof r.label === 'string') as unknown as Check[];
