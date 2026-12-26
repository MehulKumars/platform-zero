import { describe, expect, it } from 'vitest';
import { asMarkdown, asPage, caseStudy, stageDone, webLink } from '../src/engine/casestudy.ts';
import { parseProject } from '../src/engine/parse.ts';

const src = `---
kind: portfolio
title: A page
pitch: One page.
line: ux
level: 1
hours: 2
skills: type
---
The brief.
@subjects
- A bakery | It sells out.
@end
@milestone Find out
Ask people.
== write problem:3 | What goes wrong? | What was wrong
Say it plainly.
== link file | Your file | What I made
== picture Before and after | What was wrong
== check
- I asked three people | Really asked.
- I wrote it down
== hint
Start with one.
== why
Because.
@end
@milestone Show it
Later.
== write end | What came of it? | What came of it
== picture The result | What was wrong
== check
- Done
@end`;
const p = parseProject(src, 'x.md', 'x', (s) => `<p>${s}</p>`), m = p.milestones[0];

describe('portfolio pieces', () => {
  it('reads subjects, questions and the bar', () => {
    expect(p.subjects).toEqual([{ title: 'A bakery', text: 'It sells out.' }]);
    expect(m.fields!.map((f) => [f.kind, f.key, f.head])).toEqual([['text', 'problem', 'What was wrong'], ['link', 'file', 'What I made'], ['picture', '', 'What was wrong']]);
    expect(m.fields![0]).toMatchObject({ label: 'What goes wrong?', help: 'Say it plainly.', min: 3 });
    expect(m.checks).toEqual([{ text: 'I asked three people', why: 'Really asked.' }, { text: 'I wrote it down', why: '' }]);
    expect(m.hints).toHaveLength(1);
  });
  it('is finished only with every answer, a real link and every tick', () => {
    const notes = { problem: 'nobody finds it', file: 'https://example.org/a' };
    expect(stageDone(m, 0, notes, ['0.0', '0.1']).all).toBe(true);
    expect(stageDone(m, 0, notes, ['0.0']).all).toBe(false);
    expect(stageDone(m, 0, { ...notes, problem: 'no idea' }, ['0.0', '0.1']).all).toBe(false);
    expect(stageDone(m, 0, { ...notes, file: 'later' }, ['0.0', '0.1']).all).toBe(false);
  });
  it('keeps only web addresses as links', () => {
    expect(webLink('javascript:alert(1)')).toBe('');
    expect(webLink('data:text/html,x')).toBe('');
    expect(webLink(' https://example.org ')).toBe('https://example.org/');
  });
  it('gathers answers under headings and leaves out what is empty', () => {
    const s = caseStudy(p, { problem: 'Nobody finds it.', file: 'javascript:alert(1)' }, 1);
    expect(s.map((x) => x.head)).toEqual(['What was wrong']);
    expect(s[0].parts.map((x) => x.text)).toEqual(['Nobody finds it.', 'Before and after']);
  });
  it('writes a page in which typed text stays text', () => {
    const s = caseStudy(p, { problem: '<img src=x onerror=alert(1)>', file: 'https://example.org/?a="><script>' });
    const page = asPage('<b>Me</b>', 'x', '"><script>', s);
    expect(page).not.toMatch(/<img src=x|<b>Me|"><script>/);
    expect(asMarkdown('Mine', 'x', s)).toContain('## What was wrong');
  });
});
