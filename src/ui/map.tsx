import { useEffect, useMemo, useRef, useState } from 'react';
import type { ContentIndex, LessonMeta } from '../engine/types.ts';
import { station, stops, type Station } from '../engine/progress.ts';
import { go, useStore } from './store.tsx';

type P = [number, number];
/** Each line's course on the map, as corner points. Stations are spread evenly along it. */
const COURSE: Record<string, { pts: P[]; from?: string }> = {
  js: { pts: [[70, 90], [430, 90], [490, 150], [610, 150]] },
  sql: { pts: [[70, 200], [470, 200]] },
  sys: { pts: [[540, 200], [700, 200], [760, 140], [1010, 140]], from: 'sql/schema' },
  py: { pts: [[70, 340], [750, 340]] },
  ai: { pts: [[830, 340], [1000, 340], [1050, 390], [1230, 390], [1230, 480]], from: 'py/tiny-database' },
  fde: { pts: [[800, 255], [1130, 255], [1200, 185]], from: 'py/errors' },
  dsa: { pts: [[520, 450], [900, 450], [990, 540], [1230, 540]], from: 'py/dicts' },
  quant: { pts: [[520, 580], [820, 580], [880, 640], [1130, 640]], from: 'py/functions' },
  go: { pts: [[70, 460], [330, 460]] },
  cpp: { pts: [[70, 560], [330, 560]] },
  work: { pts: [[70, 660], [330, 660], [380, 710], [700, 710]] },
};
const len = (pts: P[]) => pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
function along(pts: P[], t: number): P { const L = len(pts); let d = t * L.reduce((a, b) => a + b, 0); for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const f = L[i] ? Math.min(1, d / L[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } d -= L[i]; } return pts[0]; }
/** A line drawn with rounded corners, the way transit maps are. */
const track = (pts: P[]) => pts.map((p, i) => { if (!i) return `M${p[0]} ${p[1]}`; const n = pts[i + 1]; if (!n) return `L${p[0]} ${p[1]}`; const q = pts[i - 1], a = Math.hypot(p[0] - q[0], p[1] - q[1]), b = Math.hypot(n[0] - p[0], n[1] - p[1]), r = Math.min(18, a / 2, b / 2); return `L${p[0] - ((p[0] - q[0]) / a) * r} ${p[1] - ((p[1] - q[1]) / a) * r} Q${p[0]} ${p[1]} ${p[0] + ((n[0] - p[0]) / b) * r} ${p[1] + ((n[1] - p[1]) / b) * r}`; }).join('');

export function useStations(idx: ContentIndex): Map<string, Station> {
  const s = useStore((x) => x); return useMemo(() => { const c = new Map<string, string[]>(); for (const k of idx.cards) c.set(k.lesson, [...(c.get(k.lesson) ?? []), k.id]); return new Map(idx.lessons.map((l) => [l.id, station(s, l.id, c.get(l.id) ?? [])])); }, [s, idx]);
}
export const STATE_NAME: Record<Station, string> = { new: 'not visited', open: 'started', done: 'done', solid: 'remembered' };

export function NetworkMap({ idx, next, route }: { idx: ContentIndex; next?: LessonMeta; route?: string }) {
  const st = useStations(idx), [sel, setSel] = useState<LessonMeta | null>(null), [focus, setFocus] = useState<string | null>(null);
  const R = idx.routes.find((r) => r.id === route), on = useMemo(() => (R ? new Set(stops(R, idx).map((l) => l.id)) : null), [R, idx]);
  const pos = useMemo(() => { const m = new Map<string, P>(); for (const l of idx.lines) { const ls = idx.lessons.filter((x) => x.line === l.id); ls.forEach((x, i) => m.set(x.id, along(COURSE[l.id].pts, ls.length > 1 ? i / (ls.length - 1) : 0))); } return m; }, [idx]);
  const box = useRef<HTMLDivElement>(null); useEffect(() => { const b = box.current, p = next && pos.get(next.id); if (b && p) b.scrollLeft = ((p[0] - 30) / 1250) * b.scrollWidth - b.clientWidth / 2; }, [next?.id]);
  const shown = sel ?? next ?? idx.lessons[0], line = idx.lines.find((l) => l.id === shown.line)!;
  return <div className="network"><div ref={box} className="mapscroll" tabIndex={0} aria-label="Map of all lines, scrollable"><svg viewBox="30 40 1250 710" className="map">
    {idx.lines.map((l) => { const c = COURSE[l.id], a = c.from && pos.get(c.from), dim = focus && focus !== l.id; return <g key={l.id} className={`l-${l.id} ${dim ? 'dim' : ''}`}>
      {a && <path d={`M${a[0]} ${a[1]} C ${a[0] + (c.pts[0][0] - a[0]) * 0.35} ${a[1] + (c.pts[0][1] - a[1]) * 0.75}, ${a[0] + (c.pts[0][0] - a[0]) * 0.55} ${c.pts[0][1]}, ${c.pts[0][0]} ${c.pts[0][1]}`} className="branch" />}
      <path d={track(c.pts)} className="track" />
      <a href={`#/line/${l.id}`} onMouseEnter={() => setFocus(l.id)} onMouseLeave={() => setFocus(null)} onFocus={() => setFocus(l.id)} onBlur={() => setFocus(null)}><text x={c.pts[0][0] - 8} y={c.pts[0][1] - 20} className="lname">{l.name}</text></a>
      {idx.lessons.filter((x) => x.line === l.id).map((x) => { const [px, py] = pos.get(x.id)!, s = st.get(x.id)!, here = next?.id === x.id, off = on && !on.has(x.id); return <g key={x.id} role="button" tabIndex={-1} aria-label={`${x.title}, ${STATE_NAME[s]}`} className={`stn ${s} ${here ? 'here' : ''} ${off ? 'off' : ''} ${sel?.id === x.id ? 'sel' : ''}`} onClick={() => setSel(x)} onDoubleClick={() => go(`/learn/${x.id}`)} onMouseEnter={() => setSel(x)}>
        <circle cx={px} cy={py} r={14} className="hit" />{x.capstone ? <rect x={px - 9} y={py - 9} width={18} height={18} rx={4} /> : <circle cx={px} cy={py} r={here ? 10 : 7.5} />}{s === 'solid' && <circle cx={px} cy={py} r={3} className="dot" />}</g>; })}</g>; })}
    {next && (() => { const [x, y] = pos.get(next.id)!; return <g className="you" transform={`translate(${x} ${y})`} aria-hidden="true"><path d="M0 -13 L-9 -27 H9 Z" /><text y={-33}>You're here</text></g>; })()}
  </svg></div>
    <a className={`mapcard l-${line.id}`} href={`#/learn/${shown.id}`}><i className="bullet">{line.short}</i><span><b>{shown.title}</b><small>{shown.goal}</small></span><em>{st.get(shown.id) === 'new' ? `${shown.min} min` : STATE_NAME[st.get(shown.id)!]}</em></a>
    <p className="legend"><i className="k new" /> not visited <i className="k open" /> started <i className="k done" /> done <i className="k solid" /> remembered <i className="k cap" /> project</p></div>;
}

/** A stamp for each finished station, drawn from its name, so no two are alike. */
export function Stamp({ l, short, at }: { l: LessonMeta; short: string; at?: string }) {
  let h = 2166136261; for (const c of l.id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; const n = (k: number) => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; return h % k; }; const kind = n(4), spokes = 5 + n(8), tilt = n(17) - 8, sq = l.capstone;
  return <svg viewBox="0 0 120 120" className={`stamp l-${l.line} ${at ? '' : 'none'}`} role="img" aria-label={at ? `Stamp: ${l.title}, ${at}` : `No stamp yet: ${l.title}`}><g transform={`rotate(${at ? tilt : 0} 60 60)`}>{sq ? <rect x={8} y={8} width={104} height={104} rx={10} /> : <circle cx={60} cy={60} r={53} />}{at && <>{sq ? <rect x={15} y={15} width={90} height={90} rx={6} className="thin" /> : <circle cx={60} cy={60} r={47} className="thin" />}
    <g className="art">{kind === 0 ? Array.from({ length: spokes }, (_, i) => <line key={i} x1={60} y1={44} x2={60 + 20 * Math.cos((i / spokes) * 6.283)} y2={44 + 20 * Math.sin((i / spokes) * 6.283)} />) : kind === 1 ? Array.from({ length: 4 }, (_, i) => <circle key={i} cx={60} cy={44} r={5 + i * (4 + n(2))} />) : kind === 2 ? Array.from({ length: 5 }, (_, i) => <rect key={i} x={38 + i * 9} y={62 - (10 + n(24))} width={6} height={30} style={{ clipPath: 'inset(0 0 0 0)' }} />) : <polygon points={Array.from({ length: spokes }, (_, i) => { const r = i % 2 ? 10 + n(5) : 22, a = (i / spokes) * 6.283 - 1.57; return `${60 + r * Math.cos(a)},${44 + r * Math.sin(a)}`; }).join(' ')} />}</g><rect x={14} y={67} width={92} height={18} className="band" /><text x={60} y={80} className="code">{short} {String(l.n).padStart(2, '0')}</text><text x={60} y={97} className="date">{at.slice(2).replaceAll('-', '.')}</text></>}{!at && <text x={60} y={65} className="date">{short} {String(l.n).padStart(2, '0')}</text>}</g></svg>;
}
