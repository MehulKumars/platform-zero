/** A small, faithful model of git: commits, index, branches, three-way merge, rebase and a shared remote. */
export type Tree = Record<string, string>;
export interface Commit { id: string; parents: string[]; tree: Tree; msg: string; author: string; n: number }

let counter = 0;
export const resetIds = () => { counter = 0; };
function hash(s: string) { let a = 0x811c9dc5, b = 0x1b873593; for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 0x01000193); b = Math.imul(b ^ s.charCodeAt(i), 0x5bd1e995) ^ (b >>> 13); } return ((a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0')); }

function lcs(a: string[], b: string[]): [number, number][] {
  const n = a.length, m = b.length, d = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i][j] = a[i] === b[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
  const out: [number, number][] = [];
  for (let i = 0, j = 0; i < n && j < m;) if (a[i] === b[j]) out.push([i++, j++]); else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++;
  return out;
}
const split = (s: string) => (s === '' ? [] : s.replace(/\n$/, '').split('\n'));
const join = (l: string[]) => (l.length ? l.join('\n') + '\n' : '');

export function diffLines(a: string, b: string): string[] {
  const x = split(a), y = split(b), out: string[] = []; let i = 0, j = 0;
  for (const [p, q] of [...lcs(x, y), [x.length, y.length] as [number, number]]) { while (i < p) out.push('-' + x[i++]); while (j < q) out.push('+' + y[j++]); if (i < x.length && j < y.length) { out.push(' ' + x[i]); i++; j++; } }
  return out;
}

export function merge3(base: string, ours: string, theirs: string, la: string, lb: string): { text: string; conflict: boolean } {
  if (ours === theirs || theirs === base) return { text: ours, conflict: false };
  if (ours === base) return { text: theirs, conflict: false };
  const O = split(base), A = split(ours), B = split(theirs);
  const ma = new Map(lcs(O, A)), mb = new Map(lcs(O, B));
  const out: string[] = []; let conflict = false, o = 0, a = 0, b = 0;
  const chunk = (o2: number, a2: number, b2: number) => {
    const co = O.slice(o, o2), ca = A.slice(a, a2), cb = B.slice(b, b2), eq = (x: string[], y: string[]) => x.length === y.length && x.every((l, i) => l === y[i]);
    if (eq(ca, cb) || eq(cb, co)) out.push(...ca); else if (eq(ca, co)) out.push(...cb);
    else { conflict = true; out.push(`<<<<<<< ${la}`, ...ca, '=======', ...cb, `>>>>>>> ${lb}`); }
  };
  for (let i = 0; i < O.length; i++) if (ma.has(i) && mb.has(i)) { chunk(i, ma.get(i)!, mb.get(i)!); out.push(O[i]); o = i + 1; a = ma.get(i)! + 1; b = mb.get(i)! + 1; }
  chunk(O.length, A.length, B.length);
  return { text: join(out), conflict };
}

export class GitError extends Error {}
const die = (m: string): never => { throw new GitError(m); };

/** The store of commits and refs that a clone and its remote each have. */
export class Store {
  commits = new Map<string, Commit>();
  refs: Record<string, string> = {};
  get(id: string) { return this.commits.get(id)!; }
  make(parents: string[], tree: Tree, msg: string, author: string): Commit { const n = ++counter; const c = { id: hash(JSON.stringify([parents, tree, msg, author, n])).slice(0, 7), parents, tree: { ...tree }, msg, author, n }; this.commits.set(c.id, c); return c; }
  ancestors(id?: string): Set<string> { const s = new Set<string>(), q = id ? [id] : []; while (q.length) { const x = q.pop()!; if (s.has(x)) continue; s.add(x); q.push(...this.get(x).parents); } return s; }
  base(a: string, b: string): string | undefined { const A = this.ancestors(a); return [...this.ancestors(b)].filter((x) => A.has(x)).map((x) => this.get(x)).sort((x, y) => y.n - x.n)[0]?.id; }
  log(id?: string): Commit[] { return [...this.ancestors(id)].map((x) => this.get(x)).sort((a, b) => b.n - a.n); }
  copyFrom(o: Store, id: string) { for (const x of o.ancestors(id)) if (!this.commits.has(x)) this.commits.set(x, o.get(x)); }
}

export class Git {
  s = new Store();
  head = 'main'; detached?: string;
  index: Tree = {};
  remote?: Store; tracking: Record<string, string> = {}; upstream: Record<string, string> = {};
  conflicts = new Set<string>();
  op?: { kind: 'merge' | 'rebase' | 'cherry-pick' | 'revert'; orig: string; other?: string; msg?: string; todo?: string[]; branch?: string; cur?: Commit };
  stash: { work: Tree; index: Tree; base: string; msg: string }[] = [];
  reflog: { id: string; what: string }[] = [];
  work: Tree;
  me = 'You';
  constructor(work: Tree) { this.work = work; }

  get tip(): string | undefined { return this.detached ?? this.s.refs[this.head]; }
  get headTree(): Tree { return this.tip ? this.s.get(this.tip).tree : {}; }
  move(id: string, what: string) { if (this.detached) this.detached = id; else this.s.refs[this.head] = id; this.reflog.unshift({ id, what }); }
  setWork(t: Tree) { for (const k of Object.keys(this.work)) if (!(k in t) && k in this.index) delete this.work[k]; Object.assign(this.work, t); this.index = { ...t }; }
  resolve(x: string): string {
    const m = /^(.*?)((?:[~^]\d*)*)$/.exec(x)!; let id: string | undefined;
    const r = m[1], rl = /^HEAD@\{(\d+)\}$/.exec(r);
    if (rl) id = this.reflog[+rl[1]]?.id; else if (r === 'HEAD' || r === '@') id = this.tip; else id = this.s.refs[r] ?? this.tracking[r] ?? [...this.s.commits.keys()].find((k) => r.length >= 4 && k.startsWith(r));
    for (const s of m[2].match(/[~^]\d*/g) ?? []) { const n = s.length > 1 ? +s.slice(1) : 1; if (s[0] === '~') for (let i = 0; i < n; i++) id = id && this.s.get(id).parents[0]; else id = id && this.s.get(id).parents[n - 1]; }
    return id ?? die(`fatal: ambiguous argument '${x}': unknown revision or path not in the working tree.`);
  }
  status() {
    const H = this.headTree, all = new Set([...Object.keys(H), ...Object.keys(this.index), ...Object.keys(this.work)]);
    const staged: string[] = [], changed: string[] = [], untracked: string[] = [];
    for (const f of [...all].sort()) {
      if (this.conflicts.has(f)) continue;
      if (this.index[f] !== H[f]) staged.push(`${H[f] === undefined ? 'new file' : this.index[f] === undefined ? 'deleted' : 'modified'}:   ${f}`);
      if (f in this.index && this.work[f] !== this.index[f]) changed.push(`${this.work[f] === undefined ? 'deleted' : 'modified'}:   ${f}`);
      if (!(f in this.index) && f in this.work && !this.ignored(f)) untracked.push(f);
    }
    return { staged, changed, untracked, clean: !staged.length && !changed.length && !this.conflicts.size };
  }
  ignored(f: string) { return split(this.work['.gitignore'] ?? '').some((p) => p && (f === p || f.startsWith(p.replace(/\/?$/, '/')) || (p.startsWith('*') && f.endsWith(p.slice(1))) || f.split('/').includes(p))); }
  dirtyCheck(what: string) { const s = this.status(); if (!s.clean) die(`error: Your local changes would be overwritten by ${what}.\nPlease commit your changes or stash them before you ${what}.`); }

  applyMerge(base: Tree, ours: Tree, theirs: Tree, la: string, lb: string): string[] {
    const t: Tree = {}, bad: string[] = [];
    for (const f of new Set([...Object.keys(base), ...Object.keys(ours), ...Object.keys(theirs)])) {
      const o = base[f], a = ours[f], b = theirs[f];
      if (a === b || b === o) { if (a !== undefined) t[f] = a; } else if (a === o) { if (b !== undefined) t[f] = b; }
      else { const m = merge3(o ?? '', a ?? '', b ?? '', la, lb); t[f] = m.text; if (m.conflict || a === undefined || b === undefined) bad.push(f); }
    }
    this.setWork(t); this.conflicts = new Set(bad);
    return bad;
  }
  commit(msg: string, amend = false, what = 'commit'): Commit {
    if (this.conflicts.size) die(`error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add <file>'.`);
    const old = this.tip ? this.s.get(this.tip) : undefined;
    if (!amend && !this.op && this.status().staged.length === 0) { const s = this.status(); die(s.changed.length || s.untracked.length ? 'no changes added to commit (use "git add")' : `On branch ${this.head}\nnothing to commit, working tree clean`); }
    const parents = amend ? old!.parents : [...(old ? [old.id] : []), ...(this.op?.kind === 'merge' ? [this.op.other!] : [])];
    const c = this.s.make(parents, this.index, msg, this.me);
    if (this.op?.kind !== 'rebase') this.op = undefined;
    this.move(c.id, `${amend ? 'commit (amend)' : what}: ${msg}`);
    return c;
  }
  merge(name: string, noff = false): string {
    this.dirtyCheck('merge');
    const other = this.resolve(name), me = this.tip!;
    if (this.s.ancestors(me).has(other)) return 'Already up to date.';
    const base = this.s.base(me, other);
    if (base === me && !noff) { this.setWork(this.s.get(other).tree); this.move(other, `merge ${name}: Fast-forward`); return `Updating ${me}..${other}\nFast-forward`; }
    if (!base) die('fatal: refusing to merge unrelated histories');
    this.op = { kind: 'merge', orig: me, other, msg: `Merge branch '${name}'${this.head === 'main' ? '' : ` into ${this.head}`}` };
    const bad = this.applyMerge(this.s.get(base!).tree, this.s.get(me).tree, this.s.get(other).tree, 'HEAD', name);
    if (bad.length) return `${bad.map((f) => `Auto-merging ${f}\nCONFLICT (content): Merge conflict in ${f}`).join('\n')}\nAutomatic merge failed; fix conflicts and then commit the result.`;
    this.commit(this.op.msg!, false, `merge ${name}`);
    return "Merge made by the 'ort' strategy.";
  }
  pick(c: Commit, reverse = false): string[] {
    const p = c.parents[0] ? this.s.get(c.parents[0]).tree : {};
    return reverse ? this.applyMerge(c.tree, this.headTree, p, 'HEAD', `parent of ${c.id} (${c.msg})`) : this.applyMerge(p, this.headTree, c.tree, 'HEAD', `${c.id} (${c.msg})`);
  }
  rebase(onto: string): string {
    this.dirtyCheck('rebase');
    const me = this.tip!, up = this.resolve(onto), base = this.s.base(me, up);
    if (base === up) return `Current branch ${this.head} is up to date.`;
    const upAnc = this.s.ancestors(up);
    const todo = this.s.log(me).filter((c) => !upAnc.has(c.id) && c.parents.length < 2).reverse().map((c) => c.id);
    this.op = { kind: 'rebase', orig: me, todo, branch: this.head };
    this.setWork(this.s.get(up).tree); this.detached = up;
    return this.continueRebase();
  }
  continueRebase(): string {
    const op = this.op!;
    if (op.cur) { if (this.conflicts.size) die('You must edit all merge conflicts and then\nmark them as resolved using git add'); if (this.status().staged.length) { const c = this.s.make([this.detached!], this.index, op.cur.msg, op.cur.author); this.detached = c.id; } op.cur = undefined; }
    while (op.todo!.length) {
      const c = this.s.get(op.todo!.shift()!), bad = this.pick(c);
      if (bad.length) { op.cur = c; return `${bad.map((f) => `CONFLICT (content): Merge conflict in ${f}`).join('\n')}\nerror: could not apply ${c.id}... ${c.msg}\nhint: Resolve all conflicts manually, mark them as resolved with "git add",\nhint: then run "git rebase --continue". To undo, run "git rebase --abort".`; }
      if (this.status().staged.length) this.detached = this.s.make([this.detached!], this.index, c.msg, c.author).id;
    }
    const id = this.detached!; this.detached = undefined; this.op = undefined; this.move(id, 'rebase (finish)');
    return `Successfully rebased and updated refs/heads/${this.head}.`;
  }
  abort() { const op = this.op ?? die('fatal: There is no operation in progress to abort.'); this.detached = undefined; this.conflicts.clear(); this.op = undefined; for (const f of Object.keys(this.index)) delete this.work[f]; this.index = {}; this.setWork(this.s.get(op.orig).tree); this.s.refs[this.head] = op.orig; }
  fetch(): string[] {
    const r = this.remote ?? die("fatal: 'origin' does not appear to be a git repository"), out: string[] = [];
    for (const [b, id] of Object.entries(r.refs)) { const k = `origin/${b}`; if (this.tracking[k] !== id) { this.s.copyFrom(r, id); out.push(this.tracking[k] ? `   ${this.tracking[k]}..${id}  ${b} -> ${k}` : ` * [new branch]      ${b} -> ${k}`); this.tracking[k] = id; } }
    return out;
  }
  push(branch: string, force: boolean): string {
    const r = this.remote ?? die("fatal: 'origin' does not appear to be a git repository"), id = this.s.refs[branch] ?? die(`error: src refspec ${branch} does not match any`), cur = r.refs[branch];
    if (cur === id) return 'Everything up-to-date';
    if (cur && !this.s.ancestors(id).has(cur)) {
      if (!force) die(`To origin\n ! [rejected]        ${branch} -> ${branch} (${this.tracking[`origin/${branch}`] === cur ? 'non-fast-forward' : 'fetch first'})\nerror: failed to push some refs to 'origin'\nhint: Updates were rejected because the remote contains work that you do not have locally.`);
      if (this.tracking[`origin/${branch}`] !== cur) die(`To origin\n ! [rejected]        ${branch} -> ${branch} (stale info)\nerror: failed to push some refs to 'origin'`);
    }
    r.copyFrom(this.s, id); r.refs[branch] = id; this.tracking[`origin/${branch}`] = id;
    return `To origin\n ${cur ? `  ${cur}..${id}` : '* [new branch]     '} ${branch} -> ${branch}`;
  }
}
export { split as splitLines };
