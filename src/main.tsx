import { StrictMode, Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/onest/index.css';
import '@fontsource-variable/jetbrains-mono/index.css';
import './ui/css/tokens.css';
import './ui/css/base.css';
import './ui/css/pages.css';
import './ui/css/home.css';
import './ui/css/courses.css';
import './ui/css/glyphs.css';
import './ui/css/lesson.css';
import './ui/css/player.css';
import './ui/css/tools.css';
import './ui/css/sims.css';
import { App } from './ui/app.tsx';
import { exportFile, loadLesson, loadProblem, loadProject } from './ui/store.tsx';

class Guard extends Component<{ children: ReactNode }, { bad?: Error }> {
  state: { bad?: Error } = {};
  static getDerivedStateFromError(bad: Error) {
    return { bad };
  }
  render() {
    return this.state.bad ? (
      <div className="page">
        <h1>Something broke on this page</h1>
        <p>Your progress is safe. Reload to carry on.</p>
        <pre className="stdout">{this.state.bad.message}</pre>
        <div className="row">
          <button
            onClick={() => {
              location.hash = '/';
              location.reload();
            }}
          >
            Reload
          </button>
          <button
            className="quiet"
            onClick={() => {
              const a = document.createElement('a');
              a.href = URL.createObjectURL(exportFile());
              a.download = 'platform-zero-progress.json';
              a.click();
            }}
          >
            Save my progress to a file
          </button>
        </div>
      </div>
    ) : (
      this.props.children
    );
  }
}
/* A tab left open while a new version goes out asks for files that are gone. Load the new version, once; your work is saved. */
addEventListener('vite:preloadError', () => {
  try {
    if (!navigator.onLine || Date.now() - +(sessionStorage.getItem('pz-fresh') ?? 0) < 30000) return;
    sessionStorage.setItem('pz-fresh', String(Date.now()));
  } catch {
    return;
  }
  location.reload();
});
/* Fetches a page's code and content side by side, as soon as it's likely to be opened: at start, or when a link is pointed at. */
const ahead = (hash: string) => {
  const [, kind, id] = /^#\/(learn|project|problem)\/([\w/-]+)$/.exec(hash) ?? [];
  if (!id) return;
  const quiet = () => {};
  if (kind === 'learn') {
    loadLesson(id.split('/').slice(0, 2).join('/')).catch(quiet);
    import('./ui/lesson.tsx').catch(quiet);
  }
  if (kind === 'project') {
    loadProject(id).catch(quiet);
    import('./ui/build.tsx').catch(quiet);
  }
  if (kind === 'problem') {
    loadProblem(id).catch(quiet);
    import('./ui/practice.tsx').catch(quiet);
  }
};
ahead(location.hash);
for (const e of ['pointerover', 'focusin'] as const)
  addEventListener(
    e,
    (x) => {
      const a = (x.target as Element | null)?.closest?.('a[href^="#/"]');
      if (a) ahead(a.getAttribute('href')!);
    },
    { passive: true },
  );
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Guard>
      <App />
    </Guard>
  </StrictMode>,
);
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  navigator.serviceWorker.register(new URL('sw.js', document.baseURI)).catch(() => {});
// The content checker and the robot learner call these from outside the page.
Object.assign(window, {
  pz: {
    runChecks: (...a: Parameters<(typeof import('./web/host.ts'))['runChecks']>) => import('./web/host.ts').then((m) => m.runChecks(...a)),
  },
});
