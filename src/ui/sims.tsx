import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

export interface SimProps {
  props: Record<string, unknown>;
  done: () => void;
}
const Slider = ({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  show,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (n: number) => void;
  show?: string;
}) => (
  <label className="slider">
    <span>
      {label} <b>{show ?? value}</b>
    </span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
  </label>
);
const Row = ({ children }: { children: ReactNode }) => <div className="row">{children}</div>;
const rnd = (n: number) => Math.floor(Math.random() * n);
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const path = (xs: number[], w: number, h: number, max: number, min = 0) =>
  xs
    .map(
      (y, i) =>
        `${i ? 'L' : 'M'}${((i / Math.max(1, xs.length - 1)) * w).toFixed(1)} ${(h - ((Math.min(max, Math.max(min, y)) - min) / (max - min || 1)) * h).toFixed(1)}`,
    )
    .join('');
const once = (f: () => void) => {
  let d = false;
  return () => {
    if (!d) {
      d = true;
      f();
    }
  };
};
const useDone = (f: () => void) => useMemo(() => once(f), []);

function Growth({ done }: SimProps) {
  const [k, setK] = useState(10);
  const fin = useDone(done);
  const n = Math.round(10 ** (k / 10)),
    rows: [string, number, string][] = [
      ['log n', Math.log2(Math.max(2, n)), 'a'],
      ['n', n, 'b'],
      ['n log n', n * Math.log2(Math.max(2, n)), 'c'],
      ['n²', n * n, 'd'],
    ];
  const t = (s: number) => {
    const x = s / 1e8;
    return x < 1e-3
      ? 'under a millisecond'
      : x < 1
        ? `${Math.round(x * 1000)} ms`
        : x < 90
          ? `${x.toFixed(1)} s`
          : x < 5400
            ? `${Math.round(x / 60)} minutes`
            : x < 2e5
              ? `${Math.round(x / 3600)} hours`
              : `${Math.round(x / 86400).toLocaleString('en')} days`;
  };
  return (
    <div>
      <Slider
        label="Items, n ="
        value={k}
        min={3}
        max={70}
        onChange={(v) => {
          setK(v);
          if (v > 45) fin();
        }}
        show={n.toLocaleString('en')}
      />
      <div className="bars">
        {rows.map(([l, v, c]) => (
          <div key={l} className="bar">
            <span>{l}</span>
            <i className={`v-${c}`} style={{ width: `${Math.max(1, (Math.log10(v + 1) / 14) * 100)}%` }} />
            <em>
              {Math.round(v).toLocaleString('en')} steps, {t(v)}
            </em>
          </div>
        ))}
      </div>
      <p className="hintline">
        Bars use a log scale: each equal step to the right is ten times more work. Times assume 100 million steps a second.
      </p>
    </div>
  );
}

function Pointers({ props, done }: SimProps) {
  const mode = String(props.mode ?? 'two');
  const fin = useDone(done);
  const [seed, setSeed] = useState(0);
  if (mode === 'window') return <WindowGame key={seed} done={fin} again={() => setSeed(seed + 1)} />;
  if (mode === 'binary') return <BinaryGame key={seed} done={fin} again={() => setSeed(seed + 1)} />;
  return <PairGame key={seed} sorted={mode === 'two'} done={fin} again={() => setSeed(seed + 1)} />;
}
function PairGame({ sorted, done, again }: { sorted: boolean; done: () => void; again: () => void }) {
  const g = useMemo(() => {
    const s = new Set<number>();
    while (s.size < 10) s.add(1 + rnd(40));
    const xs = sorted ? [...s].sort((a, b) => a - b) : [...s];
    const i = 1 + rnd(4),
      j = 5 + rnd(4);
    return { xs, t: xs[i] + xs[j] };
  }, []);
  const [l, setL] = useState(0),
    [r, setR] = useState(sorted ? 9 : 1),
    [n, setN] = useState(1);
  const sum = g.xs[l] + g.xs[r],
    won = l !== r && sum === g.t;
  useEffect(() => {
    if (won) done();
  }, [won]);
  const move = (f: () => void) => {
    f();
    setN(n + 1);
  };
  const next = () =>
    move(() => {
      if (r < 9) setR(r + 1);
      else if (l < 8) {
        setL(l + 1);
        setR(l + 2);
      }
    });
  return (
    <div>
      <p>
        Target: <b className="big">{g.t}</b>
      </p>
      <div className="cells">
        {g.xs.map((x, i) => (
          <div key={i} className={`cell ${i === l || i === r ? 'on' : ''} ${sorted && (i < l || i > r) ? 'gone' : ''}`}>
            {x}
            <small>{i === l ? (sorted ? 'left' : 'a') : i === r ? (sorted ? 'right' : 'b') : ''}</small>
          </div>
        ))}
      </div>
      <p aria-live="polite">
        {g.xs[l]} + {g.xs[r]} = <b>{sum}</b>,{' '}
        {won ? `that's it, after looking at ${n} ${n === 1 ? 'pair' : 'pairs'}.` : sum < g.t ? 'too small.' : 'too large.'}
      </p>
      <Row>
        {won ? (
          <button onClick={again}>New numbers</button>
        ) : sorted ? (
          <>
            <button onClick={() => move(() => setL(l + 1))} disabled={l + 1 >= r}>
              Move left pointer
            </button>
            <button onClick={() => move(() => setR(r - 1))} disabled={l + 1 >= r}>
              Move right pointer
            </button>
            <button className="quiet" onClick={again}>
              Start over
            </button>
          </>
        ) : (
          <button onClick={next}>Check the next pair</button>
        )}
      </Row>
    </div>
  );
}
function WindowGame({ done, again }: { done: () => void; again: () => void }) {
  const g = useMemo(() => {
    const s = Array.from({ length: 11 }, () => 'abcde'[rnd(5)]);
    let best = 0;
    for (let i = 0; i < 11; i++) {
      const k = new Set<string>();
      let j = i;
      while (j < 11 && !k.has(s[j])) k.add(s[j++]);
      best = Math.max(best, j - i);
    }
    return { s, best };
  }, []);
  const [l, setL] = useState(0),
    [r, setR] = useState(0),
    [top, setTop] = useState(1),
    [n, setN] = useState(0);
  const win = g.s.slice(l, r + 1),
    dup = new Set(win).size < win.length;
  useEffect(() => {
    if (!dup) setTop((t) => Math.max(t, win.length));
  }, [l, r]);
  const end = r === 10 && !dup;
  useEffect(() => {
    if (end) done();
  }, [end]);
  return (
    <div>
      <div className="cells">
        {g.s.map((x, i) => (
          <div
            key={i}
            className={`cell ${i >= l && i <= r ? (dup && win.indexOf(x) !== win.lastIndexOf(x) ? 'bad' : 'on') : i < l ? 'gone' : ''}`}
          >
            {x}
          </div>
        ))}
      </div>
      <p aria-live="polite">
        Window: {win.length} letters{dup ? ', but one appears twice. Shrink it.' : '.'} Longest so far: <b>{top}</b>. Moves: {n}.
      </p>
      <Row>
        {end ? (
          <>
            <b>{top === g.best ? `${top} is the longest possible.` : `The longest possible is ${g.best}.`}</b>
            <button onClick={again}>New letters</button>
          </>
        ) : (
          <>
            <button
              onClick={() => {
                setR(r + 1);
                setN(n + 1);
              }}
              disabled={dup || r >= 10}
            >
              Grow to the right
            </button>
            <button
              onClick={() => {
                setL(l + 1);
                setN(n + 1);
              }}
              disabled={l >= r}
            >
              Shrink from the left
            </button>
          </>
        )}
      </Row>
    </div>
  );
}
function BinaryGame({ done, again }: { done: () => void; again: () => void }) {
  const g = useMemo(() => {
    let v = 0;
    const xs = Array.from({ length: 31 }, () => (v += 1 + rnd(5)));
    return { xs, t: xs[rnd(31)] };
  }, []);
  const [open, setOpen] = useState<number[]>([]);
  const won = open.some((i) => g.xs[i] === g.t);
  useEffect(() => {
    if (won) done();
  }, [won]);
  const lo = Math.max(-1, ...open.filter((i) => g.xs[i] < g.t)),
    hi = Math.min(31, ...open.filter((i) => g.xs[i] > g.t));
  return (
    <div>
      <p>
        Find <b className="big">{g.t}</b> among 31 sorted numbers.
      </p>
      <div className="cells tiny">
        {g.xs.map((x, i) => (
          <button
            key={i}
            className={`cell ${open.includes(i) ? (x === g.t ? 'ok' : 'on') : i <= lo || i >= hi ? 'gone' : ''}`}
            disabled={won || open.includes(i)}
            onClick={() => setOpen([...open, i])}
            aria-label={open.includes(i) ? `${x}` : `Open box ${i + 1}`}
          >
            {open.includes(i) || won ? x : '?'}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {won
          ? `Found in ${open.length} ${open.length === 1 ? 'look' : 'looks'}. Halving never needs more than 5.`
          : open.length
            ? `${open.length} looks. ${hi - lo - 1} boxes still possible.`
            : 'Which box do you open first?'}
      </p>
      {won && <button onClick={again}>Try another</button>}
    </div>
  );
}

function HashMapSim({ done }: SimProps) {
  const [ks, setKs] = useState<string[]>([]),
    [size, setSize] = useState(4),
    [t, setT] = useState(''),
    [msg, setMsg] = useState('Four empty buckets.');
  const fin = useDone(done);
  const h = (s: string) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);
  const pool = ['tea', 'milk', 'rice', 'salt', 'egg', 'fig', 'oil', 'jam', 'soy', 'bun'];
  const add = (raw: string) => {
    const k = raw.trim().slice(0, 12);
    if (!k) return;
    if (ks.includes(k)) {
      setMsg(`“${k}” is already in bucket ${h(k) % size}. Found in one step.`);
      setT('');
      return;
    }
    const n = [...ks, k];
    if (n.length > size) {
      setSize(size * 2);
      setMsg(`Too crowded, so the table grew to ${size * 2} buckets and every key was placed again.`);
      fin();
    } else setMsg(`hash(“${k}”) = ${h(k)}, and ${h(k)} % ${size} = bucket ${h(k) % size}.`);
    setKs(n);
    setT('');
  };
  return (
    <div>
      <div className="buckets">
        {Array.from({ length: size }, (_, b) => (
          <div key={b} className="bucket">
            <small>{b}</small>
            {ks
              .filter((k) => h(k) % size === b)
              .map((k) => (
                <span key={k}>{k}</span>
              ))}
          </div>
        ))}
      </div>
      <p aria-live="polite">{msg}</p>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          add(t || pool.find((p) => !ks.includes(p)) || 'x' + ks.length);
        }}
      >
        <input value={t} onChange={(e) => setT(e.target.value)} placeholder="Type a key" aria-label="Key" maxLength={12} />
        <button>Add{t ? '' : ' a random key'}</button>
      </form>
    </div>
  );
}

function Visit({ props, done }: SimProps) {
  const tree = props.kind === 'tree';
  const N: Record<string, [number, number]> = tree
    ? {
        '8': [180, 24],
        '3': [90, 84],
        '10': [270, 84],
        '1': [45, 144],
        '6': [135, 144],
        '14': [315, 144],
        '4': [110, 200],
        '7': [165, 200],
      }
    : { A: [40, 110], B: [120, 40], C: [120, 180], D: [210, 40], E: [210, 130], F: [210, 200], G: [310, 90] };
  const E = tree
    ? [
        ['8', '3'],
        ['8', '10'],
        ['3', '1'],
        ['3', '6'],
        ['10', '14'],
        ['6', '4'],
        ['6', '7'],
      ]
    : [
        ['A', 'B'],
        ['A', 'C'],
        ['B', 'D'],
        ['B', 'E'],
        ['C', 'F'],
        ['C', 'E'],
        ['D', 'G'],
        ['E', 'G'],
      ];
  const rounds: [string, string[]][] = tree
    ? [
        ['In-order: left side, the node itself, right side', ['1', '3', '4', '6', '7', '8', '10', '14']],
        ['Level by level, left to right', ['8', '3', '10', '1', '6', '14', '4', '7']],
      ]
    : [
        ['Breadth-first from A, neighbours in alphabetical order', ['A', 'B', 'C', 'D', 'E', 'F', 'G']],
        ['Depth-first from A, alphabetical order', ['A', 'B', 'D', 'G', 'E', 'C', 'F']],
      ];
  const [r, setR] = useState(0),
    [k, setK] = useState(0),
    [bad, setBad] = useState('');
  const fin = useDone(done);
  const [title, order] = rounds[Math.min(r, 1)],
    over = r > 1;
  const tap = (n: string) => {
    if (over || order.indexOf(n) < k) return;
    if (n !== order[k]) {
      setBad(n);
      return;
    }
    setBad('');
    if (k + 1 === order.length) {
      if (r === 1) {
        setR(2);
        fin();
      } else {
        setR(1);
        setK(0);
      }
    } else setK(k + 1);
  };
  return (
    <div>
      <p>
        {over ? (
          <b>Both orders done.</b>
        ) : (
          <>
            <b>{r + 1} of 2.</b> {title}.
          </>
        )}
      </p>
      <svg viewBox="0 0 360 224" className="graph" role="group" aria-label="Tap the nodes in order">
        {E.map(([a, b]) => (
          <line key={a + b} x1={N[a][0]} y1={N[a][1]} x2={N[b][0]} y2={N[b][1]} />
        ))}
        {Object.entries(N).map(([n, [x, y]]) => {
          const i = order.indexOf(n),
            on = over || i < k;
          return (
            <g
              key={n}
              role="button"
              tabIndex={0}
              aria-label={`Node ${n}${on ? `, visited ${i + 1}` : ''}`}
              className={on ? 'on' : bad === n ? 'bad' : ''}
              onClick={() => tap(n)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  tap(n);
                }
              }}
            >
              <circle cx={x} cy={y} r={19} />
              <text x={x} y={y + 5}>
                {n}
              </text>
            </g>
          );
        })}
      </svg>
      <p aria-live="polite">
        {over
          ? ''
          : bad
            ? `Not ${bad} yet. ${k ? `So far: ${order.slice(0, k).join(', ')}.` : 'Think about where this order starts.'}`
            : k
              ? `So far: ${order.slice(0, k).join(', ')}.`
              : 'Tap the first node.'}
      </p>
    </div>
  );
}

function Table({ done }: SimProps) {
  const a = 'CARE',
    b = 'ACRE';
  const sol = useMemo(() => {
    const d = Array.from({ length: 5 }, () => Array(5).fill(0));
    for (let i = 1; i < 5; i++)
      for (let j = 1; j < 5; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]);
    return d;
  }, []);
  const [k, setK] = useState(0),
    [bad, setBad] = useState(-1);
  const fin = useDone(done);
  const i = Math.floor(k / 4) + 1,
    j = (k % 4) + 1,
    over = k >= 16;
  const pick = (n: number) => {
    if (n === sol[i][j]) {
      setBad(-1);
      setK(k + 1);
      if (k === 15) fin();
    } else setBad(n);
  };
  return (
    <div>
      <table className="dp">
        <thead>
          <tr>
            <th />
            <th>–</th>
            {[...b].map((c, x) => (
              <th key={x} className={!over && x + 1 === j ? 'hot' : ''}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[0, 1, 2, 3, 4].map((y) => (
            <tr key={y}>
              <th className={!over && y === i ? 'hot' : ''}>{y ? a[y - 1] : '–'}</th>
              {[0, 1, 2, 3, 4].map((x) => {
                const at = (y - 1) * 4 + x - 1,
                  known = !y || !x || at < k;
                return (
                  <td
                    key={x}
                    className={
                      !over && y === i && x === j
                        ? 'now'
                        : !over && ((y === i - 1 && x === j - 1) || (y === i - 1 && x === j) || (y === i && x === j - 1))
                          ? 'near'
                          : ''
                    }
                  >
                    {known ? sol[y][x] : !over && y === i && x === j ? '?' : ''}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {over ? (
        <p>
          <b>The longest common subsequence has {sol[4][4]} letters: “CRE” or “ARE”.</b>
        </p>
      ) : (
        <>
          <p aria-live="polite">
            Row {a[i - 1]}, column {b[j - 1]}: the letters {a[i - 1] === b[j - 1] ? 'match' : 'differ'}.{' '}
            {bad >= 0
              ? `Not ${bad}. ${a[i - 1] === b[j - 1] ? 'Take the diagonal neighbour plus one.' : 'Take the larger of the cell above and the cell to the left.'}`
              : 'What goes here?'}
          </p>
          <Row>
            {[0, 1, 2, 3, 4].map((n) => (
              <button key={n} onClick={() => pick(n)}>
                {n}
              </button>
            ))}
          </Row>
        </>
      )}
    </div>
  );
}

function Ring({ done }: SimProps) {
  const fin = useDone(done);
  const hash = (s: string) => {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    h ^= h >>> 15;
    h = Math.imul(h, 0x2c1b3c6d);
    h ^= h >>> 12;
    return (h >>> 0) / 2 ** 32;
  };
  const keys = useMemo(() => Array.from({ length: 60 }, (_, i) => `key${i}`), []);
  const [n, setN] = useState(3),
    [v, setV] = useState(8),
    [moved, setMoved] = useState<[number, number] | null>(null);
  const names = 'ABCDEFGH',
    own = (cnt: number, k: string) => {
      const ring = Array.from({ length: cnt }, (_, s) =>
        Array.from({ length: v }, (_, i) => [hash(`${names[s]}${i}`), s] as [number, number]),
      )
        .flat()
        .sort((a, b) => a[0] - b[0]);
      const h = hash(k);
      return (ring.find((x) => x[0] >= h) ?? ring[0])[1];
    },
    mod = (cnt: number, k: string) => Math.floor(hash(k) * 1e6) % cnt;
  const change = (m: number) => {
    setMoved([keys.filter((k) => own(n, k) !== own(m, k)).length, keys.filter((k) => mod(n, k) !== mod(m, k)).length]);
    setN(m);
    fin();
  };
  const pt = (h: number, r: number) => [110 + r * Math.sin(h * 2 * Math.PI), 110 - r * Math.cos(h * 2 * Math.PI)];
  return (
    <div className="split">
      <svg viewBox="0 0 220 220" className="ringsvg" role="img" aria-label={`${n} servers on a ring`}>
        <circle cx={110} cy={110} r={82} className="track" />
        {Array.from({ length: n }, (_, s) =>
          Array.from({ length: v }, (_, i) => {
            const [x, y] = pt(hash(`${names[s]}${i}`), 82);
            return <circle key={`${s}-${i}`} cx={x} cy={y} r={6} className={`s${s}`} />;
          }),
        )}
        {keys.map((k) => {
          const [x, y] = pt(hash(k), 98);
          return <circle key={k} cx={x} cy={y} r={2.6} className={`s${own(n, k)}`} />;
        })}
      </svg>
      <div>
        <p>{n} servers, 60 keys. Large dots are servers, small dots are keys in their server's colour.</p>
        {moved && (
          <p aria-live="polite">
            On the ring, <b>{moved[0]}</b> of 60 keys moved. With <code>hash % servers</code> it would have been <b>{moved[1]}</b>.
          </p>
        )}
        <Row>
          <button onClick={() => change(n + 1)} disabled={n >= 8}>
            Add a server
          </button>
          <button onClick={() => change(n - 1)} disabled={n <= 2}>
            Remove one
          </button>
        </Row>
        <Slider
          label="Points per server"
          value={v}
          min={1}
          max={16}
          onChange={(x) => {
            setV(x);
            setMoved(null);
          }}
        />
        <p className="hintline">
          Keys per server: {Array.from({ length: n }, (_, s) => `${names[s]} ${keys.filter((k) => own(n, k) === s).length}`).join(', ')}
        </p>
      </div>
    </div>
  );
}

function Bucket({ done }: SimProps) {
  const [tok, setTok] = useState(5),
    [log, setLog] = useState<boolean[]>([]);
  const fin = useDone(done);
  useEffect(() => {
    const t = setInterval(() => setTok((x) => Math.min(5, +(x + 0.1).toFixed(1))), 100);
    return () => clearInterval(t);
  }, []);
  const send = () => {
    const ok = tok >= 1;
    if (ok) setTok((x) => +(x - 1).toFixed(1));
    const n = [...log, ok].slice(-24);
    setLog(n);
    if (n.length >= 10 && n.includes(false) && n.includes(true)) fin();
  };
  return (
    <div>
      <div className="tokens" aria-label={`${Math.floor(tok)} of 5 tokens`}>
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} style={{ ['--f' as string]: Math.max(0, Math.min(1, tok - i)) }} />
        ))}
      </div>
      <p>One token a second drips in, and the bucket holds five.</p>
      <Row>
        <button onClick={send}>Send a request</button>
      </Row>
      <div className="log" aria-live="polite">
        {log.map((ok, i) => (
          <span key={i} className={ok ? 'ok' : 'bad'}>
            {ok ? '200' : '429'}
          </span>
        ))}
      </div>
    </div>
  );
}

function Bpe({ done }: SimProps) {
  const [text, setText] = useState('low lower lowest slow slower'),
    [n, setN] = useState(0);
  const fin = useDone(done);
  const { toks, merges, next } = useMemo(() => {
    let w = text.split(/(?=\s)/).map((x) => [...x.replace(/^\s/, '·')]);
    const ms: string[] = [];
    let nx = '';
    for (let r = 0; r <= n; r++) {
      const c = new Map<string, number>();
      for (const x of w)
        for (let i = 0; i + 1 < x.length; i++) {
          const k = x[i] + '\0' + x[i + 1];
          c.set(k, (c.get(k) ?? 0) + 1);
        }
      const best = [...c].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
      if (!best) {
        nx = '';
        break;
      }
      const [p, q] = best[0].split('\0');
      if (r === n) {
        nx = `“${p}” + “${q}”, seen ${best[1]} ${best[1] === 1 ? 'time' : 'times'}`;
        break;
      }
      ms.push(p + q);
      w = w.map((x) => {
        const o: string[] = [];
        for (let i = 0; i < x.length; i++)
          if (x[i] === p && x[i + 1] === q) {
            o.push(p + q);
            i++;
          } else o.push(x[i]);
        return o;
      });
    }
    return { toks: w.flat(), merges: ms, next: nx };
  }, [text, n]);
  return (
    <div>
      <input
        className="wide"
        value={text}
        onChange={(e) => {
          setText(e.target.value.slice(0, 120));
          setN(0);
        }}
        aria-label="Text to cut into tokens"
      />
      <div className="toks">
        {toks.map((t, i) => (
          <span key={i} className={`t${i % 5}`}>
            {t}
          </span>
        ))}
      </div>
      <p aria-live="polite">
        {toks.length} tokens. {next ? `Next merge: ${next}.` : 'Nothing left to merge.'}
        {merges.length > 0 && <> Learned so far: {merges.map((m) => `“${m}”`).join(', ')}.</>}
      </p>
      <Row>
        <button
          onClick={() => {
            setN(n + 1);
            if (n >= 2) fin();
          }}
          disabled={!next}
        >
          Merge the most frequent pair
        </button>
        <button className="quiet" onClick={() => setN(0)}>
          Start over
        </button>
      </Row>
      <p className="hintline">A dot stands for the space before a word.</p>
    </div>
  );
}

function Sampling({ done }: SimProps) {
  const [t, setT] = useState(1),
    [got, setGot] = useState<string[]>([]);
  const fin = useDone(done);
  const W: [string, number][] = [
    ['tea', 3],
    ['coffee', 2.4],
    ['water', 1.6],
    ['soup', 0.8],
    ['paint', -1.2],
  ];
  const e = W.map(([, s]) => Math.exp((s - 3) / Math.max(t, 0.02))),
    sum = e.reduce((a, b) => a + b, 0),
    p = e.map((x) => x / sum);
  const draw = () => {
    let r = Math.random();
    const i = p.findIndex((x) => (r -= x) < 0);
    const n = [...got, W[i < 0 ? 0 : i][0]].slice(-30);
    setGot(n);
    if (n.length >= 8) fin();
  };
  return (
    <div>
      <p>“In the morning I like to drink a cup of …”</p>
      <div className="bars">
        {W.map(([w], i) => (
          <div key={w} className="bar">
            <span>{w}</span>
            <i className="v-b" style={{ width: `${p[i] * 72}%` }} />
            <em>{(p[i] * 100).toFixed(1)}%</em>
          </div>
        ))}
      </div>
      <Slider
        label="Temperature"
        value={t}
        min={0}
        max={2}
        step={0.1}
        onChange={(v) => {
          setT(v);
          setGot([]);
        }}
        show={t.toFixed(1)}
      />
      <Row>
        <button onClick={draw}>Draw the next word</button>
      </Row>
      <p aria-live="polite" className="drawn">
        {got.join(', ')}
      </p>
    </div>
  );
}

function Embed({ done }: SimProps) {
  const P: Record<string, [number, number]> = {
    cat: [60, 50],
    dog: [84, 62],
    wolf: [106, 44],
    tea: [262, 52],
    coffee: [288, 66],
    juice: [268, 90],
    car: [66, 190],
    bus: [94, 178],
    train: [116, 196],
    happy: [250, 178],
    glad: [270, 188],
    sad: [292, 170],
  };
  const [s, setS] = useState('cat'),
    [seen, setSeen] = useState(new Set<string>());
  const fin = useDone(done);
  const near = Object.entries(P)
    .filter(([w]) => w !== s)
    .map(([w, q]) => [w, Math.hypot(q[0] - P[s][0], q[1] - P[s][1])] as [string, number])
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3);
  const pick = (w: string) => {
    setS(w);
    const n = new Set(seen).add(w);
    setSeen(n);
    if (n.size >= 3) fin();
  };
  return (
    <div>
      <svg viewBox="0 0 350 230" className="graph embed" role="group" aria-label="Map of words">
        {near.map(([w]) => (
          <line key={w} x1={P[s][0]} y1={P[s][1]} x2={P[w][0]} y2={P[w][1]} />
        ))}
        {Object.entries(P).map(([w, [x, y]]) => (
          <g
            key={w}
            role="button"
            tabIndex={0}
            className={w === s ? 'on' : near.some((n) => n[0] === w) ? 'near' : ''}
            onClick={() => pick(w)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                pick(w);
              }
            }}
            aria-label={w}
          >
            <circle cx={x} cy={y} r={16} className="hit" />
            <circle cx={x} cy={y} r={5} />
            <text x={x} y={y - 9}>
              {w}
            </text>
          </g>
        ))}
      </svg>
      <p aria-live="polite">
        Nearest to <b>{s}</b>: {near.map((n) => n[0]).join(', ')}.
        {s === 'sad' || s === 'happy' || s === 'glad' ? ' Opposites sit close together: they turn up in the same kind of sentence.' : ''}
      </p>
    </div>
  );
}

function Descent({ done }: SimProps) {
  const f = (x: number) => 0.05 * x ** 2 + 2,
    g = (x: number) => 0.1 * x;
  const [lr, setLr] = useState(1),
    [xs, setXs] = useState([-16]);
  const fin = useDone(done);
  const x = xs[xs.length - 1],
    lost = Math.abs(x) > 40;
  const step = (k: number) => {
    const n = [...xs];
    for (let i = 0; i < k && Math.abs(n[n.length - 1]) <= 40; i++) n.push(n[n.length - 1] - lr * g(n[n.length - 1]));
    setXs(n);
    if (Math.abs(n[n.length - 1]) < 0.3) fin();
  };
  const X = (v: number) => 175 + v * 8,
    Y = (v: number) => 180 - Math.min(170, f(v) * 7);
  return (
    <div>
      <svg viewBox="0 0 350 190" className="graph descent" role="img" aria-label={`Position ${x.toFixed(2)}, loss ${f(x).toFixed(2)}`}>
        <path
          d={Array.from({ length: 87 }, (_, i) => {
            const v = i / 2 - 21.5;
            return `${i ? 'L' : 'M'}${X(v)} ${Y(v)}`;
          }).join('')}
        />
        {xs.slice(-14).map((v, i, a) => (
          <circle
            key={i}
            cx={Math.max(4, Math.min(346, X(v)))}
            cy={Y(v)}
            r={i === a.length - 1 ? 8 : 4}
            className={i === a.length - 1 ? 'ball' : 'trail'}
          />
        ))}
      </svg>
      <p aria-live="polite">
        Step {xs.length - 1}, loss {lost ? 'out of control' : (f(x) - 2).toFixed(3)}.{' '}
        {lost ? 'You jumped over the valley, further each time.' : Math.abs(x) < 0.3 ? 'At the bottom.' : ''}
      </p>
      <Slider
        label="Learning rate"
        value={lr}
        min={0.2}
        max={24}
        step={0.2}
        onChange={(v) => {
          setLr(v);
          setXs([-16]);
        }}
        show={lr.toFixed(1)}
      />
      <Row>
        <button onClick={() => step(1)} disabled={lost}>
          One step
        </button>
        <button onClick={() => step(10)} disabled={lost}>
          Ten steps
        </button>
        <button className="quiet" onClick={() => setXs([-16])}>
          Back to the start
        </button>
      </Row>
    </div>
  );
}

function Attention({ done }: SimProps) {
  const T = ['The', 'trophy', "didn't", 'fit', 'in', 'the', 'suitcase', 'because', 'it', 'was', 'too', 'big'],
    W: Record<number, Record<number, number>> = {
      1: { 0: 0.3 },
      2: { 1: 0.7 },
      3: { 1: 0.6, 2: 0.5 },
      4: { 3: 0.7 },
      5: { 4: 0.4 },
      6: { 4: 0.6, 5: 0.4, 3: 0.3 },
      7: { 3: 0.6, 2: 0.4 },
      8: { 1: 0.9, 6: 0.35 },
      9: { 8: 0.8 },
      10: { 9: 0.4, 3: 0.4 },
      11: { 8: 0.7, 1: 0.65, 10: 0.5, 3: 0.3 },
    };
  const [s, setS] = useState(8),
    [seen, setSeen] = useState(new Set([8]));
  const fin = useDone(done);
  return (
    <div>
      <div className="attn">
        {T.map((w, i) => (
          <button
            key={i}
            className={i === s ? 'on' : i > s ? 'later' : ''}
            style={{ ['--a' as string]: W[s]?.[i] ?? 0 }}
            aria-pressed={i === s}
            onClick={() => {
              setS(i);
              const n = new Set(seen).add(i);
              setSeen(n);
              if (n.size >= 3) fin();
            }}
          >
            {w}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        “{T[s]}” draws mostly on{' '}
        {Object.entries(W[s] ?? {})
          .sort((a, b) => b[1] - a[1])
          .slice(0, 2)
          .map(([i]) => `“${T[+i]}”`)
          .join(' and ') || 'nothing: there is nothing before it'}
        . Words after it can't be seen.
      </p>
    </div>
  );
}

function MonteCarlo({ done }: SimProps) {
  const [runs, setRuns] = useState<number[][]>([]);
  const fin = useDone(done);
  const go = () => {
    const r: number[] = [];
    let hit = 0;
    for (let i = 1; i <= 10000; i++) {
      if (1 + rnd(6) + 1 + rnd(6) === 7) hit++;
      if (i <= 100 ? i % 5 === 0 : i % 250 === 0) r.push(hit / i);
    }
    const n = [...runs, r].slice(-8);
    setRuns(n);
    if (n.length >= 3) fin();
  };
  const at = (k: number) => runs.map((r) => r[k]);
  const range = (v: number[]) => (v.length ? `${(Math.min(...v) * 100).toFixed(1)}% to ${(Math.max(...v) * 100).toFixed(1)}%` : '–');
  return (
    <div>
      <svg viewBox="0 0 350 150" className="graph lines" role="img" aria-label="Estimates settling as tries increase">
        <line x1={0} x2={350} y1={150 - (1 / 6 / 0.4) * 150} y2={150 - (1 / 6 / 0.4) * 150} className="truth" />
        {runs.map((r, i) => (
          <path key={i} d={path(r, 350, 150, 0.4)} className={i === runs.length - 1 ? 'now' : ''} />
        ))}
      </svg>
      <p>How often do two dice add up to 7? The dashed line is the exact answer, 16.7%.</p>
      <p aria-live="polite">
        After 100 tries, your runs lie between <b>{range(at(19))}</b>. After 10,000: <b>{range(at(59))}</b>.
      </p>
      <Row>
        <button onClick={go}>Run 10,000 rolls</button>
      </Row>
    </div>
  );
}

function Kelly({ done }: SimProps) {
  const [f, setF] = useState(10),
    [seed, setSeed] = useState(1),
    [tried, setTried] = useState(new Set([10]));
  const fin = useDone(done);
  const res = useMemo(() => {
    const ps = Array.from({ length: 40 }, () => {
      let w = 100;
      const p = [2];
      for (let i = 0; i < 100; i++) {
        w *= Math.random() < 0.6 ? 1 + f / 100 : 1 - f / 100;
        if (w < 0.01) w = 0.01;
        p.push(Math.log10(w));
      }
      return p;
    });
    const ends = ps.map((p) => 10 ** p[100]).sort((a, b) => a - b);
    return { ps, mid: (ends[19] + ends[20]) / 2, broke: ends.filter((e) => e < 10).length };
  }, [f, seed]);
  return (
    <div>
      <svg viewBox="0 0 350 160" className="graph lines" role="img" aria-label="40 paths of wealth">
        <line x1={0} x2={350} y1={160 - (4 / 9) * 160} y2={160 - (4 / 9) * 160} className="truth" />
        {res.ps.map((p, i) => (
          <path key={i} d={path(p, 350, 160, 7, -2)} />
        ))}
      </svg>
      <p aria-live="polite">
        After 100 bets, the typical person has <b>₹{res.mid < 1 ? 'nearly 0' : Math.round(res.mid).toLocaleString('en-IN')}</b> of the ₹100
        they started with. {res.broke} of 40 lost 90% or more.
      </p>
      <Slider
        label="Bet each time"
        value={f}
        min={0}
        max={90}
        step={5}
        onChange={(v) => {
          setF(v);
          const n = new Set(tried).add(v);
          setTried(n);
          if (n.size >= 4) fin();
        }}
        show={`${f}% of your money`}
      />
      <Row>
        <button onClick={() => setSeed(seed + 1)}>40 new people</button>
      </Row>
      <p className="hintline">Log scale. The dashed line is ₹100.</p>
    </div>
  );
}

function Bayes({ done }: SimProps) {
  const [base, setBase] = useState(1),
    [fa, setFa] = useState(5);
  const fin = useDone(done);
  const ill = Math.round(base * 10),
    al = Math.round(((1000 - ill) * fa) / 100),
    p = ill + al ? ill / (ill + al) : 0;
  const ch = (f: () => void) => {
    f();
    fin();
  };
  return (
    <div>
      <div className="people" role="img" aria-label={`${ill} ill, ${al} false alarms, ${1000 - ill - al} healthy with a negative test`}>
        {Array.from({ length: 1000 }, (_, i) => (
          <i key={i} className={i < ill ? 'ill' : i < ill + al ? 'alarm' : ''} />
        ))}
      </div>
      <p className="legend">
        <i className="ill" /> ill, test positive <i className="alarm" /> healthy, false alarm <i /> healthy, negative
      </p>
      <p aria-live="polite">
        {ill + al} positive tests, {ill} of them really ill. So a positive test means illness in <b>{(p * 100).toFixed(0)}%</b> of cases.
      </p>
      <Slider
        label="People who are ill"
        value={base}
        min={0.1}
        max={30}
        step={0.1}
        onChange={(v) => ch(() => setBase(v))}
        show={`${base}%`}
      />
      <Slider label="False alarms among the healthy" value={fa} min={0} max={30} onChange={(v) => ch(() => setFa(v))} show={`${fa}%`} />
    </div>
  );
}

function CacheLine({ done }: SimProps) {
  const [mode, setMode] = useState<'rows' | 'cols'>('rows'),
    [k, setK] = useState(0),
    [ran, setRan] = useState(new Set<string>());
  const fin = useDone(done);
  const t = useRef<ReturnType<typeof setInterval>>(undefined);
  const order = useMemo(() => Array.from({ length: 128 }, (_, i) => (mode === 'rows' ? i : (i % 8) * 16 + Math.floor(i / 8))), [mode]);
  const sim = useMemo(() => {
    const cache: number[] = [],
      miss: boolean[] = [];
    for (const a of order) {
      const l = Math.floor(a / 8),
        i = cache.indexOf(l);
      miss.push(i < 0);
      if (i >= 0) cache.splice(i, 1);
      cache.push(l);
      if (cache.length > 4) cache.shift();
    }
    return miss;
  }, [order]);
  const start = (m: 'rows' | 'cols') => {
    clearInterval(t.current);
    setMode(m);
    setK(0);
    t.current = setInterval(
      () =>
        setK((x) => {
          if (x >= 128) {
            clearInterval(t.current);
            return x;
          }
          return x + 1;
        }),
      45,
    );
  };
  useEffect(() => () => clearInterval(t.current), []);
  useEffect(() => {
    if (k === 128) {
      const n = new Set(ran).add(mode);
      setRan(n);
      if (n.size === 2) fin();
    }
  }, [k]);
  const state = new Map(order.slice(0, k).map((a, i) => [a, sim[i]])),
    misses = sim.slice(0, k).filter(Boolean).length;
  return (
    <div>
      <div className="mem">
        {Array.from({ length: 128 }, (_, a) => (
          <i key={a} className={`${state.has(a) ? (state.get(a) ? 'miss' : 'hit') : ''} ${order[k - 1] === a ? 'now' : ''}`} />
        ))}
      </div>
      <p aria-live="polite">
        {k} reads, <b>{misses}</b> trips to main memory{k === 128 ? ` (${mode === 'rows' ? 'along the rows' : 'down the columns'})` : ''}.
      </p>
      <Row>
        <button onClick={() => start('rows')}>Along the rows</button>
        <button onClick={() => start('cols')}>Down the columns</button>
      </Row>
      <p className="hintline">
        In this small model, 8 numbers share a cache line, and the cache holds 4 lines. Orange: fetched from memory. Green: already there.
      </p>
    </div>
  );
}

function Book({ done }: SimProps) {
  type O = { id: number; side: 'B' | 'S'; p: number; q: number; me?: boolean };
  const [os, setOs] = useState<O[]>([
      { id: 1, side: 'B', p: 98, q: 5 },
      { id: 2, side: 'B', p: 99, q: 3 },
      { id: 3, side: 'S', p: 101, q: 4 },
      { id: 4, side: 'S', p: 102, q: 6 },
    ]),
    [side, setSide] = useState<'B' | 'S'>('B'),
    [p, setP] = useState(100),
    [q, setQ] = useState(3),
    [log, setLog] = useState<string[]>([]),
    [n, setN] = useState(5),
    [did, setDid] = useState(new Set<string>());
  const fin = useDone(done);
  const send = (mkt: boolean) => {
    let left = q;
    const b = os.map((o) => ({ ...o })),
      l: string[] = [];
    while (left) {
      const fit = b
        .filter((o) => o.side !== side && o.q > 0 && (mkt || (side === 'B' ? o.p <= p : o.p >= p)))
        .sort((x, y) => (side === 'B' ? x.p - y.p : y.p - x.p) || x.id - y.id)[0];
      if (!fit) break;
      const t = Math.min(left, fit.q);
      fit.q -= t;
      left -= t;
      l.push(`${t} at ${fit.p}`);
    }
    if (left && !mkt) b.push({ id: n, side, p, q: left, me: true });
    setOs(b.filter((o) => o.q > 0));
    setN(n + 1);
    setLog(
      [
        `${side === 'B' ? 'Buy' : 'Sell'} ${q}${mkt ? ' now' : ` at ${p}`}: ${l.length ? `traded ${l.join(', ')}` : 'no match'}${left ? (mkt ? `; ${left} not filled` : `; ${left} waiting in the book`) : ''}.`,
        ...log,
      ].slice(0, 5),
    );
    const d = new Set(did);
    if (l.length) d.add('t');
    if (left && !mkt) d.add('w');
    setDid(d);
    if (d.size === 2) fin();
  };
  const prices = [...new Set(os.map((o) => o.p))].sort((a, b) => b - a),
    bid = Math.max(...os.filter((o) => o.side === 'B').map((o) => o.p)),
    ask = Math.min(...os.filter((o) => o.side === 'S').map((o) => o.p));
  return (
    <div>
      <table className="book">
        <thead>
          <tr>
            <th>Buyers</th>
            <th>Price</th>
            <th>Sellers</th>
          </tr>
        </thead>
        <tbody>
          {prices.map((x) => (
            <tr key={x}>
              {(['B', '', 'S'] as const).map((s) => (
                <td key={s} className={s ? `q${s}` : 'p'}>
                  {s
                    ? os
                        .filter((o) => o.p === x && o.side === s)
                        .map((o) => (
                          <span key={o.id} className={o.me ? 'me' : ''}>
                            {o.q}
                          </span>
                        ))
                    : x}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {Number.isFinite(bid) && Number.isFinite(ask) ? `Bid ${bid}, ask ${ask}, spread ${ask - bid}.` : 'One side is empty.'} Your waiting
        orders are outlined.
      </p>
      <Row>
        <button aria-pressed={side === 'B'} className={side === 'B' ? '' : 'quiet'} onClick={() => setSide('B')}>
          Buy
        </button>
        <button aria-pressed={side === 'S'} className={side === 'S' ? '' : 'quiet'} onClick={() => setSide('S')}>
          Sell
        </button>
      </Row>
      <Slider label="Price" value={p} min={96} max={104} onChange={setP} />
      <Slider label="Quantity" value={q} min={1} max={10} onChange={setQ} />
      <Row>
        <button onClick={() => send(false)}>Limit order at {p}</button>
        <button onClick={() => send(true)}>Market order</button>
      </Row>
      <div aria-live="polite">
        {log.map((l, i) => (
          <p key={log.length - i} className="hintline">
            {l}
          </p>
        ))}
      </div>
    </div>
  );
}

function Market({ done }: SimProps) {
  const deal = () => {
    const d = [1 + rnd(6), 1 + rnd(6), 1 + rnd(6)];
    return { d, v: d[0] + d[1] + d[2] };
  };
  const [g, setG] = useState(deal),
    [r, setR] = useState(1),
    [mid, setMid] = useState(10.5),
    [w, setW] = useState(3),
    [cash, setCash] = useState(0),
    [pos, setPos] = useState(0),
    [log, setLog] = useState<string[]>([]);
  const fin = useDone(done);
  const bid = mid - w / 2,
    ask = mid + w / 2,
    over = r > 10,
    pnl = cash + pos * g.v;
  const next = () => {
    const knows = Math.random() < 0.5;
    let m: string;
    const view = knows ? g.d[rnd(3)] + 7 + (g.v - 10.5) * 0.45 : 10.5 + gauss() * 2;
    if (view > ask) {
      setCash(cash + ask);
      setPos(pos - 1);
      m = `Someone buys from you at ${ask}.`;
    } else if (view < bid) {
      setCash(cash - bid);
      setPos(pos + 1);
      m = `Someone sells to you at ${bid}.`;
    } else m = 'Nobody wants to trade at these prices.';
    setLog([`${r}. ${m}`, ...log]);
    setR(r + 1);
    if (r === 10) fin();
  };
  return (
    <div>
      {over ? (
        <>
          <p className="big">
            The dice: {g.d.join(' + ')} = {g.v}
          </p>
          <p>
            You hold {pos} at {g.v} each, and {cash >= 0 ? 'took in' : 'paid out'} {Math.abs(cash)}. Your result:{' '}
            <b className={pnl >= 0 ? 'good' : 'badtext'}>
              {pnl > 0 ? '+' : ''}
              {pnl}
            </b>
          </p>
          <button
            onClick={() => {
              setG(deal());
              setR(1);
              setMid(10.5);
              setW(3);
              setCash(0);
              setPos(0);
              setLog([]);
            }}
          >
            Play again
          </button>
        </>
      ) : (
        <>
          <p>
            Round {r} of 10. You hold <b>{pos}</b>. <span className="hintline">Three dice add up to 3 to 18, and 10.5 on average.</span>
          </p>
          <div className="quote">
            <div>
              <small>You buy at</small>
              <b>{bid}</b>
            </div>
            <div>
              <small>You sell at</small>
              <b>{ask}</b>
            </div>
          </div>
          <Slider label="Middle" value={mid} min={5} max={16} step={0.5} onChange={setMid} />
          <Slider label="Width" value={w} min={1} max={8} onChange={setW} />
          <button onClick={next}>Quote these prices</button>
        </>
      )}
      <div className="history" aria-live="polite">
        {log.map((l) => (
          <p key={l} className="hintline">
            {l}
          </p>
        ))}
      </div>
    </div>
  );
}

export const SIM: Record<string, (p: SimProps) => ReactNode> = {
  growth: Growth,
  pointers: Pointers,
  hashmap: HashMapSim,
  visit: Visit,
  table: Table,
  ring: Ring,
  bucket: Bucket,
  bpe: Bpe,
  sampling: Sampling,
  embed: Embed,
  descent: Descent,
  attention: Attention,
  montecarlo: MonteCarlo,
  kelly: Kelly,
  bayes: Bayes,
  cacheline: CacheLine,
  book: Book,
  market: Market,
};
