/** Runs inside the sandboxed preview. Loads modules, stands in for the network, storage and address bar, and runs checks. */
import { makeExpect } from './expect.ts';
import type { ApiCall, Boot, DbTable, FrameMsg } from './types.ts';

type Any = any; // eslint-disable-line
const W = window as Any,
  boot: Boot = W.__pzBoot ?? { modules: {}, files: {}, storage: {}, cookies: '', url: '/', kit: 'html', id: 0 };
document.currentScript?.remove();
const send = (m: FrameMsg) => parent.postMessage({ pz: boot.id, ...m }, '*');
const realFetch = window.fetch.bind(window),
  later = window.setTimeout.bind(window);

/* ---------- console and errors ---------- */
export function show(v: Any, depth = 0, seen = new Set<Any>()): string {
  if (typeof v === 'string') return depth ? JSON.stringify(v) : v;
  if (typeof v === 'function') return `[Function: ${v.name || 'anonymous'}]`;
  if (typeof v === 'bigint') return `${v}n`;
  if (v === null || typeof v !== 'object') return String(v);
  if (seen.has(v)) return '[Circular]';
  seen = new Set(seen).add(v);
  try {
    if (v instanceof Error) return `${v.name}: ${v.message}`;
    if (v instanceof Date) return isNaN(+v) ? 'Invalid Date' : v.toISOString();
    if (v instanceof RegExp) return String(v);
    if (v instanceof Element) {
      const e = v.cloneNode(false) as Element;
      return e.outerHTML.replace(/><\/.*$/, '>') + (v.childNodes.length ? '…' : '');
    }
    if (v instanceof Promise) return 'Promise {…}';
    if (v instanceof Event) return `${v.constructor.name} { type: "${v.type}" }`;
    const name = v.constructor?.name,
      pre = name && name !== 'Object' && name !== 'Array' ? `${name} ` : '';
    if (depth > 3) return `${pre}{…}`;
    if (Array.isArray(v) || v instanceof NodeList || v instanceof HTMLCollection) {
      const a = Array.from(v as Any[]);
      return `${v instanceof Array && pre === '' ? '' : pre}[${a
        .slice(0, 100)
        .map((x) => show(x, depth + 1, seen))
        .join(', ')}${a.length > 100 ? ', …' : ''}]`;
    }
    if (v instanceof Map)
      return `Map(${v.size}) {${[...v].map(([k, x]) => `${show(k, depth + 1, seen)} => ${show(x, depth + 1, seen)}`).join(', ')}}`;
    if (v instanceof Set) return `Set(${v.size}) {${[...v].map((x) => show(x, depth + 1, seen)).join(', ')}}`;
    const ks = Object.keys(v);
    return ks.length
      ? `${pre}{ ${ks
          .slice(0, 40)
          .map((k) => `${/^[\w$]+$/.test(k) ? k : JSON.stringify(k)}: ${show(v[k], depth + 1, seen)}`)
          .join(', ')} }`
      : `${pre}{}`;
  } catch {
    return '[object]';
  }
}
const fmt = (a: Any[]) => {
  if (typeof a[0] === 'string' && /%[sdifoOc]/.test(a[0])) {
    let i = 1;
    const s = a[0].replace(/%([sdifoOc%])/g, (m: string, c: string) =>
      c === '%'
        ? '%'
        : i >= a.length
          ? m
          : c === 'c'
            ? (i++, '')
            : c === 'd' || c === 'i'
              ? String(Math.trunc(Number(a[i++])))
              : c === 'f'
                ? String(Number(a[i++]))
                : show(a[i++], c === 's' ? 0 : 1),
    );
    return [s, ...a.slice(i).map((x) => show(x))].join(' ');
  }
  return a.map((x) => show(x)).join(' ');
};
const where = (e: Any) => {
  const m = /(?:\(|@|at )((?:[\w@./[\]()-]+?)\.(?:[jt]sx?|vue|svelte|mjs)):(\d+)(?::\d+)?\)?/.exec(
    String(e?.stack ?? '').replace(/https?:\/\/[^\s)]*\/kits\/[^\s)]*/g, ''),
  );
  return m && (m[1] in boot.modules || m[1] in boot.files) ? { file: m[1], line: +m[2] } : {};
};
const logs: { level: string; side: string; text: string }[] = [];
let nLogs = 0;
function log(level: 'log' | 'info' | 'warn' | 'error', side: 'page' | 'server', text: string, at: { file?: string; line?: number } = {}) {
  logs.push({ level, side, text });
  if (++nLogs > 500) {
    if (nLogs === 501) send({ t: 'log', level: 'warn', side, text: 'More than 500 messages. The rest are hidden.' });
    return;
  }
  send({ t: 'log', level, side, text: text.slice(0, 5000), ...at });
}
const makeConsole = (side: 'page' | 'server') => {
  /* Quiet while Next.js tries a page out behind the scenes. */
  const out: typeof log = (...a) => (side === 'server' && W.__pzQuiet ? undefined : log(...a));
  const c = Object.create(console) as Any,
    counts: Record<string, number> = {},
    times: Record<string, number> = {};
  const f =
    (l: 'log' | 'info' | 'warn' | 'error') =>
    (...a: Any[]) =>
      out(l, side, fmt(a), l === 'error' ? where(a.find((x) => x instanceof Error)) : {});
  return Object.assign(c, {
    log: f('log'),
    info: f('info'),
    debug: f('log'),
    warn: f('warn'),
    error: f('error'),
    dir: f('log'),
    trace: f('log'),
    group: f('log'),
    groupCollapsed: f('log'),
    groupEnd() {},
    table: (x: Any) => out('log', side, Array.isArray(x) ? x.map((r) => show(r)).join('\n') : show(x)),
    assert: (ok: Any, ...a: Any[]) => {
      if (!ok) out('error', side, `Assertion failed: ${fmt(a)}`);
    },
    count: (k = 'default') => out('log', side, `${k}: ${(counts[k] = (counts[k] ?? 0) + 1)}`),
    time: (k = 'default') => {
      times[k] = performance.now();
    },
    timeEnd: (k = 'default') => out('log', side, `${k}: ${(performance.now() - (times[k] ?? performance.now())).toFixed(1)} ms`),
    clear() {},
  });
};
const pageConsole = makeConsole('page'),
  serverConsole = makeConsole('server');
W.console = pageConsole;
const errors: string[] = [];
const oops = (e: Any, side: 'page' | 'server' = 'page') => {
  const text = e instanceof Error ? `${e.name}: ${e.message}` : show(e);
  errors.push(text);
  log('error', side, text, where(e));
};
addEventListener('error', (e) => {
  if (e.error) {
    oops(e.error);
    e.preventDefault();
  } else if (e.message && !/ResizeObserver loop/.test(e.message)) {
    errors.push(e.message);
    log(
      'error',
      'page',
      e.message.replace(/^Uncaught /, ''),
      e.lineno ? { file: (e.filename || '').split('/').pop(), line: e.lineno } : {},
    );
  }
});
addEventListener('unhandledrejection', (e) => {
  oops(e.reason instanceof Error ? e.reason : new Error(`Unhandled promise rejection: ${show(e.reason)}`));
  e.preventDefault();
});
W.alert = (m: Any) => log('info', 'page', `alert: ${show(m)}`);
W.confirm = (m: Any) => {
  log('info', 'page', `confirm: ${show(m)} (answered yes)`);
  return true;
};
W.prompt = (m: Any, d = '') => {
  log('info', 'page', `prompt: ${show(m)}`);
  return d;
};

/* ---------- loops that never end ---------- */
let tickAt = 0,
  inTick = false,
  loops = 0;
W.__pzL = () => {
  if (++loops % 512) return;
  const now = performance.now();
  if (!inTick) {
    inTick = true;
    tickAt = now;
    later(() => {
      inTick = false;
    }, 0);
  } else if (now - tickAt > 2500) {
    inTick = false;
    throw new Error('This loop ran for more than 2 seconds without a break, so it was stopped. Check the condition that should end it.');
  }
};

/* ---------- storage, cookies and the address bar ---------- */
const saveState = () => send({ t: 'storage', storage: { ...localData }, cookies: jar });
const localData: Record<string, string> = { ...boot.storage };
const makeStorage = (d: Record<string, string>, sync: boolean) => {
  const api: Any = {
    getItem: (k: string) => (Object.hasOwn(d, String(k)) ? d[String(k)] : null),
    setItem: (k: string, v: Any) => {
      d[String(k)] = String(v);
      if (sync) saveState();
    },
    removeItem: (k: string) => {
      delete d[String(k)];
      if (sync) saveState();
    },
    clear: () => {
      for (const k of Object.keys(d)) delete d[k];
      if (sync) saveState();
    },
    key: (i: number) => Object.keys(d)[i] ?? null,
  };
  return new Proxy(api, {
    get: (_t, k) =>
      k === 'length' ? Object.keys(d).length : k in api ? api[k] : typeof k === 'string' && Object.hasOwn(d, k) ? d[k] : undefined,
    set: (_t, k, v) => {
      api.setItem(k, v);
      return true;
    },
    deleteProperty: (_t, k) => {
      api.removeItem(k);
      return true;
    },
    ownKeys: () => Object.keys(d),
    getOwnPropertyDescriptor: (_t, k) =>
      Object.hasOwn(d, k) ? { enumerable: true, configurable: true, value: d[k as string] } : undefined,
  });
};
for (const [n, v] of [
  ['localStorage', makeStorage(localData, true)],
  ['sessionStorage', makeStorage({}, false)],
] as const)
  Object.defineProperty(window, n, { value: v, configurable: true });
let jar = boot.cookies ?? '';
const parseJar = () =>
  Object.fromEntries(
    jar
      .split('; ')
      .filter(Boolean)
      .map((c) => [c.slice(0, c.indexOf('=')), c.slice(c.indexOf('=') + 1)]),
  );
const httpOnly = new Set<string>();
function setCookie(line: string, fromServer = false) {
  const [kv, ...attrs] = line.split(';').map((s) => s.trim()),
    i = kv.indexOf('='),
    k = kv.slice(0, i),
    v = kv.slice(i + 1),
    j = parseJar();
  const at = (n: string) => attrs.find((a) => a.toLowerCase().startsWith(n));
  if (!fromServer && httpOnly.has(k)) return;
  const gone = (at('max-age=') && +at('max-age=')!.slice(8) <= 0) || (at('expires=') && +new Date(at('expires=')!.slice(8)) < Date.now());
  if (gone) {
    delete j[k];
    httpOnly.delete(k);
  } else {
    j[k] = v;
    if (at('httponly')) {
      if (fromServer) httpOnly.add(k);
      else return;
    }
  }
  jar = Object.entries(j)
    .map(([a, b]) => `${a}=${b}`)
    .join('; ');
  saveState();
}
Object.defineProperty(document, 'cookie', {
  configurable: true,
  get: () =>
    Object.entries(parseJar())
      .filter(([k]) => !httpOnly.has(k))
      .map(([a, b]) => `${a}=${b}`)
      .join('; '),
  set: (v) => setCookie(String(v)),
});

const ORIGIN = 'http://localhost:3000';
let here = new URL(boot.url || '/', ORIGIN);
const stack: { url: string; state: Any }[] = [{ url: here.href, state: null }];
let at = 0;
const navigate = (url: string) => {
  const u = new URL(url, here);
  if (u.origin !== ORIGIN) {
    log('info', 'page', `This link would leave the page: ${u.href}`);
    return;
  }
  if (u.pathname + u.search === here.pathname + here.search && u.hash) {
    here = u;
    send({ t: 'url', url: here.pathname + here.search + here.hash });
    document.getElementById(u.hash.slice(1))?.scrollIntoView?.();
    dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  send({ t: 'load', url: u.pathname + u.search + u.hash });
};
W.__pzLocation = new Proxy({} as Any, {
  get: (_t, k) => {
    if (k === 'assign' || k === 'replace') return navigate;
    if (k === 'reload') return () => send({ t: 'load', url: here.pathname + here.search + here.hash });
    if (k === 'toString' || k === Symbol.toPrimitive) return () => here.href;
    return (here as Any)[k];
  },
  set: (_t, k, v) => {
    if (k === 'href') navigate(v);
    else {
      const u = new URL(here);
      (u as Any)[k] = v;
      navigate(u.href);
    }
    return true;
  },
});
const move = (url: string | null | undefined, state: Any, push: boolean) => {
  if (url !== undefined && url !== null) {
    const u = new URL(url, here);
    if (u.origin !== ORIGIN)
      throw new DOMException(
        `A history state object with URL '${u}' cannot be created in a document with origin '${ORIGIN}'.`,
        'SecurityError',
      );
    here = u;
  }
  if (push) {
    stack.length = at + 1;
    stack.push({ url: here.href, state });
    at++;
  } else stack[at] = { url: here.href, state };
  send({ t: 'url', url: here.pathname + here.search + here.hash });
};
W.__pzHistory = {
  pushState: (s: Any, _: string, u?: string) => move(u, structuredClone(s), true),
  replaceState: (s: Any, _: string, u?: string) => move(u, structuredClone(s), false),
  go: (d = 0) =>
    later(() => {
      const n = at + d;
      if (n < 0 || n >= stack.length || !d) return;
      at = n;
      here = new URL(stack[at].url);
      send({ t: 'url', url: here.pathname + here.search + here.hash });
      dispatchEvent(new PopStateEvent('popstate', { state: stack[at].state }));
    }, 0),
  back() {
    this.go(-1);
  },
  forward() {
    this.go(1);
  },
  get state() {
    return stack[at].state;
  },
  get length() {
    return stack.length;
  },
  scrollRestoration: 'auto',
};
addEventListener('click', (e: MouseEvent) => {
  const a = (e.target as Element)?.closest?.('a[href]');
  if (!a || e.defaultPrevented || e.button) return;
  if (e.ctrlKey || e.metaKey || a.getAttribute('target') === '_blank') {
    e.preventDefault();
    return log('info', 'page', `This link opens ${a.getAttribute('href')} in a new tab`);
  }
  const h = a.getAttribute('href')!;
  e.preventDefault();
  if (/^(mailto|tel):/.test(h)) return log('info', 'page', `This link opens ${h}`);
  if (h.startsWith('#')) {
    const id = decodeURIComponent(h.slice(1));
    here = new URL(h, here);
    send({ t: 'url', url: here.pathname + here.search + here.hash });
    const el = id ? document.getElementById(id) : document.documentElement;
    el?.scrollIntoView();
    (el as HTMLElement)?.focus?.({ preventScroll: true });
    dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  navigate(h);
});
const submits: { method: string; url: string; data: Record<string, string> }[] = [];
document.addEventListener('submit', (e) => {
  const f = e.target as HTMLFormElement;
  if (e.defaultPrevented) return;
  e.preventDefault();
  if ((f.method as string) === 'dialog') {
    (f.closest('dialog') as HTMLDialogElement)?.close((e.submitter as HTMLButtonElement)?.value);
    return;
  }
  const fd = new FormData(f, e.submitter),
    data = Object.fromEntries([...fd].map(([k, v]) => [k, String(v)])),
    u = new URL(f.getAttribute('action') || here.href, here),
    method = (f.getAttribute('method') || 'get').toUpperCase();
  if (method === 'GET') u.search = new URLSearchParams(data).toString();
  submits.push({ method, url: u.pathname + u.search, data });
  send({
    t: 'net',
    n: ++netN,
    method,
    url: u.pathname + u.search,
    reqBody: method === 'GET' ? undefined : new URLSearchParams(data).toString(),
    status: 200,
    ms: 0,
  });
  if (boot.test) return;
  if (method === 'GET') send({ t: 'load', url: u.pathname + u.search });
  else if (servers.size)
    void fetch(u.pathname, {
      method,
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(data).toString(),
    });
});

/* ---------- the network ---------- */
type Handler = (r: {
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: Uint8Array | string;
}) => Promise<Response | { status: number; statusText: string; headers: [string, string][]; stream: ReadableStream }>;
const servers = new Map<number, Handler>();
let netN = 0;
W.__pzServe = (port: number, h: Handler | null) => {
  if (h) servers.set(port, h);
  else servers.delete(port);
};
const text = async (b: Any): Promise<string | undefined> =>
  b === undefined || b === null
    ? undefined
    : typeof b === 'string'
      ? b
      : b instanceof URLSearchParams
        ? b.toString()
        : b instanceof FormData
          ? `[form data: ${[...b.keys()].join(', ')}]`
          : b instanceof Blob
            ? await b.text()
            : show(b);
let slow = 0,
  offline = false;
Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => !offline });
async function virtualFetch(input: Any, init: Any = {}): Promise<Response> {
  const raw = input instanceof Request ? input.url.replace(/^https?:\/\/[^/]+\/.*kits\//, '/') : String(input),
    u = new URL(raw, here),
    port = +(u.port || 80),
    n = ++netN,
    t0 = performance.now(),
    method = String(init.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase();
  const local = u.hostname === 'localhost' || u.hostname === '127.0.0.1',
    signal: AbortSignal | undefined = init.signal ?? undefined;
  const url = local ? u.pathname + u.search : u.href;
  if (!local) return realFetch(input, init);
  let body = init.body ?? (input instanceof Request && method !== 'GET' && method !== 'HEAD' ? await input.text() : undefined);
  const headers: Record<string, string> = {};
  new Headers(init.headers ?? (input instanceof Request ? input.headers : {})).forEach((v, k) => {
    headers[k] = v;
  });
  if (body instanceof URLSearchParams) headers['content-type'] ??= 'application/x-www-form-urlencoded;charset=UTF-8';
  if (typeof body === 'string') headers['content-type'] ??= 'text/plain;charset=UTF-8';
  if (body instanceof FormData) {
    const r = new Response(body);
    headers['content-type'] = r.headers.get('content-type')!;
    body = new Uint8Array(await r.arrayBuffer());
  } else if (body instanceof Blob) body = new Uint8Array(await body.arrayBuffer());
  if (jar && init.credentials !== 'omit') headers.cookie = jar;
  send({ t: 'net', n, method, url, reqBody: (await text(init.body))?.slice(0, 4000), reqHeaders: headers });
  if (signal?.aborted) throw signal.reason;
  await new Promise<void>((r, no) => {
    later(r, slow);
    signal?.addEventListener(
      'abort',
      () => {
        send({ t: 'net', n, method, url, failed: 'Cancelled', ms: performance.now() - t0 });
        no(signal.reason);
      },
      { once: true },
    );
  });
  const stop = (m: string): never => {
    send({ t: 'net', n, method, url, failed: m, ms: performance.now() - t0 });
    throw new TypeError('Failed to fetch');
  };
  const h = servers.get(port) ?? (u.port === '3000' || !u.port ? servers.values().next().value : undefined);
  if (offline) stop('You are offline');
  if (!h) return stop(servers.size ? `Nothing is listening on port ${port}` : 'No server is running');
  const aborted = new Promise<never>((_, no) =>
    signal?.addEventListener(
      'abort',
      () => {
        send({ t: 'net', n, method, url, failed: 'Cancelled', ms: performance.now() - t0 });
        no(signal.reason);
      },
      { once: true },
    ),
  );
  const got = await Promise.race([h!({ method, url, headers, body }), aborted]);
  let status: number, statusText: string, hs: [string, string][], stream: ReadableStream | null;
  if (got instanceof Response) {
    status = got.status;
    statusText = got.statusText;
    hs = [...got.headers];
    const c = (got as Any).__cookies ?? got.headers.getSetCookie?.();
    if (c?.length) hs = [...hs.filter(([k]) => k !== 'set-cookie'), ...c.map((x: string) => ['set-cookie', x] as [string, string])];
    stream = got.body;
  } else {
    status = got.status;
    statusText = got.statusText;
    hs = got.headers;
    stream = got.stream;
  }
  for (const [k, v] of hs) if (k.toLowerCase() === 'set-cookie') setCookie(v, true);
  const loc = hs.find(([k]) => k.toLowerCase() === 'location')?.[1];
  const resHeaders = Object.fromEntries(hs.map(([k, v]) => [k.toLowerCase(), v]));
  if (loc && status >= 300 && status < 400 && init.redirect !== 'manual') {
    send({ t: 'net', n, method, url, status, ms: performance.now() - t0, resHeaders });
    return virtualFetch(new URL(loc, u).href, {
      headers: status === 307 || status === 308 ? init.headers : undefined,
      method: status === 307 || status === 308 ? method : 'GET',
      body: status === 307 || status === 308 ? init.body : undefined,
    });
  }
  const live = /text\/event-stream/.test(resHeaders['content-type'] ?? '');
  const [a, b] = !stream || [101, 204, 205, 304].includes(status) ? [null, null] : live ? [stream, null] : stream.tee();
  const res = new Response(a, {
    status: status < 200 ? 200 : status,
    statusText,
    headers: hs.filter(([k]) => k.toLowerCase() !== 'set-cookie'),
  });
  Object.defineProperty(res, 'url', { value: u.href });
  Object.defineProperty(res, 'setCookies', { value: hs.filter(([k]) => k.toLowerCase() === 'set-cookie').map((x) => x[1]) });
  send({ t: 'net', n, method, url, status, ms: performance.now() - t0, resHeaders });
  if (b)
    void new Response(b).text().then(
      (x) => {
        send({ t: 'net', n, method, url, status, ms: performance.now() - t0, resHeaders, resBody: x.slice(0, 8000) });
        if (method !== 'GET') tables();
      },
      () => {},
    );
  return res;
}
W.fetch = (i: Any, o?: Any) => virtualFetch(i, o);
class FakeEventSource extends EventTarget {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSED = 2;
  readyState = 0;
  onmessage: Any;
  onopen: Any;
  onerror: Any;
  url: string;
  private stop = new AbortController();
  private last = '';
  private retry = 3000;
  constructor(url: string) {
    super();
    this.url = new URL(url, here).href;
    void this.go();
  }
  private emit(e: Event) {
    if (this.stop.signal.aborted) return;
    this.dispatchEvent(e);
    (this as Any)[`on${e.type}`]?.(e);
  }
  private async go() {
    let again = true;
    try {
      const r = await virtualFetch(this.url, {
        headers: { accept: 'text/event-stream', ...(this.last ? { 'last-event-id': this.last } : {}) },
        signal: this.stop.signal,
      });
      if (r.status !== 200 || !/text\/event-stream/.test(r.headers.get('content-type') ?? '')) {
        again = false;
        if (r.status === 200) log('error', 'page', 'EventSource: the answer needs the content type text/event-stream.');
        throw 0;
      }
      this.readyState = 1;
      this.emit(new Event('open'));
      const rd = r.body!.getReader(),
        dec = new TextDecoder();
      this.stop.signal.addEventListener('abort', () => void rd.cancel().catch(() => {}));
      let buf = '';
      for (;;) {
        const { done, value } = await rd.read();
        if (done || this.stop.signal.aborted) break;
        buf += dec.decode(value, { stream: true }).replace(/\r\n?/g, '\n');
        let i;
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const ev: Any = { data: [] };
          for (const l of buf.slice(0, i).split('\n')) {
            const m = /^(\w+)(?:: ?(.*))?$/.exec(l);
            if (!m) continue;
            if (m[1] === 'data') ev.data.push(m[2] ?? '');
            else ev[m[1]] = m[2] ?? '';
          }
          buf = buf.slice(i + 2);
          if (ev.id !== undefined) this.last = ev.id;
          if (/^\d+$/.test(ev.retry ?? '')) this.retry = +ev.retry;
          if (ev.data.length) this.emit(new MessageEvent(ev.event ?? 'message', { data: ev.data.join('\n'), lastEventId: this.last }));
        }
      }
    } catch {
      /* closed, refused or cut off */
    }
    if (this.stop.signal.aborted) return;
    this.readyState = again ? 0 : 2;
    this.emit(new Event('error'));
    if (again) later(() => !this.stop.signal.aborted && void this.go(), this.retry);
  }
  close() {
    this.readyState = 2;
    this.stop.abort();
  }
}
W.EventSource = FakeEventSource;
/* Two ends of a WebSocket, both in this page. The server end has the same shape as the 'ws' package. */
const sockets = new Set<Any>();
class End {
  on(e: string, f: Any) {
    (this.h[e] ??= []).push(f);
    return this;
  }
  h: Record<string, Any[]> = {};
  peer?: Any;
  readyState = 1;
  OPEN = 1;
  emit(e: string, ...a: Any[]) {
    for (const f of this.h[e] ?? []) f(...a);
  }
  send(d: Any) {
    const p = this.peer;
    later(() => p.receive(String(d)), 1);
  }
  close(code = 1000, reason = '') {
    if (this.readyState === 3) return;
    this.readyState = 3;
    const p = this.peer;
    later(() => {
      p.closed(code, reason);
      this.emit('close', code, reason);
    }, 1);
  }
  receive(d: string) {
    this.emit('message', d, false);
  }
  closed(code: number, reason = '') {
    if (this.readyState !== 3) {
      this.readyState = 3;
      this.emit('close', code, reason);
    }
  }
}
export class WebSocketServer {
  h: Record<string, Any[]> = {};
  clients = new Set<Any>();
  opts: Any;
  constructor(opts: Any = {}) {
    this.opts = opts;
    sockets.add(this);
  }
  on(e: string, f: Any) {
    (this.h[e] ??= []).push(f);
    return this;
  }
  emit(e: string, ...a: Any[]) {
    for (const f of this.h[e] ?? []) f(...a);
  }
  close() {
    sockets.delete(this);
    for (const c of this.clients) c.close();
  }
}
W.WebSocket = class extends EventTarget {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;
  readyState = 0;
  url: string;
  end?: Any;
  onopen: Any;
  onmessage: Any;
  onclose: Any;
  onerror: Any;
  constructor(url: string) {
    super();
    this.url = String(url);
    later(() => {
      if (this.readyState === 3) return; // closed before it ever connected
      const s = [...sockets].at(-1);
      const n = ++netN;
      if (!s) {
        this.readyState = 3;
        this.fire(new Event('error'));
        this.fire(new CloseEvent('close', { code: 1006 }));
        send({ t: 'net', n, method: 'WS', url: this.url, failed: 'Nothing is listening' });
        return;
      }
      send({ t: 'net', n, method: 'WS', url: this.url, status: 101, ms: 1 });
      const e = new End();
      this.end = e;
      e.peer = this;
      s.clients.add(e);
      e.on('close', () => s.clients.delete(e));
      this.readyState = 1;
      s.emit('connection', e, {
        url: ((u) => u.pathname + u.search)(new URL(this.url, ORIGIN)),
        headers: { cookie: jar, origin: ORIGIN, host: 'localhost:3000' },
        socket: { remoteAddress: '127.0.0.1' },
      });
      this.fire(new Event('open'));
    }, 2);
  }
  fire(e: Event) {
    this.dispatchEvent(e);
    (this as Any)[`on${e.type}`]?.(e);
  }
  send(d: Any) {
    if (this.readyState !== 1) throw new DOMException('Still in CONNECTING state', 'InvalidStateError');
    const e = this.end;
    later(() => e.receive(String(d)), 1);
  }
  receive(d: string) {
    if (this.readyState === 1) this.fire(new MessageEvent('message', { data: d }));
  }
  closed(code: number, reason = '') {
    if (this.readyState !== 3) {
      this.readyState = 3;
      this.fire(new CloseEvent('close', { code, reason: String(reason), wasClean: true }));
    }
  }
  close(code = 1000, reason = '') {
    if (this.readyState === 3) return;
    this.readyState = 3;
    const e = this.end;
    later(() => {
      e?.closed(code, reason);
      this.fire(new CloseEvent('close', { code, reason, wasClean: true }));
    }, 1);
  }
};

/* ---------- pictures from the workspace ---------- */
{
  const local = (v: Any) => {
    const f = String(v)
        .replace(/^http:\/\/localhost:3000/, '')
        .replace(/^(\.\/|\/)/, ''),
      s = /\.svg$/i.test(f) ? (boot.files[f] ?? boot.files[`public/${f}`]) : undefined;
    return s ? `data:image/svg+xml,${encodeURIComponent(s)}` : v;
  };
  const set0 = Element.prototype.setAttribute;
  HTMLImageElement.prototype.setAttribute = function (k: string, v: string) {
    set0.call(this, k, k.toLowerCase() === 'src' ? local(v) : v);
  };
  const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')!;
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    ...d,
    set(v) {
      d.set!.call(this, local(v));
    },
  });
}

/* ---------- modules ---------- */
const lib: Record<string, Any> = {},
  libCache: Record<string, Any> = {};
W.__pzDefine = (o: Record<string, Any>) => {
  document.currentScript?.remove();
  Object.assign(lib, o);
};
const procOn: Record<string, Any[]> = {};
const proc: Any = {
  env: { NODE_ENV: 'development', PORT: '3000' } as Record<string, string>,
  argv: ['node', 'server.js'],
  platform: 'linux',
  version: 'v26.0.0',
  versions: { node: '26.0.0' },
  cwd: () => '/app',
  on: (e: string, f: Any) => {
    (procOn[e] ??= []).push(f);
    return proc;
  },
  once: (e: string, f: Any) => proc.on(e, f),
  off: (e: string, f: Any) => {
    procOn[e] = (procOn[e] ?? []).filter((x) => x !== f);
    return proc;
  },
  emit: (e: string, ...a: Any[]) => {
    for (const f of procOn[e] ?? []) f(...a);
    return !!procOn[e]?.length;
  },
  kill: (_: Any, sig = 'SIGTERM') => proc.emit(sig, sig),
  exit: (c = 0) => {
    throw new Error(`The program called process.exit(${c})`);
  },
  nextTick: (f: Any, ...a: Any[]) => queueMicrotask(() => f(...a)),
  hrtime: Object.assign(() => [0, performance.now() * 1e6], { bigint: () => BigInt(Math.round(performance.now() * 1e6)) }),
  uptime: () => performance.now() / 1000,
  memoryUsage: () => ({ heapUsed: 0, rss: 0 }),
  stdout: { write: (s: string) => log('log', 'server', s.replace(/\n$/, '')) },
  stderr: { write: (s: string) => log('error', 'server', s) },
  emitWarning() {},
};
for (const l of (boot.files['.env'] ?? '').split('\n')) {
  const m = /^\s*([\w.]+)\s*=\s*"?(.*?)"?\s*$/.exec(l);
  if (m) proc.env[m[1]] = m[2];
}
W.process = { env: proc.env, nextTick: proc.nextTick };
W.global = window;
W.__webpack_require__ = Object.assign((id: string) => W.__pzWebpack(id), { u: (x: string) => x });
W.__webpack_chunk_load__ = () => Promise.resolve();
W.__pzWindow = new Proxy(window, {
  get: (t: Any, k) => {
    if (k === 'location') return W.__pzLocation;
    if (k === 'history') return W.__pzHistory;
    const v = t[k];
    return typeof v === 'function' && !v.prototype ? v.bind(t) : v;
  },
  set: (t: Any, k, v) => {
    t[k] = v;
    return true;
  },
});
W.__pzRun = (n: string) => {
  document.currentScript?.remove();
  try {
    (0, eval)(`${boot.modules[n].code}\n//# sourceURL=${n.replace(/#\d+$/, '')}`);
  } catch (e) {
    oops(e);
  }
};
const SUB: Record<string, [string, string]> = {
  svelte: ['svelte/kit-all', 'svelte'],
  'svelte/internal/client': ['svelte/kit-all', 'client'],
  ...Object.fromEntries(
    ['store', 'motion', 'transition', 'animate', 'easing', 'reactivity'].map((x) => [`svelte/${x}`, ['svelte/kit-all', x]]),
  ),
  '@angular/core': ['angular-all', 'core'],
  '@angular/common': ['angular-all', 'common'],
  '@angular/platform-browser': ['angular-all', 'platform'],
  '@angular/forms': ['angular-all', 'forms'],
  rxjs: ['angular-all', 'rxjs'],
  hono: ['hono-all', 'hono'],
  ...Object.fromEntries(
    [
      ['cookie', 'cookie'],
      ['cors', 'cors'],
      ['logger', 'logger'],
      ['http-exception', 'exception'],
      ['jwt', 'jwt'],
      ['streaming', 'streaming'],
      ['validator', 'validator'],
      ['secure-headers', 'secure'],
      ['csrf', 'csrf'],
      ['etag', 'etag'],
      ['timing', 'timing'],
    ].map(([a, b]) => [`hono/${a}`, ['hono-all', b]]),
  ),
};
const own: Record<string, () => Any> = {
  ws: () => {
    class WebSocket extends W.WebSocket {}
    Object.assign(WebSocket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3, Server: WebSocketServer, WebSocketServer, WebSocket });
    return { __esModule: true, WebSocketServer, WebSocket, default: WebSocket };
  },
  '@hono/node-server': () => ({
    __esModule: true,
    serve: (o: Any, cb?: Any) => {
      const app = o.fetch ? o : { fetch: o },
        port = o.port ?? 3000;
      W.__pzServe(port, async (r: Any) => {
        const cookies: string[] = [];
        const rq = new Request(new URL(r.url, `http://localhost:${port}`), { method: r.method, body: r.body });
        const h = new Headers(r.headers);
        Object.defineProperty(rq, 'headers', { value: withCookie(h, r.headers) });
        const res: Response = await app.fetch(rq, {}, {});
        (res as Any).headers.getSetCookie?.().forEach((c: string) => cookies.push(c));
        Object.defineProperty(res, '__cookies', { value: (res as Any).__set ?? cookies });
        return res;
      });
      later(() => cb?.({ port, address: '127.0.0.1' }), 0);
      return { close: () => W.__pzServe(port, null) };
    },
  }),
};
/* Browsers hide the Cookie header on Request and Set-Cookie on Response. Servers need both, so put them back. */
function withCookie(h: Headers, raw: Record<string, string>) {
  const g = h.get.bind(h);
  Object.defineProperty(h, 'get', { value: (k: string) => (k.toLowerCase() in raw ? raw[k.toLowerCase()] : g(k)) });
  return h;
}
{
  const setC = new WeakMap<Headers, string[]>(),
    P = Headers.prototype,
    S = P.set,
    A = P.append,
    G = P.getSetCookie,
    get0 = P.get;
  const add = (h: Headers, v: string, reset: boolean) => setC.set(h, reset ? [v] : [...(setC.get(h) ?? []), v]);
  P.append = function (k, v) {
    if (String(k).toLowerCase() === 'set-cookie') add(this, String(v), false);
    else A.call(this, k, v);
  };
  P.set = function (k, v) {
    if (String(k).toLowerCase() === 'set-cookie') add(this, String(v), true);
    else S.call(this, k, v);
  };
  P.getSetCookie = function () {
    return setC.get(this) ?? G?.call(this) ?? [];
  };
  P.get = function (k) {
    return String(k).toLowerCase() === 'set-cookie' && setC.has(this) ? setC.get(this)!.join(', ') : get0.call(this, k);
  };
  const R0 = window.Response;
  W.Response = new Proxy(R0, {
    construct(t, [b, i = {}], nt) {
      const r = Reflect.construct(t, [b, i], nt);
      const src: Any = i.headers;
      const c =
        src instanceof Headers
          ? src.getSetCookie()
          : Array.isArray(src)
            ? src.filter(([k]) => String(k).toLowerCase() === 'set-cookie').map((x) => x[1])
            : src && typeof src === 'object'
              ? Object.entries(src)
                  .filter(([k]) => k.toLowerCase() === 'set-cookie')
                  .flatMap(([, v]) => v as Any)
              : [];
      if (c.length) setC.set(r.headers, c);
      return r;
    },
  });
  const H0 = window.Headers;
  W.Headers = new Proxy(H0, {
    construct(t, [i], nt) {
      const h = Reflect.construct(t, i === undefined ? [] : [i], nt);
      if (i instanceof H0) {
        const c = i.getSetCookie();
        if (c.length) setC.set(h, [...c]);
      }
      return h;
    },
  });
}

function libName(n: string, layer: string): string | undefined {
  if (layer === 'rsc' && `rsc:${n}` in lib) return `rsc:${n}`;
  if (n in lib) return n;
  const b = n.replace(/^node:/, '');
  if (`node:${b}` in lib) return `node:${b}`;
  return undefined;
}
export function requireLib(n: string, layer = 'page'): Any {
  if (own[n]) return (libCache[n] ??= own[n]());
  const s = SUB[n];
  if (s && s[0] in lib) return requireLib(s[0])[s[1]];
  if (n === 'svelte/internal/disclose-version' || n === 'svelte/internal/flags/async' || n === 'svelte/internal/flags/tracing') return {};
  if (n === 'svelte/internal/flags/legacy') {
    requireLib('svelte/kit-all').legacy();
    return {};
  }
  if (n === 'svelte/internal/init-operations') {
    requireLib('svelte/kit-all').init();
    return {};
  }
  const k = libName(n, layer);
  if (!k) throw new Error(`Cannot find module '${n}'. This workspace has no package with that name.`);
  if (libCache[k]) return libCache[k].exports;
  const m = (libCache[k] = { exports: {} as Any });
  const B = libName('buffer', layer);
  lib[k](
    (x: string) => requireLib(x, k.startsWith('rsc') ? 'rsc' : 'page'),
    m,
    m.exports,
    W.__pzLocation,
    W.__pzHistory,
    proc,
    B && k !== B ? requireLib('buffer').Buffer : undefined,
    window,
  );
  return m.exports;
}
W.__pzLib = requireLib;
const EXT = [
  '',
  '.js',
  '.jsx',
  '.ts',
  '.tsx',
  '.mjs',
  '.vue',
  '.svelte',
  '.json',
  '.css',
  '/index.js',
  '/index.jsx',
  '/index.ts',
  '/index.tsx',
];
export function resolveFile(spec: string, from: string): string | undefined {
  const base = spec.startsWith('@/')
    ? [`src/${spec.slice(2)}`, spec.slice(2)]
    : spec.startsWith('/')
      ? [spec.slice(1)]
      : [join(from.split('/').slice(0, -1).join('/'), spec)];
  for (const b of base) for (const e of EXT) if (b + e in boot.modules) return b + e;
  for (const b of base)
    if (/\.jsx?$/.test(b)) {
      const t = b.replace(/\.js(x?)$/, '.ts$1');
      if (t in boot.modules) return t;
    }
  return undefined;
}
function join(a: string, b: string) {
  const out = a ? a.split('/') : [];
  for (const p of b.split('/')) {
    if (p === '..') out.pop();
    else if (p && p !== '.') out.push(p);
  }
  return out.join('/');
}
const styled = new Set<string>();
export function addCss(path: string, css: string) {
  if (styled.has(path)) return;
  styled.add(path);
  const s = document.createElement('style');
  if (/@import\s+["']tailwindcss|@tailwind /.test(css)) s.type = 'text/tailwindcss';
  s.dataset.from = path;
  s.textContent = css;
  document.head.append(s);
}
const graphs: Record<string, Record<string, { exports: Any }>> = {};
export function load(path: string, layer = 'page', hook?: (path: string, layer: string) => Any): Any {
  const g = (graphs[layer] ??= {});
  if (g[path]) return g[path].exports;
  const src = boot.modules[path];
  const m = (g[path] = { exports: {} as Any });
  if (path.endsWith('.json')) return (m.exports = JSON.parse(boot.files[path]));
  if (path.endsWith('.css')) {
    addCss(path, src.css ?? '');
    return (m.exports = src.classes ? { __esModule: true, default: src.classes } : {});
  }
  if (src.css) addCss(path, src.css);
  const req = (n: string): Any => {
    if (!/^(\.|\/|@\/)/.test(n)) {
      const h = hook?.(n, layer);
      return h ?? requireLib(n, layer);
    }
    const f = resolveFile(n, path);
    if (!f) throw new Error(`Cannot find '${n}', imported from ${path}. Check the spelling and the folder.`);
    return hook?.(f, layer) ?? load(f, layer, hook);
  };
  const fn = (0, eval)(
    `(function(require,module,exports,process,Buffer,console${layer === 'rsc' ? ',fetch' : ''}){${src.code}\n})\n//# sourceURL=${path}`,
  );
  try {
    fn(
      req,
      m,
      m.exports,
      proc,
      layer !== 'page' && 'node:buffer' in lib ? requireLib('buffer').Buffer : undefined,
      layer === 'page' ? pageConsole : serverConsole,
      W.__pzServerFetch,
    );
  } catch (e) {
    delete g[path];
    throw e;
  }
  return m.exports;
}
W.__pzLoad = load;
W.__pzResolve = resolveFile;
W.__pzMods = boot.modules;
W.__pzNet = { send, log, navigate, here: () => here, jar: () => jar, setCookie, oops };

/* ---------- database view ---------- */
let dbT: Any;
W.__pzQuery = () => {
  clearTimeout(dbT);
  dbT = later(tables, 60);
};
function readTables(): DbTable[] {
  const out: DbTable[] = [];
  for (const [n, d] of (W.__pzDbs as Map<string, Any>) ?? []) {
    const r = d._db.exec("select name from sqlite_master where type='table' and name not like 'sqlite_%' order by rowid")[0];
    for (const [t] of r?.values ?? []) {
      const q = `"${String(t).replace(/"/g, '""')}"`,
        a = d._db.exec(`select * from ${q} limit 50`)[0],
        c = d._db.exec(`pragma table_info(${q})`)[0],
        k = d._db.exec(`select count(*) from ${q}`)[0];
      out.push({
        name: (W.__pzDbs.size > 1 ? `${n}: ` : '') + t,
        columns: a?.columns ?? c.values.map((x: Any) => x[1]),
        rows: a?.values ?? [],
        total: k.values[0][0],
      });
    }
  }
  return out;
}
function tables() {
  if (W.__pzDbs)
    try {
      send({ t: 'db', tables: readTables() });
    } catch {
      /* mid-transaction */
    }
}

/* ---------- checks ---------- */
const tests: { name: string; fn: () => Any }[] = [];
let sizeN = 0;
const sizes = new Map<number, () => void>();
const wait = (ms = 0) => new Promise<void>((r) => later(r, ms)),
  frameTick = () =>
    new Promise<void>((r) => {
      let d = false;
      const f = () => {
        if (!d) {
          d = true;
          r();
        }
      };
      requestAnimationFrame(() => requestAnimationFrame(f));
      later(f, 120);
    });
const settle = async () => {
  await wait(0);
  await wait(0);
};
/** On a slow machine a framework can still be busy with its first drawing. Nobody would judge a page before they see it, so the tests don't either.
 *  An app that draws nothing on purpose isn't held up for long. */
const drawn = async () => {
  const root = document.querySelector('#root, #app, app-root');
  if (!root || bootError) return;
  for (let i = 0; i < 100 && !root.childNodes.length && !bootError; i++) await wait(10);
};
const viewport = async (w: number, h?: number) => {
  const n = ++sizeN;
  await new Promise<void>((r) => {
    sizes.set(n, r);
    send({ t: 'size', w, h, n });
    later(r, 1500);
  });
  /* The host answers once it has changed the size, but this document may hear about it a moment later. */
  for (let i = 0; i < 60 && (innerWidth !== Math.round(w) || (h && innerHeight !== Math.round(h))); i++) await wait(16);
  await frameTick();
};
/* Real browsers close dialogs with Escape and keep Tab inside them. Simulated keys don't, so do the same here. */
const topModal = () => [...document.querySelectorAll<HTMLDialogElement>('dialog')].filter((d) => d.matches(':modal')).at(-1);
if (boot.test) {
  addEventListener('keydown', (e) => {
    if (e.isTrusted || (e as KeyboardEvent).key !== 'Escape' || e.defaultPrevented) return;
    const p = [...document.querySelectorAll<HTMLElement>('[popover]')].filter((x) => x.matches(':popover-open')).at(-1),
      d = topModal();
    if (p && (!d || d.contains(p))) p.hidePopover();
    else if (d && d.dispatchEvent(new Event('cancel', { cancelable: true }))) d.close();
  });
}
const keepInside = (back: boolean) => {
  const d = topModal();
  if (!d || d.contains(document.activeElement)) return;
  const f = [...d.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, [tabindex]')].filter(
    (x) => !x.matches(':disabled, [tabindex="-1"]') && x.offsetParent !== null,
  );
  (f[back ? f.length - 1 : 0] ?? d).focus();
};
async function runTest(i: number, code: string) {
  const T = requireLib('@testing-library/dom'),
    ue = requireLib('@testing-library/user-event');
  T.configure({
    asyncUtilTimeout: 2000,
    getElementError: (m: string) => {
      const e = new Error(String(m).split('\n\n')[0]);
      e.name = 'TestingLibraryElementError';
      return e;
    },
  });
  const U = (ue.default ?? ue.userEvent).setup({ delay: 0 }),
    user = new Proxy(U, {
      get: (t, k) =>
        typeof t[k] === 'function'
          ? async (...a: Any[]) => {
              const r = await t[k](...a);
              if (k === 'tab') keepInside(!!a[0]?.shift);
              await settle();
              return r;
            }
          : t[k],
    });
  const call =
    (method: string) =>
    async (url: string, body?: Any, headers: Record<string, string> = {}) => {
      const r = await virtualFetch(url, {
          method,
          headers: { ...(body !== undefined && typeof body !== 'string' ? { 'content-type': 'application/json' } : {}), ...headers },
          body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
          redirect: 'manual',
        }),
        t = await r.text();
      let data: Any = t;
      try {
        data = JSON.parse(t);
      } catch {
        /* plain text */
      }
      return { status: r.status, headers: Object.fromEntries(r.headers), cookies: (r as Any).setCookies ?? [], text: t, data };
    };
  const api = {
    get: call('GET'),
    post: call('POST'),
    put: call('PUT'),
    patch: call('PATCH'),
    delete: call('DELETE'),
    options: call('OPTIONS'),
    call: (m: string, ...a: [string, Any?, Any?]) => call(m)(...a),
  };
  const $ = (s: string) => document.querySelector(s),
    $$ = (s: string) => [...document.querySelectorAll(s)];
  const el = (x: Any): Element => {
    const e = typeof x === 'string' ? $(x) : x;
    if (!e) throw new Error(`Nothing on the page matches ${show(x, 1)}.`);
    return e;
  };
  const box: Any = {
    test: (name: string, fn: Any) => tests.push({ name, fn }),
    expect: makeExpect(show, requireLib('dom-accessibility-api').computeAccessibleName),
    screen: T.screen,
    within: T.within,
    waitFor: T.waitFor,
    fireEvent: T.fireEvent,
    user,
    wait,
    frame: frameTick,
    viewport,
    $,
    $$,
    css: (x: Any, p: string, pseudo?: string) => {
      const c = getComputedStyle(el(x), pseudo);
      return p.startsWith('--') ? c.getPropertyValue(p).trim() : ((c as Any)[p] ?? c.getPropertyValue(p));
    },
    rect: (x: Any) => el(x).getBoundingClientRect(),
    source: (f: string) => {
      if (!(f in boot.files)) throw new Error(`There's no file called ${f}.`);
      return boot.files[f];
    },
    files: boot.files,
    api,
    logs: () => logs.map((l) => l.text),
    errors: () => errors,
    submits,
    network: {
      slow: (ms: number) => {
        slow = ms;
      },
      offline: (v: boolean) => {
        offline = v;
        dispatchEvent(new Event(v ? 'offline' : 'online'));
      },
    },
    location: W.__pzLocation,
    history: W.__pzHistory,
    load: (f: string) => {
      const p = resolveFile(`/${f}`, '');
      if (!p) throw new Error(`There's no file called ${f}.`);
      if (boot.kit === 'next' && !boot.modules[p]?.client) return W.__pzLoadServer(p);
      return load(p, boot.kit === 'api' || p.startsWith('server/') ? 'server' : 'page');
    },
    /* So a check can use import('vue') or import('./src/cart.js') too. */
    require: (n: string) =>
      /^[./]/.test(n) ? box.load(n.replace(/^(\.?\/)+/, '')) : requireLib(n, boot.kit === 'api' ? 'server' : 'page'),
    db: (sql: string, ...a: Any[]) => {
      const d = [...(W.__pzDbs?.values() ?? [])][0];
      if (!d) throw new Error('No database is open.');
      return d.prepare(sql).all(...a);
    },
    goto: undefined,
    /* Would `next build` accept this page? Gives null, or the reason it wouldn't. */
    prerenders: (url = '/') => W.__pzPrerenders(url),
  };
  (0, eval)(`(function(${Object.keys(box).join(',')}){${code}\n})\n//# sourceURL=checks.js`)(...Object.values(box));
  if (i === 0) send({ t: 'tests', names: tests.map((t) => t.name) });
  const t = tests[i];
  if (!t) return;
  try {
    if (bootError) throw bootError;
    await Promise.race([
      t.fn(),
      wait(9000).then(() => {
        throw new Error('This check took too long.');
      }),
    ]);
    send({ t: 'result', i, r: { name: t.name, ok: true } });
  } catch (e: Any) {
    const first = errors[0] && !String(e?.message).includes(errors[0]) ? ` The page also reported: ${errors[0]}` : '';
    send({
      t: 'result',
      i,
      r: { name: t.name, ok: false, error: (String(e?.message ?? show(e)).replace(/\u001b\[\d+m/g, '') + first).slice(0, 700) },
    });
  }
}

/* ---------- start ---------- */
let bootError: Any,
  goNow = () => {};
const gone = new Promise<void>((r) => {
  goNow = r;
});
addEventListener('message', async (e) => {
  if (e.source !== parent || !e.data) return;
  const d = e.data;
  if (d.pz === 'sized') {
    sizes.get(d.n)?.();
    sizes.delete(d.n);
  }
  if (d.pz === 'go') goNow();
  if (d.pz === 'back') W.__pzHistory.back();
  if (d.pz === 'forward') W.__pzHistory.forward();
  if (d.pz === 'net') {
    slow = d.slow ?? slow;
    offline = d.offline ?? offline;
  }
  if (d.pz === 'call') {
    const c = d.call as ApiCall,
      t0 = performance.now();
    try {
      const r = await virtualFetch(c.url, { method: c.method, headers: c.headers, body: c.body || undefined, redirect: 'manual' });
      const body = await r.text();
      send({
        t: 'answer',
        n: d.n,
        res: {
          status: r.status,
          statusText: r.statusText,
          headers: {
            ...Object.fromEntries(r.headers),
            ...((r as Any).setCookies?.length ? { 'set-cookie': (r as Any).setCookies.join(', ') } : {}),
          },
          body,
          ms: performance.now() - t0,
        },
      });
    } catch (x: Any) {
      send({
        t: 'answer',
        n: d.n,
        res: { status: 0, statusText: '', headers: {}, body: '', ms: performance.now() - t0, error: String(x?.message ?? x) },
      });
    }
  }
});
async function start() {
  let asked = false;
  /** Checks take turns. The app starts when its turn comes, or its timers would run out while it waits. */
  const turn = async () => {
    if (asked) return;
    asked = true;
    send({ t: 'ready' });
    await Promise.race([gone, wait(20000)]);
  };
  try {
    if (boot.wasm) W.__pzSql = await W.initSqlJs({ wasmBinary: boot.wasm });
    if ('node:fs' in lib) W.__pzFs = new Map(Object.entries(boot.files));
    if (boot.serverEntry) {
      const m = load(boot.serverEntry, 'server'),
        app = m.default;
      if (app?.fetch && !servers.size) own['@hono/node-server']().serve(app);
      await wait(0);
      tables();
    }
    if (boot.test) {
      requireLib('@testing-library/dom');
      requireLib('@testing-library/user-event');
      await turn();
    }
    if (boot.kit === 'next') await W.__pzNext(boot);
    else if (boot.entry) load(boot.entry);
  } catch (e) {
    bootError = e;
    oops(e);
  }
  await wait(0);
  if (!boot.test) send({ t: 'ready' });
  else {
    await turn();
    await settle();
    await drawn();
    await frameTick();
    await runTest(boot.test.i, boot.test.code);
  }
}
if (W.__pzBoot) {
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => void start());
  else void start();
}
