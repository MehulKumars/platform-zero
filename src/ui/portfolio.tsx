/** A portfolio piece: made in a design tool, thought through here. The notes at each stage add up to a case study. */
import { useMemo, useRef, useState } from 'react';
import { dayKey } from '../engine/dates.ts';
import { asMarkdown, asPage, caseStudy, stageDone, type Notes } from '../engine/casestudy.ts';
import { KM } from '../engine/progress.ts';
import type { Project } from '../engine/types.ts';
import { Html, Inline } from './bits.tsx';
import { setNote, Why } from './blocks.tsx';
import { Icon } from './icons.tsx';
import { Head, Mark, Report, useTitle, type X } from './shared.tsx';
import { gain, set, useDraft, useStore } from './store.tsx';
import { toast } from './toast.tsx';

const download = (text: string, name: string, type: string) => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const fileName = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50) || 'case-study';

export function PortfolioPiece({ p }: X & { p: Project }) {
  const base = `pf:${p.id}/`,
    all = useStore((s) => s.notes),
    who = useStore((s) => s.settings.name),
    st = useStore((s) => s.projects[p.id]),
    [ticks, setTicks] = useDraft<string[]>(`pf/${p.id}`, []),
    notes = useMemo<Notes>(
      () =>
        Object.fromEntries(
          Object.entries(all)
            .filter(([k]) => k.startsWith(base))
            .map(([k, v]) => [k.slice(base.length), v]),
        ),
      [all, base],
    ),
    reached = Math.min(st?.step ?? 0, p.milestones.length),
    [view, setView] = useState(Math.min(reached, p.milestones.length - 1)),
    [hints, setHints] = useState(0),
    top = useRef<HTMLDivElement>(null),
    done = !!st?.done,
    m = p.milestones[view],
    ok = stageDone(m, view, notes, ticks),
    study = useMemo(() => caseStudy(p, notes, reached + 1), [p, notes, reached]),
    name = notes.name?.trim() || p.title;
  useTitle(p.title);
  const go = (i: number) => {
    setView(i);
    setHints(0);
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' }));
  };
  const finish = () => {
    if (view === reached && !done) {
      const last = view === p.milestones.length - 1;
      set((s) => ({
        ...s,
        projects: {
          ...s.projects,
          [p.id]: { ...s.projects[p.id], step: view + 1, at: new Date().toISOString(), ...(last ? { done: dayKey() } : {}) },
        },
      }));
      gain(last ? KM.interview * 2 : KM.code * 2);
    }
    if (view < p.milestones.length - 1) go(view + 1);
    else requestAnimationFrame(() => document.getElementById('case-study')?.scrollIntoView({ block: 'start' }));
  };
  const tick = (id: string) => setTicks(ticks.includes(id) ? ticks.filter((x) => x !== id) : [...ticks, id]);
  const left = [
    m.fields!.filter((f) => f.kind !== 'picture' && !ok.fields[f.key]).length,
    m.checks!.length - m.checks!.filter((_, i) => ticks.includes(`${view}.${i}`)).length,
  ];
  return (
    <div className={`page project pfpage l-${p.line}`}>
      <a className="crumb" href="#/build">
        <Icon n="back" s={16} />
        Build
      </a>
      <Head title={p.title} side={<Mark id={`j:${p.id}`} what="project" />}>
        {p.pitch}
      </Head>
      <p className="meta">
        A portfolio piece, made in Figma or any design tool. You'll practise {p.skills.join(', ')}. About {p.hours} hours.
      </p>
      <details className="brief" open={!reached}>
        <summary>The brief</summary>
        <Html html={p.intro} />
      </details>
      <section className="pfsubject">
        <h2>Choose your subject</h2>
        <p>
          Pick a real business, person or place you can reach. A piece nobody else has beats a copy of this list, so use these as a start.
        </p>
        <ul>
          {p.subjects!.map((x) => (
            <li key={x.title}>
              <button aria-pressed={notes.name === x.title} onClick={() => setNote(`${base}name`, x.title)}>
                <b>{x.title}</b>
                <span>{x.text}</span>
              </button>
            </li>
          ))}
        </ul>
        <label>
          <b>Your project's name</b>
          <input
            value={notes.name ?? ''}
            maxLength={80}
            onChange={(e) => setNote(`${base}name`, e.target.value)}
            placeholder="Your own idea goes here"
          />
        </label>
      </section>
      <div className="milestones" ref={top}>
        <ol aria-label="Stages">
          {p.milestones.map((x, i) => (
            <li key={x.title} className={i < reached || done ? 'done' : i === reached ? 'now' : ''}>
              <button aria-pressed={i === view} disabled={i > reached && !done} onClick={() => go(i)}>
                <i />
                {x.title}
              </button>
            </li>
          ))}
        </ol>
        <div className="pfstage">
          <h2>{m.title}</h2>
          <Html html={m.brief} />
          {m.fields!.some((f) => f.kind !== 'picture') && (
            <div className="pffields">
              {m.fields!.map(
                (f) =>
                  f.kind !== 'picture' && (
                    <label key={f.key}>
                      <b>{f.label}</b>
                      {f.help && <Inline html={f.help} />}
                      {f.kind === 'link' ? (
                        <input
                          type="url"
                          inputMode="url"
                          value={notes[f.key] ?? ''}
                          placeholder="https://"
                          aria-invalid={!!notes[f.key] && !ok.fields[f.key]}
                          onChange={(e) => setNote(base + f.key, e.target.value)}
                        />
                      ) : (
                        <textarea rows={4} value={notes[f.key] ?? ''} onChange={(e) => setNote(base + f.key, e.target.value)} />
                      )}
                    </label>
                  ),
              )}
            </div>
          )}
          {m.fields!.some((f) => f.kind === 'picture') && (
            <p className="pfkeep">
              <Icon n="download" s={16} />
              <span>
                Save for your case study:{' '}
                {m
                  .fields!.filter((f) => f.kind === 'picture')
                  .map((f) => f.label)
                  .join('; ')}
                .
              </span>
            </p>
          )}
          <h3>Is it good enough?</h3>
          <p className="quietnote">Tick a line only when you could show it to someone.</p>
          <ul className="pfbar">
            {m.checks!.map((c, i) => (
              <li key={i}>
                <label>
                  <input type="checkbox" checked={ticks.includes(`${view}.${i}`)} onChange={() => tick(`${view}.${i}`)} />
                  <span>
                    <Inline html={c.text} />
                    {c.why && (
                      <small>
                        <Inline html={c.why} />
                      </small>
                    )}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <div className="row">
            <button disabled={!ok.all} onClick={finish}>
              {view < p.milestones.length - 1
                ? view < reached || done
                  ? 'Next stage'
                  : 'Finish this stage'
                : done
                  ? 'See the case study'
                  : 'Finish the piece'}
            </button>
            {hints < m.hints.length && (
              <button className="quiet" onClick={() => setHints(hints + 1)}>
                {hints ? 'Another tip' : 'Stuck? Get a tip'}
              </button>
            )}
            {!ok.all && (
              <span className="hintline">
                {[left[0] ? `${left[0]} ${left[0] === 1 ? 'answer' : 'answers'} to write` : '', left[1] ? `${left[1]} to tick` : '']
                  .filter(Boolean)
                  .join(', ')}
              </span>
            )}
          </div>
          {m.hints.slice(0, hints).map((h, i) => (
            <div className="pftip" key={i}>
              <Html html={h} />
            </div>
          ))}
          {(view < reached || done) && <Why html={m.why} ok />}
        </div>
      </div>
      <section className="pfstudy" id="case-study">
        <h2>Your case study so far</h2>
        <p>
          This is built from what you write above. It's a first draft: put it in your own words and add the pictures before anyone sees it.
        </p>
        {study.length ? (
          <>
            <article>
              <h3>{name}</h3>
              {study.map((x) => (
                <div key={x.head}>
                  <h4>{x.head}</h4>
                  {x.parts.map((y, i) =>
                    y.kind === 'picture' ? (
                      <p className="pfslot" key={i}>
                        Picture: {y.text}
                      </p>
                    ) : y.kind === 'link' ? (
                      <p key={i}>
                        <a href={y.text} target="_blank" rel="noopener noreferrer">
                          {y.label}
                        </a>
                      </p>
                    ) : (
                      y.text.split(/\n{2,}/).map((z, j) => <p key={`${i}.${j}`}>{z}</p>)
                    ),
                  )}
                </div>
              ))}
            </article>
            <div className="row">
              <button onClick={() => download(asPage(name, p.pitch, who, study), `${fileName(name)}.html`, 'text/html')}>
                <Icon n="download" s={18} />
                Download as a web page
              </button>
              <button className="quiet" onClick={() => download(asMarkdown(name, p.pitch, study), `${fileName(name)}.md`, 'text/markdown')}>
                Download as text
              </button>
              <button
                className="quiet"
                onClick={() =>
                  navigator.clipboard.writeText(asMarkdown(name, p.pitch, study)).then(
                    () => toast('Copied. Paste it into your portfolio.'),
                    () => toast("Your browser didn't allow copying. Download it instead."),
                  )
                }
              >
                Copy
              </button>
            </div>
          </>
        ) : (
          <p className="empty">Nothing yet. Your first answers will appear here.</p>
        )}
        {done && p.stretch && (
          <>
            <h3>Take it further</h3>
            <Html html={p.stretch} />
          </>
        )}
      </section>
      <Report title={p.title} id={`projects/${p.id}`} />
    </div>
  );
}
