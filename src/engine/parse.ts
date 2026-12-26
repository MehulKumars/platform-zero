import type { Files, Kit } from '../web/types.ts';
import { testNames } from '../web/names.ts';
import { anatomy, flow, nest, pic, see } from './figures.ts';
import { parseWalk } from './walk.ts';
import type { PieceField, Project, Milestone, Card, ChatNode, Cmp, Lang, Lesson, Problem, ShowStep, Sig, SigType, Step } from './types.ts';

export type Md = (src: string) => string;
const LANGS = new Set(['py', 'js', 'ts', 'sql', 'go', 'cpp']);

export class ContentError extends Error {}
const fail = (file: string, line: number, msg: string): never => { throw new ContentError(`${file}:${line}: ${msg}`); };

/** Courses about a language: their pictures show code in it. */
const P_LANG = new Set(['js', 'ts', 'sql', 'go', 'cpp']);
export function frontMatter(src: string, file: string): { meta: Record<string, string>; body: string; offset: number } {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(src);
  if (!m) return fail(file, 1, 'missing front matter');
  const meta: Record<string, string> = {};
  for (const l of m[1].split('\n')) {
    const i = l.indexOf(':');
    if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^"(.*)"$/, '$1');
  }
  return { meta, body: src.slice(m[0].length), offset: m[0].split('\n').length - 1 };
}

const strip = (s: string) => s.replace(/^\n+/, '').replace(/\s+$/, '');

/** Splits "text == name text == name text" blocks. Repeated names collect into arrays. */
export function sections(body: string): { head: string; get: (n: string) => string; all: (n: string) => string[]; names: string[] } {
  const parts: [string, string[]][] = [['', []]];
  for (const line of body.split('\n')) {
    const m = /^== ([a-z0-9]+)\s*$/.exec(line);
    if (m) parts.push([m[1], []]); else parts[parts.length - 1][1].push(line);
  }
  const all = (n: string) => parts.filter((p) => p[0] === n).map((p) => strip(p[1].join('\n')));
  return { head: strip(parts[0][1].join('\n')), get: (n) => all(n)[0] ?? '', all, names: parts.map((p) => p[0]) };
}

const KITS = new Set(['html', 'react', 'vue', 'svelte', 'angular', 'next', 'api', 'fullstack']);
/** Reads "== file path", "== solve path", "== wrong path | note", "== lock path" and the plain sections of a workspace. */
export function workspace(body: string, file: string, at: number) {
  const files: Files = {}, solution: Files = {}, wrong: { files: Files; note: string }[] = [], locked: string[] = [], plain: string[] = [], flags = new Set<string>(); let open = '', sink: string[] = plain; const done: [string[], (s: string) => void][] = [];
  body.split('\n').forEach((l, i) => {
    const m = /^== (file|solve|wrong|lock|also) (\S+)(?: \| (.*))?\s*$/.exec(l), flag = /^== (goal|url (\S+))\s*$/.exec(l); if (flag) { flags.add(flag[1]); sink = plain; return; } if (!m) { if (/^== /.test(l)) sink = plain; sink.push(l); return; }
    const [, kind, path, note] = m; sink = []; const put = (o: Files) => done.push([sink, (s) => { o[path] = s; }]);
    if (kind === 'file') { open ||= path; put(files); } else if (kind === 'lock') { locked.push(path); put(files); } else if (kind === 'solve') put(solution); else if (kind === 'wrong') { const w = { files: {} as Files, note: note ?? '' }; wrong.push(w); put(w.files); if (!note) fail(file, at + i, '"== wrong path" needs " | what the learner misunderstood"'); } else { if (!wrong.length) fail(file, at + i, '"== also" must follow "== wrong"'); put(wrong[wrong.length - 1].files); }
  });
  for (const [b, f] of done) f(b.join('\n').replace(/^\n+/, '').replace(/\s+$/, '') + '\n');
  return { files, solution, wrong, locked, open, goal: flags.has('goal'), url: [...flags].find((f) => f.startsWith('url '))?.slice(4), s: sections(plain.join('\n')) };
}

function options(src: string, md: Md) {
  const out: { html: string; ok: boolean; why: string }[] = [];
  for (const l of src.split('\n')) {
    const m = /^([+-]) (.*?)(?: \| (.*))?$/.exec(l);
    if (m) out.push({ html: inline(md(m[2])), ok: m[1] === '+', why: m[3] ? inline(md(m[3])) : '' });
  }
  return out;
}
const inline = (h: string) => h.trim().replace(/^<p>([\s\S]*)<\/p>$/, (all, x: string) => (x.includes('<p>') ? all : x));

export function parseBlanks(code: string): string[][] {
  return [...code.matchAll(/\[\[(.+?)\]\]/g)].map((m) => (m[1] === '||' ? ['||'] : m[1].split('||')));
}
export const fillBlanks = (code: string, values: string[]) => { let i = 0; return code.replace(/\[\[(.+?)\]\]/g, () => values[i++] ?? ''); };

function parseChat(src: string, file: string, at: number): { start: string; nodes: Record<string, ChatNode> } {
  const nodes: Record<string, ChatNode> = {};
  let cur: ChatNode | null = null, start = '';
  for (const raw of src.split('\n')) {
    const l = raw.trimEnd();
    if (!l) continue;
    let m: RegExpExecArray | null;
    if ((m = /^\[([\w-]+)\](?: (\w[\w .]*):)? ?(.*)$/.exec(l))) { cur = { who: m[2], say: m[3] }; nodes[m[1]] = cur; start ||= m[1]; }
    else if (!cur) fail(file, at, `chat line before first node: ${l}`);
    else if ((m = /^> (.*?) -> ([\w-]+) \(([+-]?\d+)\) (.*)$/.exec(l))) (cur!.picks ??= []).push({ text: m[1], to: m[2], pts: +m[3], note: m[4] });
    else if (l.startsWith('END ')) cur!.end = l.slice(4);
    else cur!.say += (cur!.say ? ' ' : '') + l;
  }
  return { start, nodes };
}

export function parseLesson(src: string, file: string, id: string, line: string, n: number, md: Md, hl?: (code: string, lang: string) => string): Lesson {
  const { meta, body, offset } = frontMatter(src, file);
  for (const k of ['title', 'goal', 'min']) if (!meta[k]) fail(file, 1, `front matter needs "${k}"`);
  const steps: Step[] = [];
  const cards: Card[] = [];
  const lines = body.split('\n');
  let buf: string[] = [];
  /* Every "## heading" starts a new part of the lesson, so it also starts a new piece of text. */
  const flush = () => { const out: string[][] = [[]]; let fence = false; for (const l of buf) { if (/^```/.test(l)) fence = !fence; if (!fence && /^## /.test(l)) out.push([]); out[out.length - 1].push(l); } buf = []; for (const x of out) { const s = strip(x.join('\n')); if (s) steps.push({ t: 'text', html: md(s), id: '' }); } };
  const show = (raw: string, from: 'walk', lang: string, title: string, at: number, code0 = ''): ShowStep => { const why = sections(raw).get('why'), w = parseWalk(code0 ? `== code\n${code0}\n${raw}` : raw, md, (c) => hl?.(c, lang) ?? c, (m) => fail(file, at, m)); if (!code0 && w.frames.length < 2) fail(file, at, 'a walkthrough needs at least two steps'); return { id: '', t: 'show', from, lang, title, prompt: md(w.head), code: w.code, html: w.code ? (hl?.(w.code, lang) ?? w.code).split('\n') : [], frames: w.frames, why: md(why), ...(w.exprs.length ? { exprs: w.exprs } : {}), ...(w.given ? { given: w.given } : {}), ...(w.out !== undefined ? { out: w.out } : {}) }; };
  let fence = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^```/.test(lines[i])) fence = !fence;
    const m = fence ? null : /^@(\w+)(?: (.*))?$/.exec(lines[i]);
    if (!m) { buf.push(lines[i]); continue; }
    const kind = m[1], arg = (m[2] ?? '').trim(), at = i + 1 + offset;
    if (kind === 'card') {
      const [front, back] = arg.split(' :: ');
      if (!back) fail(file, at, 'card needs "front :: back"');
      cards.push({ id: `${id}#c${cards.length}`, front: inline(md(front)), back: inline(md(back)) });
      continue;
    }
    if (kind === 'word') {
      const m2 = /^(~?)(.+?) :: (.+)$/.exec(arg); if (!m2) fail(file, at, '@word needs "word, other forms :: what it means"'); const forms = m2![2].split(',').map((x) => x.trim()); flush();
      const item = { word: forms[0], forms, ...(m2![1] ? { common: true } : {}), html: inline(md(m2![3])) }, last = steps[steps.length - 1]; if (last?.t === 'words') last.items.push(item); else steps.push({ t: 'words', items: [item], id: '' }); continue;
    }
    if (kind === 'break') { flush(); continue; }
    flush();
    const inner: string[] = [];
    while (++i < lines.length && lines[i] !== '@end') inner.push(lines[i]);
    if (i >= lines.length) fail(file, at, `@${kind} has no @end`);
    const raw = inner.join('\n');
    const s = sections(raw);
    const [w0, ...rest] = arg.split(' ');
    const lang = w0 as Lang, title = rest.join(' ');
    const needLang = () => { if (!LANGS.has(w0)) fail(file, at, `unknown language "${w0}"`); };
    const push = (st: Record<string, unknown>) => steps.push({ ...st, id: '' } as unknown as Step);
    switch (kind) {
      case 'predict': {
        needLang();
        const opts = s.get('options');
        const steps0 = raw.search(/^== step\b/m), w = steps0 >= 0 ? show(raw.slice(steps0).replace(/^== (?!step\b|given\b)[a-z0-9]+[\s\S]*?(?=^== (?:step|given)\b|$(?![\s\S]))/gm, ''), 'walk', lang, 'How it works that out', at, s.head) : undefined;
        push({ t: 'predict', lang, ...(w ? { walk: w } : {}), ask: title || 'What does this print?', code: s.head, html: md('```' + lang + '\n' + s.head + '\n```'), output: s.get('output'), options: opts ? opts.split('\n').map((o) => o.replaceAll('\\n', '\n')) : undefined, why: md(s.get('why')) });
        break;
      }
      case 'walk': if (!arg) fail(file, at, '@walk needs a language and a title'); push(show(raw, 'walk', w0, title, at) as unknown as Record<string, unknown>); break;
      case 'viz': { const shown = s.get('code'), lang = /^\s*(def |import |from |print\()|:\s*$/m.test(shown) ? 'py' : P_LANG.has(line) ? line : /[;{}]\s*$/m.test(shown) ? 'js' : 'py'; push({ t: 'show', from: 'viz', lang, title: arg, prompt: md(s.head), code: s.get('code'), html: s.get('code') ? (hl?.(s.get('code'), lang) ?? s.get('code')).split('\n') : [], frames: [], draw: s.get('draw'), why: md(s.get('why')) }); if (!s.get('draw')) fail(file, at, '@viz needs "== draw"'); break; }
      case 'see': push(see(raw, w0, title, s, md, hl ?? ((c) => c), (m) => fail(file, at, m)) as unknown as Record<string, unknown>); break;
      case 'anatomy': push(anatomy(raw, w0, title, md, hl ?? ((c) => c), (m) => fail(file, at, m)) as unknown as Record<string, unknown>); break;
      case 'flow': { const b = /^== between (.+)$/m.exec(raw); push(flow(arg, sections(raw.replace(/^== between .+$/m, '')), b ? b[1].split('|').map((x) => x.trim()) : [], md, (m) => fail(file, at, m)) as unknown as Record<string, unknown>); break; }
      case 'pic': push(pic(arg, s, md, (m) => fail(file, at, m)) as unknown as Record<string, unknown>); break;
      case 'nest': push(nest(arg, s.head, s.get('note'), md, hl ?? ((c) => c), (m) => fail(file, at, m)) as unknown as Record<string, unknown>); break;
      case 'rule': case 'why': case 'deep': push({ t: 'note', kind, title: arg, html: md(raw) }); break;
      case 'quiz': {
        const qLines: string[] = [];
        for (const l of inner) { if (/^[+-] /.test(l)) break; qLines.push(l); }
        const opts = options(raw, md);
        if (!opts.some((o) => o.ok)) fail(file, at, 'quiz has no right answer');
        push({ t: 'quiz', q: md([arg, ...qLines].join('\n')), options: opts, multi: opts.filter((o) => o.ok).length > 1 });
        break;
      }
      case 'fill': needLang(); push({ t: 'fill', lang, prompt: md(s.head || title), code: s.get('code'), blanks: parseBlanks(s.get('code')), output: s.get('output'), why: md(s.get('why')) }); break;
      case 'order': if (w0 !== 'text') needLang(); push({ t: 'order', lang, prompt: md(s.head || title), lines: s.get('lines').split('\n'), extra: s.get('extra') ? s.get('extra').split('\n') : [], output: s.get('output'), why: md(s.get('why')) }); break;
      case 'code':
        needLang();
        push({ t: 'code', lang, title, prompt: md(s.head), starter: s.get('starter'), solution: s.get('solution'), tests: s.get('tests'), hints: s.all('hint').map(md), wrong: s.all('wrong'), seed: s.get('seed') || undefined, seed2: s.get('seed2') || undefined, ordered: s.names.includes('ordered'), why: md(s.get('why')) });
        break;
      case 'web': case 'demo': {
        if (!KITS.has(w0)) fail(file, at, `unknown kit "${w0}"`); const w = workspace(raw, file, at); if (!w.open) fail(file, at, `@${kind} has no "== file"`); const base = { kit: w0 as Kit, title, prompt: md(w.s.head), files: w.files, tests: w.s.get('tests'), open: w.s.get('open') || Object.keys(w.solution)[0] || w.open, url: w.url, why: md(w.s.get('why')) };
        push(kind === 'demo' ? { t: 'demo', ...base } : { t: 'web', ...base, solution: w.solution, names: testNames(base.tests), hints: w.s.all('hint').map(md), wrong: w.wrong, locked: w.locked, goal: w.goal }); break;
      }
      case 'spot': {
        const code: string[] = [], answers: number[] = [], near: Record<number, string> = {}; s.get('code').split('\n').forEach((l) => { const hit = / ?(?:\/\/|#|--|<!--|\/\*)!!(?: ?--> ?| ?\*\/)?\s*$/.exec(l), no = /  ~~ (.*)$/.exec(l); code.push(hit ? l.slice(0, hit.index) : no ? l.slice(0, no.index) : l); if (hit) answers.push(code.length); if (no) near[code.length] = no[1]; });
        if (!answers.length) fail(file, at, '@spot needs one line ending in a "!!" comment'); push({ t: 'spot', lang: w0, prompt: md(s.head || title), code: code.join('\n'), html: (hl?.(code.join('\n'), w0) ?? code.join('\n')).split('\n'), answers, near, why: md(s.get('why')) }); break;
      }
      case 'sort': {
        const buckets = s.get('buckets').split('\n').filter(Boolean); push({ t: 'sort', prompt: md(s.head || arg), buckets, items: s.get('items').split('\n').filter(Boolean).map((l) => { const m = /^(\d+) (.*?) \| (.*)$/.exec(l); if (!m || !buckets[+m[1] - 1]) fail(file, at, `sort item needs "bucket-number text | why": ${l}`); return { html: inline(md(m![2])), bucket: +m![1] - 1, why: inline(md(m![3])) }; }), why: md(s.get('why')) }); break;
      }
      case 'inspect': push({ t: 'inspect', title: arg, prompt: md(s.head), html: s.get('html'), css: s.get('css'), issues: s.get('issues').split('\n').filter(Boolean).map((l) => { const m = /^(.+?) :: (.+?) \| (.+)$/.exec(l); if (!m) fail(file, at, `issue needs "selector :: label | why": ${l}`); return { sel: m![1], label: inline(md(m![2])), why: inline(md(m![3])) }; }), why: md(s.get('why')) }); break;
      case 'studio': push({ t: 'studio', title: arg, prompt: md(s.head), start: s.get('start'), solution: s.get('solution'), tests: s.get('tests'), names: testNames(s.get('tests')), hints: s.all('hint').map(md), palette: s.get('palette') ? s.get('palette').split(/[\s,]+/) : undefined, why: md(s.get('why')) }); break;
      case 'sim': push({ t: 'sim', name: w0, props: title ? JSON.parse(title) : {}, prompt: md(s.head), why: md(s.get('why')) }); break;
      case 'open': push({ t: 'open', prompt: md(s.head || arg), model: md(s.get('model')), rubric: s.get('rubric').split('\n').map((r) => inline(md(r.replace(/^- /, '')))) }); break;
      case 'ask': {
        const items: { q: string; a: string }[] = [];
        for (const l of inner) { if (l.startsWith('? ')) items.push({ q: inline(md(l.slice(2))), a: '' }); else if (items.length) items[items.length - 1].a += l + '\n'; }
        push({ t: 'ask', items: items.map((x) => ({ q: x.q, a: md(x.a) })) });
        break;
      }
      case 'term': push({
        t: 'term', title: arg, prompt: md(s.head), setup: s.get('setup'), solution: s.get('solution'), hints: s.all('hint').map(md), why: md(s.get('why')),
        goals: s.get('goals').split('\n').filter(Boolean).map((g) => { const [label, expr] = g.split(' :: '); if (!expr) fail(file, at, `goal needs "label :: check": ${g}`); return { label, expr }; }),
      }); break;
      case 'chat': push({ t: 'chat', title: arg, prompt: md(s.head), ...parseChat(s.get('script'), file, at), goal: +s.get('goal'), debrief: md(s.get('debrief')) }); break;
      case 'design': push({ t: 'design', title, mission: w0, prompt: md(s.head), why: md(s.get('why')) }); break;
      default: fail(file, at, `unknown block @${kind}`);
    }
  }
  flush();
  const seen: Record<string, number> = {};
  steps.forEach((st) => { seen[st.t] = (seen[st.t] ?? 0) + 1; st.id = `${id}#${st.t}${seen[st.t]}`; if (st.t === 'predict' && st.walk) st.walk.id = `${st.id}w`; });
  return { id, line, n, title: meta.title, goal: meta.goal, min: +meta.min, needs: meta.needs ? meta.needs.split(/,\s*/) : [], capstone: meta.capstone === 'yes', ...(meta.checkpoint === 'yes' ? { checkpoint: true } : {}), ...(meta.v ? { v: +meta.v } : {}), steps, cards };
}

/** A portfolio piece: the brief, "@subjects" to choose from, then "@milestone" blocks with questions, a bar to meet, tips and a reason. */
function parsePiece(meta: Record<string, string>, body: string, file: string, id: string, offset: number, md: Md): Project {
  const intro: string[] = [], milestones: Milestone[] = [], subjects: { title: string; text: string }[] = [], keys = new Set(['name']), lines = body.split('\n');
  const plain = (s: string) => md(s).replace(/^<p>|<\/p>\s*$/g, '');
  for (let i = 0; i < lines.length; i++) {
    const m = /^@(subjects|milestone)(?: (.*))?$/.exec(lines[i]); if (!m) { intro.push(lines[i]); continue; }
    const at = i + 1 + offset, head: string[] = [], fields: PieceField[] = [], checks: { text: string; why: string }[] = [], hints: string[][] = [], why: string[] = [], help = new Map<PieceField, string[]>(); let sink = head, list = m[1] === 'subjects';
    while (++i < lines.length && lines[i] !== '@end') {
      const l = lines[i], s = /^== (write|link|picture|check|hint|why)(?: (.*))?$/.exec(l);
      if (s) {
        list = s[1] === 'check'; if (s[1] === 'hint') hints.push((sink = [])); if (s[1] === 'why') sink = why;
        if (s[1] === 'picture') { const [label, h] = (s[2] ?? '').split('|').map((x) => x.trim()); fields.push({ kind: 'picture', key: '', label, head: h, help: '' }); sink = []; }
        if (s[1] === 'write' || s[1] === 'link') { const [k, label, h] = (s[2] ?? '').split('|').map((x) => x.trim()), [key, min] = k.split(':'); if (!key || !label || keys.has(key)) fail(file, i + 1 + offset, `"== ${s[1]}" needs a new key and a label`); keys.add(key); const f: PieceField = { kind: s[1] === 'link' ? 'link' : 'text', key, label, ...(h ? { head: h } : {}), help: '', ...(min ? { min: +min } : {}) }; fields.push(f); help.set(f, (sink = [])); }
        continue;
      }
      if (list) { const x = /^- (.+)$/.exec(l); if (!x) { if (l.trim()) fail(file, i + 1 + offset, 'expected a line starting with "- "'); continue; } const [a, b = ''] = x[1].split(' | '); if (m[1] === 'subjects') subjects.push({ title: a, text: b }); else checks.push({ text: plain(a), why: b ? plain(b) : '' }); } else sink.push(l);
    }
    if (i >= lines.length) fail(file, at, `@${m[1]} has no @end`); if (m[1] === 'subjects') continue;
    for (const [f, x] of help) f.help = x.join('\n').trim() ? plain(x.join('\n').trim()) : '';
    milestones.push({ title: m[2] ?? '', brief: md(head.join('\n')), tests: '', names: [], hints: hints.map((x) => md(x.join('\n'))), solution: {}, wrong: [], why: md(why.join('\n')), fields, checks });
  }
  return { id, kind: 'portfolio', subjects, title: meta.title, pitch: meta.pitch, line: meta.line, kit: 'design', level: +meta.level as 1 | 2 | 3, hours: +meta.hours, skills: meta.skills.split(/,\s*/), needs: meta.needs ? meta.needs.split(/,\s*/) : [], intro: md(intro.join('\n')), files: {}, open: '', locked: [], goal: false, milestones, stretch: meta.stretch ? md(meta.stretch.split(/;\s*/).map((x) => `- ${x}`).join('\n')) : '' };
}

/** A project: front matter, the brief, "@start" with the first files, then "@milestone Title" blocks. */
export function parseProject(src: string, file: string, id: string, md: Md): Project {
  const { meta, body, offset } = frontMatter(src, file); for (const k of ['title', 'pitch', 'line', 'kit', 'level', 'hours', 'skills']) if (!meta[k] && !(k === 'kit' && meta.kind === 'portfolio')) fail(file, 1, `front matter needs "${k}"`);
  if (meta.kind === 'portfolio') return parsePiece(meta, body, file, id, offset, md);
  const intro: string[] = [], milestones: Milestone[] = []; let base: ReturnType<typeof workspace> | undefined; const lines = body.split('\n');
  for (let i = 0; i < lines.length; i++) { const m = /^@(start|milestone)(?: (.*))?$/.exec(lines[i]); if (!m) { intro.push(lines[i]); continue; } const at = i + 1 + offset, inner: string[] = []; while (++i < lines.length && lines[i] !== '@end') inner.push(lines[i]); if (i >= lines.length) fail(file, at, `@${m[1]} has no @end`);
    const w = workspace(inner.join('\n'), file, at); if (m[1] === 'start') { base = w; continue; } const tests = w.s.get('tests'), sol = Object.keys(w.solution).length ? w.solution : w.s.get('solution') ? { main: `${w.s.get('solution')}\n` } : {}; milestones.push({ title: m[2] ?? '', brief: md(w.s.head), tests, names: testNames(tests), hints: w.s.all('hint').map(md), solution: sol as Files, wrong: w.wrong, why: md(w.s.get('why')) }); }
  if (!base) return fail(file, 1, 'a project needs @start'); if (!milestones.length) fail(file, 1, 'a project needs at least one @milestone');
  return { id, kind: meta.kind === 'challenge' ? 'challenge' : 'capstone', title: meta.title, pitch: meta.pitch, line: meta.line, kit: meta.kit as Project['kit'], level: +meta.level as 1 | 2 | 3, hours: +meta.hours, skills: meta.skills.split(/,\s*/), needs: meta.needs ? meta.needs.split(/,\s*/) : [], intro: md(intro.join('\n')), files: Object.keys(base.files).length ? base.files : { main: `${base.s.get('starter')}\n` }, open: base.open || 'main', locked: base.locked, goal: base.goal, url: base.url, milestones, stretch: meta.stretch ? md(meta.stretch.split(/;\s*/).map((x) => `- ${x}`).join('\n')) : '' };
}

/** "find(nums:int[], target:int)->int" or "class LRU(cap:int); get(k:int)->int; put(k:int, v:int)" */
export function parseSig(src: string): Sig {
  const args = (s: string) => (s.trim() ? s.split(',').map((a) => { const [name, type] = a.split(':').map((x) => x.trim()); return { name, type: type as SigType }; }) : []);
  if (src.startsWith('class ')) {
    const [head, ...ms] = src.slice(6).split(';').map((x) => x.trim());
    const h = /^(\w+)\((.*)\)$/.exec(head)!;
    return { kind: 'class', name: h[1], ctor: args(h[2]), methods: ms.filter(Boolean).map((m) => { const x = /^(\w+)\((.*?)\)(?:->(\S+))?$/.exec(m)!; return { name: x[1], args: args(x[2]), ret: (x[3] ?? 'void') as SigType }; }) };
  }
  const m = /^(\w+)\((.*?)\)->(\S+)$/.exec(src);
  if (!m) throw new ContentError(`bad signature: ${src}`);
  return { kind: 'fn', name: m[1], args: args(m[2]), ret: m[3] as SigType };
}

export interface ProblemSource { problem: Omit<Problem, 'cases'>; given: { in: unknown[]; out?: unknown }[]; brute: string; gen: string; big: string; wrong: string[]; also: Partial<Record<Lang, string>> }

export function parseProblem(src: string, file: string, id: string, md: Md, hl?: (code: string, lang: string) => string): ProblemSource {
  const { meta, body } = frontMatter(src, file);
  for (const k of ['title', 'pattern', 'level', 'sig', 'time', 'space']) if (!meta[k]) fail(file, 1, `front matter needs "${k}"`);
  const s = sections(body);
  const given = s.get('cases').split('\n').filter(Boolean).map((l) => {
    const [a, b] = l.split(' => ');
    return { in: JSON.parse(`[${a}]`) as unknown[], out: b === undefined ? undefined : JSON.parse(b) as unknown };
  });
  const notes = s.get('notes').split('\n').filter(Boolean);
  const time = meta.time;
  const timeOptions = [...new Set([time, ...(meta.decoys ?? 'O(n), O(n log n), O(n²)').split(', ')])].slice(0, 4);
  const also: Partial<Record<Lang, string>> = {};
  for (const l of ['js', 'ts', 'go', 'cpp'] as Lang[]) if (s.get(l)) also[l] = s.get(l);
  return {
    problem: {
      id, title: meta.title, pattern: meta.pattern, level: +meta.level as 1 | 2 | 3, core: meta.core === 'yes', lesson: meta.lesson, sig: parseSig(meta.sig), cmp: (meta.cmp ?? 'exact') as Cmp,
      statement: md(s.head), examples: given.slice(0, Math.min(3, given.length)).map((g, i) => ({ in: g.in, out: g.out, note: notes[i] })), limits: (meta.limits ?? '').split(/;\s*/).filter(Boolean),
      hints: s.all('hint').map(md), approach: md(s.get('approach')), time, space: meta.space, timeOptions, solution: s.get('solution'), pitfalls: md(s.get('pitfalls')),
      ...(s.get('draw') ? { show: { id: `p/${id}#show`, t: 'show', from: 'viz', lang: 'py', title: 'Watch it work', prompt: '', code: s.get('solution'), html: (hl?.(s.get('solution'), 'py') ?? s.get('solution')).split('\n'), frames: [], draw: s.get('draw'), why: '' } as ShowStep } : {}),
      followups: s.all('follow').map((f) => { const [q, ...a] = f.split('\n'); return { q, a: md(a.join('\n')) }; }),
    },
    given, brute: s.get('brute'), gen: s.get('gen'), big: s.get('big'), wrong: s.all('wrong'), also,
  };
}
