import { useEffect, useMemo, useRef, useState } from 'react';
import type { ContentIndex, SearchDoc } from '../engine/types.ts';
import { NAME } from '../brand.ts';
import { due } from '../engine/progress.ts';
import { Failed, Home, Interview, Labs, LessonPage, LinePage, Me, Missing, ProblemPage, Problems, Review, Routes } from './pages.tsx';
import { go, loadIndex, useLoad, usePing, useRoute, useStore } from './store.tsx';

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const NAV: [string, string, string][] = [['/', 'Map', 'M5 5h7a4 4 0 0 1 0 8h-1a3.5 3.5 0 0 0 0 7h8M5 5m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M19 20m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0'], ['/problems', 'Problems', 'M9 7 4 12l5 5M15 7l5 5-5 5'], ['/review', 'Review', 'M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5'], ['/labs', 'Labs', 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9'], ['/me', 'Me', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0']];

export function search(docs: SearchDoc[], q: string): SearchDoc[] {
  const ws = q.toLowerCase().split(/\s+/).filter(Boolean); if (!ws.length) return [];
  return docs.map((d) => { const t = d.title.toLowerCase(), x = d.text.toLowerCase(); let s = 0; for (const w of ws) { const a = t.startsWith(w) ? 12 : new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(t) ? 8 : t.includes(w) ? 4 : 0, b = x.includes(w) ? 1 : 0; if (!a && !b) return [0, d] as const; s += a + b; } return [s + (d.kind === 'lesson' ? 1 : 0), d] as const; }).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 12).map((x) => x[1]);
}
function Search({ idx, close }: { idx: ContentIndex; close: () => void }) {
  const [q, setQ] = useState(''), [k, setK] = useState(0), ref = useRef<HTMLDialogElement>(null), hits = useMemo(() => search(idx.search, q), [q, idx]); useEffect(() => { ref.current?.showModal(); }, []);
  const open = (d: SearchDoc) => { go(d.kind === 'problem' ? `/problem/${d.id}` : `/learn/${d.id}`); close(); };
  return <dialog ref={ref} className="search" onClose={close} onClick={(e) => e.target === ref.current && close()} aria-label="Search"><form onSubmit={(e) => { e.preventDefault(); if (hits[k]) open(hits[k]); }}><input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setK(0); }} onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setK(Math.min(hits.length - 1, k + 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setK(Math.max(0, k - 1)); } }} placeholder="Search lessons, problems and questions" aria-label="Search" /><button type="button" className="quiet" onClick={close}>Close</button></form><ul>{hits.map((d, i) => <li key={d.kind + d.id + d.title}><button className={i === k ? 'on' : ''} onClick={() => open(d)}><small>{d.kind === 'question' ? 'Question' : d.kind === 'lesson' ? 'Lesson' : 'Problem'}</small><b>{d.title}</b><span>{d.kind === 'question' ? d.text.slice(0, 110) + ' …' : ''}</span></button></li>)}</ul>{q && !hits.length && <p>Nothing found for “{q}”. Try a single word, such as “join” or “heap”.</p>}</dialog>;
}
function Ping() { const p = usePing(), [show, setShow] = useState(false); useEffect(() => { if (!p) return; setShow(true); const t = setTimeout(() => setShow(false), 2200); return () => clearTimeout(t); }, [p?.n]); return <div className={`ping ${show ? 'show' : ''}`} role="status">{show && p ? <><b>+{p.km} km</b> {p.text}</> : ''}</div>; }

export function App() {
  const { data: idx, error, retry } = useLoad(loadIndex, 'index'), at = useRoute(), theme = useStore((s) => s.settings.theme), cards = useStore((s) => s.cards), [find, setFind] = useState(false), main = useRef<HTMLElement>(null), first = useRef(true);
  const n = useMemo(() => due({ cards } as never, new Date()).length, [cards, at]);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { if (first.current) { first.current = false; return; } scrollTo(0, 0); main.current?.focus({ preventScroll: true }); }, [at]);
  useEffect(() => { const f = (e: KeyboardEvent) => { if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !(e.target as HTMLElement).closest('input,textarea,select,.cm-editor'))) { e.preventDefault(); setFind(true); } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  const [, a, b, c] = at.split('/'); let page;
  if (!idx) page = error ? <Failed retry={retry} /> : <div className="page" aria-busy="true"><p className="hintline">Loading …</p></div>;
  else page = !a ? <Home idx={idx} /> : a === 'line' ? <LinePage idx={idx} id={b} /> : a === 'learn' && !idx.lessons.some((l) => l.id === `${b}/${c}`) ? <Missing what="lesson" /> : a === 'problem' && !idx.problems.some((p) => p.id === b) ? <Missing what="problem" /> : a === 'learn' ? <LessonPage idx={idx} id={`${b}/${c}`} /> : a === 'problems' ? <Problems idx={idx} /> : a === 'problem' ? <ProblemPage key={b} idx={idx} id={b} /> : a === 'review' ? <Review idx={idx} /> : a === 'labs' ? <Labs sub={at.slice(6) || undefined} /> : a === 'interview' ? <Interview idx={idx} /> : a === 'routes' ? <Routes idx={idx} /> : a === 'me' ? <Me idx={idx} /> : <Missing what="page" />;
  const on = (to: string) => (to === '/' ? !a || ['line', 'learn', 'routes'].includes(a) : to === '/problems' ? ['problems', 'problem', 'interview'].includes(a) : at.startsWith(to));
  return <><a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>Skip to the content</a><header className="top"><a href="#/" className="logo" aria-label={`${NAME}, home`}><i>0</i>{NAME}</a><nav aria-label="Main">{NAV.map(([to, t, d]) => <a key={to} href={`#${to}`} aria-current={on(to) ? 'page' : undefined}><Icon d={d} /><span>{t}</span>{to === '/review' && n > 0 && <em aria-label={`${n} due`}>{n > 99 ? '99+' : n}</em>}</a>)}</nav><button className="find" onClick={() => setFind(true)} aria-label="Search"><Icon d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4" /><span>Search</span></button></header><main id="main" ref={main} tabIndex={-1}>{page}</main><Ping />{find && idx && <Search idx={idx} close={() => setFind(false)} />}</>;
}
