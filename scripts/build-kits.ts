/** Bundles the real frameworks into small files the workshop loads into its sandboxed preview.
 *  Output: public/kits/<kit>.js, each a call to __pzDefine({ 'module-name': function (require, module, exports) { ... } }). */
import { build, type Plugin } from 'esbuild';
import { createRequire } from 'node:module';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = 'public/kits', S = resolve('src/web/shims'), req = createRequire(import.meta.url);
mkdirSync(OUT, { recursive: true });
const node: Record<string, string> = { http: `${S}/http.js`, https: `${S}/http.js`, crypto: `${S}/crypto.js`, sqlite: `${S}/sqlite.js`, buffer: `${S}/buffer.js`, events: req.resolve('events/'), stream: req.resolve('readable-stream'), path: req.resolve('path-browserify'), url: `${S}/url.js`, querystring: req.resolve('querystring-es3'), string_decoder: req.resolve('string_decoder/'), util: `${S}/util.js`, fs: `${S}/fs.js`, 'fs/promises': `${S}/fs.js`, net: `${S}/net.js`, tty: `${S}/net.js`, async_hooks: `${S}/async_hooks.js`, zlib: `${S}/empty.js`, os: `${S}/empty.js`, timers: `${S}/timers.js`, 'timers/promises': `${S}/timers.js`, assert: `${S}/assert.js`, 'assert/strict': `${S}/assert-strict.js`, diagnostics_channel: `${S}/diagnostics.js` };
const SHARED = ['http', 'crypto', 'sqlite', 'buffer', 'events', 'stream', 'path', 'url', 'querystring', 'string_decoder', 'util', 'fs', 'fs/promises', 'async_hooks', 'timers', 'timers/promises', 'assert', 'assert/strict'];

interface Mod { name: string; from?: string; code?: string; external?: string[]; conditions?: string[]; define?: Record<string, string>; minify?: boolean }
const nodeAlias = (external: string[]): Plugin => ({ name: 'node', setup(b) { b.onResolve({ filter: /^(node:)?[a-z_]+(\/promises|\/strict)?\/?$/ }, (a) => { if (a.path.endsWith('/') && a.importer.includes('/shims/')) return; const n = a.path.replace(/^node:/, '').replace(/\/$/, ''); if (!(n in node) || a.kind === 'entry-point') return; return external.includes(n) ? { path: n, external: true } : { path: node[n] }; }); } });

async function mod(m: Mod): Promise<string> {
  const ext = m.external ?? [];
  const r = await build({
    ...(m.code ? { stdin: { contents: m.code, resolveDir: process.cwd(), loader: 'js' } } : { entryPoints: [m.from ?? m.name] }),
    bundle: true, write: false, format: 'cjs', platform: 'browser', target: 'es2022', legalComments: 'none', minify: m.minify ?? true, keepNames: true, external: ext, conditions: m.conditions, logLevel: 'error',
    define: { 'process.env.NODE_ENV': '"development"', 'window.location': 'location', 'window.history': 'history', 'document.location': 'location', 'document.defaultView': '__pzWindow', __VUE_OPTIONS_API__: 'true', __VUE_PROD_DEVTOOLS__: 'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false', ngDevMode: 'true', ngJitMode: 'true', ngI18nClosureMode: 'false', ...m.define }, plugins: [nodeAlias(ext)],
  });
  return `${JSON.stringify(m.name)}:function(require,module,exports,location,history,process,Buffer,global){${r.outputFiles[0].text}\n}`;
}
async function kit(name: string, mods: Mod[], banner = '') {
  const parts = await Promise.all(mods.map(mod));
  const text = `${banner}__pzDefine({${parts.join(',\n')}});\n`; writeFileSync(`${OUT}/${name}.js`, text);
  console.log(`  ${name.padEnd(12)} ${(text.length / 1024).toFixed(0)} kB`);
}
const R = ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'scheduler'];

await Promise.all([
  kit('react', [{ name: 'react' }, { name: 'react/jsx-runtime', external: ['react'] }, { name: 'react-dom', external: ['react'] }, { name: 'react-dom/client', external: ['react', 'react-dom'] }]),
  kit('react-extra', [{ name: 'react-router', external: R }, { name: 'zustand', external: R }, { name: '@tanstack/react-query', external: R }]),
  kit('react-html', [{ name: 'react-dom/server', from: 'react-dom/server.browser', external: ['react', 'react-dom'] }]),
  kit('zod', [{ name: 'zod' }]),
  kit('vue', [{ name: 'vue', from: 'vue/dist/vue.esm-bundler.js' }]),
  kit('svelte', [{ name: 'svelte/kit-all', code: `export * as client from 'svelte/internal/client'; export * as svelte from 'svelte'; export * as store from 'svelte/store'; export * as motion from 'svelte/motion'; export * as transition from 'svelte/transition'; export * as animate from 'svelte/animate'; export * as easing from 'svelte/easing'; export * as reactivity from 'svelte/reactivity'; export const legacy = () => require('svelte/internal/flags/legacy'); export const init = () => require('svelte/internal/init-operations');`, conditions: ['browser', 'development'] }]),
  kit('angular', [{ name: 'angular-all', code: `import '@angular/compiler'; export * as core from '@angular/core'; export * as common from '@angular/common'; export * as platform from '@angular/platform-browser'; export * as forms from '@angular/forms'; export * as rxjs from 'rxjs'; export * as signals from '@angular/core/primitives/signals';` }]),
  kit('hono', [{ name: 'hono-all', code: `export * as hono from 'hono'; export * as cookie from 'hono/cookie'; export * as cors from 'hono/cors'; export * as logger from 'hono/logger'; export * as exception from 'hono/http-exception'; export * as jwt from 'hono/jwt'; export * as streaming from 'hono/streaming'; export * as validator from 'hono/validator'; export * as secure from 'hono/secure-headers'; export * as csrf from 'hono/csrf'; export * as etag from 'hono/etag'; export * as timing from 'hono/timing';` }]),
  kit('node', SHARED.map((n) => ({ name: 'node:' + n, code: n === 'stream' ? `module.exports = require('readable-stream');` : n === 'util' || node[n].startsWith(S) ? `export * from ${JSON.stringify(node[n])}; export { default } from ${JSON.stringify(node[n])};` : `module.exports = require(${JSON.stringify(node[n])});`, external: ['http', 'buffer', 'events', 'stream', 'string_decoder', 'util', 'url', 'path'].filter((x) => x !== n) })), 'globalThis.setImmediate??=(f,...a)=>setTimeout(f,0,...a);globalThis.clearImmediate??=clearTimeout;\n'),
  kit('express', [{ name: 'express', external: ['http', 'buffer', 'events', 'stream', 'string_decoder', 'util', 'url', 'path', 'crypto', 'fs', 'querystring', 'async_hooks'] }]),
  kit('rsc', [
    { name: 'rsc-client', code: `export * from 'react-server-dom-webpack/client.browser';`, external: ['react', 'react-dom'] },
    { name: 'rsc:react', from: 'react', conditions: ['react-server'] },
    { name: 'rsc:react/jsx-runtime', from: 'react/jsx-runtime', conditions: ['react-server'], external: ['react'] },
    { name: 'rsc:react-dom', from: 'react-dom', conditions: ['react-server'], external: ['react'] },
    { name: 'rsc-server', code: `export * from 'react-server-dom-webpack/server.browser';`, conditions: ['react-server'], external: ['react', 'react-dom'] },
  ]),
  kit('testing', [{ name: '@testing-library/dom' }, { name: '@testing-library/user-event', external: ['@testing-library/dom'] }, { name: 'dom-accessibility-api' }]),
]);
const frame = await build({ entryPoints: ['src/web/frame.ts'], bundle: true, write: false, format: 'iife', target: 'es2022', minify: true, keepNames: true, legalComments: 'none' });
const next = await build({ entryPoints: ['src/web/next.ts'], bundle: true, write: false, format: 'iife', target: 'es2022', minify: true, keepNames: true }); writeFileSync(`${OUT}/next.js`, next.outputFiles[0].text);
writeFileSync(`${OUT}/frame.js`, frame.outputFiles[0].text); console.log(`  frame        ${(frame.outputFiles[0].text.length / 1024).toFixed(0)} kB`);
copyFileSync('node_modules/@tailwindcss/browser/dist/index.global.js', `${OUT}/tailwind.js`);
copyFileSync('node_modules/sql.js/dist/sql-wasm.js', `${OUT}/sql.js`); if (!existsSync(`${OUT}/sql.wasm`)) copyFileSync('node_modules/sql.js/dist/sql-wasm.wasm', `${OUT}/sql.wasm`);
console.log(`  tailwind     ${(statSync(`${OUT}/tailwind.js`).size / 1024).toFixed(0)} kB`); void readFileSync;
const LOADER = `<!doctype html><meta charset="utf-8"><title>Preview</title><script>addEventListener('message',function f(e){if(e.source!==parent||!e.data||e.data.pz!=='boot')return;removeEventListener('message',f);window.__pzBoot=e.data.boot;document.open();document.write(e.data.boot.html);document.close()});parent.postMessage({pz:'hello'},'*')</script>`;
writeFileSync(`${OUT}/frame.html`, LOADER);
/* Used only offline. This page is ours and only passes messages. The learner's code runs in the sealed frame inside it. */
writeFileSync(`${OUT}/shell.html`, `<!doctype html><meta charset="utf-8"><title>Preview</title><style>html,body,iframe{margin:0;border:0;width:100%;height:100%;display:block}</style><script>
const inner = document.createElement('iframe'); inner.setAttribute('sandbox', 'allow-scripts allow-forms'); inner.srcdoc = ${JSON.stringify(LOADER).replace(/<\//g, '<\\/')};
addEventListener('message', (e) => { if (e.source === inner.contentWindow) parent.postMessage(e.data, location.origin); else if (e.source === parent && e.origin === location.origin) inner.contentWindow.postMessage(e.data, '*'); });
addEventListener('DOMContentLoaded', () => document.body.append(inner));
</script><body></body>`);
