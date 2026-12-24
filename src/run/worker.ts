/// <reference lib="webworker" />
import { makeRunners, type Assets } from './runners.ts';
import type { RunRequest } from './protocol.ts';

const base = new URL(/* @vite-ignore */ self.name || './', self.location.href).href;
const tc = (p: string) => new URL(`tc/${p}`, base).href;
const say = (msg: string, frac?: number) => self.postMessage({ t: 'progress', msg, frac });

/** Fetches a file with progress, unpacking it if it arrives gzipped (some hosts unpack it for us). */
async function load(url: string, what: string): Promise<Uint8Array<ArrayBuffer>> {
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error(`Couldn't download ${what}. Check your connection and try again.`);
  const size = +(r.headers.get('content-length') ?? 0),
    parts: Uint8Array<ArrayBuffer>[] = [];
  let got = 0;
  for (const rd = r.body.getReader(); ;) {
    const { done, value } = await rd.read();
    if (done) break;
    parts.push(value as Uint8Array<ArrayBuffer>);
    got += value.length;
    say(`Getting ${what}, first time only`, size ? Math.min(1, got / size) : undefined);
  }
  const blob = new Blob(parts),
    head = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  return new Uint8Array(
    await (head[0] === 0x1f && head[1] === 0x8b
      ? new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
      : blob.arrayBuffer()),
  );
}
const assets: Assets = {
  progress: say,
  /** The two big files come first, so the learner sees real progress. Python then finds them in the browser's cache. */
  async pyodide() {
    for (const f of ['pyodide.asm.wasm', 'python_stdlib.zip']) await load(tc(`py/${f}`), 'Python');
    const m = await import(/* @vite-ignore */ tc('py/pyodide.mjs'));
    return m.loadPyodide({ indexURL: tc('py/') });
  },
  async sql() {
    say('Getting the database, first time only');
    const init = (await import('sql.js')).default;
    return init({ locateFile: () => tc('sql/sql-wasm.wasm') });
  },
  async ts() {
    say('Getting the TypeScript checker, first time only');
    const [ts, libs] = await Promise.all([import('typescript'), fetch(tc('ts/libs.json')).then((r) => r.json())]);
    return { ts: (ts.default ?? ts) as typeof import('typescript'), libs };
  },
  async clang() {
    const real = self.fetch.bind(self);
    self.fetch = async (u: RequestInfo | URL, o?: RequestInit) => {
      const s = String(u instanceof Request ? u.url : u);
      return /\/tc\/cpp\/.*(\.tar|core\.wasm)$/.test(s)
        ? new Response(await load(s + '.gz', 'the C++ compiler'), {
            headers: { 'content-type': s.endsWith('.wasm') ? 'application/wasm' : 'application/x-tar' },
          })
        : real(u, o);
    };
    return import(/* @vite-ignore */ tc('cpp/bundle.js'));
  },
  async go() {
    const names = (await fetch(tc('go/pkgs.json')).then((r) => r.json())) as { path: string; size: number }[];
    const all = await load(tc('go/pkgs.bin.gz'), "Go's standard library"),
      pkgs = new Map<string, Uint8Array>();
    let at = 0;
    for (const n of names) {
      pkgs.set(n.path, all.subarray(at, at + n.size));
      at += n.size;
    }
    const link = await WebAssembly.compile(await load(tc('go/link.wasm.gz'), 'the Go linker')),
      compile = await WebAssembly.compile(await load(tc('go/compile.wasm.gz'), 'the Go compiler'));
    return { compile, link, pkgs };
  },
};
/* The time limit is for the learner's code, not for the download, so say when the download is over. */
const ready =
  <T>(f: () => Promise<T>) =>
  async () => {
    const r = await f();
    self.postMessage({ t: 'progress', msg: 'Running', run: true });
    return r;
  };
const R = makeRunners({
  progress: (msg, frac) => self.postMessage({ t: 'progress', msg, frac, run: true }),
  pyodide: ready(assets.pyodide),
  sql: ready(assets.sql),
  ts: ready(assets.ts),
  clang: ready(assets.clang),
  go: ready(assets.go),
} as Assets);
self.onmessage = async (e: MessageEvent<{ id: number; req: RunRequest; warm?: boolean }>) => {
  const { id, req } = e.data;
  try {
    const r = await R[req.lang].run(req);
    self.postMessage({ t: 'done', id, r });
  } catch (err) {
    self.postMessage({
      t: 'done',
      id,
      r: {
        stdout: '',
        checks: [],
        ms: 0,
        error: {
          kind: 'internal',
          message: /fetch|import|network|load/i.test(String((err as Error).message))
            ? "The tools for this language couldn't be downloaded. Check your connection, then run it again."
            : String((err as Error).message ?? err),
        },
      },
    });
  }
};
self.postMessage({ t: 'ready' });
