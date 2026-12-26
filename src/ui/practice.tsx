/** Practice: problems, interface challenges, spaced review and mock interviews. */
import { Player } from './player.tsx';
import { useEffect, useState } from 'react';
import { dayKey } from '../engine/dates.ts';
import { due, interleave, KM, Rating, type Grade } from '../engine/progress.ts';
import { LANG_NAME, type Lang, type Problem, type QuizStep, type Step } from '../engine/types.ts';
import { run, stop } from '../run/client.ts';
import { starter } from '../run/harness.ts';
import type { RunResult } from '../run/protocol.ts';
import { askTutor, clean, CopyButton, Html, Inline, Output, Progress, Tracer } from './bits.tsx';
import { QuizCard } from './blocks.tsx';
import { Editor } from './editor.tsx';
import { Icon } from './icons.tsx';
import { Failed, Head, LEVEL, Loading, Mark, Missing, Report, Seg, Tabs, useTitle, type X, Shot, LINE } from './shared.tsx';
import {
  addCards,
  loadCards,
  gain,
  get,
  go,
  loadLesson,
  loadProblem,
  rate,
  set,
  setCode,
  setProblem,
  setSettings,
  useDraft,
  useLoad,
  useStore,
} from './store.tsx';
import { toast } from './toast.tsx';

export const TABS: [string, string][] = [
  ['/problems', 'Problems'],
  ['/screens', 'Screens to build'],
  ['/review', 'Review'],
  ['/interview', 'Mock interview'],
];
export interface Session {
  id: string;
  end: number;
  mins: number;
}
export function Problems({ idx }: X) {
  useTitle('Problems');
  const st = useStore((s) => s.problems),
    [f, setF] = useDraft<{ pat: string; lvl: number; open: boolean }>('filters/problems', { pat: '', lvl: 0, open: false }),
    pats = [...new Set(idx.problems.map((p) => p.pattern))].sort(),
    solved = idx.problems.filter((p) => st[p.id]?.solved).length;
  const list = idx.problems
    .filter((p) => (!f.pat || p.pattern === f.pat) && (!f.lvl || p.level === f.lvl) && (!f.open || !st[p.id]?.solved))
    .sort((a, b) => a.level - b.level || a.title.localeCompare(b.title));
  const surprise = () => {
    const c = idx.problems.filter((p) => !st[p.id]?.solved),
      from = c.length ? c : idx.problems;
    go(`/problem/${from[Math.floor(Math.random() * from.length)].id}`);
  };
  return (
    <div className="page">
      <Head
        title="Practice"
        side={
          <button className="quiet" onClick={surprise}>
            Pick one for me
          </button>
        }
      >
        {solved} of {idx.problems.length} problems solved. Use Python, JavaScript, TypeScript, Go or C++.
      </Head>
      <Tabs now="/problems" list={TABS} />
      <div className="filters">
        <Seg
          label="Difficulty"
          value={f.lvl}
          options={[
            [0, 'All'],
            [1, 'Easy'],
            [2, 'Medium'],
            [3, 'Hard'],
          ]}
          set={(lvl) => setF({ ...f, lvl })}
        />
        <label>
          Pattern
          <select value={f.pat} onChange={(e) => setF({ ...f, pat: e.target.value })}>
            <option value="">Any, hidden in the list</option>
            {pats.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={f.open} onChange={(e) => setF({ ...f, open: e.target.checked })} />
          Only unsolved
        </label>
      </div>
      <ul className="rows ticks">
        {list.map((p) => (
          <li key={p.id}>
            <a href={`#/problem/${p.id}`}>
              <i
                className={`tick ${st[p.id]?.solved ? (st[p.id].unaided ? 'full' : 'half') : ''}`}
                role="img"
                aria-label={st[p.id]?.solved ? (st[p.id].unaided ? 'solved without help' : 'solved with help') : 'not solved'}
              />
              <span className="what">
                <b>{p.title}</b>
              </span>
              <em className={`lv${p.level}`}>{LEVEL[p.level]}</em>
            </a>
          </li>
        ))}
      </ul>
      {!list.length && (
        <p>
          No problem matches.{' '}
          <button className="link" onClick={() => setF(null)}>
            Clear the filters
          </button>
        </p>
      )}
      <p className="quietnote">Patterns are hidden in the list on purpose. In an interview, spotting the pattern is half the work.</p>
    </div>
  );
}
/** Front-end interview questions: one screen each. */
export function Screens({ idx }: X) {
  useTitle('Screens to build');
  const st = useStore((s) => s.projects),
    all = idx.projects.filter((p) => p.kind === 'challenge').sort((a, b) => a.level - b.level || a.title.localeCompare(b.title)),
    n = all.filter((p) => st[p.id]?.done).length;
  return (
    <div className="page">
      <Head title="Practice">
        {n} of {all.length} screens built. These are the small interfaces that front-end interviews ask for, and products always need.
      </Head>
      <Tabs now="/screens" list={TABS} />
      <ul className="projects small">
        {all.map((p) => (
          <li key={p.id} className={`l-${p.line}`}>
            <a href={`#/project/${p.id}`}>
              <Shot p={p} />
              <small>
                {LINE(idx, p.line).name}
                <i className={`lv${p.level}`}>{LEVEL[p.level]}</i>
              </small>
              <b>{p.title}</b>
              <span>{p.pitch}</span>
              {st[p.id] && (
                <em className={st[p.id].done ? 'good' : ''}>
                  {st[p.id].done ? (
                    <>
                      <Icon n="check" s={16} />
                      Built
                    </>
                  ) : (
                    'Started'
                  )}
                </em>
              )}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
const short = (v: unknown, n = 220) => {
  const s = JSON.stringify(v) ?? 'null';
  return s.length > n ? s.slice(0, n) + ' …' : s;
};
const inputs = (p: Problem, c: unknown[]) =>
  p.sig.kind === 'fn'
    ? p.sig.args.map((a, i) => `${a.name} = ${short(c[i])}`).join('\n')
    : (c as unknown[][])
        .map(
          (o) =>
            `${o[0]}(${o
              .slice(1)
              .map((x) => JSON.stringify(x))
              .join(', ')})`,
        )
        .join('\n');

export function ProblemPage({ idx, id, interview, onSolved }: X & { id: string; interview?: boolean; onSolved?: () => void }) {
  useTitle(interview ? 'Mock interview' : idx.problems.find((x) => x.id === id)?.title);
  const { data: p, error, retry } = useLoad(() => loadProblem(id), 'p' + id),
    meta = idx.problems.find((x) => x.id === id);
  const st = useStore((s) => s.problems[id]),
    pref = useStore((s) => s.settings.lang),
    lang: Lang = pref === 'sql' ? 'py' : pref,
    key = `${id}@${lang}`,
    saved = useStore((s) => s.code[key]);
  const [r, setR] = useState<RunResult | null>(null),
    [busy, setBusy] = useState(false),
    [prog, setProg] = useState<{ msg: string; frac?: number } | null>(null),
    [tab, setTab] = useState<'read' | 'code'>('read'),
    [line, setLine] = useState<number>(),
    [pick, setPick] = useState<string | null>(null),
    [trace, setTrace] = useState(false),
    [sol, setSol] = useState(false),
    [pat, setPat] = useState(false);
  useEffect(() => {
    setR(null);
    setTab('read');
    setPick(null);
    setSol(false);
    setPat(false);
    setTrace(false);
  }, [id]);
  if (error) return error === 'missing' || !meta ? <Missing what="problem" /> : <Failed retry={retry} />;
  if (!p || !meta) return meta ? <Loading /> : <Missing what="problem" />;
  const code = saved ?? starter(p.sig, lang),
    hints = interview ? 0 : (st?.hints ?? 0);
  const go2 = async (kind: 'examples' | 'all' | 'trace') => {
    setBusy(true);
    setR(null);
    setTrace(false);
    setLine(undefined);
    setTab('code');
    const cases = kind === 'examples' ? p.cases.slice(0, p.examples.length) : p.cases;
    const x = await run(
      { lang, code, problem: { sig: p.sig, cmp: p.cmp, cases }, ...(kind === 'trace' ? { traceCase: 0 } : {}) } as Parameters<
        typeof run
      >[0],
      (msg, frac) => setProg({ msg, frac }),
    );
    setBusy(false);
    setProg(null);
    setR(x);
    setLine(x.error?.line);
    if (kind === 'trace') {
      if (x.trace?.length) setTrace(true);
      return;
    }
    const ok = !x.error && x.cases?.length === cases.length && x.cases.every((c) => c.ok);
    if (kind !== 'all') return;
    const first = ok && !get().problems[id]?.solved;
    setProblem(id, (s) => ({
      ...s,
      attempts: s.attempts + 1,
      lang,
      ...(first ? { solved: dayKey(), unaided: !s.hints && !s.peeked } : {}),
    }));
    if (first) {
      gain(get().problems[id].peeked ? 0 : KM.problem[p.level]);
      addCards([`p:${id}`]);
    }
    if (ok) onSolved?.();
  };
  const bad = r?.cases?.find((c) => !c.ok),
    good = r?.cases?.filter((c) => c.ok).length ?? 0,
    total = r?.cases
      ? r.cases.length === p.examples.length && p.cases.length > p.examples.length && !r.error
        ? p.examples.length
        : p.cases.length
      : 0,
    won = !!r && !r.error && r.cases?.length === p.cases.length && !bad,
    done = !!st?.solved;
  return (
    <div className={`problem ${tab}`}>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'read'} onClick={() => setTab('read')}>
          Problem
        </button>
        <button role="tab" aria-selected={tab === 'code'} onClick={() => setTab('code')}>
          Code
        </button>
      </div>
      <section className="read">
        <div className="titleline">
          <h1>{p.title}</h1>
          {!interview && <Mark id={`p:${id}`} what="problem" />}
        </div>
        <p className={`lv${p.level}`}>
          {LEVEL[p.level]}
          {done && <span className="hintline">, solved {st!.unaided ? 'without help' : 'with help'}</span>}
        </p>
        <Html html={p.statement} />
        {p.examples.map((e, i) => (
          <div key={i} className="example">
            <h2 className="s">Example {i + 1}</h2>
            <pre>{inputs(p, e.in)}</pre>
            <p>
              gives <code>{short(e.out)}</code>
            </p>
            {e.note && <p className="hintline">{e.note}</p>}
          </div>
        ))}
        {p.limits.length > 0 && (
          <>
            <h2 className="s">Limits</h2>
            <ul>
              {p.limits.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </>
        )}
        {!interview && (
          <>
            <div className="row">
              {hints < p.hints.length && !done && (
                <button className="quiet" onClick={() => setProblem(id, (s) => ({ ...s, hints: hints + 1 }))}>
                  {hints ? 'Another hint' : 'Hint'}
                </button>
              )}
              {!pat && !done && (
                <button className="quiet" onClick={() => setPat(true)}>
                  Which pattern is it?
                </button>
              )}
            </div>
            {(pat || done) && (
              <p>
                Pattern: <b>{p.pattern}</b>
                {p.lesson && (
                  <>
                    . <a href={`#/learn/${p.lesson}`}>Go to the lesson</a>
                  </>
                )}
              </p>
            )}
            {hints > 0 && (
              <ol className="hints">
                {p.hints.slice(0, hints).map((h, i) => (
                  <li key={i}>
                    <Html html={h} />
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
        {done && !interview && (
          <div className="after">
            {pick === null ? (
              <>
                <h2>How does your solution grow?</h2>
                <p>Say it before you look: what's the best possible running time?</p>
                <div className="opts">
                  {[...p.timeOptions].sort().map((o) => (
                    <button key={o} className="opt" onClick={() => setPick(o)}>
                      {o}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className={pick === p.time ? 'good' : 'badtext'}>
                  <b>{pick === p.time ? 'Right.' : `Not quite.`}</b> Time {p.time}, extra space {p.space}.
                </p>
                <h2>The idea</h2>
                <Html html={p.approach} />
                {p.show && <Player s={p.show} />}
                <h3>Easy to get wrong</h3>
                <Html html={p.pitfalls} />
                {p.followups.length > 0 && (
                  <>
                    <h3>What an interviewer asks next</h3>
                    {p.followups.map((f) => (
                      <details key={f.q}>
                        <summary>{f.q}</summary>
                        <Html html={f.a} />
                      </details>
                    ))}
                  </>
                )}
                {sol ? (
                  <>
                    <h3>Our solution (Python)</h3>
                    <pre className="code">
                      <code>{p.solution}</code>
                    </pre>
                  </>
                ) : (
                  <button className="quiet" onClick={() => setSol(true)}>
                    Compare with our solution
                  </button>
                )}
              </>
            )}
          </div>
        )}
        {!done && !interview && (st?.attempts ?? 0) >= 3 && hints >= p.hints.length && (
          <div className="after">
            {sol ? (
              <>
                <h3>The idea</h3>
                <Html html={p.approach} />
                {p.show && <Player s={p.show} />}
                <pre className="code">
                  <code>{p.solution}</code>
                </pre>
                <p className="tip">Now close this and write it from memory. It will come back for review.</p>
              </>
            ) : (
              <button
                className="quiet"
                onClick={() => {
                  setSol(true);
                  setProblem(id, (s) => ({ ...s, peeked: true }));
                }}
              >
                Show the solution
              </button>
            )}
          </div>
        )}
        {!interview && <Report title={p.title} id={`problem/${id}`} />}
      </section>
      <section className="write">
        <div className="row bar">
          <label>
            Language{' '}
            <select
              value={lang}
              onChange={(e) => {
                setSettings({ lang: e.target.value as Lang });
                setR(null);
              }}
            >
              {(['py', 'js', 'ts', 'go', 'cpp'] as Lang[]).map((l) => (
                <option key={l} value={l}>
                  {LANG_NAME[l]}
                </option>
              ))}
            </select>
          </label>
          {saved !== undefined && (
            <button
              className="quiet"
              onClick={() => {
                const was = saved;
                setCode(key, null);
                setR(null);
                toast('Back to an empty solution.', () => setCode(key, was));
              }}
            >
              Reset
            </button>
          )}
        </div>
        <Editor
          lang={lang}
          value={code}
          onChange={(v) => setCode(key, v)}
          onRun={() => go2('all')}
          line={line}
          label={`${LANG_NAME[lang]} solution for ${p.title}`}
        />
        <div className="row">
          {busy ? (
            <button className="stop" onClick={() => stop(lang)}>
              Stop
            </button>
          ) : (
            <button onClick={() => go2('all')}>Submit</button>
          )}
          <button className="quiet" disabled={busy} onClick={() => go2('examples')}>
            Run the examples
          </button>
          {lang === 'py' && !interview && (
            <button className="quiet" disabled={busy} onClick={() => go2('trace')}>
              Step through example 1
            </button>
          )}
        </div>
        {busy && <Progress p={prog ?? { msg: 'Running' }} />}
        {trace && r?.trace ? (
          <Tracer frames={r.trace} stdout={r.stdout} onLine={setLine} close={() => setTrace(false)} />
        ) : (
          r && (
            <div aria-live="polite">
              {(r.error || r.stdout) && <Output r={{ ...r, stdout: r.stdout.slice(0, 3000) }} lang={lang} />}
              {r.cases && !r.error && (
                <p className={bad ? 'badtext verdict' : 'good verdict'}>
                  <b>{won ? 'Accepted.' : bad ? `Test ${bad.i + 1} fails.` : 'The examples pass.'}</b>{' '}
                  {won
                    ? `All ${total} tests, slowest ${Math.max(...r.cases.map((c) => c.ms ?? 0)).toFixed(1)} ms.`
                    : bad
                      ? `${good} of ${r.cases.length} passed.`
                      : 'Submit to run the hidden tests.'}
                </p>
              )}
              {bad && (
                <div className="example">
                  <pre>{inputs(p, p.cases[bad.i].in)}</pre>
                  <dl>
                    <dt>Yours</dt>
                    <dd>
                      <code>{bad.error ?? short(bad.got)}</code>
                    </dd>
                    <dt>Expected</dt>
                    <dd>
                      <code>{short(p.cases[bad.i].out)}</code>
                    </dd>
                  </dl>
                </div>
              )}
              {(bad || r.error) && !interview && (
                <CopyButton
                  text={() =>
                    askTutor(
                      `${p.title}. ${new DOMParser().parseFromString(p.statement, 'text/html').body.textContent}`,
                      lang,
                      code,
                      r.error?.message ??
                        `For ${inputs(p, p.cases[bad!.i].in)} I get ${bad!.error ?? short(bad!.got)}, expected ${short(p.cases[bad!.i].out)}`,
                    )
                  }
                >
                  Copy a question for an AI tutor
                </CopyButton>
              )}
              {won && !interview && (
                <button
                  onClick={() => {
                    setTab('read');
                    setTimeout(() => document.querySelector('.after')?.scrollIntoView({ behavior: 'smooth' }), 50);
                  }}
                >
                  What to take from this
                </button>
              )}
            </div>
          )
        )}
      </section>
    </div>
  );
}

export function Review({ idx }: X) {
  const [queue, setQueue] = useState(() => interleave(due(get(), new Date())).slice(0, 25)),
    [i, setI] = useState(0),
    [score, setScore] = useState({ good: 0, miss: 0 }),
    id = queue[i],
    total = Object.keys(get().cards).length;
  const answer = (g: Grade) => {
    rate(id, g);
    if (g !== Rating.Again) gain(KM.recall);
    setScore((s) => (g === Rating.Again ? { ...s, miss: s.miss + 1 } : { ...s, good: s.good + 1 }));
    setI(i + 1);
    scrollTo(0, 0);
  };
  if (!queue.length)
    return (
      <div className="page narrow">
        <Head title="Review" />
        <Tabs now="/review" list={TABS} />
        <p>
          {total
            ? "Nothing is due right now. Cards come back just before you'd forget them, so an empty list means it's working."
            : 'Finish a lesson, and its key points will come back here from tomorrow.'}
        </p>
        <a className="btn" href="#/">
          Today's plan
        </a>
      </div>
    );
  if (!id) {
    const more = due(get(), new Date()).length;
    return (
      <div className="page narrow">
        <h1>Review done</h1>
        <p>
          You remembered {score.good} of {score.good + score.miss}. {score.miss ? 'The ones you missed come back sooner.' : ''}
        </p>
        <div className="row">
          {more > 0 && (
            <button
              onClick={() => {
                setQueue(interleave(due(get(), new Date())).slice(0, 25));
                setI(0);
                setScore({ good: 0, miss: 0 });
              }}
            >
              {more} more
            </button>
          )}
          <a className="btn" href="#/">
            Today's plan
          </a>
        </div>
      </div>
    );
  }
  return (
    <div className="page narrow review">
      <h1 className="sr">Review</h1>
      <div
        className="lbar"
        role="progressbar"
        aria-valuenow={i}
        aria-valuemin={0}
        aria-valuemax={queue.length}
        aria-label="Review progress"
      >
        <i style={{ '--p': i / queue.length } as React.CSSProperties} />
      </div>
      <p className="hintline">
        {i + 1} of {queue.length}
      </p>
      <ReviewItem key={id + i} idx={idx} id={id} answer={answer} />
    </div>
  );
}
function ReviewItem({ idx, id, answer }: X & { id: string; answer: (g: Grade) => void }) {
  const [show, setShow] = useState(false),
    [ok, setOk] = useState<boolean | null>(null),
    [v, setV] = useState(''),
    kind = id.startsWith('p:') ? 'p' : /#c\d/.test(id) ? 'c' : 's',
    known = idx.cards.some((c) => c.id === id),
    src = idx.lessons.find((l) => l.id === (kind === 'p' ? '' : id.split('#')[0]));
  const { data, error } = useLoad<unknown>(
    () =>
      kind === 'p'
        ? loadProblem(id.slice(2))
        : kind === 's'
          ? loadLesson(id.split('#')[0]).then((l) => l.steps.find((s) => s.id === id))
          : loadCards().then((c) => c[id]),
    id,
  );
  const drop = () => {
    set((s) => {
      const c = { ...s.cards };
      delete c[id];
      return { ...s, cards: c };
    });
    answer(Rating.Good);
  };
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).matches('input,textarea')) return;
      if (!show && e.key === ' ' && kind !== 's') {
        e.preventDefault();
        setShow(true);
      } else if (show && kind !== 's' && '1234'.includes(e.key))
        answer(([Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] as Grade[])[+e.key - 1]);
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, [show]);
  if (error || (kind === 'c' && !known))
    return (
      <>
        <p>This card's lesson has changed, so it's no longer needed.</p>
        <button onClick={drop}>Remove it</button>
      </>
    );
  if (!data) return <Loading />;
  const buttons = (
      <div className="grades">
        {(
          [
            [Rating.Again, 'Forgot'],
            [Rating.Hard, 'Hard'],
            [Rating.Good, 'Got it'],
            [Rating.Easy, 'Easy'],
          ] as [Grade, string][]
        ).map(([g, t], k) => (
          <button key={g} className={k === 0 ? 'quiet' : ''} onClick={() => answer(g)}>
            {t}
            <small>{k + 1}</small>
          </button>
        ))}
      </div>
    ),
    from = src && (
      <p className="hintline">
        From <a href={`#/learn/${src.id}`}>{src.title}</a>
      </p>
    );
  if (kind === 'c')
    return (
      <div className="flash">
        <div className="front">
          <Inline html={(data as [string, string])[0]} />
        </div>
        {show ? (
          <>
            <div className="back">
              <Inline html={(data as [string, string])[1]} />
            </div>
            {buttons}
          </>
        ) : (
          <>
            <p className="hintline">Say the answer, out loud if you can.</p>
            <button className="big" onClick={() => setShow(true)}>
              Show the answer
            </button>
          </>
        )}
        {from}
      </div>
    );
  if (kind === 'p') {
    const p = data as Problem;
    return (
      <div className="flash">
        <h2>{p.title}</h2>
        <Html html={p.statement} />
        {show ? (
          <>
            <h3>The idea</h3>
            <Html html={p.approach} />
            <p>
              {p.time} time, {p.space} space. <a href={`#/problem/${p.id}`}>Solve it again</a>
            </p>
            {buttons}
          </>
        ) : (
          <>
            <p>
              <b>Which pattern, and why? What's the running time?</b> Say it before you look.
            </p>
            <button className="big" onClick={() => setShow(true)}>
              Compare
            </button>
          </>
        )}
      </div>
    );
  }
  const s = data as Step | undefined;
  if (!s || (s.t !== 'quiz' && s.t !== 'predict'))
    return (
      <>
        <p>This question's lesson has changed.</p>
        <button onClick={drop}>Remove it</button>
      </>
    );
  const next = ok !== null && (
    <button className="big" onClick={() => answer(ok ? Rating.Good : Rating.Again)}>
      Next
    </button>
  );
  if (s.t === 'quiz')
    return (
      <div className="flash">
        <QuizCard s={s as QuizStep} fresh onAnswer={setOk} />
        {next}
        {from}
      </div>
    );
  return (
    <div className="flash">
      <h3>{s.ask}</h3>
      <Html html={s.html} />
      {ok === null ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setOk(clean(v).replace(/\s+/g, ' ') === clean(s.output).replace(/\s+/g, ' '));
          }}
        >
          {s.options ? (
            <div className="opts">
              {s.options.map((o) => (
                <button key={o} type="button" className="opt" onClick={() => setOk(clean(o) === clean(s.output))}>
                  <pre>{o}</pre>
                </button>
              ))}
            </div>
          ) : (
            <>
              <textarea
                rows={3}
                value={v}
                onChange={(e) => setV(e.target.value)}
                aria-label="Your prediction"
                autoCapitalize="off"
                spellCheck={false}
              />
              <button>Check</button>
            </>
          )}
        </form>
      ) : (
        <>
          <p className={ok ? 'good' : 'badtext'}>
            <b>{ok ? 'Right.' : 'It shows:'}</b>
          </p>
          <pre className="stdout">{s.output || '(nothing)'}</pre>
          <Html html={s.why} />
          {next}
        </>
      )}
      {from}
    </div>
  );
}

const RUBRIC = [
  'I asked about edge cases before coding',
  'I said the plan and its running time first',
  'I kept talking while I typed',
  'I tested by hand before submitting',
  'I finished with a working solution',
];
export function Interview({ idx }: X) {
  const [on, setOn] = useDraft<Session | null>('interview', null),
    [mins, setMins] = useState(35),
    [lvl, setLvl] = useState(2),
    [now, setNow] = useState(Date.now()),
    [over, setOver] = useDraft('interview/over', false),
    [solved, setSolved] = useDraft('interview/solved', false),
    [ticks, setTicks] = useState<Set<number>>(new Set()),
    past = useStore((s) => s.interviews);
  useEffect(() => {
    if (!on || over) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [on, over]);
  const left = on ? Math.max(0, on.end - now) : 0,
    gone = on ? on.mins * 60000 - left : 0,
    stage = !on ? 0 : gone < on.mins * 9000 ? 0 : gone < on.mins * 18000 ? 1 : gone < on.mins * 48000 ? 2 : 3;
  const begin = () => {
    const st = get().problems,
      c = idx.problems.filter((p) => p.level === lvl),
      f = c.filter((p) => !st[p.id]?.solved),
      p = (f.length ? f : c)[Math.floor(Math.random() * (f.length || c.length))];
    setOn({ id: p.id, end: Date.now() + mins * 60000, mins });
    setNow(Date.now());
    setOver(false);
    setSolved(false);
    setTicks(new Set());
  };
  if (!on)
    return (
      <div className="page narrow">
        <Head title="Mock interview" />
        <Tabs now="/interview" list={TABS} />
        <p>
          You get an unseen problem and a clock. Talk out loud as if someone were listening. That part feels silly, and it's what helps
          most.
        </p>
        <div className="paceset setup">
          <span>
            <span className="lbl">Length</span>
            <Seg
              label="Length"
              value={mins}
              options={[
                [20, '20 min'],
                [35, '35 min'],
                [45, '45 min'],
              ]}
              set={setMins}
            />
          </span>
          <span>
            <span className="lbl">Difficulty</span>
            <Seg
              label="Difficulty"
              value={lvl}
              options={[
                [1, 'Easy'],
                [2, 'Medium'],
                [3, 'Hard'],
              ]}
              set={setLvl}
            />
          </span>
        </div>
        <div className="row">
          <button className="big" onClick={begin}>
            Start the clock
          </button>
        </div>
        {past.length > 0 && (
          <>
            <h2>Earlier interviews</h2>
            <ul className="plain">
              {[...past]
                .reverse()
                .slice(0, 10)
                .map((x) => (
                  <li key={x.at}>
                    {x.at.slice(0, 10)}: {idx.problems.find((p) => p.id === x.problem)?.title ?? x.problem}, {x.score} of 5
                  </li>
                ))}
            </ul>
          </>
        )}
      </div>
    );
  if (over)
    return (
      <div className="page narrow">
        <h1>How did it go?</h1>
        <p>Be honest. Nobody else sees this.</p>
        <ul className="rubric">
          {RUBRIC.map((t, i) => (
            <li key={t}>
              <label>
                <input
                  type="checkbox"
                  checked={i === 4 ? solved : ticks.has(i)}
                  disabled={i === 4}
                  onChange={() => {
                    const n = new Set(ticks);
                    if (n.has(i)) n.delete(i);
                    else n.add(i);
                    setTicks(n);
                  }}
                />
                {t}
              </label>
            </li>
          ))}
        </ul>
        <div className="row">
          <button
            onClick={() => {
              const sc = ticks.size + (solved ? 1 : 0);
              set((s) => ({
                ...s,
                interviews: [...s.interviews, { at: new Date().toISOString(), problem: on.id, mins: on.mins, score: sc, solved }],
              }));
              gain(KM.interview);
              setOn(null);
              setOver(null);
              setSolved(null);
              go(`/problem/${on.id}`);
            }}
          >
            Save, and see the explanation
          </button>
        </div>
      </div>
    );
  return (
    <div className="interview">
      <div className="clock" role="timer">
        <b className={left < 300000 ? 'badtext' : ''}>
          {Math.floor(left / 60000)}:{String(Math.floor(left / 1000) % 60).padStart(2, '0')}
        </b>
        <span>
          {
            [
              'Restate it, ask about edge cases, and work a small example.',
              'Say the brute force, then a better idea, with its running time.',
              'Write it, and keep talking.',
              'Test by hand, then submit.',
            ][stage]
          }
        </span>
        <button className="quiet" onClick={() => setOver(true)}>
          {solved ? 'Finish' : 'End interview'}
        </button>
      </div>
      {left === 0 && <p className="tip">Time's up. You can finish your thought, then end the interview.</p>}
      <ProblemPage idx={idx} id={on.id} interview onSolved={() => setSolved(true)} />
    </div>
  );
}
