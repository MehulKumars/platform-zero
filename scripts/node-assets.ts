import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import type { Assets } from '../src/run/runners.ts';

/* A finished build has a copy too, which is all the checks on GitHub get. */
const T = resolve(existsSync('public/tc') ? 'public/tc' : 'dist/tc');
export const nodeAssets: Assets = {
  async pyodide() { const { loadPyodide } = await import('pyodide'); return (await loadPyodide({ indexURL: resolve('node_modules/pyodide') + '/' })) as never; },
  async sql() { const init = (await import('sql.js')).default; return init(); },
  async ts() { const ts = (await import('typescript')).default; return { ts, libs: JSON.parse(readFileSync(`${T}/ts/libs.json`, 'utf8')) }; },
  async clang() { return (await import('@yowasp/clang')) as never; },
  async go() {
    const names = JSON.parse(readFileSync(`${T}/go/pkgs.json`, 'utf8')) as { path: string; size: number }[];
    const all = gunzipSync(readFileSync(`${T}/go/pkgs.bin.gz`)); const pkgs = new Map<string, Uint8Array>(); let at = 0;
    for (const n of names) { pkgs.set(n.path, new Uint8Array(all.subarray(at, at + n.size))); at += n.size; }
    const load = (f: string) => WebAssembly.compile(gunzipSync(readFileSync(`${T}/go/${f}.wasm.gz`)));
    return { compile: await load('compile'), link: await load('link'), pkgs };
  },
  progress() {},
};
