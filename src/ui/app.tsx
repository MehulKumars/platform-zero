import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { SearchDoc } from '../engine/types.ts';
import { NAME } from '../brand.ts';
import { due } from '../engine/progress.ts';
import { withOwn } from '../engine/route.ts';
import { Courses, LinePage, NotesPage } from './courses.tsx';
import { Home } from './home.tsx';
import { Icon } from './icons.tsx';
import { useGlide } from './motion.tsx';
import { Failed, Loading, Missing } from './shared.tsx';
import { RouteEditor, RoutePage, RoutesPage } from './route.tsx';
import { go, loadIndex, loadSearch, settleScroll, useLoad, useRoute, useStorageOk, useStore } from './store.tsx';
import { Toasts } from './toast.tsx';

const LessonPage = lazy(() => import('./lesson.tsx').then((m) => ({ default: m.LessonPage })));
const practice = () => import('./practice.tsx'),
  build = () => import('./build.tsx');
const Problems = lazy(() => practice().then((m) => ({ default: m.Problems }))),
  Screens = lazy(() => practice().then((m) => ({ default: m.Screens }))),
  ProblemPage = lazy(() => practice().then((m) => ({ default: m.ProblemPage }))),
  Review = lazy(() => practice().then((m) => ({ default: m.Review }))),
  Interview = lazy(() => practice().then((m) => ({ default: m.Interview })));
const Build = lazy(() => build().then((m) => ({ default: m.Build }))),
  ProjectPage = lazy(() => build().then((m) => ({ default: m.ProjectPage }))),
  Labs = lazy(() => build().then((m) => ({ default: m.Labs }))),
  Shared = lazy(() => build().then((m) => ({ default: m.Shared })));
const Me = lazy(() => import('./me.tsx').then((m) => ({ default: m.Me })));

const NAV: [string, string, string, string[]][] = [
  ['/', 'Today', 'today', ['']],
  ['/courses', 'Courses', 'learn', ['courses', 'routes', 'route', 'line', 'learn', 'notes']],
  ['/problems', 'Practice', 'practice', ['problems', 'problem', 'screens', 'review', 'interview']],
  ['/build', 'Build', 'build', ['build', 'project', 'labs', 'shared']],
  ['/me', 'Me', 'me', ['me']],
];

export function search(docs: SearchDoc[], q: string): SearchDoc[] {
  const ws = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!ws.length) return [];
  const score = (d: SearchDoc) => {
    const t = d.title.toLowerCase(),
      x = d.text.toLowerCase();
    let s = d.kind === 'lesson' ? 1 : 0;
    for (const w of ws) {
      const a = t.startsWith(w) ? 12 : new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(t) ? 8 : t.includes(w) ? 4 : 0,
        b = x.includes(w) ? 1 : 0;
      if (!a && !b) return 0;
      s += a + b;
    }
    return s;
  };
  return docs
    .map((d) => [score(d), d] as const)
    .filter((x) => x[0])
    .sort((a, b) => b[0] - a[0])
    .slice(0, 12)
    .map((x) => x[1]);
}
const KIND = { lesson: 'Lesson', problem: 'Problem', question: 'Question', project: 'Project' };
const TOOLS: SearchDoc[] = [
  ['Page studio', 'studio', 'design drag drop layout html css'],
  ['Web playground', 'web', 'react vue svelte angular next server'],
  ['Code playground', 'code', 'python javascript typescript sql go c++'],
  ['Terminal and git', 'terminal', 'shell command line'],
].map(([title, id, text]) => ({ id: `labs/${id}`, kind: 'question', title, text }));
function Search({ close }: { close: () => void }) {
  const { data: docs, error } = useLoad(loadSearch, 'search');
  const [q, setQ] = useState(''),
    [k, setK] = useState(0),
    ref = useRef<HTMLDialogElement>(null),
    hits = useMemo(() => search([...(docs ?? []), ...TOOLS], q), [q, docs]);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  /* Enter pressed before the list has arrived still counts. */
  const [early, setEarly] = useState(false);
  useEffect(() => {
    if (early && docs) {
      setEarly(false);
      if (hits[0]) open(hits[0]);
    }
  }, [early, docs, hits]);
  const open = (d: SearchDoc) => {
    go(
      d.id.startsWith('labs/')
        ? `/${d.id}`
        : d.kind === 'problem'
          ? `/problem/${d.id}`
          : d.kind === 'project'
            ? `/project/${d.id}`
            : `/learn/${d.id}`,
    );
    close();
  };
  const keys = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    setK(Math.max(0, Math.min(hits.length - 1, k + (e.key === 'ArrowDown' ? 1 : -1))));
  };
  return (
    <dialog ref={ref} className="search" onClose={close} onClick={(e) => e.target === ref.current && close()} aria-label="Search">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!docs) setEarly(true);
          else if (hits[k]) open(hits[k]);
        }}
      >
        <Icon n="search" />
        <input
          autoFocus
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setK(0);
          }}
          onKeyDown={keys}
          placeholder="Lessons, problems, projects, questions"
          aria-label="Search"
          role="combobox"
          aria-expanded={hits.length > 0}
          aria-controls="hits"
          aria-activedescendant={hits[k] ? `hit${k}` : undefined}
        />
        <button type="button" className="tool" onClick={close} aria-label="Close">
          <Icon n="close" />
        </button>
      </form>
      <ul id="hits" role="listbox">
        {hits.map((d, i) => (
          <li
            key={d.kind + d.id + d.title}
            id={`hit${i}`}
            role="option"
            aria-selected={i === k}
            onMouseEnter={() => setK(i)}
            onClick={() => open(d)}
          >
            <small>{d.id.startsWith('labs/') ? 'Bench' : KIND[d.kind]}</small>
            <b>{d.title}</b>
            {d.kind === 'question' && !d.id.startsWith('labs/') && <span>{d.text.slice(0, 110)}…</span>}
          </li>
        ))}
      </ul>
      {q && !docs && !error && <p role="status">Fetching the list…</p>}
      {q && error && <p role="alert">The search list couldn't be fetched. Check your connection, then open search again.</p>}
      {q && docs && !hits.length && <p>Nothing found for “{q}”. Try a single word, such as “join” or “state”.</p>}
      {!q && <p className="quietnote">Try “closure”, “flexbox”, or a question like “why does my”.</p>}
    </dialog>
  );
}
const KEYS: [string, string][] = [
  ['/', 'Search'],
  ['g then t, c, p, b, m', 'Go to Today, Courses, Practice, Build, Me'],
  ['Ctrl Enter', 'Check or submit your code'],
  ['Esc, then Tab', 'Leave an editor'],
  ['Space, then 1 to 4', 'Turn a review card, then grade it'],
  ['Arrow keys', 'Walk along the route map'],
  ['?', 'This list'],
];
function Shortcuts({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} className="keysheet" onClose={close} onClick={(e) => e.target === ref.current && close()} aria-labelledby="ks">
      <h2 id="ks">Keyboard shortcuts</h2>
      <dl>
        {KEYS.map(([k, t]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{t}</dd>
          </div>
        ))}
      </dl>
      <button onClick={close}>Close</button>
    </dialog>
  );
}

export function App() {
  const { data: raw, error, retry } = useLoad(loadIndex, 'index'),
    own = useStore((s) => s.settings.own),
    idx = useMemo(() => raw && withOwn(raw, own), [raw, own]),
    at = useRoute(),
    theme = useStore((s) => s.settings.theme),
    cards = useStore((s) => s.cards),
    live = useStore((s) => !!s.drafts.interview && s.drafts.interview !== 'null'),
    ok = useStorageOk();
  const [find, setFind] = useState(false),
    [help, setHelp] = useState(false),
    main = useRef<HTMLElement>(null),
    first = useRef(true),
    g = useRef(0);
  const n = useMemo(() => due({ cards } as never, new Date()).length, [cards, at]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    settleScroll();
    setFind(false);
    setHelp(false);
    if (first.current) {
      first.current = false;
      return;
    }
    main.current?.focus({ preventScroll: true });
  }, [at]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.('input, textarea, select, dialog, .cm-editor, .studio');
      if (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setFind(true);
        return;
      }
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '/') {
        e.preventDefault();
        setFind(true);
      } else if (e.key === '?') setHelp(true);
      else if (e.key === 'g') g.current = Date.now();
      else if (Date.now() - g.current < 1200) {
        const to = { t: '/', c: '/courses', p: '/problems', b: '/build', m: '/me' }[e.key];
        g.current = 0;
        if (to) go(to);
      }
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, []);
  const [, a, b, c, d] = at.split('/');
  const nav = useGlide<HTMLElement>(`${a}${!!idx}${n > 0}`);
  const page = () => {
    if (!idx) return error ? <Failed retry={retry} /> : <Loading />;
    switch (a) {
      case '':
        return <Home idx={idx} />;
      case 'courses':
        return <Courses idx={idx} />;
      case 'routes':
        return b === 'new' || b === 'edit' ? <RouteEditor key={`${b}/${c}`} idx={idx} from={c} /> : <RoutesPage idx={idx} />;
      case 'route':
        return <RoutePage key={b} idx={idx} id={b} line={c} />;
      case 'notes':
        return <NotesPage idx={idx} id={b} />;
      case 'line':
        return <LinePage idx={idx} id={b} />;
      case 'learn':
        return idx.lessons.some((l) => l.id === `${b}/${c}`) ? <LessonPage idx={idx} id={`${b}/${c}`} at={d} /> : <Missing what="lesson" />;
      case 'problems':
        return <Problems idx={idx} />;
      case 'screens':
        return <Screens idx={idx} />;
      case 'problem':
        return idx.problems.some((p) => p.id === b) ? <ProblemPage key={b} idx={idx} id={b} /> : <Missing what="problem" />;
      case 'review':
        return <Review idx={idx} />;
      case 'interview':
        return <Interview idx={idx} />;
      case 'build':
        return <Build idx={idx} />;
      case 'project':
        return idx.projects.some((p) => p.id === b) ? <ProjectPage idx={idx} id={b} /> : <Missing what="project" />;
      case 'labs':
        return <Labs sub={at.slice(6) || undefined} />;
      case 'shared':
        return <Shared key={b} code={b ?? ''} />;
      case 'me':
        return <Me idx={idx} />;
      default:
        return <Missing what="page" />;
    }
  };
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        Skip to the content
      </a>
      <header className="top">
        <div className="bar">
          <a href="#/" className="logo">
            <i aria-hidden="true">0</i>
            <span>{NAME}</span>
          </a>
          <nav aria-label="Main" className="gliding" ref={nav}>
            <i className="glide" aria-hidden="true" />
            {NAV.map(([to, t, i, own]) => (
              <a key={to} href={`#${to}`} aria-current={own.includes(a) ? 'page' : undefined}>
                <Icon n={i} />
                <span>{t}</span>
                {to === '/problems' && n > 0 && <em aria-label={`${n} due for review`}>{n > 99 ? '99+' : n}</em>}
              </a>
            ))}
          </nav>
          <button className="find" onClick={() => setFind(true)} aria-label="Search">
            <Icon n="search" />
            <span>Search</span>
            <kbd>/</kbd>
          </button>
        </div>
      </header>
      {!ok && (
        <p className="banner bad" role="alert">
          This browser isn't saving your work. <a href="#/me">Download your progress</a> before you close the page.
        </p>
      )}
      {live && a !== 'interview' && (
        <p className="banner">
          Your mock interview is still running. <a href="#/interview">Go back to it</a>
        </p>
      )}
      <main id="main" ref={main} tabIndex={-1}>
        <Suspense fallback={<Loading />}>{page()}</Suspense>
      </main>
      <Toasts />
      {find && <Search close={() => setFind(false)} />}
      {help && <Shortcuts close={() => setHelp(false)} />}
    </>
  );
}
