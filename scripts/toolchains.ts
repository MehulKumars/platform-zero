/** Puts every compiler and interpreter the browser needs into public/tc. Go's own compiler is built to WebAssembly from the local Go install. */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, mkdtempSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const OUT = 'public/tc';
mkdirSync(OUT, { recursive: true });
const gz = (from: string, to: string) => { writeFileSync(to, gzipSync(readFileSync(from), { level: 9 })); };

mkdirSync(`${OUT}/py`, { recursive: true });
for (const f of ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']) cpSync(`node_modules/pyodide/${f}`, `${OUT}/py/${f}`);
mkdirSync(`${OUT}/sql`, { recursive: true });
for (const f of ['sql-wasm-browser.js', 'sql-wasm-browser.wasm']) cpSync(`node_modules/sql.js/dist/${f}`, `${OUT}/sql/${f}`);
cpSync('node_modules/sql.js/dist/sql-wasm-browser.wasm', `${OUT}/sql/sql-wasm.wasm`);

const libs: Record<string, string> = {};
const tsLib = 'node_modules/typescript/lib';
const add = (n: string) => { if (libs[n]) return; const s = readFileSync(`${tsLib}/${n}`, 'utf8'); libs[n] = s; for (const m of s.matchAll(/reference lib="([^"]+)"/g)) add(`lib.${m[1]}.d.ts`); };
add('lib.es2022.d.ts');
mkdirSync(`${OUT}/ts`, { recursive: true });
writeFileSync(`${OUT}/ts/libs.json`, JSON.stringify(libs));

mkdirSync(`${OUT}/cpp`, { recursive: true });
for (const f of readdirSync('node_modules/@yowasp/clang/gen')) {
  const src = `node_modules/@yowasp/clang/gen/${f}`;
  if (/\.(tar|core\.wasm)$/.test(f)) { if (!existsSync(`${OUT}/cpp/${f}.gz`)) gz(src, `${OUT}/cpp/${f}.gz`); } else cpSync(src, `${OUT}/cpp/${f}`);
}

if (!existsSync(`${OUT}/go/pkgs.json`)) {
  mkdirSync(`${OUT}/go`, { recursive: true });
  const env = { ...process.env, GOOS: 'wasip1', GOARCH: 'wasm', GOFLAGS: '-trimpath' };
  const tmp = mkdtempSync(join(tmpdir(), 'blgo-'));
  for (const t of ['compile', 'link']) { console.log(`building go ${t} for WebAssembly`); execFileSync('go', ['build', '-ldflags=-s -w', '-o', join(tmp, t), `cmd/${t}`], { env, stdio: 'inherit' }); gz(join(tmp, t), `${OUT}/go/${t}.wasm.gz`); }
  const std = ['bufio', 'bytes', 'container/heap', 'container/list', 'context', 'encoding/json', 'errors', 'fmt', 'io', 'maps', 'math', 'math/rand', 'os', 'reflect', 'regexp', 'slices', 'sort', 'strconv', 'strings', 'sync', 'sync/atomic', 'time', 'unicode', 'cmp', 'iter'];
  writeFileSync(join(tmp, 'main.go'), `package main\nimport (\n${std.map((p) => `_ "${p}"`).join('\n')}\n)\nfunc main() {}\n`);
  writeFileSync(join(tmp, 'go.mod'), 'module blstd\n');
  const list = execFileSync('go', ['list', '-export', '-deps', '-f', '{{if .Export}}{{.ImportPath}} {{.Export}}{{end}}', '.'], { env, cwd: tmp, encoding: 'utf8' });
  const names: { path: string; size: number }[] = [], bufs: Buffer[] = [];
  for (const l of list.trim().split('\n')) { const [path, file] = l.split(' '); if (path === 'blstd') continue; const b = readFileSync(file); names.push({ path, size: b.length }); bufs.push(b); }
  writeFileSync(`${OUT}/go/pkgs.bin.gz`, gzipSync(Buffer.concat(bufs), { level: 9 }));
  writeFileSync(`${OUT}/go/pkgs.json`, JSON.stringify(names));
  rmSync(tmp, { recursive: true });
}
console.log(execFileSync('du', ['-sh', ...readdirSync(OUT).map((d) => `${OUT}/${d}`)], { encoding: 'utf8' }));
