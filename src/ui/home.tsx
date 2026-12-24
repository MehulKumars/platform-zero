/** Today: what to do now, how the week is going, and where you are on your route. */
import { useMemo } from 'react';
import { dayKey } from '../engine/dates.ts';
import { ACTIVE_KM, departures, nextLesson, stops, thisWeek, weeksKept } from '../engine/progress.ts';
import { RouteMap } from './routemap.tsx';
import type { X } from './shared.tsx';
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
      <ol>
        {w.map((d) => (
          <li key={d.day} className={`${d.on ? 'on' : d.km ? 'some' : ''} ${d.today ? 'today' : ''}`}>
            <span>{new Date(`${d.day}T12:00`).toLocaleDateString('en', { weekday: 'short' })}</span>
            <i title={`${d.km} km`} />
          </li>
        ))}
      </ol>
      <p>
        <b>{n >= s.settings.goal ? 'This week is kept.' : `${n} of ${s.settings.goal} days`}</b>{' '}
        {kept > 1 ? `${kept} weeks in a row. ` : ''}
        <span>A day counts from {ACTIVE_KM} km, about 15 minutes. Missing one is fine.</span>
      </p>
    </section>
  );
}

const DO = { review: 'Review', lesson: 'Learn', problem: 'Practise', project: 'Build' } as const;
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
      mins: 'any time',
      line: open.line,
    });
  return (
    <div className="page today">
      <header className="head">
        <div>
          <h1>{s.settings.name ? `Today, ${s.settings.name}` : 'Today'}</h1>
        </div>
        <p className="date">{new Date().toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </header>
      <div className="split">
        <section className="plan" aria-label="Your plan for today">
          <ol>
            {plan.map((d, i) => (
              <li key={d.kind} className={i ? '' : 'first'}>
                <a href={`#${d.to}`}>
                  <i className="stop" />
                  <span className="what">
                    <small>
                      {DO[d.kind]}
                      {d.line && <>, {idx.lines.find((l) => l.id === d.line)?.name}</>}
                    </small>
                    <b>{d.title}</b>
                    <span>{d.detail}</span>
                  </span>
                  <span className="mins">{d.mins}</span>
                  {i === 0 && <span className="btn">Start</span>}
                </a>
              </li>
            ))}
            {!plan.length && (
              <li className="first">
                <div>
                  <b>You've finished everything on this route.</b>
                  <p>
                    Reviews will appear here when they're due. Until then, <a href="#/build">build something</a>.
                  </p>
                </div>
              </li>
            )}
          </ol>
        </section>
        <Week />
      </div>
      <section className="yourroute">
        <div className="sectionhead">
          <h2>{route ? route.name : 'No route chosen'}</h2>
          <p>
            {route && (
              <>
                {done} of {list.length} stations.{' '}
              </>
            )}
            <a href="#/routes">{route ? 'Change route' : 'Choose a route'}</a>
          </p>
        </div>
        {route ? (
          <RouteMap idx={idx} list={list} next={next} />
        ) : (
          <p>
            You're exploring freely. <a href="#/courses">See all courses</a>.
          </p>
        )}
        {route && (
          <ul className="legend">
            <li>
              <i className="new" />
              to do
            </li>
            <li>
              <i className="open" />
              started
            </li>
            <li>
              <i className="done" />
              done
            </li>
            <li>
              <i className="solid" />
              remembered weeks later
            </li>
            <li>
              <i className="cap" />
              project
            </li>
          </ul>
        )}
      </section>
    </div>
  );
}
