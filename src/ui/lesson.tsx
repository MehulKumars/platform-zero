/** One lesson, one part at a time. Every "## heading" in the text starts a new part, and each part is one idea. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { dayKey } from '../engine/dates.ts';
import { KM, nextLesson } from '../engine/progress.ts';
import { QUIET, type LessonMeta, type Step } from '../engine/types.ts';
import { Block, passed, setNote } from './blocks.tsx';
import { Meaning } from './figures.tsx';
import { Tile } from './glyphs.tsx';
import { Icon } from './icons.tsx';
import { Stamp } from './stations.tsx';
import { Failed, LEVEL, LINE, Loading, Mark, Missing, Report, useTitle, type X } from './shared.tsx';
import { addCards, gain, get, loadLesson, restoring, set, setSettings, useLoad, useStore } from './store.tsx';

/** The parts of a lesson. What comes before the first heading is a part too. */
interface Part {
  name: string;
  steps: Step[];
}
export function partsOf(steps: Step[]): Part[] {
  const out: Part[] = [];
  for (const s of steps) {
    const h = s.t === 'text' ? /^<h2[^>]*>([\s\S]*?)<\/h2>/.exec(s.html) : null;
    if (h || !out.length) out.push({ name: h ? h[1] : 'Start here', steps: [] });
    out[out.length - 1].steps.push(s);
  }
  return out;
}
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

export function LessonPage({ idx, id, at }: X & { id: string; at?: string }) {
  const { data: l, error, retry } = useLoad(() => loadLesson(id), id),
    meta = idx.lessons.find((x) => x.id === id),
    steps = useStore((s) => s.steps),
    doneAt = useStore((s) => s.lessons[id]),
    note = useStore((s) => s.notes[id] ?? ''),
    size = useStore((s) => s.settings.text ?? 18);
  const [test, setTest] = useState(false),
    [noteOpen, setNoteOpen] = useState(false),
    [tools, setTools] = useState(false),
    body = useRef<HTMLDivElement>(null),
    voice = useVoice(body);
  useTitle(meta?.title);
  useEffect(() => {
    setTest(false);
    setNoteOpen(false);
  }, [id]);
  const quick = useMemo(
      () =>
        l
          ? [
              ...l.steps.filter((s) => ['quiz', 'predict', 'spot', 'sort'].includes(s.t)).slice(0, 3),
              ...l.steps.filter((s) => ['code', 'web', 'term', 'design', 'chat', 'studio'].includes(s.t)).slice(-1),
            ]
          : [],
      [l],
    ),
    parts = useMemo(() => (l ? partsOf(l.steps) : []), [l]);
  const ok = (s: Step) => passed(s, steps[s.id]),
    list = test ? quick : (l?.steps ?? []),
    all = !!l && list.every(ok),
    /* The first part with something left to do. Nothing after it is open yet, unless you've finished the lesson before. */
    stop = parts.findIndex((p) => !p.steps.every(ok)),
    reach = doneAt || stop < 0 ? parts.length - 1 : stop,
    whole = at === 'all' && !!doneAt,
    begun = !!l && l.steps.some((s) => steps[s.id]);
  /* Without a part in the address you land where you left off. That's decided once, or answering the last question of a part would whisk you away from the explanation. */
  const landed = useRef<{ id: string; k: number }>(undefined);
  if (l && landed.current?.id !== id) landed.current = { id, k: begun && !doneAt ? reach : 0 };
  const cur = Math.min(reach, at && at !== 'all' ? Math.max(0, +at - 1 || 0) : (landed.current?.k ?? 0)),
    last = cur === parts.length - 1;
  /* Coming back to a part you'd started continues at the thing you were doing. */
  const placed = useRef('');
  useEffect(() => {
    if (!l || test || placed.current === id) return;
    placed.current = id;
    const s = parts[cur]?.steps.find((x) => !ok(x));
    if (!doneAt && !restoring() && s && parts[cur].steps.some((x) => steps[x.id]))
      requestAnimationFrame(() => document.querySelector(`[data-step="${CSS.escape(s.id)}"]`)?.scrollIntoView({ block: 'center' }));
  }, [l]);
  useEffect(() => {
    if (!l || !all || doneAt || (!test && !last)) return;
    const acts = list.filter((s) => !QUIET.has(s.t));
    if (test && acts.filter((s) => !steps[s.id]?.first && !steps[s.id]?.ok).length > 1) return;
    const missed = l.steps.filter((s) => (s.t === 'quiz' || s.t === 'predict') && steps[s.id] && !steps[s.id].first).map((s) => s.id);
    set((s) => ({ ...s, lessons: { ...s.lessons, [id]: dayKey() } }));
    addCards([...l.cards.map((c) => c.id), ...missed]);
    gain(KM.lesson);
  }, [all, l, doneAt, test, last]);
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
    L = LINE(idx, meta.line),
    to = (k: number | 'all') => `/learn/${id}/${k === 'all' ? k : k + 1}`,
    part = parts[cur],
    /* Within a part, what comes next can give away the answer, so it waits until you've tried. */
    hold = part.steps.findIndex((s) => !ok(s)),
    shown = test
      ? list.slice(0, list.findIndex((s) => !ok(s)) < 0 ? list.length : list.findIndex((s) => !ok(s)) + 1)
      : whole
        ? l.steps
        : doneAt || hold < 0
          ? part.steps
          : part.steps.slice(0, hold + 1),
    first = test || whole || cur === 0,
    ready = !!doneAt || hold < 0;
  return (
    <article className={`lesson l-${meta.line} ${first ? 'opening' : ''}`} style={{ '--read': `${size / 16}rem` } as React.CSSProperties}>
      <header className="sign">
        <div className="signline">
          <a href={`#/line/${meta.line}`}>
            <Tile id={meta.line} s={30} />
            {L.name}
          </a>
          <span>
            Lesson {i + 1} of {same.length}, about {meta.min} min
          </span>
        </div>
        <h1>{l.title}</h1>
        {first && <p className="lead">{l.goal}</p>}
      </header>
      <nav className="lrail" aria-label="Parts of this lesson">
        <p className="lwhere">{test ? 'Short test' : whole ? 'The whole lesson' : `Part ${cur + 1} of ${parts.length}`}</p>
        {!test && (
          <ol>
            {parts.map((p, k) => {
              const open = k <= reach,
                done = p.steps.every(ok) && (k < cur || !!doneAt || k < reach);
              return (
                <li key={k} className={`${done ? 'done' : ''} ${!whole && k === cur ? 'now' : ''}`}>
                  {open ? (
                    <a href={`#${to(k)}`} aria-current={!whole && k === cur ? 'step' : undefined}>
                      <i>{done && <Icon n="check" s={12} />}</i>
                      <span dangerouslySetInnerHTML={{ __html: p.name }} />
                    </a>
                  ) : (
                    <span className="shut">
                      <i />
                      <span dangerouslySetInnerHTML={{ __html: p.name }} />
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        )}
        <button className="tool toolsgo" aria-expanded={tools} onClick={() => setTools(!tools)}>
          <Icon n="gear" s={18} />
          Reading tools
        </button>
        <div className={`lesstools ${tools ? 'open' : ''}`}>
          <Mark id={id} what="lesson" label />
          {voice.can && (
            <button className="tool" aria-pressed={voice.on} onClick={voice.toggle}>
              <Icon n={voice.on ? 'pause' : 'sound'} s={18} />
              {voice.on ? 'Stop reading' : 'Read aloud'}
            </button>
          )}
          <button className="tool" aria-pressed={noteOpen || !!note} onClick={() => setNoteOpen(!noteOpen)}>
            <Icon n="note" s={18} />
            My note
          </button>
          {doneAt && (
            <a className="tool" href={`#${whole ? to(0) : to('all')}`}>
              <Icon n="file" s={18} />
              {whole ? 'One part at a time' : 'All on one page'}
            </a>
          )}
          <div className="sizes" role="group" aria-label="Text size">
            <button
              className="tool"
              onClick={() => setSettings({ text: Math.max(15, size - 1) })}
              disabled={size <= 15}
              aria-label="Smaller text"
            >
              <span className="aa s">A</span>
            </button>
            <span>Text size</span>
            <button
              className="tool"
              onClick={() => setSettings({ text: Math.min(23, size + 1) })}
              disabled={size >= 23}
              aria-label="Larger text"
            >
              <span className="aa">A</span>
            </button>
          </div>
        </div>
      </nav>
      <div className="lbody" ref={body} key={test ? 'test' : whole ? 'all' : cur}>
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
        {first && needs.length > 0 && (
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
        {test && !doneAt && (
          <p className="tip">
            Answer these with at most one mistake, and the lesson counts as done.{' '}
            <button className="link" onClick={() => setTest(false)}>
              Take the full lesson instead
            </button>
          </p>
        )}
        {shown.map((s) => (
          <Block key={s.id} s={s} />
        ))}
        {all && !doneAt && test && (
          <p className="tip">
            More than one mistake, so it's worth taking the lesson.{' '}
            <button className="link" onClick={() => setTest(false)}>
              Take the full lesson
            </button>
          </p>
        )}
        {!test && !whole && (parts.length > 1 || !ready) && !(last && ready) && (
          <nav className="partnav" aria-label="Next part">
            {ready ? (
              <a className="btn go" href={`#${to(cur + 1)}`}>
                Continue
                <Icon n="next" s={18} />
              </a>
            ) : (
              <p className="more">Try the one above to go on. A wrong answer is fine.</p>
            )}
            {cur > 0 && (
              <a className="btn quiet" href={`#${to(cur - 1)}`}>
                Back
              </a>
            )}
            {!begun && !doneAt && cur === 0 && i > 0 && quick.length > 2 && (
              <button className="link" onClick={() => setTest(true)}>
                I know this already
              </button>
            )}
          </nav>
        )}
        {doneAt && (last || whole || test) && <Arrival idx={idx} l={meta} at={doneAt} next={next} />}
        {(last || whole || test) && (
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
        )}
        {(last || whole) && (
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
        )}
      </div>
      <Meaning root={body} />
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
