/** Build: projects with milestones, and the workbenches: page studio, playgrounds, terminal, system design and simulations. */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { dayKey } from '../engine/dates.ts';
import { KM, stops } from '../engine/progress.ts';
import { LANG_NAME, type CodeStep, type Lang, type Project, type ProjectMeta } from '../engine/types.ts';
import { run, stop } from '../run/client.ts';
import type { RunResult } from '../run/protocol.ts';
import { MISSIONS } from '../sims/design.ts';
import type { Files, Kit } from '../web/types.ts';
import { Html, Output, Progress, Tracer } from './bits.tsx';
import { CodeBlock, GitGraph, Terminal, Why } from './blocks.tsx';
import { DesignLab } from './designlab.tsx';
import { Editor } from './editor.tsx';
import { Icon } from './icons.tsx';
import { STARTERS } from './starters.ts';
import { Failed, Head, LINE, Loading, Mark, Missing, Seg, Shot, useTitle, type X } from './shared.tsx';
import { SIM } from './sims.tsx';
import { gain, get, go, loadProject, set, setCode, useDraft, useLoad, useStore } from './store.tsx';
import { Studio } from './studio.tsx';
import { toast } from './toast.tsx';
import { PortfolioPiece } from './portfolio.tsx';
import { FileView, save, useHelp } from './webblocks.tsx';
import { useFiles, Workshop } from './workshop.tsx';

const Crumb = () => (
  <a className="crumb" href="#/build">
    <Icon n="back" s={16} />
    Build
  </a>
);
export const KIT_NAME: Record<string, string> = {
  ...LANG_NAME,
  html: 'HTML, CSS and JavaScript',
  react: 'React',
  vue: 'Vue',
  svelte: 'Svelte',
  angular: 'Angular',
  next: 'Next.js',
  api: 'Node server',
  fullstack: 'React and a server',
  design: 'Figma or any design tool',
};

/** In the order the design course prepares you for them. */
const PIECES = ['pf-landing', 'pf-app', 'pf-redesign', 'pf-dashboard', 'pf-ai-site', 'pf-portfolio'];
export function Build({ idx }: X) {
  useTitle('Build');
  const st = useStore((s) => s.projects),
    missions = useStore((s) => s.missions),
    [area, setArea] = useDraft('filters/build', ''),
    on = useStore((s) => s.settings.route),
    /* Started ones first, then your route in the order you'd reach them, then the rest in course order. */
    [caps, mine] = useMemo(() => {
      const r = idx.routes.find((x) => x.id === on),
        way = r ? [...new Set(stops(r, idx).map((l) => l.line))] : [],
        order = [...way, ...idx.lines.map((l) => l.id)],
        rank = (p: ProjectMeta) => (st[p.id] ? (st[p.id].done ? 0 : -1000) : 0) + order.indexOf(p.line) * 10 + p.level;
      return [idx.projects.filter((p) => p.kind === 'capstone').sort((a, b) => rank(a) - rank(b)), new Set(way)] as const;
    }, [idx, on, st]),
    of = (p: { line: string }) => LINE(idx, p.line).area,
    list = caps.filter((p) => !area || of(p) === area),
    areas = idx.areas.filter((a) => caps.some((p) => of(p) === a.id)),
    pieces = PIECES.flatMap((id) => idx.projects.find((p) => p.id === id) ?? []),
    shown = pieces.filter((p) => st[p.id]?.done).length;
  return (
    <div className="page">
      <Head title="Build">Projects you can show people, and benches to try things on.</Head>
      <section>
        <h2>Benches</h2>
        <ul className="benches">
          <li>
            <a href="#/labs/studio">
              <Icon n="drag" />
              <b>Page studio</b>
              <span>Drag elements onto a page. Read the HTML and CSS. Hear what a critic thinks.</span>
            </a>
          </li>
          <li>
            <a href="#/labs/web">
              <Icon n="wide" />
              <b>Web playground</b>
              <span>React, Vue, Svelte, Angular, Next.js, a server and a database. Nothing to install.</span>
            </a>
          </li>
          <li>
            <a href="#/labs/code">
              <Icon n="practice" />
              <b>Code playground</b>
              <span>Six languages with their real compilers.</span>
            </a>
          </li>
          <li>
            <a href="#/labs/terminal">
              <Icon n="keyboard" />
              <b>Terminal and git</b>
              <span>Break a repository as often as you like.</span>
            </a>
          </li>
        </ul>
      </section>
      <section>
        <div className="sectionhead">
          <h2>Projects</h2>
          <Seg label="Area" value={area} options={[['', 'All'], ...areas.map((a) => [a.id, a.name] as [string, string])]} set={setArea} />
        </div>
        <ul className="projects">
          {list.map((p) => {
            const s = st[p.id];
            return (
              <li key={p.id} className={`l-${p.line}`}>
                <a href={`#/project/${p.id}`}>
                  <Shot p={p} />
                  <small>
                    {[...new Set([LINE(idx, p.line).name, p.kit === 'html' ? '' : KIT_NAME[p.kit]])].filter(Boolean).join(', ')}
                    {mine.has(p.line) && <i>On your route</i>}
                  </small>
                  <b>{p.title}</b>
                  <span>{p.pitch}</span>
                  <em>
                    {s?.done ? (
                      <>
                        <Icon n="check" s={16} />
                        Shipped
                      </>
                    ) : s ? (
                      `Milestone ${s.step + 1} of ${p.milestones}`
                    ) : (
                      `${p.milestones} milestones, about ${p.hours} ${p.hours === 1 ? 'hour' : 'hours'}`
                    )}
                  </em>
                </a>
              </li>
            );
          })}
        </ul>
      </section>
      <section id="portfolio">
        <h2>A design portfolio</h2>
        <p>
          Six pieces, from the first conversation to finished screens and a written case study. You choose the subject.
          {shown > 0 && ` ${shown} of ${pieces.length} finished.`}
        </p>
        <ol className="pflist">
          {pieces.map((p) => {
            const s = st[p.id];
            return (
              <li key={p.id} className={`l-${p.line}`}>
                <a href={`#/project/${p.id}`}>
                  <b>{p.title}</b>
                  <span>{p.pitch}</span>
                  <em>
                    {s?.done ? (
                      <>
                        <Icon n="check" s={16} />
                        Finished
                      </>
                    ) : s ? (
                      `Stage ${s.step + 1} of ${p.milestones}`
                    ) : (
                      `${p.milestones} stages, about ${p.hours} hours`
                    )}
                  </em>
                </a>
              </li>
            );
          })}
        </ol>
      </section>
      <section>
        <h2>System design missions</h2>
        <p>A day of traffic runs through your design. See what breaks.</p>
        <ul className="rows">
          {MISSIONS.map((m) => (
            <li key={m.id}>
              <a href={`#/labs/design/${m.id}`}>
                <span className="what">
                  <b>{m.title}</b>
                  <span>{m.brief}</span>
                </span>
                <em>{missions[m.id] ? 'solved' : ''}</em>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Simulations</h2>
        <ul className="toys">
          {TOYS.map((t, i) => (
            <li key={t[1]}>
              <a href={`#/labs/toy/${i}`}>{t[1]}</a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/* ---------- a project ---------- */
const WEB = new Set(['html', 'react', 'vue', 'svelte', 'angular', 'next', 'api', 'fullstack']);
export function ProjectPage({ idx, id }: X & { id: string }) {
  const { data: p, error, retry } = useLoad(() => loadProject(id), `j${id}`),
    meta = idx.projects.find((x) => x.id === id);
  useTitle(meta?.title);
  if (error) return error === 'missing' || !meta ? <Missing what="project" /> : <Failed retry={retry} />;
  if (!p) return meta ? <Loading /> : <Missing what="project" />;
  return p.kind === 'portfolio' ? <PortfolioPiece key={id} idx={idx} p={p} /> : <ProjectBody key={id} idx={idx} p={p} />;
}
function ProjectBody({ idx, p }: X & { p: Project }) {
  const st = useStore((s) => s.projects[p.id]),
    step = Math.min(st?.step ?? 0, p.milestones.length - 1),
    [view, setView] = useState(step),
    m = p.milestones[view],
    done = !!st?.done,
    sid = `j:${p.id}#m${view}`,
    passedNow = view < (st?.step ?? 0) || done,
    help = useHelp(sid, m.hints, passedNow),
    web = WEB.has(p.kit),
    key = `j:${p.id}`,
    [files, write] = useFiles(key, p.files),
    code = useStore((s) => s.code[key]),
    top = useRef<HTMLDivElement>(null);
  const tests = useMemo(() => [m, ...p.milestones.slice(0, view)].map((x) => (web ? `{\n${x.tests}\n}` : x.tests)).join('\n'), [p, view]),
    names = [m, ...p.milestones.slice(0, view)].flatMap((x) => x.names),
    one = p.kind === 'challenge';
  const patch = (x: Partial<{ step: number; done: string }>) =>
    set((s) => ({
      ...s,
      projects: { ...s.projects, [p.id]: { ...{ step: 0 }, ...s.projects[p.id], ...x, at: new Date().toISOString() } },
    }));
  const checked = (ok: boolean) => {
    set((s) => ({
      ...s,
      steps: { ...s.steps, [sid]: { ...{ tries: 0 }, ...s.steps[sid], tries: (s.steps[sid]?.tries ?? 0) + 1, ok: s.steps[sid]?.ok || ok } },
    }));
    if (!st) patch({});
    if (!ok || passedNow) return;
    gain(KM.code * 2);
    if (view === p.milestones.length - 1) {
      patch({ step: p.milestones.length, done: dayKey() });
      gain(one ? KM.problem[p.level] : KM.interview * 2);
    } else patch({ step: view + 1 });
  };
  const upTo = (n: number) => p.milestones.slice(0, n).reduce<Files>((a, x) => ({ ...a, ...x.solution }), { ...p.files });
  const load = () => {
    const was = get().code,
      f = upTo(view);
    set((s) => ({
      ...s,
      code: {
        ...s.code,
        ...Object.fromEntries(
          Object.entries(f)
            .filter(([k, v]) => v !== p.files[k])
            .map(([k, v]) => [web ? `${key}/${k in p.files ? '' : '+'}${k}` : key, v]),
        ),
      },
    }));
    toast('Our version up to this point is in the editor.', () => set((s) => ({ ...s, code: was })));
  };
  const nextM = () => {
    setView(view + 1);
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' }));
  };
  const under = (
    <div className="under">
      {help.list}
      {passedNow && (
        <>
          <Why html={m.why} ok />
          {view < p.milestones.length - 1 && <button onClick={nextM}>Next: {p.milestones[view + 1].title}</button>}
        </>
      )}
      {help.open && web && <FileView key={view} files={m.solution} title={m.title} />}
      {help.open && !web && (
        <>
          <h4>One way to do it</h4>
          <Editor lang={p.kit} value={m.solution.main} readOnly label={`Our solution for ${m.title}`} />
        </>
      )}
    </div>
  );
  const menu = web
    ? [
        ...(view > 0 ? [{ label: 'Load our work up to here', run: load }] : []),
        { label: 'Download as a project', run: (f: Files) => save(f, p.kit as Kit, p.title, p.pitch) },
      ]
    : [];
  return (
    <div className={`page project l-${p.line}`}>
      <a className="crumb" href={one ? '#/screens' : '#/build'}>
        <Icon n="back" s={16} />
        {one ? 'Screens to build' : 'Build'}
      </a>
      <Head title={p.title} side={<Mark id={`j:${p.id}`} what="project" />}>
        {p.pitch}
      </Head>
      <p className="meta">
        {KIT_NAME[p.kit]}. You'll practise {p.skills.join(', ')}. About{' '}
        {p.hours < 1 ? `${p.hours * 60} minutes` : `${p.hours} ${p.hours === 1 ? 'hour' : 'hours'}`}.
      </p>
      {done && (
        <section className="shipped">
          <h2>{one ? 'Built' : 'Shipped'}</h2>
          <p>{one ? 'All checks pass.' : 'Every milestone passes. Now make it yours.'}</p>
          {web && (
            <div className="row">
              <button onClick={() => save(files, p.kit as Kit, p.title, p.pitch)}>
                <Icon n="download" s={18} />
                Download the project
              </button>
              <span className="quietnote">It runs on your own computer with Node, and has a README. Put it on GitHub.</span>
            </div>
          )}
          {p.stretch && (
            <>
              <h3>Take it further</h3>
              <Html html={p.stretch} />
            </>
          )}
        </section>
      )}
      <details className="brief" open={!done && step === 0}>
        <summary>The brief</summary>
        <Html html={p.intro} />
      </details>
      <div className="milestones" ref={top}>
        {!one && (
          <ol aria-label="Milestones">
            {p.milestones.map((x, i) => (
              <li key={i} className={i < (st?.step ?? 0) || done ? 'done' : i === step ? 'now' : ''}>
                <button aria-pressed={i === view} disabled={i > step && !done} onClick={() => setView(i)}>
                  <i />
                  {x.title}
                </button>
              </li>
            ))}
          </ol>
        )}
        <div className="ask">
          {!one && <h2>{m.title}</h2>}
          <Html html={m.brief} />
        </div>
      </div>
      {web ? (
        <Workshop
          key={view}
          id={key}
          kit={p.kit as Kit}
          base={p.files}
          locked={p.locked}
          open={Object.keys(m.solution).find((f) => f in files) ?? p.open}
          url={p.url}
          title={p.title}
          tests={tests}
          names={names}
          goal={p.goal ? { ...upTo(view), ...m.solution } : undefined}
          canAdd
          onChecked={checked}
          tools={
            <>
              {help.button}
              {help.show}
            </>
          }
          menu={menu}
          under={under}
        />
      ) : (
        <CodeBlock
          key={view}
          bare
          codeId={key}
          s={
            {
              id: sid,
              t: 'code',
              lang: p.kit as Lang,
              title: p.title,
              prompt: '',
              starter: p.files.main,
              solution: m.solution.main,
              tests,
              hints: [],
              wrong: [],
              why: '',
            } as CodeStep
          }
          onChecked={checked}
          tools={
            <>
              {help.button}
              {help.show}
              {view > 0 && code === undefined && (
                <button className="quiet" onClick={load}>
                  Load our work up to here
                </button>
              )}
            </>
          }
          under={under}
        />
      )}
    </div>
  );
  void write;
}

/* ---------- benches ---------- */
const enc = (f: Files, kit: string) => {
  const b = new TextEncoder().encode(JSON.stringify([kit, f]));
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
export const dec = (s: string): [Kit, Files] | null => {
  try {
    const b = Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)),
      [k, f] = JSON.parse(new TextDecoder().decode(b));
    return WEB.has(k) &&
      f &&
      typeof f === 'object' &&
      Object.entries(f).every(([n, v]) => /^[\w@()[\]./-]+$/.test(n) && typeof v === 'string')
      ? [k, f]
      : null;
  } catch {
    return null;
  }
};
function WebPlay() {
  useTitle('Web playground');
  const [kit, setKit] = useDraft<Kit>('play/kit', 'react'),
    base = STARTERS[kit];
  return (
    <div className="page">
      <Crumb />
      <Head title="Web playground">
        Start from a working example and change anything. It all runs in this page, server and database included.
      </Head>
      <Seg
        label="Start with"
        value={kit}
        options={(['html', 'react', 'vue', 'svelte', 'angular', 'next', 'api', 'fullstack'] as Kit[]).map((k) => [
          k,
          k === 'html' ? 'HTML' : k === 'fullstack' ? 'Full stack' : k === 'api' ? 'Server' : KIT_NAME[k],
        ])}
        set={setKit}
      />
      <Workshop
        key={kit}
        id={`play/${kit}`}
        kit={kit}
        base={base}
        open={Object.keys(base).find((f) => /App|page\.|index\.html|server\.js|app\.ts/.test(f)) ?? Object.keys(base)[0]}
        title="Web playground"
        canAdd
        menu={[
          {
            label: 'Copy a link to this',
            run: async (f) => {
              const u = `${location.href.split('#')[0]}#/shared/${enc(f, kit)}`;
              if (u.length > 30000) return toast('This is too big for a link. Download it instead.');
              try {
                await navigator.clipboard.writeText(u);
                toast('Link copied. The code is inside the link, nothing is uploaded.');
              } catch {
                toast('The browser blocked copying.');
              }
            },
          },
          { label: 'Download as a project', run: (f) => save(f, kit, 'Playground') },
        ]}
      />
    </div>
  );
}
/** Code that arrives in a link. It doesn't run until you say so. */
export function Shared({ code }: { code: string }) {
  const got = useMemo(() => dec(code), [code]),
    [ok, setOk] = useState(false);
  useTitle('Shared code');
  if (!got) return <Missing what="shared code" />;
  const [kit, files] = got;
  return (
    <div className="page">
      <Head title="Someone shared this with you">
        {KIT_NAME[kit]}, {Object.keys(files).length} {Object.keys(files).length === 1 ? 'file' : 'files'}. Read it first if you like. It
        runs in a sealed frame that can't reach your progress.
      </Head>
      {ok ? (
        <Workshop
          id={`shared/${code.slice(0, 24)}`}
          kit={kit}
          base={files}
          open={Object.keys(files)[0]}
          title="Shared code"
          canAdd
          menu={[{ label: 'Download as a project', run: (f) => save(f, kit, 'Shared project') }]}
        />
      ) : (
        <>
          <FileView files={files} title="shared code" />
          <div className="row">
            <button onClick={() => setOk(true)}>
              <Icon n="play" s={16} />
              Run it
            </button>
          </div>
        </>
      )}
    </div>
  );
}
const PAGES: [string, string][] = [
  ['Empty page', 'main\n  heading "Your page" level=1\n'],
  [
    'Restaurant',
    'header\n  text "Bluebird" weight=bold\n  nav\n    link "Menu" to=/menu\n    link "Find us" to=/visit\nmain\n  heading "Dinner by the lake" level=1\n  text "Fresh fish and garden vegetables, every evening from six." width=read\n  image alt="The terrace at sunset, with the lake behind it"\n  button "Book a table"\nfooter\n  text "Lakeside 4, open Tuesday to Sunday" tone=quiet size=1\n',
  ],
  [
    'Sign-up form',
    'main padding=6\n  form width=form gap=4\n    heading "Create your account" level=1 size=4\n    field "Email" type=email\n    field "Password" type=password hint="At least 12 characters"\n    choice "Send me one email a month"\n    button "Create account"\n    link "I already have an account" to=/sign-in\n',
  ],
  [
    'Dashboard',
    'header\n  text "Tideline" weight=bold\n  nav\n    link "Today" to=/\n    link "Bookings" to=/bookings\nmain\n  heading "Today" level=1\n  section layout=grid columns=3 gap=4\n    article\n      heading "Arrivals" level=2 size=2\n      text "12" size=5 weight=bold\n    article\n      heading "Free rooms" level=2 size=2\n      text "4" size=5 weight=bold\n    article\n      heading "To confirm" level=2 size=2\n      text "3" size=5 weight=bold\n',
  ],
];
function StudioLab() {
  useTitle('Page studio');
  const [n, setN] = useDraft('studio/page', 0);
  return (
    <div className="page">
      <Crumb />
      <Head title="Page studio">
        Drag elements onto the page, or tap to add them. Every choice is real HTML and CSS, and you can read it at any time.
      </Head>
      <Seg label="Start from" value={n} options={PAGES.map(([t], i) => [i, t])} set={setN} />
      <Studio
        key={n}
        id={`lab/${n}`}
        start={PAGES[n][1]}
        title={PAGES[n][0]}
        menu={[
          {
            label: 'Open in the web playground',
            run: (f) => {
              for (const [k, v] of Object.entries(f)) setCode(`play/html/${k in STARTERS.html ? '' : '+'}${k}`, v);
              set((s) => ({ ...s, drafts: { ...s.drafts, 'play/kit': '"html"' } }));
              go('/labs/web');
            },
          },
          { label: 'Download the page', run: (f) => save(f, 'html', PAGES[n][0]) },
        ]}
      />
    </div>
  );
}
const TRY: Record<Lang, string> = {
  py: 'for n in range(1, 6):\n    print(n, n ** 2)\n',
  js: 'const names = ["Asha", "Ben"];\nconsole.log(names.map((n) => n.length));\n',
  ts: 'type Point = { x: number; y: number };\nconst p: Point = { x: 1, y: 2 };\nconsole.log(p.x + p.y);\n',
  sql: "create table tea(name text, price integer);\ninsert into tea values ('Assam', 40), ('Nilgiri', 55);\nselect * from tea where price > 45;\n",
  go: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Hello from Go")\n}\n',
  cpp: '#include <iostream>\n\nint main() {\n  std::cout << "Hello from C++\\n";\n}\n',
};
const TOYS: [string, string, Record<string, unknown>?][] = [
  ['market', 'Make a market in three dice'],
  ['book', 'Trade in an order book'],
  ['kelly', 'How much to bet'],
  ['montecarlo', 'Watch chance settle down'],
  ['bayes', 'What a positive test means'],
  ['growth', 'How work grows'],
  ['pointers', 'Two pointers', { mode: 'two' }],
  ['pointers', 'Sliding window', { mode: 'window' }],
  ['hashmap', 'Inside a dictionary'],
  ['visit', 'Walk a graph', { kind: 'graph' }],
  ['ring', 'Consistent hashing'],
  ['bucket', 'Rate limiter'],
  ['cacheline', 'Why memory order matters'],
  ['bpe', 'Build a tokenizer'],
  ['sampling', 'Temperature'],
  ['descent', 'Gradient descent'],
  ['attention', 'Attention'],
];
export function Labs({ sub }: { sub?: string }) {
  if (sub === 'web') return <WebPlay />;
  if (sub === 'studio') return <StudioLab />;
  if (sub === 'code') return <Playground />;
  if (sub === 'terminal')
    return (
      <div className="page">
        <Crumb />
        <Head title="Terminal">A safe place to practise commands and git. Nothing here touches your computer.</Head>
        <TermLab />
      </div>
    );
  if (sub?.startsWith('design/')) {
    const m = MISSIONS.find((x) => x.id === sub.slice(7));
    return m ? (
      <div className="page">
        <Crumb />
        <Head title={m.title} />
        <DesignLab
          mission={m.id}
          onWin={() => {
            if (!get().missions[m.id]) {
              set((s) => ({ ...s, missions: { ...s.missions, [m.id]: dayKey() } }));
              if (!Object.entries(get().steps).some(([k, v]) => k.startsWith('sys/') && v.ok && k.includes(m.id))) gain(KM.mission);
            }
          }}
        />
      </div>
    ) : (
      <Missing what="mission" />
    );
  }
  if (sub?.startsWith('toy/')) {
    const t = TOYS[+sub.slice(4)];
    if (!t) return <Missing what="simulation" />;
    const C = SIM[t[0]];
    return (
      <div className="page narrow">
        <Crumb />
        <Head title={t[1]} />
        <div className="stage">
          <C props={t[2] ?? {}} done={() => {}} />
        </div>
      </div>
    );
  }
  return <Missing what="tool" />;
}
function TermLab() {
  const [, t] = useState(0),
    sh = useRef<import('../sims/shell.ts').Shell>(null);
  return (
    <>
      <Terminal
        id="lab/terminal"
        label="Practice terminal"
        setup={
          'git init\nmate Asha main "Start project" readme.md "# Our project"\nmate Asha main "Add menu" menu.txt "tea\\ncoffee"\ngit clone origin project'
        }
        onChange={(s) => {
          sh.current = s;
          t((n) => n + 1);
        }}
      />
      {sh.current && <GitGraph sh={sh.current} />}
      <p className="quietnote">
        There's a project in <code>~/project</code> with a teammate's commits. Try <code>cd project</code>, then{' '}
        <code>git log --oneline</code>.
      </p>
    </>
  );
}
function Playground() {
  const [lang, setLang] = useState<Lang>(get().settings.lang),
    key = `play@${lang}`,
    code = useStore((s) => s.code[key]) ?? TRY[lang],
    [r, setR] = useState<RunResult | null>(null),
    [busy, setBusy] = useState(false),
    [prog, setProg] = useState<{ msg: string; frac?: number } | null>(null),
    [line, setLine] = useState<number>(),
    [trace, setTrace] = useState(false);
  const g = async (tr = false) => {
    setBusy(true);
    setR(null);
    setTrace(false);
    const x = await run({ lang, code, trace: tr }, (msg, frac) => setProg({ msg, frac }));
    setBusy(false);
    setProg(null);
    setR(x);
    setLine(x.error?.line);
    setTrace(tr && !!x.trace?.length);
  };
  return (
    <div className="page">
      <Crumb />
      <Head title="Code playground">Python, JavaScript, TypeScript, SQL, Go and C++, run by their real compilers in this page.</Head>
      <Seg
        label="Language"
        value={lang}
        options={(Object.keys(TRY) as Lang[]).map((l) => [l, LANG_NAME[l]])}
        set={(l) => {
          setLang(l);
          setR(null);
          setLine(undefined);
          setTrace(false);
        }}
      />
      <Editor
        lang={lang}
        value={code}
        onChange={(v) => setCode(key, v)}
        onRun={() => g()}
        line={line}
        label={`${LANG_NAME[lang]} playground`}
      />
      <div className="row">
        {busy ? (
          <button className="stop" onClick={() => stop(lang)}>
            Stop
          </button>
        ) : (
          <button onClick={() => g()}>Run</button>
        )}
        {lang === 'py' && (
          <button className="quiet" disabled={busy} onClick={() => g(true)}>
            Step through
          </button>
        )}
        <button
          className="quiet"
          onClick={() => {
            const was = code;
            setCode(key, null);
            setR(null);
            toast('Back to the example.', () => setCode(key, was));
          }}
        >
          Start over
        </button>
      </div>
      {busy && <Progress p={prog ?? { msg: 'Running' }} />}
      {trace && r?.trace ? (
        <Tracer frames={r.trace} stdout={r.stdout} onLine={setLine} close={() => setTrace(false)} />
      ) : (
        r && <Output r={r} lang={lang} />
      )}
      {(lang === 'go' || lang === 'cpp') && (
        <p className="quietnote">
          The first run downloads the real compiler, about {lang === 'go' ? 21 : 26} MB. After that it stays on your device.
        </p>
      )}
    </div>
  );
}
