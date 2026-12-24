/** The front page's workbench: four small programs whose numbers you can drag. Each result is worked out here, nothing is recorded. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from './icons.tsx';
import { calm, Scrub, useGlide, useSeen, useTween } from './motion.tsx';

const css = (x: Record<string, string | number>) => x as CSSProperties;
const K = ({ children }: { children: ReactNode }) => <span className="tok-keyword">{children}</span>;
const N = ({ children }: { children: ReactNode }) => <span className="tok-number">{children}</span>;
const S = ({ children }: { children: ReactNode }) => <span className="tok-string">{children}</span>;
const P = ({ children }: { children: ReactNode }) => <span className="tok-typeName">{children}</span>;
const C = ({ children }: { children: ReactNode }) => <span className="tok-comment">{children}</span>;

type Demo = { on: boolean; touched: () => void; hint: boolean };

/* ---------- a card you restyle ---------- */
function Interface({ on, touched, hint }: Demo) {
  const [r, setR] = useState(20),
    [gap, setGap] = useState(16),
    [pad, setPad] = useState(18),
    [hue, setHue] = useState(212),
    [play, setPlay] = useState(false);
  const did = (f: (v: number) => void) => (v: number) => {
    touched();
    f(v);
  };
  /* Shows once what dragging does, then waits for you. */
  useEffect(() => {
    if (!on || !hint || calm()) return;
    let raf = 0;
    const wait = setTimeout(() => {
      const t0 = performance.now();
      const f = (t: number) => {
        const k = Math.min(1, (t - t0) / 2200);
        setR(Math.round(20 + 24 * Math.sin(k * Math.PI) ** 2));
        if (k < 1) raf = requestAnimationFrame(f);
      };
      raf = requestAnimationFrame(f);
    }, 1500);
    return () => {
      clearTimeout(wait);
      cancelAnimationFrame(raf);
    };
  }, [on, hint]);
  return (
    <>
      <pre>
        <P>.card</P> {'{\n  '}
        padding: <Scrub label="Padding" value={pad} min={4} max={40} onChange={did(setPad)} />
        px;{'\n  '}
        gap: <Scrub label="Gap" value={gap} min={0} max={40} onChange={did(setGap)} />
        px;{'\n  '}
        border-radius: <Scrub label="Corner radius" value={r} min={0} max={52} px={4} onChange={did(setR)} hint={hint} />
        px;{'\n  '}
        --hue: <Scrub label="Hue" value={hue} min={0} max={360} step={4} px={3} onChange={did(setHue)} />;{'\n}'}
      </pre>
      <div className="view">
        <div className="pv-card" style={css({ padding: pad, gap, borderRadius: r, '--hue': hue })}>
          <svg className="cover" viewBox="0 0 80 80" style={{ borderRadius: Math.max(4, r * 0.7) }} aria-hidden="true">
            <rect width="80" height="80" className="c1" />
            <circle cx="54" cy="28" r="13" className="c2" />
            <path d="M0 56c14-13 26-13 40 0s26 13 40 0v24H0z" className="c3" />
            <path d="M0 67c14-10 26-10 40 0s26 10 40 0v13H0z" className="c4" />
          </svg>
          <span className="pv-text">
            <b>Tin roof rain</b>
            <span>Field recording, 3:42</span>
            <i className={play ? 'bar on' : 'bar'} />
          </span>
          <button type="button" onClick={() => setPlay(!play)} aria-label={play ? 'Pause' : 'Play'} aria-pressed={play}>
            <Icon n={play ? 'pause' : 'play'} s={18} />
          </button>
        </div>
      </div>
    </>
  );
}

/* ---------- binary search ---------- */
const LIST = Array.from({ length: 32 }, (_, i) => 3 + i * 3 + [0, 1, 0, 2, 1][i % 5]);
function look(want: number) {
  const out: { lo: number; hi: number; mid: number }[] = [];
  let lo = 0,
    hi = LIST.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    out.push({ lo, hi, mid });
    if (LIST[mid] === want) break;
    if (LIST[mid] < want) lo = mid + 1;
    else hi = mid - 1;
  }
  return out;
}
function Algorithm({ on, touched }: Demo) {
  const [i, setI] = useState(22),
    want = LIST[i],
    looks = useMemo(() => look(want), [want]),
    [k, setK] = useState(0);
  useEffect(() => {
    setK(0);
    if (!on) return;
    if (calm()) {
      setK(looks.length - 1);
      return;
    }
    let n = 0;
    const t = setInterval(() => {
      n++;
      if (n >= looks.length) clearInterval(t);
      else setK(n);
    }, 640);
    return () => clearInterval(t);
  }, [looks, on]);
  const now = looks[Math.min(k, looks.length - 1)],
    found = LIST[now.mid] === want;
  return (
    <>
      <pre>
        <K>const</K> want ={' '}
        <Scrub
          label="Number to find"
          value={i}
          min={0}
          max={31}
          px={9}
          show={(v) => String(LIST[v])}
          onChange={(v) => {
            touched();
            setI(v);
          }}
        />
        ;{'\n'}
        <K>while</K> (lo {'<='} hi) {'{\n  '}
        <K>const</K> mid = (lo + hi) {'>>'} <N>1</N>;{'\n  '}
        <K>if</K> (a[mid] === want) <K>break</K>;{'\n  '}
        <K>if</K> (a[mid] {'<'} want) lo = mid + <N>1</N>;{'\n  '}
        <K>else</K> hi = mid - <N>1</N>;{'\n}'}
      </pre>
      <div className="view">
        <div className="pv-bars" role="img" aria-label={`Finds ${want} after ${looks.length} looks`}>
          {LIST.map((v, n) => (
            <i
              key={n}
              className={n === now.mid ? (found ? 'hit' : 'mid') : n >= now.lo && n <= now.hi ? 'in' : ''}
              style={css({ '--h': 0.12 + (v / LIST[31]) * 0.88 })}
            />
          ))}
        </div>
        <p className="pv-say">
          <b>
            {found ? `Found ${want} in ${looks.length} ${looks.length === 1 ? 'look' : 'looks'}` : `Look ${k + 1}: is it ${LIST[now.mid]}?`}
          </b>
          <span>One by one, it takes {i + 1}.</span>
        </p>
      </div>
    </>
  );
}

/* ---------- a server under load ---------- */
function Server({ on, touched }: Demo) {
  const [n, setN] = useState(2),
    [cache, setCache] = useState(30),
    [users, setUsers] = useState(900);
  const did = (f: (v: number) => void) => (v: number) => {
    touched();
    f(v);
  };
  const through = users * (1 - cache / 100),
    use = through / (n * 350),
    slow = use < 1 ? 40 / (1 - use) : Infinity,
    ms = Math.round((cache / 100) * 8 + (1 - cache / 100) * Math.min(slow, 4000)),
    lost = use > 1 ? Math.round((1 - 1 / use) * (1 - cache / 100) * 100) : 0;
  return (
    <>
      <pre>
        deploy({'{\n  '}
        visitors: <Scrub label="Visitors a second" value={users} min={100} max={3000} step={50} px={3} onChange={did(setUsers)} />,{' '}
        <C>{'// a second'}</C>
        {'\n  '}
        cache:{' '}
        <Scrub
          label="Answered from the cache"
          value={cache}
          min={0}
          max={95}
          step={5}
          px={7}
          show={(v) => `${v}%`}
          onChange={did(setCache)}
        />
        ,{'\n  '}
        servers: <Scrub label="Servers" value={n} min={1} max={6} px={26} onChange={did(setN)} />,{'\n'}
        {'});'}
      </pre>
      <div className="view">
        <div className={`pv-net ${on ? 'run' : ''}`}>
          <span className="who">Visitors</span>
          <i className="pipe" style={css({ '--w': 0.25 + (users / 3000) * 0.75 })} />
          <span className="store">
            Cache
            <b style={css({ '--f': cache / 100 })} />
          </span>
          <i className="pipe" style={css({ '--w': Math.max(0.06, 0.25 + (through / 3000) * 0.75) })} />
          <span className="racks">
            {Array.from({ length: 6 }, (_, k) => (
              <i
                key={k}
                className={k < n ? (use > 1 ? 'over' : use > 0.8 ? 'hot' : 'up') : 'off'}
                style={css({ '--f': Math.min(1, use) })}
              />
            ))}
          </span>
        </div>
        <p className="pv-say">
          <b>{lost ? `${lost}% of visitors get an error` : `A page takes ${ms} ms`}</b>
          <span>
            {lost
              ? 'Add a server, or cache more.'
              : use > 0.8
                ? 'Nearly full. One busy minute breaks it.'
                : `Servers are ${Math.round(use * 100)}% busy.`}
          </span>
        </p>
      </div>
    </>
  );
}

/* ---------- how a model picks a word ---------- */
const WORDS: [string, number][] = [
  ['mat', 3.1],
  ['sofa', 2.5],
  ['roof', 2],
  ['keyboard', 1.6],
  ['moon', 0.6],
  ['spreadsheet', -0.2],
];
function Model({ touched }: Demo) {
  const [t, setT] = useState(0.7),
    [top, setTop] = useState(5),
    [said, setSaid] = useState('mat');
  const did = (f: (v: number) => void) => (v: number) => {
    touched();
    f(v);
  };
  const p = useMemo(() => {
    const e = WORDS.map(([, x], i) => (i < top ? Math.exp((x - WORDS[0][1]) / t) : 0)),
      sum = e.reduce((a, b) => a + b, 0);
    return e.map((x) => x / sum);
  }, [t, top]);
  const pick = () => {
    touched();
    let r = Math.random();
    setSaid(WORDS[p.findIndex((x) => (r -= x) < 0)]?.[0] ?? 'mat');
  };
  return (
    <>
      <pre>
        model.next({'\n  '}
        <S>"The cat sat on the"</S>,{'\n  '}
        temperature=
        <Scrub label="Temperature" value={t} min={0.1} max={2} step={0.1} px={11} show={(v) => v.toFixed(1)} onChange={did(setT)} />,
        {'\n  '}
        top_k=
        <Scrub label="Words considered" value={top} min={1} max={6} px={24} onChange={did(setTop)} />,{'\n)'}
      </pre>
      <div className="view">
        <ul className="pv-words">
          {WORDS.map(([w], i) => (
            <li key={w} className={`${i < top ? '' : 'out'} ${w === said ? 'said' : ''}`}>
              <span>{w}</span>
              <i style={css({ '--p': Math.max(0.004, p[i]) })} />
              <Percent v={p[i]} />
            </li>
          ))}
        </ul>
        <p className="pv-say">
          <b>
            The cat sat on the <u>{said}</u>
          </b>
          <button type="button" className="quiet" onClick={pick}>
            Pick again
          </button>
        </p>
      </div>
    </>
  );
}
const Percent = ({ v }: { v: number }) => <em>{Math.round(useTween(v * 100, 320))}%</em>;

const DEMOS = [
  {
    id: 'web',
    name: 'Interface',
    file: 'card.css',
    C: Interface,
    say: 'Real CSS. Which corners feel friendlier?',
    to: '/learn/web/box-model',
    lesson: 'The box model',
  },
  {
    id: 'dsa',
    name: 'Algorithm',
    file: 'search.js',
    C: Algorithm,
    say: 'Why does it never need more than six looks?',
    to: '/learn/dsa/binary-search',
    lesson: 'Binary search',
  },
  {
    id: 'sys',
    name: 'Server',
    file: 'deploy.js',
    C: Server,
    say: 'Can you serve 3,000 a second with two servers?',
    to: '/learn/sys/scaling',
    lesson: 'Scaling',
  },
  {
    id: 'ai',
    name: 'AI model',
    file: 'next_word.py',
    C: Model,
    say: 'What happens to the odds at 0.1? And at 2.0?',
    to: '/learn/ai/sampling',
    lesson: 'Sampling',
  },
];
export function Bench({ title }: { title: (id: string) => string | undefined }) {
  const [k, setK] = useState(0),
    [hint, setHint] = useState(true),
    [box, on] = useSeen<HTMLElement>(),
    tabs = useGlide<HTMLDivElement>(k),
    btns = useRef<(HTMLButtonElement | null)[]>([]);
  const d = DEMOS[k];
  const pick = (n: number) => {
    setHint(false);
    setK(n);
  };
  return (
    <section ref={box} className={`bench l-${d.id}`} aria-label="Try it">
      <div
        ref={tabs}
        className="benchtabs gliding"
        role="tablist"
        aria-label="Examples"
        onKeyDown={(e) => {
          const x = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (!x) return;
          const n = (k + x + DEMOS.length) % DEMOS.length;
          pick(n);
          btns.current[n]?.focus();
        }}
      >
        <i className="glide" aria-hidden="true" />
        {DEMOS.map((x, i) => (
          <button
            key={x.id}
            ref={(e) => {
              btns.current[i] = e;
            }}
            type="button"
            role="tab"
            id={`bt-${x.id}`}
            aria-selected={i === k}
            aria-controls="benchpanel"
            tabIndex={i === k ? 0 : -1}
            onClick={() => pick(i)}
          >
            {x.name}
          </button>
        ))}
      </div>
      <div className="benchbody" role="tabpanel" id="benchpanel" aria-labelledby={`bt-${d.id}`} key={d.id}>
        <d.C on={on} hint={hint} touched={() => setHint(false)} />
      </div>
      <p className="benchfoot">
        <span>{d.say}</span>
        <a href={`#${d.to}`}>
          {title(d.to.slice(7)) ?? d.lesson}
          <Icon n="next" s={16} />
        </a>
      </p>
    </section>
  );
}
