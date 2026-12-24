/** All courses, one course, the routes through them, and the notes that collect as you go. */
import { useMemo, useState } from 'react';
import { nextLesson, stops } from '../engine/progress.ts';
import { Inline } from './bits.tsx';
import { Icon } from './icons.tsx';
import { Dots, STATE_NAME, useStations } from './routemap.tsx';
import { Bullet, Head, hours, LEVEL, LINE, Missing, Tabs, useTitle, type X } from './shared.tsx';
import { go, loadCards, setSettings, useLoad, useStore } from './store.tsx';

const TABS: [string, string][] = [
  ['/courses', 'Courses'],
  ['/routes', 'Routes'],
  ['/notes', 'Notes'],
];
export function Courses({ idx }: X) {
  useTitle('Courses');
  const done = useStore((s) => s.lessons),
    route = useStore((s) => s.settings.route),
    on = useMemo(() => {
      const r = idx.routes.find((x) => x.id === route);
      return new Set(r ? stops(r, idx).map((l) => l.line) : []);
    }, [route, idx]);
  return (
    <div className="page">
      <Head title="Courses">
        {idx.lines.length} lines, {idx.lessons.length} lessons. Each one ends in something you've built.
      </Head>
      <Tabs now="/courses" list={TABS} />
      {idx.areas.map((a) => (
        <section key={a.id} className="area">
          <h2>{a.name}</h2>
          <p>{a.about}</p>
          <ul>
            {idx.lines
              .filter((l) => l.area === a.id)
              .map((l) => {
                const ls = idx.lessons.filter((x) => x.line === l.id),
                  n = ls.filter((x) => done[x.id]).length;
                return (
                  <li key={l.id}>
                    <a href={`#/line/${l.id}`} className={`l-${l.id}`}>
                      <Bullet idx={idx} id={l.id} />
                      <span className="what">
                        <b>{l.name}</b>
                        <span>{l.about}</span>
                        <Dots idx={idx} line={l.id} />
                      </span>
                      <span className="count">
                        {n ? `${n} of ${ls.length}` : `${ls.length} lessons`}
                        {on.has(l.id) && <small>on your route</small>}
                      </span>
                    </a>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
export function LinePage({ idx, id }: X & { id: string }) {
  const l = idx.lines.find((x) => x.id === id),
    st = useStations(idx),
    s = useStore((x) => x);
  useTitle(l?.name);
  if (!l) return <Missing what="course" />;
  const ls = idx.lessons.filter((x) => x.line === id),
    first = ls.find((x) => !s.lessons[x.id]),
    n = ls.filter((x) => s.lessons[x.id]).length,
    js = idx.projects.filter((p) => p.line === id),
    probs = idx.problems.filter((p) => p.lesson?.startsWith(`${id}/`));
  return (
    <div className={`page narrow linepage l-${id}`}>
      <a className="crumb" href="#/courses">
        <Icon n="back" s={16} />
        Courses
      </a>
      <Head title={l.name}>{l.about}</Head>
      <p className="meta">
        {ls.length} lessons, about {hours(ls.reduce((a, x) => a + x.min, 0))}. {n > 0 && `${n} done. `}Ends with:{' '}
        {l.terminus.charAt(0).toLowerCase() + l.terminus.slice(1)}.
      </p>
      {first && (
        <p>
          <a className="btn" href={`#/learn/${first.id}`}>
            {n || st.get(first.id) === 'open' ? 'Continue' : 'Start'}: {first.title}
          </a>
          {n > 0 && (
            <a className="btn quiet" href={`#/notes/${id}`}>
              Notes for this course
            </a>
          )}
        </p>
      )}
      <ol className="stations">
        {ls.map((x) => (
          <li key={x.id} className={`${st.get(x.id)} ${x.capstone ? 'cap' : ''}`}>
            <a href={`#/learn/${x.id}`}>
              <i />
              <span className="what">
                <b>{x.title}</b>
                <span>{x.goal}</span>
              </span>
              <em>{st.get(x.id) === 'new' ? `${x.min} min` : STATE_NAME[st.get(x.id)!]}</em>
            </a>
          </li>
        ))}
      </ol>
      {js.length > 0 && (
        <section>
          <h2>Projects that use this</h2>
          <ul className="rows">
            {js.map((p) => (
              <li key={p.id}>
                <a href={`#/project/${p.id}`}>
                  <span className="what">
                    <b>{p.title}</b>
                    <span>{p.pitch}</span>
                  </span>
                  <em>{s.projects[p.id]?.done ? 'shipped' : p.kind === 'challenge' ? 'one screen' : `${p.milestones} milestones`}</em>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {probs.length > 0 && (
        <section>
          <h2>Problems to practise on</h2>
          <ul className="rows">
            {probs.slice(0, 40).map((p) => (
              <li key={p.id}>
                <a href={`#/problem/${p.id}`}>
                  <span className="what">
                    <b>{p.title}</b>
                  </span>
                  <em>{s.problems[p.id]?.solved ? 'solved' : LEVEL[p.level]}</em>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
export function RoutesPage({ idx }: X) {
  useTitle('Routes');
  const cur = useStore((s) => s.settings.route),
    done = useStore((s) => s.lessons);
  return (
    <div className="page">
      <Head title="Routes">
        A route puts lessons from several courses in the right order for one goal. What you've done counts on every route.
      </Head>
      <Tabs now="/routes" list={TABS} />
      <ul className="routecards">
        {idx.routes.map((r) => {
          const ls = stops(r, idx),
            n = ls.filter((l) => done[l.id]).length,
            by = [...new Set(ls.map((l) => l.line))];
          return (
            <li key={r.id} className={cur === r.id ? 'on' : ''}>
              <h2>{r.name}</h2>
              <p>{r.about}</p>
              <p className="bul">
                {by.map((b) => (
                  <span key={b}>
                    <Bullet idx={idx} id={b} />
                    {LINE(idx, b).name}
                  </span>
                ))}
              </p>
              <p className="meta">
                {n ? `${n} of ${ls.length}` : ls.length} lessons, about {hours(ls.reduce((a, l) => a + l.min, 0))}.
                {r.basis && ` ${r.basis}`}
              </p>
              {cur === r.id ? (
                <p className="good">
                  <Icon n="check" s={18} />
                  Your route
                </p>
              ) : (
                <button
                  className="quiet"
                  onClick={() => {
                    setSettings({ route: r.id });
                    go('/');
                  }}
                >
                  Take this route
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {cur && (
        <button
          className="quiet"
          onClick={() => {
            setSettings({ route: '' });
            go('/');
          }}
        >
          Explore without a route
        </button>
      )}
    </div>
  );
}
/** Every key point from the lessons you've finished, by course: a reference you made yourself. */
export function NotesPage({ idx, id }: X & { id?: string }) {
  useTitle('Notes');
  const { data: words = {} } = useLoad(loadCards, 'cards');
  const s = useStore((x) => x),
    [q, setQ] = useState(''),
    lines = idx.lines.filter((l) => idx.lessons.some((x) => x.line === l.id && s.lessons[x.id])),
    line = id && lines.some((l) => l.id === id) ? id : lines[0]?.id;
  const text = (h: string) => h.replace(/<[^>]+>/g, '').toLowerCase(),
    hit = (c: { front: string; back: string }) => !q || text(c.front + c.back).includes(q.toLowerCase());
  return (
    <div className="page">
      <Head title="Notes">The key points of every lesson you finish collect here, next to what you wrote yourself.</Head>
      <Tabs now="/notes" list={TABS} />
      {!lines.length ? (
        <p>
          Finish a lesson and its key points will be here.{' '}
          <a
            href={`#/learn/${
              nextLesson(
                s,
                idx,
                idx.routes.find((r) => r.id === s.settings.route),
              )?.id ?? ''
            }`}
          >
            Start with the next one
          </a>
          .
        </p>
      ) : (
        <>
          <div className="filters">
            <label>
              Course
              <select value={line} onChange={(e) => go(`/notes/${e.target.value}`)}>
                {lines.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Find
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="A word" />
            </label>
            <button className="quiet" onClick={() => print()}>
              Print
            </button>
          </div>
          <div className="notebook">
            {idx.lessons
              .filter((l) => l.line === line && s.lessons[l.id])
              .map((l) => {
                const cs = idx.cards
                    .filter((c) => c.lesson === l.id && words[c.id])
                    .map((c) => ({ id: c.id, front: words[c.id][0], back: words[c.id][1] }))
                    .filter(hit),
                  mine = s.notes[l.id];
                return (
                  (cs.length > 0 || (mine && hit({ front: mine, back: '' }))) && (
                    <section key={l.id}>
                      <h2 className="t">
                        <a href={`#/learn/${l.id}`}>{l.title}</a>
                      </h2>
                      <dl>
                        {cs.map((c) => (
                          <div key={c.id}>
                            <dt>
                              <Inline html={c.front} />
                            </dt>
                            <dd>
                              <Inline html={c.back} />
                            </dd>
                          </div>
                        ))}
                      </dl>
                      {mine && (
                        <p className="mine">
                          <b>Your note</b>
                          {mine}
                        </p>
                      )}
                    </section>
                  )
                );
              })}
          </div>
        </>
      )}
    </div>
  );
}
