import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrast } from '../src/studio/model.ts';
/** Every pairing of text and background the interface uses, in both themes, against WCAG 2.2 AA. */
const css = readFileSync('src/ui/css/tokens.css', 'utf8'), map = JSON.parse(readFileSync('content/map.json', 'utf8')) as { lines: { id: string }[] };
const read = (block: string) => Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
const light = read(css.slice(css.indexOf(':root'), css.indexOf('@media'))), dark = read(css.slice(css.lastIndexOf("[data-theme='dark']")));
const PAIRS: [string, string, number][] = [...['bg', 'card', 'field'].flatMap((b) => [['ink', b, 7], ['soft', b, 4.5], ['faint', b, 4.5]] as [string, string, number][]), ['border', 'card', 3], ['border', 'bg', 3], ['act', 'bg', 4.5], ['act', 'card', 4.5], ['act-ink', 'act', 4.5], ['act', 'act-soft', 4.5], ['ink', 'act-soft', 7], ['sign-ink', 'sign', 7], ['focus', 'bg', 3], ['focus', 'card', 3], ['ok', 'ok-bg', 4.5], ['ink', 'ok-bg', 7], ['bad', 'bad-bg', 4.5], ['ink', 'bad-bg', 7], ['warn', 'warn-bg', 4.5], ['ok', 'card', 4.5], ['bad', 'card', 4.5], ['bad', 'bg', 4.5], ['warn', 'card', 4.5], ['deep-ink', 'deep', 7], ['deep-soft', 'deep', 4.5], ['sign', 'deep', 4.5], ...['kw', 'str', 'num', 'com', 'fnc', 'ink'].map((k) => [k, 'code', 4.5] as [string, string, number])];
describe.each([['light', light], ['dark', dark]] as const)('%s theme', (_n, t) => {
  it.each(PAIRS)('%s on %s reaches %s to 1', (a, b, need) => { expect(t[a], a).toBeTruthy(); expect(t[b], b).toBeTruthy(); expect(contrast(t[a], t[b])).toBeGreaterThanOrEqual(need); });
  it.each(map.lines.map((l) => l.id))('line colour %s reads as text and as a badge', (id) => { for (const b of ['card', 'bg']) expect(contrast(t[id], t[b])).toBeGreaterThanOrEqual(4.5); expect(contrast(t['on-line'], t[id])).toBeGreaterThanOrEqual(4.5); });
});
it('both dark blocks say the same', () => { const media = read(css.slice(css.indexOf('@media'), css.lastIndexOf("[data-theme='dark']"))); expect(media).toEqual(dark); });

/** Habits that make a page look generated. They crept in once, so they're not allowed back. */
describe('nothing that nobody decided on', () => {
  const all = readdirSync('src/ui/css').filter((f) => f.endsWith('.css')).map((f) => [f, readFileSync(`src/ui/css/${f}`, 'utf8')] as const);
  const find = (re: RegExp) => all.flatMap(([f, s]) => [...s.matchAll(re)].map((m) => `${f}:${s.slice(0, m.index).split('\n').length} ${m[0].trim()}`));
  it('has no coloured strip down the left edge', () => expect(find(/border-(left|inline-start)(-width)?: ([3-9]|\d\d)px[^;]*;|inset [2-9]px 0(px)?( 0(px)?)*[^;,]*[;,]/g)).toEqual([]));
  it('has no blurred glow behind things', () => expect(find(/[^-]filter: [^;]*blur\([^;]*;/g)).toEqual([]));
  it('has no small capitals above headings', () => expect(find(/text-transform: uppercase;/g)).toEqual([]));
});
