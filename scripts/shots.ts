/** Photographs finished web projects for the front page and the Build page: runs each solution, uses it a little, takes a picture.
 *  Usage: node scripts/shots.ts [--film] [id ...]   Needs a build. Writes public/shots/<id>.webp, or larger ones into .film/ for the film. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { loadContent } from './load-content.ts';
import { chrome, serve } from '../tests/browser.ts';
import type { Files } from '../src/web/types.ts';
/* content/shots/<id>.js: what somebody would have typed before the picture. Written with the same tools as a project's checks. */
const use = (id: string) => { const f = `content/shots/${id}.js`; return existsSync(f) ? readFileSync(f, 'utf8') : ''; };
const film = process.argv.includes('--film'), OUT = film ? '.film/shot-' : 'public/shots/', only = process.argv.slice(2).filter((x) => !x.startsWith('--')), all = loadContent().projects.filter((p) => !['py', 'js', 'ts', 'go', 'cpp', 'sql', 'api', 'design'].includes(p.kit) && (only.length ? only.includes(p.id) : true));
/* For the film: a real window with twice the pixels. An emulated one cuts off what's inside previews. */
const s = serve(), b = await (film ? chrome('--force-device-scale-factor=2', '--window-size=1500,900') : chrome()); mkdirSync(film ? '.film' : 'public/shots', { recursive: true });
for (const P of all) {
  /* One small screen fills the picture; a whole product is shown at laptop size. */
  const W = film ? 1360 : P.kind === 'challenge' ? 660 : 1200, H = film ? W / 2 : (W * 2) / 3;
  const c = await b.newContext({ ...(film ? { viewport: null } : { viewport: { width: W, height: H }, deviceScaleFactor: 1 }), serviceWorkers: 'block' }), p = await c.newPage(); await p.goto(s.url); await p.waitForFunction(() => 'pz' in window);
  const files = P.milestones.reduce<Files>((f, m) => ({ ...f, ...m.solution }), P.files), code = `test('use it', async () => { await viewport(${W}, ${H}); await wait(500); ${use(P.id)}${use(P.id).includes('keep focus') ? '' : 'document.activeElement?.blur?.();'} scrollTo(0, 0); await wait(7000); });`;
  await p.evaluate(([f, k, t, u]) => { (window as unknown as { pz: { runChecks: (...a: unknown[]) => Promise<unknown> }; out?: unknown }).pz.runChecks(f, k, t, undefined, u).then((r) => { (window as unknown as { out: unknown }).out = r; }); }, [files, P.kit, code, P.url] as const);
  await p.waitForTimeout(6200); await p.addStyleTag({ content: '#root{display:none}' });
  await p.evaluate(() => { const f = [...document.querySelectorAll('iframe')].at(-1)!; f.parentElement!.style.cssText += ';opacity:1;z-index:99;background:#fff'; });
  await p.waitForTimeout(250); const png = `/tmp/shot-${P.id}.png`; await p.screenshot({ path: png, clip: { x: 0, y: 0, width: W, height: H } });
  const out = (await p.evaluate(() => (window as unknown as { out?: { results: { ok: boolean; error?: string }[]; error?: { message: string } } }).out)); if (out && (out.error || out.results?.some((r) => !r.ok))) console.log(`  ${P.id}: ${out.error?.message ?? out.results.map((r) => r.error).join()}`);
  execFileSync('python3', ['-c', `from PIL import Image; Image.open('${png}').convert('RGB').save('${OUT}${P.id}.webp', quality=${film ? 95 : 74}, method=6)`]); rmSync(png); await c.close(); console.log(P.id);
}
await b.close(); s.close();
