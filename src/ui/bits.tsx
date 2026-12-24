import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { CodeStep, Lang } from '../engine/types.ts';
import { LANG_NAME } from '../engine/types.ts';
import { explain } from '../engine/errors.ts';
import type { RunResult, Table, TraceFrame, TraceVal } from '../run/protocol.ts';

export function Html({ html, className }: { html: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  /* Code or tables wider than the screen can be scrolled with the keyboard too. */
  useEffect(() => {
    ref.current?.querySelectorAll<HTMLElement>('pre, .table').forEach((e) => {
      if (e.scrollWidth > e.clientWidth + 1) e.tabIndex = 0;
    });
  }, [html]);
  return <div ref={ref} className={`prose ${className ?? ''}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
export const Inline = ({ html }: { html: string }) => <span dangerouslySetInnerHTML={{ __html: html }} />;
/** Turns `code` in plain strings into code tags without touching HTML. */
export const Ticks = ({ text }: { text: string }) => (
  <>{text.split(/(`[^`]+`)/).map((p, i) => (p[0] === '`' && p.length > 1 ? <code key={i}>{p.slice(1, -1)}</code> : p))}</>
);
export const clean = (s: string) =>
  s
    .replace(/^\(nothing\)$/, '')
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .trim();
export function shuffle<T>(xs: T[], seed: string): T[] {
  let h = 7;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1540483477) >>> 0;
    const j = h % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const TableView = ({ t }: { t: Table }) => (
  <div className="table">
    <table>
      <thead>
        <tr>
          {t.cols.map((c, i) => (
            <th key={i}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {t.rows.slice(0, 50).map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j} className={c === null ? 'null' : typeof c === 'number' ? 'num' : ''}>
                {c === null ? 'NULL' : String(c)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    {t.rows.length === 0 && <p className="hintline">No rows.</p>}
    {t.rows.length > 50 && <p className="hintline">Showing 50 of {t.rows.length} rows.</p>}
  </div>
);

export function Output({ r, lang }: { r: RunResult; lang: Lang }) {
  const why = r.error && explain(lang, r.error.message);
  return (
    <div className="output">
      {r.tables?.map((t, i) => (
        <TableView key={i} t={t} />
      ))}
      {r.stdout && <pre className="stdout">{r.stdout}</pre>}
      {r.error && (
        <div className="err" role="alert">
          <p>
            <b>
              {r.error.kind === 'compile'
                ? `${LANG_NAME[lang]} can't run this yet`
                : r.error.kind === 'timeout'
                  ? 'Stopped'
                  : r.error.kind === 'internal'
                    ? 'It could not start'
                    : 'It stopped with an error'}
            </b>
            {r.error.line ? ` on line ${r.error.line}` : ''}
          </p>
          {r.error.kind !== 'timeout' ? <pre>{r.error.message}</pre> : <p>{r.error.message.replace('Stopped: ', '')}</p>}
          {why && (
            <p>
              <Ticks text={why} />
            </p>
          )}
        </div>
      )}
      {!r.stdout && !r.error && !r.tables?.length && !r.checks.length && !r.cases && (
        <p className="hintline">It ran and printed nothing.</p>
      )}
    </div>
  );
}
export const Checks = ({ r }: { r: RunResult }) => (
  <ul className="checks" aria-live="polite">
    {r.checks.map((c, i) => (
      <li key={i} className={c.ok ? 'ok' : 'bad'}>
        <span>{c.label}</span>
        {!c.ok && c.want !== undefined && (
          <dl>
            <dt>Yours</dt>
            <dd>
              <code>{c.got}</code>
            </dd>
            <dt>Expected</dt>
            <dd>
              <code>{c.want}</code>
            </dd>
          </dl>
        )}
      </li>
    ))}
  </ul>
);

const POINTERS = /^(i|j|k|l|r|lo|hi|mid|left|right|start|end|low|high|read|write|at|a|b|fast|slow|top|bottom|c)$/;
function Val({ v, marks }: { v: TraceVal; marks: [string, number][] }) {
  if (v.k === 'v') return <code>{v.s}</code>;
  if (v.k === 'd')
    return (
      <span className="tdict">
        {v.items.length ? (
          v.items.map(([k, x], i) => (
            <span key={i}>
              <code>{k}</code>
              <code>{x}</code>
            </span>
          ))
        ) : (
          <code>{'{}'}</code>
        )}
        {v.more > 0 && <em>+{v.more}</em>}
      </span>
    );
  return (
    <span className="tlist">
      {v.items.length ? (
        v.items.map((x, i) => (
          <span key={i}>
            <code>{x}</code>
            <small>
              {marks
                .filter((m) => m[1] === i)
                .map((m) => m[0])
                .join(' ')}
            </small>
          </span>
        ))
      ) : (
        <code>empty {v.kind}</code>
      )}
      {v.more > 0 && <em>+{v.more}</em>}
    </span>
  );
}
/** Walks through a recorded Python run, one line at a time, showing what every name holds. */
export function Tracer({
  frames,
  stdout,
  onLine,
  close,
}: {
  frames: TraceFrame[];
  stdout: string;
  onLine: (n?: number) => void;
  close: () => void;
}) {
  const [i, setI] = useState(0),
    [play, setPlay] = useState(false),
    f = frames[i],
    prev = frames[i - 1];
  useEffect(() => {
    onLine(f?.line);
  }, [i]);
  useEffect(() => () => onLine(undefined), []);
  useEffect(() => {
    if (!play) return;
    if (i >= frames.length - 1) {
      setPlay(false);
      return;
    }
    const t = setTimeout(() => setI(i + 1), 550);
    return () => clearTimeout(t);
  }, [play, i]);
  if (!f) return null;
  const before = new Map(prev && prev.fn === f.fn ? prev.vars.map(([k, v]) => [k, JSON.stringify(v)]) : []),
    nums = f.vars.flatMap(([k, v]) => (v.k === 'v' && POINTERS.test(k) && /^-?\d+$/.test(v.s) ? [[k, +v.s] as [string, number]] : []));
  return (
    <section className="tracer" aria-label="Step through">
      <div className="row">
        <button className="quiet" onClick={() => setI(Math.max(0, i - 1))} disabled={!i}>
          Back
        </button>
        <button onClick={() => setI(Math.min(frames.length - 1, i + 1))} disabled={i >= frames.length - 1}>
          Next line
        </button>
        <button className="quiet" onClick={() => setPlay(!play)}>
          {play ? 'Pause' : 'Play'}
        </button>
        <button className="quiet" onClick={close}>
          Close
        </button>
      </div>
      <input
        type="range"
        min={0}
        max={frames.length - 1}
        value={i}
        onChange={(e) => {
          setPlay(false);
          setI(+e.target.value);
        }}
        aria-label="Step"
      />
      <p className="hintline">
        Step {i + 1} of {frames.length}
        {frames.length >= 1500 ? ' (only the first 1,500 are recorded)' : ''}:{' '}
        {f.event === 'return'
          ? `${f.fn === '<module>' ? 'the program' : f.fn + '()'} is finished`
          : f.event === 'exception'
            ? 'an error happened here'
            : `about to run line ${f.line}`}
        {f.fn !== '<module>' ? `, inside ${f.fn}()` : ''}.
      </p>
      <dl className="vars">
        {f.vars.length ? (
          f.vars.map(([k, v]) => (
            <div key={k} className={before.has(k) && before.get(k) === JSON.stringify(v) ? '' : 'new'}>
              <dt>{k}</dt>
              <dd>
                <Val v={v} marks={nums.filter((m) => m[0] !== k)} />
              </dd>
            </div>
          ))
        ) : (
          <p className="hintline">No names yet.</p>
        )}
      </dl>
      {stdout.slice(0, f.out) && <pre className="stdout">{stdout.slice(0, f.out)}</pre>}
    </section>
  );
}
export const Progress = ({ p }: { p: { msg: string; frac?: number } | null }) =>
  p ? (
    <div className="prog" role="status">
      <span>
        {p.msg}
        {p.frac !== undefined ? ` (${Math.round(p.frac * 100)}%)` : ' …'}
      </span>
      <i>
        <b style={{ width: p.frac === undefined ? '30%' : `${p.frac * 100}%` }} className={p.frac === undefined ? 'slide' : ''} />
      </i>
    </div>
  ) : null;
export function askTutor(what: string, lang: Lang, code: string, problem: string): string {
  return `I'm learning ${LANG_NAME[lang]} and I'm stuck. Please don't give me the solution. Ask me one question at a time that helps me find it myself.\n\nThe exercise: ${what}\n\nMy code:\n\`\`\`\n${code}\n\`\`\`\n\nWhat happens: ${problem || "I'm not sure how to start."}`;
}
export function CopyButton({ text, children }: { text: () => string; children: ReactNode }) {
  const [ok, setOk] = useState<boolean | null>(null);
  return (
    <button
      className="quiet"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text());
          setOk(true);
        } catch {
          setOk(false);
        }
        setTimeout(() => setOk(null), 2500);
      }}
    >
      {ok === null ? children : ok ? 'Copied' : 'Copying was blocked'}
    </button>
  );
}
export const seedTables = (seed: string): { name: string; cols: string }[] =>
  [...seed.matchAll(/create table (\w+)\s*\(([\s\S]*?)\);/gi)].map((m) => ({
    name: m[1],
    cols: m[2]
      .split(/,(?![^(]*\))/)
      .map((c) => c.trim().split(/\s+/)[0])
      .filter((c) => !/^(unique|primary|foreign|check)$/i.test(c))
      .join(', '),
  }));
export const testsFor = (s: CodeStep) =>
  s.lang === 'sql' ? JSON.stringify({ solution: s.solution, ordered: s.ordered, seed2: s.seed2, after: s.tests || undefined }) : s.tests;
export function useFocusOn(on: boolean) {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (on)
      r.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [on]);
  return r;
}
