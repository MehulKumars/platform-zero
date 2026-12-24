import { describe, expect, it } from 'vitest';
import { Shell } from '../src/sims/shell.ts';
import { merge3 } from '../src/sims/git.ts';
const run = (sh: Shell, ...c: string[]) => c.map((x) => sh.exec(x)).at(-1)!;

describe('shell', () => {
  it('pipes, redirects and globs', () => {
    const s = new Shell('write logs/a.log "ERROR x\\nok\\nERROR y"\nwrite logs/b.log "ok\\nERROR x"');
    expect(run(s, 'cat logs/*.log | grep ERROR | sort | uniq -c | sort -rn | head -n 1').out.trim()).toBe('2 ERROR x');
    run(s, 'grep -c ERROR logs/a.log > n.txt', 'echo more >> n.txt'); expect(s.files['/home/you/n.txt']).toBe('2\nmore\n');
    expect(run(s, 'cat nope && echo yes').ok).toBe(false); expect(run(s, 'cat nope || echo saved').out).toContain('saved');
    expect(run(s, 'find . -name "*.log"').out).toBe('./logs/a.log\n./logs/b.log');
    expect(run(s, "sed 's/ERROR/E/g' logs/a.log | cut -d ' ' -f 2").out).toBe('x\nok\ny'.replace('ok', ''));
  });
  it('explains mistakes like a real shell', () => { const s = new Shell(); expect(run(s, 'cd nowhere').out).toMatch(/No such file/); expect(run(s, 'mkdir a', 'rm a').out).toMatch(/Is a directory/); });
});

describe('merge3', () => {
  it('combines separate edits', () => expect(merge3('a\nb\nc\nd\n', 'A\nb\nc\nd\n', 'a\nb\nc\nD\n', 'x', 'y')).toEqual({ text: 'A\nb\nc\nD\n', conflict: false }));
  it('marks edits to the same line', () => { const m = merge3('a\nb\n', 'a\nX\n', 'a\nY\n', 'HEAD', 'f'); expect(m.conflict).toBe(true); expect(m.text).toBe('a\n<<<<<<< HEAD\nX\n=======\nY\n>>>>>>> f\n'); });
});

const base = 'git init\nwrite app.txt "one\\ntwo\\nthree"\ngit add .\ngit commit -m "Start"';
describe('git', () => {
  it('stages, commits, diffs and ignores', () => {
    const s = new Shell('write .gitignore "secret.env"\nwrite secret.env "k"\nwrite a.txt "1"');
    run(s, 'git init', 'git add .', 'git commit -m "First"'); expect(s.check('tracked a.txt')).toBe(true); expect(s.check('tracked secret.env')).toBe(false); expect(s.check('clean')).toBe(true);
    run(s, 'echo 2 >> a.txt'); expect(run(s, 'git diff').out).toContain('+2'); expect(run(s, 'git commit -m x').out).toMatch(/no changes added/);
    run(s, 'git restore a.txt'); expect(s.files['/home/you/a.txt']).toBe('1\n');
  });
  it('fast-forwards, and makes merge commits', () => {
    const s = new Shell(base); run(s, 'git switch -c f', 'write app.txt "ONE\\ntwo\\nthree"', 'git commit -am "Up"', 'git switch main'); expect(s.files['/home/you/app.txt']).toBe('one\ntwo\nthree\n');
    expect(run(s, 'git merge f').out).toMatch(/Fast-forward/); run(s, 'git switch -c g', 'write b.txt x', 'git add .', 'git commit -m B', 'git switch main', 'write c.txt y', 'git add .', 'git commit -m C');
    expect(s.files['/home/you/b.txt']).toBeUndefined(); expect(run(s, 'git merge g').out).toMatch(/ort/); expect(s.check('merged g main')).toBe(true); expect(s.check('linear main')).toBe(false); expect(s.files['/home/you/b.txt']).toBe('x\n');
  });
  it('conflicts, resolves, aborts', () => {
    const s = new Shell(base + '\ngit switch -c f\nwrite app.txt "one\\nTWO\\nthree"\ngit commit -am F\ngit switch main\nwrite app.txt "one\\n2\\nthree"\ngit commit -am M');
    expect(run(s, 'git merge f').out).toMatch(/CONFLICT/); expect(s.files['/home/you/app.txt']).toContain('<<<<<<<'); expect(run(s, 'git commit -m no').ok).toBe(false);
    run(s, 'git merge --abort'); expect(s.files['/home/you/app.txt']).toBe('one\n2\nthree\n'); expect(s.check('clean')).toBe(true);
    run(s, 'git merge f', 'write app.txt "one\\ntwo!\\nthree"', 'git add app.txt', 'git commit'); expect(s.check('merged f main')).toBe(true); expect(s.check('clean')).toBe(true);
  });
  it('rebases, with a conflict in the middle', () => {
    const s = new Shell(base + '\ngit switch -c f\nwrite n.txt 1\ngit add .\ngit commit -m N\nwrite app.txt "one\\nTWO\\nthree"\ngit commit -am F\ngit switch main\nwrite app.txt "one\\n2\\nthree"\ngit commit -am M\ngit switch f');
    expect(run(s, 'git rebase main').out).toMatch(/could not apply/); run(s, 'write app.txt "one\\nboth\\nthree"', 'git add .'); expect(run(s, 'git rebase --continue').out).toMatch(/Successfully/);
    expect(s.check('linear f')).toBe(true); expect(s.check('merged main f')).toBe(true); expect(run(s, 'git log --oneline').out.split('\n').map((l) => l.split(' ').at(-1))).toEqual(['F', 'N', 'M', 'Start']);
  });
  it('rejects a push when a teammate got there first', () => {
    const s = new Shell('git init\nmate Asha main "Start" app.txt "one"\ngit clone origin project\ncd project\nlater "git commit" "mate Asha main Faster fast.txt yes"');
    run(s, 'write mine.txt 1', 'git add .', 'git commit -m Mine'); expect(s.notice.at(-1)).toMatch(/Asha pushed/); expect(run(s, 'git push').out).toMatch(/fetch first/);
    expect(run(s, 'git pull').ok).toBe(false); expect(run(s, 'git pull --rebase').ok).toBe(true); expect(run(s, 'git push').ok).toBe(true); expect(s.check('synced main')).toBe(true); expect(s.check('linear main')).toBe(true); expect(s.check('remotelog main has Mine')).toBe(true);
  });
  it('undoes: reset, reflog, revert, stash, amend, cherry-pick', () => {
    const s = new Shell(base + '\nwrite app.txt bad\ngit commit -am Bad');
    run(s, 'git reset --hard HEAD~1'); expect(s.files['/home/you/app.txt']).toBe('one\ntwo\nthree\n'); run(s, 'git reset --hard HEAD@{1}'); expect(s.files['/home/you/app.txt']).toBe('bad\n');
    run(s, 'git revert HEAD'); expect(s.files['/home/you/app.txt']).toBe('one\ntwo\nthree\n'); expect(s.check('log main has Revert')).toBe(true);
    run(s, 'write app.txt wip', 'git stash'); expect(s.check('clean')).toBe(true); run(s, 'git stash pop'); expect(s.files['/home/you/app.txt']).toBe('wip\n'); expect(s.check('stash 1')).toBe(false);
    run(s, 'git commit -am Oops', 'git commit --amend -m Fixed'); expect(s.check('log main has Fixed')).toBe(true); expect(s.check('log main has Oops')).toBe(false);
    run(s, 'git reset --soft HEAD~1'); expect(run(s, 'git diff --staged').out).toContain('+wip');
    run(s, 'git reset --hard HEAD', 'git switch -c h', 'write h.txt h', 'git add .', 'git commit -m H', 'git switch main', 'git cherry-pick h'); expect(s.files['/home/you/h.txt']).toBe('h\n');
  });
});
