/** Finds what a lesson uses before anyone has explained it: words, tags, CSS properties, pieces of JavaScript.
 *  node scripts/order.ts web js/loops     these lessons, knowing what comes before them in their course and what they say they need
 *  node scripts/order.ts route:fullstack  every rewritten lesson of a route, in the order of the route
 *  Something counts as explained when an earlier lesson, or this one, names it in the text: `<nav>`, `gap`, `.map()`, **server**, or an @word. */
import { pathToFileURL } from 'node:url';
import type { Lesson, LineDef, LinkDef, RouteDef, Step } from '../src/engine/types.ts';
import type { Files } from '../src/web/types.ts';
import { stops } from '../src/engine/progress.ts';
import { leans } from '../src/engine/route.ts';
import { loadContent } from './load-content.ts';

/** Words of the trade that a beginner has no reason to know. Words an earlier lesson teaches with @word are added to these. */
const TRADE =
  'regular expression|server|client|request|response|HTTP|HTTPS|protocol|URL|domain name|DNS|IP address|port|API|endpoint|JSON|database|query|function|variable|argument|parameter|array|string|boolean|loop|condition|expression|operator|method|attribute|element|tag|selector|declaration|DOM|event listener|callback|promise|asynchronous|module|package|dependency|library|framework|component|hook|compiler|runtime|deploy|repository|commit|branch|pull request|terminal|command line|shell|cache|cookie|session|token|hash|encryption|viewport|breakpoint|media query|flexbox|grid container|margin|padding|cascade|specificity|inheritance|rem|responsive|screen reader|landmark|semantic|CSS|JavaScript|Node\\.js|npm|TypeScript|React|SQL|schema|index|transaction|middleware|authentication|authorization|hydration|closure|scope|recursion|stack trace|iterator|generator|prototype|mutable|immutable|side effect|pure function|regression|CI|container|Docker|load balancer|latency|throughput|replica|shard|queue|idempotent|debounce|throttle|memoize|garbage collector|Big O';
const KEYWORDS = 'const|let|var|if|else|for|of|in|while|do|switch|case|break|continue|return|function|class|extends|super|this|new|async|await|try|catch|finally|throw|import|export|typeof|instanceof|delete|yield|static|get|set|null|undefined|true|false'.split('|');
const OPS = ['===', '!==', '==', '!=', '>=', '<=', '&&', '||', '??=', '??', '?.', '=>', '...', '**', '%', '+=', '-=', '++', '--', '!', '${'];
const text = (h: string) => h.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
/** Without the tags: with a space for sentences, and closed up for code, where every piece has its own colour. */
const strip = (h: string) => text(h.replace(/<[^>]+>/g, ' ')), tight = (h: string) => text(h.replace(/<[^>]+>/g, ''));
const bare = (js: string) => js.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ' ').replace(/`(?:\\.|[^`\\])*`/g, (m) => (m.includes('${') ? ` \${ ${[...m.matchAll(/\$\{([^}]*)\}/g)].map((x) => x[1]).join(' ; ')} ` : ' ')).replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, " '' ").replace(/\/(?![/*])(?:\\.|\[[^\]]*\]|[^/\\\n])+\/[gimsuy]*(?=[.,;)\s])/g, ' /re/ ');

function html(code: string, add: (k: string) => void) {
  for (const m of code.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<([a-z][\w-]*)((?:\s+[^<>]*?)?)\/?>/gi)) {
    add(`<${m[1].toLowerCase()}>`);
    for (const a of m[2].matchAll(/([a-z][\w:-]*)(?=\s*=|\s|$)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?/gi)) add(`${/^data-/.test(a[1]) ? 'data-*' : a[1].toLowerCase()}=`);
  }
  if (/<!doctype/i.test(code)) add('<!doctype>');
}
function css(code: string, add: (k: string) => void) {
  const c = code.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/url\([^)]*\)/g, 'url()');
  for (const m of c.matchAll(/(?<=[{;]\s*)([a-z-]+)\s*:(?=[^{}]*[;}])/g)) add(m[1].startsWith('--') ? 'var()' : `${m[1]}:`);
  for (const m of c.matchAll(/@([a-z-]+)/g)) add(`@${m[1]}`);
  for (const m of c.matchAll(/(?<![;{]\s*[a-z-]+\s*)(::?)((?!root|host)[a-z-]+)(?=[^;{}]*\{)/g)) add(`${m[1]}${m[2]}`);
  for (const m of c.matchAll(/(?<=:[^;{}]*?)(?<![\w-])([a-z-]+)\(/g)) add(`${m[1]}()`);
}
function js(code: string, add: (k: string) => void, own: Set<string>) {
  const c = bare(code);
  for (const m of c.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)(?![\w$])(?!\s*:(?!:))/g)) if (KEYWORDS.includes(m[1])) add(m[1]);
  let rest = c.replace(/<\/?[A-Za-z][^<>]*>/g, ' ');
  for (const o of OPS) if (rest.includes(o)) { if (o !== '!' || /!(?!=)/.test(rest)) add(o); rest = rest.split(o).join(' '); }
  if (/\?[^.?:]+:/.test(rest.replace(/\{[^{}]*\}/g, ' '))) add('? :');
  for (const m of c.matchAll(/\.([A-Za-z_$][\w$]*)\s*\(/g)) if (!own.has(m[1])) add(`.${m[1]}()`);
  for (const m of c.matchAll(/(?<![\w$.])([a-zA-Z_$][\w$]*)\s*\(/g)) if (!own.has(m[1]) && !KEYWORDS.includes(m[1])) add(`${m[1]}()`);
}
/** The names a lesson's own code makes, so they're not taken for something the language has. */
function names(files: string[]) {
  const own = new Set<string>();
  for (const f of files) for (const m of bare(f).matchAll(/(?:function\*?|class|const|let|var|async|get|set|static)\s+([A-Za-z_$][\w$]*)|([A-Za-z_$][\w$]*)\s*(?::|=)\s*(?:async\s*)?(?:function|\(|[\w$]+\s*=>)|(?:^|[{,\s])(?:async\s+)?([A-Za-z_$][\w$]*)\s*\([^()]*\)\s*\{|\(([^()]*)\)\s*=>|function\s*\w*\(([^()]*)\)|([{][^{}=]*[}])\s*=(?!=)|\[([^[\]=]*)\]\s*=(?!=)/gm)) for (const g of m.slice(1)) for (const x of (g ?? '').match(/[A-Za-z_$][\w$]*/g) ?? []) if (!KEYWORDS.includes(x)) own.add(x);
  return own;
}
const kind = (f: string) => /\.(html?|vue|svelte)$/.exec(f) ? 'html' : /\.css$/.test(f) ? 'css' : /\.(m?[jt]sx?)$/.test(f) ? 'js' : '';

/** Every piece of a language a lesson shows or asks for, and where. */
export function uses(l: Lesson) {
  const found = new Map<string, string>(), code: [string, string, string][] = [];
  const files = (id: string, f: Files, locked: string[] = []) => { for (const [n, c] of Object.entries(f) as [string, string][]) if (!locked.includes(n)) code.push([id, kind(n), c]); };
  const L = (x: string) => (['js', 'jsx', 'ts', 'tsx'].includes(x) ? 'js' : ['html', 'css'].includes(x) ? x : '');
  for (const s of l.steps) {
    if (s.t === 'web') { files(s.id, s.files, s.locked); files(s.id, s.solution, s.locked); } else if (s.t === 'demo') files(s.id, s.files);
    else if (s.t === 'see') for (const p of s.panes) code.push([s.id, L(p.lang), p.code]);
    else if (s.t === 'predict' || s.t === 'spot' || s.t === 'fill') code.push([s.id, L(s.lang), s.code]);
    else if (s.t === 'code') code.push([s.id, L(s.lang), `${s.starter}\n${s.solution}`]);
    else if (s.t === 'order') code.push([s.id, L(s.lang), s.lines.join('\n')]);
    else if (s.t === 'anatomy') code.push([s.id, L(s.lang), '']);
    else if (s.t === 'nest') code.push([s.id, 'html', tight(s.code)]);
  }
  const own = names(code.filter((x) => x[1] === 'js' || x[1] === 'html').map((x) => x[2]));
  for (const [id, k, c] of code) {
    const add = (x: string) => { if (!found.has(x)) found.set(x, id); };
    if (k === 'html') { html(c, add); for (const m of c.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) css(m[1], add); for (const m of c.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)) js(m[1], add, own); }
    if (k === 'css') css(c, add); if (k === 'js') js(c, add, own);
  }
  return found;
}
const prose = (s: Step): string => {
  switch (s.t) {
    case 'text': case 'note': return s.html; case 'ask': return s.items.map((x) => `${x.q} ${x.a}`).join(' '); case 'words': return s.items.map((x) => `<strong>${x.forms.join('</strong> <strong>')}</strong> ${x.html}`).join(' ');
    case 'see': case 'nest': case 'pic': return `${s.title} ${s.note}`; case 'anatomy': return `<code>${s.lines.join(' ')}</code> ${s.parts.map((p) => `<strong>${p.name}</strong> ${p.html}`).join(' ')}`; case 'flow': return `${s.steps.map((x) => x.html).join(' ')} ${s.note}`;
    case 'show': return s.frames.map((f) => f.note).join(' '); case 'quiz': return `${s.q} ${s.options.map((o) => `${o.html} ${o.why}`).join(' ')}`; case 'sort': return s.items.map((x) => x.why).join(' ');
    default: return ['prompt' in s ? s.prompt : '', 'why' in s ? s.why : ''].join(' ');
  }
};
/** What a lesson explains: everything it writes as code in its sentences, and every word in bold or taught with @word. */
export function explains(l: Lesson) {
  const text = l.steps.map(prose).join(' '), code = [...text.replace(/<pre[\s\S]*?<\/pre>/g, (m) => m).matchAll(/<code[^>]*>([\s\S]*?)<\/code>/g)].map((m) => tight(m[1])), out = new Set<string>(), add = (k: string) => out.add(k);
  for (const c of code) {
    for (const m of c.matchAll(/<\/?([a-z][\w-]*)/gi)) add(`<${m[1].toLowerCase()}>`); if (/doctype/i.test(c)) add('<!doctype>'); html(c, add);
    const one = c.trim().replace(/[;:=]+$/, ''); if (/^[\w:-]+$/.test(one)) { add(`${one}=`); add(`${one}:`); add(one); add(`.${one}()`); add(`${one}()`); }
    for (const m of c.matchAll(/([a-z-]+)\s*:/g)) add(`${m[1]}:`); if (/--[a-z]|var\(/.test(c)) add('var()'); if (/data-/.test(c)) add('data-*=');
    for (const m of c.matchAll(/([a-z][\w-]*)=/gi)) add(`${m[1].toLowerCase()}=`); for (const m of c.matchAll(/@[a-z-]+|::?[a-z][a-z-]+/g)) add(m[0]); for (const m of c.matchAll(/([a-z-]+)\(/g)) add(`${m[1]}()`);
    for (const w of c.match(/[A-Za-z_$][\w$]*/g) ?? []) if (KEYWORDS.includes(w)) add(w);
    let rest = c; for (const o of OPS) if (rest.includes(o)) { add(o); rest = rest.split(o).join(' '); } if (/\?.*:/.test(rest)) add('? :');
    for (const m of c.matchAll(/\.?([A-Za-z_$][\w$]*)\s*\(/g)) { add(`.${m[1]}()`); add(`${m[1]}()`); } for (const m of c.matchAll(/\.([A-Za-z_$][\w$]*)/g)) add(`.${m[1]}()`);
  }
  const words = new Set([...text.matchAll(/<strong>([\s\S]*?)<\/strong>/g)].flatMap((m) => { const w = strip(m[1]).trim().toLowerCase(); return [w, ...w.split(/\s+/)]; }));
  return { code: out, words, text: strip(text.replace(/<pre[\s\S]*?<\/pre>/g, ' ').replace(/<code[\s\S]*?<\/code>/g, ' ')) };
}
const one = (w: string) => w.toLowerCase().replace(/(?<!cook|mov)ies$/, 'y').replace(/(?<=[^s])s$/, '');

/** What `l` uses that neither it nor anything in `before` explains. */
export function unexplained(l: Lesson, before: Lesson[], taught: Map<string, Lesson>) {
  const mine = explains(l), known = before.map(explains), out: string[] = [];
  for (const [x, at] of uses(l)) if (!mine.code.has(x) && !known.some((k) => k.code.has(x))) out.push(`${at} uses ${x}`);
  const words = new Set([mine, ...known].flatMap((k) => [...k.words].map(one))), later = [...taught].filter(([w, t]) => t !== l && !before.includes(t) && /[ -]/.test(w)).map(([w]) => w);
  const re = new RegExp(`(?<![\\w-])(${[...later.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), TRADE].sort((a, b) => b.length - a.length).join('|')})(e?s)?(?![\\w-])`, 'gi'), told = new Set<string>();
  for (const m of mine.text.matchAll(re)) { const w = one(m[1]); if (told.has(w) || words.has(w) || (/^[A-Z]{2,}/.test(m[1]) === false && /^(ci|sql|css|dom|api|url|react|node\.js|npm)$/.test(w))) continue; told.add(w); out.push(`${l.id} says "${m[0]}"${taught.has(w) ? `, which ${taught.get(w)!.id} explains` : ''}: …${mine.text.slice(Math.max(0, m.index - 25), m.index + 30).replace(/\s+/g, ' ')}…`); }
  return out;
}
export function taughtBy(lessons: Lesson[]) { const t = new Map<string, Lesson>(); for (const l of lessons) for (const s of l.steps) if (s.t === 'words') for (const w of s.items) if (!w.common) for (const f of w.forms) if (!t.has(one(f))) t.set(one(f), l); return t; }
/** Everything a learner has met when they reach a lesson: the course so far, the courses the map puts in front of it, and what it says it needs. */
export function metBefore(l: Lesson, all: Lesson[], up: (line: string) => Set<string>) {
  const by = new Map(all.map((x) => [x.id, x])), front = up(l.line), seen = new Set<Lesson>(all.filter((x) => front.has(x.line)));
  const visit = (x: Lesson) => { for (const y of all) if (y.line === x.line && y.n < x.n && !seen.has(y)) { seen.add(y); visit(y); } for (const n of x.needs) { const y = by.get(n); if (y && !seen.has(y)) { seen.add(y); visit(y); } } };
  visit(l); seen.delete(l); return [...seen];
}
interface Content { lessons: Lesson[]; lines: LineDef[]; links: LinkDef[]; routes: RouteDef[] }
export function orderProblems({ lessons, lines, links, routes }: Content, only: string[] = []) {
  const taught = taughtBy(lessons), out = new Set<string>(), tree = leans({ lines, links });
  /* In a route nothing counts but its own order. */
  const along = (id: string) => { const r = routes.find((x) => x.id === id); if (!r) return; const way = stops(r, { lessons } as never) as unknown as Lesson[]; way.forEach((l, i) => { if (l.v) for (const x of unexplained(l, way.slice(0, i), taught)) out.add(x); }); };
  const route = only.find((o) => o.startsWith('route:'))?.slice(6); if (route) { along(route); return [...out]; }
  for (const l of lessons) if (only.length ? only.some((o) => l.id.startsWith(o)) : l.v) for (const x of unexplained(l, metBefore(l, lessons, (id) => tree.up(id)), taught)) out.add(x);
  if (!only.length) for (const r of routes) if (r.stages) along(r.id);
  return [...out];
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) { const c = loadContent(), out = orderProblems(c, process.argv.slice(2)); for (const x of out) console.log(`  ✗ ${x}`); console.log(out.length ? `${out.length} things used before they're explained` : "Nothing is used before it's explained."); process.exit(out.length ? 1 : 0); }
