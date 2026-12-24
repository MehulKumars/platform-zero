/** Today: what to do now, how the week is going, and your path with the course you're on opened up. */
import { useMemo, useState, type CSSProperties } from 'react';
import { dayKey } from '../engine/dates.ts';
import { ACTIVE_KM, departures, nextLesson, stops, thisWeek, weeksKept } from '../engine/progress.ts';
import type { LessonMeta } from '../engine/types.ts';
import { Tile } from './glyphs.tsx';
import { Icon } from './icons.tsx';
import { hours, LINE, minutes, type X } from './shared.tsx';
import { Ring, STATE_NAME, useStations } from './stations.tsx';
import { useStore } from './store.tsx';
import { Welcome } from './welcome.tsx';

export function Week() {
  const s = useStore((x) => x),
    t = dayKey(),
    w = thisWeek(s, t),
    n = w.filter((d) => d.on).length,
    kept = weeksKept(s, t);
  return (
    <section className="week" aria-label="This week">
      <h2>{n >= s.settings.goal ? 'This week is kept' : `${n} of ${s.settings.goal} days this week`}</h2>
      <ol>
        {w.map((d) => (
          <li key={d.day} className={`${d.on ? 'on' : ''} ${d.today ? 'today' : ''}`} title={d.km ? `About ${minutes(d.km)}` : undefined}>
            <i>
              <b style={{ '--f': d.km ? Math.max(0.12, Math.min(1, d.km / (ACTIVE_KM * 3))) : 0 } as CSSProperties} />
            </i>
            <span>{new Date(`${d.day}T12:00`).toLocaleDateString('en', { weekday: 'short' })}</span>
          </li>
        ))}
      </ol>
      <p>{kept > 1 ? `${kept} weeks in a row. ` : ''}A day counts after about 15 minutes. Missing one is fine.</p>
    </section>
  );
}

const DO = { review: 'Review', lesson: 'Learn', problem: 'Practise', project: 'Build' } as const;
const ICON = { review: 'reload', lesson: 'learn', problem: 'practice', project: 'build' } as const;
const hello = () => {
  const h = new Date().getHours();
  return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};
export function Home({ idx }: X) {
  const s = useStore((x) => x),
    route = idx.routes.find((r) => r.id === s.settings.route),
    list = useMemo(() => (route ? stops(route, idx) : []), [route, idx]),
    next = nextLesson(s, idx, route),
    done = list.filter((l) => s.lessons[l.id]).length;
  if (!s.settings.welcomed) return <Welcome idx={idx} />;
  const open = Object.entries(s.projects)
    .filter(([, p]) => !p.done)
    .sort((a, b) => (a[1].at! < b[1].at! ? 1 : -1))
    .map(([id]) => idx.projects.find((p) => p.id === id))
    .find(Boolean);
  const plan: { kind: keyof typeof DO; title: string; detail: string; to: string; mins: string; line?: string }[] = departures(
    s,
    idx,
    new Date(),
  ).map((d) => ({ ...d, mins: `${d.mins} min` }));
  if (open)
    plan.push({
      kind: 'project',
      title: open.title,
      detail: `Milestone ${s.projects[open.id].step + 1} of ${open.milestones}`,
      to: `/project/${open.id}`,
      mins: 'Any time',
      line: open.line,
    });
  const [now, ...later] = plan;
  return (
    <div className="page today">
      <header className="head">
        <div>
          <h1>
            {hello()}
            {s.settings.name && `, ${s.settings.name}`}
          </h1>
        </div>
        <p className="date">{new Date().toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </header>
      <div className="split">
        <section className="plan" aria-label="Your plan for today">
          {now ? (
            <a href={`#${now.to}`} className={`upnow ${now.line ? `l-${now.line}` : ''}`}>
              {now.line ? (
                <Tile id={now.line} s={88} />
              ) : (
                <span className="tile plaintile" style={{ '--s': '88px' } as CSSProperties}>
                  <Icon n={ICON[now.kind]} s={38} />
                </span>
              )}
              <span className="what">
                <small>
                  {DO[now.kind]}
                  {now.line && `, ${LINE(idx, now.line).name}`}
                </small>
                <b>{now.title}</b>
                <span>{now.detail}</span>
              </span>
              <span className="upgo">
                <span className="btn">
                  Start
                  <Icon n="next" s={17} />
                </span>
                <span className="mins">{now.mins}</span>
              </span>
            </a>
          ) : (
            <div className="upnow">
              <span className="what">
                <b>You've finished everything on this route</b>
                <span>
                  Reviews will appear here when they're due. Until then, <a href="#/build">build something</a>.
                </span>
              </span>
            </div>
          )}
          {later.length > 0 && (
            <ul className="uplater">
              {later.map((d) => (
                <li key={d.kind}>
                  <a href={`#${d.to}`} className={d.line ? `l-${d.line}` : ''}>
                    {d.line ? (
                      <Tile id={d.line} s={44} />
                    ) : (
                      <span className="tile plaintile" style={{ '--s': '44px' } as CSSProperties}>
                        <Icon n={ICON[d.kind]} />
                      </span>
                    )}
                    <span className="what">
                      <small>{DO[d.kind]}</small>
                      <b>{d.title}</b>
                      <span>{d.detail}</span>
                    </span>
                    <span className="mins">{d.mins}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
        <Week />
      </div>
      <section className="yourroute">
        <div className="sectionhead">
          <h2>{route ? route.name : 'No route chosen'}</h2>
          <p>
            {route && (
              <>
                {done} of {list.length} lessons, {hours(list.filter((l) => !s.lessons[l.id]).reduce((a, l) => a + l.min, 0))} to go.{' '}
              </>
            )}
            <a href="#/routes">{route ? 'Change route' : 'Choose a route'}</a>
          </p>
        </div>
        {route ? (
          <Path idx={idx} list={list} next={next} key={route.id} />
        ) : (
          <p>
            You're exploring freely. <a href="#/courses">See all courses</a>.
          </p>
        )}
      </section>
    </div>
  );
}

/** Your route as a row of courses. One is open and shows its units; the rest wait as slim cards. */
function Path({ idx, list, next }: X & { list: LessonMeta[]; next?: LessonMeta }) {
  const st = useStations(idx),
    by = useMemo(() => {
      const m = new Map<string, LessonMeta[]>();
      for (const l of list) m.set(l.line, [...(m.get(l.line) ?? []), l]);
      return [...m];
    }, [list]),
    [on, setOn] = useState(next && by.some(([id]) => id === next.line) ? next.line : by[0]?.[0]),
    [say, setSay] = useState<LessonMeta>();
  const ok = (l: LessonMeta) => ['done', 'solid'].includes(st.get(l.id)!);
  return (
    <ol className="way">
      {by.map(([id, ls], i) => {
        const line = LINE(idx, id),
          n = ls.filter(ok).length,
          open = id === on,
          units = line.units
            .map((u) => ({ ...u, ls: ls.filter((l) => u.lessons.includes(l.id.split('/')[1])) }))
            .filter((u) => u.ls.length),
          tell = say?.line === id ? say : next?.line === id ? next : undefined;
        return (
          <li key={id} className={`l-${id} ${open ? 'open' : ''} ${n === ls.length ? 'all' : ''}`} style={{ '--i': i } as CSSProperties}>
            <button
              type="button"
              className="wayhead"
              aria-expanded={open}
              aria-controls={`way-${id}`}
              onClick={() => {
                setSay(undefined);
                setOn(id);
              }}
            >
              <Ring v={n / ls.length} s={46}>
                <Tile id={id} s={32} />
              </Ring>
              <span className="wayname">
                <b>{line.name}</b>
                <small>
                  {n} of {ls.length}
                </small>
              </span>
            </button>
            <div className="waybody" id={`way-${id}`} inert={!open}>
              <div>
                <p className="waysay">
                  {tell ? (
                    <>
                      <b>{tell.title}</b>
                      <span>{tell.goal}</span>
                    </>
                  ) : (
                    <>
                      <b>{line.name}</b>
                      <span>{line.about}</span>
                    </>
                  )}
                </p>
                <ul>
                  {units.map((u) => (
                    <li key={u.name}>
                      <span>{u.name}</span>
                      <span className="chips">
                        {u.ls.map((l) => (
                          <a
                            key={l.id}
                            href={`#/learn/${l.id}`}
                            className={`${st.get(l.id)} ${l.capstone ? 'cap' : ''} ${l.id === next?.id ? 'here' : ''}`}
                            aria-label={`${l.title}, ${STATE_NAME[st.get(l.id)!]}${l.id === next?.id ? ', next' : ''}`}
                            onPointerEnter={() => setSay(l)}
                            onPointerLeave={() => setSay(undefined)}
                            onFocus={() => setSay(l)}
                          />
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
                <a className="wayto" href={`#/line/${id}`}>
                  Open the course
                  <Icon n="next" s={16} />
                </a>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
