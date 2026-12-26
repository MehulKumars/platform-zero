/** The front page: something to touch, a way to your goal, how a lesson feels, and what you'll have built. */
import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { stops } from '../engine/progress.ts';
import { Bench } from './bench.tsx';
import { Icon } from './icons.tsx';
import { useGlide, useTween } from './motion.tsx';
import { Network } from './network.tsx';
import { ImportButton, Seg, Shot, type X } from './shared.tsx';
import { go, setSettings } from './store.tsx';

const Num = ({ v }: { v: number }) => <>{Math.round(useTween(v))}</>;

export function Welcome({ idx }: X) {
  const goal = useRef<HTMLElement>(null);
  /* Straight to a running program. Goals, days and minutes can wait until someone knows whether they like it here. */
  const begin = () => {
    setSettings({ route: 'start', welcomed: true });
    scrollTo(0, 0);
    go('/learn/py/first-program');
  };
  return (
    <div className="welcome">
      <header className="hero">
        <div className="pitch">
          <h1>Learn to build software by building it</h1>
          <p>
            Every lesson is something you change, run and break, right in the page. From your first line of code to a full product, free and
            with no account.
          </p>
          <div className="row">
            <button className="big" onClick={begin}>
              Write your first program
            </button>
            <button className="quiet big" onClick={() => goal.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
              I can already code
              <Icon n="down" s={18} />
            </button>
          </div>
          <Film />
        </div>
        <Bench title={(id) => idx.lessons.find((l) => l.id === id)?.title} />
      </header>
      <Goal idx={idx} at={goal} />
      <Loop />
      <Shipped idx={idx} />
      <footer className="last">
        <p>
          Free and open source. Your work stays in this browser until you save it to a file.{' '}
          <a href="https://github.com/MehulKumars/platform-zero">See the code</a>
        </p>
        <ImportButton>I have a saved file</ImportButton>
      </footer>
    </div>
  );
}

/** The film, played on the page. Nothing is downloaded until someone asks for it. */
function Film() {
  const box = useRef<HTMLDialogElement>(null),
    [on, setOn] = useState(false);
  return (
    <>
      <button
        type="button"
        className="filmlink"
        onClick={() => {
          setOn(true);
          box.current!.showModal();
        }}
      >
        <i aria-hidden="true">
          <Icon n="play" s={14} />
        </i>
        Watch the film
        <small>78 seconds</small>
      </button>
      <dialog
        ref={box}
        className="film"
        aria-label="The film"
        onClose={() => setOn(false)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        {on && (
          <video src="film/demo.mp4" controls autoPlay playsInline>
            <track kind="captions" src="film/demo.vtt" srcLang="en" label="English" />
          </video>
        )}
        <button type="button" className="quiet" onClick={() => box.current!.close()}>
          Close
        </button>
      </dialog>
    </>
  );
}

/* ---------- where are you heading? ---------- */
function Goal({ idx, at }: X & { at: React.RefObject<HTMLElement | null> }) {
  const [r, setR] = useState<string>(),
    [days, setDays] = useState(4),
    [mins, setMins] = useState(30),
    list = useGlide<HTMLDivElement>(r);
  const route = idx.routes.find((x) => x.id === r),
    ls = useMemo(() => (route ? stops(route, idx) : idx.lessons), [route, idx]),
    path = useMemo(() => {
      if (!route) return undefined;
      const by = new Map<string, number>();
      for (const l of ls) by.set(l.line, (by.get(l.line) ?? 0) + 1);
      return [...by].map(([id, n]) => ({ id, n }));
    }, [route, ls]);
  const time = ls.reduce((a, l) => a + l.min, 0),
    builds = idx.projects.filter((p) => p.kind !== 'challenge' && (!path || path.some((x) => x.id === p.line))).length,
    weeks = Math.max(1, Math.ceil(time / (days * mins))),
    end = new Date(Date.now() + weeks * 7 * 864e5);
  const start = () => {
    setSettings({ route: r ?? '', goal: days, welcomed: true });
    scrollTo(0, 0);
    go('/');
  };
  return (
    <section className="goal" ref={at} aria-labelledby="goalh">
      <div className="goalhead">
        <h2 id="goalh">Where are you heading?</h2>
        <p>Pick a goal and the courses line up behind it. You can change it any day, and nothing you've learned is lost.</p>
      </div>
      <div className="goalbox">
        <div className="goals gliding" role="radiogroup" aria-label="Your goal" ref={list}>
          <i className="glide" aria-hidden="true" />
          {idx.routes.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={r === x.id} onClick={() => setR(x.id)}>
              <b>{x.name}</b>
            </button>
          ))}
          <button type="button" role="radio" aria-checked={r === ''} onClick={() => setR('')}>
            <b>I'll look around</b>
          </button>
        </div>
        <div className="goalmap">
          <div className="goaltop">
            <p key={r ?? 'all'}>
              <b>{route?.name ?? 'Everything there is'}</b>
              <span>{route?.about ?? `${idx.lines.length} courses, and how they lean on each other.`}</span>
            </p>
            <dl>
              <div>
                <dt>Lessons</dt>
                <dd>
                  <Num v={ls.length} />
                </dd>
              </div>
              <div>
                <dt>Hours</dt>
                <dd>
                  <Num v={time / 60} />
                </dd>
              </div>
              <div>
                <dt>Projects</dt>
                <dd>
                  <Num v={builds} />
                </dd>
              </div>
            </dl>
          </div>
          <Network idx={idx} path={path} />
        </div>
      </div>
      <div className="pace">
        <div className="paceset">
          <span>
            <span className="lbl">Days a week</span>
            <Seg label="Days a week" value={days} options={[2, 3, 4, 5, 6, 7].map((n) => [n, String(n)])} set={setDays} />
          </span>
          <span>
            <span className="lbl">Minutes a day</span>
            <Seg label="Minutes a day" value={mins} options={[15, 30, 60].map((n) => [n, String(n)])} set={setMins} />
          </span>
        </div>
        <p className="when" aria-live="polite">
          {route ? (
            <>
              Lessons done around{' '}
              <b>
                {end.toLocaleDateString('en', {
                  day: 'numeric',
                  month: 'long',
                  ...(end.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}),
                })}
              </b>
              <span>
                About {weeks} {weeks === 1 ? 'week' : 'weeks'}. Projects are extra, at your own speed.
              </span>
            </>
          ) : (
            <>
              No goal, no hurry
              <span>Every course stays open, and you can pick a goal later.</span>
            </>
          )}
        </p>
        <button className="big" onClick={start}>
          Start
          <Icon n="next" s={18} />
        </button>
      </div>
    </section>
  );
}

/* ---------- how a lesson works ---------- */
const STEPS = [
  ['Guess', 'You say what will happen, before anyone explains it.'],
  ['Run', 'The real thing answers. Being wrong is what makes it stick.'],
  ['Fix', 'You repair it, and find out which repairs only look right.'],
  ['Remember', 'It comes back just before you would forget it.'],
];
const DATA = [20, 100, 3];
const list = (x: unknown[]) => `[${x.join(', ')}]`;
function Loop() {
  const [step, setStep] = useState(0),
    [guess, setGuess] = useState<string>(),
    [fix, setFix] = useState<'cmp' | 'flip'>(),
    glide = useGlide<HTMLOListElement>(step);
  /* Run for real, here. */
  const plain = useMemo(() => list([...DATA].sort()), []),
    fixed = useMemo(() => list([...DATA].sort((a, b) => a - b)), []),
    flipped = useMemo(() => list([...DATA].sort().reverse()), []),
    lucky = useMemo(() => list([5, 10, 1].sort().reverse()), []);
  return (
    <section className="loop" aria-labelledby="looph">
      <div>
        <h2 id="looph">Try a lesson in twenty seconds</h2>
        <ol className="loopsteps gliding" ref={glide}>
          <i className="glide" aria-hidden="true" />
          {STEPS.map(([n, t], i) => (
            <li key={n} aria-current={i === step ? 'step' : undefined} className={i < step ? 'past' : ''}>
              <b>{n}</b>
              <span>{t}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="loopcard l-js">
        <pre>
          <span className="tok-keyword">const</span> prices = {list(DATA)};{'\n'}
          prices.sort(
          {fix === 'cmp' && <mark>(a, b) {'=>'} a - b</mark>}){fix === 'flip' && <mark>.reverse()</mark>};{'\n'}
          console.log(prices);
        </pre>
        <div className="loopplay" key={step} aria-live="polite">
          {step === 0 && (
            <>
              <h3>What does this print?</h3>
              <div className="opts3">
                {['[3, 20, 100]', plain, '[20, 100, 3]'].map((o) => (
                  <button
                    key={o}
                    type="button"
                    className="quiet"
                    onClick={() => {
                      setGuess(o);
                      setStep(1);
                    }}
                  >
                    <code>{o}</code>
                  </button>
                ))}
              </div>
            </>
          )}
          {step === 1 && (
            <>
              <h3>
                {guess === plain ? 'You knew. It prints' : 'Surprise. It prints'} <code>{plain}</code>
              </h3>
              <p>
                <code>sort()</code> compares things as text unless you say otherwise. As text, "100" comes before "20", because 1 comes
                before 2.
              </p>
              <button type="button" onClick={() => setStep(2)}>
                Fix it
              </button>
            </>
          )}
          {step === 2 && (
            <>
              <h3>Which repair would you trust?</h3>
              <div className="opts3">
                <button type="button" className="quiet" aria-pressed={fix === 'flip'} onClick={() => setFix('flip')}>
                  Flip it with <code>reverse()</code>
                </button>
                <button type="button" className="quiet" aria-pressed={fix === 'cmp'} onClick={() => setFix('cmp')}>
                  Compare as numbers
                </button>
              </div>
              {fix === 'flip' && (
                <p>
                  It prints <code>{flipped}</code>, by luck. Give it 5, 10 and 1 and you get <code>{lucky}</code>.
                </p>
              )}
              {fix === 'cmp' && (
                <>
                  <p>
                    It prints <code>{fixed}</code>, and it will for any numbers.
                  </p>
                  <button type="button" onClick={() => setStep(3)}>
                    Now remember it
                  </button>
                </>
              )}
            </>
          )}
          {step === 3 && (
            <>
              <h3>It comes back tomorrow, then later and later</h3>
              <Memory />
              <button
                type="button"
                className="quiet"
                onClick={() => {
                  setStep(0);
                  setFix(undefined);
                }}
              >
                Start over
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
/** Forgetting, and how each review slows it down: memory falls by e^(-t/s), and s grows every time you recall it. */
function Memory() {
  const W = 460,
    H = 130,
    days = 40,
    reviews = [0, 1, 4, 12, 30],
    s = [2.2, 6, 16, 42, 90];
  const x = (d: number) => 6 + (d / days) * (W - 12),
    y = (m: number) => 12 + (1 - m) * (H - 34);
  const curve = (from: number, to: number, k: number) =>
    Array.from({ length: 25 }, (_, i) => {
      const d = from + ((to - from) * i) / 24;
      return `${x(d).toFixed(1)} ${y(Math.exp(-(d - from) / k)).toFixed(1)}`;
    }).join('L');
  return (
    <svg
      className="memory"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Without reviews, memory fades within days. Reviews on day 1, 4, 12 and 30 keep it high."
    >
      <path className="fade" d={`M${curve(0, days, s[0])}`} pathLength="1" />
      {reviews.map((d, i) => (
        <path
          key={d}
          className="keep"
          d={`M${curve(d, reviews[i + 1] ?? days, s[i])}`}
          pathLength="1"
          style={{ '--i': i } as CSSProperties}
        />
      ))}
      {reviews.slice(1).map((d, i) => (
        <g key={d} className="again" style={{ '--i': i + 1 } as CSSProperties}>
          <circle cx={x(d)} cy={y(1)} r="5" />
          <text x={x(d)} y={H - 4} textAnchor={d === 1 ? 'start' : 'middle'}>
            day {d}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ---------- what you'll have built ---------- */
const SHOWN = ['museum-site', 'expense-splitter', 'room-booking', 'team-chat', 'habit-tracker', 'stock-room', 'recipe-box', 'help-desk'];
function Shipped({ idx }: X) {
  const ps = SHOWN.map((id) => idx.projects.find((p) => p.id === id)).filter((p) => !!p);
  return (
    <section className="built" aria-labelledby="shiph">
      <div className="sectionhead">
        <h2 id="shiph">Things you'll have built</h2>
        <a href="#/build">
          All {idx.projects.filter((p) => p.kind === 'capstone').length} projects
          <Icon n="next" s={16} />
        </a>
      </div>
      <ul>
        {ps.map((p) => (
          <li key={p.id}>
            <a href={`#/project/${p.id}`} className={`l-${p.line}`}>
              <Shot p={p} />
              <b>{p.title}</b>
              <span>{p.pitch}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
