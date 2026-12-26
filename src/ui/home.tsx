/** Today: where you are on your route, what to do now, how the week is going, and what comes after. */
import { useMemo, type CSSProperties } from 'react';
import { dayKey } from '../engine/dates.ts';
import { ACTIVE_KM, departures, nextLesson, stops, thisWeek, weeksKept } from '../engine/progress.ts';
import { Tile } from './glyphs.tsx';
import { Icon } from './icons.tsx';
import { hours, LINE, minutes, type X } from './shared.tsx';
import { RouteLine, StageNow } from './route.tsx';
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
    done = list.filter((l) => s.lessons[l.id]).length,
    todo = list.filter((l) => !s.lessons[l.id] && l.id !== next?.id),
    from = next ? todo.findIndex((l) => list.indexOf(l) > list.indexOf(next)) : 0,
    soon = from < 0 ? [] : todo.slice(from, from + 6);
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
      {route ? (
        <section className="yourroute" aria-labelledby="routeh">
          <div className="sectionhead">
            <h2 id="routeh">{route.name}</h2>
            <p className="routelinks">
              <span>
                {done} of {list.length} lessons, {hours(list.filter((l) => !s.lessons[l.id]).reduce((a, l) => a + l.min, 0))} to go
              </span>
              <a href={`#/route/${route.id}`}>See every lesson</a>
              <a href="#/routes">Change route</a>
            </p>
          </div>
          {route.stages ? (
            <StageNow idx={idx} r={route} next={next} />
          ) : (
            <RouteLine idx={idx} list={list} next={next} to={(l) => `/route/${route.id}/${l}`} slim />
          )}
        </section>
      ) : (
        <p className="yourroute">
          You're exploring freely. <a href="#/courses">See all courses</a> or <a href="#/routes">choose a route</a>.
        </p>
      )}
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
      {soon.length > 0 && (
        <section className="soon" aria-labelledby="soonh">
          <h2 id="soonh">After that</h2>
          <ol>
            {soon.map((l) => (
              <li key={l.id}>
                <a href={`#/learn/${l.id}`} className={`l-${l.line}`}>
                  <Tile id={l.line} s={40} />
                  <span className="what">
                    <b>{l.title}</b>
                    <span>{l.goal}</span>
                  </span>
                  <span className="mins">{l.min} min</span>
                </a>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
