import { describe, expect, it } from 'vitest';
import { contrast, critique, find, make, move, parse, toHtml, walk, write } from '../src/studio/model.ts';
const SRC = 'header\n  text "Bluebird" weight=bold\n  nav\n    link "Menu" to=/menu\nmain\n  heading "Dinner by the lake" level=1\n  text "Open every evening." tone=quiet\n  button "Book a table"\n';
describe('studio', () => {
  it('reads and writes the same text', () => { expect(write(parse(SRC))).toBe(SRC); });
  it('refuses unknown elements and settings', () => { expect(() => parse('blob')).toThrow(/unknown element/); expect(() => parse('box gap=99')).toThrow(/can't be/); expect(() => parse('text "a"\n  text "b"')).toThrow(/can't hold/); });
  it('writes real HTML', () => { const { html, css } = toHtml(parse(SRC)); expect(html).toContain('<h1 class="heading-1">Dinner by the lake</h1>'); expect(html).toContain('<button class="main">Book a table</button>'); expect(css).toContain('justify-content: space-between'); });
  it('escapes what people type', () => { expect(toHtml(parse('text "<img src=x onerror=1>"')).html).not.toContain('<img src=x'); });
  it('moves elements and never into themselves', () => { const r = parse(SRC), head = r.kids[0], main = r.kids[1], a = main.kids[0], c = main.kids[2]; expect(move(r, a.id, main.id, 3).kids[1].kids.map((k) => k.kind)).toEqual(['text', 'button', 'heading']); expect(move(r, c.id, main.id, 0).kids[1].kids[0].kind).toBe('button'); expect(move(r, head.id, head.kids[1].id, 0)).toBe(r); expect(find(move(r, a.id, head.id, 0), a.id)).toBeTruthy(); });
  it('is happy with a sound page', () => { expect(critique(parse(SRC))).toEqual([]); });
  it('finds real problems', () => { const t = critique(parse('main\n  heading "A" level=3\n  text "Pale" tone=faint\n  form\n    field "Email" labelled=no\n    button "Submit"\n    button "Other"\n')).map((x) => x.title).join('|'); for (const w of ['No level 1 heading', 'hard to read', 'no visible label', "doesn't say what happens", 'Two main buttons']) expect(t).toContain(w); });
  it('knows contrast', () => { expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 1); });
  it('gives every element an id of its own', () => { const s = new Set<string>(); let n = 0; walk(parse(SRC), (x) => { s.add(x.id); n++; }); expect(s.size).toBe(n); expect(make('text').id).not.toBe(make('text').id); });
});
