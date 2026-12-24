/** Every course and what it leans on. Choose a goal and the same cards travel into the order you'd take them. */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { ContentIndex } from '../engine/types.ts';
import { Tile } from './glyphs.tsx';
import { LEVELS } from './shared.tsx';

/** Which courses lean on which, read from the lessons themselves, without the links that follow from others. */
export function leans(idx: ContentIndex) {
  const all = new Map<string, Map<string, number>>(idx.lines.map((l) => [l.id, new Map()]));
  for (const l of idx.lessons)
    for (const n of l.needs) {
      const a = n.split('/')[0],
        m = all.get(l.line)!;
      if (a !== l.line) m.set(a, (m.get(a) ?? 0) + 1);
    }
  /* When two courses mention each other, the one mentioned more often comes first. */
  const real = new Map([...all].map(([id, m]) => [id, [...m].filter(([a, n]) => n > (all.get(a)?.get(id) ?? 0)).map(([a]) => a)]));
  const up = (id: string, seen = new Set<string>()): Set<string> => {
    for (const a of real.get(id) ?? [])
      if (!seen.has(a)) {
        seen.add(a);
        up(a, seen);
      }
    return seen;
  };
  const direct = new Map([...real].map(([id, s]) => [id, s.filter((a) => !s.some((b) => b !== a && up(b).has(a)))]));
  return { direct, up };
}

export function Network({ idx, path }: { idx: ContentIndex; path?: { id: string; n: number }[] }) {
  const box = useRef<HTMLDivElement>(null),
    [w, setW] = useState(0),
    [on, setOn] = useState<string>(),
    off = useRef(0),
    { direct, up } = useMemo(() => leans(idx), [idx]);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  useEffect(() => setOn(undefined), [path]);

  /* Wide: one column per area. Narrow: a plain grid, area by area. */
  const wide = w >= 800,
    cols = wide ? 5 : w >= 520 ? 3 : 2,
    side = wide ? 30 : 20,
    gx = wide ? 26 : 12,
    gy = wide ? 10 : 12,
    top = wide ? 34 : 8,
    h = 58,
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
    /* A route has fewer rows than the whole network, so its cards grow and say what you'll build. */
    pgy = wide ? 32 : gy,
    ph = wide && path ? Math.min(196, (height - 36 - (rows - 1) * pgy) / rows) : h;
  const at = (id: string): { x: number; y: number; step: number } => {
    const step = path ? path.findIndex((p) => p.id === id) : -1;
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
    if (!on || path) return undefined;
    const s = up(on);
    s.add(on);
    for (const [id, from] of direct) if (from.includes(on)) s.add(id);
    return s;
  }, [on, path]);
  /* The way through: straight between neighbours, a round turn at the end of a row. */
  const links = useMemo(() => {
    if (!w) return [];
    if (path)
      return path.slice(1).map((p, i) => {
        const a = at(path[i].id),
          b = at(p.id),
          ya = a.y + ph / 2,
          yb = b.y + ph / 2;
        if (a.y === b.y) return { k: p.id, d: a.x < b.x ? `M${a.x + cw} ${ya}H${b.x}` : `M${a.x} ${ya}H${b.x + cw}`, i };
        const right = Math.floor(i / cols) % 2 === 0,
          x = right ? a.x + cw : a.x,
          o = right ? side - 2 : 2 - side;
        return { k: p.id, d: `M${x} ${ya}C${x + o} ${ya} ${x + o} ${yb} ${x} ${yb}`, i };
      });
    if (!wide || !lit) return [];
    return [...direct].flatMap(([id, from]) =>
      from
        .filter((f) => lit.has(f) && lit.has(id))
        .map((f, i) => {
          const a = at(f),
            b = at(id),
            y1 = a.y + h / 2,
            y2 = b.y + h / 2;
          if (a.x === b.x) {
            const x = a.x + cw;
            return { k: `${f}-${id}`, d: `M${x} ${y1}C${x + 20} ${y1} ${x + 20} ${y2} ${x} ${y2}`, i };
          }
          const right = a.x < b.x,
            x1 = right ? a.x + cw : a.x,
            x2 = right ? b.x : b.x + cw,
            m = Math.max(14, Math.abs(x2 - x1) / 2) * (right ? 1 : -1);
          return { k: `${f}-${id}`, d: `M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`, i };
        }),
    );
  }, [w, path, cols, idx, on]);

  const enter = (id: string) => {
      clearTimeout(off.current);
      setOn(id);
    },
    leave = () => {
      clearTimeout(off.current);
      off.current = window.setTimeout(() => setOn(undefined), 140);
    };
  const l = idx.lines.find((x) => x.id === on),
    needs = on ? (direct.get(on) ?? []).map((x) => idx.lines.find((y) => y.id === x)!.name) : [];

  return (
    <div className="network">
      <div ref={box} className={`nodes ${lit ? 'focus' : ''} ${path ? 'path' : ''}`} style={{ height }}>
        {w > 0 && (
          <>
            <svg width={w} height={height} aria-hidden="true" key={path ? path.map((p) => p.id).join() : `on-${on}`}>
              {links.map((x) => (
                <path key={x.k} d={x.d} pathLength="1" style={{ '--i': x.i } as CSSProperties} />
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
                    <Tile id={c.id} s={36} />
                    <span className="nodetext">
                      <b>{c.name}</b>
                      <small>{p.step >= 0 ? path![p.step].n : idx.lessons.filter((x) => x.line === c.id).length} lessons</small>
                    </span>
                    {p.step >= 0 && ph > 90 && (
                      <span className="nodemore">
                        {ph > 150 && <span>{c.units.map((u) => u.name).join(', ')}.</span>}
                        <span>
                          <i>Ends with</i> {c.terminus.charAt(0).toLowerCase() + c.terminus.slice(1)}
                        </span>
                      </span>
                    )}
                    {p.step >= 0 && <em>{p.step + 1}</em>}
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
              {LEVELS[l.level]}. {needs.length ? `Leans on ${needs.join(' and ')}. ` : 'Nothing needed first. '}
              You'll build: {l.terminus.charAt(0).toLowerCase() + l.terminus.slice(1)}.
            </small>
          </p>
        ) : (
          <p key="none">
            <span>
              {path
                ? 'Take the courses in this order. What you learn in one is used in the next.'
                : 'Point at a course to see what it leans on and what it opens up.'}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
