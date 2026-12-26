/** Steps through how something works: a line of code being worked out, or an algorithm on real data. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import type { ShowStep } from '../engine/types.ts';
import type { Cell, Frame, Mark, Part } from '../engine/walk.ts';
import { Html, Inline, shuffle } from './bits.tsx';
import { Icon } from './icons.tsx';
import { calm } from './motion.tsx';

const show = (c: Cell) => (c === null ? '' : String(c)),
  cls = (m?: Mark) => (m ? `m-${m}` : ''),
  css = (o: Record<string, string | number>) => o as CSSProperties;
const Named = ({ name, children }: { name?: string | null; children: ReactNode }) => (
  <figure className="part">
    {name && <figcaption>{name}</figcaption>}
    {children}
  </figure>
);

/** Pointers that share a cell are written together under it. */
function ArrayPart({ p }: { p: Extract<Part, { k: 'array' }> }) {
  const long = Math.max(1, ...p.v.map((x) => show(x).length)),
    n = Math.max(1, p.v.length),
    /* As wide as is comfortable, narrower when there are many, never narrower than the longest value. */
    w = `max(${Math.round(long * 8.6 + 8)}px, min(${Math.round(Math.max(48, long * 9.6 + 20))}px, 100cqw / ${n}))`,
    here = [...new Set(p.at.map((a) => a[1]))];
  return (
    <Named name={p.name}>
      <div className="arr" style={css({ '--w': w, width: `calc(${n} * var(--w))` })}>
        {p.win && <b className="win" style={css({ '--l': p.win[0], '--n': p.win[1] - p.win[0] + 1 })} />}
        <div className="cells">
          {p.v.map((x, i) => (
            <span key={i} className={cls(p.m[i])}>
              {p.index && <small>{i}</small>}
              <em>{show(x)}</em>
            </span>
          ))}
          {!p.v.length && <span className="none">empty</span>}
        </div>
        {p.at.length > 0 && (
          <div className="ptrs">
            {here.map((i) => {
              const names = p.at.filter((a) => a[1] === i).map((a) => a[0]);
              return (
                <span key={names[0]} style={css({ '--x': i + 0.5 })}>
                  <i />
                  {names.join(', ')}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </Named>
  );
}
function ChainPart({ p }: { p: Extract<Part, { k: 'chain' }> }) {
  const D = 98,
    n = p.v.length,
    x = (i: number) => 38 + i * D,
    /* Arrows that jump over a node need room above it. */
    y = p.next.some((k, i) => k !== null && Math.abs(k - i) !== 1) ? 74 : 30,
    ends = p.next.some((k) => k === null) || !n;
  return (
    <Named name={p.name}>
      <svg className="gph" viewBox={`0 0 ${Math.max(1, n) * D + (ends ? 40 : 0)} ${y + 60}`} style={{ maxWidth: Math.max(1, n) * D + 40 }}>
        <Tip />
        {p.next.map((k, i) =>
          k === null ? (
            <g key={i} className="ed">
              {/* A list that was turned round ends on the left. */}
              <path d={p.next[i + 1] === i ? `M${x(i) - 26} ${y}h-9m0 -8v16` : `M${x(i) + 26} ${y}h${i === n - 1 ? 22 : 12}m0 -8v16`} />
              {i === n - 1 && (
                <text x={x(i) + 72} y={y + 5} className="nil">
                  None
                </text>
              )}
            </g>
          ) : (
            <path
              key={i}
              className="ed"
              markerEnd="url(#tip)"
              d={
                k === i + 1
                  ? `M${x(i) + 26} ${y}H${x(k) - 32}`
                  : k === i - 1
                    ? `M${x(i) - 26} ${y}H${x(k) + 32}`
                    : `M${x(i)} ${y - 24}C${x(i)} ${y - 62} ${x(k)} ${y - 62} ${x(k)} ${y - 30}`
              }
            />
          ),
        )}
        {p.v.map((v, i) => (
          <g key={i} className={`nd ${cls(p.m[i])}`} transform={`translate(${x(i)} ${y})`}>
            <rect x={-25} y={-21} width={50} height={42} rx={11} />
            <text y={5}>{show(v)}</text>
          </g>
        ))}
        {[...new Set(p.at.map((a) => a[1]))].map((i) => (
          <text key={String(i)} className="ptr" x={i === null ? (n ? x(n - 1) + 60 : 20) : x(i)} y={y + 46}>
            {p.at
              .filter((a) => a[1] === i)
              .map((a) => a[0])
              .join(', ')}
          </text>
        ))}
      </svg>
    </Named>
  );
}
const Tip = () => (
  <defs>
    <marker id="tip" viewBox="0 0 8 8" refX={6} refY={4} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
      <path d="M0 0.8L7 4L0 7.2z" />
    </marker>
  </defs>
);
function GraphPart({ p }: { p: Extract<Part, { k: 'graph' }> }) {
  const at = new Map(p.nodes.map((n) => [n.id, n])),
    half = (t: Cell) => Math.max(21, show(t).length * 4.9 + 10);
  return (
    <Named name={p.name}>
      <svg className="gph" viewBox={`0 0 ${p.w} ${p.h}`} style={{ maxWidth: p.w * 1.15 }}>
        <Tip />
        {p.edges.map((e) => {
          const a = at.get(e.a)!,
            b = at.get(e.b)!,
            d = Math.hypot(b.x - a.x, b.y - a.y) || 1,
            ux = (b.x - a.x) / d,
            uy = (b.y - a.y) / d,
            gap = p.directed ? 27 : 20;
          return (
            <g key={`${e.a}>${e.b}`} className={`ed ${cls(e.m)}`}>
              <path
                d={`M${a.x + ux * 20} ${a.y + uy * 20}L${b.x - ux * gap} ${b.y - uy * gap}`}
                markerEnd={p.directed ? 'url(#tip)' : undefined}
              />
              {e.t !== undefined && (
                <text x={(a.x + b.x) / 2 - uy * 12} y={(a.y + b.y) / 2 + ux * 12 + 4}>
                  {show(e.t)}
                </text>
              )}
            </g>
          );
        })}
        {p.nodes.map((n) => (
          <g key={n.id} className={`nd ${cls(n.m)}`} style={{ transform: `translate(${n.x}px, ${n.y}px)` }}>
            <rect x={-half(n.t)} y={-20} width={half(n.t) * 2} height={40} rx={20} />
            <text y={5}>{show(n.t)}</text>
            {n.sub && (
              <text className="sub" y={35}>
                {n.sub}
              </text>
            )}
          </g>
        ))}
      </svg>
    </Named>
  );
}
const GridPart = ({ p }: { p: Extract<Part, { k: 'grid' }> }) => (
  <Named name={p.name}>
    <div className="gridbox">
      <table className={`grd ${p.tight ? 'tight' : ''}`}>
        {p.cols && (
          <thead>
            <tr>
              {p.rows && <th />}
              {p.cols.map((c, i) => (
                <th key={i}>{show(c)}</th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {p.v.map((r, i) => (
            <tr key={i}>
              {p.rows && <th>{show(p.rows[i] ?? null)}</th>}
              {r.map((c, j) => (
                <td key={j} className={cls(p.m[`${i},${j}`])}>
                  {show(c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Named>
);
function SpansPart({ p }: { p: Extract<Part, { k: 'spans' }> }) {
  const u = (x: number) => `${((x - p.lo) / (p.hi - p.lo || 1)) * 100}%`;
  return (
    <Named name={p.name}>
      <div className="spans">
        {p.v.map((s, i) => (
          <div key={i}>
            <span className={cls(s.m)} style={{ left: u(s.a), width: `calc(${u(s.b)} - ${u(s.a)})` }}>
              {s.t ? `${s.t} ` : ''}
              {s.a} to {s.b}
            </span>
          </div>
        ))}
        {p.at !== undefined && <i style={{ left: u(p.at) }} />}
      </div>
    </Named>
  );
}
/** How wide a piece of 12px chart text is, near enough to keep two of them apart. */
const wide = (t: string) => t.length * 6.9 + 4;
/** Moves line names apart, up or down, until none of them touch. */
function spread<T extends { l: number; r: number; y: number }>(names: T[], top: number, bottom: number): T[] {
  const placed: T[] = [];
  for (const n of [...names].sort((a, b) => a.y - b.y)) {
    const free = (y: number) => y >= top && y <= bottom && !placed.some((q) => q.l < n.r + 6 && n.l < q.r + 6 && Math.abs(q.y - y) < 15);
    let y = Math.max(top, Math.min(bottom, n.y));
    for (let d = 0; d < bottom - top; d++) {
      if (free(y + d)) {
        y += d;
        break;
      }
      if (free(y - d)) {
        y -= d;
        break;
      }
    }
    placed.push({ ...n, y });
  }
  return placed;
}
function PlotPart({ p }: { p: Extract<Part, { k: 'plot' }> }) {
  /* Drawn at the size it's shown, so the letters are as big on a phone as on a laptop. */
  const box = useRef<SVGSVGElement>(null),
    [W, setW] = useState(540);
  useLayoutEffect(() => {
    const el = box.current!,
      fit = () => setW(Math.max(280, Math.round(el.getBoundingClientRect().width) || 540)),
      o = new ResizeObserver(fit);
    fit();
    o.observe(el);
    return () => o.disconnect();
  }, []);
  /* The names of the two directions get a row of their own: one above the chart, one under the numbers. */
  const L = 44,
    T = p.y ? 34 : 14,
    B = p.x ? 50 : 30,
    H = 226 + T + B,
    [x0, x1, y0, y1] = p.box,
    X = (v: number) => L + ((v - x0) / (x1 - x0 || 1)) * (W - L - 12),
    Y = (v: number) => H - B - ((v - y0) / (y1 - y0 || 1)) * (H - B - T),
    f = (n: number) => String(+n.toPrecision(3)),
    ticks = (a: number, b: number) => [0, 0.25, 0.5, 0.75, 1].map((t) => a + (b - a) * t),
    bw = (W - L - 12) / Math.max(1, p.bars.length),
    /* With many bars, only every second or third has its name under it, and only the marked ones their value on top. */
    every = Math.max(1, Math.ceil((Math.max(0, ...p.bars.map((x) => wide(String(x[0])))) + 4) / bw)),
    roomy = Math.max(0, ...p.bars.map((x) => wide(f(x[1])))) < bw,
    /* Where the values don't all fit, the marked ones go first, and none is closer to the last than its own width. */
    values = new Set<number>(),
    ends = p.lines.flatMap((l, i) => {
      if (!l.t || !l.v.length) return [];
      const [a, b] = l.v[l.v.length - 1],
        w = wide(l.t),
        r = Math.max(L + 6 + w, Math.min(W - 14, X(a)));
      return [{ i, t: l.t, m: l.m, l: r - w, r, y: Math.max(T - 5, Y(b) - 8) }];
    }),
    title = p.y ? [{ i: -1, t: p.y, m: undefined, l: 0, r: wide(p.y), y: 14 }] : [],
    beside = spread([...title, ...ends], 12, H - B - 6).filter((n) => n.i >= 0),
    crowded = beside.some((n) => Math.abs(n.y - ends.find((e) => e.i === n.i)!.y) > 9),
    names = crowded ? corner(ends) : beside;
  let last = -1e9;
  p.bars.forEach(([, v, m], i) => {
    if (!roomy && ((m !== 'hi' && m !== 'ok') || (i - last) * bw < wide(f(v)))) return;
    values.add(i);
    last = i;
  });
  /* When lines end close together, their names would pile up there. They go to the emptiest corner, each next to a piece of its line. */
  function corner(list: typeof ends) {
    const w = Math.max(...list.map((n) => n.r - n.l)) + 24,
      h = list.length * 18,
      dots = [...p.lines.flatMap((l) => l.v), ...p.points].map(([a, b]) => [X(a), Y(b)]),
      spots = [
        [L + 10, T + 6],
        [W - 14 - w, H - B - h - 6],
        [W - 14 - w, T + 6],
        [L + 10, H - B - h - 6],
      ],
      full = ([x, y]: number[]) => dots.filter(([a, b]) => a > x - 8 && a < x + w + 8 && b > y - 8 && b < y + h + 8).length,
      [x, y] = spots.reduce((a, b) => (full(b) < full(a) ? b : a));
    return list.map((n, k) => ({ ...n, l: x + 24, r: x + 24 + n.r - n.l, y: y + 12 + k * 18 }));
  }
  return (
    <Named name={p.name}>
      <svg
        ref={box}
        className="plt"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={[p.name, p.x && `across: ${p.x}`, p.y && `up: ${p.y}`].filter(Boolean).join(', ') || 'chart'}
      >
        {ticks(y0, y1).map((t) => (
          <g key={t}>
            <path className="gl" d={`M${L} ${Y(t)}H${W - 12}`} />
            <text x={L - 7} y={Y(t) + 4} textAnchor="end">
              {f(t)}
            </text>
          </g>
        ))}
        {!p.bars.length &&
          ticks(x0, x1).map((t) => (
            <text key={t} x={X(t)} y={H - B + 20} textAnchor="middle">
              {f(t)}
            </text>
          ))}
        {p.bars.map(([t, v, m], i) => (
          <g key={t} className={`br ${cls(m)}`}>
            <rect
              x={L + i * bw + bw * 0.14}
              width={bw * 0.72}
              y={Math.min(Y(v), Y(Math.max(0, y0)))}
              height={Math.abs(Y(v) - Y(Math.max(0, y0)))}
              rx={3}
            >
              {!(roomy && every === 1) && <title>{`${t}: ${f(v)}`}</title>}
            </rect>
            {i % every === 0 && (
              <text x={L + (i + 0.5) * bw} y={H - B + 20} textAnchor="middle">
                {t}
              </text>
            )}
            {values.has(i) && (
              <text className="val" x={L + (i + 0.5) * bw} y={Y(Math.max(v, y0)) - 5} textAnchor="middle">
                {f(v)}
              </text>
            )}
          </g>
        ))}
        {p.lines.map((l, i) => (
          <g key={i} className={`ln n${i} ${cls(l.m)}`}>
            <path
              d={l.v.map(([a, b], k) => `${k ? 'L' : 'M'}${X(a).toFixed(1)} ${Math.max(T - 4, Math.min(H - B, Y(b))).toFixed(1)}`).join('')}
            />
          </g>
        ))}
        {p.points.map(([a, b, g], i) => (
          <circle key={i} className={`pt g-${g ?? 'a'}`} r={5} style={{ transform: `translate(${X(a)}px, ${Y(b)}px)` }} />
        ))}
        {names.map((n) => (
          <g key={n.i} className={`ln n${n.i} ${cls(n.m)}`}>
            {crowded && <path d={`M${n.l - 22} ${n.y - 4}h16`} />}
            <text x={crowded ? n.l : n.r} y={n.y} textAnchor={crowded ? 'start' : 'end'}>
              {n.t}
            </text>
          </g>
        ))}
        {p.x && (
          <text className="ax" x={W - 12} y={H - 6} textAnchor="end">
            {p.x}
          </text>
        )}
        {p.y && (
          <text className="ax" x={0} y={14}>
            {p.y}
          </text>
        )}
      </svg>
    </Named>
  );
}
function One({ p, was }: { p: Part; was?: Part }) {
  switch (p.k) {
    case 'expr':
      return (
        <div className="exprs">
          {p.rows.map((r, i) => (
            <pre key={i} className={i === p.rows.length - 1 ? 'now' : ''} dangerouslySetInnerHTML={{ __html: r }} />
          ))}
        </div>
      );
    case 'vars': {
      const old = new Map(was?.k === 'vars' ? was.v.map((x) => [x[0], x[1]]) : []);
      return (
        <Named name={p.name}>
          <dl className="held">
            {p.v.map(([k, v, fresh]) => (
              <div key={k} className={fresh || (was && old.get(k) !== v) ? 'new' : ''}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </Named>
      );
    }
    case 'out':
      return (
        <Named name="On screen">
          <pre className="outp">{p.v || ' '}</pre>
        </Named>
      );
    case 'row':
      return (
        <Named name={p.name}>
          <ol className={`lane ${p.end ?? ''}`}>
            {p.v.map((x, i) => (
              <li key={`${i}${x}`}>{x}</li>
            ))}
            {!p.v.length && <li className="none">empty</li>}
          </ol>
        </Named>
      );
    case 'array':
      return <ArrayPart p={p} />;
    case 'chain':
      return <ChainPart p={p} />;
    case 'graph':
      return <GraphPart p={p} />;
    case 'grid':
      return <GridPart p={p} />;
    case 'spans':
      return <SpansPart p={p} />;
    case 'plot':
      return <PlotPart p={p} />;
    case 'map':
      return (
        <Named name={p.name}>
          <dl className="held map">
            {p.v.map(([k, v]) => (
              <div key={String(k)} className={p.hi !== undefined && String(p.hi) === String(k) ? 'new' : ''}>
                <dt>{show(k)}</dt>
                <dd>{show(v)}</dd>
              </div>
            ))}
            {!p.v.length && <div className="none">empty</div>}
          </dl>
        </Named>
      );
  }
}

/** Asks what comes next before showing it. */
function Ask({ a, seed, picked, onPick }: { a: NonNullable<Frame['ask']>; seed: string; picked?: string; onPick: (o: string) => void }) {
  const o = useMemo(() => shuffle([...a.o], seed), [a, seed]);
  return (
    <div className="guess" role="group" aria-label="What happens next?">
      <b>
        <Inline html={a.q} />
      </b>
      <div>
        {o.map((x) => (
          <button
            key={x}
            type="button"
            className={`opt ${picked ? (x === a.o[0] ? 'ok' : x === picked ? 'bad' : 'dim') : ''}`}
            disabled={!!picked}
            onClick={() => onPick(x)}
          >
            <Inline html={x} />
          </button>
        ))}
      </div>
    </div>
  );
}

export function Player({ s, onEnd, bare }: { s: ShowStep; onEnd?: () => void; bare?: boolean }) {
  const [i, setI] = useState(0),
    [play, setPlay] = useState(false),
    [picks, setPicks] = useState<Record<number, string>>({}),
    f = s.frames[i],
    last = s.frames.length - 1,
    held = !!f?.ask && !picks[i],
    stage = useRef<HTMLDivElement>(null),
    code = useRef<HTMLPreElement>(null),
    [tall, setTall] = useState(0);
  const to = (n: number) => {
    const k = Math.max(0, Math.min(last, n));
    setI(k);
    if (k === last) onEnd?.();
  };
  useEffect(() => {
    if (!play) return;
    if (i >= last || held) {
      if (i >= last) setPlay(false);
      return;
    }
    const t = setTimeout(() => to(i + 1), 1200 + Math.min(4200, (f.note.replace(/<[^>]+>/g, '').length ?? 0) * 26));
    return () => clearTimeout(t);
  }, [play, i, held]);
  /* The stage only ever grows, so the buttons under it stay where your pointer is. */
  useLayoutEffect(() => {
    const h = stage.current?.firstElementChild?.getBoundingClientRect().height ?? 0;
    if (h > tall) setTall(h);
  }, [i, picks]);
  useEffect(() => {
    const box = code.current,
      l = box?.querySelector<HTMLElement>('.on');
    if (box && l) box.scrollTo({ top: l.offsetTop - box.clientHeight / 2 + 12, behavior: calm() ? 'auto' : 'smooth' });
  }, [i]);
  if (!f) return null;
  const chain = !s.code && s.frames.every((x) => x.parts.length === 1 && x.parts[0].k === 'expr' && !x.ask),
    was = s.frames[i - 1];
  const key = (e: KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d || (e.target as HTMLElement).matches('input')) return;
    e.preventDefault();
    if (d < 0 || !held) to(i + d);
  };
  const rows = chain ? (s.frames[last].parts[0] as Extract<Part, { k: 'expr' }>).rows : [];
  return (
    <section className={`player ${bare ? 'bare' : ''}`} aria-label={s.title} onKeyDown={key}>
      <header>
        <h3>{s.title}</h3>
        <span>
          {i + 1} of {last + 1}
        </span>
      </header>
      {chain ? (
        <ol className="derive">
          {s.frames.slice(0, i + 1).map((x, k) => (
            <li key={k} className={k === i ? 'now' : ''}>
              <pre dangerouslySetInnerHTML={{ __html: rows[k] ?? '' }} />
              <Html html={x.note} />
            </li>
          ))}
        </ol>
      ) : (
        <div className={s.html.length && s.frames.some((x) => x.parts.length > 0) ? 'withcode' : ''}>
          {s.html.length > 0 && (
            <pre className="src" ref={code} tabIndex={0}>
              {s.html.map((h, k) => (
                <span key={k} className={f.line?.includes(k + 1) ? 'on' : ''}>
                  <i>{k + 1}</i>
                  <span dangerouslySetInnerHTML={{ __html: h || ' ' }} />
                </span>
              ))}
            </pre>
          )}
          {/* Some walkthroughs only follow the lines of the code. */}
          {s.frames.some((x) => x.parts.length > 0) && (
            <div className="scene" ref={stage} style={{ minHeight: tall || undefined }}>
              <div>
                {(held && f.before ? f.before : f.parts).map((p, k) => (
                  <One
                    key={`${p.k}${'name' in p ? (p.name ?? '') : ''}${k}`}
                    p={p}
                    was={was?.parts.find((x, j) => x.k === p.k && (j === k || ('name' in x && 'name' in p && x.name === p.name)))}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {!chain && (
        <div className="notes" aria-live="polite">
          {/* Every note is laid out in the same place, so the tallest one sets the height and the buttons stay put. */}
          {s.frames.map((x, k) => (
            <div key={k} className={k === i ? 'on' : ''} aria-hidden={k !== i}>
              {/* A step that would answer its own question waits until you've picked. */}
              {k === i && x.ask && x.veil && (
                <Ask a={x.ask} seed={`${s.id}${k}`} picked={picks[k]} onPick={(o) => setPicks({ ...picks, [k]: o })} />
              )}
              {!(k === i && held && x.veil) && <Html html={x.note} />}
              {k === i && x.ask && !x.veil && (
                <Ask a={x.ask} seed={`${s.id}${k}`} picked={picks[k]} onPick={(o) => setPicks({ ...picks, [k]: o })} />
              )}
            </div>
          ))}
        </div>
      )}
      <footer>
        <button type="button" className="quiet" onClick={() => to(i - 1)} disabled={!i}>
          Back
        </button>
        <button type="button" onClick={() => to(i + 1)} disabled={i >= last || held}>
          {i >= last ? 'That was the last step' : 'Next step'}
        </button>
        {last > 3 && (
          <button
            type="button"
            className="quiet"
            aria-label={play ? 'Pause' : 'Play'}
            onClick={() => {
              if (!play && i >= last) setI(0);
              setPlay(!play);
            }}
          >
            <Icon n={play ? 'pause' : 'play'} s={16} />
          </button>
        )}
        <input
          type="range"
          min={0}
          max={last}
          value={i}
          onChange={(e) => (setPlay(false), to(+e.target.value))}
          aria-label="Step"
          style={css({ '--p': last ? i / last : 1 })}
        />
      </footer>
    </section>
  );
}
