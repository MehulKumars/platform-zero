import { StrictMode, Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/overpass/index.css';
import '@fontsource-variable/overpass-mono/index.css';
import './ui/css/tokens.css';
import './ui/css/base.css';
import './ui/css/pages.css';
import './ui/css/lesson.css';
import './ui/css/tools.css';
import './ui/css/sims.css';
import { App } from './ui/app.tsx';
import { exportFile } from './ui/store.tsx';

class Guard extends Component<{ children: ReactNode }, { bad?: Error }> {
  state: { bad?: Error } = {};
  static getDerivedStateFromError(bad: Error) { return { bad }; }
  render() { return this.state.bad ? <div className="page"><h1>Something broke on this page</h1><p>Your progress is safe. Reload to carry on.</p><pre className="stdout">{this.state.bad.message}</pre><div className="row"><button onClick={() => { location.hash = '/'; location.reload(); }}>Reload</button><button className="quiet" onClick={() => { const a = document.createElement('a'); a.href = URL.createObjectURL(exportFile()); a.download = 'platform-zero-progress.json'; a.click(); }}>Save my progress to a file</button></div></div> : this.props.children; }
}
createRoot(document.getElementById('root')!).render(<StrictMode><Guard><App /></Guard></StrictMode>);
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register(new URL('sw.js', document.baseURI)).catch(() => {});
// The content checker and the robot learner call these from outside the page.
Object.assign(window, { pz: { runChecks: (...a: Parameters<typeof import('./web/host.ts')['runChecks']>) => import('./web/host.ts').then((m) => m.runChecks(...a)) } });
