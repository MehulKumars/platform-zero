/** Every course and what it leans on. Choose a goal and the same cards travel into the order you'd take them. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { leans, type Leg } from '../engine/route.ts';
import type { ContentIndex } from '../engine/types.ts';
import { Tile } from './glyphs.tsx';

/** What a card on a route says. A whole course is described. A part of one names the lessons you'd take. */
const says = (idx: ContentIndex, g: Leg) => {
  const line = idx.lines.find((l) => l.id === g.line)!,
    all = idx.lessons.filter((l) => l.line === g.line).length,
    t = g.ls.map((l) => l.title);
  return g.ls.length === all ? line.about : t.length > 6 ? `${t.slice(0, 5).join(', ')} and ${t.length - 5} more.` : `${t.join(', ')}.`;
};
/** `path` lines the courses up in order. `peek` only lights them where they are, while you point at a goal. */
export function Network({ idx, path: chosen, peek }: { idx: ContentIndex; path?: Leg[]; peek?: { name: string; way: Leg[] } }) {
  const path = peek ? undefined : chosen;
  const box = useRef<HTMLDivElement>(null),
    [w, setW] = useState(0),
    /* Text grows a little on wide screens, so the cards have to grow with it. */
    [em, setEm] = useState(1),
    [kept, setKept] = useState({ key: '', detail: 2, need: 0 }),
    [on, setOn] = useState<string>(),
    off = useRef(0),
    { direct, beside, up } = useMemo(() => leans(idx), [idx]);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => {
      setEm(parseFloat(getComputedStyle(document.documentElement).fontSize) / 16);
      setW(Math.round(e.contentRect.width));
    });
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  useEffect(() => setOn(undefined), [path, peek]);

  /* Wide: one column per area. Narrow: a plain grid, area by area. */
  const wide = w >= 800,
    cols = wide ? 5 : w >= 520 ? 3 : 2,
    side = wide ? 30 : 20,
    gx = wide ? 26 : 12,
    gy = wide ? 10 : 12,
    top = wide ? 34 * em : 8,
    h = 66 * em,
    cw = (w - side * 2 - gx * (cols - 1)) / cols;
  const spot = useMemo(() => {
    const m = new Map<string, [number, number]>();
    idx.areas.forEach((a, c) =>
      idx.lines.filter((l) => l.area === a.id).forEach((l, r) => m.set(l.id, wide ? [c, r] : [m.size % cols, Math.floor(m.size / cols)])),
    );
    return m;
  }, [idx, wide, cols]);
  const full = Math.max(1, ...[...spot.values()].map(([, r]) => r + 1)),
    rows = path ? Math.ceil(path.length / cols) : full,
    height = top + (wide ? full * (h + gy) : rows * (h + gy)) + 10,
    /* A route has fewer rows than the whole network, so its cards grow and say what's in them. */
    pgy = wide ? 28 : gy,
    key = `${path?.map((g) => g.line).join()} ${w} ${em}`,
    fit = kept.key === key ? kept : { key, detail: 2, need: 0 },
    most = wide && path ? (height - 40 - (rows - 1) * pgy) / rows : h,
    ph = path && wide ? Math.max(h, Math.min(most, fit.need)) : h;
  /* Cards are as tall as the longest text among them. When that doesn't fit, all of them say less. */
  useLayoutEffect(() => {
    if (!path || !w) return;
    const need =
      Math.ceil(Math.max(...[...box.current!.querySelectorAll<HTMLElement>('.node:not(.away) .fit')].map((x) => x.offsetHeight))) + 28 * em;
    if (need > most + 1 && fit.detail > 0) setKept({ key, detail: fit.detail - 1, need: 0 });
    else if (need !== fit.need) setKept({ ...fit, need });
  }, [key, fit.detail, fit.need]);
  const at = (id: string): { x: number; y: number; step: number } => {
    const step = path ? path.findIndex((p) => p.line === id) : -1;
    if (step >= 0) {
      const row = Math.floor(step / cols),
        c = step % cols,
        col = row % 2 ? cols - 1 - c : c,
        used = rows * ph + (rows - 1) * pgy;
      return { x: side + col * (cw + gx), y: (wide ? (height - used) / 2 : top) + row * (ph + pgy), step };
    }
    const [c, r] = spot.get(id)!;
    return { x: side + c * (cw + gx), y: top + r * (h + gy), step };
  };

  const lit = useMemo(() => {
    if (path) return undefined;
    if (peek) return peek.way.length ? new Set(peek.way.map((g) => g.line)) : undefined;
    if (!on) return undefined;
    const s = up(on);
    s.add(on);
    for (const [id, from] of direct) if (from.includes(on)) s.add(id);
    for (const x of beside.get(on)!) s.add(x);
    return s;
  }, [on, path, peek]);
  /* The way through: straight between neighbours, a round turn at the end of a row. */
  const links = useMemo(() => {
    if (!w) return [];
    if (path)
      return path.slice(1).map((p, i) => {
        const a = at(path[i].line),
          b = at(p.line),
          ya = a.y + ph / 2,
          yb = b.y + ph / 2;
        if (a.y === b.y) return { k: p.line, kind: '', d: a.x < b.x ? `M${a.x + cw} ${ya}H${b.x}` : `M${a.x} ${ya}H${b.x + cw}`, i };
        const right = Math.floor(i / cols) % 2 === 0,
          x = right ? a.x + cw : a.x,
          o = right ? side - 2 : 2 - side;
        return { k: p.line, kind: '', d: `M${x} ${ya}C${x + o} ${ya} ${x + o} ${yb} ${x} ${yb}`, i };
      });
    if (!wide || !on || peek) return [];
    /* Full lines: everything on the way to this course, and what it opens up. Dotted: what goes well with it. */
    const before = up(on).add(on),
      full = [...direct].flatMap(([id, from]) => from.filter((f) => f === on || (before.has(f) && before.has(id))).map((f) => [f, id, ''])),
      dotted = beside.get(on)!.map((x) => [on, x, 'with']);
    return [...full, ...dotted].map(([f, id, kind], i) => {
      const a = at(f),
        b = at(id),
        y1 = a.y + h / 2,
        y2 = b.y + h / 2,
        k = `${f}-${id}`;
      if (a.x === b.x) {
        const x = a.x + cw;
        return { k, kind, d: `M${x} ${y1}C${x + 20} ${y1} ${x + 20} ${y2} ${x} ${y2}`, i };
      }
      const right = a.x < b.x,
        x1 = right ? a.x + cw : a.x,
        x2 = right ? b.x : b.x + cw,
        m = Math.max(14, Math.abs(x2 - x1) / 2) * (right ? 1 : -1);
      return { k, kind, d: `M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`, i };
    });
  }, [w, em, ph, path, peek, cols, idx, on]);

  const enter = (id: string) => {
      clearTimeout(off.current);
      setOn(id);
    },
    leave = () => {
      clearTimeout(off.current);
      off.current = window.setTimeout(() => setOn(undefined), 140);
    };
  const l = idx.lines.find((x) => x.id === on),
    names = (ids: string[]) => ids.map((x) => idx.lines.find((y) => y.id === x)!.name).join(', '),
    any = idx.links.some((x) => x.any && x.to === on),
    first = on ? direct.get(on)! : [],
    next = on ? idx.lines.filter((x) => direct.get(x.id)!.includes(on)).map((x) => x.id) : [],
    well = on ? beside.get(on)! : [];

  return (
    <div className="network">
      <div ref={box} className={`nodes ${lit ? 'focus' : ''} ${path ? 'path' : ''} ${path && wide ? 'tall' : ''}`} style={{ height }}>
        {w > 0 && (
          <>
            <svg width={w} height={height} aria-hidden="true" key={path ? path.map((p) => p.line).join() : `on-${peek?.name ?? on}`}>
              {links.map((x) => (
                <path key={x.k} className={x.kind} d={x.d} pathLength={x.kind ? undefined : 1} style={{ '--i': x.i } as CSSProperties} />
              ))}
            </svg>
            {wide &&
              idx.areas.map((a, c) => (
                <span key={a.id} className="col" style={{ left: side + c * (cw + gx), width: cw }}>
                  {a.name}
                </span>
              ))}
            {idx.lines.map((c) => {
              const p = at(c.id),
                leg = path?.[p.step],
                nth = peek ? peek.way.findIndex((g) => g.line === c.id) : p.step,
                n = (leg ?? peek?.way[nth])?.ls.length ?? idx.lessons.filter((x) => x.line === c.id).length,
                away = !!path && p.step < 0;
              return (
                <a
                  key={c.id}
                  href={`#/line/${c.id}`}
                  className={`node l-${c.id} ${away ? 'away' : ''} ${lit ? (lit.has(c.id) ? 'lit' : 'dim') : ''}`}
                  style={
                    {
                      width: cw,
                      height: p.step >= 0 ? ph : h,
                      transform: `translate3d(${p.x}px, ${p.y}px, 0)`,
                      '--i': Math.max(0, p.step),
                    } as CSSProperties
                  }
                  tabIndex={away ? -1 : 0}
                  aria-hidden={away || undefined}
                  onPointerEnter={() => enter(c.id)}
                  onPointerLeave={leave}
                  onFocus={() => enter(c.id)}
                  onBlur={leave}
                >
                  <span className="inner">
                    <span className="fit">
                      <Tile id={c.id} s={Math.round(36 * em)} />
                      <span className="nodetext">
                        <b>{c.name}</b>
                        <small>
                          {n} {n === 1 ? 'lesson' : 'lessons'}
                        </small>
                      </span>
                      {leg && wide && fit.detail > 0 && (
                        <span className="nodemore">
                          <span>{says(idx, leg)}</span>
                          {fit.detail > 1 && leg.ls.some((l) => l.capstone) && (
                            <span>
                              <i>You'll build</i> {c.terminus.charAt(0).toLowerCase() + c.terminus.slice(1)}
                            </span>
                          )}
                        </span>
                      )}
                    </span>
                    {nth >= 0 && <em>{nth + 1}</em>}
                  </span>
                </a>
              );
            })}
          </>
        )}
      </div>
      {/* Always the same height, so pointing at a course never moves the page. */}
      <div className="inspect" aria-live="off">
        {l ? (
          <p key={l.id}>
            <b className={`l-${l.id}`}>{l.name}</b>
            <span>{l.about}</span>
            <small>
              {first.length ? `Learn first: ${names(first)}${any ? ', or any other language' : ''}. ` : 'You can start here. '}
              {next.length > 0 && `Then: ${names(next)}. `}
              {well.length > 0 && `Goes well with: ${names(well)}.`}
            </small>
          </p>
        ) : (
          <p key="none">
            <span>
              {path
                ? 'Take the courses in this order. What you learn in one is used in the next. Press Start when it looks right to you.'
                : peek
                  ? peek.name
                    ? `Click to choose ${peek.name}. It takes you through ${names(peek.way.map((g) => g.line))}.`
                    : 'Click to look around without a goal. Every course stays open.'
                  : 'Point at a course. A full line means one comes before the other. A dotted line means they go well together.'}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
