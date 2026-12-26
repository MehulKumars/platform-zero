/** The front page: something to touch, a way to your goal, how a lesson feels, and what you'll have built. */
import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { stops } from '../engine/progress.ts';
import { courses } from '../engine/route.ts';
import { Bench } from './bench.tsx';
import { first, GAPS, later, shows, type Repair } from './firsttry.ts';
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
      <Loop begin={begin} />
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
    [look, setLook] = useState<string>(),
    wait = useRef(0),
    list = useGlide<HTMLDivElement>(r);
  const goals = [...idx.routes, { id: '', name: "I'll look around" }];
  const choose = (id: string) => {
    clearTimeout(wait.current);
    setLook(undefined);
    setR(id);
  };
  /* One stop for the Tab key, then the arrows, as in every list where you choose one. */
  const step = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const to = (i + by + goals.length) % goals.length;
    choose(goals[to].id);
    e.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>('[role=radio]')[to].focus();
  };
  /* Pointing at a goal shows it on the map. Choosing it lines the courses up. */
  const point = (id?: string) => {
    clearTimeout(wait.current);
    wait.current = window.setTimeout(() => setLook(id), id === undefined ? 160 : 90);
  };
  const goalOf = (id?: string) => {
    const def = idx.routes.find((x) => x.id === id),
      ls = def ? stops(def, idx) : idx.lessons;
    return { def, ls, way: def ? courses(ls) : undefined, time: ls.reduce((a, l) => a + l.min, 0) };
  };
  const { def: route, way: path, time } = useMemo(() => goalOf(r), [r, idx]),
    shown = useMemo(() => goalOf(look ?? r), [look, r, idx]),
    peek = useMemo(
      () => (look === undefined || look === r ? undefined : { name: shown.def?.name ?? '', way: shown.way ?? [] }),
      [look, r, shown],
    );
  const builds = idx.projects.filter((p) => p.kind !== 'challenge' && (!shown.way || shown.way.some((x) => x.line === p.line))).length,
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
          {goals.map((x, i) => (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={r === x.id}
              tabIndex={r === x.id || (r === undefined && !i) ? 0 : -1}
              onClick={() => choose(x.id)}
              onKeyDown={(e) => step(e, i)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && point(x.id)}
              onPointerLeave={() => point()}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && point(x.id)}
              onBlur={() => point()}
            >
              <i className="pick" aria-hidden="true" />
              <b>{x.name}</b>
            </button>
          ))}
        </div>
        <div className="goalmap">
          <div className="goaltop">
            <p key={look ?? r ?? 'all'}>
              <b>{shown.def?.name ?? 'Everything there is'}</b>
              <span>{shown.def?.about ?? `${idx.lines.length} courses, and how they lean on each other.`}</span>
            </p>
            <dl>
              <div>
                <dt>Lessons</dt>
                <dd>
                  <Num v={shown.ls.length} />
                </dd>
              </div>
              <div>
                <dt>Hours</dt>
                <dd>
                  <Num v={shown.time / 60} />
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
          <Network idx={idx} path={path} peek={peek} />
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
  ['Run', 'You see what really happens, and why.'],
  ['Fix', 'You repair it, and find out which repairs only look right.'],
  ['Remember', "The question comes back just before you'd forget the answer."],
];
/** Colours the tiny programs above. Quotes, numbers and print are all they contain. */
const Code = ({ text }: { text: string }) =>
  text.split(/("[^"]*"|\bprint\b|\b\d+\b)/).map((t, i) => (
    <span key={i} className={t[0] === '"' ? 'tok-string' : t === 'print' ? 'tok-typeName' : /^\d/.test(t) ? 'tok-number' : undefined}>
      {t}
    </span>
  ));
function Loop({ begin }: { begin: () => void }) {
  const [step, setStep] = useState(0),
    [guess, setGuess] = useState<string>(),
    [fix, setFix] = useState<Repair>('none'),
    [apples, setApples] = useState(5),
    [again, setAgain] = useState<string>();
  const out = shows(apples, fix),
    code = step === 3 ? later.code : first(apples, fix);
  const pick = (f: Repair) => {
    setFix(f);
    setApples(5);
  };
  return (
    <section className="loop" aria-labelledby="looph">
      <div>
        <h2 id="looph">Try a lesson in twenty seconds</h2>
        <p>You don't need to know any code for this one.</p>
        <ol className="loopsteps l-py">
          {STEPS.map(([n, t], i) => (
            <li key={n} aria-current={i === step ? 'step' : undefined} className={i < step ? 'past' : ''}>
              <b>{n}</b>
              <span>{t}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="loopcard l-py">
        <div className="loopcode">
          <p>
            {step === 3 ? (
              'Tomorrow, one quick question:'
            ) : (
              <>
                A program in Python that counts fruit. <code>print</code> puts something on the screen.
              </>
            )}
          </p>
          <pre>
            <Code text={code} />
          </pre>
        </div>
        <div className="loopplay" key={step} aria-live="polite">
          {step === 0 && (
            <>
              <h3>What appears on the screen?</h3>
              <div className="opts3">
                {['8', shows(5, 'none'), 'An error'].map((o) => (
                  <button
                    key={o}
                    type="button"
                    className="quiet"
                    onClick={() => {
                      setGuess(o);
                      setStep(1);
                    }}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </>
          )}
          {step === 1 && (
            <>
              <h3>
                {guess === out ? "You're right, it's" : guess === '8' ? "It's not 8, it's" : "No error. It's"} {out}
              </h3>
              <p className="joined" aria-hidden="true">
                <kbd>5</kbd>
                <kbd>3</kbd>
              </p>
              <p>
                The quotes are why. Anything between quotes is text, even a number. Adding text puts one piece after the other, so 5 and 3
                stand side by side.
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
                <button type="button" className="quiet" aria-pressed={fix === 'answer'} onClick={() => pick('answer')}>
                  Print 8 instead
                </button>
                <button type="button" className="quiet" aria-pressed={fix === 'quotes'} onClick={() => pick('quotes')}>
                  Take the quotes away
                </button>
              </div>
              {fix !== 'none' && (
                <>
                  <p className="loopout">
                    <span>
                      With {apples} apples it shows <b>{out}</b>
                    </span>
                    <button type="button" className="quiet" onClick={() => setApples(apples < 9 ? apples + 1 : 5)}>
                      {apples < 9 ? 'Add an apple' : 'Back to 5'}
                    </button>
                  </p>
                  <p>
                    {fix === 'answer'
                      ? apples === 5
                        ? 'That looks right. Add an apple and see if it still is.'
                        : `Still 8, and there are ${apples + 3} now. This program never looks at your fruit.`
                      : apples === 5
                        ? 'Without quotes they are numbers, so they get added up. Add an apple to be sure.'
                        : 'Right again. It works for any number of apples.'}
                  </p>
                  {fix === 'quotes' && (
                    <button type="button" onClick={() => setStep(3)}>
                      Now remember it
                    </button>
                  )}
                </>
              )}
            </>
          )}
          {step === 3 && !again && (
            <>
              <h3>What appears this time?</h3>
              <div className="opts3">
                {['4', later.shows].map((o) => (
                  <button key={o} type="button" className="quiet" onClick={() => setAgain(o)}>
                    {o}
                  </button>
                ))}
              </div>
            </>
          )}
          {step === 3 && again && (
            <>
              <h3>
                {again === later.shows ? `Yes, ${later.shows}. You remembered the quotes` : `It's ${later.shows}. Look at the quotes`}
              </h3>
              <p>
                {again === later.shows
                  ? `Each time you know it, it stays away longer: about ${GAPS[0]} days, then ${GAPS[1]}, then ${GAPS[2]}.`
                  : 'Both 2s are text, so they stand side by side. When you miss one, it comes back sooner.'}
              </p>
              <p>A real lesson goes the same way, only longer.</p>
              <div className="row">
                <button type="button" onClick={begin}>
                  Write your first program
                </button>
                <button
                  type="button"
                  className="quiet"
                  onClick={() => {
                    setStep(0);
                    setAgain(undefined);
                    pick('none');
                  }}
                >
                  Start over
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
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
          All {idx.projects.filter((p) => p.kind !== 'challenge').length} projects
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
