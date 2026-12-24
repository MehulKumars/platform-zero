import { useEffect, useMemo, useState } from 'react';
import { cost, evaluate, KNOBS, MISSIONS, type Knob, type Plan } from '../sims/design.ts';
/** The system design simulator: change the plan, and a day of traffic runs through it at once. */
export function DesignLab({ mission, onWin }: { mission: string; onWin: () => void }) {
  const m = MISSIONS.find((x) => x.id === mission)!;
  const [p, setP] = useState<Plan>(m.start),
    [open, setOpen] = useState<Knob | null>(null);
  const r = useMemo(() => evaluate(m, p), [p, m]),
    win = r.checks.every((c) => c.ok);
  useEffect(() => {
    if (win) onWin();
  }, [win]);
  const set = (k: Knob, v: number | boolean) => setP({ ...p, [k]: v } as Plan),
    W = 340,
    H = 90,
    mx = Math.max(1.1, ...r.ticks.map((t) => Math.min(3, Math.max(t.appLoad, t.dbLoad, t.writeLoad))));
  const ln = (f: (t: (typeof r.ticks)[0]) => number) =>
    r.ticks.map((t, i) => `${i ? 'L' : 'M'}${(i / (r.ticks.length - 1)) * W} ${H - (Math.min(mx, f(t)) / mx) * H}`).join('');
  const boxes: [string, string, number, boolean][] = [
    ['CDN', p.cdn ? 'on' : '', 0, p.cdn],
    ['Limiter', p.limiter ? 'on' : '', 0, p.limiter],
    ['Balancer', p.lb ? 'on' : '', 0, p.lb],
    ['App', `× ${p.lb ? p.app : `1 of ${p.app}`}`, Math.max(...r.ticks.map((t) => t.appLoad)), true],
    ['Cache', p.cache ? `${p.cache} GB, ${Math.round(r.hit * 100)}% hits` : '', 0, p.cache > 0],
    ['Queue', p.queue ? `${p.workers} workers` : '', 0, p.queue],
    ['Database', `${p.shards} × (1 + ${p.replicas})`, Math.max(...r.ticks.map((t) => Math.max(t.dbLoad, t.writeLoad))), true],
  ];
  return (
    <div className="design">
      <p>{m.brief}</p>
      <div className="flow" aria-label="Your system">
        {boxes
          .filter((b) => b[3])
          .map(([n, d, l]) => (
            <div key={n} className={l > 1 ? 'over' : l > 0.8 ? 'hot' : ''}>
              <b>{n}</b>
              <small>{d}</small>
            </div>
          ))}
        {p.zones === 2 && <em>in two zones</em>}
      </div>
      <div className="cols">
        <div className="knobs">
          {m.allow.map((k) => {
            const d = KNOBS[k],
              v = p[k];
            return (
              <div key={k} className="knob">
                <div>
                  <button className="name" aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)}>
                    {d.name}
                  </button>
                  <span className="hintline">
                    {typeof v === 'boolean' || k === 'zones' ? '' : d.unit}
                    {d.cost ? ` $${d.cost}` : ''}
                  </span>
                </div>
                {typeof v === 'boolean' ? (
                  <button
                    role="switch"
                    aria-checked={v}
                    className={`switch ${v ? 'on' : ''}`}
                    onClick={() => set(k, !v)}
                    aria-label={d.name}
                  >
                    {v ? 'On' : 'Off'}
                  </button>
                ) : (
                  <div className="count">
                    <button
                      onClick={() => set(k, v - 1)}
                      disabled={v <= (k === 'app' || k === 'shards' || k === 'zones' ? 1 : 0)}
                      aria-label={`Fewer: ${d.name}`}
                    >
                      −
                    </button>
                    <output>{v}</output>
                    <button onClick={() => set(k, v + 1)} disabled={v >= d.max} aria-label={`More: ${d.name}`}>
                      +
                    </button>
                    {d.max > 10 && (
                      <>
                        <button onClick={() => set(k, Math.min(d.max, v + 5))} disabled={v >= d.max} aria-label={`Five more: ${d.name}`}>
                          +5
                        </button>
                      </>
                    )}
                  </div>
                )}
                {open === k && <p>{d.what}</p>}
              </div>
            );
          })}
        </div>
        <div>
          <ul className="goals" aria-live="polite">
            {r.checks.map((c) => (
              <li key={c.label} className={c.ok ? 'ok' : 'no'}>
                {c.label}
                <b>{c.got}</b>
              </li>
            ))}
          </ul>
          <svg viewBox={`0 0 ${W} ${H}`} className="graph lines load" role="img" aria-label="Load over the day">
            <line x1={0} x2={W} y1={H - (1 / mx) * H} y2={H - (1 / mx) * H} className="truth" />
            <path d={ln((t) => t.appLoad)} className="a" />
            <path d={ln((t) => Math.max(t.dbLoad, t.writeLoad))} className="b" />
          </svg>
          <p className="legend">
            <i className="a" /> app load <i className="b" /> database load, dashed: full
          </p>
          <p className="hintline">Busiest: {r.worst}.</p>
        </div>
      </div>
      <div className="row">
        <b>${cost(p)} a month</b>
        <button className="quiet" onClick={() => setP(m.start)}>
          Start over
        </button>
      </div>
      <p className="hintline">A teaching model with simplified numbers. It gets the direction right, and real systems need measuring.</p>
    </div>
  );
}
