/** A small model of the Next.js App Router that runs in one page.
 *  React Server Components, client references and server functions are React's own; the file router, cache and next/* modules here are ours. */
import type { Boot } from './types.ts';
type Any = any; // eslint-disable-line
const W = window as Any,
  net = W.__pzNet;
const actions = new Map<string, Any>(),
  cache = new Map<string, { v: Promise<Any>; tags: Set<string>; until: number; stale: number; old?: boolean }>();
let inline = 0;

const digestError = (name: string, digest: string) => Object.assign(new Error(name), { digest });
interface Ctx {
  url: URL;
  headers: Record<string, string>;
  revalidated: boolean;
  action: boolean;
  cacheScope?: { tags: Set<string>; until: number; stale: number };
}
let ctx: Ctx = { url: new URL('http://localhost:3000/'), headers: {}, revalidated: false, action: false };
const LIFE: Record<string, [number, number]> = {
  seconds: [1, 60],
  minutes: [60, 3600],
  hours: [3600, 86400],
  days: [86400, 604800],
  weeks: [604800, 2592000],
  max: [2592000, 31536000],
  default: [900, Infinity],
};
const HOOKS = [
  'useState',
  'useEffect',
  'useReducer',
  'useRef',
  'useContext',
  'createContext',
  'useLayoutEffect',
  'useInsertionEffect',
  'useImperativeHandle',
  'useSyncExternalStore',
  'useTransition',
  'useDeferredValue',
  'useOptimistic',
  'useActionState',
  'useEffectEvent',
  'Component',
];

W.__pzNext = async (boot: Boot) => {
  const mods = boot.modules,
    S = W.__pzLib('rsc-server'),
    C = W.__pzLib('rsc-client'),
    R = W.__pzLib('react'),
    D = W.__pzLib('react-dom/client'),
    RS = W.__pzLib('react', 'rsc'),
    jsxS = W.__pzLib('react/jsx-runtime', 'rsc');
  const h = R.createElement,
    sh = RS.createElement,
    root = Object.keys(mods).some((f) => f.startsWith('src/app/')) ? 'src/app/' : 'app/';
  const clientMap = new Proxy(
    {},
    { get: (_t, k) => (typeof k !== 'string' || k.includes('#') ? undefined : { id: k, chunks: [], name: '' }) },
  );
  W.__pzWebpack = (id: string) => (id in shared ? shared[id] : loadPage(id));

  /* ----- actions and cached functions ----- */
  const register = (f: Any, id: string) => {
    actions.set(id, f);
    return S.registerServerReference(f, id, null);
  };
  W.__pzAction = (f: Any) => register(f, `inline_${f.name || 'action'}_${++inline}`);
  /* Next.js writes cached results down, so only values it can write are allowed. SQLite rows have no prototype, which is the usual surprise. */
  const plain = (v: Any, id: string, seen = new Set<Any>()): void => {
    if (v === null || typeof v !== 'object' || v.$$typeof || seen.has(v)) return;
    seen.add(v);
    if (
      v instanceof Date ||
      v instanceof Promise ||
      v instanceof Error ||
      v instanceof FormData ||
      ArrayBuffer.isView(v) ||
      v instanceof ArrayBuffer
    )
      return;
    if (v instanceof Map) return [...v].flat().forEach((x) => plain(x, id, seen));
    if (Array.isArray(v) || v instanceof Set) return [...v].forEach((x) => plain(x, id, seen));
    if (Object.getPrototypeOf(v) !== Object.prototype)
      throw new Error(
        `The cached function ${id} returned something that isn't a plain object. Only plain objects, and a few built-ins, can be cached. Classes or null prototypes are not supported. Copy database rows first: rows.map((row) => ({ ...row })).`,
      );
    Object.values(v).forEach((x) => plain(x, id, seen));
  };
  /* While a page is being tried for prerendering, request data never arrives, as at build time. */
  let trying: { asked: Set<string>; busy: number } | undefined;
  const never = new Promise<never>(() => {});
  const atRequest = <T>(name: string, v: T): Promise<T> => {
    if (!trying || ctx.cacheScope) return Promise.resolve(v);
    trying.asked.add(name);
    return never;
  };
  const say = (level: string, text: string) => trying || net.log(level, 'server', text);
  W.__pzServerFetch = (...a: Any[]) => (trying && !ctx.cacheScope ? atRequest('fetch()', null) : W.fetch(...a));
  W.__pzCache =
    (f: Any, id: string) =>
    async (...a: Any[]) => {
      const key = `${id}(${a
          .map((x) => {
            try {
              return JSON.stringify(x);
            } catch {
              return '?';
            }
          })
          .join(',')})`,
        hit = cache.get(key),
        now = Date.now();
      const short = key.length > 90 ? `${key.slice(0, 90)}…` : key;
      const compute = () => {
        const outer = ctx.cacheScope,
          scope = { tags: new Set<string>(), until: LIFE.default[0], stale: 0 };
        ctx.cacheScope = scope;
        const entry = { v: undefined as Any, tags: scope.tags, until: Infinity, stale: 0 };
        entry.v = (async () => {
          try {
            const v = await f(...a);
            plain(v, id);
            return v;
          } finally {
            entry.until = Date.now() + scope.until * 1000;
            if (ctx.cacheScope === scope) ctx.cacheScope = outer;
          }
        })();
        return entry;
      };
      if (hit && now < hit.until) {
        ctx.cacheScope && hit.tags.forEach((t) => ctx.cacheScope!.tags.add(t));
        if (!hit.old) {
          say('info', `cache hit: ${short}`);
          return hit.v;
        }
        /* Marked stale by revalidateTag: this visitor still gets the old value while a new one is made for the next. */
        net.log('info', 'server', `cache stale: ${short}, making a fresh one`);
        hit.old = false;
        setTimeout(() => {
          const e = compute();
          e.v.then(
            () => cache.set(key, e),
            () => {},
          );
        }, 0);
        return hit.v;
      }
      say('info', `cache miss: ${short}`);
      const entry = compute(),
        t = trying;
      if (t) {
        t.busy++;
        entry.v.then(
          () => t.busy--,
          () => t.busy--,
        );
      }
      entry.v.catch(() => cache.delete(key));
      cache.set(key, entry);
      return entry.v;
    };
  const dropTag = (t: string, soft = false) => {
    for (const [k, e] of cache)
      if (e.tags.has(t)) {
        if (soft) e.old = true;
        else cache.delete(k);
      }
    ctx.revalidated = true;
    net.log('info', 'server', `cache: ${soft ? 'marked stale' : 'dropped'} everything tagged "${t}"`);
  };

  /* ----- next/* for both sides ----- */
  const dynamicApi = (n: string) => {
    if (ctx.cacheScope)
      throw new Error(
        `Route used \`${n}\` inside "use cache". Accessing request data inside a cached function is not allowed. Read it outside and pass what you need as an argument.`,
      );
  };
  const cookies = async () => {
    dynamicApi('cookies()');
    await atRequest('cookies()', 0);
    const j = () =>
      Object.fromEntries(
        net
          .jar()
          .split('; ')
          .filter(Boolean)
          .map((c: string) => [c.slice(0, c.indexOf('=')), decodeURIComponent(c.slice(c.indexOf('=') + 1))]),
      );
    const w = (k: string) => {
      if (!ctx.action) throw new Error('Cookies can only be modified in a Server Action or Route Handler.');
      void k;
    };
    return {
      get: (k: string) => (k in j() ? { name: k, value: j()[k] } : undefined),
      getAll: () => Object.entries(j()).map(([name, value]) => ({ name, value })),
      has: (k: string) => k in j(),
      set: (k: Any, v?: string, o: Any = {}) => {
        w('set');
        if (typeof k === 'object') {
          o = k;
          v = k.value;
          k = k.name;
        }
        net.setCookie(
          `${k}=${encodeURIComponent(String(v))}${o.maxAge !== undefined ? `; Max-Age=${o.maxAge}` : ''}${o.httpOnly ? '; HttpOnly' : ''}; Path=/`,
          true,
        );
        ctx.revalidated = true;
      },
      delete: (k: string) => {
        w('delete');
        net.setCookie(`${k}=; Max-Age=0`, true);
        ctx.revalidated = true;
      },
      toString: () => net.jar(),
    };
  };
  const redirect = (url: string) => {
      throw digestError('NEXT_REDIRECT', `NEXT_REDIRECT;${url}`);
    },
    notFound = () => {
      throw digestError('NEXT_HTTP_ERROR_FALLBACK;404', 'NEXT_HTTP_ERROR_FALLBACK;404');
    };
  class NextResponse extends W.Response {
    constructor(b?: Any, i?: Any) {
      super(b, i);
      this.cookies = {
        set: (k: Any, v?: string, o: Any = {}) => {
          if (typeof k === 'object') {
            o = k;
            v = k.value;
            k = k.name;
          }
          (this as Any).headers.append(
            'set-cookie',
            `${k}=${v}; Path=/${o.httpOnly ? '; HttpOnly' : ''}${o.maxAge !== undefined ? `; Max-Age=${o.maxAge}` : ''}`,
          );
        },
        delete: (k: string) => (this as Any).headers.append('set-cookie', `${k}=; Max-Age=0`),
      };
    }
    cookies: Any;
    static json(d: Any, i: Any = {}) {
      return new NextResponse(JSON.stringify(d), { ...i, headers: { 'content-type': 'application/json', ...(i.headers ?? {}) } });
    }
    static redirect(u: Any, s = 307) {
      return new NextResponse(null, { status: s, headers: { location: String(u) } });
    }
    static next() {
      return Object.assign(new NextResponse(null), { __next: true });
    }
    static rewrite(u: Any) {
      return Object.assign(new NextResponse(null), { __rewrite: String(u) });
    }
  }
  const serverNext: Record<string, Any> = {
    'next/headers': {
      cookies,
      headers: async () => {
        dynamicApi('headers()');
        await atRequest('headers()', 0);
        return new Headers({ 'user-agent': navigator.userAgent, host: 'localhost:3000', ...ctx.headers });
      },
      draftMode: async () => ({ isEnabled: false }),
    },
    'next/cache': {
      revalidatePath: (p: string) => {
        ctx.revalidated = true;
        cache.clear();
        net.log('info', 'server', `revalidatePath("${p}")`);
      },
      revalidateTag: (t: string, profile?: Any) => {
        if (profile === undefined)
          net.log('warn', 'server', 'revalidateTag() needs a second argument, for example revalidateTag(tag, "max").');
        dropTag(t, profile !== undefined && profile?.expire !== 0);
      },
      updateTag: (t: string) => {
        if (!ctx.action) throw new Error('updateTag can only be called from within a Server Action.');
        dropTag(t);
      },
      refresh: () => {
        ctx.revalidated = true;
      },
      cacheTag: (...t: string[]) => {
        if (!ctx.cacheScope) throw new Error('`cacheTag()` can only be called inside a "use cache" function.');
        t.forEach((x) => ctx.cacheScope!.tags.add(x));
      },
      cacheLife: (p: Any) => {
        if (!ctx.cacheScope) throw new Error('`cacheLife()` can only be called inside a "use cache" function.');
        ctx.cacheScope.until = typeof p === 'string' ? (LIFE[p] ?? LIFE.default)[0] : (p.revalidate ?? 900);
      },
      unstable_noStore: () => {},
    },
    'next/server': {
      NextResponse,
      NextRequest: W.Request,
      after: (f: Any) => setTimeout(() => void (typeof f === 'function' ? f() : f), 0),
      connection: async () => {
        dynamicApi('connection()');
        await atRequest('connection()', 0);
      },
    },
    'server-only': {},
  };

  /* ----- the client router ----- */
  const RouterCtx = R.createContext(null),
    useR = () => R.useContext(RouterCtx);
  const http = (u: string) => new URL(u, net.here());
  const Link = ({ href, replace, prefetch, scroll, onClick, onNavigate, children, ...p }: Any) => {
    const r = useR(),
      to = typeof href === 'object' ? `${href.pathname}${href.query ? `?${new URLSearchParams(href.query)}` : ''}` : href;
    void prefetch;
    void scroll;
    return h(
      'a',
      {
        href: to,
        onClick: (e: Any) => {
          onClick?.(e);
          if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.button) return;
          const u = http(to);
          if (u.origin !== http('/').origin || p.target === '_blank') return;
          e.preventDefault();
          let stop = false;
          onNavigate?.({
            preventDefault: () => {
              stop = true;
            },
          });
          if (!stop) (replace ? r.replace : r.push)(to);
        },
        ...p,
      },
      children,
    );
  };
  const Image = ({ src, alt, priority, preload, fill, quality, placeholder, blurDataURL, loader, unoptimized, ...p }: Any) => {
    if (alt === undefined) net.log('warn', 'page', 'Image is missing the required "alt" property.');
    if (!fill && (!p.width || !p.height)) throw new Error(`Image with src "${src?.src ?? src}" is missing required "width" property.`);
    void quality;
    void placeholder;
    void blurDataURL;
    void loader;
    void unoptimized;
    const s = src?.src ?? src,
      f = String(s).replace(/^\//, ''),
      svg = boot.files[f] ?? boot.files[`public/${f}`];
    return h('img', {
      src: svg ? `data:image/svg+xml,${encodeURIComponent(svg)}` : s,
      alt,
      loading: priority || preload ? undefined : 'lazy',
      decoding: 'async',
      style: fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' } : undefined,
      ...p,
    });
  };
  const nav: Any = {
    useRouter: () => useR(),
    usePathname: () => {
      useR();
      return net.here().pathname;
    },
    useSearchParams: () => {
      useR();
      return new URLSearchParams(net.here().search);
    },
    useParams: () => useR().params,
    useSelectedLayoutSegment: () => net.here().pathname.split('/')[1] || null,
    redirect,
    permanentRedirect: redirect,
    notFound,
    RedirectType: { push: 'push', replace: 'replace' },
  };
  const Form = ({ action, onSubmit, children, ...p }: Any) => {
    const r = useR();
    return h(
      'form',
      {
        action,
        onSubmit: (e: Any) => {
          onSubmit?.(e);
          if (e.defaultPrevented || typeof action !== 'string') return;
          e.preventDefault();
          r.push(`${action}?${new URLSearchParams(new FormData(e.target) as Any)}`);
        },
        ...p,
      },
      children,
    );
  };
  class Boundary extends R.Component {
    constructor(p: Any) {
      super(p);
      (this as Any).state = { e: null };
    }
    static getDerivedStateFromError(e: Any) {
      return { e };
    }
    componentDidUpdate(p: Any) {
      if ((this as Any).state.e && p.at !== (this as Any).props.at) (this as Any).setState({ e: null });
    }
    render() {
      const { e } = (this as Any).state,
        p = (this as Any).props,
        d = String(e?.digest ?? '');
      if (!e) return p.children;
      if (d.startsWith('NEXT_REDIRECT;')) return h(Redirecting, { to: d.slice(14) });
      if (d.startsWith('NEXT_HTTP_ERROR_FALLBACK')) {
        if (p.notFound !== undefined) return p.notFound;
        throw e;
      }
      const again = () => {
        p.router?.refresh();
        (this as Any).setState({ e: null });
      };
      if (p.fallback)
        return h(p.fallback, {
          error: e,
          reset: () => (this as Any).setState({ e: null }),
          unstable_retry: again,
          retry: again,
        });
      throw e;
    }
  }
  const Redirecting = ({ to }: Any) => {
    const r = useR();
    R.useEffect(() => {
      r.replace(to);
    }, [to]);
    return null;
  };
  const ErrorBoundary = ({ fallback, notFound: nf, at, children }: Any) =>
    h(Boundary, { fallback, notFound: nf, at, router: useR() }, children);
  const DocAttrs = ({ tag, ...p }: Any) => {
    R.useLayoutEffect(() => {
      const e = tag === 'html' ? document.documentElement : document.body;
      if (p.lang) e.lang = p.lang;
      if (p.className) e.className = p.className;
      if (p.style) Object.assign(e.style, p.style);
      for (const k of Object.keys(p)) if (k.startsWith('data-')) e.setAttribute(k, p[k]);
    });
    return null;
  };
  const mod = (o: Any) => ({ __esModule: true, ...o });
  const shared: Record<string, Any> = {
    'next/link': mod({ default: Link }),
    'next/image': mod({ default: Image }),
    'next/form': mod({ default: Form }),
    'next/script': mod({ default: () => null }),
    'pz/boundary': mod({ default: ErrorBoundary }),
    'pz/doc': mod({ default: DocAttrs }),
  };
  const font = () => ({ className: '', variable: '', style: { fontFamily: 'inherit' } }),
    fonts = new Proxy({ __esModule: true } as Any, { get: (t, k) => (k in t ? t[k] : font) });

  /* ----- loading files on each side ----- */
  const loadPage = (f: string) => W.__pzLoad(f, 'page', pageHook),
    proxyOf = new Map<string, Any>(),
    ref = (id: string) => {
      if (!proxyOf.has(id)) proxyOf.set(id, S.createClientModuleProxy(id));
      return proxyOf.get(id);
    };
  const pageHook = (n: string): Any => {
    if (n in shared) return shared[n];
    if (n === 'next/navigation') return mod(nav);
    if (n.startsWith('next/font')) return fonts;
    if (n === 'next/dynamic')
      return mod({
        default: (f: Any) => {
          const L = R.lazy(async () => {
            const m = await f();
            return m.default ? m : { default: m };
          });
          return (p: Any) => h(R.Suspense, { fallback: null }, h(L, p));
        },
      });
    if (n in serverNext || /^(node:|express|hono)/.test(n))
      throw new Error(
        `You're importing "${n}" in a Client Component. It only works on the server. Move that code to a Server Component or a Server Function.`,
      );
    if (n === 'react-server-dom') return undefined;
    if (mods[n]?.server) {
      const real = loadServer(n);
      return mod(
        Object.fromEntries(
          Object.keys(real)
            .filter((k) => typeof real[k] === 'function')
            .map((k) => [k, C.createServerReference(`${n}#${k}`, callServer)]),
        ),
      );
    }
    return undefined;
  };
  const reactForServer = new Proxy(RS, {
    get: (t, k: string) => {
      if (HOOKS.includes(k) && !(k in t))
        throw new Error(
          `You're importing a module that depends on \`${k}\` into a React Server Component module. This API is only available in Client Components. To fix, mark the file (or its parent) with the "use client" directive.`,
        );
      return t[k];
    },
  });
  const jsxFor = {
    ...jsxS,
    ...Object.fromEntries(
      ['jsx', 'jsxs', 'jsxDEV']
        .filter((k) => jsxS[k])
        .map((k) => [
          k,
          (type: Any, props: Any, key: Any) => {
            if (type === 'html' || type === 'body') {
              const { children, ...rest } = props;
              return jsxS.jsxs(
                jsxS.Fragment,
                { children: [jsxS.jsx(ref('pz/doc').default, { tag: type, ...rest }, 'doc'), sh(RS.Fragment, { key: 'kids' }, children)] },
                key,
              );
            }
            if (type === 'head') return jsxS.jsx(jsxS.Fragment, props, key);
            return jsxS[k](type, props, key);
          },
        ]),
    ),
  };
  const serverHook = (n: string): Any => {
    if (n === 'react') return reactForServer;
    if (n.startsWith('react/jsx')) return jsxFor;
    if (n === 'next/navigation')
      return mod({
        redirect,
        permanentRedirect: redirect,
        notFound,
        RedirectType: nav.RedirectType,
        ...Object.fromEntries(
          ['useRouter', 'usePathname', 'useSearchParams', 'useParams'].map((k) => [
            k,
            () => {
              throw new Error(`${k} only works in Client Components. Add the "use client" directive at the top of the file to use it.`);
            },
          ]),
        ),
      });
    if (n.startsWith('next/font')) return fonts;
    if (n in serverNext) return mod(serverNext[n]);
    if (n in shared) return ref(n);
    if (n in mods) return mods[n].client ? ref(n) : loadServer(n);
    return undefined;
  };
  const done = new Set<string>();
  const loadServer = (f: string): Any => {
    const m = W.__pzLoad(f, 'rsc', serverHook);
    if (mods[f]?.server && !done.has(f)) {
      done.add(f);
      for (const k of Object.keys(m))
        if (typeof m[k] === 'function') {
          if (m[k].constructor.name !== 'AsyncFunction')
            throw new Error(`Only async functions are allowed to be exported in a "use server" file. ${k} in ${f} isn't async.`);
          register(m[k], `${f}#${k}`);
        }
    }
    return m;
  };
  const any = (base: string) => ['.jsx', '.tsx', '.js', '.ts'].map((x) => base + x).find((f) => f in mods);

  /* ----- the file router ----- */
  type Seg = { dir: string; param?: [string, string | string[]] };
  const dirs = new Set<string>(['']);
  for (const f of Object.keys(mods))
    if (f.startsWith(root)) {
      const p = f.slice(root.length).split('/').slice(0, -1);
      p.forEach((_, i) => dirs.add(p.slice(0, i + 1).join('/')));
    }
  const kids = (d: string) => [...dirs].filter((x) => x && x.split('/').slice(0, -1).join('/') === d && !/(^|\/)[_@]/.test(x));
  const name = (d: string) => d.split('/').pop()!;
  const match = (path: string, file: string): Seg[] | undefined => {
    const go = (d: string, rest: string[]): Seg[] | undefined => {
      const ks = kids(d);
      for (const g of ks.filter((k) => /^\(.*\)$/.test(name(k)))) {
        const r = go(g, rest);
        if (r) return [{ dir: g }, ...r];
      }
      if (!rest.length) {
        if (any(`${root}${d ? `${d}/` : ''}${file}`)) return [];
        const o = ks.find((k) => /^\[\[\.\.\./.test(name(k)));
        return o && any(`${root}${o}/${file}`) ? [{ dir: o }] : undefined;
      }
      const [x, ...more] = rest,
        exact = ks.find((k) => name(k) === x);
      if (exact) {
        const r = go(exact, more);
        if (r) return [{ dir: exact }, ...r];
      }
      for (const k of ks.filter((q) => /^\[[^.[]/.test(name(q)))) {
        const r = go(k, more);
        if (r) return [{ dir: k, param: [name(k).slice(1, -1), decodeURIComponent(x)] }, ...r];
      }
      const c = ks.find((k) => /^\[\[?\.\.\./.test(name(k)));
      return c && any(`${root}${c}/${file}`)
        ? [{ dir: c, param: [name(c).replace(/[[\].]/g, ''), rest.map(decodeURIComponent)] }]
        : undefined;
    };
    const r = go('', path.split('/').filter(Boolean));
    return r && [{ dir: '' }, ...r];
  };
  const wrapFile = (f: string | undefined) => (f ? (mods[f].client ? ref(f).default : loadServer(f).default) : undefined);
  const renderRoute = async (u: URL) => {
    let segs = match(u.pathname, 'page'),
      status = 200;
    const nfRoot = any(`${root}not-found`);
    if (!segs) {
      segs = [{ dir: '' }];
      status = 404;
    }
    const params: Record<string, Any> = Object.fromEntries(segs.filter((s) => s.param).map((s) => s.param!)),
      last = segs[segs.length - 1].dir,
      pageFile = status === 404 ? undefined : any(`${root}${last ? `${last}/` : ''}page`);
    const P = wrapFile(pageFile);
    if (pageFile && typeof P !== 'function' && !(P && typeof P === 'object'))
      throw new Error(`The default export of ${pageFile} is not a React Component.`);
    const defaultNf = sh(
      'div',
      { style: { padding: '3rem', textAlign: 'center' } },
      sh('h1', null, '404'),
      sh('p', null, 'This page could not be found.'),
    );
    let meta: Any = {};
    const search = Object.fromEntries(u.searchParams),
      /* With generateStaticParams the build knows some addresses, so params are there; without it they aren't. */
      known =
        !segs.some((s) => s.param) ||
        segs.some((s) =>
          ['layout', 'page'].some((n) => {
            const f = any(`${root}${s.dir ? `${s.dir}/` : ''}${n}`);
            return f && !mods[f].client && loadServer(f).generateStaticParams;
          }),
        ),
      pr = () => (known ? Promise.resolve(params) : trying ? never : Promise.resolve(params)),
      sr = () => (trying ? never : Promise.resolve(search));
    let tree: Any = P ? sh(P, { params: pr(), searchParams: sr() }) : nfRoot ? sh(wrapFile(nfRoot)) : defaultNf;
    for (let i = segs.length - 1; i >= 0; i--) {
      const d = segs[i].dir,
        pre = `${root}${d ? `${d}/` : ''}`,
        L = any(`${pre}layout`),
        lo = any(`${pre}loading`),
        er = any(`${pre}error`),
        nf = any(`${pre}not-found`);
      const path = `${d}${segs[i].param ? `=${segs[i].param![1]}` : ''}`;
      if (nf || i === 0) tree = sh(ref('pz/boundary').default, { at: u.pathname, notFound: nf ? sh(wrapFile(nf)) : defaultNf }, tree);
      if (lo) tree = sh(RS.Suspense, { fallback: sh(wrapFile(lo)), key: `s${path}` }, tree);
      if (er) {
        if (!mods[er].client) throw new Error(`${er} must be a Client Component. Add the "use client" directive at the top of the file.`);
        tree = sh(ref('pz/boundary').default, { at: u.pathname, fallback: ref(er).default }, tree);
      }
      if (L) tree = sh(wrapFile(L), { params: pr(), children: tree });
      tree = sh(RS.Fragment, { key: path || 'root' }, tree);
    }
    if (segs.length && !any(`${root}layout`))
      throw new Error('app/layout is missing. Every app needs a root layout with <html> and <body>.');
    for (const f of [...segs.map((s) => any(`${root}${s.dir ? `${s.dir}/` : ''}layout`)), pageFile])
      if (f && !mods[f].client && !trying) {
        const m = loadServer(f),
          x = m.generateMetadata
            ? await m.generateMetadata({ params: pr(), searchParams: Promise.resolve(search) }, Promise.resolve(meta))
            : m.metadata;
        if (x) {
          const t = x.title;
          meta = {
            ...meta,
            ...x,
            title:
              typeof t === 'string' && meta.template
                ? meta.template.replace('%s', t)
                : typeof t === 'object'
                  ? t.default
                  : (t ?? meta.title),
            template: t?.template ?? meta.template,
          };
        }
      }
    return { tree, params, status, meta: { title: meta.title, description: meta.description } };
  };
  const onError = (e: Any) => {
    if (!e?.digest) net.log('error', 'server', `${e?.name ?? 'Error'}: ${e?.message ?? e}`);
    return (
      e?.digest ??
      String(
        Math.abs(
          String(e?.message)
            .split('')
            .reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7),
        ),
      )
    );
  };
  const flight = (x: Any) => S.renderToReadableStream(x, clientMap, { onError });
  let n = 10000;
  const tap = (stream: ReadableStream, m: Any) => {
    const [a, b] = stream.tee(),
      t0 = performance.now();
    net.send({ t: 'net', n: ++n, ...m });
    const i = n;
    void new Response(b).text().then(
      (x) =>
        net.send({
          t: 'net',
          n: i,
          ...m,
          status: m.status ?? 200,
          ms: performance.now() - t0,
          resHeaders: { 'content-type': 'text/x-component' },
          resBody: x.slice(0, 8000),
        }),
      () => {},
    );
    return a;
  };
  const proxyFile = any('proxy') ?? any('src/proxy') ?? any('middleware');
  const runProxy = async (
    u: URL,
    method: string,
    headers: Record<string, string> = {},
  ): Promise<{ to?: string; res?: Response; url: URL }> => {
    if (!proxyFile) return { url: u };
    const m = loadServer(proxyFile),
      f = m.proxy ?? m.middleware ?? m.default,
      c = [m.config?.matcher ?? []].flat();
    if (
      c.length &&
      !c.some((x: Any) =>
        new RegExp(
          `^${String(x.source ?? x)
            .replace(/\/:(\w+)\*/g, '(?:/.*)?')
            .replace(/:(\w+)/g, '[^/]+')}$`,
        ).test(u.pathname),
      )
    )
      return { url: u };
    const rq: Any = {
      url: u.href,
      method,
      nextUrl: Object.assign(new URL(u), { clone: () => new URL(u) }),
      headers: new Headers(headers),
      cookies: {
        get: (k: string) => {
          const x = net
            .jar()
            .split('; ')
            .find((y: string) => y.startsWith(`${k}=`));
          return x ? { name: k, value: decodeURIComponent(x.slice(k.length + 1)) } : undefined;
        },
        has: (k: string) =>
          net
            .jar()
            .split('; ')
            .some((y: string) => y.startsWith(`${k}=`)),
      },
    };
    const r: Any = await f(rq);
    if (!r || r.__next) return { url: u };
    if (r.__rewrite) return { url: new URL(r.__rewrite) };
    if (r.status >= 300 && r.status < 400) return { to: r.headers.get('location'), url: u };
    return { res: r, url: u };
  };
  const get = async (href: string) => {
    await gate;
    let u = new URL(href, 'http://localhost:3000');
    const p = await runProxy(u, 'GET');
    if (p.to) return { redirect: p.to };
    u = p.url;
    ctx = { url: u, headers: {}, revalidated: false, action: false };
    let r;
    try {
      r = await renderRoute(u);
    } catch (e: Any) {
      if (String(e?.digest).startsWith('NEXT_REDIRECT;')) return { redirect: e.digest.slice(14) };
      if (!String(e?.digest).startsWith('NEXT_HTTP')) throw e;
      r = await renderRoute(new URL('/__missing', u));
    }
    return C.createFromReadableStream(tap(flight({ ...r }), { method: 'GET', url: `${u.pathname}${u.search}`, status: r.status }), {
      callServer,
    });
  };

  /* ----- would `next build` accept this page? ----- */
  const strict = Object.values(boot.files).some((f) => /['"]use cache/.test(f as string)),
    tried = new Set<string>();
  let gate: Promise<unknown> = Promise.resolve();
  /** Renders the page with no request data. If the part outside every Suspense boundary can't finish, the build would stop. */
  const prerenders = async (href: string): Promise<string | null> => {
    const u = new URL(href, 'http://localhost:3000'),
      segs = match(u.pathname, 'page');
    if (!strict || !segs) return null;
    const files = segs
      .flatMap((s) => ['layout', 'page'].map((n) => any(`${root}${s.dir ? `${s.dir}/` : ''}${n}`)))
      .filter(Boolean) as string[];
    if (files.some((f) => !mods[f].client && loadServer(f).instant === false)) return null;
    const keep = ctx,
      t = { asked: new Set<string>(), busy: 0 },
      stop = new AbortController(),
      quiet = { onError: () => {}, signal: stop.signal };
    let open = () => {},
      done = false;
    gate = new Promise<void>((r) => {
      open = r;
    });
    trying = t;
    W.__pzQuiet = true;
    ctx = { url: u, headers: {}, revalidated: false, action: false };
    try {
      const r = await renderRoute(u),
        inner = C.createFromReadableStream(S.renderToReadableStream({ tree: r.tree }, clientMap, quiet), { callServer }),
        Shell = () => (R.use(inner) as Any).tree;
      W.__pzLib('react-dom/server')
        .renderToReadableStream(h(RouterCtx.Provider, { value: { params: r.params } as Any }, h(Shell)), quiet)
        .then(
          () => (done = true),
          () => (done = true),
        );
      for (let still = 0; !done && still < 14; still = t.busy ? 0 : still + 1) await new Promise((x) => setTimeout(x, 6));
    } catch {
      done = true; /* a real error: the page itself reports it */
    } finally {
      trying = undefined;
      W.__pzQuiet = false;
      ctx = keep;
      stop.abort();
      open();
    }
    if (done) return null;
    const text = files.map((f) => boot.files[f]).join('\n');
    if (segs.some((x) => x.param) && /\bparams\b/.test(text)) t.asked.add('params');
    if (/\bsearchParams\b/.test(text)) t.asked.add('searchParams');
    const what = [...t.asked].join(' and ') || 'data that is not cached';
    return `${u.pathname} waits for ${what} outside of <Suspense>, so \`next build\` would stop here: it can't prepare any of this page ahead of time. Move the part that waits into its own component and wrap that in <Suspense fallback={...}>. If the data is the same for everyone, 'use cache' works too.`;
  };
  W.__pzPrerenders = prerenders;
  W.__pzLoadServer = loadServer;
  const tryOut = () => {
    const { pathname } = net.here();
    if (!strict || boot.test || tried.has(pathname)) return;
    tried.add(pathname);
    setTimeout(async () => {
      const why = await prerenders(pathname);
      if (why) net.log('error', 'server', why);
    }, 400);
  };

  /* ----- calling server functions ----- */
  let api: Any;
  const callServer = async (id: string, args: Any[]) => {
    await gate;
    const body = await C.encodeReply(args),
      a = await S.decodeReply(body, new Proxy({}, { get: () => undefined })),
      f = actions.get(id);
    if (!f) throw new Error('This Server Function no longer exists. Reload the page.');
    ctx = { url: net.here(), headers: {}, revalidated: false, action: true };
    const url = net.here().pathname;
    let value: Any, to: string | undefined, err: Any;
    try {
      value = await f(...a);
    } catch (e: Any) {
      if (String(e?.digest).startsWith('NEXT_REDIRECT;')) to = e.digest.slice(14);
      else if (String(e?.digest).startsWith('NEXT_HTTP')) err = e;
      else {
        net.log('error', 'server', `${e?.name}: ${e?.message}`);
        err = Object.assign(new Error(e?.message), { digest: String(e?.digest ?? 'server-error') });
      }
    }
    ctx.action = false;
    const again = ctx.revalidated && !to;
    const fresh = again ? await renderRoute(new URL(net.here().href)) : undefined;
    const p = await C.createFromReadableStream(
      tap(flight({ value, fresh }), {
        method: 'POST',
        url,
        reqBody:
          typeof body === 'string'
            ? body
            : [...body.entries()].map(([k, v]: Any) => `${k}=${typeof v === 'string' ? v : '[file]'}`).join('&'),
        reqHeaders: { 'next-action': id },
      }),
      { callServer },
    );
    if (err) throw err;
    if (to) {
      api.push(to);
      return undefined;
    }
    if (p.fresh) api.show(p.fresh);
    return p.value;
  };

  /* ----- route handlers ----- */
  W.__pzServe(3000, async (r: Any) => {
    await gate;
    let u = new URL(r.url, 'http://localhost:3000');
    const p = await runProxy(u, r.method, r.headers);
    if (p.to) return new W.Response(null, { status: 307, headers: { location: p.to } });
    if (p.res) return p.res;
    u = p.url;
    const segs = match(u.pathname, 'route');
    if (!segs) return new W.Response('404: This page could not be found.', { status: 404 });
    const d = segs[segs.length - 1].dir,
      m = loadServer(any(`${root}${d ? `${d}/` : ''}route`)!),
      f = m[r.method];
    if (!f) return new W.Response(null, { status: 405 });
    const rq: Any = new Request(u, { method: r.method, body: r.body });
    Object.defineProperty(rq, 'headers', {
      value: new Headers(Object.entries(r.headers as Record<string, string>).filter(([k]) => k !== 'cookie')),
    });
    rq.nextUrl = u;
    rq.cookies = {
      get: (k: string) => {
        const x = net
          .jar()
          .split('; ')
          .find((y: string) => y.startsWith(`${k}=`));
        return x ? { name: k, value: decodeURIComponent(x.slice(k.length + 1)) } : undefined;
      },
    };
    ctx = { url: u, headers: r.headers, revalidated: false, action: true };
    try {
      return await f(rq, { params: Promise.resolve(Object.fromEntries(segs.filter((s) => s.param).map((s) => s.param!))) });
    } catch (e: Any) {
      if (String(e?.digest).startsWith('NEXT_REDIRECT;'))
        return new W.Response(null, { status: 307, headers: { location: e.digest.slice(14) } });
      if (String(e?.digest).startsWith('NEXT_HTTP')) return new W.Response(null, { status: 404 });
      net.log('error', 'server', `${e?.name}: ${e?.message}`);
      return new W.Response('Internal Server Error', { status: 500 });
    }
  });

  /* ----- first page ----- */
  const first = await get(net.here().href);
  const App = () => {
    const [p, setP] = R.useState(first),
      [, start] = R.useTransition();
    const go = (to: string, push: boolean | null) =>
      start(async () => {
        const u = http(to);
        let r = await get(u.href),
          hops = 0,
          at = u.pathname + u.search + u.hash;
        while (r.redirect && hops++ < 8) {
          at = r.redirect;
          r = await get(http(at).href);
        }
        if (push !== null) W.__pzHistory[push ? 'pushState' : 'replaceState'](null, '', at);
        start(() => setP(r));
      });
    api = {
      push: (t: string) => go(t, true),
      replace: (t: string) => go(t, false),
      refresh: () => go(net.here().href, null),
      prefetch() {},
      back: () => W.__pzHistory.back(),
      forward: () => W.__pzHistory.forward(),
      show: (f: Any) => start(() => setP(f)),
    };
    const v = R.useMemo(() => ({ ...api, params: p.params ?? {} }), [p]);
    R.useEffect(() => {
      const f = () => go(net.here().href, null);
      addEventListener('popstate', f);
      return () => removeEventListener('popstate', f);
    }, []);
    R.useEffect(() => {
      if (p.redirect) go(p.redirect, false);
      if (p.meta?.title) document.title = p.meta.title;
      tryOut();
    }, [p]);
    return h(RouterCtx.Provider, { value: v }, p.redirect ? null : p.tree);
  };
  const rootNode = D.createRoot(document.getElementById('root')!, {
    onUncaughtError: (e: Any) => net.oops(e),
    onCaughtError: (e: Any) => {
      if (!e?.digest) net.oops(e);
    },
    onRecoverableError: () => {},
  });
  R.startTransition(() => rootNode.render(h(App)));
  for (let i = 0; i < 40 && !document.getElementById('root')!.childNodes.length; i++) await new Promise((r) => setTimeout(r, 10));
};
