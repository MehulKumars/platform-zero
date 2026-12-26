/** Photographs the site for the README, in light and dark. Usage: node scripts/media.ts [name ...]   Needs a build. Writes docs/media/<name>-<light|dark>.webp */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { chrome, serve } from '../tests/browser.ts';

/* Somebody who is halfway through the fifth stage of the full-stack route. */
const map = JSON.parse(readFileSync('content/map.json', 'utf8')) as { routes: { id: string; stages?: { stops: string[] }[] }[] };
const today = new Date().toISOString().slice(0, 10), done: Record<string, string> = {}, days: Record<string, number> = {};
const stages = map.routes.find((r) => r.id === 'fullstack')!.stages!;
for (const [i, s] of stages.slice(0, 5).entries()) {
  const all = s.stops.flatMap((x) => { const m = /^(\w+)\/\{(.*)\}$/.exec(x); return m ? m[2].split(',').map((y) => `${m[1]}/${y.trim()}`) : [x]; });
  for (const x of i < 4 ? all : all.slice(0, 5)) done[x] = today;
}
for (let i = 0; i < 40; i++) if (![3, 4, 11, 17, 18, 25, 32].includes(i)) days[new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)] = 20 + (i % 3) * 10;
const saved = { v: 1, started: today, steps: {}, lessons: done, problems: {}, cards: {}, days, code: {}, notes: {}, drafts: {}, marks: {}, projects: {}, missions: {}, interviews: [], settings: { goal: 4, route: 'fullstack', name: '', lang: 'js', font: 15, welcomed: true } };

/* Where to go, and what should be at the top of the picture. */
const shots: Record<string, { at: string; top?: string; press?: string; times?: number; wait?: number; known?: string; type?: string }> = {
  lesson: { at: '#/learn/web/box-model/1' },
  route: { at: '#/route/fullstack', top: 'main h2' },
  exercise: { at: '#/learn/web/grid/2', top: '.ws', wait: 3000, known: 'web/grid', type: '.wall {\n  display: grid;\n  grid-template-columns: 100px 100px 100px;\n  gap: 10px;\n}', press: 'Check it', times: 1 },
  steps: { at: '#/learn/js/event-loop/2', top: 'main section:has(.withcode)', press: 'Next step', times: 5, known: 'js/event-loop' },
  today: { at: '#/' },
};
/* A real window with twice the pixels. An emulated one cuts off what's inside previews. */
const only = process.argv.slice(2), s = serve(), b = await chrome('--force-device-scale-factor=2', '--window-size=1360,960');
mkdirSync('docs/media', { recursive: true });
for (const [name, x] of Object.entries(shots))
  for (const theme of ['light', 'dark'] as const) {
    if (only.length && !only.includes(name)) continue;
    const c = await b.newContext({ viewport: null, colorScheme: theme, reducedMotion: 'reduce', serviceWorkers: 'block' }), p = await c.newPage();
    await c.clock.setFixedTime(`${today}T10:00:00`);
    await p.addInitScript((y) => { if (top === window) localStorage.setItem('platform-zero.v1', y); }, JSON.stringify({ ...saved, lessons: x.known ? { ...done, [x.known]: today } : done, settings: { ...saved.settings, theme } }));
    await p.goto(s.url + x.at); await p.waitForTimeout(1500);
    if (x.top) await p.evaluate((q) => { const e = document.querySelector(q); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY - 84); else console.log('missing', q); }, x.top);
    await p.waitForTimeout(x.wait ?? 600);
    if (x.type) { await p.locator('.cm-content').first().click(); await p.keyboard.press('ControlOrMeta+A'); await p.evaluate((t) => { const d = new DataTransfer(); d.setData('text/plain', t); document.activeElement!.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, x.type); await p.waitForTimeout(1500); }
    /* Some walkthroughs stop to ask what comes next. That's a good picture too. */
    for (let i = 0; i < (x.times ?? 0); i++) { const n = p.getByRole('button', { name: x.press }).first(); if (await n.isEnabled()) await n.click(); await p.waitForTimeout(120); }
    await p.waitForTimeout(x.type ? 4000 : 500);
    const png = `${tmpdir()}/media-${name}.png`; await p.screenshot({ path: png });
    execFileSync('python3', ['-c', 'import sys; from PIL import Image; Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2], quality=84, method=6)', png, `docs/media/${name}-${theme}.webp`]);
    rmSync(png); await c.close(); console.log(name, theme);
  }
await b.close(); s.close();
