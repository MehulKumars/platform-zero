/** The web workspace: files on one side, the running page on the other, and the checks below. */
import { useEffect, useMemo, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import type { ApiAnswer, Compiled, DbTable, Files, FrameMsg, Kit, LogMsg, NetMsg, TestResult } from '../web/types.ts';
import { compileFiles, runChecks, start, type Session } from '../web/host.ts';
import { Editor } from './editor.tsx';
import { Icon } from './icons.tsx';
import { get, set, setCode, useStore } from './store.tsx';
import { toast } from './toast.tsx';

const ext = (f: string) => f.split('.').pop()!;
const SERVER: Kit[] = ['api'];
const isServer = (f: string, kit: Kit) =>
  kit === 'api' || f.startsWith('server/') || f === 'server.js' || (kit === 'next' && /route\.|actions|lib\/|proxy/.test(f));

/** The learner's version of each file. Only files that differ from the original are stored. */
export function useFiles(id: string, base: Files): [Files, (f: string, s: string) => void] {
  const code = useStore((s) => s.code);
  const files = useMemo(() => {
    const out: Files = {};
    for (const f of Object.keys(base)) out[f] = code[`${id}/${f}`] ?? base[f];
    for (const k of Object.keys(code)) if (k.startsWith(`${id}/+`)) out[k.slice(id.length + 2)] = code[k];
    return out;
  }, [code, id, base]);
  const write = (f: string, s: string) => setCode(f in base ? `${id}/${f}` : `${id}/+${f}`, s === base[f] ? null : s);
  return [files, write];
}
export const resetFiles = (id: string) => {
  const was = get().code;
  set((s) => ({ ...s, code: Object.fromEntries(Object.entries(s.code).filter(([k]) => !k.startsWith(`${id}/`))) }));
  toast('Back to the starting files.', () => set((s) => ({ ...s, code: was })));
};

const WIDTHS: [string, string, number][] = [
  ['phone', 'Phone', 390],
  ['tablet', 'Tablet', 768],
  ['wide', 'Full width', 0],
];
/** One running preview. It scales down when the chosen screen is wider than the space it has. */
export function Preview({
  files,
  kit,
  url: first = '/',
  bar = true,
  title,
  onLog,
  onNet,
  onDb,
  onSession,
  onError,
  width: fixed,
}: {
  files: Files;
  kit: Kit;
  url?: string;
  bar?: boolean;
  title: string;
  onLog?: (m: LogMsg | null) => void;
  onNet?: (m: NetMsg | null) => void;
  onDb?: (t: DbTable[]) => void;
  onSession?: (s: Session | null) => void;
  onError?: (e: Compiled['error'] | null) => void;
  width?: number;
}) {
  const box = useRef<HTMLDivElement>(null),
    slot = useRef<HTMLDivElement>(null),
    live = useRef<Session | null>(null),
    over = useRef(false);
  const [url, setUrl] = useState(first),
    [typed, setTyped] = useState(first),
    [w, setW] = useState(fixed ?? 0),
    [room, setRoom] = useState(0),
    [n, setN] = useState(0),
    [busy, setBusy] = useState(true),
    [broken, setBroken] = useState(false);
  const mem = useRef<{ storage: Record<string, string>; cookies: string }>({ storage: {}, cookies: '' }),
    at = useRef(first);
  useEffect(() => {
    let stale = false;
    const t = setTimeout(
      async () => {
        setBusy(true);
        const { r } = await compileFiles(files, kit);
        if (stale) return;
        onError?.(r.error ?? null);
        setBroken(!!r.error);
        if (r.error) return setBusy(false);
        onLog?.(null);
        onNet?.(null);
        const f = document.createElement('iframe');
        f.title = title;
        f.className = 'incoming';
        slot.current?.append(f);
        const on = (m: FrameMsg) => {
          if (stale) return;
          if (m.t === 'log') onLog?.(m);
          else if (m.t === 'net') onNet?.(m);
          else if (m.t === 'db') onDb?.(m.tables);
          else if (m.t === 'storage') mem.current = { storage: m.storage, cookies: m.cookies };
          else if (m.t === 'url') {
            at.current = m.url;
            setTyped(m.url);
          } else if (m.t === 'load') {
            at.current = m.url;
            setTyped(m.url);
            setUrl(m.url);
            setN((x) => x + 1);
          } else if (m.t === 'ready') {
            setBusy(false);
            swap();
          }
        };
        const swap = () => {
          for (const old of [...(slot.current?.children ?? [])]) if (old !== f) old.remove();
          f.className = '';
        };
        const s = await start({ files, kit, compiled: r, url: at.current, ...mem.current, frame: f, on }).catch(() => null);
        if (!s) {
          onError?.({ message: "The preview couldn't be loaded. Check your connection, then try again." });
          setBusy(false);
          return;
        }
        if (stale) return s.close();
        const old = live.current;
        live.current = s;
        onSession?.(s);
        setTimeout(() => {
          old?.close();
          if (live.current !== s) return; // a newer preview has taken over
          swap();
          setBusy(false);
        }, 1500);
      },
      n ? 0 : live.current ? 550 : 0,
    );
    return () => {
      stale = true;
      clearTimeout(t);
    };
  }, [files, kit, n, url]);
  useEffect(
    () => () => {
      live.current?.close();
      onSession?.(null);
    },
    [],
  );
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setRoom(e.contentRect.width));
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  /* A page that focuses something when it loads must not take the cursor away from the editor. */
  useEffect(() => {
    let last: HTMLElement | null = null;
    const keep = (e: FocusEvent) => {
      last = e.target as HTMLElement;
    };
    const blur = () =>
      setTimeout(() => {
        if (!over.current && slot.current?.contains(document.activeElement) && last?.isConnected && !slot.current.contains(last))
          last.focus({ preventScroll: true });
      }, 0);
    addEventListener('focusin', keep);
    addEventListener('blur', blur);
    return () => {
      removeEventListener('focusin', keep);
      removeEventListener('blur', blur);
    };
  }, []);
  const scale = w && room ? Math.min(1, room / w) : 1;
  const visit = (to: string) => {
    const u = to.startsWith('/') ? to : `/${to}`;
    at.current = u;
    setTyped(u);
    setUrl(u);
    setN((x) => x + 1);
  };
  return (
    <div
      className="preview"
      ref={box}
      onMouseEnter={() => (over.current = true)}
      onMouseLeave={() => (over.current = false)}
      onTouchStart={() => (over.current = true)}
    >
      {bar && (
        <div className="addr">
          <button className="tool" aria-label="Back" onClick={() => live.current?.post({ pz: 'back' })}>
            <Icon n="back" s={18} />
          </button>
          <button className="tool" aria-label="Reload the page" onClick={() => setN(n + 1)}>
            <Icon n="reload" s={18} />
          </button>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              visit(typed);
            }}
          >
            <input
              aria-label="Address"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
            />
          </form>
          {!fixed && (
            <span className="sizes" role="group" aria-label="Screen size">
              {WIDTHS.map(([i, name, px]) => (
                <button key={i} className="tool" aria-pressed={w === px} aria-label={name} title={name} onClick={() => setW(px)}>
                  <Icon n={i} s={18} />
                </button>
              ))}
            </span>
          )}
        </div>
      )}
      <div
        className={`slot ${broken ? 'old' : ''}`}
        ref={slot}
        style={w ? ({ '--w': `${w}px`, '--k': scale } as React.CSSProperties) : undefined}
        data-fixed={w ? '' : undefined}
      />
      <span className="loading" role="status">
        {busy ? 'Starting' : ''}
      </span>
    </div>
  );
}

const when = (n: NetMsg) => (n.failed ? n.failed : n.status ? `${n.status}` : 'waiting');
function Network({ list }: { list: NetMsg[] }) {
  const [open, setOpen] = useState<number>();
  if (!list.length) return <p className="quietnote">Requests the page makes appear here.</p>;
  return (
    <ul className="net">
      {list.map((n) => (
        <li key={n.n} className={n.failed || (n.status ?? 0) >= 400 ? 'bad' : ''}>
          <button aria-expanded={open === n.n} onClick={() => setOpen(open === n.n ? undefined : n.n)}>
            <b>{n.method}</b>
            <span>{n.url}</span>
            <em>{when(n)}</em>
            <small>{n.ms !== undefined ? `${Math.round(n.ms)} ms` : ''}</small>
          </button>
          {open === n.n && (
            <div>
              {n.reqHeaders && Object.keys(n.reqHeaders).length > 0 && (
                <>
                  <h3 className="x">Request headers</h3>
                  <pre>
                    {Object.entries(n.reqHeaders)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join('\n')}
                  </pre>
                </>
              )}
              {n.reqBody && (
                <>
                  <h3 className="x">Sent</h3>
                  <pre>{n.reqBody}</pre>
                </>
              )}
              {n.resHeaders && (
                <>
                  <h3 className="x">Response headers</h3>
                  <pre>
                    {Object.entries(n.resHeaders)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join('\n')}
                  </pre>
                </>
              )}
              {n.resBody !== undefined && (
                <>
                  <h3 className="x">Received</h3>
                  <pre>{pretty(n.resBody) || '(empty)'}</pre>
                </>
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
const pretty = (s: string) => {
  try {
    return JSON.stringify(JSON.parse(s), null, 2);
  } catch {
    return s;
  }
};
const Tables = ({ list }: { list: DbTable[] }) =>
  list.length ? (
    <>
      {list.map((t) => (
        <section key={t.name}>
          <h3 className="x">
            {t.name}{' '}
            <small>
              {t.total} {t.total === 1 ? 'row' : 'rows'}
            </small>
          </h3>
          <div className="table">
            <table>
              <thead>
                <tr>
                  {t.columns.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((c, j) => (
                      <td key={j} className={c === null ? 'null' : typeof c === 'number' ? 'num' : ''}>
                        {c === null ? 'NULL' : String(c)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  ) : (
    <p className="quietnote">No tables yet. They appear here once the server creates them.</p>
  );
function Request({ session, first }: { session: Session | null; first: string }) {
  const [method, setMethod] = useState('GET'),
    [url, setUrl] = useState(first),
    [body, setBody] = useState(''),
    [headers, setHeaders] = useState(''),
    [res, setRes] = useState<ApiAnswer | null>(null),
    [busy, setBusy] = useState(false),
    [more, setMore] = useState(false);
  const go = async () => {
    if (!session) return;
    setBusy(true);
    const h: Record<string, string> = Object.fromEntries(
      headers
        .split('\n')
        .map((l) => l.split(/:\s*(.*)/))
        .filter((x) => x[0]?.trim() && x[1])
        .map((x) => [x[0].trim(), x[1]]),
    );
    if (body.trim() && !Object.keys(h).some((k) => k.toLowerCase() === 'content-type')) h['content-type'] = 'application/json';
    setRes(
      await session.call({ method, url: url.startsWith('/') ? url : `/${url}`, headers: h, body: method === 'GET' ? undefined : body }),
    );
    setBusy(false);
  };
  return (
    <div className="request">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void go();
        }}
      >
        <div className="reqline">
          <select aria-label="Method" value={method} onChange={(e) => setMethod(e.target.value)}>
            {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <input
            aria-label="Path"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
          />
          <button disabled={busy || !session}>{busy ? 'Sending' : 'Send'}</button>
        </div>
        {method !== 'GET' && (
          <label>
            Body, as JSON
            <textarea
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={'{ "name": "Ada" }'}
              spellCheck={false}
            />
          </label>
        )}
        {more ? (
          <label>
            Headers, one per line
            <textarea
              rows={2}
              value={headers}
              onChange={(e) => setHeaders(e.target.value)}
              placeholder="Authorization: Bearer abc"
              spellCheck={false}
            />
          </label>
        ) : (
          <button type="button" className="link" onClick={() => setMore(true)}>
            Add headers
          </button>
        )}
      </form>
      {res ? (
        <div className="answer">
          <p>
            <b className={res.error || res.status >= 400 ? 'badtext' : 'good'}>{res.error ?? `${res.status} ${res.statusText}`}</b>{' '}
            <small>{Math.round(res.ms)} ms</small>
          </p>
          <pre>{pretty(res.body) || '(no body)'}</pre>
          <details>
            <summary>Headers</summary>
            <pre>
              {Object.entries(res.headers)
                .map(([k, v]) => `${k}: ${v}`)
                .join('\n')}
            </pre>
          </details>
        </div>
      ) : (
        <p className="quietnote">Send a request to your server and see exactly what it answers.</p>
      )}
    </div>
  );
}

export interface WorkshopProps {
  /** Lines of code to make room for. A page of three lines doesn't need a tall box. */
  rows?: number;
  id: string;
  kit: Kit;
  base: Files;
  locked?: string[];
  open: string;
  url?: string;
  title: string;
  tests?: string;
  names?: string[];
  goal?: Files;
  onChecked?: (ok: boolean, results: TestResult[], files: Files) => void;
  tools?: ReactNode;
  under?: ReactNode;
  big?: boolean;
  canAdd?: boolean;
  menu?: { label: string; run: (files: Files) => void }[];
  checkLabel?: string;
}
export function Workshop({
  id,
  kit,
  base,
  locked = [],
  open,
  url,
  title,
  tests,
  names = [],
  goal,
  onChecked,
  tools,
  under,
  canAdd,
  menu = [],
  checkLabel = 'Check it',
  rows,
}: WorkshopProps) {
  const [files, write] = useFiles(id, base),
    list = Object.keys(files);
  const [tab, setTab] = useState(open in files ? open : list[0]),
    [pane, setPane] = useState(kit === 'api' ? 'request' : 'page'),
    [side, setSide] = useState<'code' | 'out'>('code'),
    [full, setFull] = useState(false);
  const [logs, setLogs] = useState<LogMsg[]>([]),
    [net, setNet] = useState<NetMsg[]>([]),
    [db, setDb] = useState<DbTable[]>([]),
    [err, setErr] = useState<Compiled['error'] | null>(null),
    [ses, setSes] = useState<Session | null>(null);
  const [res, setRes] = useState<(TestResult | undefined)[]>([]),
    [checking, setChecking] = useState(false),
    [note, setNote] = useState<string>();
  const run = useRef(0),
    root = useRef<HTMLDivElement>(null),
    checksAt = useRef<HTMLDivElement>(null);
  const cur = files[tab] === undefined ? list[0] : tab,
    hasServer = kit === 'api' || kit === 'next' || list.some((f) => isServer(f, kit)),
    hasDb = Object.values(files).some((s) => /node:sqlite/.test(s));
  useEffect(() => {
    document.body.classList.toggle('noscroll', full);
    if (!full) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !(e.target as HTMLElement).closest('.cm-editor')) setFull(false);
    };
    addEventListener('keydown', esc);
    return () => {
      removeEventListener('keydown', esc);
      document.body.classList.remove('noscroll');
    };
  }, [full]);
  const check = async () => {
    if (!tests || checking) return;
    const mine = ++run.current;
    setChecking(true);
    setRes([]);
    setNote(undefined);
    const r = await runChecks(
      files,
      kit,
      tests,
      (i, x) =>
        mine === run.current &&
        setRes((o) => {
          const n = [...o];
          n[i] = x;
          return n;
        }),
      url,
    );
    if (mine !== run.current) return;
    setChecking(false);
    if (r.error) {
      setErr(r.error);
      setNote(
        `It doesn't run yet${r.error.file ? `: ${r.error.file}${r.error.line ? `, line ${r.error.line}` : ''}` : ''}. ${r.error.message}`,
      );
      if (r.error.file && r.error.file in files) setTab(r.error.file);
    }
    onChecked?.(!r.error && r.results.length > 0 && r.results.every((x) => x.ok), r.results, files);
    if (r.error || r.results.some((x) => !x.ok))
      checksAt.current?.scrollIntoView({
        block: 'nearest',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
  };
  const add = () => {
    const n = prompt('Name of the new file, for example src/Card.jsx')?.trim().replace(/^\//, '');
    if (!n) return;
    if (!/^[\w@()[\]./-]+\.\w+$/.test(n)) return toast('Use letters, numbers and dashes, and an ending such as .js or .css.');
    if (files[n] === undefined) setCode(`${id}/+${n}`, '\n');
    setTab(n);
  };
  const bad = logs.filter((l) => l.level === 'error').length;
  const panes: [string, string, number?][] = [
    ...(kit === 'api' ? ([['request', 'Request']] as [string, string][]) : ([['page', 'Page']] as [string, string][])),
    ...(goal ? ([['goal', 'Goal']] as [string, string][]) : []),
    ['console', 'Console', logs.length],
    ...(hasServer ? ([['network', 'Network', net.length]] as [string, string, number][]) : []),
    ...(hasDb ? ([['data', 'Database', db.length]] as [string, string, number][]) : []),
  ];
  return (
    <div
      className={`ws ${full ? 'full' : ''}`}
      data-side={side}
      ref={root}
      style={rows ? ({ '--rows': rows } as CSSProperties) : undefined}
    >
      <div className="wsswitch" role="group" aria-label="View">
        <button aria-pressed={side === 'code'} onClick={() => setSide('code')}>
          Code
        </button>
        <button aria-pressed={side === 'out'} onClick={() => setSide('out')}>
          {kit === 'api' ? 'Server' : 'Result'}
          {bad > 0 && <i className="dot" aria-label={`${bad} errors`} />}
        </button>
      </div>
      <div className="wsmain">
        <div className="wscode">
          <div className="files">
            <div role="tablist" aria-label="Files">
              {list.map((f) => (
                <button key={f} role="tab" aria-selected={f === cur} title={f} onClick={() => setTab(f)}>
                  {f.split('/').slice(0, -1).join('/') && <small>{f.split('/').slice(0, -1).join('/')}/</small>}
                  {f.split('/').pop()}
                  {locked.includes(f) && <Icon n="lock" s={13} />}
                </button>
              ))}
            </div>
            {canAdd && (
              <button className="tool" onClick={add} aria-label="New file">
                <Icon n="plus" s={16} />
              </button>
            )}
          </div>
          <Editor
            key={`${id}/${cur}`}
            lang={ext(cur)}
            value={files[cur] ?? ''}
            readOnly={locked.includes(cur)}
            onChange={(s) => write(cur, s)}
            onRun={tests ? check : undefined}
            line={err?.file === cur ? err.line : undefined}
            label={`${cur}, in ${title}`}
            tall
          />
        </div>
        <div className="wsout">
          <div className="panes">
            <div role="tablist" aria-label="Result">
              {panes.map(([k, name, n]) => (
                <button key={k} role="tab" aria-selected={pane === k} onClick={() => setPane(k)}>
                  {name}
                  {!!n && <em className={k === 'console' && bad ? 'bad' : ''}>{n}</em>}
                </button>
              ))}
            </div>
            <button className="tool expand" onClick={() => setFull(!full)} aria-label={full ? 'Leave the large view' : 'Large view'}>
              <Icon n={full ? 'shrink' : 'expand'} s={17} />
            </button>
          </div>
          {err && (
            <div className="err slim" role="alert">
              <p>
                <b>{err.file ? `${err.file}${err.line ? `, line ${err.line}` : ''}` : "It doesn't run yet"}</b>
              </p>
              <p>{err.message}</p>
            </div>
          )}
          <div className="pane" hidden={pane !== 'page'} data-server={SERVER.includes(kit) || undefined}>
            <Preview
              files={files}
              kit={kit}
              url={url}
              title={`${title}: your page`}
              onError={setErr}
              onSession={setSes}
              onDb={setDb}
              onLog={(m) => setLogs((l) => (m ? [...l.slice(-299), m] : []))}
              onNet={(m) =>
                setNet((l) => {
                  if (!m) return [];
                  const i = l.findIndex((x) => x.n === m.n);
                  return i < 0 ? [...l.slice(-99), m] : l.map((x, k) => (k === i ? { ...x, ...m } : x));
                })
              }
            />
          </div>
          {goal && pane === 'goal' && (
            <div className="pane">
              <Preview files={goal} kit={kit} url={url} title={`${title}: what it should look like`} />
            </div>
          )}
          {pane === 'request' && (
            <div className="pane pad">
              <Request session={ses} first={url ?? '/'} />
            </div>
          )}
          {pane === 'console' && (
            <div className="pane pad console" role="log">
              {logs.length ? (
                logs.map((l, i) => (
                  <p key={i} className={l.level}>
                    {hasServer && <small>{l.side === 'server' ? 'server' : 'page'}</small>}
                    <span>{l.text}</span>
                    {l.file && (
                      <button
                        className="link"
                        onClick={() => {
                          if (l.file! in files) setTab(l.file!);
                          setSide('code');
                        }}
                      >
                        {l.file}
                        {l.line ? `:${l.line}` : ''}
                      </button>
                    )}
                  </p>
                ))
              ) : (
                <p className="quietnote">What the program prints appears here, and errors too.</p>
              )}
            </div>
          )}
          {pane === 'network' && (
            <div className="pane pad">
              <Network list={net} />
            </div>
          )}
          {pane === 'data' && (
            <div className="pane pad">
              <Tables list={db} />
            </div>
          )}
        </div>
      </div>
      <div className="wsbar">
        {tests && (
          <button onClick={check} disabled={checking}>
            {checking ? 'Checking' : checkLabel}
          </button>
        )}
        {tools}
        <Menu
          items={[
            ...menu.map((m) => ({ label: m.label, run: () => m.run(files) })),
            {
              label: 'Start over',
              run: () => {
                resetFiles(id);
                setRes([]);
                setErr(null);
              },
            },
          ]}
        />
      </div>
      {tests && (
        <div ref={checksAt} className="wschecks" aria-live="polite">
          {note && <p className="badtext">{note}</p>}
          <ul className="checks">
            {names.map((n, i) => {
              const r = res[i];
              return (
                <li key={n} className={r ? (r.ok ? 'ok' : 'bad') : checking ? 'wait' : ''}>
                  <span>{n}</span>
                  {r && !r.ok && r.error && <p>{r.error}</p>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {under}
    </div>
  );
}

export function Menu({ items, label = 'More' }: { items: { label: string; run: () => void }[]; label?: string }) {
  const [open, setOpen] = useState(false),
    ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: Event) => {
        if (!ref.current?.contains(e.target as globalThis.Node)) setOpen(false);
      },
      key = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setOpen(false);
          ref.current?.querySelector('button')?.focus();
        }
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          const b = [...ref.current!.querySelectorAll<HTMLElement>('[role=menuitem]')],
            i = b.indexOf(document.activeElement as HTMLElement);
          b[(i + (e.key === 'ArrowDown' ? 1 : b.length - 1)) % b.length]?.focus();
        }
      };
    addEventListener('pointerdown', off);
    addEventListener('keydown', key);
    ref.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus();
    return () => {
      removeEventListener('pointerdown', off);
      removeEventListener('keydown', key);
    };
  }, [open]);
  if (!items.length) return null;
  return (
    <div className="menu" ref={ref}>
      <button className="quiet" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        {label}
        <Icon n="down" s={16} />
      </button>
      {open && (
        <div role="menu">
          {items.map((x) => (
            <button
              key={x.label}
              role="menuitem"
              onClick={() => {
                setOpen(false);
                x.run();
              }}
            >
              {x.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
