/** What you've done, lesson by lesson, and the small pieces that show it. */
import { useMemo, type CSSProperties } from 'react';
import type { ContentIndex, LessonMeta, LineDef } from '../engine/types.ts';
import { station, type Station } from '../engine/progress.ts';
import { Icon } from './icons.tsx';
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

/** A circle that fills. The number inside is what's left to read when the circle is too small to judge. */
export const Ring = ({ v, s = 44, children }: { v: number; s?: number; children?: React.ReactNode }) => (
  <span className="ring" style={{ width: s, height: s }}>
    <svg width={s} height={s} viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="19" />
      <circle cx="22" cy="22" r="19" pathLength="1" style={{ strokeDashoffset: 1 - v }} className={v > 0 ? 'on' : ''} />
    </svg>
    <span>{children}</span>
  </span>
);
/** Empty, started, done, or still remembered weeks later. */
export const Dot = ({ st, cap, here }: { st: Station; cap?: boolean; here?: boolean }) => (
  <i className={`dot ${st} ${cap ? 'cap' : ''} ${here ? 'here' : ''}`} aria-hidden="true">
    {(st === 'done' || st === 'solid') && <Icon n="check" s={14} />}
  </i>
);
/** One bar per unit, as wide as the unit is long, filled as far as you've come. */
export function Units({ line, lessons, st }: { line: LineDef; lessons: LessonMeta[]; st: Map<string, Station> }) {
  const done = (id: string) => ['done', 'solid'].includes(st.get(`${line.id}/${id}`)!),
    n = lessons.filter((x) => ['done', 'solid'].includes(st.get(x.id)!)).length;
  return (
    <span className={`units l-${line.id}`} role="img" aria-label={`${n} of ${lessons.length} lessons done, in ${line.units.length} units`}>
      {line.units.map((u) => (
        <i key={u.name} style={{ '--n': u.lessons.length, '--f': u.lessons.filter(done).length / u.lessons.length } as CSSProperties} />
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
