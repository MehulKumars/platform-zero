import { Git, GitError, Store, diffLines, resetIds, splitLines, type Tree } from './git.ts';

class ShErr extends Error {}
const bad = (m: string): never => { throw new ShErr(m); };
export interface ShellResult { out: string; ok: boolean; clear?: boolean; edit?: string }

/** A teaching shell: virtual files, pipes, redirects, common commands and git. */
export class Shell {
  files: Tree = {};
  dirs = new Set<string>(['/', '/home', '/home/you']);
  cwd = '/home/you';
  env: Record<string, string> = { HOME: '/home/you', USER: 'you' };
  history: string[] = [];
  outputs = '';
  last = '';
  repo?: { root: string; git: Git };
  later: { on: string; cmd: string }[] = [];
  notice: string[] = [];
  modes: Record<string, string> = {};

  constructor(setup = '') { resetIds(); for (const l of setup.split('\n')) if (l.trim()) { const r = this.exec(l, true); if (!r.ok) throw new Error(`setup failed: ${l}: ${r.out}`); } this.history = []; this.outputs = ''; this.last = ''; this.notice = []; }

  path(p: string): string { const parts = (p.startsWith('/') ? p : p === '~' || p.startsWith('~/') ? this.env.HOME + p.slice(1) : `${this.cwd}/${p}`).split('/'), o: string[] = []; for (const x of parts) if (x === '..') o.pop(); else if (x && x !== '.') o.push(x); return '/' + o.join('/'); }
  read(p: string, cmd: string): string { const a = this.path(p); if (this.dirs.has(a)) bad(`${cmd}: ${p}: Is a directory`); return this.files[a] ?? bad(`${cmd}: ${p}: No such file or directory`); }
  write(p: string, s: string) { const a = this.path(p), d = a.slice(0, a.lastIndexOf('/')) || '/'; if (!this.dirs.has(d)) bad(`${p}: No such file or directory`); if (this.dirs.has(a)) bad(`${p}: Is a directory`); this.files[a] = s; }
  mkdirp(a: string) { let c = ''; for (const x of a.split('/').filter(Boolean)) { c += '/' + x; this.dirs.add(c); } }
  children(a: string): string[] { const pre = a === '/' ? '/' : a + '/', s = new Set<string>(); for (const k of [...Object.keys(this.files), ...this.dirs]) if (k.startsWith(pre) && k !== a) s.add(k.slice(pre.length).split('/')[0]); return [...s].filter(Boolean).sort(); }
  under(a: string): string[] { return Object.keys(this.files).filter((f) => f === a || f.startsWith(a === '/' ? '/' : a + '/')).sort(); }
  rel(a: string) { return a === this.cwd ? '.' : a.startsWith(this.cwd + '/') ? a.slice(this.cwd.length + 1) : a; }

  private tokens(line: string): string[] {
    const out: string[] = []; let cur = '', has = false, glob = false;
    const push = () => { if (!has) return; if (glob) { const g = this.glob(cur); out.push(...(g.length ? g : [cur])); } else out.push(cur); cur = ''; has = false; glob = false; };
    const sub = (s: string) => s.replace(/\$(\w+)|\$\{(\w+)\}/g, (_, a, b) => this.env[a ?? b] ?? '');
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === "'") { const e = line.indexOf("'", i + 1); if (e < 0) bad('unterminated quote'); cur += line.slice(i + 1, e); has = true; i = e; }
      else if (c === '"') { let s = ''; i++; while (i < line.length && line[i] !== '"') { if (line[i] === '\\' && '"\\$'.includes(line[i + 1])) i++; s += line[i++]; } if (i >= line.length) bad('unterminated quote'); cur += sub(s); has = true; }
      else if (/\s/.test(c)) push();
      else if (c === '>' || c === '|' || c === '<') { push(); if (line[i + 1] === c && c === '>') { out.push('\0>>'); i++; } else out.push('\0' + c); }
      else if (c === '$') { const m = /^\$(\w+|\{\w+\})/.exec(line.slice(i)); if (m) { cur += sub(m[0]); i += m[0].length - 1; } else cur += c; has = true; }
      else { if (c === '*' || c === '?') glob = true; cur += c; has = true; }
    }
    push();
    return out;
  }
  private glob(p: string): string[] {
    const i = p.lastIndexOf('/'), d = i >= 0 ? p.slice(0, i) || '/' : '.', pat = p.slice(i + 1);
    const re = new RegExp('^' + pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
    return this.children(this.path(d)).filter((c) => re.test(c) && (pat[0] === '.' || c[0] !== '.')).map((c) => (i >= 0 ? `${d === '/' ? '' : d}/${c}` : c));
  }

  exec(line: string, quiet = false): ShellResult {
    line = line.trim(); if (!line || line.startsWith('#')) return { out: '', ok: true };
    if (!quiet) this.history.push(line);
    let out = '', ok = true, extra: Partial<ShellResult> = {};
    const segs = this.splitOps(line);
    for (const [op, seg] of segs) {
      if ((op === '&&' && !ok) || (op === '||' && ok)) continue;
      try { const r = this.pipeline(seg); out += r.out; ok = true; extra = { ...extra, ...r.extra }; } catch (e) { if (!(e instanceof ShErr || e instanceof GitError)) throw e; out += e.message + '\n'; ok = false; }
      if (!quiet) for (const l of [...this.later]) if (ok && seg.trim().startsWith(l.on)) { this.later.splice(this.later.indexOf(l), 1); this.pipeline(l.cmd); }
    }
    out = out.replace(/\n$/, ''); this.last = out; if (!quiet) this.outputs += out + '\n';
    return { out, ok, ...extra };
  }
  private splitOps(line: string): [string, string][] {
    const o: [string, string][] = []; let q = '', cur = '', op = ';';
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (q) { if (c === q) q = ''; cur += c; } else if (c === '"' || c === "'") { q = c; cur += c; }
      else if (line.startsWith('&&', i) || line.startsWith('||', i)) { o.push([op, cur]); op = line.slice(i, i + 2); cur = ''; i++; }
      else if (c === ';') { o.push([op, cur]); op = ';'; cur = ''; } else cur += c;
    }
    o.push([op, cur]); return o.filter((x) => x[1].trim());
  }
  private pipeline(seg: string): { out: string; extra: Partial<ShellResult> } {
    const cmds: string[][] = [[]]; for (const t of this.tokens(seg)) if (t === '\0|') cmds.push([]); else cmds[cmds.length - 1].push(t);
    let data = '', extra: Partial<ShellResult> = {};
    cmds.forEach((c, i) => {
      let to: string | undefined, app = false; const a: string[] = [];
      for (let k = 0; k < c.length; k++) if (c[k] === '\0>' || c[k] === '\0>>') { app = c[k] === '\0>>'; to = c[++k] ?? bad('syntax error near unexpected token `newline\''); } else if (c[k] === '\0<') data = this.read(c[++k], 'sh'); else a.push(c[k]);
      const m = /^(\w+)=(.*)$/.exec(a[0] ?? ''); if (m) { this.env[m[1]] = m[2]; a.shift(); if (!a.length) return; }
      const r = this.command(a[0], a.slice(1), i ? data : i === 0 && data ? data : undefined); if (typeof r !== 'string') { extra = r; data = r.out ?? ''; } else data = r;
      if (to !== undefined) { const p = this.path(to); this.write(to, (app ? this.files[p] ?? '' : '') + data); data = ''; }
    });
    return { out: data, extra };
  }

  private command(cmd: string, args: string[], stdin?: string): string | Partial<ShellResult> {
    const fl = new Set<string>(), pos: string[] = [];
    const valued: Record<string, string[]> = { head: ['n'], tail: ['n'], cut: ['d', 'f'], find: [] };
    const val: Record<string, string> = {};
    if (cmd !== 'git' && cmd !== 'echo' && cmd !== 'find') for (let i = 0; i < args.length; i++) { const x = args[i]; if (/^-[a-zA-Z0-9]/.test(x)) { const v = valued[cmd]?.find((k) => x[1] === k); if (v) val[v] = x.slice(2) || args[++i]; else if (/^-\d+$/.test(x) && valued[cmd]) val.n = x.slice(1); else for (const f of x.slice(1)) fl.add(f); } else pos.push(x); }
    const input = (p: string[]) => (p.length ? p.map((f) => this.read(f, cmd)).join('') : stdin ?? bad(`${cmd}: missing file operand`));
    const L = splitLines, J = (l: string[]) => (l.length ? l.join('\n') + '\n' : '');
    switch (cmd) {
      case undefined: case '': return '';
      case 'pwd': return this.cwd + '\n';
      case 'whoami': return 'you\n';
      case 'clear': return { out: '', clear: true };
      case 'cd': { const p = this.path(pos[0] ?? '~'); if (!this.dirs.has(p)) bad(`cd: ${pos[0]}: ${p in this.files ? 'Not a directory' : 'No such file or directory'}`); this.cwd = p; return ''; }
      case 'ls': {
        const show = (t: string) => { const p = this.path(t); if (p in this.files) return [t]; if (!this.dirs.has(p)) bad(`ls: cannot access '${t}': No such file or directory`); const c = this.children(p).filter((x) => fl.has('a') || x[0] !== '.'); return c.map((x) => { const f = `${p === '/' ? '' : p}/${x}`, d = this.dirs.has(f); return fl.has('l') ? `${this.modes[f] ?? (d ? 'drwxr-xr-x' : '-rw-r--r--')} you ${String(d ? 4096 : this.files[f].length).padStart(6)} ${x}` : x + (d ? '/' : ''); }); };
        return J((pos.length ? pos : ['.']).flatMap((t, _, all) => (all.length > 1 && this.dirs.has(this.path(t)) ? [`${t}:`, ...show(t)] : show(t))));
      }
      case 'cat': return input(pos);
      case 'echo': { const n = args[0] === '-n', e = args[0] === '-e'; const s = args.slice(n || e ? 1 : 0).join(' '); return (e ? s.replaceAll('\\n', '\n') : s) + (n ? '' : '\n'); }
      case 'printf': return (pos[0] ?? '').replaceAll('\\n', '\n').replace(/%s/g, () => pos.splice(1, 1)[0] ?? '');
      case 'write': this.mkdirp(this.path(pos[0]).replace(/\/[^/]*$/, '')); this.write(pos[0], (pos[1] ?? '').replaceAll('\\n', '\n').replace(/([^\n])$/, '$1\n')); return '';
      case 'edit': case 'nano': case 'vim': case 'code': { const p = this.path(pos[0] ?? bad(`${cmd}: which file?`)); if (this.dirs.has(p)) bad(`${cmd}: ${pos[0]} is a directory`); return { out: '', edit: p }; }
      case 'mkdir': for (const p of pos) { const a = this.path(p); if (this.dirs.has(a) && !fl.has('p')) bad(`mkdir: cannot create directory '${p}': File exists`); if (!fl.has('p') && !this.dirs.has(a.replace(/\/[^/]*$/, '') || '/')) bad(`mkdir: cannot create directory '${p}': No such file or directory`); this.mkdirp(a); } return '';
      case 'touch': for (const p of pos) if (!(this.path(p) in this.files)) this.write(p, ''); return '';
      case 'rm': for (const p of pos) { const a = this.path(p); if (a in this.files) delete this.files[a]; else if (this.dirs.has(a)) { if (!fl.has('r')) bad(`rm: cannot remove '${p}': Is a directory`); for (const f of this.under(a)) delete this.files[f]; for (const d of [...this.dirs]) if (d === a || d.startsWith(a + '/')) this.dirs.delete(d); } else if (!fl.has('f')) bad(`rm: cannot remove '${p}': No such file or directory`); } return '';
      case 'cp': case 'mv': {
        const dst = pos.pop() ?? bad(`${cmd}: missing file operand`), isDir = this.dirs.has(this.path(dst));
        for (const p of pos) { const a = this.path(p), to = isDir ? this.path(`${dst}/${a.split('/').pop()}`) : this.path(dst);
          if (a in this.files) { this.write(to, this.files[a]); if (cmd === 'mv' && a !== to) delete this.files[a]; }
          else if (this.dirs.has(a)) { if (cmd === 'cp' && !fl.has('r')) bad(`cp: -r not specified; omitting directory '${p}'`); this.mkdirp(to); for (const d of [...this.dirs]) if (d.startsWith(a + '/')) this.mkdirp(to + d.slice(a.length)); for (const f of this.under(a)) { this.files[to + f.slice(a.length)] = this.files[f]; if (cmd === 'mv') delete this.files[f]; } if (cmd === 'mv') for (const d of [...this.dirs]) if (d === a || d.startsWith(a + '/')) this.dirs.delete(d); }
          else bad(`${cmd}: cannot stat '${p}': No such file or directory`); } return '';
      }
      case 'grep': {
        const pat = pos.shift() ?? bad('usage: grep [options] pattern [file ...]'); let re: RegExp; try { re = new RegExp(pat, fl.has('i') ? 'i' : ''); } catch { return bad(`grep: invalid pattern: ${pat}`); }
        const rec = fl.has('r') || fl.has('R'), src: [string, string][] = pos.length || rec ? (pos.length ? pos : ['.']).flatMap((p) => { const a = this.path(p); return this.dirs.has(a) ? (rec ? this.under(a).filter((f) => !f.includes('/.git/')).map((f) => [this.rel(f), this.files[f]] as [string, string]) : bad(`grep: ${p}: Is a directory`)) : [[p, this.read(p, 'grep')] as [string, string]]; }) : [['', stdin ?? bad('grep: missing file operand')]];
        const many = src.length > 1 || rec, out: string[] = []; let any = false;
        for (const [n, s] of src) { const hit = L(s).map((l, i) => [i + 1, l] as [number, string]).filter(([, l]) => re.test(l) !== fl.has('v')); any ||= hit.length > 0; if (fl.has('l')) { if (hit.length) out.push(n); } else if (fl.has('c')) out.push((many ? n + ':' : '') + hit.length); else out.push(...hit.map(([i, l]) => (many ? n + ':' : '') + (fl.has('n') ? i + ':' : '') + l)); }
        if (!any && !fl.has('c')) bad(''); return J(out);
      }
      case 'find': { const root = args[0] && !args[0].startsWith('-') ? args[0] : '.', ni = args.indexOf('-name'), ti = args.indexOf('-type'), a = this.path(root); if (!this.dirs.has(a)) bad(`find: '${root}': No such file or directory`); const re = ni >= 0 ? new RegExp('^' + args[ni + 1].replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$') : /./; const all = [...(ti >= 0 && args[ti + 1] === 'd' ? [] : this.under(a)), ...(ti >= 0 && args[ti + 1] === 'f' ? [] : [...this.dirs].filter((d) => d === a || d.startsWith(a + '/')))].sort(); return J(all.filter((f) => re.test(f.split('/').pop()!)).map((f) => (f === a ? root : `${root}${f.slice(a === '/' ? 0 : a.length)}`))); }
      case 'wc': { const s = input(pos), l = s.split('\n').length - 1, w = s.split(/\s+/).filter(Boolean).length; const n = pos.length ? ' ' + pos.join(' ') : ''; return (fl.has('l') ? `${l}` : fl.has('w') ? `${w}` : fl.has('c') ? `${s.length}` : `${l} ${w} ${s.length}`) + n + '\n'; }
      case 'head': return J(L(input(pos)).slice(0, +(val.n ?? 10)));
      case 'tail': return J(L(input(pos)).slice(-(+(val.n ?? 10))));
      case 'sort': { let l = L(input(pos)); l.sort((a, b) => (fl.has('n') ? parseFloat(a.trim()) - parseFloat(b.trim()) || 0 : a < b ? -1 : a > b ? 1 : 0)); if (fl.has('r')) l.reverse(); if (fl.has('u')) l = [...new Set(l)]; return J(l); }
      case 'uniq': { const o: [number, string][] = []; for (const x of L(input(pos))) if (o.length && o[o.length - 1][1] === x) o[o.length - 1][0]++; else o.push([1, x]); return J((fl.has('d') ? o.filter((x) => x[0] > 1) : o).map(([n, x]) => (fl.has('c') ? `${String(n).padStart(7)} ${x}` : x))); }
      case 'cut': return J(L(input(pos)).map((l) => { const p = l.split(val.d ?? '\t'); return (val.f ?? '1').split(',').map((k) => p[+k - 1] ?? '').join(val.d ?? '\t'); }));
      case 'sed': { const m = /^s(.)(.*?)\1(.*?)\1(g?)$/.exec(pos.shift() ?? '') ?? bad("sed: only s/old/new/ is supported here"); const f = (s: string) => J(L(s).map((l) => l.replace(new RegExp(m[2], m[4]), m[3]))); if (fl.has('i')) { for (const p of pos) this.write(p, f(this.read(p, 'sed'))); return ''; } return f(input(pos)); }
      case 'chmod': for (const p of pos.slice(1)) { const a = this.path(p); if (!(a in this.files) && !this.dirs.has(a)) bad(`chmod: cannot access '${p}': No such file or directory`); this.modes[a] = /x/.test(pos[0]) || /^7/.test(pos[0]) ? '-rwxr-xr-x' : '-rw-------'; } return '';
      case 'export': { const m = /^(\w+)=(.*)$/.exec(pos[0] ?? ''); if (m) this.env[m[1]] = m[2]; return ''; }
      case 'env': return J(Object.entries(this.env).map(([k, v]) => `${k}=${v}`));
      case 'history': return J(this.history.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`));
      case 'help': return 'Files: pwd ls cd cat edit mkdir touch cp mv rm\nText: echo grep find wc head tail sort uniq cut sed\nOther: env export chmod history clear, pipes |, redirects > >>, && and ;\nGit: init clone status add commit log diff show branch switch merge rebase\n     cherry-pick revert reset restore stash fetch pull push remote reflog tag\n';
      case 'mate': return this.mate(pos);
      case 'later': this.later.push({ on: pos[0], cmd: pos[1] }); return '';
      case 'git': return this.git(args);
      default: if (cmd.startsWith('./')) { const p = this.path(cmd); if (!(p in this.files)) bad(`sh: ${cmd}: No such file or directory`); if (!this.modes[p]?.includes('x')) bad(`sh: ${cmd}: Permission denied`); return L(this.files[p]).filter((l) => l && !l.startsWith('#')).map((l) => this.pipeline(l).out).join(''); } return bad(`${cmd}: command not found. Type help to see what this terminal knows.`);
    }
  }

  private syncIn(): Git { const r = this.repo; if (!r || !(this.cwd + '/').startsWith(r.root + '/')) return bad('fatal: not a git repository (or any of the parent directories): .git'); for (const k of Object.keys(r.git.work)) delete r.git.work[k]; for (const f of this.under(r.root)) r.git.work[f.slice(r.root.length + 1)] = this.files[f]; return r.git; }
  private syncOut() { const r = this.repo; if (!r) return; for (const f of this.under(r.root)) if (!(f.slice(r.root.length + 1) in r.git.work)) delete this.files[f]; for (const [k, v] of Object.entries(r.git.work)) { const a = `${r.root}/${k}`; this.mkdirp(a.replace(/\/[^/]*$/, '')); this.files[a] = v; } }
  /** mate <name> <branch> <message> <file> <content>: a teammate commits straight to the shared remote. */
  private mate(a: string[]): string {
    const [who, branch, msg, file, content] = a, g = this.repo?.git ?? bad('no repo'); const r = (g.remote ??= new Store());
    const from = r.refs[branch] ?? r.refs.main, tree = from ? { ...r.get(from).tree } : {};
    if (content === '-') delete tree[file]; else tree[file] = content.replaceAll('\\n', '\n').replace(/([^\n])$/, '$1\n');
    r.refs[branch] = r.make(from ? [from] : [], tree, msg, who).id; this.notice.push(`${who} pushed “${msg}” to ${branch}.`); return '';
  }

  private git(argv: string[]): string {
    const [sub, ...rest] = argv; if (!sub) return 'usage: git <command>. Try: git status\n';
    if (sub === 'init') { if (this.repo) return `Reinitialized existing Git repository in ${this.repo.root}/.git/\n`; this.repo = { root: this.cwd, git: new Git({}) }; return `Initialized empty Git repository in ${this.cwd}/.git/\n`; }
    if (sub === 'clone') { const g = this.repo?.git; if (!g?.remote) return bad('fatal: repository not found'); const d = rest[1] ?? 'project', root = this.path(d); this.mkdirp(root); this.repo = { root, git: g }; g.fetch(); g.s.refs.main = g.remote.refs.main; g.upstream.main = 'origin/main'; g.setWork(g.headTree); this.syncOut(); return `Cloning into '${d}'...\ndone.\n`; }
    const g = this.syncIn();
    const has = (...f: string[]) => rest.some((x) => f.includes(x)), pos = rest.filter((x) => !x.startsWith('-')), after = (f: string) => { const i = rest.indexOf(f); return i >= 0 ? rest[i + 1] : undefined; };
    const need = () => g.tip ?? bad(`fatal: your current branch '${g.head}' does not have any commits yet`);
    const toRepo = (p: string) => { const a = this.path(p), r = this.repo!.root; return a === r ? '' : a.startsWith(r + '/') ? a.slice(r.length + 1) : bad(`fatal: ${p}: is outside repository`); };
    const match = (p: string, keys: string[]) => { const t = toRepo(p); return keys.filter((k) => t === '' || k === t || k.startsWith(t + '/')); };
    const patch = (a: Tree, b: Tree, only?: string[]) => [...new Set([...Object.keys(a), ...Object.keys(b)])].sort().filter((f) => a[f] !== b[f] && (!only?.length || only.some((o) => match(o, [f]).length))).map((f) => `diff --git a/${f} b/${f}\n${a[f] === undefined ? 'new file\n' : b[f] === undefined ? 'deleted file\n' : ''}${diffLines(a[f] ?? '', b[f] ?? '').join('\n')}`).join('\n');
    const nl = (s: string) => (s ? s + '\n' : '');
    const names = () => { const m = new Map<string, string[]>(); const add = (id: string, n: string) => m.set(id, [...(m.get(id) ?? []), n]); if (g.tip) add(g.tip, g.detached ? 'HEAD' : `HEAD -> ${g.head}`); for (const [b, id] of Object.entries(g.s.refs)) if (b !== g.head || g.detached) add(id, b); for (const [b, id] of Object.entries(g.tracking)) add(id, b); return m; };
    const out = ((): string => {
      switch (sub) {
        case 'status': {
          const s = g.status(), o = [g.detached ? (g.op?.kind === 'rebase' ? `interactive rebase in progress; onto ${g.detached}` : `HEAD detached at ${g.detached}`) : `On branch ${g.head}`];
          const up = g.upstream[g.head], ut = up && g.tracking[up]; if (ut && g.tip && !g.detached) { const a = [...g.s.ancestors(g.tip)].filter((x) => !g.s.ancestors(ut).has(x)).length, b = [...g.s.ancestors(ut)].filter((x) => !g.s.ancestors(g.tip!).has(x)).length; o.push(a && b ? `Your branch and '${up}' have diverged,\nand have ${a} and ${b} different commits each, respectively.` : a ? `Your branch is ahead of '${up}' by ${a} commit${a > 1 ? 's' : ''}.` : b ? `Your branch is behind '${up}' by ${b} commit${b > 1 ? 's' : ''}, and can be fast-forwarded.` : `Your branch is up to date with '${up}'.`); }
          if (!g.tip) o.push('\nNo commits yet');
          if (g.op && !g.conflicts.size && g.op.kind === 'merge') o.push('All conflicts fixed but you are still merging.\n  (use "git commit" to conclude merge)');
          if (g.conflicts.size) o.push(`\nUnmerged paths:\n  (use "git add <file>..." to mark resolution)\n${[...g.conflicts].map((f) => `\tboth modified:   ${f}`).join('\n')}`);
          if (s.staged.length) o.push(`\nChanges to be committed:\n  (use "git restore --staged <file>..." to unstage)\n${s.staged.map((x) => '\t' + x).join('\n')}`);
          if (s.changed.length) o.push(`\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n${s.changed.map((x) => '\t' + x).join('\n')}`);
          if (s.untracked.length) o.push(`\nUntracked files:\n  (use "git add <file>..." to include in what will be committed)\n${s.untracked.map((x) => '\t' + x).join('\n')}`);
          if (s.clean && !s.untracked.length) o.push('nothing to commit, working tree clean'); return o.join('\n');
        }
        case 'add': { const ps = has('-A', '--all') ? [this.repo!.root] : pos; if (!ps.length) bad('Nothing specified, nothing added.'); for (const p of ps) { const keys = match(p, [...new Set([...Object.keys(g.work), ...Object.keys(g.index)])]).filter((k) => k in g.index || !g.ignored(k)); if (!keys.length && toRepo(p) !== '') bad(`fatal: pathspec '${p}' did not match any files`); for (const k of keys) { if (g.work[k] === undefined) delete g.index[k]; else g.index[k] = g.work[k]; g.conflicts.delete(k); } } return ''; }
        case 'commit': { const all = rest.some((x) => /^-a?m$|^-am$|^-a$/.test(x) && x.includes('a')); if (all) for (const k of Object.keys(g.index)) { if (g.work[k] === undefined) delete g.index[k]; else g.index[k] = g.work[k]; } const am = has('--amend'); const msg = after('-m') ?? after('-am') ?? (am ? g.s.get(need()).msg : g.op?.msg) ?? bad('Aborting commit: no message. Use git commit -m "what changed"'); if (!msg.trim()) bad('Aborting commit due to empty commit message.'); const c = g.commit(msg, am); return `[${g.head} ${c.id}] ${msg}`; }
        case 'log': { const start = pos.filter((p) => !/^\d+$/.test(p)).map((p) => g.resolve(p)); const ids = new Set((has('--all') ? [...Object.values(g.s.refs), ...Object.values(g.tracking), ...(g.tip ? [g.tip] : [])] : start.length ? start : [need()]).flatMap((x) => [...g.s.ancestors(x)])); let cs = [...ids].map((x) => g.s.get(x)).sort((a, b) => b.n - a.n); const n = rest.find((x) => /^-\d+$/.test(x)) ?? (after('-n') && `-${after('-n')}`); if (n) cs = cs.slice(0, +n.slice(1)); const nm = names(), dec = (c: { id: string }) => (nm.has(c.id) ? ` (${nm.get(c.id)!.join(', ')})` : ''); return cs.map((c) => (has('--oneline', '--graph') ? `${has('--graph') ? (c.parents.length > 1 ? '*   ' : '* ') : ''}${c.id}${dec(c)} ${c.msg}` : `commit ${c.id}${dec(c)}\nAuthor: ${c.author}\n\n    ${c.msg}\n`)).join('\n'); }
        case 'show': { const c = g.s.get(g.resolve(pos[0] ?? 'HEAD')); return `commit ${c.id}\nAuthor: ${c.author}\n\n    ${c.msg}\n\n${patch(c.parents[0] ? g.s.get(c.parents[0]).tree : {}, c.tree)}`; }
        case 'diff': if (has('--staged', '--cached')) return patch(g.headTree, g.index, pos); if (pos[0]?.includes('..')) { const [a, b] = pos[0].split(/\.{2,3}/); return patch(g.s.get(g.resolve(a)).tree, g.s.get(g.resolve(b || 'HEAD')).tree); } if (pos.length === 2 && !(pos[0] in g.work)) return patch(g.s.get(g.resolve(pos[0])).tree, g.s.get(g.resolve(pos[1])).tree); if (pos[0] && (pos[0] in g.s.refs || pos[0] in g.tracking || pos[0] === 'HEAD')) return patch(g.s.get(g.resolve(pos[0])).tree, Object.fromEntries(Object.entries(g.work).filter(([k]) => k in g.index))); return patch(g.index, Object.fromEntries(Object.entries(g.work).filter(([k]) => k in g.index)), pos);
        case 'branch': { const d = after('-d') ?? after('-D'); if (d) { const id = g.s.refs[d] ?? bad(`error: branch '${d}' not found`); if (d === g.head) bad(`error: cannot delete branch '${d}' used by worktree`); if (has('-d') && !g.s.ancestors(need()).has(id)) bad(`error: the branch '${d}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D ${d}'.`); delete g.s.refs[d]; return `Deleted branch ${d} (was ${id}).`; } if (pos[0]) { if (g.s.refs[pos[0]]) bad(`fatal: a branch named '${pos[0]}' already exists`); g.s.refs[pos[0]] = pos[1] ? g.resolve(pos[1]) : need(); return ''; } return [...(has('-r') ? [] : Object.keys(g.s.refs).sort().map((b) => `${b === g.head && !g.detached ? '*' : ' '} ${b}`)), ...(has('-a', '-r') ? Object.keys(g.tracking).map((b) => `  remotes/${b}`) : [])].join('\n'); }
        case 'switch': case 'checkout': {
          const mk = after('-c') ?? after('-b');
          if (sub === 'checkout' && has('--')) { for (const p of rest.slice(rest.indexOf('--') + 1)) for (const k of match(p, Object.keys(g.index))) g.work[k] = g.index[k]; return ''; }
          if (mk) { if (g.s.refs[mk]) bad(`fatal: a branch named '${mk}' already exists`); const from = pos.filter((p) => p !== mk)[0]; if (from) { g.dirtyCheck('switch'); g.s.refs[mk] = g.resolve(from); g.setWork(g.s.get(g.s.refs[mk]).tree); } else if (g.tip) g.s.refs[mk] = g.tip; g.head = mk; g.detached = undefined; return `Switched to a new branch '${mk}'`; }
          const b = pos[0] ?? bad('fatal: missing branch or commit argument'); if (g.op) bad(`fatal: cannot switch branch while ${g.op.kind === 'merge' ? 'merging' : 'rebasing'}`);
          if (!g.s.refs[b] && g.tracking[`origin/${b}`]) { g.s.refs[b] = g.tracking[`origin/${b}`]; g.upstream[b] = `origin/${b}`; }
          if (!g.s.refs[b] && sub === 'switch' && !has('--detach')) bad(`fatal: invalid reference: ${b}`);
          const id = g.s.refs[b] ?? g.resolve(b), target = g.s.get(id).tree, H = g.headTree; const st = g.status(), touched = [...new Set([...Object.keys(g.index), ...Object.keys(g.work)])].filter((f) => (g.work[f] !== H[f] || g.index[f] !== H[f]) && f in { ...g.index, ...target });
          if (touched.some((f) => H[f] !== target[f])) bad(`error: Your local changes to the following files would be overwritten by checkout:\n${touched.filter((f) => H[f] !== target[f]).map((f) => '\t' + f).join('\n')}\nPlease commit your changes or stash them before you switch branches.`);
          const keepW = Object.fromEntries(touched.map((f) => [f, g.work[f]])), keepI = Object.fromEntries(touched.map((f) => [f, g.index[f]])); g.setWork(target); for (const f of touched) { if (keepW[f] !== undefined) g.work[f] = keepW[f]; if (keepI[f] !== undefined) g.index[f] = keepI[f]; } void st;
          if (g.s.refs[b]) { g.head = b; g.detached = undefined; g.reflog.unshift({ id, what: `checkout: moving to ${b}` }); return `Switched to branch '${b}'`; } g.detached = id; return `Note: switching to '${b}'.\nYou are in 'detached HEAD' state.`;
        }
        case 'merge': if (has('--abort')) { g.abort(); return ''; } if (has('--continue')) { const c = g.commit(g.op?.msg ?? bad('fatal: There is no merge in progress')); return `[${g.head} ${c.id}] ${c.msg}`; } need(); return g.merge(pos[0] ?? bad('fatal: No branch named.'), has('--no-ff'));
        case 'rebase': if (has('--abort')) { g.abort(); return ''; } if (has('--continue')) { if (g.op?.kind !== 'rebase') bad('fatal: No rebase in progress?'); return g.continueRebase(); } need(); return g.rebase(pos[0] ?? bad('fatal: which branch?'));
        case 'cherry-pick': case 'revert': { if (has('--abort')) { g.abort(); return ''; } if (has('--continue')) { const c = g.commit(g.op?.msg ?? bad('error: nothing in progress')); return `[${g.head} ${c.id}] ${c.msg}`; } g.dirtyCheck(sub); const c = g.s.get(g.resolve(pos[0])); const rv = sub === 'revert', msg = rv ? `Revert "${c.msg}"` : c.msg; g.op = { kind: sub, orig: need(), msg }; const b = g.pick(c, rv); if (b.length) return `${b.map((f) => `CONFLICT (content): Merge conflict in ${f}`).join('\n')}\nerror: could not ${rv ? 'revert' : 'apply'} ${c.id}... ${c.msg}`; const n = g.commit(msg, false, sub); return `[${g.head} ${n.id}] ${msg}`; }
        case 'reset': { const mode = has('--soft') ? 'soft' : has('--hard') ? 'hard' : 'mixed'; if (pos.length && mode === 'mixed' && (pos[0] in g.work || pos[0] in g.index)) { for (const p of pos) { const H = g.headTree; if (H[p] === undefined) delete g.index[p]; else g.index[p] = H[p]; } return ''; } const id = g.resolve(pos[0] ?? 'HEAD'), t = g.s.get(id).tree; if (mode === 'hard') { g.op = undefined; g.conflicts.clear(); for (const k of Object.keys(g.headTree)) if (!(k in t)) delete g.work[k]; g.setWork(t); } g.move(id, `reset: moving to ${pos[0] ?? 'HEAD'}`); if (mode === 'mixed') g.index = { ...t }; return mode === 'hard' ? `HEAD is now at ${id} ${g.s.get(id).msg}` : ''; }
        case 'restore': { const src = after('--source'); const ps = pos.filter((p) => p !== src); if (!ps.length) bad('fatal: you must specify path(s) to restore'); const from = src ? g.s.get(g.resolve(src)).tree : has('--staged') ? g.headTree : g.index; for (const p of ps) { const ks = match(p, [...new Set([...Object.keys(from), ...Object.keys(g.index)])]); if (!ks.length) bad(`error: pathspec '${p}' did not match any file(s) known to git`); for (const k of ks) { const dst = has('--staged') ? g.index : g.work; if (from[k] === undefined) delete dst[k]; else dst[k] = from[k]; } } return ''; }
        case 'stash': { const a = pos[0] ?? 'push'; if (a === 'list') return g.stash.map((s, i) => `stash@{${i}}: ${s.msg}`).join('\n'); if (a === 'pop' || a === 'apply') { const s = g.stash[0] ?? bad('No stash entries found.'); const b = g.applyMerge(g.s.get(s.base).tree, { ...g.headTree }, s.work, 'Updated upstream', 'Stashed changes'); const keep = { ...g.index }; g.index = { ...g.headTree }; void keep; if (!b.length && a === 'pop') g.stash.shift(); return b.length ? b.map((f) => `CONFLICT (content): Merge conflict in ${f}`).join('\n') + '\nThe stash entry is kept in case you need it again.' : 'Restored your stashed changes.'; } if (a === 'drop') { g.stash.shift(); return ''; } const s = g.status(); if (s.clean) return 'No local changes to save'; const w = Object.fromEntries(Object.entries(g.work).filter(([k]) => k in g.index)); g.stash.unshift({ work: w, index: { ...g.index }, base: need(), msg: `WIP on ${g.head}: ${g.tip} ${g.s.get(g.tip!).msg}` }); g.setWork(g.headTree); for (const k of Object.keys(w)) if (!(k in g.headTree)) delete g.work[k]; return `Saved working directory and index state ${g.stash[0].msg}`; }
        case 'remote': if (pos[0] === 'add') { g.remote ??= new Store(); return ''; } return g.remote ? (has('-v') ? 'origin  git@example.com:team/project.git (fetch)\norigin  git@example.com:team/project.git (push)' : 'origin') : '';
        case 'fetch': { const f = g.fetch(); return f.length ? `From origin\n${f.join('\n')}` : ''; }
        case 'pull': { const f = g.fetch(), b = pos[1] ?? (g.upstream[g.head] ?? bad(`There is no tracking information for the current branch.\nTry: git push -u origin ${g.head}`)).replace('origin/', ''); const t = `origin/${b}`; const r = has('--rebase') ? g.rebase(t) : (() => { if (!has('--no-rebase') && !g.s.ancestors(g.tracking[t]).has(g.tip!) && !g.s.ancestors(g.tip!).has(g.tracking[t])) return bad('hint: You have divergent branches and need to specify how to reconcile them.\nhint:   git pull --no-rebase  # merge\nhint:   git pull --rebase     # replay your commits on top\nfatal: Need to specify how to reconcile divergent branches.'); return g.merge(t); })(); return (f.length ? `From origin\n${f.join('\n')}\n` : '') + r; }
        case 'push': { const b = pos[1] ?? g.head; if (!pos.length && !g.upstream[g.head]) bad(`fatal: The current branch ${g.head} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream origin ${g.head}`); const r = g.push(b, has('--force', '-f', '--force-with-lease')); if (has('-u', '--set-upstream')) g.upstream[b] = `origin/${b}`; return r; }
        case 'reflog': return g.reflog.map((r, i) => `${r.id} HEAD@{${i}}: ${r.what}`).join('\n');
        case 'tag': if (pos[0]) { g.s.refs[pos[0]] = need(); return ''; } return '';
        case 'config': return '';
        default: return bad(`git: '${sub}' is not a git command this lab knows. Type help for the list.`);
      }
    })();
    this.syncOut();
    return nl(out);
  }

  /** Goal checks used by missions, for example: `file notes.txt has milk`, `log main has Fix`, `clean`. */
  check(expr: string): boolean {
    const not = expr.startsWith('not '); if (not) return !this.check(expr.slice(4));
    /* A name with spaces goes in quotes: file "my notes.txt" has milk */
    const [k, ...r] = (expr.match(/"[^"]*"|\S+/g) ?? []).map((x, i, all) => (i === 1 && /^(file|dir)$/.test(all[0]) ? x.replace(/^"(.*)"$/, '$1') : x)), g = this.repo?.git; if (g) this.syncIn();
    const tail = (n: number) => r.slice(n).join(' ');
    const logOf = (s: Store | undefined, b: string) => (s?.refs[b] ? s.log(s.refs[b]) : []);
    switch (k) {
      case 'file': { const f = this.files[this.path(r[0].startsWith('/') || r[0].startsWith('~') ? r[0] : `/home/you/${r[0]}`)]; return f !== undefined && (r[1] === 'has' ? f.includes(tail(2)) : r[1] === 'is' ? f.trim() === tail(2).replaceAll('\\n', '\n') : true); }
      case 'dir': return this.dirs.has(this.path(`/home/you/${r[0]}`));
      case 'cwd': return this.cwd === this.path(r[0]);
      case 'ran': return this.history.some((h) => h.includes(r.join(' ')));
      case 'printed': return this.outputs.includes(r.join(' ').replaceAll('\\n', '\n'));
      case 'last': return this.last.trim() === r.join(' ').replaceAll('\\n', '\n');
      case 'repo': return !!g;
      case 'branch': return !!g && !g.detached && g.head === r[0];
      case 'exists': return !!g?.s.refs[r[0]];
      case 'clean': return !!g && g.status().clean && !g.op && !g.status().untracked.length;
      case 'idle': return !!g && !g.op && !g.conflicts.size;
      case 'tracked': return !!g && r[0] in g.headTree;
      case 'commits': return logOf(g?.s, r[0]).length >= +r[1];
      case 'log': return logOf(g?.s, r[0]).some((c) => c.msg.includes(tail(2)));
      case 'remotelog': return logOf(g?.remote, r[0]).some((c) => c.msg.includes(tail(2)));
      case 'merged': return !!g && !!g.s.refs[r[0]] && !!g.s.refs[r[1]] && g.s.ancestors(g.s.refs[r[1]]).has(g.s.refs[r[0]]);
      case 'linear': return logOf(g?.s, r[0]).length > 0 && logOf(g?.s, r[0]).every((c) => c.parents.length < 2);
      case 'synced': return !!g && !!g.s.refs[r[0]] && g.s.refs[r[0]] === g.remote?.refs[r[0]];
      case 'stash': return (g?.stash.length ?? 0) >= +r[0];
      case 'env': return this.env[r[0]] === tail(1);
      default: throw new Error(`unknown check: ${expr}`);
    }
  }
}
