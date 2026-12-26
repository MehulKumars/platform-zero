/** Does everything fit? Opens every kind of page on a phone, a laptop and a very wide screen, and looks for text on top of text,
 *  text that's cut off, and text against the edge of its card. Usage: npm run build && node tests/fit.ts [page ...]
 *  SHOTS=folder keeps a picture of each. */
import { readFileSync } from 'node:fs';
import type { Page } from 'playwright-core';
import { chrome, serve } from './browser.ts';
import { overlaps, spills } from './overlap.ts';
const s = serve(), b = await chrome(), only = process.argv.slice(2), shots = process.env.SHOTS, idx = JSON.parse(readFileSync('dist/content/index.json', 'utf8')) as { lines: { id: string }[]; lessons: { id: string; line: string }[]; routes: { id: string; name: string }[] };
const today = new Date().toISOString().slice(0, 10), old = '2026-01-01T00:00:00Z', card = { due: old, stability: 3, difficulty: 5, elapsed_days: 1, scheduled_days: 2, reps: 2, lapses: 0, state: 2, last_review: old };
const fresh = { v: 1, started: today, steps: {}, lessons: {}, problems: {}, cards: {}, days: {}, code: {}, notes: {}, drafts: {}, marks: {}, projects: {}, missions: {}, interviews: [], settings: { goal: 4, route: 'start', theme: 'auto', name: '', lang: 'py', font: 15, welcomed: true } };
/* Someone halfway, on the longest route, with one route of their own. */
const busy = { ...fresh, lessons: Object.fromEntries(idx.lessons.filter((l) => ['web', 'js'].includes(l.line)).map((l) => [l.id, today])), problems: { 'pair-for-target': { solved: today, unaided: true, attempts: 1, hints: 0 } }, cards: { 'web/first-page#c0': card }, days: { [today]: 12 }, projects: { 'star-rating': { step: 0, at: old } }, settings: { ...fresh.settings, route: 'fullstack', name: 'Robot', own: [{ id: 'own-test', name: 'React, and only what it needs', stops: ['react/*', 'js/*', 'work/terminal'] }] } };
type Look = (name: string) => Promise<void>;
const pages: Record<string, { at: string; as: object | null; also?: (p: Page, look: Look, size: string) => Promise<void> }> = {
  welcome: { at: '/', as: null, also: async (p, look, size) => {
    if (size !== 'phone') for (const l of idx.lines) { await p.locator(`.node.l-${l.id}`).hover(); await p.waitForTimeout(350); await look(`course ${l.id}`); }
    for (const r of idx.routes) { const g = p.getByRole('radio', { name: r.name, exact: true }); if (size !== 'phone') { await g.hover(); await p.waitForTimeout(700); await look(`pointing at ${r.id}`); } await g.click(); await p.mouse.move(5, 5); await p.waitForTimeout(1300); await look(`goal ${r.id}`); }
    const at = (n: string) => p.locator('.loopplay').getByRole('button', { name: n, exact: true }); await at('8').click(); await look('lesson, step 2'); await at('Fix it').click(); await at('Print 8 instead').click(); await at('Add an apple').click(); await look('lesson, step 3'); await at('Take the quotes away').click(); await at('Now remember it').click(); await look('lesson, step 4'); await at('22').click(); await look('lesson, the end');
  } },
  today: { at: '/', as: fresh }, halfway: { at: '/', as: busy }, courses: { at: '/courses', as: busy }, routes: { at: '/routes', as: busy }, route: { at: '/route/start', as: fresh }, longroute: { at: '/route/fullstack', as: busy }, ownroute: { at: '/route/own-test', as: busy }, newroute: { at: '/routes/new', as: fresh }, copyroute: { at: '/routes/new/fullstack', as: fresh }, editroute: { at: '/routes/edit/own-test', as: busy },
  notes: { at: '/notes', as: busy }, course: { at: '/line/py', as: busy }, design: { at: '/line/ux', as: busy }, lesson: { at: '/learn/react/state', as: busy }, words: { at: '/learn/py/first-program', as: fresh }, problems: { at: '/problems', as: busy }, screens: { at: '/screens', as: busy }, problem: { at: '/problem/pair-for-target', as: busy }, review: { at: '/review', as: busy }, noreview: { at: '/review', as: fresh }, interview: { at: '/interview', as: busy },
  build: { at: '/build', as: busy }, project: { at: '/project/star-rating', as: busy }, piece: { at: '/project/pf-landing', as: busy }, studio: { at: '/labs/studio', as: busy }, web: { at: '/labs/web', as: busy }, code: { at: '/labs/code', as: busy }, terminal: { at: '/labs/terminal', as: busy }, mission: { at: '/labs/design/ticket-rush', as: busy }, toy: { at: '/labs/toy/6', as: busy }, me: { at: '/me', as: busy }, nowhere: { at: '/nowhere', as: busy },
};
const sizes = { phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'dark' }, laptop: { viewport: { width: 1366, height: 768 }, colorScheme: 'light' }, wide: { viewport: { width: 2560, height: 1287 }, colorScheme: 'dark' } } as const;
let bad = 0, n = 0;
await Promise.all(Object.entries(sizes).map(async ([size, opt]) => {
  for (const [name, x] of Object.entries(pages)) {
    if (only.length && !only.includes(name)) continue; const c = await b.newContext({ ...opt, serviceWorkers: 'block', reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(15000);
    if (x.as) await p.addInitScript((st) => { if (top === window) localStorage.setItem('platform-zero.v1', JSON.stringify(st)); }, x.as);
    const look: Look = async (what) => { n++; const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); for (const m of [...(wide > 1 ? [`the page is ${wide}px wider than the screen`] : []), ...(await overlaps(p)), ...(await spills(p))]) { bad++; console.log(`✗ ${size}, ${name}${what && `, ${what}`}: ${m}`); } if (shots) await p.screenshot({ path: `${shots}/${size}-${name}${what && `-${what.replace(/\W+/g, '-')}`}.png`, fullPage: true }); };
    try { await p.goto(`${s.url}#${x.at}`); await p.locator('main h1').first().waitFor({ state: 'attached' }); await p.waitForTimeout(900); if (shots) { await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); }); await p.waitForTimeout(300); } await look(''); await x.also?.(p, look, size); } catch (e) { bad++; console.log(`✗ ${size}, ${name}: ${(e as Error).message.split('\n')[0]}`); }
    await c.close();
  }
}));
await b.close(); s.close(); console.log(bad ? `\n${bad} things don't fit` : `Everything fits: ${n} looks at ${Object.keys(pages).length} pages, on 3 sizes of screen.`); process.exit(bad ? 1 : 0);
