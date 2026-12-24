/** The page studio: drag elements onto a page, set them up, read the HTML and CSS they stand for, and hear what a critic thinks. */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  BASE,
  copy,
  critique,
  find,
  insert,
  KINDS,
  make,
  move,
  names,
  parentOf,
  parse,
  PIC,
  PROPS,
  remove,
  rules,
  toHtml,
  update,
  walk,
  write,
  type Kind,
  type Node,
  type Note,
} from '../studio/model.ts';
import type { Files, TestResult } from '../web/types.ts';
import { runChecks } from '../web/host.ts';
import { Editor } from './editor.tsx';
import { Icon } from './icons.tsx';
import { setCode, useStore } from './store.tsx';
import { toast } from './toast.tsx';
import { Menu } from './workshop.tsx';

const GROUPS = ['Structure', 'Layout', 'Words', 'Actions', 'Media and input'] as const;
const styleOf = (x: Node): CSSProperties =>
  Object.fromEntries(
    rules(x).map((r) => {
      const i = r.indexOf(':');
      return [r.slice(0, i).replace(/-(\w)/g, (_, c: string) => c.toUpperCase()), r.slice(i + 1).trim()];
    }),
  );
const label = (x: Node) => `${KINDS[x.kind].name}${x.text ? `: ${x.text.length > 26 ? `${x.text.slice(0, 26)}…` : x.text}` : ''}`;

const EDIT_CSS = `${BASE}
.canvas { min-height: 100%; display: flex; flex-direction: column; font: 1rem/1.5 system-ui, sans-serif; color: #1f2933; background: #fff; }
.canvas * { cursor: default; } .canvas a, .canvas button, .canvas input { pointer-events: none; }
[data-id] { outline: 1px dashed transparent; outline-offset: -1px; } [data-holds] { min-height: 34px; }
.canvas:hover [data-holds] { outline-color: #b8c6c4; } [data-id]:hover { outline-color: #4d8f89; } [data-sel] { outline: 2px solid #1c5b58 !important; outline-offset: 1px; }
.canvas[data-sel] { outline: 0 !important; box-shadow: inset 0 0 0 1px #1c5b5866; }
[data-into] { background-image: linear-gradient(#1c5b5814, #1c5b5814) !important; outline: 2px solid #1c5b58 !important; }
.empty { display: grid; place-items: center; min-height: 44px; color: #5d6c71; font-size: .875rem; border: 1px dashed #a9b8b6; border-radius: 6px; padding: 4px 12px; }
.dragging { opacity: .35; } li { list-style: none; }`;

/** Isolates the learner's page from this app's own styles. */
function Shadow({ children, hostRef }: { children: ReactNode; hostRef: (r: ShadowRoot | null) => void }) {
  const el = useRef<HTMLDivElement>(null),
    [root, setRoot] = useState<ShadowRoot | null>(null);
  useLayoutEffect(() => {
    const r = el.current!.shadowRoot ?? el.current!.attachShadow({ mode: 'open' });
    setRoot(r);
    hostRef(r);
  }, []);
  return (
    <div ref={el} className="shadow">
      {root &&
        createPortal(
          <>
            <style>{EDIT_CSS}</style>
            {children}
          </>,
          root as unknown as Element,
        )}
    </div>
  );
}

interface Drop {
  parent: string;
  at: number;
  line?: { x: number; y: number; w: number; h: number };
}
export interface StudioProps {
  id: string;
  start: string;
  title: string;
  tests?: string;
  names?: string[];
  palette?: string[];
  onChecked?: (ok: boolean, r: TestResult[]) => void;
  tools?: ReactNode;
  under?: ReactNode;
  menu?: { label: string; run: (f: Files) => void }[];
}
export function Studio({ id, start, title, tests, names: goals = [], palette, onChecked, tools, under, menu = [] }: StudioProps) {
  const key = `${id}/studio`,
    saved = useStore((s) => s.code[key]);
  const [root, setRoot] = useState<Node>(() => {
    try {
      return parse(saved ?? start);
    } catch {
      return parse(start);
    }
  });
  const [past, setPast] = useState<Node[]>([]),
    [future, setFuture] = useState<Node[]>([]),
    [sel, setSel] = useState<string>(root.id),
    [tab, setTab] = useState<'design' | 'code' | 'critic'>('design'),
    [phone, setPhone] = useState(false);
  const [drop, setDrop] = useState<Drop | null>(null),
    [drag, setDrag] = useState<{ kind?: Kind; id?: string; x: number; y: number } | null>(null),
    [res, setRes] = useState<(TestResult | undefined)[]>([]),
    [checking, setChecking] = useState(false),
    [file, setFile] = useState<'html' | 'css'>('html');
  const shadow = useRef<ShadowRoot | null>(null),
    stage = useRef<HTMLDivElement>(null),
    box = useRef<HTMLDivElement>(null);
  const change = useCallback(
    (f: (r: Node) => Node, select?: string) => {
      setRoot((r) => {
        const n = f(r);
        if (n === r) return r;
        setPast((p) => [...p.slice(-59), r]);
        setFuture([]);
        const text = write(n);
        setCode(key, text === write(parse(start)) ? null : text);
        return n;
      });
      if (select) setSel(select);
      setRes([]);
    },
    [key, start],
  );
  const undo = () => {
    const p = past.at(-1);
    if (!p) return;
    setFuture([root, ...future]);
    setPast(past.slice(0, -1));
    setRoot(p);
    setCode(key, write(p));
  };
  const redo = () => {
    const n = future[0];
    if (!n) return;
    setPast([...past, root]);
    setFuture(future.slice(1));
    setRoot(n);
    setCode(key, write(n));
  };
  const node = find(root, sel) ?? root,
    page = useMemo(() => toHtml(root, title), [root, title]),
    notes = useMemo(() => critique(root), [root]),
    fixes = notes.filter((n) => n.level === 'fix').length;

  /* ---------- adding and moving without a mouse ---------- */
  const add = (kind: Kind) => {
    const x = make(kind),
      n = find(root, sel) ?? root,
      holds = KINDS[n.kind].holds;
    if (holds) change((r) => insert(r, n.id, n.kids.length, x), x.id);
    else {
      const p = parentOf(root, n.id)!;
      change((r) => insert(r, p.id, p.kids.findIndex((k) => k.id === n.id) + 1, x), x.id);
    }
  };
  const shift = (d: -1 | 1) => {
    const p = parentOf(root, node.id);
    if (!p) return;
    const i = p.kids.findIndex((k) => k.id === node.id),
      j = i + d;
    if (j < 0 || j >= p.kids.length) return;
    change((r) => move(r, node.id, p.id, d > 0 ? j + 1 : j));
  };
  const out = () => {
    const p = parentOf(root, node.id),
      g = p && parentOf(root, p.id);
    if (g) change((r) => move(r, node.id, g.id, g.kids.findIndex((k) => k.id === p!.id) + 1));
  };
  const into = () => {
    const p = parentOf(root, node.id);
    if (!p) return;
    const i = p.kids.findIndex((k) => k.id === node.id),
      b = [...p.kids.slice(0, i)].reverse().find((k) => KINDS[k.kind].holds) ?? p.kids.slice(i + 1).find((k) => KINDS[k.kind].holds);
    if (b) change((r) => move(r, node.id, b.id, b.kids.length));
  };
  const del = () => {
    if (node.id === root.id) return;
    const p = parentOf(root, node.id)!;
    change((r) => remove(r, node.id), p.id);
  };
  const dup = () => {
    if (node.id === root.id) return;
    const p = parentOf(root, node.id)!,
      c = copy(node);
    change((r) => insert(r, p.id, p.kids.findIndex((k) => k.id === node.id) + 1, c), c.id);
  };
  const keys = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input, textarea, select, .cm-editor')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      del();
    } else if (e.altKey && e.key.startsWith('Arrow')) {
      e.preventDefault();
      ({ ArrowUp: () => shift(-1), ArrowDown: () => shift(1), ArrowLeft: out, ArrowRight: into })[e.key as 'ArrowUp']?.();
    }
  };

  /* ---------- dragging ---------- */
  const target = (x: number, y: number, moving?: string): Drop | null => {
    const s = shadow.current,
      area = stage.current?.getBoundingClientRect();
    if (!s || !area || x < area.left || x > area.right || y < area.top || y > area.bottom) return null;
    const banned = moving ? find(root, moving) : undefined;
    const isIn = (i: string) => !!banned && !!find(banned, i);
    let el = s
      .elementsFromPoint(x, y)
      .map((e) => e.closest<HTMLElement>('[data-id]'))
      .find((e) => e && !isIn(e.dataset.id!));
    let n = el ? find(root, el.dataset.id!)! : root;
    while (
      !KINDS[n.kind].holds ||
      (n.id !== root.id && el && KINDS[n.kind].holds && ((r) => y - r.top < 7 || r.bottom - y < 7)(el.getBoundingClientRect()))
    ) {
      const p = parentOf(root, n.id);
      if (!p) break;
      n = p;
      el = s.querySelector<HTMLElement>(`[data-id="${n.id}"]`) ?? undefined;
    }
    const flows = n.props.layout === 'row' || n.props.layout === 'grid',
      kids = n.kids.filter((k) => !isIn(k.id)),
      rects = kids.map((k) => s.querySelector(`[data-id="${k.id}"]`)?.getBoundingClientRect());
    let at = kids.length;
    for (const [i, r] of rects.entries())
      if (r && (flows ? y < r.bottom && x < r.left + r.width / 2 : y < r.top + r.height / 2)) {
        at = i;
        break;
      }
    const o = area,
      b = rects[at],
      a = rects[at - 1];
    let line: Drop['line'];
    if (flows) {
      const r = b ?? a;
      if (r) line = { x: (b ? b.left - 5 : a!.right + 3) - o.left, y: r.top - o.top, w: 3, h: r.height };
    } else {
      const r = b ?? a;
      if (r) line = { x: r.left - o.left, y: (b ? b.top - 5 : a!.bottom + 3) - o.top, w: r.width, h: 3 };
    }
    const real = kids[at] ? n.kids.findIndex((k) => k.id === kids[at].id) : n.kids.length;
    return { parent: n.id, at: real, line };
  };
  const begin = (e: React.PointerEvent, what: { kind?: Kind; id?: string }) => {
    if (e.button) return;
    const x0 = e.clientX,
      y0 = e.clientY,
      touch = e.pointerType === 'touch',
      el = e.currentTarget as HTMLElement;
    let on = false,
      d: Drop | null = null;
    const go = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      if (!on && Math.hypot(m.clientX - x0, m.clientY - y0) > (touch ? 10 : 5)) {
        on = true;
        document.body.classList.add('grabbing');
      }
      if (!on) return;
      m.preventDefault();
      d = target(m.clientX, m.clientY, what.id);
      setDrag({ ...what, x: m.clientX, y: m.clientY });
      setDrop(d);
    };
    const stop = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      removeEventListener('pointermove', go);
      removeEventListener('pointerup', stop);
      removeEventListener('pointercancel', stop);
      document.body.classList.remove('grabbing');
      setDrag(null);
      setDrop(null);
      if (!on) return;
      el.dataset.dragged = '1';
      setTimeout(() => delete el.dataset.dragged, 50);
      if (m.type === 'pointercancel' || !d) return;
      const to = d;
      if (what.kind) {
        const n = make(what.kind);
        change((r) => insert(r, to.parent, to.at, n), n.id);
      } else change((r) => move(r, what.id!, to.parent, to.at), what.id);
    };
    addEventListener('pointermove', go, { passive: false });
    addEventListener('pointerup', stop);
    addEventListener('pointercancel', stop);
  };
  useEffect(() => {
    const n = drop && shadow.current?.querySelector(`[data-id="${drop.parent}"]`);
    n?.setAttribute('data-into', '');
    return () => n?.removeAttribute('data-into');
  }, [drop?.parent]);

  const check = async () => {
    if (!tests) return;
    setChecking(true);
    setRes([]);
    const r = await runChecks({ 'index.html': page.html, 'style.css': page.css }, 'html', tests, (i, x) =>
      setRes((o) => {
        const n = [...o];
        n[i] = x;
        return n;
      }),
    );
    setChecking(false);
    onChecked?.(!r.error && r.results.length > 0 && r.results.every((x) => x.ok), r.results);
  };
  const kinds = (Object.keys(KINDS) as Kind[]).filter((k) => k !== 'page' && (!palette || palette.includes(k)));

  const draw = (x: Node, inList = false): ReactNode => {
    const p = x.props,
      common = {
        'data-id': x.id,
        'data-kind': x.kind,
        'data-sel': x.id === sel || undefined,
        'data-holds': KINDS[x.kind].holds || undefined,
        className: drag?.id === x.id ? 'dragging' : undefined,
        style: styleOf(x),
        onClick: (e: React.MouseEvent) => {
          e.stopPropagation();
          setSel(x.id);
        },
        onPointerDown: (e: React.PointerEvent) => {
          if (e.pointerType === 'mouse') {
            e.stopPropagation();
            begin(e, { id: x.id });
          }
        },
      };
    let el: ReactNode;

    if (x.kind === 'heading') {
      el = (
        <div {...common} style={{ fontWeight: 700, lineHeight: 1.2, ...common.style }}>
          {x.text}
        </div>
      );
    } else if (x.kind === 'text') el = <p {...common}>{x.text}</p>;
    else if (x.kind === 'badge')
      el = (
        <span {...common} className={`badge ${common.className ?? ''}`}>
          {x.text}
        </span>
      );
    else if (x.kind === 'link')
      el = (
        <span {...common} style={{ ...common.style, color: common.style.color ?? 'inherit' }}>
          <a href={p.to} tabIndex={-1} style={{ color: common.style.color }}>
            {x.text}
          </a>
        </span>
      );
    else if (x.kind === 'button')
      el = (
        <span {...common} style={{ display: 'inline-block', width: 'fit-content' }}>
          <button tabIndex={-1} className={p.look ?? 'main'} style={common.style}>
            {x.text}
          </button>
        </span>
      );
    else if (x.kind === 'divider')
      el = (
        <div {...common} style={{ width: '100%', padding: '6px 0' }}>
          <hr />
        </div>
      );
    else if (x.kind === 'image') {
      const [w, h] = p.ratio === 'square' ? [480, 480] : p.ratio === 'small' ? [64, 64] : p.ratio === 'photo' ? [640, 480] : [640, 360];
      el = <img {...common} src={PIC(w, h)} alt={p.alt ?? ''} draggable={false} />;
    } else if (x.kind === 'field')
      el = (
        <div {...common} className={`field ${common.className ?? ''}`}>
          {p.labelled !== 'no' && <label>{x.text}</label>}
          {p.hint && p.labelled !== 'no' && <small>{p.hint}</small>}
          <input tabIndex={-1} readOnly placeholder={p.labelled === 'no' ? x.text : undefined} />
        </div>
      );
    else if (x.kind === 'choice')
      el = (
        <div {...common} className={`choice ${common.className ?? ''}`}>
          <input type="checkbox" tabIndex={-1} readOnly /> <span>{x.text}</span>
        </div>
      );
    else
      el = (
        <div {...common}>
          {x.kids.length ? (
            x.kids.map((k) => draw(k, x.kind === 'list'))
          ) : (
            <div className="empty">{KINDS[x.kind].name}: drop something here</div>
          )}
        </div>
      );
    return <Frag key={x.id}>{el}</Frag>;
  };
  const layers: { x: Node; d: number }[] = [];
  walk(root, (x, up) => layers.push({ x, d: up.length }));
  const cls = names(root),
    info = KINDS[node.kind],
    files: Files = { 'index.html': page.html, 'style.css': page.css };
  return (
    <div className="studio" onKeyDown={keys}>
      <div className="stbar">
        <div className="panes" role="tablist" aria-label="View">
          {(
            [
              ['design', 'Design'],
              ['code', 'Code'],
              ['critic', 'Critic'],
            ] as const
          ).map(([k, n]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
              {n}
              {k === 'critic' && notes.length > 0 && <em className={fixes ? 'bad' : ''}>{notes.length}</em>}
            </button>
          ))}
        </div>
        <span className="tools">
          <button className="tool" onClick={undo} disabled={!past.length} aria-label="Undo">
            <Icon n="undo" s={18} />
          </button>
          <button className="tool flip" onClick={redo} disabled={!future.length} aria-label="Redo">
            <Icon n="undo" s={18} />
          </button>
          <button className="tool" aria-pressed={phone} onClick={() => setPhone(!phone)} aria-label="Show on a phone">
            <Icon n="phone" s={18} />
          </button>
        </span>
      </div>
      {tab === 'design' && (
        <div className="stmain">
          <div className="palette" aria-label="Elements">
            {GROUPS.map((g) => {
              const ks = kinds.filter((k) => KINDS[k].group === g);
              return (
                ks.length > 0 && (
                  <section key={g}>
                    <p className="x">{g}</p>
                    {ks.map((k) => (
                      <button
                        key={k}
                        title={KINDS[k].about}
                        onPointerDown={(e) => begin(e, { kind: k })}
                        onClick={(e) => {
                          if (!(e.currentTarget as HTMLElement).dataset.dragged) add(k);
                        }}
                      >
                        <Icon n="drag" s={15} />
                        {KINDS[k].name}
                      </button>
                    ))}
                  </section>
                )
              );
            })}
          </div>
          <div className="canvasbox">
            <div className={`stagebox ${phone ? 'phone' : ''}`} ref={stage}>
              <Shadow hostRef={(r) => (shadow.current = r)}>
                <div
                  className="canvas"
                  role="group"
                  aria-label="Your page, drawn. The outline below lists its elements."
                  data-id={root.id}
                  data-holds=""
                  data-sel={sel === root.id || undefined}
                  style={{ gap: styleOf(root).gap, padding: styleOf(root).padding, background: styleOf(root).background }}
                  onClick={() => setSel(root.id)}
                >
                  {root.kids.length ? (
                    root.kids.map((k) => draw(k))
                  ) : (
                    <div className="empty" style={{ margin: 16, minHeight: 160 }}>
                      Drag an element here, or tap one to add it.
                    </div>
                  )}
                </div>
              </Shadow>
              {drop?.line && (
                <i className="dropline" style={{ left: drop.line.x, top: drop.line.y, width: drop.line.w, height: drop.line.h }} />
              )}
            </div>
          </div>
          <div className="inspector" ref={box}>
            <h2 className="s">
              {info.name}
              {node.id !== root.id && <small> .{cls.get(node.id)}</small>}
            </h2>
            <p className="about">{info.about}</p>
            {node.id !== root.id && (
              <div className="acts">
                <button
                  className="tool grab"
                  onPointerDown={(e) => begin(e, { id: node.id })}
                  aria-label="Drag to move"
                  title="Drag to move"
                >
                  <Icon n="drag" s={18} />
                </button>
                <button className="tool" onClick={() => shift(-1)} aria-label="Move earlier" title="Move earlier">
                  <Icon n="up" s={18} />
                </button>
                <button className="tool" onClick={() => shift(1)} aria-label="Move later" title="Move later">
                  <Icon n="down" s={18} />
                </button>
                <button className="tool" onClick={out} aria-label="Move out of its group" title="Move out of its group">
                  <Icon n="back" s={18} />
                </button>
                <button className="tool" onClick={into} aria-label="Move into the group beside it" title="Move into the group beside it">
                  <Icon n="next" s={18} />
                </button>
                <button className="tool" onClick={dup} aria-label="Duplicate" title="Duplicate">
                  <Icon n="copy" s={18} />
                </button>
                <button className="tool" onClick={del} aria-label="Remove" title="Remove">
                  <Icon n="trash" s={18} />
                </button>
              </div>
            )}
            {node.text !== undefined && (
              <label className="fieldrow">
                Words
                {node.kind === 'text' ? (
                  <textarea
                    rows={3}
                    value={node.text}
                    onChange={(e) => change((r) => update(r, node.id, (x) => ({ ...x, text: e.target.value })))}
                  />
                ) : (
                  <input value={node.text} onChange={(e) => change((r) => update(r, node.id, (x) => ({ ...x, text: e.target.value })))} />
                )}
              </label>
            )}
            {info.props
              .filter((k) => k !== 'columns' || node.props.layout === 'grid')
              .map((k) => {
                const d = PROPS[k],
                  v = node.props[k] ?? fallback(node, k);
                const put = (val: string) => change((r) => update(r, node.id, (x) => ({ ...x, props: { ...x.props, [k]: val } })));
                return d.free ? (
                  <label className="fieldrow" key={k} title={d.about}>
                    {d.name}
                    <input value={v} onChange={(e) => put(e.target.value)} />
                  </label>
                ) : (
                  <fieldset key={k}>
                    <legend title={d.about}>{d.name}</legend>
                    <div className="chips">
                      {d.options!.map(([o, n]) => (
                        <button key={o} type="button" aria-pressed={v === o} onClick={() => put(o)}>
                          {n}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                );
              })}
          </div>
          <details className="layers">
            <summary>Outline of the page</summary>
            <ul>
              {layers.map(({ x, d }) => (
                <li key={x.id}>
                  <button aria-pressed={x.id === sel} style={{ paddingInlineStart: `${0.6 + d * 0.9}rem` }} onClick={() => setSel(x.id)}>
                    {label(x)}
                  </button>
                </li>
              ))}
            </ul>
            <p className="quietnote">Alt with the arrow keys moves the selected element. Delete removes it.</p>
          </details>
        </div>
      )}
      {tab === 'code' && (
        <div className="stcode">
          <div className="files" role="tablist" aria-label="File">
            <button role="tab" aria-selected={file === 'html'} onClick={() => setFile('html')}>
              index.html
            </button>
            <button role="tab" aria-selected={file === 'css'} onClick={() => setFile('css')}>
              style.css
            </button>
          </div>
          <Editor
            key={file}
            lang={file}
            value={file === 'html' ? page.html.replace(/data:image[^"]+/g, 'picture.jpg') : page.css}
            readOnly
            label={`The ${file.toUpperCase()} of your page`}
            tall
          />
        </div>
      )}
      {tab === 'critic' && (
        <Critic
          notes={notes}
          pick={(i) => {
            setSel(i);
            setTab('design');
          }}
        />
      )}
      <div className="wsbar">
        {tests && (
          <button onClick={check} disabled={checking}>
            {checking ? 'Checking' : 'Check it'}
          </button>
        )}
        {tools}
        <Menu
          items={[
            ...menu.map((m) => ({ label: m.label, run: () => m.run(files) })),
            {
              label: 'Start over',
              run: () => {
                const was = root;
                change(() => parse(start));
                toast('Back to the starting page.', () => change(() => was));
              },
            },
          ]}
        />
      </div>
      {tests && (
        <ul className="checks" aria-live="polite">
          {goals.map((n, i) => {
            const r = res[i];
            return (
              <li key={n} className={r ? (r.ok ? 'ok' : 'bad') : checking ? 'wait' : ''}>
                <span>{n}</span>
                {r && !r.ok && r.error && <p>{r.error}</p>}
              </li>
            );
          })}
        </ul>
      )}
      {under}
      {drag && (
        <div className="ghost" style={{ left: drag.x, top: drag.y }}>
          {drag.kind ? KINDS[drag.kind].name : label(find(root, drag.id!)!)}
        </div>
      )}
    </div>
  );
}
const DEFAULT: Record<string, string> = {
  layout: 'column',
  align: 'stretch',
  justify: 'start',
  width: 'full',
  fill: 'none',
  border: 'none',
  corner: 'none',
  gap: '0',
  padding: '0',
  tone: 'normal',
  weight: 'normal',
  size: '2',
  level: '2',
  look: 'main',
  type: 'text',
  ratio: 'wide',
  required: 'no',
  labelled: 'yes',
  columns: '2',
};
/** What an unset setting means, so the panel always shows the real state. */
const fallback = (x: Node, k: string) =>
  x.kind === 'heading' && k === 'size'
    ? ({ 1: '6', 2: '4', 3: '3', 4: '2' } as Record<string, string>)[x.props.level ?? '2']
    : x.kind === 'heading' && k === 'weight'
      ? 'bold'
      : (DEFAULT[k] ?? '');
const Frag = ({ children }: { children: ReactNode }) => <>{children}</>;
const Critic = ({ notes, pick }: { notes: Note[]; pick: (id: string) => void }) => (
  <div className="critic">
    {notes.length ? (
      <ul>
        {notes.map((n, i) => (
          <li key={i} className={n.level}>
            <h2 className="s">{n.title}</h2>
            <p>{n.why}</p>
            {n.id && (
              <button className="link" onClick={() => pick(n.id!)}>
                Show it
              </button>
            )}
          </li>
        ))}
      </ul>
    ) : (
      <p className="quietnote">Nothing to object to. Now show it to a real person and watch them use it.</p>
    )}
  </div>
);
