/** Turns written steps into frames for the player. The same frames come out of scripts/frames.py for algorithm pictures. */
export type Mark = 'hi' | 'ok' | 'dim' | 'bad';
export type Cell = string | number | boolean | null;
export type Part =
  | { k: 'expr'; rows: string[] }
  | { k: 'vars'; name?: string; v: [string, string, boolean][] }
  | { k: 'out'; v: string }
  | { k: 'row'; name: string; v: string[]; end?: 'stack' | 'queue' }
  | { k: 'array'; name?: string; v: Cell[]; m: Record<number, Mark>; at: [string, number][]; win?: [number, number]; index: boolean }
  | { k: 'chain'; name?: string; v: Cell[]; next: (number | null)[]; m: Record<number, Mark>; at: [string, number | null][] }
  | {
      k: 'graph';
      name?: string;
      nodes: { id: string; x: number; y: number; t: Cell; m?: Mark; sub?: string }[];
      edges: { a: string; b: string; t?: Cell; m?: Mark }[];
      directed: boolean;
      w: number;
      h: number;
    }
  | { k: 'grid'; name?: string; v: Cell[][]; m: Record<string, Mark>; rows?: Cell[]; cols?: Cell[]; tight?: boolean }
  | { k: 'map'; name: string; v: [Cell, Cell][]; hi?: Cell }
  | { k: 'spans'; name?: string; v: { a: number; b: number; t?: string; m?: Mark }[]; at?: number; lo: number; hi: number }
  | {
      k: 'plot';
      name?: string;
      points: [number, number, string?][];
      lines: { v: [number, number][]; t?: string; m?: Mark }[];
      bars: [string, number, Mark?][];
      box: [number, number, number, number];
      x?: string;
      y?: string;
    };
/** A question the player asks before it goes on. The first option is the right one. */
export interface FrameAsk {
  q: string;
  o: string[];
}
export interface Frame {
  line?: number[];
  note: string;
  parts: Part[];
  ask?: FrameAsk;
  /** What to show until the question is answered, when the step itself would give the answer away. */
  before?: Part[];
  /** Keep the explanation back until then. */
  veil?: boolean;
}

/** Plain text to HTML, with `code` in ticks. */
export const plain = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
const words = (s: string) =>
  ` ${s
    .toLowerCase()
    .replace(/<[^>]+>|[`*«»]/g, '')
    .replace(/\s+/g, ' ')
    .trim()} `;
/** Does this text say what the right answer says? */
export const tells = (text: string, right: string) => {
  const t = words(text),
    r = words(right).trim();
  return r.length > 0 && (r.length < 3 ? t.split(/[^\w.-]+/).includes(r) : t.includes(r));
};
export interface Walk {
  code: string;
  frames: Frame[];
  /** Lines that must all come to the same value, one list per expression. */
  exprs: string[][];
  given: string;
  out?: string;
}

/** Reads "== step" sections. Lines that start with "| " set the state, everything after them is the explanation. */
export function parseWalk(
  body: string,
  md: (s: string) => string,
  hl: (code: string) => string,
  bad: (msg: string) => never,
): Walk & { head: string } {
  const parts: { name: string; arg: string; lines: string[] }[] = [{ name: '', arg: '', lines: [] }];
  for (const l of body.split('\n')) {
    const m = /^== ([a-z0-9]+)(?: ([\d, ]+))?\s*$/.exec(l);
    if (m) parts.push({ name: m[1], arg: m[2] ?? '', lines: [] });
    else parts[parts.length - 1].lines.push(l);
  }
  const text = (n: string) => (parts.find((p) => p.name === n)?.lines.join('\n') ?? '').replace(/^\n+|\s+$/g, '');
  const code = text('code'),
    n = code.split('\n').length,
    frames: Frame[] = [],
    exprs: string[][] = [];
  const vars = new Map<string, string>(),
    rows = new Map<string, string[]>();
  let was = '',
    shown: string[] = [],
    out: string | undefined;
  for (const p of parts.filter((x) => x.name === 'step')) {
    const line = p.arg ? p.arg.split(/[ ,]+/).filter(Boolean).map(Number) : undefined,
      fresh = new Set<string>();
    /* A worked-out expression belongs to its line. Moving on clears it. */
    if (code && p.arg !== was) shown = [];
    was = p.arg;
    const outWas = out;
    let newExpr = false;
    let i = 0,
      ask: FrameAsk | undefined;
    for (const l of line ?? []) if (!code || l < 1 || l > n) bad(`step points at line ${l}, but the code has ${code ? n : 0} lines`);
    while (i < p.lines.length && !p.lines[i].trim()) i++;
    for (; i < p.lines.length && p.lines[i].startsWith('| '); i++) {
      const s = p.lines[i].slice(2);
      let m: RegExpExecArray | null;
      if ((m = /^expr(~?): (.*)$/.exec(s))) {
        if (!shown.length) exprs.push([]);
        if (!m[1]) exprs[exprs.length - 1].push(m[2].replace(/[«»]/g, ''));
        newExpr = true;
        shown = [
          ...shown,
          m[2]
            .split(/(«[^»]*»)/)
            .filter(Boolean)
            .map((x) => (x[0] === '«' ? `<mark>${hl(x.slice(1, -1)).trimEnd()}</mark>` : hl(x).replace(/\n$/, '')))
            .join(''),
        ];
      } else if ((m = /^out: ?(.*)$/.exec(s))) out = (out === undefined ? '' : `${out}\n`) + m[1].replaceAll('\\n', '\n');
      else if ((m = /^ask: (.*?) :: (.*)$/.exec(s))) {
        ask = { q: m[1], o: m[2].split(' | ').map((x) => x.trim()) };
        if (ask.o.length < 2) bad('ask needs at least two answers, the right one first');
      } else if ((m = /^row ([^:]+): ?(.*)$/.exec(s))) rows.set(m[1], m[2] ? m[2].split(' | ') : []);
      else if ((m = /^(.+?) gone$/.exec(s))) vars.delete(m[1]);
      else if ((m = /^(.+?) = (.*)$/.exec(s))) {
        vars.set(m[1], m[2]);
        fresh.add(m[1]);
      } else
        bad(
          `can't read "| ${s}". Use "name = value", "name gone", "out: text", "expr: code", "row Label: a | b" or "ask: question :: right | wrong"`,
        );
    }
    const note = p.lines.slice(i).join('\n').trim();
    if (!note) bad('a step needs an explanation');
    const ps: Part[] = [],
      right = ask?.o[0] ?? '',
      hidden: Part[] = [];
    if (shown.length) {
      ps.push({ k: 'expr', rows: shown });
      /* The new line of a worked expression is the answer if its marked part, or all of it, says so. */
      const now = shown[shown.length - 1],
        mark = /<mark>(.*?)<\/mark>/.exec(now)?.[1] ?? now,
        plainMark = words(mark).trim();
      const gives =
        !!ask &&
        newExpr &&
        (tells(now, right) ||
          (plainMark.length > 0 &&
            words(right)
              .split(/[^\w".-]+/)
              .includes(plainMark)));
      hidden.push({ k: 'expr', rows: gives ? [...shown.slice(0, -1), '?'] : shown });
    }
    if (vars.size) {
      ps.push({ k: 'vars', v: [...vars].map(([a, b]) => [a, b, fresh.has(a)]) });
      hidden.push({ k: 'vars', v: [...vars].map(([a, b]) => [a, fresh.has(a) && tells(b, right) ? '?' : b, fresh.has(a)]) });
    }
    for (const [name, v] of rows) {
      const row: Part = { k: 'row', name, v, end: /stack/i.test(name) ? 'stack' : 'queue' };
      ps.push(row);
      hidden.push(row);
    }
    if (out !== undefined) {
      ps.push({ k: 'out', v: out });
      const added = outWas === undefined ? out : out.slice(outWas.length + 1);
      hidden.push({
        k: 'out',
        v: ask && out !== outWas && tells(added, right) ? [outWas, '?'].filter((x) => x !== undefined).join('\n') : out,
      });
    }
    frames.push({
      ...(line ? { line } : {}),
      note: md(note),
      parts: ps,
      ...(ask ? { veil: true, ...(JSON.stringify(hidden) !== JSON.stringify(ps) ? { before: hidden } : {}) } : {}),
      ...(ask ? { ask: { q: plain(ask.q), o: ask.o.map(plain) } } : {}),
    });
  }
  return { head: parts[0].lines.join('\n').trim(), code, frames, exprs, given: text('given'), out };
}
