import { describe, expect, it } from 'vitest';
import { parseWalk } from '../src/engine/walk.ts';
const bad = (m: string): never => { throw new Error(m); }, read = (s: string) => parseWalk(s, (x) => x, (x) => x, bad);
describe('walkthroughs', () => {
  it('carry state from one step to the next', () => {
    const w = read('intro\n== code\nlet a = 1;\na = 2;\n== step 1\n| a = 1\nFirst.\n== step 2\n| a = 2\n| out: done\nSecond.\n== step\n| a gone\nThird.');
    expect(w.head).toBe('intro'); expect(w.frames.map((f) => f.line)).toEqual([[1], [2], undefined]);
    expect(w.frames[1].parts).toEqual([{ k: 'vars', v: [['a', '2', true]] }, { k: 'out', v: 'done' }]);
    expect(w.frames[2].parts).toEqual([{ k: 'out', v: 'done' }]); expect(w.out).toBe('done');
  });
  it('grow a derivation and keep what has to be checked', () => {
    const w = read('== step\n| expr: 1 + 2\nA.\n== step\n| expr: «3»\nB.\n== step\n| expr~: three\nC.');
    expect(w.exprs).toEqual([['1 + 2', '3']]); expect(w.frames[2].parts[0]).toEqual({ k: 'expr', rows: ['1 + 2', '<mark>3</mark>', 'three'] });
  });
  it('read rows and questions', () => {
    const w = read('== step\n| row Call stack: main | greet\n| ask: Next? :: `a < b` | no\nA.');
    expect(w.frames[0].parts[0]).toEqual({ k: 'row', name: 'Call stack', v: ['main', 'greet'], end: 'stack' }); expect(w.frames[0].ask).toEqual({ q: 'Next?', o: ['<code>a &lt; b</code>', 'no'] });
  });
  it('refuse steps without words, lines that do not exist and state nobody can read', () => {
    expect(() => read('== step\n| a = 1')).toThrow('explanation'); expect(() => read('== code\nx\n== step 4\nA.')).toThrow('line 4'); expect(() => read('== step\n| what is this\nA.')).toThrow("can't read");
  });
});
describe('questions inside a walkthrough', () => {
  it('cover the step that would give the answer away', () => {
    const w = read('== step\n| expr: 1 + "2" * 3\nA.\n== step\n| expr: 1 + «6»\n| ask: What does "2" * 3 give? :: the number 6 | "222"\nB.');
    expect(w.frames[1].veil).toBe(true); expect(w.frames[1].before).toEqual([{ k: 'expr', rows: ['1 + "2" * 3', '?'] }]);
  });
  it('cover what is printed, and leave alone what the question needs', () => {
    const w = read('== step\n| out: hi\nA.\n== step\n| n = 4\n| out: Total: 5\n| ask: What is shown? :: Total: 5 | 5\nB.\n== step\n| n = 7\n| ask: And after the next round? :: 9 | 8\nC.');
    expect(w.frames[1].before).toEqual([{ k: 'vars', v: [['n', '4', true]] }, { k: 'out', v: 'hi\n?' }]); expect(w.frames[2].before).toBeUndefined();
  });
});
