/** The page's side of the preview: compiles, builds the document, starts sandboxed frames and collects results. */
import { INLINE } from './inline.ts';
import { testNames } from './names.ts';
import type { ApiAnswer, ApiCall, Boot, Compiled, Files, FrameMsg, Kit, TestResult } from './types.ts';

const KITS = () => new URL('kits/', document.baseURI).href;
let worker: Worker | undefined,
  seq = 0;
const waiting = new Map<number, (x: { r: Compiled; test?: string; error?: string }) => void>();
function compiler() {
  if (!worker) {
    worker = new Worker(new URL('./compile.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => {
      waiting.get(e.data.id)?.(e.data);
      waiting.delete(e.data.id);
    };
    worker.onerror = (e) => {
      for (const f of waiting.values())
        f({
          r: {
            modules: {},
            libs: [],
            error: { message: `The compiler stopped: ${e.message || 'it could not be loaded. Check your connection.'}` },
          },
        });
      waiting.clear();
      worker?.terminate();
      worker = undefined;
    };
  }
  return worker;
}
export const compileFiles = (files: Files, kit: Kit, tests?: string) =>
  new Promise<{ r: Compiled; test?: string; error?: string }>((done) => {
    const id = ++seq;
    waiting.set(id, done);
    compiler().postMessage({ id, files, kit, tests });
  });
let wasm: Promise<ArrayBuffer> | undefined;
const sqlWasm = () =>
  (wasm ??= fetch(`${KITS()}sql.wasm`)
    .then((r) => {
      if (!r.ok) throw new Error('missing');
      return r.arrayBuffer();
    })
    .catch((e) => {
      wasm = undefined;
      throw e;
    }));

const pick = (files: Files, names: string[]) => names.find((n) => n in files);
export const entryOf = (files: Files, kit: Kit) =>
  kit === 'html' || kit === 'api' || kit === 'next'
    ? undefined
    : pick(files, ['src/main.jsx', 'src/main.tsx', 'src/main.js', 'src/main.ts', 'main.jsx', 'main.tsx', 'main.js', 'main.ts']);
export const serverOf = (files: Files, kit: Kit) =>
  kit === 'api'
    ? pick(files, ['server.js', 'server.ts', 'index.js', 'index.ts', 'src/server.js', 'src/index.js', 'src/server.ts', 'src/index.ts'])
    : kit === 'next'
      ? undefined
      : pick(files, ['server/index.js', 'server/index.ts', 'server.js']);
const esc = (s: string) => s.replace(/<\/(script|style)/gi, '<\\/$1');
const svgUrl = (s: string) => `data:image/svg+xml,${encodeURIComponent(s)}`;

/** Builds the page. The learner's own index.html is used as it is, with local files put in place. */
export function documentFor(files: Files, kit: Kit, c: Compiled, page: string, test: boolean): string {
  const k = KITS(),
    lib = (n: string) => `<script crossorigin src="${k}${n}.js"></script>`,
    order = ['node', 'react', 'react-html', 'react-extra', 'zod', 'vue', 'svelte', 'angular', 'hono', 'express', 'rsc', 'next', 'sql'],
    head = `<script crossorigin src="${k}frame.js"></script>${order
      .filter((l) => c.libs.includes(l))
      .map(lib)
      .join('')}${test ? lib('testing') : ''}`;
  const tw = c.libs.includes('tailwind') ? lib('tailwind') : '';
  let html = files[page] ?? files['index.html'];
  if (kit === 'api' || kit === 'next' || html === undefined)
    html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Preview</title></head><body>${kit === 'angular' ? '<app-root></app-root>' : `<div id="${kit === 'vue' || kit === 'svelte' ? 'app' : 'root'}"></div>`}</body></html>`;
  html = html.replace(/<link\b[^>]*?href=["'](?!https?:|data:|\/\/|#)([^"']+)["'][^>]*>/gi, (m, h: string) => {
    const f = h.replace(/^(\.\/|\/)/, '');
    return /stylesheet/i.test(m) && f in files
      ? `<style data-from="${f}"${/media=["']([^"']+)/i.exec(m) ? ` media="${/media=["']([^"']+)/i.exec(m)![1]}"` : ''}${/tailwindcss/.test(files[f]) ? ' type="text/tailwindcss"' : ''}>${esc(files[f])}</style>`
      : /icon|preload|manifest/i.test(m)
        ? ''
        : m;
  });
  html = html.replace(
    /<script\b([^>]*?)\ssrc=["'](?!https?:|data:|\/\/)([^"']+)["']([^>]*)>\s*<\/script>/gi,
    (m, a: string, src: string, b: string) => {
      const f = src.replace(/^(\.\/|\/)/, ''),
        attrs = a + b;
      if (!(f in c.modules))
        return f in files
          ? ''
          : `<script>console.error(${JSON.stringify(`The page asks for ${f}, but there's no file with that name.`)})</script>`;
      if (/type=["']module/i.test(attrs) || kit !== 'html')
        return kit === 'html' ? `<script>addEventListener("DOMContentLoaded",()=>__pzLoad(${JSON.stringify(f)}))</script>` : '';
      return /\b(defer|async)\b/i.test(attrs)
        ? `<script>addEventListener("DOMContentLoaded",()=>__pzRun(${JSON.stringify(f)}))</script>`
        : `<script>__pzRun(${JSON.stringify(f)})</script>`;
    },
  );
  if (kit === 'html') {
    let i = 0;
    html = html.replace(INLINE, (m, a: string) => {
      if (/__pz(Run|Load)|^<script>console/.test(m)) return m;
      const id = `${page}#${i++}`;
      return !(id in c.modules)
        ? m
        : /module/.test(a)
          ? `<script>addEventListener("DOMContentLoaded",()=>__pzLoad(${JSON.stringify(id)}))</script>`
          : `<script>__pzRun(${JSON.stringify(id)})</script>`;
    });
  }
  html = html.replace(/(\bsrc=["'])(?!https?:|data:|\/\/)([^"']+\.svg)(["'])/gi, (m, a: string, f: string, z: string) => {
    const p = f.replace(/^(\.\/|\/)/, '');
    return p in files ? a + svgUrl(files[p]) + z : m;
  });
  /* Relative addresses belong to the learner's own site, and pictures may only come from the workspace or a real https address. */
  const front = `<meta http-equiv="Content-Security-Policy" content="default-src * 'unsafe-inline' 'unsafe-eval' data: blob:; img-src https: data: blob:; media-src https: data: blob:; frame-src 'none'; object-src 'none'">${/<base\b/i.test(html) ? '' : '<base href="http://localhost:3000/">'}`;
  const at = /<head[^>]*>/i.exec(html) ?? /<html[^>]*>/i.exec(html) ?? /<!doctype[^>]*>/i.exec(html);
  const i = at ? at.index + at[0].length : 0;
  return html.slice(0, i) + front + head + tw + html.slice(i);
}

export interface Session {
  frame: HTMLIFrameElement;
  call: (c: ApiCall) => Promise<ApiAnswer>;
  post: (m: object) => void;
  close: () => void;
}
interface Opts {
  files: Files;
  kit: Kit;
  compiled: Compiled;
  url?: string;
  storage?: Record<string, string>;
  cookies?: string;
  test?: { code: string; i: number };
  on: (m: FrameMsg) => void;
  frame?: HTMLIFrameElement;
}
/** Remembers the framework files this device has used, so previews keep working without a connection. */
const kept = new Set<string>();
const keep = (html: string) => {
  const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f) : setTimeout(f, 2000));
  if (navigator.serviceWorker?.controller)
    for (const [, u] of html.matchAll(/<script crossorigin src="([^"]+)"/g))
      if (!kept.has(u)) idle(() => void (kept.add(u), fetch(u).catch(() => kept.delete(u))));
};
/** Offline, a sealed frame can't load files itself, so they're written into the page it receives. */
async function selfContained(html: string): Promise<string> {
  const urls = [...html.matchAll(/<script crossorigin src="([^"]+)"><\/script>/g)];
  const text = await Promise.all(urls.map(([, u]) => fetch(u).then((r) => r.text())));
  return urls.reduce(
    (h, [tag], i) => h.replace(tag, () => `<script>${text[i].replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--')}</script>`),
    html,
  );
}
/** Boots one preview into a frame. The frame has no access to this page, its storage or its cookies. */
export async function start(o: Opts): Promise<Session> {
  const f = o.frame ?? document.createElement('iframe'),
    id = ++seq;
  f.setAttribute('sandbox', 'allow-scripts allow-forms');
  f.setAttribute('referrerpolicy', 'no-referrer');
  const url = o.url ?? '/',
    page = o.kit === 'html' ? url.split(/[?#]/)[0].replace(/^\//, '') || 'index.html' : 'index.html';
  let bin: ArrayBuffer | undefined;
  if (o.compiled.libs.includes('sql')) bin = (await sqlWasm()).slice(0);
  const boot: Boot = {
    id,
    kit: o.kit,
    modules: o.compiled.modules,
    files: o.files,
    html: documentFor(o.files, o.kit, o.compiled, page, !!o.test),
    entry: entryOf(o.files, o.kit),
    serverEntry: serverOf(o.files, o.kit),
    url,
    storage: o.storage ?? {},
    cookies: o.cookies ?? '',
    wasm: bin,
    test: o.test,
  };
  let n = 0,
    heard = false;
  const calls = new Map<number, (a: ApiAnswer) => void>();
  const hear = (e: MessageEvent) => {
    if (!e.data || !e.source || e.source !== f.contentWindow) return;
    if (e.data.pz === 'hello') {
      heard = true;
      return void f.contentWindow?.postMessage({ pz: 'boot', boot }, '*');
    }
    if (e.data.pz !== id) return;
    const m = e.data as FrameMsg;
    if (m.t === 'answer') {
      calls.get(m.n)?.(m.res);
      calls.delete(m.n);
      return;
    }
    o.on(m);
  };
  addEventListener('message', hear);
  /* Without a connection: a small page of ours, which the offline cache can serve, holds the sealed frame inside it. */
  const viaShell = async () => {
    boot.html = await selfContained(boot.html);
    f.removeAttribute('sandbox');
    f.src = `${KITS()}shell.html`;
  };
  if (navigator.onLine) {
    f.src = `${KITS()}frame.html?${id}`;
    keep(boot.html);
    if (navigator.serviceWorker?.controller) setTimeout(() => !heard && f.isConnected && void viaShell().catch(() => {}), 6000);
  } else await viaShell();
  return {
    frame: f,
    post: (m) => f.contentWindow?.postMessage(m, '*'),
    call: (call) =>
      new Promise((done) => {
        const i = ++n;
        calls.set(i, done);
        f.contentWindow?.postMessage({ pz: 'call', n: i, call }, '*');
      }),
    close: () => {
      removeEventListener('message', hear);
      f.src = 'about:blank';
    },
  };
}

let stage: HTMLElement | undefined;
/** Runs each check in its own fresh preview, so checks can't affect each other. */
export async function runChecks(
  files: Files,
  kit: Kit,
  tests: string,
  onResult?: (i: number, r: TestResult) => void,
  url?: string,
): Promise<{ results: TestResult[]; error?: Compiled['error'] }> {
  const { r: compiled, test, error } = await compileFiles(files, kit, tests);
  if (compiled.error) return { results: [], error: compiled.error };
  if (error || test === undefined) return { results: [], error: { message: `The checks don't compile: ${error}` } };
  const names = testNames(tests),
    results: TestResult[] = [];
  if (!stage) {
    stage = document.createElement('div');
    stage.className = 'pz-stage';
    stage.style.cssText = 'position:fixed;inset:0;overflow:hidden;z-index:-1;opacity:.001;pointer-events:none';
    stage.setAttribute('aria-hidden', 'true');
    document.body.append(stage);
  }
  const focus = document.activeElement as HTMLElement | null;
  let next = 0,
    turn: Promise<unknown> = Promise.resolve();
  const one = async (i: number) => {
    const f = document.createElement('iframe');
    f.tabIndex = -1;
    f.title = 'Checks';
    f.style.cssText = 'position:absolute;top:0;left:0;border:0;width:1024px;height:768px';
    stage!.append(f);
    let s: Session | undefined,
      release = () => {};
    const r = await new Promise<TestResult>((done) => {
      const t = setTimeout(
        () => done({ name: names[i], ok: false, error: 'This check took too long. Look for code that never finishes.' }),
        25000,
      );
      void start({
        files,
        kit,
        compiled,
        url,
        test: { code: test, i },
        frame: f,
        on: (m) => {
          if (m.t === 'size') {
            f.style.width = `${m.w}px`;
            if (m.h) f.style.height = `${m.h}px`;
            s?.post({ pz: 'sized', n: m.n });
          }
          if (m.t === 'ready') {
            const mine = turn;
            let free = () => {};
            turn = Promise.all([
              mine,
              new Promise<void>((r) => {
                free = r;
                release = r;
              }),
            ]);
            void free;
            void mine.then(() => {
              f.focus({ preventScroll: true });
              f.contentWindow?.postMessage({ pz: 'go' }, '*');
            });
          }
          if (m.t === 'result') {
            clearTimeout(t);
            done(m.r);
          }
        },
      }).then(
        (x) => {
          s = x;
        },
        () => {
          clearTimeout(t);
          done({ name: names[i], ok: false, error: "The preview couldn't be loaded. Check your connection." });
        },
      );
    });
    release();
    s?.close();
    f.remove();
    results[i] = r;
    onResult?.(i, r);
  };
  await Promise.all(
    Array.from({ length: Math.min(4, names.length) }, async () => {
      while (next < names.length) await one(next++);
    }),
  );
  if (focus && document.activeElement !== focus && focus.isConnected) focus.focus({ preventScroll: true });
  return { results };
}
