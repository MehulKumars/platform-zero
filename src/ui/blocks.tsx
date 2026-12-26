import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type {
  AskStep,
  ChatStep,
  CodeStep,
  DesignStep,
  FillStep,
  NoteStep,
  OpenStep,
  OrderStep,
  PredictStep,
  QuizStep,
  ShowStep,
  SimStep,
  Step,
  TermStep,
} from '../engine/types.ts';
import { LANG_NAME, QUIET } from '../engine/types.ts';
import { fillBlanks } from '../engine/parse.ts';
import { KM } from '../engine/progress.ts';
import { shown, type RunResult } from '../run/protocol.ts';
import { run, stop } from '../run/client.ts';
import { Shell } from '../sims/shell.ts';
import {
  askTutor,
  Checks,
  clean,
  CopyButton,
  Html,
  Inline,
  Output,
  Progress,
  seedTables,
  shuffle,
  testsFor,
  Tracer,
  useFocusOn,
  Ticks,
} from './bits.tsx';
import { Editor } from './editor.tsx';
import { Icon } from './icons.tsx';
import { DesignLab } from './designlab.tsx';
import { Anatomy, Flow, Nest, Pic, See, Words } from './figures.tsx';
import { Player } from './player.tsx';
import { SIM } from './sims.tsx';
import { gain, get, setCode, setStep, useDraft, useStore } from './store.tsx';
import { toast } from './toast.tsx';
import { Menu } from './workshop.tsx';
import { DemoBlock, InspectBlock, SortBlock, SpotBlock, StudioBlock, WebBlock } from './webblocks.tsx';

export const useSt = (id: string) => useStore((s) => s.steps[id]);
/** Records an attempt. Points are given once, for the first success, and only if the answer wasn't shown. */
export function attempt(id: string, ok: boolean, km: number) {
  const was = get().steps[id];
  setStep(id, (s) => ({ ...s, tries: s.tries + 1, ok: s.ok || ok, first: s.first ?? ok }));
  if (ok && !was?.ok && !was?.peeked) gain(km);
}
export const Why = ({ html, ok }: { html: string; ok?: boolean }) => (
  <div className={`why ${ok === undefined ? '' : ok ? 'right' : 'wrong'}`}>
    {ok !== undefined && <b>{ok ? 'Right.' : 'Not this time.'}</b>}
    <Html html={html} />
  </div>
);

function Predict({ s }: { s: PredictStep }) {
  const st = useSt(s.id),
    done = !!st;
  const [v, setV] = useState(''),
    [r, setR] = useState<RunResult | null>(null),
    [busy, setBusy] = useState(false);
  const [walk, setWalk] = useState(false);
  const opts = useMemo(() => (s.options ? shuffle(s.options, s.id) : null), [s]);
  const answer = (a: string) => {
    setV(a);
    attempt(s.id, clean(a).replace(/\s+/g, ' ') === clean(s.output).replace(/\s+/g, ' '), KM.quiz);
  };
  const real = async () => {
    setBusy(true);
    setR(await run({ lang: s.lang, code: s.code }));
    setBusy(false);
  };
  return (
    <div className="block predict">
      <h2 className="t">{s.ask}</h2>
      <Html html={s.html} />
      {!done ? (
        opts ? (
          <div className={`opts ${opts.every((o) => o.length < 60 && !o.split('\n').some((l) => l.length > 18)) ? 'side' : ''}`}>
            {opts.map((o) => (
              <button key={o} className="opt" onClick={() => answer(o)}>
                <pre>{o}</pre>
              </button>
            ))}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (v.trim()) answer(v);
            }}
          >
            <textarea
              rows={Math.min(6, s.output.split('\n').length)}
              value={v}
              onChange={(e) => setV(e.target.value)}
              placeholder="Type exactly what you expect to see"
              aria-label="Your prediction"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
            />
            <div className="row">
              <button disabled={!v.trim()}>Check my prediction</button>
              <button type="button" className="quiet" onClick={() => answer('')}>
                I don't know
              </button>
            </div>
          </form>
        )
      ) : (
        <>
          <div className="compare">
            {!st.ok && v && (
              <div>
                <small>You said</small>
                <pre>{v}</pre>
              </div>
            )}
            <div>
              <small>It shows</small>
              <pre>{s.output || '(nothing)'}</pre>
            </div>
          </div>
          <Why html={s.why} ok={!!st.ok} />
          {/* A wrong guess gets the whole working straight away. A right one can ask for it. */}
          {s.walk && (walk || !st.ok) && <Player s={s.walk} bare />}
          <div className="row">
            {s.walk && st.ok && !walk && (
              <button className="quiet" onClick={() => setWalk(true)}>
                Show me why, step by step
              </button>
            )}
            <button className="quiet" onClick={real} disabled={busy}>
              {busy ? 'Running …' : 'Run it for real'}
            </button>
          </div>
          {r && <Output r={r} lang={s.lang} />}
        </>
      )}
    </div>
  );
}

export function QuizCard({ s, onAnswer, fresh }: { s: QuizStep; onAnswer: (ok: boolean) => void; fresh?: boolean }) {
  const st = useSt(s.id);
  const [sel, setSel] = useState<Set<number>>(new Set()),
    [shown, setShown] = useState(false);
  const over = shown || (!fresh && !!st);
  const opts = useMemo(
    () =>
      shuffle(
        s.options.map((o, i) => ({ ...o, i })),
        s.id + (fresh ? new Date().toDateString() : ''),
      ),
    [s],
  );
  const check = (x: Set<number>) => {
    setShown(true);
    onAnswer(s.options.every((o, i) => o.ok === x.has(i)));
  };
  return (
    <>
      <Html html={s.q} className="q" />
      {s.multi && !over && <p className="hintline">More than one is right.</p>}
      <div className="opts">
        {opts.map((o) => (
          <button
            key={o.i}
            data-i={o.i}
            disabled={over}
            aria-pressed={sel.has(o.i)}
            className={`opt ${over ? (o.ok ? 'ok' : sel.has(o.i) ? 'bad' : 'dim') : sel.has(o.i) ? 'sel' : ''}`}
            onClick={() => {
              if (!s.multi) {
                const x = new Set([o.i]);
                setSel(x);
                check(x);
              } else {
                const x = new Set(sel);
                if (x.has(o.i)) x.delete(o.i);
                else x.add(o.i);
                setSel(x);
              }
            }}
          >
            <Inline html={o.html} />
            {over && (o.ok || sel.has(o.i) || !fresh) && o.why && (
              <small>
                <Inline html={o.why} />
              </small>
            )}
          </button>
        ))}
      </div>
      {s.multi && !over && (
        <button disabled={!sel.size} onClick={() => check(sel)}>
          Check
        </button>
      )}
    </>
  );
}
const Quiz = ({ s }: { s: QuizStep }) => (
  <div className="block quiz">
    <QuizCard s={s} onAnswer={(ok) => attempt(s.id, ok, KM.quiz)} />
  </div>
);

function Fill({ s }: { s: FillStep }) {
  const st = useSt(s.id);
  const [v, setV] = useDraft<string[]>(
      s.id,
      s.blanks.map((b) => (st?.ok ? b[0] : '')),
    ),
    [r, setR] = useState<RunResult | null>(null),
    [busy, setBusy] = useState(false),
    [miss, setMiss] = useState(false);
  const go = async () => {
    setBusy(true);
    const x = await run({ lang: s.lang, code: fillBlanks(s.code, v) });
    setBusy(false);
    setR(x);
    const ok = !x.error && clean(shown(x)) === clean(s.output);
    setMiss(!ok);
    attempt(s.id, ok, KM.build);
  };
  const parts = s.code.split(/\[\[.+?\]\]/);
  return (
    <div className="block">
      <Html html={s.prompt} className="q" />
      <pre className="code fillin">
        <code>
          {parts.map((p, i) => (
            <span key={i}>
              {p}
              {i < v.length && (
                <input
                  value={v[i]}
                  size={Math.max(4, ...s.blanks[i].map((b) => b.length)) + 1}
                  onChange={(e) => setV(v.map((o, k) => (k === i ? e.target.value : o)))}
                  aria-label={`Blank ${i + 1}`}
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                />
              )}
            </span>
          ))}
        </code>
      </pre>
      <div className="row">
        <button onClick={go} disabled={busy || v.some((x) => !x.trim())}>
          {busy ? 'Running …' : 'Run it'}
        </button>
        {st && !st.ok && st.tries >= 2 && (
          <button
            className="quiet"
            onClick={() => {
              setStep(s.id, (x) => ({ ...x, peeked: true }));
              setV(s.blanks.map((b) => b[0]));
            }}
          >
            Show the answer
          </button>
        )}
      </div>
      {r && <Output r={r} lang={s.lang} />}
      {miss && !st?.ok && !r?.error && (
        <p className="badtext">
          It should print: <code>{s.output}</code>
        </p>
      )}
      {st?.ok && <Why html={s.why} ok />}
    </div>
  );
}

function Order({ s }: { s: OrderStep }) {
  const st = useSt(s.id);
  const all = useMemo(
    () =>
      shuffle(
        [...s.lines, ...s.extra].map((t, i) => ({ t, i })),
        s.id,
      ),
    [s],
  );
  const [mine, setMine] = useDraft<number[]>(s.id, st?.ok ? s.lines.map((_, i) => i) : []),
    [r, setR] = useState<RunResult | null>(null),
    [busy, setBusy] = useState(false);
  const T = (i: number) => (i < s.lines.length ? s.lines[i] : s.extra[i - s.lines.length]);
  const go = async () => {
    const code = mine.map(T).join('\n');
    const same = code === s.lines.join('\n');
    /* Sentences in order: nothing to run. */
    if (s.lang === 'text') {
      setR({ stdout: '', checks: [], ms: 0 });
      attempt(s.id, same, KM.build);
      return;
    }
    setBusy(true);
    const x = await run({ lang: s.lang, code });
    setBusy(false);
    setR(x);
    attempt(s.id, same || (!x.error && clean(shown(x)) === clean(s.output) && mine.length === s.lines.length), KM.build);
  };
  const move = (k: number, d: number) => {
    const n = [...mine];
    [n[k], n[k + d]] = [n[k + d], n[k]];
    setMine(n);
  };
  return (
    <div className={`block order ${s.lang === 'text' ? 'words-only' : ''}`}>
      <Html html={s.prompt} className="q" />
      <ol className="mine" aria-label={s.lang === 'text' ? 'Your order' : 'Your program'}>
        {mine.length === 0 && (
          <li className="empty">{s.lang === 'text' ? 'Tap the first one below.' : 'Tap lines below to build the program.'}</li>
        )}
        {mine.map((i, k) => (
          <li key={i}>
            <button className="line" onClick={() => setMine(mine.filter((x) => x !== i))} aria-label={`Remove: ${T(i)}`}>
              <code>{T(i)}</code>
            </button>
            <span>
              <button className="quiet mini" disabled={!k} onClick={() => move(k, -1)} aria-label="Move up">
                ↑
              </button>
              <button className="quiet mini" disabled={k === mine.length - 1} onClick={() => move(k, 1)} aria-label="Move down">
                ↓
              </button>
            </span>
          </li>
        ))}
      </ol>
      <div className="pool">
        {all
          .filter((x) => !mine.includes(x.i))
          .map((x) => (
            <button key={x.i} data-i={x.i} className="line" onClick={() => setMine([...mine, x.i])}>
              <code>{x.t}</code>
            </button>
          ))}
      </div>
      {s.extra.length > 0 && !st?.ok && (
        <p className="hintline">{s.lang === 'text' ? 'Not everything belongs in it.' : 'Not every line belongs in the program.'}</p>
      )}
      <div className="row">
        <button onClick={go} disabled={busy || !mine.length}>
          {s.lang === 'text' ? 'Check it' : busy ? 'Running …' : 'Run it'}
        </button>
        {st && !st.ok && st.tries >= 2 && (
          <button
            className="quiet"
            onClick={() => {
              setStep(s.id, (x) => ({ ...x, peeked: true }));
              setMine(s.lines.map((_, i) => i));
            }}
          >
            Show the order
          </button>
        )}
      </div>
      {r && s.lang !== 'text' && <Output r={r} lang={s.lang} />}
      {s.lang === 'text' && r && !st?.ok && <p className="badtext">Not yet. Which of these can't happen before another one has?</p>}
      {s.lang !== 'text' && st && !st.ok && r && !r.error && (
        <p className="badtext">
          It runs, but it should print:
          <br />
          <code>{s.output.split('\n').join(' / ')}</code>
        </p>
      )}
      {st?.ok && <Why html={s.why} ok />}
    </div>
  );
}

export function CodeBlock({
  s,
  test,
  bare,
  codeId = s.id,
  onChecked,
  tools,
  under,
}: {
  s: CodeStep;
  test?: boolean;
  bare?: boolean;
  codeId?: string;
  onChecked?: (ok: boolean) => void;
  tools?: ReactNode;
  under?: ReactNode;
}) {
  const st = useSt(s.id),
    saved = useStore((x) => x.code[codeId]);
  const code = saved ?? s.starter;
  const [r, setR] = useState<RunResult | null>(null),
    [busy, setBusy] = useState<'run' | 'check' | 'trace' | null>(null),
    [prog, setProg] = useState<{ msg: string; frac?: number } | null>(null),
    [line, setLine] = useState<number>(),
    [trace, setTrace] = useState(false),
    [sol, setSol] = useState(false),
    [mixed, setMixed] = useState(false);
  const hints = st?.hints ?? 0,
    tables = useMemo(() => (s.seed ? seedTables(s.seed) : []), [s]);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const go = async (kind: 'run' | 'check' | 'trace') => {
    setBusy(kind);
    setR(null);
    setTrace(false);
    setLine(undefined);
    const x = await run(
      {
        lang: s.lang,
        code,
        seed: s.seed,
        ...(kind === 'check' ? { tests: testsFor(s) } : {}),
        ...(kind === 'trace' ? { trace: true } : {}),
      },
      (msg, frac) => alive.current && setProg({ msg, frac }),
    );
    if (!alive.current) return;
    setBusy(null);
    setProg(null);
    setR(x);
    setLine(x.error?.line);
    if (kind === 'trace' && x.trace?.length) setTrace(true);
    if (kind === 'check') {
      const ok = !x.error && x.checks.length > 0 && x.checks.every((c) => c.ok);
      if (onChecked) onChecked(ok);
      else attempt(s.id, ok, st?.hints ? KM.code - 1 : KM.code);
    }
  };
  const failed =
    r &&
    (r.error?.message ??
      r.checks
        .filter((c) => !c.ok)
        .map((c) => `${c.label}: got ${c.got}, expected ${c.want}`)
        .join('; '));
  return (
    <div className="block codeblock">
      {!bare && <h2 className="t">{s.title}</h2>}
      {!bare && <Html html={s.prompt} />}
      {tables.length > 0 && (
        <p className="schema">
          Tables:{' '}
          {tables.map((t) => (
            <span key={t.name}>
              <b>{t.name}</b> ({t.cols})
            </span>
          ))}
        </p>
      )}
      <Editor
        lang={s.lang}
        value={code}
        onChange={(v) => setCode(codeId, v === s.starter ? null : v)}
        onRun={() => go('check')}
        line={line}
        label={`${LANG_NAME[s.lang]} editor: ${s.title}`}
      />
      <div className="row">
        {busy ? (
          <button className="stop" onClick={() => stop(s.lang)}>
            Stop
          </button>
        ) : (
          <button onClick={() => go('check')}>Check it</button>
        )}
        <button className="quiet" disabled={!!busy} onClick={() => go('run')}>
          Just run
        </button>
        {s.lang === 'py' && (
          <button className="quiet" disabled={!!busy} onClick={() => go('trace')}>
            Step through
          </button>
        )}
        {!test && hints < s.hints.length && !st?.ok && (
          <button className="quiet" onClick={() => setStep(s.id, (x) => ({ ...x, hints: hints + 1 }))}>
            {hints ? 'Another hint' : 'Hint'}
          </button>
        )}
        {tools}
        <Menu
          items={[
            ...(!test && !bare && !st?.ok && (hints >= s.hints.length || (st?.tries ?? 0) >= 2)
              ? [{ label: 'Give me the lines, mixed up', run: () => setMixed(true) }]
              : []),
            ...(saved !== undefined
              ? [
                  {
                    label: 'Start over',
                    run: () => {
                      const was = saved;
                      setCode(codeId, null);
                      setR(null);
                      setLine(undefined);
                      toast('Back to the starting code.', () => setCode(codeId, was));
                    },
                  },
                ]
              : []),
          ]}
        />
      </div>
      {busy && <Progress p={prog ?? { msg: busy === 'check' ? 'Checking' : 'Running' }} />}
      {!test && hints > 0 && (
        <ol className="hints">
          {s.hints.slice(0, hints).map((h, i) => (
            <li key={i}>
              <Html html={h} />
            </li>
          ))}
        </ol>
      )}
      {mixed && !st?.ok && (
        <Mixed
          code={s.solution}
          id={s.id}
          use={(c) => {
            setCode(codeId, c);
            setMixed(false);
            setStep(s.id, (x) => ({ ...x, hints: Math.max(x.hints ?? 0, s.hints.length) }));
          }}
          close={() => setMixed(false)}
        />
      )}
      {trace && r?.trace ? (
        <Tracer frames={r.trace} stdout={r.stdout} onLine={setLine} close={() => setTrace(false)} />
      ) : (
        r && <Output r={r} lang={s.lang} />
      )}
      {r && r.checks.length > 0 && <Checks r={r} />}
      {r && failed && !test && (
        <CopyButton
          text={() =>
            askTutor(`${s.title}. ${new DOMParser().parseFromString(s.prompt, 'text/html').body.textContent}`, s.lang, code, failed)
          }
        >
          Copy a question for an AI tutor
        </CopyButton>
      )}
      {!bare && st?.ok && <Why html={s.why || '<p>All checks pass.</p>'} ok />}
      {under}
      {!test &&
        !bare &&
        (st?.ok || (st && (st.tries >= 3 || hints >= s.hints.length))) &&
        (sol ? (
          <>
            <h3 className="s">One way to do it</h3>
            <pre className="code">
              <code>{s.solution}</code>
            </pre>
          </>
        ) : (
          <button
            className="quiet"
            onClick={() => {
              setSol(true);
              if (!st?.ok) setStep(s.id, (x) => ({ ...x, peeked: true }));
            }}
          >
            {st?.ok ? 'Compare with our solution' : 'Show the solution'}
          </button>
        ))}
      {st?.peeked && !st.ok && <p className="hintline">Now close it, and write it yourself. It'll come back for review either way.</p>}
    </div>
  );
}

/** The step between a hint and the answer: every line is there, but the order is up to you. */
function Mixed({ code, id, use, close }: { code: string; id: string; use: (c: string) => void; close: () => void }) {
  const lines = useMemo(
    () =>
      shuffle(
        code
          .split('\n')
          .map((t, i) => ({ t, i }))
          .filter((x) => x.t.trim()),
        `${id}mixed`,
      ),
    [code, id],
  );
  const [mine, setMine] = useDraft<number[]>(`${id}/mixed`, []),
    T = (i: number) => lines.find((x) => x.i === i)!.t;
  return (
    <section className="mixed" aria-label="Lines, mixed up">
      <p>Every line of one solution is here. Tap them in the order you think is right.</p>
      <ol className="mine">
        {mine.map((i) => (
          <li key={i}>
            <button className="line" onClick={() => setMine(mine.filter((x) => x !== i))} aria-label={`Remove: ${T(i)}`}>
              <code>{T(i)}</code>
            </button>
          </li>
        ))}
      </ol>
      <div className="pool">
        {lines
          .filter((x) => !mine.includes(x.i))
          .map((x) => (
            <button key={x.i} className="line" onClick={() => setMine([...mine, x.i])}>
              <code>{x.t.trimStart()}</code>
            </button>
          ))}
      </div>
      <div className="row">
        <button disabled={mine.length < lines.length} onClick={() => use(mine.map(T).join('\n'))}>
          Put it in the editor
        </button>
        <button className="quiet" onClick={close}>
          Close
        </button>
      </div>
    </section>
  );
}

function Sim({ s }: { s: SimStep }) {
  const st = useSt(s.id),
    C = SIM[s.name];
  return (
    <div className="block sim">
      <Html html={s.prompt} />
      <div className="stage">
        <C props={s.props} done={() => attempt(s.id, true, KM.build)} />
      </div>
      {st?.ok && s.why && <Why html={s.why} />}
      {!st?.ok && (
        <button className="quiet" onClick={() => setStep(s.id, (x) => ({ ...x, tries: x.tries + 1, ok: true, peeked: true }))}>
          Skip this one
        </button>
      )}
    </div>
  );
}

function Show({ s }: { s: ShowStep }) {
  const st = useSt(s.id);
  return (
    <div className="block show">
      <Html html={s.prompt} />
      <Player s={s} onEnd={() => !st?.ok && attempt(s.id, true, KM.quiz)} />
      {st?.ok && s.why && <Html html={s.why} />}
      {!st && (
        <button className="quiet" onClick={() => setStep(s.id, (x) => ({ ...x, tries: x.tries + 1, ok: true, peeked: true }))}>
          I know how this works
        </button>
      )}
    </div>
  );
}
const Note = ({ s }: { s: NoteStep }) =>
  s.kind === 'deep' ? (
    <details className="further">
      <summary>
        {s.title}
        <small>Go deeper. You can skip this the first time.</small>
      </summary>
      <Html html={s.html} className="text" />
    </details>
  ) : (
    <aside className={`fact ${s.kind === 'why' ? 'why-so' : ''}`} aria-label={s.kind === 'why' ? 'The reason' : 'The rule'}>
      <h3>{s.title}</h3>
      <Html html={s.html} className="text" />
    </aside>
  );

function Open({ s }: { s: OpenStep }) {
  const st = useSt(s.id),
    text = useStore((x) => x.notes[s.id] ?? '');
  const [ticks, setTicks] = useState<Set<number>>(new Set());
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return (
    <div className="block open">
      <h2 className="t">In your own words</h2>
      <Html html={s.prompt} />
      <textarea
        rows={6}
        value={text}
        onChange={(e) => setNote(s.id, e.target.value)}
        placeholder="Write your answer first. Only you can see it."
        aria-label="Your answer"
      />
      {!st ? (
        <div className="row">
          <button disabled={words < 12} onClick={() => attempt(s.id, true, KM.build)}>
            Compare with a model answer
          </button>
          {words < 12 && (
            <span className="hintline">
              {words ? `${12 - words} more ${12 - words === 1 ? 'word' : 'words'} to go` : 'A few sentences are enough'}
            </span>
          )}
        </div>
      ) : (
        <>
          <h3 className="s">Did your answer…</h3>
          <ul className="rubric">
            {s.rubric.map((x, i) => (
              <li key={i}>
                <label>
                  <input
                    type="checkbox"
                    checked={ticks.has(i)}
                    onChange={() => {
                      const n = new Set(ticks);
                      if (n.has(i)) n.delete(i);
                      else n.add(i);
                      setTicks(n);
                    }}
                  />
                  <Inline html={x} />
                </label>
              </li>
            ))}
          </ul>
          <h3 className="s">One good answer</h3>
          <Html html={s.model} className="model" />
        </>
      )}
    </div>
  );
}
import { set } from './store.tsx';
export const setNote = (id: string, v: string) =>
  set((s) => {
    const n = { ...s.notes };
    if (v) n[id] = v;
    else delete n[id];
    return { ...s, notes: n };
  });

const Ask = ({ s }: { s: AskStep }) => (
  <div className="block ask">
    <h2 className="t">You might be wondering</h2>
    {s.items.map((x) => (
      <details key={x.q}>
        <summary>
          <Inline html={x.q} />
        </summary>
        <Html html={x.a} />
      </details>
    ))}
  </div>
);

interface Line {
  c?: string;
  o?: string;
  at?: string;
  bad?: boolean;
  n?: string;
}
const where = (sh: Shell) =>
  sh.cwd.replace('/home/you', '~') +
  (sh.repo && (sh.cwd + '/').startsWith(sh.repo.root + '/')
    ? ` (${sh.repo.git.detached ? sh.repo.git.detached : sh.repo.git.head}${sh.repo.git.op ? `, ${sh.repo.git.op.kind}` : ''})`
    : '');
export function Terminal({
  setup,
  onChange,
  label,
  prompt = 'you',
  id,
}: {
  id: string;
  setup: string;
  onChange?: (s: Shell) => void;
  label: string;
  prompt?: string;
}) {
  const [n, setN] = useState(0),
    [past, setPast] = useDraft<({ c: string } | { p: string; t: string })[]>(id, []);
  /* The session is rebuilt by running the same commands again, so leaving the page loses nothing. */
  const [sh, old] = useMemo(() => {
    const x = new Shell(setup),
      out: Line[] = [];
    for (const e of past) {
      if ('p' in e) {
        x.write(e.p, e.t);
        out.push({ o: `Saved ${x.rel(e.p)}` });
      } else {
        const at = where(x),
          k = x.notice.length,
          r = x.exec(e.c);
        if (r.clear) out.length = 0;
        else out.push({ c: e.c, o: r.out, at, bad: !r.ok, n: x.notice.slice(k).join('\n') });
      }
    }
    return [x, out];
  }, [setup, n, id]);
  const [lines, setLines] = useState<Line[]>(old),
    [v, setV] = useState(''),
    [h, setH] = useState(-1),
    [edit, setEdit] = useState<{ p: string; t: string } | null>(null);
  const end = useRef<HTMLDivElement>(null),
    inp = useRef<HTMLInputElement>(null);
  useEffect(() => {
    onChange?.(sh);
    setLines(old);
  }, [sh]);
  useEffect(() => {
    const b = end.current?.parentElement;
    if (b) b.scrollTop = b.scrollHeight;
  }, [lines]);
  const at = where(sh);
  const exec = (c: string) => {
    const k = sh.notice.length,
      r = sh.exec(c);
    const note = sh.notice.slice(k).join('\n');
    if (r.edit) {
      setEdit({ p: r.edit, t: sh.files[r.edit] ?? '' });
    }
    setLines(r.clear ? [] : [...lines, { c, o: r.out, at, bad: !r.ok, n: note }]);
    setPast([...past, { c }]);
    setV('');
    setH(-1);
    onChange?.(sh);
  };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const k = Math.max(-1, Math.min(sh.history.length - 1, h + (e.key === 'ArrowUp' ? 1 : -1)));
      if (sh.history.length) {
        e.preventDefault();
        setH(k);
        setV(k < 0 ? '' : sh.history[sh.history.length - 1 - k]);
      }
    }
    if (e.key === 'Tab' && v) {
      const w = v.split(' ').pop()!,
        i = w.lastIndexOf('/'),
        d = i >= 0 ? w.slice(0, i + 1) : '',
        m = sh.children(sh.path(d || '.')).filter((x) => x.startsWith(w.slice(i + 1)));
      if (m.length === 1) {
        e.preventDefault();
        setV(v.slice(0, v.length - w.length) + d + m[0] + (sh.dirs.has(sh.path(d + m[0])) ? '/' : ''));
      } else if (m.length) {
        e.preventDefault();
        setLines([...lines, { o: m.join('  ') }]);
      }
    }
  };
  const save = () => {
    sh.write(edit!.p, edit!.t && !edit!.t.endsWith('\n') ? edit!.t + '\n' : edit!.t);
    setLines([...lines, { o: `Saved ${sh.rel(edit!.p)}` }]);
    setPast([...past, { p: edit!.p, t: sh.files[edit!.p] }]);
    setEdit(null);
    onChange?.(sh);
  };
  return (
    <div className="term">
      <div className="screen" onClick={() => !getSelection()?.toString() && inp.current?.focus()} role="log" aria-label={label}>
        {lines.length === 0 && <p className="hintline">Type a command, or help for the list.</p>}
        {lines.map((l, i) => (
          <div key={i}>
            {l.c !== undefined && (
              <p>
                <b>
                  {prompt} {l.at} $
                </b>{' '}
                {l.c}
              </p>
            )}
            {l.o && <pre className={l.bad ? 'badout' : ''}>{l.o}</pre>}
            {l.n && <p className="mate">{l.n}</p>}
          </div>
        ))}
        <div ref={end} />
      </div>
      {edit ? (
        <div className="edit">
          <p>
            Editing <b>{sh.rel(edit.p)}</b>
          </p>
          <textarea
            value={edit.t}
            rows={Math.max(6, edit.t.split('\n').length + 1)}
            onChange={(e) => setEdit({ ...edit, t: e.target.value })}
            aria-label="File contents"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
          />
          <div className="row">
            <button onClick={save}>Save</button>
            <button className="quiet" onClick={() => setEdit(null)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            exec(v);
          }}
        >
          <label>
            <span>{at} $</span>
            <input
              ref={inp}
              value={v}
              onChange={(e) => setV(e.target.value)}
              onKeyDown={key}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              aria-label="Command"
              enterKeyHint="send"
            />
          </label>
          <button>Enter</button>
        </form>
      )}
      {past.length > 0 && (
        <button
          className="link"
          onClick={() => {
            const was = past;
            setPast(null);
            setN(n + 1);
            toast('Back to the start.', () => {
              setPast(was);
              setTimeout(() => setN((x) => x + 1), 0);
            });
          }}
        >
          Start this over
        </button>
      )}
    </div>
  );
}
/** Draws the commits as a graph, newest on top, one column per line of work. */
export function GitGraph({ sh }: { sh: Shell }) {
  const g = sh.repo?.git;
  if (!g) return null;
  const refs = { ...g.s.refs, ...g.tracking };
  const ids = new Set(
    Object.values(refs)
      .concat(g.tip ? [g.tip] : [])
      .flatMap((x) => (g.s.commits.has(x) ? [...g.s.ancestors(x)] : [])),
  );
  if (!ids.size) return null;
  const cs = [...ids]
      .map((x) => g.s.get(x))
      .sort((a, b) => b.n - a.n)
      .slice(0, 14),
    col = new Map<string, number>();
  let lanes: (string | null)[] = [];
  for (const c of cs) {
    let k = lanes.indexOf(c.id);
    if (k < 0) {
      k = lanes.indexOf(null);
      if (k < 0) k = lanes.length;
    }
    col.set(c.id, k);
    lanes = lanes.map((x) => (x === c.id ? null : x));
    lanes[k] = null;
    c.parents.forEach((p, i) => {
      if (!lanes.includes(p)) {
        if (i === 0) lanes[k] = p;
        else {
          const f = lanes.indexOf(null);
          if (f < 0) lanes.push(p);
          else lanes[f] = p;
        }
      }
    });
  }
  const Y = (i: number) => 18 + i * 30,
    X = (c: number) => 14 + c * 20,
    w = X(Math.max(...col.values())) + 16,
    at = new Map(cs.map((c, i) => [c.id, i]));
  return (
    <div className="gitgraph" aria-label="Commit history">
      <svg width={w} height={cs.length * 30 + 6} aria-hidden="true">
        {cs.flatMap((c, i) =>
          c.parents
            .filter((p) => at.has(p))
            .map((p) => (
              <path
                key={c.id + p}
                d={`M${X(col.get(c.id)!)} ${Y(i)} C ${X(col.get(c.id)!)} ${Y(i) + 18}, ${X(col.get(p)!)} ${Y(at.get(p)!) - 18}, ${X(col.get(p)!)} ${Y(at.get(p)!)}`}
              />
            )),
        )}
        {cs.map((c, i) => (
          <circle key={c.id} cx={X(col.get(c.id)!)} cy={Y(i)} r={6} className={c.id === g.tip ? 'tip' : c.author !== 'You' ? 'mate' : ''} />
        ))}
      </svg>
      <ul>
        {cs.map((c) => (
          <li key={c.id}>
            <code>{c.id.slice(0, 4)}</code>{' '}
            {Object.entries(refs)
              .filter(([, v]) => v === c.id)
              .map(([n]) => (
                <b key={n} className={n === g.head && !g.detached ? 'head' : ''}>
                  {n}
                </b>
              ))}
            <span>{c.msg}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
function Term({ s }: { s: TermStep }) {
  const st = useSt(s.id);
  const [met, setMet] = useState<boolean[]>([]),
    [sh, setSh] = useState<Shell | null>(null),
    [, tick] = useState(0),
    [sol, setSol] = useState(false);
  const hints = st?.hints ?? 0;
  const upd = (x: Shell) => {
    const m = s.goals.map((g) => {
      try {
        return x.check(g.expr);
      } catch {
        return false;
      }
    });
    setMet(m);
    setSh(x);
    tick((n) => n + 1);
    if (x.history.length && m.every(Boolean) && !get().steps[s.id]?.ok) attempt(s.id, true, KM.code);
  };
  return (
    <div className="block termblock">
      <h2 className="t">{s.title}</h2>
      <Html html={s.prompt} />
      <ul className="goals" aria-live="polite">
        {s.goals.map((g, i) => (
          <li key={i} className={met[i] ? 'ok' : ''}>
            {g.label}
          </li>
        ))}
      </ul>
      <Terminal id={s.id} setup={s.setup} onChange={upd} label={s.title} />
      {sh && <GitGraph sh={sh} />}
      <div className="row">
        {hints < s.hints.length && !st?.ok && (
          <button className="quiet" onClick={() => setStep(s.id, (x) => ({ ...x, hints: hints + 1 }))}>
            {hints ? 'Another hint' : 'Hint'}
          </button>
        )}
        {(st?.ok || hints >= s.hints.length) && !sol && (
          <button
            className="quiet"
            onClick={() => {
              setSol(true);
              if (!st?.ok) setStep(s.id, (x) => ({ ...x, peeked: true }));
            }}
          >
            {st?.ok ? 'See our commands' : 'Show the commands'}
          </button>
        )}
      </div>
      {hints > 0 && (
        <ol className="hints">
          {s.hints.slice(0, hints).map((h, i) => (
            <li key={i}>
              <Html html={h} />
            </li>
          ))}
        </ol>
      )}
      {sol && (
        <pre className="code">
          <code>{s.solution}</code>
        </pre>
      )}
      {st?.ok && <Why html={s.why || '<p>Done.</p>'} ok />}
    </div>
  );
}
function Chat({ s }: { s: ChatStep }) {
  const st = useSt(s.id);
  const [trail, setTrail] = useDraft<{ n: string; pick?: number }[]>(s.id, [{ n: s.start }]);
  const cur = trail[trail.length - 1],
    node = s.nodes[cur.n],
    pts = trail.reduce((a, t) => a + (t.pick !== undefined ? s.nodes[t.n].picks![t.pick].pts : 0), 0),
    end = useFocusOn(trail.length > 1);
  const pick = (i: number) => {
    const to = node.picks![i].to;
    const n = [...trail.slice(0, -1), { n: cur.n, pick: i }, { n: to }];
    setTrail(n);
    if (!s.nodes[to].picks) attempt(s.id, pts + node.picks![i].pts >= s.goal, KM.code);
  };
  const order = useMemo(
    () =>
      shuffle(
        (node.picks ?? []).map((p, i) => ({ ...p, i })),
        s.id + cur.n + trail.length,
      ),
    [cur.n, trail.length],
  );
  return (
    <div className="block chat">
      <h2 className="t">{s.title}</h2>
      <Html html={s.prompt} />
      <div className="talk">
        {trail.map((t, k) => {
          const x = s.nodes[t.n],
            p = t.pick !== undefined ? x.picks![t.pick] : null;
          return (
            <div key={k}>
              <p className="them">
                <b>{x.who}</b>
                <Ticks text={x.say} />
              </p>
              {p && (
                <>
                  <p className="me">
                    <Ticks text={p.text} />
                  </p>
                  <p className={`note ${p.pts > 0 ? 'ok' : p.pts < 0 ? 'bad' : ''}`}>{p.note}</p>
                </>
              )}
            </div>
          );
        })}
      </div>
      <div ref={end}>
        {node.picks ? (
          <div className="opts">
            {order.map((p) => (
              <button key={p.i} data-i={p.i} className="opt" onClick={() => pick(p.i)}>
                <Ticks text={p.text} />
              </button>
            ))}
          </div>
        ) : (
          <>
            <p className="ending">
              <b>{pts >= s.goal ? 'A good outcome.' : 'It could have gone better.'}</b> {node.end}
            </p>
            {st?.ok || pts < s.goal ? (
              <button className="quiet" onClick={() => setTrail([{ n: s.start }])}>
                {pts >= s.goal ? 'Try other answers' : 'Try again'}
              </button>
            ) : null}
            {st && <Html html={s.debrief} className="why" />}
          </>
        )}
      </div>
    </div>
  );
}
function Design({ s }: { s: DesignStep }) {
  const st = useSt(s.id);
  return (
    <div className="block">
      <h2 className="t">{s.title}</h2>
      <Html html={s.prompt} />
      <DesignLab mission={s.mission} onWin={() => attempt(s.id, true, KM.mission)} />
      {st?.ok && <Why html={s.why} ok />}
    </div>
  );
}

/** What you do with it, in the margin: answer, do it yourself, or watch. */
const MARK: Partial<Record<Step['t'], string>> = {
  quiz: 'ask',
  predict: 'ask',
  spot: 'ask',
  sort: 'ask',
  order: 'ask',
  inspect: 'ask',
  fill: 'pen',
  code: 'pen',
  web: 'pen',
  studio: 'pen',
  term: 'pen',
  open: 'pen',
  design: 'pen',
  chat: 'talk',
  show: 'play',
  demo: 'play',
  sim: 'play',
};
export function Block({ s }: { s: Step }) {
  return (
    <div data-step={s.id} data-kind={s.t}>
      {MARK[s.t] && (
        <span className="kind" aria-hidden="true">
          <Icon n={MARK[s.t]!} s={18} />
        </span>
      )}
      {pick(s)}
    </div>
  );
}
function pick(s: Step) {
  switch (s.t) {
    case 'text':
      return <Html html={s.html} className="text" />;
    case 'see':
      return <See s={s} />;
    case 'anatomy':
      return <Anatomy s={s} />;
    case 'flow':
      return <Flow s={s} />;
    case 'nest':
      return <Nest s={s} />;
    case 'pic':
      return <Pic s={s} />;
    case 'words':
      return <Words s={s} />;
    case 'show':
      return <Show s={s} />;
    case 'note':
      return <Note s={s} />;
    case 'predict':
      return <Predict s={s} />;
    case 'quiz':
      return <Quiz s={s} />;
    case 'fill':
      return <Fill s={s} />;
    case 'order':
      return <Order s={s} />;
    case 'code':
      return <CodeBlock s={s} />;
    case 'sim':
      return <Sim s={s} />;
    case 'open':
      return <Open s={s} />;
    case 'ask':
      return <Ask s={s} />;
    case 'term':
      return <Term s={s} />;
    case 'chat':
      return <Chat s={s} />;
    case 'design':
      return <Design s={s} />;
    case 'web':
      return <WebBlock s={s} />;
    case 'demo':
      return <DemoBlock s={s} />;
    case 'spot':
      return <SpotBlock s={s} />;
    case 'sort':
      return <SortBlock s={s} />;
    case 'inspect':
      return <InspectBlock s={s} />;
    case 'studio':
      return <StudioBlock s={s} />;
  }
}
/** What must be true before the lesson shows what comes next. Trying is enough for questions; code needs to pass or be seen. */
export const passed = (s: Step, st?: { ok?: boolean; tries: number; peeked?: boolean }) =>
  QUIET.has(s.t) ||
  s.t === 'demo' ||
  (!!st &&
    (st.ok || st.peeked || s.t === 'quiz' || s.t === 'predict' || s.t === 'spot' || s.t === 'sort' || (s.t === 'chat' && st.tries > 0)) ===
      true);
