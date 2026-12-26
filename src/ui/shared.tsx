import { useEffect, useState, type ReactNode } from 'react';
import type { ContentIndex, ProjectMeta } from '../engine/types.ts';
import { Glyph } from './glyphs.tsx';
import { Icon } from './icons.tsx';
import { useGlide } from './motion.tsx';
import { importText, set, useStore } from './store.tsx';
import { toast } from './toast.tsx';

export type X = { idx: ContentIndex };
export const LEVEL = ['', 'Easy', 'Medium', 'Hard'];
/** How much a course expects. */
export const LEVELS = ['', 'Beginner', 'Intermediate', 'Advanced'];
export const LINE = (idx: ContentIndex, id: string) =>
  idx.lines.find((l) => l.id === id) ?? {
    id,
    name: id,
    short: '?',
    about: '',
    terminus: '',
    color: '',
    dark: '',
    area: '',
    level: 1 as const,
    units: [],
  };
/** Opens a GitHub form with the page's name already filled in. */
export const Report = ({ title, id }: { title: string; id: string }) => (
  <p className="report">
    Something here wrong or confusing?{' '}
    <a
      href={`https://github.com/MehulKumars/platform-zero/issues/new?template=mistake.yml&title=${encodeURIComponent(`Mistake in "${title}"`)}&where=${encodeURIComponent(id)}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      Tell us on GitHub
    </a>
    .
  </p>
);
export const Bullet = ({ idx, id }: X & { id: string }) => <i className={`bullet l-${id}`}>{LINE(idx, id).short}</i>;
export const Missing = ({ what }: { what: string }) => (
  <div className="page narrow">
    <h1>Nothing at this address</h1>
    <p>There's no {what} here. The link may be old.</p>
    <p>
      <a className="btn" href="#/">
        Go to today's plan
      </a>
    </p>
  </div>
);
export const Failed = ({ retry }: { retry: () => void }) => (
  <div className="page narrow">
    <h1>This page didn't load</h1>
    <p>Check your connection, then try again. Your progress is safe.</p>
    <button onClick={retry}>Try again</button>
  </div>
);
/** Grey shapes where the page will be, shown only if loading takes long enough to notice. */
export function Loading() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOn(true), 180);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="page narrow" aria-busy="true">
      <span className="sr" role="status">
        Loading
      </span>
      {on && (
        <div className="skel">
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
    </div>
  );
}
export const Head = ({ title, children, side }: { title: ReactNode; children?: ReactNode; side?: ReactNode }) => (
  <header className="head">
    <div>
      <h1>{title}</h1>
      {children && <p className="lead">{children}</p>}
    </div>
    {side && <div className="side">{side}</div>}
  </header>
);
/** Portfolio pieces, in the order the design course prepares you for them. */
export const PIECES = ['pf-landing', 'pf-app', 'pf-redesign', 'pf-dashboard', 'pf-ai-site', 'pf-portfolio'];
export function Tabs({ now, list }: { now: string; list: [string, string, string?][] }) {
  const ref = useGlide<HTMLElement>(now);
  return (
    <nav className="tabsnav gliding" aria-label="Section" ref={ref}>
      <i className="glide" aria-hidden="true" />
      {list.map(([to, name, n]) => (
        <a key={to} href={`#${to}`} aria-current={now === to ? 'page' : undefined}>
          {name}
          {n && <em>{n}</em>}
        </a>
      ))}
    </nav>
  );
}
export function Seg<T extends string | number>({
  label,
  value,
  options,
  set: put,
}: {
  label: string;
  value: T;
  options: [T, string][];
  set: (v: T) => void;
}) {
  const ref = useGlide<HTMLDivElement>(value);
  return (
    <div className="seg gliding" role="group" aria-label={label} ref={ref}>
      <i className="glide" aria-hidden="true" />
      {options.map(([v, n]) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => put(v)}>
          {n}
        </button>
      ))}
    </div>
  );
}
export function Mark({ id, what, label }: { id: string; what: string; label?: boolean }) {
  const on = useStore((s) => s.marks[id]);
  return (
    <button
      className={`tool ${on ? 'on' : ''}`}
      aria-pressed={!!on}
      aria-label={label ? undefined : on ? `Remove this ${what} from your saved list` : `Save this ${what} for later`}
      title={label ? undefined : on ? 'Saved' : 'Save for later'}
      onClick={() => {
        set((s) => {
          const m = { ...s.marks };
          if (on) delete m[id];
          else m[id] = new Date().toISOString();
          return { ...s, marks: m };
        });
        toast(on ? 'Removed from your saved list.' : "Saved. You'll find it under Me.");
      }}
    >
      <Icon n="bookmark" s={18} />
      {label && (on ? 'Saved' : 'Save for later')}
    </button>
  );
}
export function ImportButton({ children }: { children: ReactNode }) {
  return (
    <label className="btn quiet filebtn">
      {children}
      <input
        type="file"
        accept="application/json,.json"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          toast(importText(await f.text()) ? 'Your progress is back.' : "That file isn't a saved progress file from here.");
          e.target.value = '';
        }}
      />
    </label>
  );
}
/** Work is counted in points. Ten of them take most people about a quarter of an hour. */
export const minutes = (points: number) => hours(points * 1.5);
export const hours = (min: number) => (min < 90 ? `${Math.round(min / 5) * 5} min` : `${Math.round(min / 60)} hours`);
export function useTitle(t?: string) {
  useEffect(() => {
    if (!t) return;
    document.title = `${t} | Platform Zero`;
    return () => {
      document.title = 'Platform Zero';
    };
  }, [t]);
}
/** The finished project, or its course's symbol when there's nothing to photograph. */
export const Shot = ({ p }: { p: ProjectMeta }) =>
  p.shot ? (
    <img className="shot" src={`shots/${p.id}.webp`} alt="" width="720" height="480" loading="lazy" decoding="async" />
  ) : (
    <span className={`shot drawn l-${p.line}`} aria-hidden="true">
      <Glyph id={p.line} s={92} />
    </span>
  );
