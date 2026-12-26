/** Lesson activities for the web: workspaces, live examples, and three ways to practise judgement. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { DemoStep, InspectStep, SortStep, SpotStep, StudioStep, WebStep } from '../engine/types.ts';
import { KM } from '../engine/progress.ts';
import type { Files } from '../web/types.ts';
import { projectFiles, zip, download } from '../web/export.ts';
import { attempt, useSt, Why } from './blocks.tsx';
import { Html, Inline, shuffle } from './bits.tsx';
import { Editor } from './editor.tsx';
import { setStep, useDraft } from './store.tsx';
import { Studio } from './studio.tsx';
import { Workshop } from './workshop.tsx';

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
export const save = (files: Files, kit: WebStep['kit'], title: string, about?: string) =>
  download(zip(projectFiles(files, kit, title, about), slug(title)), `${slug(title)}.zip`);

/** Hints one at a time, then the solution, for anything with a list of hints. */
export function useHelp(id: string, hints: string[], solved: boolean) {
  const st = useSt(id),
    n = st?.hints ?? 0,
    [open, setOpen] = useState(false);
  const button = !solved && n < hints.length && (
    <button className="quiet" onClick={() => setStep(id, (x) => ({ ...x, hints: n + 1 }))}>
      {n ? 'Another hint' : 'Hint'}
    </button>
  );
  const list = n > 0 && (
    <ol className="hints">
      {hints.slice(0, n).map((h, i) => (
        <li key={i}>
          <Html html={h} />
        </li>
      ))}
    </ol>
  );
  const may = solved || (st && (st.tries >= 3 || n >= hints.length));
  const show = may && !open && (
    <button
      className="quiet"
      onClick={() => {
        setOpen(true);
        if (!solved) setStep(id, (x) => ({ ...x, peeked: true }));
      }}
    >
      {solved ? 'Compare with our solution' : 'Show a solution'}
    </button>
  );
  return { button, list, show, open };
}
export function FileView({ files, title }: { files: Files; title: string }) {
  const names = Object.keys(files),
    [t, setT] = useState(names[0]);
  return (
    <div className="fileview">
      <h3 className="s">One way to do it</h3>
      <div className="files" role="tablist" aria-label="Files">
        {names.map((f) => (
          <button key={f} role="tab" aria-selected={f === t} onClick={() => setT(f)}>
            {f}
          </button>
        ))}
      </div>
      <Editor key={t} lang={t.split('.').pop()!} value={files[t] ?? ''} readOnly label={`${t}, our solution for ${title}`} />
    </div>
  );
}

const rows = (...all: Files[]) => Math.max(...all.flatMap((f) => Object.values(f)).map((x) => x.trimEnd().split('\n').length));
export function WebBlock({ s }: { s: WebStep }) {
  const st = useSt(s.id),
    help = useHelp(s.id, s.hints, !!st?.ok),
    goal = useMemo(() => (s.goal ? { ...s.files, ...s.solution } : undefined), [s]);
  return (
    <div className="block web wide">
      <div className="ask">
        <h2 className="t">{s.title}</h2>
        <Html html={s.prompt} />
      </div>
      <Workshop
        id={s.id}
        kit={s.kit}
        base={s.files}
        rows={s.kit === 'html' ? rows(s.files, s.solution) : undefined}
        locked={s.locked}
        open={s.open}
        url={s.url}
        title={s.title}
        tests={s.tests}
        names={s.names}
        goal={goal}
        onChecked={(ok) => attempt(s.id, ok, st?.hints ? KM.code - 1 : KM.code)}
        tools={
          <>
            {help.button}
            {help.show}
          </>
        }
        menu={[{ label: 'Download as a project', run: (f) => save(f, s.kit, s.title) }]}
        under={
          <div className="under">
            {help.list}
            {st?.ok && <Why html={s.why} ok />}
            {help.open && <FileView files={s.solution} title={s.title} />}
            {st?.peeked && !st.ok && <p className="quietnote">Now close it, and write it yourself.</p>}
          </div>
        }
      />
    </div>
  );
}
export const DemoBlock = ({ s }: { s: DemoStep }) => (
  <div className="block demo wide">
    <div className="ask">
      <h2 className="t">{s.title}</h2>
      <Html html={s.prompt} />
    </div>
    <Workshop
      id={s.id}
      kit={s.kit}
      base={s.files}
      rows={s.kit === 'html' ? rows(s.files) : undefined}
      open={s.open}
      url={s.url}
      title={s.title}
      menu={[{ label: 'Download as a project', run: (f) => save(f, s.kit, s.title) }]}
    />
    {s.why && <Html html={s.why} className="after" />}
  </div>
);
export function StudioBlock({ s }: { s: StudioStep }) {
  const st = useSt(s.id),
    help = useHelp(s.id, s.hints, !!st?.ok),
    [again, setAgain] = useState(0);
  return (
    <div className="block web wide">
      <div className="ask">
        <h2 className="t">{s.title}</h2>
        <Html html={s.prompt} />
      </div>
      <Studio
        key={again}
        id={s.id}
        start={s.start}
        title={s.title}
        tests={s.tests}
        names={s.names}
        palette={s.palette}
        onChecked={(ok) => attempt(s.id, ok, st?.hints ? KM.code - 1 : KM.code)}
        tools={
          <>
            {help.button}
            {help.show}
          </>
        }
        menu={[{ label: 'Download the page', run: (f) => save(f, 'html', s.title) }]}
        under={
          <div className="under">
            {help.list}
            {st?.ok && <Why html={s.why} ok />}
          </div>
        }
      />
      {help.open && (
        <div className="solution">
          <h3 className="s">One way to do it</h3>
          <Studio id={`${s.id}/ours`} start={s.solution} title={s.title} />
          <button className="link" onClick={() => setAgain(again + 1)}>
            Reload mine
          </button>
        </div>
      )}
    </div>
  );
}

/** Click the line that's wrong. Innocent lines explain why they're fine. */
export function SpotBlock({ s }: { s: SpotStep }) {
  const st = useSt(s.id),
    [tried, setTried] = useState<number[]>([]),
    over = !!st?.ok,
    [done, setDone] = useState(over),
    show = done || over;
  const pick = (n: number) => {
    if (show || tried.includes(n)) return;
    const ok = s.answers.includes(n);
    setTried([...tried, n]);
    if (ok) {
      attempt(s.id, tried.length === 0, KM.quiz);
      if (tried.length) setStep(s.id, (x) => ({ ...x, ok: true }));
      setDone(true);
    } else if (tried.length === 0) setStep(s.id, (x) => ({ ...x, tries: x.tries + 1, first: x.first ?? false }));
  };
  const last = tried.at(-1);
  return (
    <div className="block spot">
      <Html html={s.prompt} className="q" />
      <ol className="codelines" aria-label="Pick a line">
        {s.html.map((h, i) => {
          const n = i + 1,
            state = s.answers.includes(n) && show ? 'ok' : tried.includes(n) && !s.answers.includes(n) ? 'no' : '';
          return (
            <li key={n}>
              <button
                className={state}
                disabled={show || !s.code.split('\n')[i].trim()}
                onClick={() => pick(n)}
                aria-label={`Line ${n}: ${s.code.split('\n')[i].trim()}`}
              >
                <code dangerouslySetInnerHTML={{ __html: h || ' ' }} />
              </button>
            </li>
          );
        })}
      </ol>
      {!show && last !== undefined && (
        <p className="near" role="status">
          Line {last} is fine. {s.near[last] ?? 'Look for what happens at run time, not at how it looks.'}
        </p>
      )}
      {!show && tried.length >= 2 && (
        <button
          className="quiet"
          onClick={() => {
            setDone(true);
            setStep(s.id, (x) => ({ ...x, peeked: true }));
          }}
        >
          Show me
        </button>
      )}
      {show && <Why html={s.why} ok={st?.ok ? true : undefined} />}
    </div>
  );
}

/** Put cards into groups, by dragging or by tapping. */
export function SortBlock({ s }: { s: SortStep }) {
  const st = useSt(s.id),
    order = useMemo(
      () =>
        shuffle(
          s.items.map((_, i) => i),
          s.id,
        ),
      [s],
    );
  const [at, setAt] = useDraft<Record<number, number>>(s.id, {}),
    [held, setHeld] = useState<number | null>(null),
    [checked, setChecked] = useState(!!st?.ok),
    [drag, setDrag] = useState<{ i: number; x: number; y: number; over: number | null } | null>(null),
    cols = useRef<HTMLDivElement>(null);
  const left = order.filter((i) => at[i] === undefined),
    wrong = Object.entries(at).filter(([i, b]) => s.items[+i].bucket !== b).length;
  const put = (i: number, b: number | null) => {
    const n = { ...at };
    if (b === null) delete n[i];
    else n[i] = b;
    setAt(n);
    setHeld(null);
    setChecked(false);
  };
  const check = () => {
    setChecked(true);
    attempt(s.id, wrong === 0 && !left.length, KM.build);
  };
  const begin = (e: React.PointerEvent, i: number) => {
    if (e.button || (checked && !wrong)) return;
    const x0 = e.clientX,
      y0 = e.clientY,
      el = e.currentTarget as HTMLElement;
    let on = false,
      over: number | null = null;
    const go = (m: PointerEvent) => {
      if (!on && Math.hypot(m.clientX - x0, m.clientY - y0) < 6) return;
      on = true;
      m.preventDefault();
      document.body.classList.add('grabbing');
      const c = document.elementFromPoint(m.clientX, m.clientY)?.closest<HTMLElement>('[data-bucket]');
      over = c ? +c.dataset.bucket! : null;
      setDrag({ i, x: m.clientX, y: m.clientY, over });
    };
    const stop = (m: PointerEvent) => {
      removeEventListener('pointermove', go);
      removeEventListener('pointerup', stop);
      removeEventListener('pointercancel', stop);
      document.body.classList.remove('grabbing');
      setDrag(null);
      if (on) {
        el.dataset.dragged = '1';
        setTimeout(() => delete el.dataset.dragged, 50);
        if (m.type === 'pointerup' && over !== null) put(i, over);
      }
    };
    addEventListener('pointermove', go, { passive: false });
    addEventListener('pointerup', stop);
    addEventListener('pointercancel', stop);
  };
  const card = (i: number) => {
    const x = s.items[i],
      placed = at[i] !== undefined,
      ok = placed && x.bucket === at[i];
    return (
      <button
        key={i}
        data-i={i}
        className={`piece ${held === i ? 'held' : ''} ${checked && placed ? (ok ? 'ok' : 'bad') : ''} ${drag?.i === i ? 'gone' : ''}`}
        aria-pressed={held === i}
        onPointerDown={(e) => begin(e, i)}
        onClick={(e) => {
          if (!(e.currentTarget as HTMLElement).dataset.dragged) setHeld(held === i ? null : i);
        }}
      >
        <Inline html={x.html} />
        {checked && placed && <small>{ok ? <Inline html={x.why} /> : 'Not here.'}</small>}
      </button>
    );
  };
  return (
    <div className="block sort">
      <Html html={s.prompt} className="q" />
      {left.length > 0 && (
        <div className="pile" aria-label="Still to place">
          {left.map(card)}
        </div>
      )}
      <p className="quietnote" role="status">
        {held !== null
          ? 'Now tap the group it belongs to.'
          : left.length === s.items.length
            ? 'Drag each card into a group, or tap a card and then a group.'
            : ''}
      </p>
      <div className="bins" ref={cols}>
        {s.buckets.map((b, k) => (
          <section key={b} data-bucket={k} className={drag?.over === k ? 'over' : ''}>
            <button className="bin" disabled={held === null} onClick={() => held !== null && put(held, k)}>
              {b}
            </button>
            <div>{order.filter((i) => at[i] === k).map(card)}</div>
          </section>
        ))}
      </div>
      <div className="row">
        <button onClick={check} disabled={left.length > 0 || (checked && !wrong)}>
          Check it
        </button>
        {left.length > 0 && <span className="quietnote">{left.length} still to place</span>}
        {checked && wrong > 0 && (
          <>
            <span className="badtext">{wrong} in the wrong place</span>
            <button
              className="quiet"
              onClick={() => {
                const n = { ...at };
                for (const [i, b] of Object.entries(at)) if (s.items[+i].bucket !== b) delete n[+i];
                setAt(n);
                setChecked(false);
              }}
            >
              Take those out
            </button>
          </>
        )}
        {st && !st.ok && st.tries >= 2 && (
          <button
            className="quiet"
            onClick={() => {
              setStep(s.id, (x) => ({ ...x, peeked: true }));
              setAt(Object.fromEntries(s.items.map((x, i) => [i, x.bucket])));
              setChecked(true);
            }}
          >
            Show me
          </button>
        )}
      </div>
      {st?.ok && s.why && <Why html={s.why} ok />}
      {drag && (
        <div className="ghost" style={{ left: drag.x, top: drag.y }}>
          <Inline html={s.items[drag.i].html} />
        </div>
      )}
    </div>
  );
}

/** A drawn screen with problems in it. Click what would trip someone up. */
export function InspectBlock({ s }: { s: InspectStep }) {
  const st = useSt(s.id),
    host = useRef<HTMLDivElement>(null),
    [found, setFound] = useDraft<number[]>(s.id, st?.ok ? s.issues.map((_, i) => i) : []),
    [miss, setMiss] = useState(''),
    f = useRef(found);
  f.current = found;
  const all = found.length === s.issues.length;
  useEffect(() => {
    if (all && !st?.ok) {
      attempt(s.id, true, KM.build);
    }
  }, [all]);
  useEffect(() => {
    const el = host.current!,
      r = el.shadowRoot ?? el.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>*{box-sizing:border-box;cursor:pointer}:host{display:block;background:#fff;color:#1f2933}${s.css}\n[data-found]{outline:3px solid #1f6b41!important;outline-offset:2px}</style>${s.html}`;
    const hit = (e: Event) => {
      e.preventDefault();
      const t = e.composedPath()[0] as Element;
      if (!(t instanceof Element)) return;
      const cand = s.issues
        .map((x, i) => ({ i, el: t.closest(x.sel) }))
        .filter((x) => x.el)
        .sort((a, b) => (a.el!.contains(b.el!) ? 1 : -1));
      const c = cand.find((x) => !f.current.includes(x.i)) ?? cand[0];
      if (!c) return setMiss('That part is fine.');
      setMiss('');
      if (!f.current.includes(c.i)) setFound([...f.current, c.i]);
    };
    r.addEventListener('click', hit);
    r.addEventListener('submit', (e) => e.preventDefault());
    return () => r.removeEventListener('click', hit);
  }, [s]);
  useEffect(() => {
    const r = host.current?.shadowRoot;
    r?.querySelectorAll('[data-found]').forEach((e) => e.removeAttribute('data-found'));
    for (const i of found) r?.querySelectorAll(s.issues[i].sel).forEach((e) => e.setAttribute('data-found', ''));
  }, [found, s]);
  return (
    <div className="block inspect">
      <h2 className="t">{s.title}</h2>
      <Html html={s.prompt} />
      <div className="mock" ref={host} />
      <p className="quietnote" role="status">
        {all ? '' : miss || `${found.length} of ${s.issues.length} found`}
      </p>
      <ol className="found" aria-live="polite">
        {found.map((i) => (
          <li key={i}>
            <b>
              <Inline html={s.issues[i].label} />
            </b>
            <p>
              <Inline html={s.issues[i].why} />
            </p>
          </li>
        ))}
      </ol>
      {!all && (
        <button
          className="quiet"
          onClick={() => {
            const next = s.issues.findIndex((_, i) => !found.includes(i));
            setStep(s.id, (x) => ({ ...x, tries: x.tries + 1, hints: (x.hints ?? 0) + 1 }));
            setFound([...found, next]);
          }}
        >
          Show me one
        </button>
      )}
      {all && s.why && <Why html={s.why} ok />}
    </div>
  );
}
