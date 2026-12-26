/** All courses, one course, the routes through them, and the notes that collect as you go. */
import { useMemo, useState } from 'react';
import { nextLesson, stops } from '../engine/progress.ts';
import { Inline } from './bits.tsx';
import { Icon } from './icons.tsx';
import { Tile } from './glyphs.tsx';
import { leans } from './network.tsx';
import { Dot, Ring, STATE_NAME, Units, useStations } from './stations.tsx';
import { Head, hours, LEVEL, LEVELS, LINE, Missing, PIECES, Seg, Tabs, useTitle, type X } from './shared.tsx';
import { go, loadCards, setSettings, useDraft, useLoad, useStore } from './store.tsx';

const TABS: [string, string][] = [
  ['/courses', 'Courses'],
  ['/routes', 'Routes'],
  ['/notes', 'Notes'],
];
export function Courses({ idx }: X) {
  useTitle('Courses');
  const st = useStations(idx),
    [level, setLevel] = useDraft('filters/level', 0),
    route = useStore((s) => s.settings.route),
    on = useMemo(() => {
      const r = idx.routes.find((x) => x.id === route);
      return new Set(r ? stops(r, idx).map((l) => l.line) : []);
    }, [route, idx]);
  const show = idx.lines.filter((l) => !level || l.level === level);
  return (
    <div className="page courses">
      <Head title="Courses">
        {idx.lines.length} courses in {idx.areas.length} areas. Each is split into short units and ends with something you've built.
      </Head>
      <div className="barrow">
        <Tabs now="/courses" list={TABS} />
        <Seg label="Level" value={level} options={LEVELS.map((n, i) => [i, n || 'All levels'])} set={setLevel} />
      </div>
      {idx.areas.map((a) => {
        const ls = show.filter((l) => l.area === a.id);
        return (
          ls.length > 0 && (
            <section key={a.id} className="area" aria-labelledby={`a-${a.id}`}>
              <header>
                <h2 id={`a-${a.id}`}>{a.name}</h2>
                <p>{a.about}</p>
              </header>
              <ul>
                {ls.map((l) => {
                  const xs = idx.lessons.filter((x) => x.line === l.id),
                    n = xs.filter((x) => ['done', 'solid'].includes(st.get(x.id)!)).length;
                  return (
                    <li key={l.id}>
                      <a href={`#/line/${l.id}`} className={`coursecard l-${l.id}`}>
                        <Tile id={l.id} s={56} name />
                        <span className="what">
                          <span className="coursetop">
                            {LEVELS[l.level]}
                            {on.has(l.id) && <em>On your route</em>}
                          </span>
                          <b>{l.name}</b>
                          <span>{l.about}</span>
                        </span>
                        <span className="coursefoot">
                          <Units line={l} lessons={xs} st={st} />
                          <span>
                            {n ? `${n} of ${xs.length} lessons` : `${xs.length} lessons, ${hours(xs.reduce((q, x) => q + x.min, 0))}`}
                          </span>
                          <span>Ends with {lower(l.terminus)}</span>
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          )
        );
      })}
    </div>
  );
}
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export function LinePage({ idx, id }: X & { id: string }) {
  const l = idx.lines.find((x) => x.id === id),
    st = useStations(idx),
    s = useStore((x) => x),
    tree = useMemo(() => leans(idx), [idx]);
  useTitle(l?.name);
  if (!l) return <Missing what="course" />;
  const ls = idx.lessons.filter((x) => x.line === id),
    ok = (x: string) => ['done', 'solid'].includes(st.get(x)!),
    first = ls.find((x) => st.get(x.id) === 'open') ?? ls.find((x) => !ok(x.id)),
    n = ls.filter((x) => ok(x.id)).length,
    js = idx.projects.filter((p) => p.line === id && p.kind !== 'portfolio'),
    pieces = PIECES.flatMap((x) => idx.projects.find((p) => p.id === x && p.line === id) ?? []),
    probs = idx.problems.filter((p) => p.lesson?.startsWith(`${id}/`)),
    name = (x: string) => idx.lines.find((y) => y.id === x)!.name,
    before = tree.direct.get(id) ?? [],
    after = [...tree.direct].filter(([, from]) => from.includes(id)).map(([x]) => x);
  return (
    <div className={`page coursepage l-${id}`}>
      <a className="crumb" href="#/courses">
        <Icon n="back" s={16} />
        Courses
      </a>
      <header className="coursehead live">
        <Tile id={id} s={104} name />
        <div>
          <h1>{l.name}</h1>
          <p className="lead">{l.about}</p>
          <p className="meta">
            {LEVELS[l.level]}. {ls.length} lessons in {l.units.length} units, about {hours(ls.reduce((a, x) => a + x.min, 0))}.
          </p>
        </div>
      </header>
      <div className="coursebody">
        <ol className="syllabus">
          {l.units.map((u, i) => {
            const xs = u.lessons.map((x) => ls.find((y) => y.id === `${id}/${x}`)!).filter(Boolean),
              k = xs.filter((x) => ok(x.id)).length;
            return (
              <li key={u.name} className={k === xs.length ? 'all' : ''}>
                <header>
                  <Ring v={k / xs.length} s={40}>
                    {k === xs.length ? <Icon n="check" s={18} /> : i + 1}
                  </Ring>
                  <div>
                    <h2>{u.name}</h2>
                    <p>{u.about}</p>
                  </div>
                </header>
                <ul>
                  {xs.map((x) => {
                    const a = st.get(x.id)!;
                    return (
                      <li key={x.id}>
                        <a href={`#/learn/${x.id}`} className={x.id === first?.id ? 'next' : ''}>
                          <Dot st={a} cap={x.capstone} here={x.id === first?.id} />
                          <span className="what">
                            <b>{x.title}</b>
                            <span>{x.goal}</span>
                          </span>
                          <em>{a === 'new' ? `${x.min} min` : STATE_NAME[a]}</em>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ol>
        <aside className="courseside">
          <div className="sidecard">
            <Ring v={n / ls.length} s={72}>
              {Math.round((n / ls.length) * 100)}%
            </Ring>
            <p>
              <b>{n === ls.length ? 'Course finished' : n ? `${n} of ${ls.length} done` : 'Not started yet'}</b>
              <span>Ends with {lower(l.terminus)}.</span>
            </p>
            {first && (
              <a className="btn" href={`#/learn/${first.id}`}>
                {n || st.get(first.id) === 'open' ? 'Continue' : 'Start'}
                <span className="sr">: {first.title}</span>
              </a>
            )}
            {n > 0 && (
              <a className="btn quiet" href={`#/notes/${id}`}>
                Your notes
              </a>
            )}
          </div>
          {(before.length > 0 || after.length > 0) && (
            <div className="leans">
              {before.length > 0 && (
                <>
                  <h3>Leans on</h3>
                  <p>
                    {before.map((x) => (
                      <a key={x} href={`#/line/${x}`}>
                        <Tile id={x} s={30} />
                        {name(x)}
                      </a>
                    ))}
                  </p>
                </>
              )}
              {after.length > 0 && (
                <>
                  <h3>Opens up</h3>
                  <p>
                    {after.map((x) => (
                      <a key={x} href={`#/line/${x}`}>
                        <Tile id={x} s={30} />
                        {name(x)}
                      </a>
                    ))}
                  </p>
                </>
              )}
            </div>
          )}
          {pieces.length > 0 && (
            <div>
              <h3>For your portfolio</h3>
              <ul className="rows">
                {pieces.map((p) => (
                  <li key={p.id}>
                    <a href={`#/project/${p.id}`}>
                      <span className="what">
                        <b>{p.title}</b>
                      </span>
                      <em>{s.projects[p.id]?.done ? 'finished' : `${p.hours} hours`}</em>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {js.length > 0 && (
            <div>
              <h3>Projects that use this</h3>
              <ul className="rows">
                {js.map((p) => (
                  <li key={p.id}>
                    <a href={`#/project/${p.id}`}>
                      <span className="what">
                        <b>{p.title}</b>
                      </span>
                      <em>{s.projects[p.id]?.done ? 'shipped' : p.kind === 'challenge' ? 'one screen' : `${p.milestones} milestones`}</em>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {probs.length > 0 && (
            <div>
              <h3>Problems to practise on</h3>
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
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
export function RoutesPage({ idx }: X) {
  useTitle('Routes');
  const cur = useStore((s) => s.settings.route),
    done = useStore((s) => s.lessons);
  const take = (route: string) => {
    setSettings({ route });
    go('/');
  };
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
              <ol className="tilepath" aria-label="Courses, in order">
                {by.map((b) => (
                  <li key={b}>
                    <a href={`#/line/${b}`} title={LINE(idx, b).name}>
                      <Tile id={b} s={36} />
                      <span className="sr">{LINE(idx, b).name}</span>
                    </a>
                  </li>
                ))}
              </ol>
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
                <button className="quiet" onClick={() => take(r.id)}>
                  Take this route
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {cur && (
        <button className="quiet" onClick={() => take('')}>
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
