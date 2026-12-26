/** One lesson: a column of small actions, with a rail that shows where you are in it. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { dayKey } from '../engine/dates.ts';
import { KM, nextLesson } from '../engine/progress.ts';
import type { LessonMeta, Step } from '../engine/types.ts';
import { Block, passed, setNote } from './blocks.tsx';
import { Tile } from './glyphs.tsx';
import { Icon } from './icons.tsx';
import { Stamp } from './stations.tsx';
import { Failed, LEVEL, LINE, Loading, Mark, Missing, Report, useTitle, type X } from './shared.tsx';
import { addCards, gain, get, loadLesson, restoring, set, setSettings, useLoad, useStore } from './store.tsx';

const NAME: Partial<Record<Step['t'], string>> = {
  predict: 'Guess',
  show: 'Step through',
  quiz: 'Question',
  fill: 'Fill in',
  order: 'Put in order',
  code: 'Write code',
  sim: 'Try it',
  open: 'Write it down',
  term: 'Terminal',
  chat: 'Conversation',
  design: 'Design a system',
  web: 'Build',
  demo: 'Example',
  spot: 'Find the line',
  sort: 'Sort',
  inspect: 'Inspect',
  studio: 'Design a page',
  ask: 'Questions people ask',
};
/** What a step is called in the list beside the lesson: its own words when they're short enough to scan. */
const called = (s: Step) => {
  const own = 'title' in s && s.title ? s.title : s.t === 'predict' ? s.ask : s.t === 'sort' ? s.prompt.replace(/<[^>]+>/g, '') : '';
  return own && own.length <= 48 && own !== 'What does this print?' ? own : NAME[s.t];
};
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Reads the prose of a lesson aloud, block by block, with the browser's own voice. */
function useVoice(root: React.RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(false),
    live = useRef(false);
  const stop = () => {
    live.current = false;
    speechSynthesis.cancel();
    root.current?.querySelectorAll('.reading').forEach((e) => e.classList.remove('reading'));
    setOn(false);
  };
  const play = () => {
    const els = [
      ...(root.current?.querySelectorAll<HTMLElement>(
        '.text > p, .text > ul > li, .text > ol > li, .text > h2, .text > h3, .block .q p, .block .ask p, .why p',
      ) ?? []),
    ].filter((e) => e.offsetParent);
    const from = Math.max(
      0,
      els.findIndex((e) => e.getBoundingClientRect().bottom > 120),
    );
    live.current = true;
    setOn(true);
    const say = (i: number) => {
      root.current?.querySelectorAll('.reading').forEach((e) => e.classList.remove('reading'));
      if (!live.current || i >= els.length) return stop();
      const u = new SpeechSynthesisUtterance(els[i].innerText);
      u.lang = 'en';
      els[i].classList.add('reading');
      els[i].scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
      u.onend = () => say(i + 1);
      u.onerror = () => stop();
      speechSynthesis.speak(u);
    };
    say(from);
  };
  useEffect(
    () => () => {
      if ('speechSynthesis' in window) speechSynthesis.cancel();
    },
    [],
  );
  return { on, can: 'speechSynthesis' in window, toggle: () => (on ? stop() : play()) };
}

export function LessonPage({ idx, id }: X & { id: string }) {
  const { data: l, error, retry } = useLoad(() => loadLesson(id), id),
    meta = idx.lessons.find((x) => x.id === id),
    steps = useStore((s) => s.steps),
    doneAt = useStore((s) => s.lessons[id]),
    note = useStore((s) => s.notes[id] ?? ''),
    size = useStore((s) => s.settings.text ?? 17);
  const [test, setTest] = useState(false),
    [noteOpen, setNoteOpen] = useState(false),
    body = useRef<HTMLDivElement>(null),
    voice = useVoice(body);
  useTitle(meta?.title);
  useEffect(() => {
    setTest(false);
    setNoteOpen(false);
  }, [id]);
  const list = useMemo(
    () =>
      l
        ? test
          ? [
              ...l.steps.filter((s) => ['quiz', 'predict', 'spot', 'sort'].includes(s.t)).slice(0, 3),
              ...l.steps.filter((s) => ['code', 'web', 'term', 'design', 'chat', 'studio'].includes(s.t)).slice(-1),
            ]
          : l.steps
        : [],
    [l, test],
  );
  const stopAt = list.findIndex((s) => !passed(s, steps[s.id])),
    all = !!l && stopAt < 0,
    shown = stopAt < 0 || (doneAt && !test) ? list : list.slice(0, stopAt + 1),
    acts = list.filter((s) => s.t !== 'text' && s.t !== 'ask' && s.t !== 'note'),
    n = acts.filter((s) => passed(s, steps[s.id])).length;
  /* Coming back to a half-finished lesson continues where you stopped. */
  const placed = useRef('');
  useEffect(() => {
    if (!l || placed.current === id) return;
    placed.current = id;
    if (doneAt || restoring()) return;
    const at = l.steps[stopAt];
    if (at && l.steps.slice(0, stopAt).some((s) => steps[s.id]))
      requestAnimationFrame(() => document.querySelector(`[data-step="${CSS.escape(at.id)}"]`)?.scrollIntoView({ block: 'center' }));
  }, [l]);
  useEffect(() => {
    if (!l || !all || doneAt) return;
    if (test && acts.filter((s) => !steps[s.id]?.first && !steps[s.id]?.ok).length > 1) return;
    const missed = l.steps.filter((s) => (s.t === 'quiz' || s.t === 'predict') && steps[s.id] && !steps[s.id].first).map((s) => s.id);
    set((s) => ({ ...s, lessons: { ...s.lessons, [id]: dayKey() } }));
    addCards([...l.cards.map((c) => c.id), ...missed]);
    gain(KM.lesson);
  }, [all, l, doneAt, test]);
  if (error) return error === 'missing' || !meta ? <Missing what="lesson" /> : <Failed retry={retry} />;
  if (!meta) return <Missing what="lesson" />;
  if (!l) return <Loading />;
  const same = idx.lessons.filter((x) => x.line === meta.line),
    i = same.findIndex((x) => x.id === id),
    prev = same[i - 1],
    next = same[i + 1],
    needs = meta.needs
      .filter((x) => !get().lessons[x])
      .map((x) => idx.lessons.find((y) => y.id === x))
      .filter((x): x is LessonMeta => !!x),
    L = LINE(idx, meta.line);
  const jump = (s: Step) =>
    document.querySelector(`[data-step="${CSS.escape(s.id)}"]`)?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
  return (
    <article className={`lesson l-${meta.line}`} style={{ '--read': `${size / 16}rem` } as React.CSSProperties}>
      <header className="sign">
        <div className="signline">
          <a href={`#/line/${meta.line}`}>
            <Tile id={meta.line} s={30} />
            {L.name}
          </a>
          <span>
            {i + 1} of {same.length}, {meta.min} min
          </span>
        </div>
        <h1>{l.title}</h1>
        <p className="lead">{l.goal}</p>
        <div className="lesstools">
          <Mark id={id} what="lesson" />
          {voice.can && (
            <button
              className="tool"
              aria-pressed={voice.on}
              onClick={voice.toggle}
              aria-label={voice.on ? 'Stop reading aloud' : 'Read aloud'}
              title="Read aloud"
            >
              <Icon n={voice.on ? 'pause' : 'sound'} s={18} />
            </button>
          )}
          <button
            className="tool"
            onClick={() => setSettings({ text: Math.max(15, size - 1) })}
            disabled={size <= 15}
            aria-label="Smaller text"
            title="Smaller text"
          >
            <span className="aa s">A</span>
          </button>
          <button
            className="tool"
            onClick={() => setSettings({ text: Math.min(22, size + 1) })}
            disabled={size >= 22}
            aria-label="Larger text"
            title="Larger text"
          >
            <span className="aa">A</span>
          </button>
          <button
            className="tool"
            aria-pressed={noteOpen || !!note}
            onClick={() => setNoteOpen(!noteOpen)}
            aria-label="Your note"
            title="Your note"
          >
            <Icon n="note" s={18} />
          </button>
        </div>
      </header>
      {(noteOpen || note) && (
        <label className="mynote">
          <b>Your note</b>
          <textarea
            rows={3}
            value={note}
            autoFocus={noteOpen && !note}
            onChange={(e) => setNote(id, e.target.value)}
            placeholder="Put it in your own words. It's kept in Notes."
          />
        </label>
      )}
      <nav className="lrail" aria-label="Parts of this lesson">
        <div
          className="lbar"
          role="progressbar"
          aria-valuenow={n}
          aria-valuemin={0}
          aria-valuemax={acts.length}
          aria-label="Progress through this lesson"
        >
          <i style={{ '--p': n / Math.max(1, acts.length) } as React.CSSProperties} />
        </div>
        <ol>
          {acts.map((s) => {
            const on = passed(s, steps[s.id]),
              seen = shown.includes(s);
            return (
              <li key={s.id}>
                <button
                  disabled={!seen}
                  className={`${on ? (steps[s.id]?.ok || s.t === 'demo' ? 'done' : 'tried') : seen ? 'now' : ''}`}
                  onClick={() => jump(s)}
                >
                  <i />
                  <span>{called(s)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
      <div className="lbody" ref={body}>
        {needs.length > 0 && (
          <p className="tip">
            This builds on{' '}
            {needs.map((x, k) => (
              <span key={x.id}>
                {k > 0 && (k === needs.length - 1 ? ' and ' : ', ')}
                <a href={`#/learn/${x.id}`}>{x.title}</a>
              </span>
            ))}
            . You can carry on anyway.
          </p>
        )}
        {!doneAt && !test && acts.every((s) => !steps[s.id]) && (
          <p className="tip">
            Know this already?{' '}
            <button className="link" onClick={() => setTest(true)}>
              Prove it with a few questions
            </button>{' '}
            and skip the rest.
          </p>
        )}
        {test && !doneAt && (
          <p className="tip">
            Short test: answer these, with at most one mistake.{' '}
            <button className="link" onClick={() => setTest(false)}>
              Take the full lesson instead
            </button>
          </p>
        )}
        {shown.map((s) => (
          <Block key={s.id} s={s} />
        ))}
        {stopAt >= 0 && !(doneAt && !test) && list.length > shown.length && (
          <p className="more">
            {list.length - shown.length > 1 ? 'The next part appears' : 'The last part appears'} once you've tried this.
          </p>
        )}
        {all && !doneAt && test && (
          <p className="tip">
            More than one mistake, so it's worth taking the lesson.{' '}
            <button className="link" onClick={() => setTest(false)}>
              Take the full lesson
            </button>
          </p>
        )}
        {doneAt && <Arrival idx={idx} l={meta} at={doneAt} next={next} />}
        <section className="basis">
          {(all || doneAt) && l.sources && (
            <>
              <h3>Check it for yourself</h3>
              <p>Don't take our word for it. This lesson rests on:</p>
              <ul>
                {l.sources.map(([who, page, url]) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noopener noreferrer">
                      {page}
                    </a>{' '}
                    <span>{who}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <Report title={l.title} id={l.id} />
        </section>
        <nav className="ways" aria-label="Along this course">
          {prev ? (
            <a href={`#/learn/${prev.id}`}>
              <Icon n="back" s={18} />
              {prev.title}
            </a>
          ) : (
            <span />
          )}
          {next && (
            <a href={`#/learn/${next.id}`}>
              {next.title}
              <Icon n="next" s={18} />
            </a>
          )}
        </nav>
      </div>
    </article>
  );
}
function Arrival({ idx, l, at, next }: X & { l: LessonMeta; at: string; next?: LessonMeta }) {
  const s = useStore((x) => x),
    route = idx.routes.find((r) => r.id === s.settings.route),
    /* Carry on in this course, unless the route picked this one lesson out of it. */
    n =
      (route?.stops.includes(l.id) ? nextLesson(s, idx, route) : undefined) ??
      (next && !s.lessons[next.id] ? next : nextLesson(s, idx, route)) ??
      next,
    line = LINE(idx, l.line),
    unit = line.units.find((u) => u.lessons.includes(l.id.split('/')[1])),
    inUnit = idx.lessons.filter((x) => x.line === l.line && unit?.lessons.includes(x.id.split('/')[1])),
    unitDone = inUnit.length > 1 && inUnit.every((x) => s.lessons[x.id]),
    all = idx.lessons.filter((x) => x.line === l.line),
    did = all.filter((x) => s.lessons[x.id]).length,
    probs = idx.problems.filter((p) => p.lesson === l.id).slice(0, 5),
    js = idx.projects.filter((p) => p.line === l.line && !s.projects[p.id]?.done).slice(0, l.capstone ? 4 : 1),
    cards = idx.cards.filter((c) => c.lesson === l.id).length;
  return (
    <section className="arrival">
      <Stamp l={l} short={LINE(idx, l.line).short} at={at} />
      <div>
        <h2>{l.capstone ? 'End of the line' : 'Lesson done'}</h2>
        <p>
          {cards} key {cards === 1 ? 'point' : 'points'} and anything you missed come back tomorrow as quick questions.
        </p>
        <div className="row">
          {n && (
            <a className="btn" href={`#/learn/${n.id}`}>
              Next: {n.title}
            </a>
          )}
          <a className="btn quiet" href="#/">
            Today's plan
          </a>
        </div>
        <p className={`along l-${l.line}`}>
          <i>
            <b style={{ width: `${(did / all.length) * 100}%` }} />
          </i>
          {did} of {all.length} lessons in {line.name}
        </p>
        {unitDone && (
          <div className="reached">
            <h3>You've finished "{unit!.name}"</h3>
            You can now:
            <ul>
              {inUnit
                .filter((x) => !x.checkpoint)
                .map((x) => (
                  <li key={x.id}>
                    <Icon n="check" s={18} />
                    {x.goal}
                  </li>
                ))}
            </ul>
          </div>
        )}
        {(probs.length > 0 || js.length > 0) && (
          <>
            <h3>Use it now</h3>
            <ul className="rows">
              {probs.map((p) => (
                <li key={p.id}>
                  <a href={`#/problem/${p.id}`}>
                    <span className="what">
                      <b>{p.title}</b>
                    </span>
                    <em>{s.problems[p.id]?.solved ? 'solved' : LEVEL[p.level]}</em>
                  </a>
                </li>
              ))}
              {js.map((p) => (
                <li key={p.id}>
                  <a href={`#/project/${p.id}`}>
                    <span className="what">
                      <b>{p.title}</b>
                      <span>{p.pitch}</span>
                    </span>
                    <em>{p.kind === 'challenge' ? 'one screen' : p.kind === 'portfolio' ? 'portfolio piece' : 'project'}</em>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
