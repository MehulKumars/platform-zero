/** You: what you've done, what's worth another look, what you've saved, and your settings and data. */
import { useMemo, useState } from 'react';
import { addDays, dayKey, weekOf } from '../engine/dates.ts';
import { ACTIVE_KM, totalKm } from '../engine/progress.ts';
import { download } from '../web/export.ts';
import { Week } from './home.tsx';
import { Icon } from './icons.tsx';
import { Stamp, useStations } from './stations.tsx';
import { Head, ImportButton, LINE, minutes, Seg, useTitle, type X } from './shared.tsx';
import { erase, exportFile, get, go, set, setSettings, useStorageOk, useStore } from './store.tsx';
import { toast } from './toast.tsx';

export const saveProgress = () => download(exportFile(), `platform-zero-progress-${dayKey()}.json`);
function Calendar() {
  const days = useStore((s) => s.days),
    t = dayKey(),
    first = addDays(weekOf(t), -7 * 17),
    weeks = Array.from({ length: 18 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(first, w * 7 + d)));
  const n = Object.entries(days).filter(([d, k]) => d >= first && k >= ACTIVE_KM).length;
  return (
    <figure className="calendar">
      <div role="img" aria-label={`${n} active days in the last 18 weeks`}>
        {weeks.map((w) => (
          <span key={w[0]}>
            {w.map((d) => {
              const k = days[d] ?? 0;
              return (
                <i
                  key={d}
                  className={d > t ? 'later' : `h${k === 0 ? 0 : k < ACTIVE_KM ? 1 : k < 30 ? 2 : 3}`}
                  title={`${d}: ${k ? `about ${minutes(k)}` : 'nothing yet'}`}
                />
              );
            })}
          </span>
        ))}
      </div>
      <figcaption>
        {n} active {n === 1 ? 'day' : 'days'} in the last 18 weeks
      </figcaption>
    </figure>
  );
}
export function Me({ idx }: X) {
  const s = useStore((x) => x),
    st = useStations(idx),
    ok = useStorageOk();
  useTitle('Me');
  const solid = idx.lessons.filter((l) => st.get(l.id) === 'solid').length,
    done = Object.keys(s.lessons).length,
    sol = Object.values(s.problems).filter((p) => p.solved),
    shipped = idx.projects.filter((p) => s.projects[p.id]?.done);
  /* Lessons where first answers were often wrong, or help was needed: worth another look. */
  const shaky = useMemo(() => {
    const by = new Map<string, [number, number]>();
    for (const [k, v] of Object.entries(s.steps)) {
      const id = k.split('#')[0];
      if (!s.lessons[id]) continue;
      const [m, n] = by.get(id) ?? [0, 0];
      by.set(id, [m + (v.first === false || v.peeked ? 1 : 0), n + 1]);
    }
    return [...by]
      .filter(([, [m, n]]) => m >= 2 && m / n >= 0.35)
      .sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1])
      .slice(0, 5)
      .map(([id]) => idx.lessons.find((l) => l.id === id))
      .filter((l) => !!l);
  }, [s.steps, s.lessons, idx]);
  const saved = Object.entries(s.marks)
    .sort((a, b) => (a[1] < b[1] ? 1 : -1))
    .map(([id]) =>
      id.startsWith('p:')
        ? { id, to: `/problem/${id.slice(2)}`, t: idx.problems.find((p) => p.id === id.slice(2))?.title, k: 'Problem' }
        : id.startsWith('j:')
          ? { id, to: `/project/${id.slice(2)}`, t: idx.projects.find((p) => p.id === id.slice(2))?.title, k: 'Project' }
          : { id, to: `/learn/${id}`, t: idx.lessons.find((l) => l.id === id)?.title, k: 'Lesson' },
    )
    .filter((x) => x.t);
  const wipe = () => {
    const was = get();
    erase();
    go('/');
    toast('Everything is deleted.', () => {
      set(() => was);
    });
  };
  return (
    <div className="page">
      <Head title={s.settings.name || 'You'}>
        {totalKm(s)
          ? `About ${minutes(totalKm(s))} of practice since ${new Date(`${s.started}T12:00`).toLocaleDateString('en', { day: 'numeric', month: 'long' })}.`
          : 'Your progress will collect here.'}
      </Head>
      <div className="split">
        <section>
          <Calendar />
          <dl className="facts">
            <div>
              <dt>Lessons done</dt>
              <dd>
                {done} <small>of {idx.lessons.length}</small>
              </dd>
            </div>
            <div>
              <dt>Remembered after weeks</dt>
              <dd>{solid}</dd>
            </div>
            <div>
              <dt>Problems solved</dt>
              <dd>
                {sol.length}{' '}
                <small>
                  of {idx.problems.length}
                  {sol.some((p) => p.unaided) && `, ${sol.filter((p) => p.unaided).length} without help`}
                </small>
              </dd>
            </div>
            <div>
              <dt>Projects shipped</dt>
              <dd>{shipped.length}</dd>
            </div>
          </dl>
        </section>
        <Week />
      </div>
      {shaky.length > 0 && (
        <section>
          <h2>Worth another look</h2>
          <p>These took you more than one try. Going back once usually settles them.</p>
          <ul className="rows">
            {shaky.map((l) => (
              <li key={l.id}>
                <a href={`#/learn/${l.id}`}>
                  <span className="what">
                    <b>{l.title}</b>
                    <span>{l.goal}</span>
                  </span>
                  <em>{LINE(idx, l.line).name}</em>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {saved.length > 0 && (
        <section>
          <h2>Saved for later</h2>
          <ul className="rows">
            {saved.map((x) => (
              <li key={x.id}>
                <a href={`#${x.to}`}>
                  <span className="what">
                    <b>{x.t}</b>
                  </span>
                  <em>{x.k}</em>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {shipped.length > 0 && (
        <section>
          <h2>Shipped</h2>
          <ul className="rows">
            {shipped.map((p) => (
              <li key={p.id}>
                <a href={`#/project/${p.id}`}>
                  <span className="what">
                    <b>{p.title}</b>
                    <span>{p.pitch}</span>
                  </span>
                  <em>{s.projects[p.id].done}</em>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Stamps idx={idx} />
      <section>
        <h2>Settings</h2>
        <div className="settings">
          <label>
            Name
            <input
              value={s.settings.name}
              maxLength={40}
              onChange={(e) => setSettings({ name: e.target.value })}
              autoComplete="off"
              placeholder="Optional"
            />
          </label>
          <div>
            <span className="lab">Theme</span>
            <Seg
              label="Theme"
              value={s.settings.theme}
              options={[
                ['auto', 'Device'],
                ['light', 'Light'],
                ['dark', 'Dark'],
              ]}
              set={(theme) => setSettings({ theme })}
            />
          </div>
          <div>
            <span className="lab">Days a week</span>
            <Seg
              label="Days a week"
              value={s.settings.goal}
              options={[2, 3, 4, 5, 6, 7].map((n) => [n, String(n)])}
              set={(goal) => setSettings({ goal })}
            />
          </div>
          <div>
            <span className="lab">Lesson text</span>
            <Seg
              label="Lesson text"
              value={s.settings.text ?? 17}
              options={[
                [16, 'S'],
                [17, 'M'],
                [19, 'L'],
                [21, 'XL'],
              ]}
              set={(text) => setSettings({ text })}
            />
          </div>
          <div>
            <span className="lab">Code</span>
            <Seg
              label="Code size"
              value={s.settings.font}
              options={[
                [13, 'S'],
                [15, 'M'],
                [17, 'L'],
                [20, 'XL'],
              ]}
              set={(font) => setSettings({ font })}
            />
          </div>
        </div>
      </section>
      <section>
        <h2>Your data</h2>
        <p>
          Everything stays in this browser. There's no account and no tracking. To move to another device, or to be safe, save it to a file.
        </p>
        {!ok && <p className="badtext">This browser isn't letting the page save. Download your progress before you close it.</p>}
        <div className="row">
          <button onClick={saveProgress}>
            <Icon n="download" s={18} />
            Save my progress
          </button>
          <ImportButton>Load a saved file</ImportButton>
          <button className="quiet danger" onClick={wipe}>
            Delete everything
          </button>
        </div>
      </section>
    </div>
  );
}
function Stamps({ idx }: X) {
  const done = useStore((s) => s.lessons),
    lines = idx.lines.filter((l) => idx.lessons.some((x) => x.line === l.id && done[x.id])),
    [open, setOpen] = useState<string>();
  if (!lines.length) return null;
  const cur = lines.some((l) => l.id === open) ? open : lines[0].id,
    l = lines.find((x) => x.id === cur)!;
  return (
    <section className="stamps">
      <div className="sectionhead">
        <h2>Stamp book</h2>
        {lines.length > 1 && (
          <label className="sr-label">
            <span className="sr">Course</span>
            <select value={cur} onChange={(e) => setOpen(e.target.value)}>
              {lines.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="sheet">
        {idx.lessons
          .filter((x) => x.line === cur)
          .map((x) => (
            <a key={x.id} href={`#/learn/${x.id}`} title={x.title}>
              <Stamp l={x} short={l.short} at={done[x.id]} />
            </a>
          ))}
      </div>
    </section>
  );
}
