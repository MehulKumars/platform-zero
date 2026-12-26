/** The pictures between the text: code beside its result, labelled code, who asks whom, boxes inside boxes, and new words. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { AnatomyStep, FlowStep, NestStep, PicStep, SeeStep, WordsStep } from '../engine/types.ts';
import { Html, Inline } from './bits.tsx';
import { useLoad } from './store.tsx';

/** A real page without scripts, as tall as what's in it. */
function Page({ doc, title }: { doc: string; title: string }) {
  const f = useRef<HTMLIFrameElement>(null),
    [h, setH] = useState(90);
  const fit = () => {
    const d = f.current?.contentDocument;
    if (d?.body) setH(Math.min(460, Math.max(64, Math.ceil(d.documentElement.getBoundingClientRect().height))));
  };
  useEffect(() => {
    const o = new ResizeObserver(fit);
    o.observe(f.current!);
    return () => o.disconnect();
  }, []);
  return <iframe ref={f} title={`Result: ${title}`} sandbox="allow-same-origin" srcDoc={doc} onLoad={fit} style={{ height: h }} />;
}
export function See({ s }: { s: SeeStep }) {
  return (
    <figure className={`fig see n${s.panes.length}`}>
      {s.title && <figcaption>{s.title}</figcaption>}
      <div className="seebox">
        <div className="seecode">
          {s.panes.map((p) => (
            <div key={p.name}>
              <small>{p.name}</small>
              <pre tabIndex={0} aria-label={`${p.name} code`}>
                <code dangerouslySetInnerHTML={{ __html: p.html }} />
              </pre>
            </div>
          ))}
        </div>
        <div className="seeout">
          <small>{s.doc ? 'On the page' : 'What it shows'}</small>
          {s.doc ? <Page doc={s.doc} title={s.title} /> : <pre tabIndex={0}>{s.output || 'Nothing'}</pre>}
        </div>
      </div>
      {s.note && <Html html={s.note} />}
    </figure>
  );
}

export function Anatomy({ s }: { s: AnatomyStep }) {
  const [on, setOn] = useState(-1);
  return (
    <figure className="fig anat">
      {s.title && <figcaption>{s.title}</figcaption>}
      <div className="anatcode" style={{ '--wide': s.wide } as CSSProperties}>
        {s.lines.map((html, i) => {
          const mine = s.parts.map((p, k) => ({ ...p, k })).filter((p) => p.line === i),
            rows = Math.max(-1, ...mine.map((p) => p.row)) + 1;
          return (
            <div key={i} className="anatline">
              <code dangerouslySetInnerHTML={{ __html: html || ' ' }} />
              {mine
                .filter((p) => p.k === on)
                .map((p) => (
                  <i key={p.k} className="lit" style={{ left: `${p.a}ch`, width: `${p.b - p.a}ch` }} />
                ))}
              {rows > 0 && (
                <div className="brackets" style={{ height: `${rows * 2.1}em` }} aria-hidden="true">
                  {mine.map((p) => (
                    <span
                      key={p.k}
                      className={p.k === on ? 'on' : ''}
                      style={{ left: `${p.a + 0.12}ch`, width: `${p.b - p.a - 0.24}ch`, top: `${p.row * 2.1}em` }}
                    >
                      <b>{p.k + 1}</b>
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <ol>
        {s.parts.map((p, k) => (
          <li key={k} className={k === on ? 'on' : ''} onPointerEnter={() => setOn(k)} onPointerLeave={() => setOn(-1)}>
            <b>{p.name}</b>{' '}
            <span>
              <Inline html={p.html} />
            </span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

export function Flow({ s }: { s: FlowStep }) {
  const n = s.who.length;
  return (
    <figure className="fig flow" style={{ '--n': n } as CSSProperties}>
      {s.title && <figcaption>{s.title}</figcaption>}
      <div className="flowbox">
        <div className="who" aria-hidden="true">
          {s.who.map((w) => (
            <b key={w}>
              <Inline html={w} />
            </b>
          ))}
        </div>
        <ol>
          {s.steps.map((x, i) => {
            const a = Math.min(x.from, x.to || x.from),
              span = Math.abs((x.to || x.from) - x.from) || 1;
            return (
              <li key={i} className={x.to ? (x.to > x.from ? 'right' : 'left') : 'self'}>
                <span className="sr">
                  {s.who[x.from - 1].replace(/<[^>]+>/g, '')}
                  {x.to ? ` to ${s.who[x.to - 1].replace(/<[^>]+>/g, '')}: ` : ': '}
                </span>
                <span
                  className="msg"
                  style={{ marginLeft: `${((x.to ? a - 0.5 : a - 1) / n) * 100}%`, width: `${((x.to ? span : 1) / n) * 100}%` }}
                >
                  <Inline html={x.html} />
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      {s.note && <Html html={s.note} />}
    </figure>
  );
}

export const Nest = ({ s }: { s: NestStep }) => (
  <figure className="fig nest">
    {s.title && <figcaption>{s.title}</figcaption>}
    <div className="nestbox">
      <pre tabIndex={0} aria-label="HTML code">
        <code dangerouslySetInnerHTML={{ __html: s.code }} />
      </pre>
      <div className="boxes" dangerouslySetInnerHTML={{ __html: s.html }} />
    </div>
    {s.note && <Html html={s.note} />}
  </figure>
);

export const Pic = ({ s }: { s: PicStep }) => (
  <figure className="fig pic">
    {s.title && <figcaption>{s.title}</figcaption>}
    <div className="picbox" role="img" aria-label={s.alt} dangerouslySetInnerHTML={{ __html: s.svg }} />
    {s.note && <Html html={s.note} />}
  </figure>
);

export const Words = ({ s }: { s: WordsStep }) => (
  <dl className="words">
    {s.items.map((w) => (
      <div key={w.word}>
        <dt>{w.word}</dt>
        <dd>
          <Inline html={w.html} />
        </dd>
      </div>
    ))}
  </dl>
);

type Known = Record<string, [word: string, html: string, lesson: string, title: string]>;
const load = () => fetch('content/words.json').then((r) => r.json() as Promise<Known>);
/** Tap a word with dots under it and see what it means. The words are marked while the site is built. */
export function Meaning({ root }: { root: React.RefObject<HTMLElement | null> }) {
  const { data } = useLoad(load, 'words');
  const [at, setAt] = useState<{ w: string; x: number; y: number; up: boolean }>();
  const wait = useRef(0);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const open = (b: HTMLElement) => {
      const r = b.getBoundingClientRect(),
        up = r.bottom + 190 > innerHeight;
      setAt({
        w: b.dataset.w!,
        x: Math.max(12, Math.min(r.left - 12, innerWidth - 332)),
        y: up ? innerHeight - r.top + 8 : r.bottom + 8,
        up,
      });
    };
    const find = (e: Event) => (e.target as HTMLElement).closest<HTMLElement>('.gloss');
    const click = (e: Event) => {
      const b = find(e);
      clearTimeout(wait.current);
      if (b) open(b);
      else if (!(e.target as HTMLElement).closest('.meaning')) setAt(undefined);
    };
    const over = (e: PointerEvent) => {
      const b = e.pointerType === 'mouse' ? find(e) : null;
      if (!b) return;
      clearTimeout(wait.current);
      wait.current = window.setTimeout(() => open(b), 180);
    };
    const out = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !find(e)) return;
      clearTimeout(wait.current);
      wait.current = window.setTimeout(() => setAt(undefined), 260);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAt(undefined);
      const b = e.key === 'Enter' || e.key === ' ' ? find(e) : null;
      if (!b) return;
      e.preventDefault();
      open(b);
    };
    const gone = () => setAt(undefined);
    document.addEventListener('click', click);
    document.addEventListener('keydown', key);
    addEventListener('scroll', gone, { passive: true });
    el.addEventListener('pointerover', over);
    el.addEventListener('pointerout', out);
    return () => {
      clearTimeout(wait.current);
      document.removeEventListener('click', click);
      document.removeEventListener('keydown', key);
      removeEventListener('scroll', gone);
      el.removeEventListener('pointerover', over);
      el.removeEventListener('pointerout', out);
    };
  }, []);
  const k = at && data?.[at.w];
  return (
    <div role="status">
      {at && k && (
        <div
          className="meaning"
          style={{ left: at.x, [at.up ? 'bottom' : 'top']: at.y }}
          onPointerEnter={() => clearTimeout(wait.current)}
          onPointerLeave={() => setAt(undefined)}
        >
          <b>{k[0]}</b>
          <p>
            <Inline html={k[1]} />
          </p>
          <a href={`#/learn/${k[2]}`}>Taught in: {k[3]}</a>
        </div>
      )}
    </div>
  );
}
