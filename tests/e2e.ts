/** A robot learner. It opens lessons, projects and problems in real Chrome and completes them through the page itself.
 *  Usage: npm run build && node tests/e2e.ts [prefix ...]
 *    node tests/e2e.ts react ux/parts        those lessons
 *    node tests/e2e.ts projects problems     every project, every problem
 *    node tests/e2e.ts --shard=1/8            an eighth of everything, for running side by side
 *    node tests/e2e.ts flows                 the hand-written journeys only: drag and drop, saving, links, search
 *  PHONE=1 uses a phone-sized touch screen. */
import { readFileSync } from 'node:fs';
import type { Locator, Page } from 'playwright-core';
import type { ContentIndex, Lesson, Problem, Project, Step } from '../src/engine/types.ts';
import { KNOBS, MISSIONS, type Knob } from '../src/sims/design.ts';
import { chrome, serve } from './browser.ts';

const share = /^--shard=(\d+)\/(\d+)$/.exec(process.argv.find((x) => x.startsWith('--shard')) ?? ''), part = (_: unknown, i: number) => !share || i % +share[2] === +share[1] - 1, only = process.argv.slice(2).filter((x) => !x.startsWith('--')), phone = process.env.PHONE === '1', KEY = 'platform-zero.v1', bad: string[] = [];
const site = serve(), browser = await chrome();
const ctx = await browser.newContext(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' } : { viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
const page = await ctx.newPage(); page.setDefaultTimeout(20000);
const idx = JSON.parse(readFileSync('dist/content/index.json', 'utf8')) as ContentIndex;
let where = ''; const say = (w: string, m: string) => { bad.push(`${w}: ${m}`); console.log(`  ✗ ${w}: ${m}`); };
page.on('pageerror', (e) => say(where, `page error: ${e.message.slice(0, 200)}`)); page.on('console', (m) => { if (m.type() === 'error' && !/kits\/|localhost:3000|Content Security Policy|sandboxed|about:srcdoc/.test(m.text() + m.location().url)) say(where, `console: ${m.text().slice(0, 200)}`); });
type Saved = { code: Record<string, string>; drafts: Record<string, string>; settings: Record<string, unknown>; steps: Record<string, { ok?: boolean }>; lessons: Record<string, string>; projects: Record<string, { step: number; done?: string }>; problems: Record<string, { solved?: string }> };
const saved = () => page.evaluate((k) => new Promise((r) => setTimeout(() => r(JSON.parse(localStorage.getItem(k) ?? '{}')), 320)), KEY) as Promise<Saved>;
/** Puts finished code in the learner's storage, so the robot spends its time on checking instead of typing. */
const seed = async (code: Record<string, string>) => { await page.waitForTimeout(300); await page.evaluate(([k, c]) => { const s = JSON.parse(localStorage.getItem(k as string)!); s.code = { ...s.code, ...(c as object) }; localStorage.setItem(k as string, JSON.stringify(s)); }, [KEY, code] as const); await page.reload(); };
const type = async (box: Locator, text: string) => { await box.locator('.cm-content').click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Delete'); await page.keyboard.insertText(text); };
const wide = async (w: string) => { const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 1) say(w, `the page is ${o}px wider than the screen`); };

async function solve(b: Locator, s: Step) {
  const act = (n: string) => b.getByRole('button', { name: n, exact: true });
  const checked = async () => { await act('Check it').click(); await b.locator('.why.right').waitFor({ timeout: 60000 }).catch(async () => { throw new Error(`the solution failed: ${(await b.locator('.checks .bad, .err').allInnerTexts()).join(' | ').replace(/\s+/g, ' ').slice(0, 300)}`); }); };
  switch (s.t) {
    case 'text': case 'ask': return;
    case 'demo': await b.locator('.slot iframe').first().waitFor({ state: 'attached' }); return;
    case 'predict': if (s.options) { const k = s.options.findIndex((o) => o === s.output || (o === '(nothing)' && !s.output)); await b.locator('.opt').filter({ has: page.locator('pre', { hasText: new RegExp(`^${s.options[k].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }) }).first().click(); } else { await b.locator('textarea').fill(s.output); await act('Check my prediction').click(); } await b.locator('.why.right').waitFor(); return;
    case 'quiz': for (const [i, o] of s.options.entries()) if (o.ok) await b.locator(`[data-i="${i}"]`).click(); if (s.multi) await act('Check').click(); await b.locator('.opt.ok').first().waitFor(); return;
    case 'fill': for (const [i, x] of s.blanks.entries()) await b.getByLabel(`Blank ${i + 1}`, { exact: true }).fill(x[0]); await act('Run it').click(); await b.locator('.why.right').waitFor({ timeout: 90000 }); return;
    case 'order': for (const i of s.lines.keys()) await b.locator(`.pool [data-i="${i}"]`).click(); await act('Run it').click(); await b.locator('.why.right').waitFor({ timeout: 90000 }); return;
    case 'spot': await b.locator('.codelines li').nth(s.answers[0] - 1).locator('button').click(); await b.locator('.why.right').waitFor(); return;
    case 'sort': for (const [i, x] of s.items.entries()) { await b.locator(`.pile [data-i="${i}"]`).click(); await b.locator(`[data-bucket="${x.bucket}"] > .bin`).click(); } await act('Check it').click(); await b.locator('.why.right, .piece.ok').first().waitFor(); if (await b.locator('.piece.bad').count()) throw new Error('a card landed in the wrong group'); return;
    case 'inspect': for (const [i, x] of s.issues.entries()) { const n = await b.locator('.found li').count(); if (n > i) continue; for (let k = 0; k < 3 && (await b.locator('.found li').count()) <= i; k++) await b.locator('.mock').locator(x.sel).first().dispatchEvent('click', { bubbles: true, composed: true }); } if ((await b.locator('.found li').count()) !== s.issues.length) throw new Error(`found ${await b.locator('.found li').count()} of ${s.issues.length}`); return;
    case 'code': case 'web': case 'studio': return checked();
    case 'sim': if ((await b.locator('.stage').innerText()).length < 10 && !(await b.locator('.stage svg, .stage button').count())) throw new Error('the simulation is empty'); if (await act('Skip this one').count()) await act('Skip this one').click(); return;
    case 'open': await b.locator('textarea').fill('This is a long enough answer to unlock the model answer, written by the robot learner in the test.'); await act('Compare with a model answer').click(); await b.locator('.model').waitFor(); return;
    case 'term': for (const c of s.solution.split('\n')) { await b.getByLabel('Command').fill(c); await page.keyboard.press('Enter'); } await b.locator('.why').waitFor({ timeout: 5000 }).catch(async () => { throw new Error(`goals not met: ${(await b.locator('.goals li:not(.ok)').allInnerTexts()).join(', ')}`); }); return;
    case 'chat': { const best = (n: string): [number, number[]] => { const x = s.nodes[n]; if (!x.picks) return [0, []]; return x.picks.map((p, i) => { const [v, path] = best(p.to); return [v + p.pts, [i, ...path]] as [number, number[]]; }).sort((a, c) => c[0] - a[0])[0]; }; for (const i of best(s.start)[1]) await b.locator(`.opts [data-i="${i}"]`).click(); await b.getByText('A good outcome.').waitFor(); return; }
    case 'design': { const m = MISSIONS.find((x) => x.id === s.mission)!; for (const k of m.allow as Knob[]) { const v = m.solution[k], n = KNOBS[k].name; if (typeof v === 'boolean') { if ((await b.getByRole('switch', { name: n }).getAttribute('aria-checked')) !== String(v)) await b.getByRole('switch', { name: n }).click(); } else for (let d = +v - +m.start[k]; d; d += d > 0 ? -1 : 1) await b.getByRole('button', { name: `${d > 0 ? 'More' : 'Fewer'}: ${n}`, exact: true }).click(); } await b.locator('.why.right').waitFor(); return; }
  }
}
const start = async (p: Page = page) => { await p.goto(site.url); await p.getByRole('radio', { name: /I'll look around/ }).click(); await p.getByRole('button', { name: 'Start', exact: true }).click(); await p.locator('.plan').waitFor(); };
await start();

/* ---------- lessons ---------- */
const special = ['problems', 'projects', 'flows', 'pages'], none = !only.length, lessons = idx.lessons.filter((l) => none || only.some((o) => !special.includes(o) && l.id.startsWith(o))).filter(part); let acts = 0, t0 = Date.now();
for (const l of lessons) {
  where = l.id; const L = JSON.parse(readFileSync(`dist/content/${l.id}.json`, 'utf8')) as Lesson, code: Record<string, string> = {};
  for (const s of L.steps) { if (s.t === 'web') for (const [f, x] of Object.entries(s.solution)) code[`${s.id}/${f in s.files ? '' : '+'}${f}`] = x; if (s.t === 'studio') code[`${s.id}/studio`] = s.solution; if (s.t === 'code') code[s.id] = s.solution; }
  await page.goto(`${site.url}#/learn/${l.id}`); if (Object.keys(code).length) await seed(code); await page.locator('.sign h1', { hasText: l.title }).waitFor(); await wide(l.id);
  for (const s of L.steps) { const b = page.locator(`[data-step="${s.id}"]`); try { await b.waitFor(); await solve(b, s); await wide(s.id); if (s.t !== 'text' && s.t !== 'ask') acts++; } catch (e) { say(s.id, `${s.t}: ${(e as Error).message.split('\n')[0]}`); break; } }
  await page.locator('.arrival .stamp').waitFor({ timeout: 4000 }).catch(() => say(l.id, 'finished everything, but the lesson is not marked done')); await wide(l.id);
}
if (lessons.length) { const n = Object.keys((await saved()).lessons).length; if (n !== lessons.length) say('saved', `${n} lessons saved, expected ${lessons.length}`); console.log(`${lessons.length} lessons, ${acts} activities completed in ${Math.round((Date.now() - t0) / 1000)} s`); }

/* ---------- projects ---------- */
const projects = idx.projects.filter((p) => none || only.includes('projects') || only.some((o) => `projects/${p.id}`.startsWith(o))).filter(part); t0 = Date.now(); let steps = 0;
for (const p of projects) {
  where = `project ${p.id}`; const P = JSON.parse(readFileSync(`dist/content/j/${p.id}.json`, 'utf8')) as Project, web = !['py', 'js', 'ts', 'go', 'cpp', 'sql'].includes(P.kit); await page.goto(`${site.url}#/project/${p.id}`);
  for (const [i, m] of P.milestones.entries()) {
    await seed(Object.fromEntries(Object.entries(m.solution).map(([f, x]) => [web ? `j:${p.id}/${f in P.files ? '' : '+'}${f}` : `j:${p.id}`, x]))); await page.locator('h1', { hasText: P.title }).waitFor(); await wide(where);
    await page.getByRole('button', { name: 'Check it', exact: true }).click(); const ok = await page.locator('.why.right').waitFor({ timeout: 90000 }).then(() => true, () => false); if (!ok) { say(`${p.id}#${i + 1}`, `failed: ${(await page.locator('.checks .bad, .err').allInnerTexts()).join(' | ').replace(/\s+/g, ' ').slice(0, 300)}`); break; } steps++;
  }
  if (!(await saved()).projects[p.id]?.done) say(p.id, 'every milestone passed, but the project is not marked as shipped');
}
if (projects.length) console.log(`${projects.length} projects, ${steps} milestones in ${Math.round((Date.now() - t0) / 1000)} s`);

/* ---------- problems ---------- */
const probs = idx.problems.filter((p) => none || only.includes('problems') || only.includes(p.id)).filter(part); t0 = Date.now();
for (const p of probs) {
  where = p.id; const P = JSON.parse(readFileSync(`dist/content/p/${p.id}.json`, 'utf8')) as Problem; await page.goto(`${site.url}#/problem/${p.id}`); await page.locator('.read h1', { hasText: P.title }).waitFor(); await wide(p.id);
  try { if (phone) await page.getByRole('tab', { name: 'Code' }).click(); await type(page.locator('.write .editor'), P.solution); await page.getByRole('button', { name: 'Submit', exact: true }).click(); await page.locator('.verdict, .err').first().waitFor({ timeout: 60000 }); if (!(await page.getByText('Accepted.').count())) throw new Error((await page.locator('.write [aria-live]').innerText()).slice(0, 200)); if (phone) await page.getByRole('tab', { name: 'Problem' }).click(); await page.locator('.after .opt').filter({ hasText: P.time }).first().click(); await page.locator('.after .good').waitFor(); } catch (e) { say(p.id, (e as Error).message.split('\n')[0]); }
}
if (probs.length) console.log(`${probs.length} problems solved in ${Math.round((Date.now() - t0) / 1000)} s`);

/* ---------- every page opens ---------- */
if (none || only.includes('pages')) for (const h of ['', 'courses', 'routes', 'notes', 'problems', 'screens', 'review', 'interview', 'build', 'me', 'labs/code', 'labs/web', 'labs/studio', 'labs/terminal', 'line/web', 'learn/no/such', 'project/none', 'nowhere', 'shared/garbage', ...MISSIONS.map((m) => `labs/design/${m.id}`), ...Array.from({ length: 17 }, (_, i) => `labs/toy/${i}`)]) { where = `#/${h}`; await page.goto(`${site.url}#/${h}`); await page.locator('main h1').first().waitFor({ state: 'attached' }).catch(() => say(where, 'no heading')); await wide(where); }

/* ---------- journeys ---------- */
const flow = async (name: string, f: () => Promise<void>) => { where = name; try { await f(); console.log(`  ✓ ${name}`); } catch (e) { say(name, (e as Error).message.split('\n').slice(0, 2).join(' ')); } };
const must = (ok: unknown, m: string) => { if (!ok) throw new Error(m); };
if (none || only.includes('flows')) {
  const canvas = page.locator('.canvas');
  const drag = async (from: Locator, to: () => Promise<{ x: number; y: number }>) => { await from.scrollIntoViewIfNeeded(); const a = (await from.boundingBox())!; await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down(); await page.mouse.move(a.x + a.width / 2 + 12, a.y + a.height / 2 + 8, { steps: 3 }); const t = await to(); await page.mouse.move(t.x, t.y, { steps: 8 }); await page.mouse.up(); };
  if (!phone) await flow('studio: drag from the palette, move, undo', async () => {
    await page.goto(`${site.url}#/labs/studio`); await canvas.locator('[data-kind=main]').waitFor(); await drag(page.locator('.palette button', { hasText: 'Text' }).first(), async () => { const b = (await canvas.locator('[data-kind=heading]').first().boundingBox())!; return { x: b.x + 60, y: b.y + b.height - 3 }; }); await canvas.locator('[data-kind=main] > [data-kind=text]').first().waitFor();
    await drag(page.locator('.palette button', { hasText: 'Button' }), async () => { const b = (await canvas.locator('[data-kind=main] > [data-kind=text]').first().boundingBox())!; return { x: b.x + 40, y: b.y + b.height - 2 }; }); const kinds = () => canvas.locator('[data-kind=main] > *').evaluateAll((x) => x.map((e) => (e as HTMLElement).dataset.kind).join()); must((await kinds()) === 'heading,text,button', `dropped as ${await kinds()}`);
    await drag(canvas.locator('[data-kind=main] > [data-kind=text]').first(), async () => { const b = (await canvas.locator('[data-kind=heading]').first().boundingBox())!; return { x: b.x + 40, y: b.y + 5 }; }); must((await kinds()) === 'text,heading,button', `after moving: ${await kinds()}`); await page.getByRole('button', { name: 'Undo', exact: true }).click(); must((await kinds()) === 'heading,text,button', 'undo did not put it back');
    await page.getByRole('tab', { name: 'Code' }).click(); must((await page.locator('.stcode').innerText()).includes('<button'), 'no code shown'); await page.reload(); await canvas.locator('[data-kind=main]').waitFor(); must((await kinds()) === 'heading,text,button', 'lost after a reload');
  });
  await flow('studio: works by tapping and by keyboard', async () => { await page.goto(`${site.url}#/labs/studio`); await page.getByRole('button', { name: 'Restaurant' }).click(); await canvas.locator('[data-kind=heading]').first().click(); await page.locator('.palette button', { hasText: 'Badge' }).click(); await canvas.locator('.badge').waitFor(); await page.getByRole('button', { name: 'Move earlier' }).click(); must((await canvas.locator('[data-kind=main] > *').first().getAttribute('class'))?.includes('badge'), 'it did not move'); await page.getByRole('button', { name: 'Remove', exact: true }).click(); must((await canvas.locator('.badge').count()) === 0, 'it was not removed'); });
  await flow('workspace: typing updates the page and survives a reload', async () => { await page.goto(`${site.url}#/labs/web`); await page.getByRole('button', { name: 'HTML', exact: true }).first().click(); const f = page.frameLocator('.slot iframe').first(); await page.locator('.files').getByRole('tab', { name: 'index.html' }).click(); await type(page.locator('.wscode .editor'), '<h1>Typed by a robot</h1>'); if (phone) await page.getByRole('button', { name: 'Result' }).click(); await f.getByText('Typed by a robot').waitFor({ timeout: 15000 }); await page.waitForTimeout(400); await page.reload(); await f.getByText('Typed by a robot').waitFor({ state: 'attached', timeout: 15000 }); });
  await flow('workspace: a syntax error names the file and line', async () => { await page.goto(`${site.url}#/labs/web`); await page.getByRole('button', { name: 'React', exact: true }).click(); await type(page.locator('.wscode .editor'), 'export default function App() {\n  return <p>Hi</div>;\n}'); await page.locator('.wsout .err').getByText(/src\/App\.jsx, line 2/).waitFor({ state: 'attached' }); });
  await flow('shared code waits for permission to run', async () => { const code = Buffer.from(JSON.stringify(['html', { 'index.html': '<p>From a link</p>' }])).toString('base64url'); await page.goto(`${site.url}#/shared/${code}`); await page.getByRole('button', { name: 'Run it' }).waitFor(); must((await page.locator('iframe').count()) === 0, 'it ran without asking'); await page.getByRole('button', { name: 'Run it' }).click(); await page.frameLocator('.slot iframe').getByText('From a link').waitFor({ state: 'attached' }); });
  await flow('the preview cannot reach the page around it', async () => { const code = Buffer.from(JSON.stringify(['html', { 'index.html': '<p id="r">wait</p><script>try { r.textContent = parent.document.title } catch (e) { r.textContent = "blocked" }</script>' }])).toString('base64url'); await page.goto(`${site.url}#/shared/${code}`); await page.getByRole('button', { name: 'Run it' }).click(); await page.frameLocator('.slot iframe').getByText('blocked').waitFor({ state: 'attached' }); });
  await flow('an endless loop is stopped and code runs again', async () => { await page.goto(`${site.url}#/labs/code`); await type(page.locator('.editor'), 'while True:\n    pass'); await page.getByRole('button', { name: 'Run', exact: true }).click(); await page.getByRole('button', { name: 'Stop' }).click(); await page.locator('.err').waitFor(); await type(page.locator('.editor'), 'print("back")'); await page.getByRole('button', { name: 'Run', exact: true }).click(); await page.locator('.stdout', { hasText: 'back' }).waitFor({ timeout: 60000 }); });
  if (!phone) await flow('front page: pointing at courses and picking goals never moves the page', async () => {
    const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' }), p = await c.newPage(); await p.goto(site.url); await p.locator('.node').first().waitFor(); await p.locator('.goal').scrollIntoViewIfNeeded(); await p.waitForTimeout(900);
    await p.evaluate(() => { const w = window as unknown as { moved: number }; w.moved = 0; new PerformanceObserver((l) => { for (const e of l.getEntries() as unknown as { value: number; sources: { node?: Element }[] }[]) if (e.sources.some((x) => !(x.node instanceof Element ? x.node : (x.node as Node | undefined)?.parentElement)?.closest('.network, .goaltop'))) w.moved += e.value; }).observe({ type: 'layout-shift' }); });
    const top = () => p.evaluate(() => document.querySelector('.pace')!.getBoundingClientRect().top + scrollY), was = await top();
    for (const id of ['react', 'py', 'ai', 'ship']) { await p.locator(`.node.l-${id}`).hover(); await p.waitForTimeout(160); must(Math.abs((await top()) - was) < 1, `pointing at ${id} moved the page`); }
    for (const g of ['AI engineer', 'Full-stack web developer', 'Quant developer']) { await p.getByRole('radio', { name: g }).click(); await p.waitForTimeout(900); must(Math.abs((await top()) - was) < 1, `choosing ${g} moved the page`); }
    const moved = await p.evaluate(() => (window as unknown as { moved: number }).moved); must(moved < 0.01, `layout shift of ${moved}`); await c.close();
  });
  if (!phone) await flow('front page: dragging a number changes the result', async () => {
    const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' }), p = await c.newPage(); await p.goto(site.url); const r = p.getByRole('slider', { name: 'Corner radius' }), box = async () => p.locator('.pv-card').evaluate((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius)); await r.hover(); await p.mouse.down(); const b = (await r.boundingBox())!; await p.mouse.move(b.x + b.width / 2 + 80, b.y + 6, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(300); const v = +(await r.getAttribute('aria-valuenow'))!; must(v > 30, `the value is ${v}`); must((await box()) === v, `the card has ${await box()}`); await r.press('Home'); await p.waitForTimeout(300); must((await box()) === 0, 'the keyboard did nothing'); await c.close();
  });
  await flow('search finds a lesson and opens it', async () => { await page.goto(`${site.url}#/courses`); await page.locator('h1').click(); if (phone) await page.getByRole('button', { name: 'Search' }).click(); else await page.keyboard.press('/'); await page.getByRole('combobox', { name: 'Search' }).fill('flexbox'); await page.keyboard.press('Enter'); await page.locator('.sign h1').waitFor(); });
  await flow('back returns to the same place', async () => { await page.goto(`${site.url}#/courses`); await page.locator('.area').first().waitFor(); await page.evaluate(() => scrollTo(0, 900)); await page.waitForTimeout(100); await page.evaluate(() => { location.hash = '/me'; }); await page.locator('.calendar').waitFor(); must((await page.evaluate(() => scrollY)) === 0, 'a new page did not start at the top'); await page.goBack(); await page.locator('.area').first().waitFor(); await page.waitForFunction(() => Math.abs(scrollY - 900) < 30, undefined, { timeout: 3000 }); });
  await flow('a reset can be undone', async () => { await page.goto(`${site.url}#/labs/code`); await type(page.locator('.editor'), 'print("keep me")'); await page.getByRole('button', { name: 'Start over' }).click(); await page.getByRole('button', { name: 'Undo' }).click(); must((await page.locator('.cm-content').innerText()).includes('keep me'), 'the code is gone'); });
  await flow('a mock interview survives a reload', async () => { await page.goto(`${site.url}#/interview`); await page.getByRole('button', { name: 'Start the clock' }).click(); await page.locator('.clock').waitFor(); await page.waitForTimeout(400); await page.reload(); await page.locator('.clock').waitFor(); await page.goto(`${site.url}#/me`); await page.getByText('Your mock interview is still running').waitFor(); await page.goto(`${site.url}#/interview`); await page.getByRole('button', { name: 'End interview' }).click(); await page.getByRole('button', { name: /Save, and see/ }).click(); await page.locator('.problem').waitFor(); });
  await flow('progress can be saved to a file and loaded again', async () => { await page.goto(`${site.url}#/me`); await page.getByRole('textbox', { name: 'Name' }).fill('Robot'); const d = page.waitForEvent('download'); await page.getByRole('button', { name: 'Save my progress' }).click(); const file = (await (await d).path())!; await page.getByRole('button', { name: 'Delete everything' }).click(); await page.getByRole('heading', { name: /Learn to build/ }).waitFor(); await page.locator('input[type=file]').setInputFiles(file); await page.getByRole('heading', { name: /, Robot$/ }).waitFor(); });
  await flow('a project downloads as a zip', async () => { await page.goto(`${site.url}#/labs/web`); await page.getByRole('button', { name: 'React', exact: true }).click(); await page.getByRole('button', { name: 'More' }).click(); const d = page.waitForEvent('download'); await page.getByRole('menuitem', { name: 'Download as a project' }).click(); must((await d).suggestedFilename() === 'playground.zip', 'wrong file name'); });
}
console.log(bad.length ? `\n${bad.length} problems` : '\nThe robot learner finished everything.'); await browser.close(); site.close(); process.exit(bad.length ? 1 : 0);
