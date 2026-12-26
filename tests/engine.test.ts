import { describe, expect, it } from 'vitest';
import { fresh, revive } from '../src/engine/state.ts';
import { ACTIVE_KM, departures, due, earn, grade, interleave, newCard, nextLesson, nextProblem, Rating, station, totalKm, weeksKept } from '../src/engine/progress.ts';
import { addDays, weekDays, weekOf } from '../src/engine/dates.ts';
import { explain } from '../src/engine/errors.ts';
import { fillBlanks, parseBlanks, parseLesson } from '../src/engine/parse.ts';
import type { ContentIndex } from '../src/engine/types.ts';
const T = '2026-12-24';
const L = (id: string, needs: string[] = []) => ({ id, line: id.split('/')[0], n: 1, title: id, goal: '', min: 5, needs, capstone: false, activities: 3 });
const idx = { lines: [], routes: [{ id: 'r', name: 'R', about: '', basis: '', stops: ['b/*', 'a/2'] }], lessons: [L('a/1'), L('a/2', ['a/1']), L('b/1', ['a/2']), L('b/2')], problems: [{ id: 'hard', title: '', pattern: 'X', level: 3, core: true, lesson: 'a/1' }, { id: 'easy', title: '', pattern: 'X', level: 1, core: true, lesson: 'a/1' }, { id: 'locked', title: '', pattern: 'Y', level: 1, core: true, lesson: 'b/2' }], cards: [], search: [], built: T } as unknown as ContentIndex;

describe('weeks', () => {
  it('start on Monday, across a year end', () => { expect(weekOf('2026-12-27')).toBe('2026-12-21'); expect(weekDays('2027-01-01')[0]).toBe('2026-12-28'); });
  const fill = (days: string[]) => { let s = fresh(T); for (const d of days) s = earn(s, ACTIVE_KM, d); return s; };
  it('missing a day is fine if the week reaches its goal', () => { const mon = weekOf(T); expect(weeksKept(fill([0, 1, 4, 6].map((i) => addDays(mon, i - 7))), T)).toBe(1); });
  it('an unfinished current week never breaks the run', () => expect(weeksKept(fill([-14, -13, -12, -11, -7, -6, -5, -4].map((i) => addDays(weekOf(T), i))), T)).toBe(2));
  it('a weak week ends it', () => expect(weeksKept(fill([-14, -13, -12, -11, -7].map((i) => addDays(weekOf(T), i))), T)).toBe(0));
  it('a little activity does not count as a day', () => expect(weeksKept(earn(fresh(T), ACTIVE_KM - 1, T), T)).toBe(0));
});
describe('review', () => {
  const now = new Date(2026, 11, 24, 9);
  it('new cards come back the next day, not at once', () => { const s = { ...fresh(T), cards: { x: newCard(now) } }; expect(due(s, now)).toEqual([]); expect(due(s, new Date(+now + 24 * 3600e3))).toEqual(['x']); });
  it('good answers push a card further out each time, and a miss brings it back', () => {
    let c = newCard(now), t = now; const gaps: number[] = [];
    for (let i = 0; i < 6; i++) { t = new Date(Math.max(+c.due, +t)); c = grade(c, Rating.Good, t); gaps.push((+c.due - +t) / 864e5); }
    expect(gaps.at(-1)!).toBeGreaterThan(20); expect(gaps[5]).toBeGreaterThan(gaps[3]);
    const miss = grade(c, Rating.Again, new Date(+c.due)); expect(+miss.due - +c.due).toBeLessThan(2 * 864e5); expect(miss.stability).toBeLessThan(c.stability);
    const s = { ...fresh(T), lessons: { 'a/1': T }, cards: { 'a/1#c0': c } }; expect(station(s, 'a/1', ['a/1#c0'])).toBe('solid'); expect(station(s, 'a/1', ['a/1#c0', 'a/1#c1'])).toBe('done');
  });
  it('mixes topics', () => { const m = interleave(['a#1', 'a#2', 'a#3', 'b#1', 'c#1']); expect(m).toHaveLength(5); expect(new Set(m).size).toBe(5); expect(m.slice(0, 4).some((x, i) => i && x[0] === m[i - 1][0])).toBe(false); });
});
describe('what next', () => {
  it('sends you to the missing prerequisite first', () => { const s = fresh(T); expect(nextLesson(s, idx, { ...idx.routes[0], stops: ['a/2', 'a/1'] })!.id).toBe('a/1'); });
  it('never holds you up with a lesson that is not on your route', () => { const s = fresh(T); expect(nextLesson(s, idx, { ...idx.routes[0], stops: ['b/*'] })!.id).toBe('b/1'); });
  it('then follows the route', () => { const s = { ...fresh(T), lessons: { 'a/1': T, 'a/2': T } }; expect(nextLesson(s, idx, idx.routes[0])!.id).toBe('b/1'); });
  it('comes back to a lesson you started', () => { const s = { ...fresh(T), steps: { 'b/2#1': { tries: 1 } } }; expect(nextLesson(s, idx, idx.routes[0])!.id).toBe('b/2'); });
  it('picks problems whose pattern was taught, easier first', () => { expect(nextProblem(fresh(T), idx)).toBeUndefined(); expect(nextProblem({ ...fresh(T), lessons: { 'a/1': T } }, idx)!.id).toBe('easy'); });
  it('has something to do on day one', () => expect(departures(fresh(T), idx, new Date()).map((d) => d.kind)).toEqual(['lesson']));
});
describe('saved data', () => {
  it('survives a round trip', () => { const s = { ...earn(fresh(T), 12, T), cards: { x: newCard(new Date()) } }; const r = revive(JSON.parse(JSON.stringify(s)), T)!; expect(totalKm(r)).toBe(12); expect(r.cards.x.due).toBeInstanceOf(Date); });
  it('refuses junk and repairs bad settings', () => { for (const x of [null, 5, [], {}, { v: 2 }]) expect(revive(x, T)).toBeNull(); const r = revive({ v: 1, settings: { goal: 99, theme: 'x', font: 900 }, days: { evil: 1, [T]: 'x' }, cards: { a: { due: 'never' } } }, T)!; expect(r.settings).toMatchObject({ goal: 4, theme: 'auto', font: 15 }); expect(r.days).toEqual({}); expect(r.cards).toEqual({}); });
});
it('explains common errors', () => { expect(explain('py', "NameError: name 'totl' is not defined")).toContain('totl'); expect(explain('ts', "TypeError: Cannot read properties of undefined (reading 'x')")).toContain('undefined'); expect(explain('py', 'something odd')).toBeUndefined(); });
it('reads blanks with several right answers', () => { expect(parseBlanks('a [[x||y]] b [[z]]')).toEqual([['x', 'y'], ['z']]); expect(fillBlanks('a [[x||y]] b [[z]]', ['1', '2'])).toBe('a 1 b 2'); });
it('refuses broken lessons', () => { const md = (x: string) => x, p = (b: string) => () => parseLesson(`---\ntitle: T\ngoal: G\nmin: 5\n---\n${b}`, 'f', 'a/b', 'a', 1, md); expect(p('@quiz Q\n- a | b\n@end')).toThrow(/no right answer/); expect(p('@code py X\n== starter')).toThrow(/no @end/); expect(p('@nope\n@end')).toThrow(/unknown block/); });
