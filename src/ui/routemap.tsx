/** The route as a railway line that folds to fit the space it has, plus small pieces that show progress. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ContentIndex, LessonMeta } from '../engine/types.ts';
import { station, type Station } from '../engine/progress.ts';
import { useStore } from './store.tsx';

export const STATE_NAME: Record<Station, string> = { new: 'not started', open: 'started', done: 'done', solid: 'remembered' };
export function useStations(idx: ContentIndex): Map<string, Station> {
  const lessons = useStore((s) => s.lessons),
    cards = useStore((s) => s.cards),
    steps = useStore((s) => s.steps);
  return useMemo(() => {
    const by = new Map<string, string[]>();
    for (const c of idx.cards) by.set(c.lesson, [...(by.get(c.lesson) ?? []), c.id]);
    const begun = new Set(Object.keys(steps).map((k) => k.split('#')[0]));
    return new Map(
      idx.lessons.map((l) => [
        l.id,
        lessons[l.id] || begun.has(l.id) ? station({ lessons, cards, steps } as never, l.id, by.get(l.id) ?? []) : 'new',
      ]),
    );
  }, [idx, lessons, cards, steps]);
}

interface Spot {
  x: number;
  y: number;
  l: LessonMeta;
}
interface Run {
  line: string;
  path: string;
  label: { x: number; y: number; end: boolean };
  spots: Spot[];
}
/** Lays stations along a path that runs right, turns, and comes back, like a folded timetable map. */
function lay(list: LessonMeta[], width: number, name: (line: string) => string): { runs: Run[]; height: number } {
  const gap = width < 520 ? 25 : 27,
    edge = 26,
    r = 22,
    rowH = 74,
    top = 40;
  const inner = width - edge * 2;
  const segs: LessonMeta[][] = [];
  for (const l of list) {
    const s = segs.at(-1);
    if (s && s[0].line === l.line) s.push(l);
    else segs.push([l]);
  }
  const at = (d: number): [number, number, number] => {
    const per = inner + Math.PI * r + (rowH - 2 * r);
    let row = Math.floor(d / per),
      q = d - row * per;
    if (q < 0) {
      row--;
      q += per;
    }
    const y = top + row * rowH,
      right = row % 2 === 0;
    if (q <= inner) return [right ? edge + q : width - edge - q, y, row];
    q -= inner;
    const cx = right ? width - edge : edge,
      s = right ? 1 : -1,
      arc = (Math.PI / 2) * r;
    if (q < arc) {
      const a = q / r;
      return [cx + s * r * Math.sin(a) * 0.72, y + r * (1 - Math.cos(a)), row];
    }
    q -= arc;
    const mid = rowH - 2 * r;
    if (q < mid) return [cx + s * r * 0.72, y + r + q, row];
    q -= mid;
    const a = q / r;
    return [cx + s * r * 0.72 * Math.cos(a), y + r + mid + r * Math.sin(a), row];
  };
  const per = inner + Math.PI * r + (rowH - 2 * r),
    flat = (d: number) => {
      const q = d % per;
      return q > inner - 2 && q < per - 2;
    };
  let d = 0;
  const runs: Run[] = [];
  let maxY = 0;
  for (const seg of segs) {
    /* A line whose name (or first two stations) would land on a bend starts on the next row instead. */
    const q = d % per,
      need = Math.max(name(seg[0].line).length * 7.4 - edge, seg.length > 1 ? gap : 0);
    if (runs.length && q + need > inner) d += per - q + 2;
    const from = d,
      spots: Spot[] = [];
    for (const l of seg) {
      while (flat(d)) d += 3;
      const [x, y] = at(d);
      spots.push({ x, y, l });
      maxY = Math.max(maxY, y);
      d += gap;
    }
    /* Stations are always on the straight, so each end gets a short straight stub, even right beside a bend. */
    const to = d - gap,
      stub = (q: number, side: 1 | -1) => {
        const [x, y, row] = at(q);
        return `${(x + side * (row % 2 ? -11 : 11)).toFixed(1)} ${y.toFixed(1)}`;
      },
      pts: string[] = [stub(from, -1)];
    for (let q = from; q <= to; q += 3) {
      const [x, y] = at(q);
      pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    pts.push(stub(to, 1));
    const [lx, ly, row] = at(from);
    runs.push({ line: seg[0].line, path: `M${pts.join('L')}`, label: { x: lx, y: ly - 17, end: row % 2 === 1 }, spots });
    d += Math.max(26, 118 - (seg.length - 1) * gap);
  }
  return { runs, height: maxY + 34 };
}
export function RouteMap({ idx, list, next, plain }: { idx: ContentIndex; list: LessonMeta[]; next?: LessonMeta; plain?: boolean }) {
  const box = useRef<HTMLDivElement>(null),
    [w, setW] = useState(0),
    st = useStations(idx),
    [sel, setSel] = useState<LessonMeta>();
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  const name = (id: string) => idx.lines.find((l) => l.id === id)!.name;
  const { runs, height } = useMemo(() => (w ? lay(list, w, name) : { runs: [], height: 200 }), [list, w, idx]),
    shown = sel ?? next,
    all = runs.flatMap((r) => r.spots);
  useEffect(() => setSel(undefined), [list]);
  const keys = (e: React.KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const as = [...box.current!.querySelectorAll<SVGAElement>('a')],
      i = as.indexOf(document.activeElement as unknown as SVGAElement);
    as[Math.max(0, Math.min(as.length - 1, i + d))]?.focus();
  };
  return (
    <div className="routemap" ref={box}>
      {w > 0 && (
        <svg width={w} height={height} role="group" aria-label="Your route, station by station" onKeyDown={keys}>
          {runs.map((r, i) => (
            <path key={i} d={r.path} className={`track l-${r.line}`} />
          ))}
          {runs.map(
            (r, i) =>
              (r.spots.length > 1 || w > 700) && (
                <text
                  key={i}
                  x={(() => {
                    const tw = name(r.line).length * 7.4;
                    return r.label.end ? Math.max(tw, r.label.x + 6) : Math.min(w - tw, r.label.x - 6);
                  })()}
                  y={r.label.y}
                  textAnchor={r.label.end ? 'end' : 'start'}
                  className={`l-${r.line}`}
                >
                  {name(r.line)}
                </text>
              ),
          )}
          {all.map(({ x, y, l }, i) => {
            const s = plain ? 'new' : st.get(l.id)!,
              here = l.id === next?.id && !plain;
            return (
              <a
                key={l.id}
                href={`#/learn/${l.id}`}
                tabIndex={(next ? here : i === 0) ? 0 : -1}
                aria-label={`${l.title}, ${name(l.line)}, ${STATE_NAME[s]}${here ? ', you are here' : ''}`}
                className={`stn l-${l.line} ${s} ${here ? 'here' : ''}`}
                onMouseEnter={() => setSel(l)}
                onFocus={() => setSel(l)}
                onMouseLeave={() => setSel(undefined)}
              >
                <circle cx={x} cy={y} r={13} className="hit" />
                {here && <circle cx={x} cy={y} r={11} className="halo" />}
                {l.capstone ? <rect x={x - 6} y={y - 6} width={12} height={12} rx={2.5} /> : <circle cx={x} cy={y} r={5.5} />}
              </a>
            );
          })}
        </svg>
      )}
      {shown && (
        <p className={`caption l-${shown.line}`} aria-hidden="true">
          <i className="bullet">{idx.lines.find((l) => l.id === shown.line)!.short}</i>
          <b>{shown.title}</b>
          <span>{shown.goal}</span>
        </p>
      )}
    </div>
  );
}
/** A row of dots: one per lesson. Reads as one sentence to a screen reader. */
export function Dots({ idx, line }: { idx: ContentIndex; line: string }) {
  const st = useStations(idx),
    ls = idx.lessons.filter((x) => x.line === line),
    n = ls.filter((x) => ['done', 'solid'].includes(st.get(x.id)!)).length;
  return (
    <span className={`dots l-${line}`} role="img" aria-label={`${n} of ${ls.length} lessons done`}>
      {ls.map((x) => (
        <i key={x.id} className={`${st.get(x.id)} ${x.capstone ? 'cap' : ''}`} />
      ))}
    </span>
  );
}
export function Stamp({ l, short, at }: { l: LessonMeta; short: string; at?: string }) {
  let h = 2166136261;
  for (const c of l.id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const n = (k: number) => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    return h % k;
  };
  const kind = n(4),
    spokes = 5 + n(8),
    tilt = n(17) - 8,
    sq = l.capstone;
  return (
    <svg
      viewBox="0 0 120 120"
      className={`stamp l-${l.line} ${at ? '' : 'none'}`}
      role="img"
      aria-label={at ? `Stamp: ${l.title}, ${at}` : `No stamp yet: ${l.title}`}
    >
      <g transform={`rotate(${at ? tilt : 0} 60 60)`}>
        {sq ? <rect x={8} y={8} width={104} height={104} rx={10} /> : <circle cx={60} cy={60} r={53} />}
        {at && (
          <>
            {sq ? (
              <rect x={15} y={15} width={90} height={90} rx={6} className="thin" />
            ) : (
              <circle cx={60} cy={60} r={47} className="thin" />
            )}
            <g className="art">
              {kind === 0 ? (
                Array.from({ length: spokes }, (_, i) => (
                  <line
                    key={i}
                    x1={60}
                    y1={44}
                    x2={60 + 20 * Math.cos((i / spokes) * 6.283)}
                    y2={44 + 20 * Math.sin((i / spokes) * 6.283)}
                  />
                ))
              ) : kind === 1 ? (
                Array.from({ length: 4 }, (_, i) => <circle key={i} cx={60} cy={44} r={5 + i * (4 + n(2))} />)
              ) : kind === 2 ? (
                Array.from({ length: 5 }, (_, i) => (
                  <rect key={i} x={38 + i * 9} y={62 - (10 + n(24))} width={6} height={30} style={{ clipPath: 'inset(0 0 0 0)' }} />
                ))
              ) : (
                <polygon
                  points={Array.from({ length: spokes }, (_, i) => {
                    const r = i % 2 ? 10 + n(5) : 22,
                      a = (i / spokes) * 6.283 - 1.57;
                    return `${60 + r * Math.cos(a)},${44 + r * Math.sin(a)}`;
                  }).join(' ')}
                />
              )}
            </g>
            <rect x={14} y={67} width={92} height={18} className="band" />
            <text x={60} y={80} className="code">
              {short} {String(l.n).padStart(2, '0')}
            </text>
            <text x={60} y={97} className="date">
              {at.slice(2).replaceAll('-', '.')}
            </text>
          </>
        )}
        {!at && (
          <text x={60} y={65} className="date">
            {short} {String(l.n).padStart(2, '0')}
          </text>
        )}
      </g>
    </svg>
  );
}
