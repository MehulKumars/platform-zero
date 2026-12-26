/** Pictures for the explaining parts of a lesson, written as a few lines of text: code beside its result, code with labelled
 *  pieces, who asks whom, and boxes inside boxes. All of it is worked out while the site is built. */
import type { AnatomyStep, FlowStep, NestStep, PicStep, SeeStep } from './types.ts';

type Md = (s: string) => string;
type Hl = (code: string, lang: string) => string;
type Fail = (m: string) => never;
export interface Parts { head: string; get: (n: string) => string; all: (n: string) => string[] }
const line = (md: Md, s: string) => md(s).trim().replace(/^<p>([\s\S]*)<\/p>$/, (all, x: string) => (x.includes('<p>') ? all : x));
const NAMES: Record<string, string> = { html: 'HTML', css: 'CSS', js: 'JavaScript', jsx: 'JSX', ts: 'TypeScript', tsx: 'TSX', py: 'Python', sql: 'SQL', sh: 'Terminal', http: 'HTTP', json: 'JSON', go: 'Go', cpp: 'C++', text: 'Text' };

/** Code and what comes out of it. HTML and CSS become a real page. For other languages "== output" says what's shown, and the checker runs it. */
export function see(raw: string, lang: string, title: string, s: Parts, md: Md, hl: Hl, fail: Fail): Omit<SeeStep, 'id'> {
  /* "== pic name.svg" gives the page a picture to show. */
  const files: Record<string, string> = {}, body = raw.replace(/^== pic (\S+)\n([\s\S]*?)(?=^== |$(?![\s\S]))/gm, (_, n: string, v: string) => { files[n] = v; return ''; });
  const code = (body.split(/^== /m)[0] ?? '').replace(/^\n+|\s+$/g, ''), css = s.get('css'), hidden = s.get('style'), other = s.get('html'), out = s.get('output');
  if (!code) fail('@see has no code');
  const pane = (l: string, c: string) => ({ name: NAMES[l] ?? l, lang: l, code: c, html: hl(c, l) }), page = lang === 'html' || lang === 'css';
  if (!page) return { t: 'see', lang, title, panes: [pane(lang, code)], output: out, note: md(s.get('note')) };
  const html = lang === 'css' ? other : code, look = lang === 'css' ? code : css; if (!html) fail('@see css needs "== html"');
  /* A picture that isn't there should look like that, without the page asking our site for it. */
  const pics = (y: string) => found(y).replace(/(<img\b[^>]*?\ssrc=")(?!data:|https?:)[^"]*"/gi, '$1data:image/svg+xml,"');
  const found = (x: string) => Object.entries(files).reduce((a, [n, v]) => a.replaceAll(n, `data:image/svg+xml;utf8,${encodeURIComponent(v.trim())}`), x), style = `<style>:root{color-scheme:light}${pics(hidden)}\n${pics(look)}</style>`;
  const doc = /<html\b/i.test(html) ? pics(html).replace(/<\/head>/i, () => `${style}</head>`) : `<!doctype html><html lang="en"><head><meta charset="utf-8">${style}</head><body>${pics(html)}</body></html>`;
  return { t: 'see', lang, title, panes: [...(lang === 'css' ? [pane('css', code)] : [pane('html', code), ...(css ? [pane('css', css)] : [])]), ...(lang === 'css' && !/^== quiet\b/m.test(raw) ? [pane('html', html)] : [])], doc, note: md(s.get('note')) };
}

/** One line of code (or a few) with brackets under its pieces. "== part TEXT :: name | explanation"; write "#2" after TEXT for the second place it appears. */
export function anatomy(raw: string, lang: string, title: string, md: Md, hl: Hl, fail: Fail): Omit<AnatomyStep, 'id'> {
  const code: string[] = [], parts: AnatomyStep['parts'] = [];
  const text: [string, string][] = [];
  for (const l of raw.split('\n')) { const m = /^== part (.+?) :: (.+?) \| (.+)$/.exec(l); if (m) text.push([m[1], `${m[2]} | ${m[3]}`]); else if (/^== /.test(l)) fail(`expected "== part TEXT :: name | explanation", got "${l}"`); else if (!text.length) code.push(l); }
  const lines = code.join('\n').replace(/^\n+|\s+$/g, '').split('\n');
  for (const [what, rest] of text) {
    const n = / #(\d)$/.exec(what), find = n ? what.slice(0, -3) : what; let left = n ? +n[1] : 1, at: [number, number] | undefined;
    for (let i = 0; i < lines.length && !at; i++) for (let k = lines[i].indexOf(find); k >= 0; k = lines[i].indexOf(find, k + 1)) if (!--left) { at = [i, k]; break; }
    if (!at) return fail(`"${find}" isn't in the code`); const [name, ...why] = rest.split(' | '); parts.push({ line: at[0], a: at[1], b: at[1] + find.length, row: 0, name, html: line(md, why.join(' | ')) });
  }
  if (parts.length < 2) fail('@anatomy needs at least two parts');
  /* Short pieces sit right under the code, and the ones around them a row lower. */
  const done: typeof parts = []; for (const p of [...parts].sort((x, y) => x.b - x.a - (y.b - y.a))) { while (done.some((q) => q.line === p.line && q.row === p.row && q.a < p.b && p.a < q.b)) p.row++; done.push(p); }
  return { t: 'anatomy', lang, title, lines: hl(lines.join('\n'), lang).split('\n'), wide: Math.max(...lines.map((l) => l.length)), parts };
}

/** Who talks to whom, from top to bottom. "== between A | B", then "== steps" with lines "1 > 2 text" or "1 . text". */
export function flow(title: string, s: Parts, between: string[], md: Md, fail: Fail): Omit<FlowStep, 'id'> {
  if (between.length < 2 || between.length > 4) fail('@flow needs two to four names after "== between"');
  const steps = s.get('steps').split('\n').filter(Boolean).map((l) => {
    const m = /^(\d) (?:> (\d)|\.) (.+)$/.exec(l); if (!m) return fail(`expected "1 > 2 text" or "1 . text", got "${l}"`);
    if ([m[1], m[2]].some((x) => x && (+x < 1 || +x > between.length))) fail(`there is no number ${m[2] ?? m[1]} in "${l}"`);
    /* Asking yourself is a note in your own column: an arrow would run off the side. */
    return { from: +m[1], to: m[2] && m[2] !== m[1] ? +m[2] : 0, html: line(md, m[3]) };
  });
  if (steps.length < 2) fail('@flow needs at least two steps'); return { t: 'flow', title, who: between.map((x) => line(md, x)), steps, note: md(s.get('note')) };
}

/** A drawing. The classes in it give the colours, so it fits light and dark: see docs/authoring.md. */
export function pic(title: string, s: Parts, md: Md, fail: Fail): Omit<PicStep, 'id'> {
  const svg = s.head.trim(), box = /viewBox="0 0 (\d+) (\d+)"/.exec(svg); if (!/^<svg[\s\S]*<\/svg>$/.test(svg) || !box) return fail('@pic needs one <svg viewBox="0 0 W H"> … </svg>');
  if (+box[1] > 480) fail(`the drawing is ${box[1]} wide. 480 at most, or its text is too small on a phone`); if (/\s(fill|stroke|style|font-size)="(?!none)/.test(svg)) fail('a drawing takes its colours and sizes from classes, not from fill, stroke, style or font-size');
  if (!s.get('alt')) fail('@pic needs "== alt" with what the drawing shows, for people who can\'t see it');
  return { t: 'pic', title, svg: svg.replace('<svg', '<svg aria-hidden="true" focusable="false"').replace(/\s?xmlns="[^"]+"/, ''), alt: s.get('alt').trim(), note: md(s.get('note')) };
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const esc = (s: string) => s.replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** HTML drawn as boxes inside boxes. */
export function nest(title: string, code: string, note: string, md: Md, hl: Hl, fail: Fail): Omit<NestStep, 'id'> {
  let out = '', depth = 0; const open: string[] = [];
  for (const m of code.matchAll(/<!--[\s\S]*?-->|<!doctype[^>]*>|<(\/?)([a-z][a-z0-9-]*)([^>]*)>|([^<]+)/gi)) {
    const [, end, tag, attrs, words] = m;
    if (words !== undefined) { const t = words.trim(); if (t) out += `<span class="nx">${esc(t)}</span>`; continue; }
    if (!tag) continue; const name = tag.toLowerCase();
    if (end) { if (open.pop() !== name) fail(`</${name}> closes the wrong element`); depth--; out += '</div>'; continue; }
    const label = `<b>${name}</b>${(attrs ?? '').trim() ? `<i>${esc((attrs ?? '').trim())}</i>` : ''}`; if (VOID.has(name)) { out += `<div class="nb nv"><span class="nt">${label}</span></div>`; continue; }
    open.push(name); depth++; out += `<div class="nb d${Math.min(4, depth)}"><span class="nt">${label}</span>`;
  }
  if (open.length) fail(`<${open.at(-1)}> is never closed`); return { t: 'nest', title, code: hl(code, 'html'), html: out, note: md(note) };
}
