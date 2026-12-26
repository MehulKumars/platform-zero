import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { grade, newCard, Rating } from '../src/engine/progress.ts';
import { first, GAPS, later, shows, type Repair } from '../src/ui/firsttry.ts';
const python = (code: string) => execFileSync('python3', ['-I', '-c', code], { encoding: 'utf8' }).trim();

describe('the lesson on the front page tells the truth', () => {
  for (const fix of ['none', 'quotes', 'answer'] as Repair[]) it(`shows what Python shows (${fix})`, () => { for (const apples of [5, 6, 9]) expect(python(first(apples, fix))).toBe(shows(apples, fix)); });
  it('asks a question Python agrees with', () => expect(python(later.code)).toBe(later.shows));
  it('promises the gaps the scheduler really leaves', () => {
    let now = new Date('2027-01-01T10:00:00Z'), c = newCard(now); const gaps: number[] = [];
    for (let i = 0; gaps.length < 3 && i < 9; i++) { now = new Date(c.due); c = grade(c, Rating.Good, now); const d = (+new Date(c.due) - +now) / 864e5; if (d >= 1) gaps.push(d); }
    gaps.forEach((g, i) => expect(Math.abs(g - GAPS[i]) / GAPS[i], `${g} days, promised ${GAPS[i]}`).toBeLessThan(0.25));
  });
});
