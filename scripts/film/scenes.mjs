/** The film, scene by scene: node scripts/film/scenes.mjs lesson. See make.sh for the whole of it.
 *  Every scene has the same layout: one line at the top, one window under it. Nothing is ever tilted. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, io, out, rig, soft } from './rig.mjs';

const AMBER = [252, 197, 63], BLUE = [37, 89, 191], INK = [16, 19, 28], GREEN = [10, 105, 60], DARK = '#1d1503';
const slider = (site, n) => site.getByRole('slider', { name: n });

const scenes = {
  /* One number, and the page answers. The first picture is already complete, because it's also the poster. */
  async hook() {
    const r = await rig('01-hook', 4, AMBER), { S } = r;
    await r.words('a', 'Learn to build software by building it.', { size: 88, color: DARK }); r.say('a', -2);
    const site = await r.win('bench', { path: '/', W: 1440, H: 1000, fresh: true }); let calm = 0; await r.hidden(async () => calm++ > 150); const box = await site.evaluate(() => { [...document.querySelectorAll('.bench a')].at(-1).parentElement.style.visibility = 'hidden'; const b = document.querySelector('.bench').getBoundingClientRect(), t = document.querySelector('.bench [role=tablist]').getBoundingClientRect(), f = [...document.querySelectorAll('.bench a')].at(-1).getBoundingClientRect(); return [b.x, b.width, t.bottom, f.top]; });
    const top = box[2] + 17, end = box[3] - 2; Object.assign(S.wins.bench, { s: 1600 / box[1], cx: box[0] + box[1] / 2, cy: (top + end) / 2 }); console.log('needs', Math.round((end - top) * S.wins.bench.s), 'high');
    S.m = { x: 1180, y: 1010, k: 1, o: 1 }; r.note('vo:a', 0.35); const rd = slider(site, 'Corner radius'), hue = slider(site, 'Hue');
    await r.until(0.25); await r.to(() => r.spot('bench', rd, 0.45, 0.6), 0.6); await r.roll(rd, 14, 0.95); await r.wait(0.15); await r.to(() => r.spot('bench', hue, 0.45, 0.6), 0.4); await r.roll(hue, 11, 0.9); await r.done();
  },
  /* A real lesson: a picture, then your turn, then the check. */
  async lesson() {
    const r = await rig('02-lesson', 8, BLUE, '01-hook'), { S, p } = r, size = 88, L = { 'web/box-model': '2026-12-27' }; await r.start();
    const w1 = await r.words('a', 'See it.', { size }), w2 = await r.words('b', 'Change it.', { size }, { x: 160 + w1.w + 34 }); await r.words('c', 'Check it.', { size }, { x: 160 + w1.w + w2.w + 68 });
    r.note('vo:b1', 0.4); r.say('a', 1.0); r.note('vo:b2', 2.3); r.say('b', 2.4); r.note('vo:b3', 5.9); r.say('c', 6.05);
    const one = await r.win('one', { path: '/learn/web/box-model/1', W: 1240, state: { lessons: L } }); Object.assign(S.wins.one, await one.evaluate(() => { const b = document.querySelector('figure.fig.pic svg').getBoundingClientRect(), f = document.querySelector('figure.fig.pic').getBoundingClientRect(); return { s: 1600 / (f.width - 8), cx: f.x + f.width / 2, cy: b.y + b.height / 2 }; }));
    const code = '.card {\n  background-color: #fffaf3;\n  box-sizing: border-box;\n  width: 280px;\n  border: 2px solid #e0c9a8;\n  margin-bottom: 24px;\n\n}\n.tag {\n  padding: 8px 16px;\n  background-color: #ffe9a8;\n}\nbody {\n  font-family: system-ui, sans-serif;\n  line-height: 1.5;\n  color: #3b2a1c;\n}\n';
    const site = await r.win('w', { path: '/learn/web/box-model/6', W: 1240, state: { lessons: L, code: { [`web/box-model#3web${process.env.STEP ?? 3}/style.css`]: code } } }, { o: 0 });
    const w = S.wins.w, ws = site.locator('.ws').first(); await site.locator('.cm-content').first().waitFor();
    /** Lets the page rebuild the preview, without filming the wait. */
    const built = async () => { await new Promise((q) => setTimeout(q, 700)); for (let i = 0; i < 30; i++) await p.clock.runFor(30); await new Promise((q) => setTimeout(q, 700)); await r.hidden(async () => true); };
    await built(); await built(); const v = await r.view(ws, { id: 'w', pad: 14, s: 1600 / 866 }); Object.assign(w, v, { cy: v.cy }); const box = await ws.evaluate((e) => { const b = e.getBoundingClientRect(); return [b.top, b.bottom]; }); w.cy = box[0] - 8 + 400 / w.s;
    await r.until(2.2); r.go(0.22, (k) => { w.o = soft(k); }); S.m = { x: 1500, y: 1180, k: 1, o: 1 }; const line = site.locator('.cm-line').nth(6); await r.to(() => r.spot('w', line, 0.14), 0.6); await r.click(); r.go(0.25, (k) => { S.m.o = 1 - k; }, 0.1);
    for (const [i, t] of ['  padding: 20px;', '  border-radius: 16px;', '  text-align: center;'].entries()) { if (i) await p.keyboard.press('Enter'); await r.type(i ? t.trim() : t, 34); await built(); r.note('pop', undefined, 0.3 + i * 0.2); await r.wait(0.16); }
    const go = site.getByRole('button', { name: 'Check it', exact: true }).first(); await r.until(5.5); const low = await site.locator('.checks').first().evaluate((e) => e.getBoundingClientRect().bottom); r.move(w, { cy: low + 14 - 400 / w.s }, 0.75); S.m.x = 1100; S.m.y = 1100; r.go(0.2, (k) => { S.m.o = k; }); await r.to(() => r.spot('w', go), 0.85); await r.wait(0.06); await r.click(); await r.hidden(async () => (await site.locator('.checks li.ok, .why.right').count()) > 0); r.note('chime'); await r.done();
  },
  /* The same lesson page, stepping through a program. */
  async run() {
    const r = await rig('03-run', 4, BLUE, '02-lesson'), { S } = r; await r.start();
    await r.words('a', 'Watch your code run, line by line.', { size: 88 }); r.say('a', 0.3); r.note('vo:c', 0.4);
    const site = await r.win('w', { path: '/learn/js/event-loop/2', W: 1360, state: { lessons: { 'js/event-loop': '2026-12-27' } } }), card = site.locator('main section:has(.withcode)').first(), next = site.getByRole('button', { name: 'Next step' }).first(); await card.evaluate((e) => { const b = e.getBoundingClientRect(); for (const x of document.querySelectorAll('main *')) { const q = x.getBoundingClientRect(); if (!e.contains(x) && !x.contains(e) && (q.top >= b.bottom || q.right <= b.left)) x.style.visibility = 'hidden'; } });
    Object.assign(S.wins.w, await card.evaluate((e) => { const b = e.getBoundingClientRect(), s = 1600 / (b.width + 74); return { s, cx: b.x + b.width / 2, cy: b.top - 18 + 400 / s }; })); S.m = { x: 1500, y: 1180, k: 1, o: 1 };
    await r.until(0.45); await r.to(() => r.spot('w', next), 0.6); await r.click(); r.note('tick', undefined, 5); await r.until(1.75); await r.click(); r.note('tick', undefined, 9);
    const ans = site.getByRole('button', { name: 'waiting under it' }); await r.until(2.3); await r.to(() => r.spot('w', ans), 0.55); await r.click(); r.note('chime'); await r.done();
  },
  /* One window, three languages. Each program really runs. */
  async code() {
    const r = await rig('04-code', 4, INK, '03-run'), { S } = r; await r.start();
    const RUN = [['py', 'Python.', 'def fib(n):\n    a, b = 0, 1\n    for _ in range(n):\n        a, b = b, a + b\n    return a\n\nprint("fib(90) is", fib(90))'], ['go', 'Go.', 'package main\n\nimport "fmt"\n\nfunc main() {\n\tch := make(chan string)\n\tgo func() { ch <- "a goroutine" }()\n\tfmt.Println("Hello from", <-ch)\n}'], ['cpp', 'C++.', '#include <iostream>\n#include <vector>\n\nint main() {\n  std::vector<int> v{3, 1, 4, 1, 5};\n  int sum = 0;\n  for (int x : v) sum += x;\n  std::cout << "Sum: " << sum << "\\n";\n}']];
    const a = await r.words('a', 'Right in your browser: real', { size: 88 }); r.say('a', 0.3); r.note('vo:d', 0.3); const at = [0, 1.55, 2.75, 9], sites = [];
    for (const [i, [lang, name, code]] of RUN.entries()) {
      await r.words(lang, name, { size: 88, color: '#fcc53f' }, { x: 160 + a.w + 26 }); r.say(lang, i ? at[i] : 0.5, i < 2 ? at[i + 1] - 0.16 : 1e6);
      const site = await r.win(lang, { path: '/labs/code', W: 810, state: { code: { [`play@${lang}`]: code }, settings: { lang, theme: 'dark' } } }, { o: i ? 0 : 1 }); sites.push(site); await site.getByRole('button', { name: 'Run', exact: true }).evaluate((e) => e.click()); await r.hidden(async () => (await site.locator('.stdout').count()) > 0);
      Object.assign(S.wins[lang], await site.evaluate(() => { const b = document.querySelector('main .editor').getBoundingClientRect(); const s = 1600 / (b.width + 32); return { cx: b.x + b.width / 2, cy: b.top - 28 + 400 / s, s }; })); await site.evaluate(() => document.querySelectorAll('.stdout').forEach((e) => { e.style.visibility = 'hidden'; }));
      r.go(0.02, () => { for (const [k] of RUN) S.wins[k].o = k === lang ? 1 : 0; }, at[i]); if (i) r.note('swish', at[i]); const show = at[i] + (i ? 0.42 : 0.85); r.go(0.02, () => { site.evaluate(() => document.querySelectorAll('.stdout').forEach((e) => { e.style.visibility = ''; e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); })); }, show); r.note('pop', show, 0.4 + i * 0.2);
    }
    await r.done();
  },
  /* The route, from the first stage to the last. */
  async path() {
    const r = await rig('05-path', 4, GREEN, '04-code'), { S } = r; await r.start();
    await r.words('a', 'One clear path, from first page to senior work.', { size: 74 }, { y: 88 }); r.say('a', 0.3); r.note('vo:e', 0.35);
    const site = await r.win('w', { path: '/route/fullstack', W: 1060, state: { settings: { route: 'fullstack' } }, prepare: async (s) => { await s.evaluate(() => document.querySelectorAll('main details[open]').forEach((d) => { d.open = false; })); } }), w = S.wins.w, rows = await site.evaluate(() => { const l = [...document.querySelectorAll('main details.stage')].map((e) => e.getBoundingClientRect()); return [l[0].top, l[10].top]; });
    const half = 400 / w.s; w.cy = rows[0] - 12 + half; r.note('swell', 0.9); r.move(w, { cy: rows[1] - 12 + half }, 2.3, soft, 0.85); await r.done();
  },
  /* Finished projects, straight on. */
  async work() {
    const r = await rig('06-work', 3, INK, '05-path'), { S, p } = r; await r.start();
    await r.words('a', 'Finish with projects you can show.', { size: 88 }); r.say('a', 0.3); r.note('vo:f', 0.35);
    const names = ['museum-site', 'recipe-box', 'help-desk'], at = [0, 1.15, 2.0];
    await r.plain('wall', names.map((n, i) => `<img id="p${i}" src="/last/shot-${n}.webp" style="position:absolute;inset:0;width:1600px;height:800px">`).join(''), 'left:160px;top:208px;width:1600px;height:800px;border-radius:22px;overflow:hidden;box-shadow:0 0 0 1px #ffffff2e');
    await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode()))); names.forEach((_, i) => { S.plain[`p${i}`] = { x: 0, y: i ? 800 : 0, s: 1, o: 1 }; if (i) { r.note('swish', at[i]); r.move(S.plain[`p${i}`], { y: 0 }, 0.45, io, at[i]); r.move(S.plain[`p${i - 1}`], { y: -180 }, 0.45, io, at[i]); } });
    await r.done();
  },
  /* What there is to build, in numbers that the site's own index gives. */
  async kinds() {
    const r = await rig('07-kinds', 5, INK, '06-work'), { S } = r, P = JSON.parse(readFileSync(join(DIST, 'content/index.json'), 'utf8')).projects, n = (k) => P.filter((p) => p.kind === k).length; await r.start();
    await r.words('a', `${P.length} projects, three kinds.`, { size: 88 }); r.say('a', 0.3);
    const K = [
      ['capstone', 'Capstones', 'Whole products, for your resume and your GitHub', ['Help desk with a server', 'Room booking in Next.js', 'Document answers with AI', 'Search engine in C++', 'Job queue in Go'], '#fcc53f', DARK],
      ['challenge', 'Interview screens', 'The kind front-end interviews ask you to build', ['Autocomplete', 'Tic-tac-toe with history', 'File tree', 'Comment threads', 'Star rating'], 'rgb(37 89 191)', '#fff'],
      ['portfolio', 'Portfolio pieces', 'Design case studies, from first talk to tested design', ['Landing page', 'App, tap by tap', 'Dashboard, design system', 'Live site, made with AI', 'Your own portfolio'], 'rgb(10 105 60)', '#fff'],
    ];
    for (const [i, [k, name, what, list, bg, ink]] of K.entries()) {
      const at = [0.3, 1.68, 3.46][i]; r.note(`vo:k${i + 1}`, at);
      await r.plain(k, `<b style="display:block;font:780 210px/.86 ZD;letter-spacing:-.05em;margin-left:-6px">${n(k)}</b><b style="display:block;font:700 50px/1.1 ZD;letter-spacing:-.04em;margin-top:26px;white-space:nowrap">${name}</b><span style="display:block;font:480 32px/1.32 Onest,ZD;margin-top:14px;min-height:85px">${what}</span><i style="display:block;height:2px;background:currentColor;opacity:.28;margin:30px 0 24px"></i>${list.map((x) => `<span style="display:block;font:560 33px/1.56 Onest,ZD;white-space:nowrap">${x}</span>`).join('')}`, `box-sizing:border-box;width:512px;height:800px;padding:46px 40px;border-radius:22px;background:${bg};color:${ink}`, { x: 160 + i * 544, y: 268, o: 0 });
      r.go(0.5, (q) => { S.plain[k].y = 208 + 60 * (1 - out(q)); S.plain[k].o = soft(q * 1.8); }, at - 0.08); r.note('pop', at - 0.04, 0.3 + i * 0.2);
    }
    await r.done();
  },
  async end() {
    const r = await rig('08-end', 4, AMBER, '07-kinds'), { S } = r; await r.start();
    const nm = await r.words('n', 'Platform Zero', { size: 168, weight: 760, color: DARK }), W = 184 + 44 + nm.w, x = (1920 - W) / 2; Object.assign(S.words.n, { x: x + 228, y: 330 }); r.say('n', 0.4); r.note('vo:g1', 0.45); r.note('vo:g2', 1.75); r.note('boom', 0.45);
    await r.plain('zero', '<div style="width:184px;height:184px;border-radius:50px;background:#1d1503;color:#fcc955;display:grid;place-items:center;font:800 130px/1 ZD;letter-spacing:-.04em;padding-bottom:5px">0</div>', 'transform-origin:92px 92px', { x, y: 330, s: 0.7, o: 0 }); r.go(0.55, (k) => { S.plain.zero.o = Math.min(1, k * 2.5); S.plain.zero.s = 0.7 + 0.3 * out(k); }, 0.3);
    const f = await r.words('f', 'Free. Open source. No account.', { size: 66, weight: 600, color: DARK }); Object.assign(S.words.f, { x: (1920 - f.w) / 2, y: 578 }); r.say('f', 1.7);
    await r.plain('go', '<div style="background:#1d1503;color:#ffe7b0;font:620 46px/1 ZD;letter-spacing:-.02em;padding:34px 54px 38px;border-radius:30px;white-space:nowrap">mehulkumars.github.io/platform-zero</div>', '', { o: 0, x: 0, y: 740 }); const gw = await r.p.evaluate(() => document.querySelector('#go').offsetWidth); S.plain.go.x = (1920 - gw) / 2; r.go(0.45, (k) => { S.plain.go.o = soft(k); S.plain.go.y = 740 + 22 * (1 - out(k)); }, 2.4); r.note('pop', 2.45, 0.8); await r.done();
  },
};
await scenes[process.argv[2]]();
