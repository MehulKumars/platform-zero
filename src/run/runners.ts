import { WASI, File, OpenFile, ConsoleStdout, PreopenDirectory, Directory } from '@bjorn3/browser_wasi_shim';
import type { Lang } from '../engine/types.ts';
import { checksOf, judge, splitMarked, type Progress, type RunRequest, type RunResult, type Runner, type Table } from './protocol.ts';
import { cppProgram, goFiles, JS_PRELUDE, stdinFor, TS_PRELUDE } from './harness.ts';
import { PY_HARNESS } from './py-harness.ts';

/** Where toolchain files come from. The browser fetches them; CI reads them from disk. */
export interface Assets {
  pyodide(): Promise<{ runPython(s: string): unknown; globals: { get(n: string): (s: string) => string } }>;
  sql(): Promise<import('sql.js').SqlJsStatic>;
  ts(): Promise<{ ts: typeof import('typescript'); libs: Record<string, string> }>;
  clang(): Promise<{ runClang: (args: string[], files: Record<string, unknown>, opts: Record<string, unknown>) => Promise<Record<string, unknown>> }>;
  go(): Promise<{ compile: WebAssembly.Module; link: WebAssembly.Module; pkgs: Map<string, Uint8Array> }>;
  progress: Progress;
}
const once = <T>(f: () => Promise<T>) => { let p: Promise<T> | undefined; return () => (p ??= f().catch((e) => { p = undefined; throw e; })); };
const enc = new TextEncoder(), dec = new TextDecoder();
const now = () => performance.now();

function pyRunner(a: Assets): Runner {
  const ready = once(async () => { const py = await a.pyodide(); py.runPython(PY_HARNESS); return py.globals.get('_run'); });
  return {
    async run(req) {
      const run = await ready();
      const r = JSON.parse(run(JSON.stringify(req)));
      return { stdout: r.stdout, error: r.error ?? undefined, checks: r.checks, trace: r.trace ?? undefined, ms: r.ms, cases: r.cases && req.problem ? judge(r.cases, req.problem.cases, req.problem.cmp) : undefined };
    },
  };
}

const show = (v: unknown, depth = 0): string => {
  if (typeof v === 'string') return depth ? JSON.stringify(v) : v;
  if (typeof v === 'bigint') return `${v}n`;
  if (typeof v === 'function') return `[Function: ${v.name || 'anonymous'}]`;
  if (typeof v === 'symbol' || v === undefined || v === null || typeof v !== 'object') return Object.is(v, -0) ? '-0' : String(v);
  if (v instanceof Error) return `${v.name}: ${v.message}`;
  if (v instanceof Promise) return 'Promise { … }';
  if (depth > 3) return Array.isArray(v) ? '[…]' : '{…}';
  if (Array.isArray(v)) return v.length ? `[ ${v.map((x) => show(x, depth + 1)).join(', ')} ]` : '[]';
  if (v instanceof Map) return `Map(${v.size}) { ${[...v].map(([k, x]) => `${show(k, 1)} => ${show(x, depth + 1)}`).join(', ')} }`;
  if (v instanceof Set) return `Set(${v.size}) { ${[...v].map((x) => show(x, depth + 1)).join(', ')} }`;
  const name = Object.getPrototypeOf(v)?.constructor?.name;
  const body = Object.entries(v).map(([k, x]) => `${/^[\w$]+$/.test(k) ? k : JSON.stringify(k)}: ${show(x, depth + 1)}`).join(', ');
  return `${name && name !== 'Object' ? name + ' ' : ''}${body ? `{ ${body} }` : '{}'}`;
};
export function deepEq(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a === 'number' && typeof b === 'number') return !Number.isInteger(b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b || Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Map && b instanceof Map) return deepEq([...a], [...b]);
  if (a instanceof Set && b instanceof Set) return deepEq([...a], [...b]);
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => k in b && deepEq((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}

const JS_NODES = `
const __toL = (xs) => { let h = null; for (let i = xs.length - 1; i >= 0; i--) h = new ListNode(xs[i], h); return h; };
const __frL = (n) => { const o = []; for (; n && o.length < 1e5; n = n.next) o.push(n.val); return o; };
const __toT = (xs) => { if (!xs.length || xs[0] === null) return null; const r = new TreeNode(xs[0]), q = [r]; for (let i = 1; i < xs.length; ) { const p = q.shift(); if (xs[i] !== null) q.push((p.left = new TreeNode(xs[i]))); i++; if (i < xs.length && xs[i] !== null) q.push((p.right = new TreeNode(xs[i]))); i++; } return r; };
const __frT = (r) => { const o = [], q = [r]; while (q.length) { const n = q.shift(); if (!n) { o.push(null); continue; } o.push(n.val); q.push(n.left, n.right); } while (o.length && o[o.length - 1] === null) o.pop(); return o; };
const __in = (v, t) => t === 'List' ? __toL(v) : t === 'Tree' ? __toT(v) : structuredClone(v);
const __pl = (v, t) => v instanceof ListNode || (v == null && t === 'List') ? __frL(v) : v instanceof TreeNode || (v == null && t === 'Tree') ? __frT(v) : v instanceof Set ? [...v] : v === undefined ? null : v;
`;
async function runJs(code: string, req: RunRequest): Promise<RunResult> {
  const res: RunResult = { stdout: '', checks: [], ms: 0 };
  const lines: string[] = [];
  let len = 0;
  const log = (...xs: unknown[]) => { const s = xs.map((x) => show(x)).join(' '); if ((len += s.length) < 60000) lines.push(s); };
  const con = { log, info: log, warn: log, error: log, debug: log, table: log };
  const check = (label: string, got: unknown, ...w: unknown[]) => { const want = w.length ? w[0] : true; res.checks.push({ label, ok: deepEq(got, want), got: show(got, 1).slice(0, 300), want: show(want, 1).slice(0, 300) }); };
  const recs: Record<string, unknown>[] = [];
  let tail = '';
  if (req.problem) {
    const { sig } = req.problem;
    tail = sig.kind === 'fn'
      ? `\n;for (let __i = 0; __i < __cases.length; __i++) { const __a = __cases[__i].in.map((v, k) => __in(v, __sig.args[k].type)); const __t = performance.now(); try { const __r = await ${sig.name}(...__a); __rec({ i: __i, got: __sig.ret === 'void' ? __pl(__a[0], __sig.args[0].type) : __pl(__r, __sig.ret), ms: performance.now() - __t }); } catch (e) { __rec({ i: __i, error: String(e), ms: 0 }); if (__i > 2) break; } }`
      : `\n;for (let __i = 0; __i < __cases.length; __i++) { const [__c, ...__ops] = __cases[__i].in; const __t = performance.now(); try { const __o = new ${sig.name}(...__c.slice(1)); const __r = __ops.map((o) => __pl(__o[o[0]](...o.slice(1)))); __rec({ i: __i, got: __r, ms: performance.now() - __t }); } catch (e) { __rec({ i: __i, error: String(e), ms: 0 }); if (__i > 2) break; } }`;
  }
  const t0 = now();
  const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  let body: (...a: unknown[]) => Promise<void>;
  const params = ['console', 'check', 'out', 'sleep', '__cases', '__sig', '__rec', 'src', 'typeIs'];
  const wrap = (user: string) => `"use strict";${JS_PRELUDE.replace(/\n/g, ' ')}${JS_NODES.replace(/\n/g, ' ')}\n${user}\n${tail};__phase.t=1;\n${req.tests ?? ''}`;
  const phase = { t: 0 }, typeIs = () => {};
  try { body = new AsyncFunction(...params, '__phase', wrap(code)); } catch (e) {
    const msg = String(e);
    return { ...res, error: { message: msg, kind: 'compile', line: await syntaxLine(code) }, ms: 0 };
  }
  try { await body(con, check, () => lines.join('\n'), sleep, req.problem?.cases, req.problem?.sig, (r: Record<string, unknown>) => recs.push(r), code, typeIs, phase); } catch (e) {
    const err = e as Error;
    const m = /<anonymous>:(\d+):\d+/.exec(err?.stack ?? '');
    const ln = m ? +m[1] - 3 : undefined;
    const message = err instanceof Error ? `${err.name}: ${err.message}` : `Uncaught ${show(e, 1)}`;
    if (phase.t) res.checks.push({ label: 'Your code ran without crashing', ok: false, got: message, want: 'no error' });
    else res.error = { message, kind: 'runtime', line: ln && ln > 0 && ln <= code.split('\n').length ? ln : undefined };
  }
  res.stdout = lines.join('\n');
  res.ms = now() - t0;
  if (req.problem) res.cases = judge(recs, req.problem.cases, req.problem.cmp);
  return res;
}
async function syntaxLine(code: string): Promise<number | undefined> {
  try { const { transform } = await import('sucrase'); transform(`async () => {\n${code}\n}`, { transforms: ['typescript'] }); } catch (e) { const l = (e as { loc?: { line: number } }).loc?.line; return l ? Math.min(l - 1, code.split('\n').length) : undefined; }
}

function jsRunner(): Runner { return { run: (req) => runJs(req.code, req) }; }

function tsRunner(a: Assets): Runner {
  const ready = once(async () => {
    const { ts, libs } = await a.ts();
    const cache = new Map<string, import('typescript').SourceFile>();
    const parse = (n: string, s: string) => ts.createSourceFile(n, s, ts.ScriptTarget.ES2022, true);
    let prev: import('typescript').Program | undefined;
    return (code: string, tests: string) => {
      const files: Record<string, string> = { '/prelude.d.ts': TS_PRELUDE + 'declare const console: { log(...a: unknown[]): void; error(...a: unknown[]): void; warn(...a: unknown[]): void };\ndeclare function setTimeout(f: () => void, ms?: number): number; declare function clearTimeout(id: number): void; declare function setInterval(f: () => void, ms?: number): number; declare function clearInterval(id: number): void; declare function structuredClone<T>(x: T): T; declare const performance: { now(): number };', '/main.ts': `${code}\n${tests}` };
      const host: import('typescript').CompilerHost = {
        getSourceFile: (n) => { if (n === '/main.ts') return parse(n, files[n]); if (!cache.has(n)) { const s = files[n] ?? libs[n.replace(/^\//, '')]; if (s === undefined) return undefined; cache.set(n, parse(n, s)); } return cache.get(n); },
        getDefaultLibFileName: () => '/lib.es2022.d.ts', writeFile: () => {}, getCurrentDirectory: () => '/', getCanonicalFileName: (f) => f, useCaseSensitiveFileNames: () => true, getNewLine: () => '\n',
        fileExists: (n) => n in files || n.slice(1) in libs, readFile: (n) => files[n] ?? libs[n.slice(1)],
      };
      const prog = ts.createProgram(['/prelude.d.ts', '/main.ts'], { strict: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleDetection: ts.ModuleDetectionKind.Force, noEmit: true, lib: ['lib.es2022.d.ts'], types: [] }, host, prev);
      prev = prog;
      const sf = prog.getSourceFile('/main.ts')!;
      const max = code.split('\n').length;
      return [...prog.getSyntacticDiagnostics(sf), ...prog.getSemanticDiagnostics(sf)].map((d) => ({ line: sf.getLineAndCharacterOfPosition(d.start ?? 0).line + 1, message: ts.flattenDiagnosticMessageText(d.messageText, '\n'), max })).filter((d) => !/Top-level 'await'|top-level 'await'/.test(d.message));
    };
  });
  return {
    async run(req) {
      const checkTypes = await ready();
      const errs = checkTypes(req.code, req.tests ?? '');
      if (errs.length) {
        const own = errs.filter((e) => e.line <= e.max);
        const e = own[0] ?? errs[0];
        return { stdout: '', checks: [], ms: 0, error: { kind: 'compile', message: own.length ? `Type error: ${e.message}` : `Your types don't satisfy the tests: ${e.message}`, line: own.length ? e.line : undefined } };
      }
      const { transform } = await import('sucrase');
      const strip = (s: string) => transform(s, { transforms: ['typescript'], disableESTransforms: true }).code.replace(/^export \{\};?$/m, '');
      const joined = strip(`${req.code}\n/*__SPLIT__*/\n${req.tests ?? ''}`).split('/*__SPLIT__*/');
      return runJs(joined[0].replace(/\n$/, ''), { ...req, tests: req.tests === undefined ? undefined : joined[1] });
    },
  };
}

function sqlRunner(a: Assets): Runner {
  const ready = once(() => a.sql());
  const table = (r: { columns: string[]; values: unknown[][] }): Table => (r.columns.join() === 'id,parent,notused,detail' ? { cols: ['plan'], rows: r.values.map((v) => [v[3] as string]) } : { cols: r.columns, rows: r.values as Table['rows'] });
  return {
    async run(req) {
      const SQL = await ready();
      const t0 = now();
      const res: RunResult = { stdout: '', checks: [], ms: 0, tables: [] };
      const opt = JSON.parse(req.tests || '{}') as { solution?: string; ordered?: boolean; seed2?: string; after?: string };
      const run = (seed: string, code: string) => { const db = new SQL.Database(); try { db.run('PRAGMA foreign_keys = ON;'); if (seed) db.run(seed); let out = db.exec(code).map(table); if (opt.after) out = db.exec(opt.after).map(table); return out; } finally { db.close(); } };
      try { res.tables = run(req.seed ?? '', req.code); } catch (e) { return { ...res, error: { message: String((e as Error).message ?? e), kind: 'runtime' } }; }
      const cell = (v: unknown) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v);
      const cmp = (label: string, got: Table[], want: Table[]) => {
        const g = got.at(-1), w = want.at(-1);
        const rows = (t?: Table) => { const r = (t?.rows ?? []).map((x) => JSON.stringify(x.map(cell))); return opt.ordered ? r : r.sort(); };
        const okRows = JSON.stringify(rows(g)) === JSON.stringify(rows(w));
        res.checks.push({ label, ok: okRows, got: `${g?.rows.length ?? 0} rows, ${g?.cols.length ?? 0} columns`, want: `${w?.rows.length ?? 0} rows, ${w?.cols.length ?? 0} columns (${w?.cols.join(', ') ?? 'none'})` });
      };
      if (opt.solution) {
        cmp(opt.ordered ? 'Right rows, in the right order' : 'Right rows', res.tables, run(req.seed ?? '', opt.solution));
        if (opt.seed2) { try { cmp('Still right on different data', run(opt.seed2, req.code), run(opt.seed2, opt.solution)); } catch (e) { res.checks.push({ label: 'Still right on different data', ok: false, got: String(e), want: 'no error' }); } }
      }
      res.ms = now() - t0;
      return res;
    },
  };
}

class Exit extends Error {}
/** Runs a WASI program with captured output; stops programs that print without end. */
export async function wasi(mod: WebAssembly.Module, args: string[], stdin: string, root?: Map<string, File | Directory>, max = 400_000): Promise<{ code: number; out: string; crash?: string }> {
  const chunks: string[] = []; let size = 0;
  const sink = () => new ConsoleStdout((b: Uint8Array) => { size += b.length; if (size > max) throw new Exit('output limit'); chunks.push(dec.decode(b, { stream: true })); });
  const fds = [new OpenFile(new File(enc.encode(stdin))), sink(), sink(), ...(root ? [new PreopenDirectory('/', root)] : [])];
  const w = new WASI(args, ['PWD=/', 'GOOS=wasip1', 'GOARCH=wasm', 'GOROOT=/goroot', 'TMPDIR=/tmp'], fds, { debug: false });
  const inst = await WebAssembly.instantiate(mod, { wasi_snapshot_preview1: w.wasiImport });
  let code = 0, crash: string | undefined;
  try { code = w.start(inst as unknown as Parameters<typeof w.start>[0]); } catch (e) { code = 1; crash = e instanceof Exit ? 'The program printed far too much, so it was stopped. Look for a loop that never ends.' : e instanceof WebAssembly.RuntimeError ? wasmTrap(e.message) : String(e); }
  return { code, out: chunks.join(''), crash };
}
const wasmTrap = (m: string) => /unreachable/.test(m) ? 'The program aborted (an assert, an uncaught error or undefined behaviour).' : /out of bounds/.test(m) ? 'The program touched memory outside its bounds (like an index past the end, or a bad pointer).' : /divide by zero/.test(m) ? 'Division by zero.' : /stack|recursion/i.test(m) ? 'Stack overflow: the recursion never reached its base case.' : m;

const finish = (raw: string, req: RunRequest, ms: number): RunResult => {
  const { stdout, recs } = splitMarked(raw);
  return { stdout: req.tests !== undefined || req.problem ? stdout.replace(/\n{2,}/g, '\n').replace(/^\n/, '') : stdout, checks: checksOf(recs), cases: req.problem ? judge(recs, req.problem.cases, req.problem.cmp) : undefined, ms };
};
const LRU = 6;
function memo<V>(f: (k: string) => Promise<V>) { const m = new Map<string, V>(); return async (k: string) => { if (m.has(k)) return m.get(k)!; const v = await f(k); m.set(k, v); if (m.size > LRU) m.delete(m.keys().next().value!); return v; }; }

function cppRunner(a: Assets): Runner {
  const ready = once(() => a.clang());
  const build = memo(async (src: string): Promise<{ mod?: WebAssembly.Module; err?: string }> => {
    const { runClang } = await ready();
    const err: string[] = [];
    const sink = (b: Uint8Array | null) => { if (b) err.push(dec.decode(b)); };
    a.progress('Compiling C++');
    try {
      const out = await runClang(['clang++', '-std=c++20', '-O1', '-fno-exceptions', '-Wall', '-Wno-unused-variable', '-Wno-sign-compare', '-fno-caret-diagnostics', 'main.cpp', '-o', 'a.wasm'], { 'main.cpp': src }, { stdout: sink, stderr: sink });
      return { mod: await WebAssembly.compile(out['a.wasm'] as BufferSource) };
    } catch { return { err: err.join('') || 'The compiler stopped without saying why.' }; }
  });
  return {
    async run(req) {
      const { src } = cppProgram(req.code, req.tests, req.problem?.sig);
      const b = await build(src);
      if (!b.mod) {
        const m = /main\.cpp:(\d+):\d+: error: ([^\n]*)/.exec(b.err!) ?? /tests\.cpp:(\d+):\d+: error: ([^\n]*)/.exec(b.err!) ?? /judge\.cpp:(\d+):\d+: error: ([^\n]*)/.exec(b.err!);
        const mine = /main\.cpp:\d+:\d+: error/.test(b.err!);
        return { stdout: '', checks: [], ms: 0, error: { kind: 'compile', message: m ? `${mine ? '' : 'The tests could not use your code: '}${m[2]}` : b.err!.slice(0, 600), line: mine && m ? +m[1] : undefined } };
      }
      const t0 = now();
      const r = await wasi(b.mod, ['a'], req.problem ? `${req.problem.cases.length}\n${stdinFor(req.problem.sig, req.problem.cases)}` : '');
      const res = finish(r.out, req, now() - t0);
      if (r.crash || r.code) res.error = { kind: 'runtime', message: r.crash ?? `The program exited with code ${r.code}.` };
      return res;
    },
  };
}

function goRunner(a: Assets): Runner {
  const ready = once(async () => {
    const g = await a.go();
    let cfg = '';
    const dir = new Map<string, File>();
    for (const [path, bytes] of g.pkgs) { const n = path.replaceAll('/', '__') + '.a'; dir.set(n, new File(bytes, { readonly: true })); cfg += `packagefile ${path}=/pkg/${n}\n`; }
    return { ...g, dir: new Directory(dir), cfg: enc.encode(cfg), known: new Set(g.pkgs.keys()) };
  });
  const build = memo(async (key: string): Promise<{ mod?: WebAssembly.Module; err?: string }> => {
    const g = await ready();
    const files = JSON.parse(key) as Record<string, string>;
    a.progress('Compiling Go');
    const root = new Map<string, File | Directory>([...Object.entries(files).map(([n, s]) => [n, new File(enc.encode(s))] as [string, File]), ['cfg', new File(g.cfg)], ['pkg', g.dir], ['tmp', new Directory(new Map())]]);
    let r = await wasi(g.compile, ['compile', '-p', 'main', '-complete', '-importcfg', '/cfg', '-o', '/main.a', '-pack', ...Object.keys(files).map((n) => '/' + n)], '', root);
    if (r.code) return { err: r.out || r.crash };
    r = await wasi(g.link, ['link', '-importcfg', '/cfg', '-s', '-w', '-buildmode=exe', '-o', '/a.wasm', '/main.a'], '', root);
    if (r.code) return { err: r.out || r.crash };
    return { mod: await WebAssembly.compile((root.get('a.wasm') as File).data as BufferSource) };
  });
  return {
    async run(req) {
      const b = await build(JSON.stringify(goFiles(req.code, req.tests, req.problem?.sig)));
      if (!b.mod) {
        const m = /\/?main\.go:(\d+):\d+: ([^\n]*(?:\n\t[^\n]*)*)/.exec(b.err!);
        const pkg = /could not import ([\w/.]+)/.exec(b.err!);
        return { stdout: '', checks: [], ms: 0, error: { kind: 'compile', message: pkg ? `Package "${pkg[1]}" isn't included here. The standard packages used in these lessons are.` : m ? m[2] : `The tests could not use your code: ${b.err!.slice(0, 500)}`, line: m ? +m[1] : undefined } };
      }
      const t0 = now();
      const r = await wasi(b.mod, ['a'], req.problem ? `${req.problem.cases.length}\n${stdinFor(req.problem.sig, req.problem.cases)}` : '');
      const at = r.code ? r.out.search(/^(panic:|fatal error:)/m) : -1;
      const res = finish(at >= 0 ? r.out.slice(0, at) : r.out, req, now() - t0);
      if (at >= 0) { const p = r.out.slice(at); const ln = /\/main\.go:(\d+)/.exec(p); res.error = { kind: 'runtime', message: p.split('\n').slice(0, 2).join('\n').trim(), line: ln ? +ln[1] : undefined }; }
      else if (r.crash || r.code) res.error = { kind: 'runtime', message: r.crash ?? `The program exited with code ${r.code}.` };
      return res;
    },
  };
}

export function makeRunners(a: Assets): Record<Lang, Runner> {
  return { py: pyRunner(a), js: jsRunner(), ts: tsRunner(a), sql: sqlRunner(a), go: goRunner(a), cpp: cppRunner(a) };
}
