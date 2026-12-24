import { beforeAll, describe, expect, it } from 'vitest';
import { makeRunners } from '../src/run/runners.ts';
import { nodeAssets } from '../scripts/node-assets.ts';
import { starter } from '../src/run/harness.ts';
import { parseSig } from '../src/engine/parse.ts';
import type { Lang, ProblemCase } from '../src/engine/types.ts';

let R: ReturnType<typeof makeRunners>;
beforeAll(() => { R = makeRunners(nodeAssets); });
const T = 120_000;

describe('plain programs', () => {
  const hello: [Lang, string, string][] = [
    ['py', 'xs = [3, 1, 2]\nprint(sorted(xs), "ok")', '[1, 2, 3] ok'],
    ['js', 'const xs = [3, 1, 2];\nconsole.log(xs.sort(), "ok", { a: 1 });\nawait sleep(5);\nconsole.log(new Map([["k", 1]]))', '[ 1, 2, 3 ] ok { a: 1 }\nMap(1) { "k" => 1 }'],
    ['ts', 'const f = <T,>(x: T): T => x;\nconsole.log(f<number>(4));', '4'],
    ['go', 'package main\n\nimport "fmt"\n\nfunc main() {\n\tch := make(chan int)\n\tgo func() { ch <- 42 }()\n\tfmt.Println(<-ch)\n}', '42\n'],
    ['cpp', '#include <iostream>\nint main() {\n  std::cout << "hi " << 7 / 2 << "\\n";\n}', 'hi 3\n'],
  ];
  it.each(hello)('%s prints', async (lang, code, want) => { const r = await R[lang].run({ lang, code }); expect(r.error).toBeUndefined(); expect(r.stdout.trim()).toBe(want.trim()); }, T);
});

describe('errors point at the learner\'s line', () => {
  const bad: [Lang, string, number, RegExp][] = [
    ['py', 'x = 1\nprint(y)', 2, /NameError/], ['py', 'x = 1\nif x\n  pass', 2, /SyntaxError/],
    ['js', 'const a = 1;\nnull.foo;', 2, /TypeError/], ['js', 'const a = 1;\nconst b = ;', 2, /SyntaxError/],
    ['ts', 'const a: number = 1;\nconst b: string = a;', 2, /not assignable/],
    ['go', 'package main\n\nfunc main() {\n\tx := 3\n}', 4, /declared and not used/],
    ['go', 'package main\n\nfunc main() {\n\tvar m map[string]int\n\tm["a"] = 1\n}', 5, /nil map/],
    ['cpp', 'int main() {\n  int x = "hi";\n}', 2, /cannot initialize/],
  ];
  it.each(bad)('%s: %s', async (lang, code, line, re) => { const r = await R[lang].run({ lang, code }); expect(r.error?.message).toMatch(re); expect(r.error?.line).toBe(line); }, T);
});

describe('checks see right and wrong answers', () => {
  const ex: [Lang, string, string, string][] = [
    ['py', 'def add(a, b):\n    return a + b', 'def add(a, b):\n    return a - b', 'check("2 + 3", add(2, 3), 5)'],
    ['js', 'const add = (a, b) => a + b;', 'const add = (a, b) => a - b;', 'check("2 + 3", add(2, 3), 5);'],
    ['ts', 'const add = (a: number, b: number) => a + b;', 'const add = (a: number, b: number) => a - b;', 'check("2 + 3", add(2, 3), 5);'],
    ['go', 'package main\n\nfunc add(a, b int) int { return a + b }', 'package main\n\nfunc add(a, b int) int { return a - b }', 'check("2 + 3", add(2, 3), 5)'],
    ['cpp', 'int add(int a, int b) { return a + b; }', 'int add(int a, int b) { return a - b; }', 'check("2 + 3", add(2, 3), 5);'],
  ];
  it.each(ex)('%s', async (lang, good, bad, tests) => {
    const g = await R[lang].run({ lang, code: good, tests }); expect(g.error).toBeUndefined(); expect(g.checks).toMatchObject([{ label: '2 + 3', ok: true }]);
    const b = await R[lang].run({ lang, code: bad, tests }); expect(b.checks).toMatchObject([{ ok: false }]);
  }, T);
  it('sql compares rows, on two datasets', async () => {
    const seed = "create table t(a int); insert into t values (1),(2),(3);", seed2 = 'create table t(a int); insert into t values (9);';
    const tests = JSON.stringify({ solution: 'select a from t where a > 1', seed2 });
    expect((await R.sql.run({ lang: 'sql', code: 'select a from t where a >= 2', seed, tests })).checks.every((c) => c.ok)).toBe(true);
    expect((await R.sql.run({ lang: 'sql', code: 'select 2 union select 3', seed, tests })).checks.map((c) => c.ok)).toEqual([true, false]);
  }, T);
});

describe('the problem judge carries every type through every language', () => {
  const sig = parseSig('mix(xs:int[], names:str[], grid:int[][], head:List, root:Tree, f:float, b:bool)->str[]');
  const cases: ProblemCase[] = [{ in: [[1, 2], ['a b', 'é:"\n'], [[1], []], [4, 5], [1, null, 3], 2.5, true], out: ['a b', 'é:"\n', '12'] }];
  const sol: Partial<Record<Lang, string>> = {
    py: 'def mix(xs, names, grid, head, root, f, b):\n    return names + [str(sum(xs) + len(grid) + head.next.val + root.right.val - (1 if b else 0) + int(f) - 2)]',
    js: 'function mix(xs, names, grid, head, root, f, b) { return [...names, String(xs[0] + xs[1] + grid.length + head.next.val + root.right.val - (b ? 1 : 0) + Math.floor(f) - 2)]; }',
    ts: 'function mix(xs: number[], names: string[], grid: number[][], head: ListNode | null, root: TreeNode | null, f: number, b: boolean): string[] { return [...names, String(xs[0] + xs[1] + grid.length + head!.next!.val + root!.right!.val - (b ? 1 : 0) + Math.floor(f) - 2)]; }',
    go: 'package main\n\nimport "strconv"\n\nfunc mix(xs []int, names []string, grid [][]int, head *ListNode, root *TreeNode, f float64, b bool) []string {\n\tk := 0\n\tif b {\n\t\tk = 1\n\t}\n\treturn append(names, strconv.Itoa(xs[0]+xs[1]+len(grid)+head.Next.Val+root.Right.Val-k+int(f)-2))\n}',
    cpp: 'vector<string> mix(vector<int>& xs, vector<string>& names, vector<vector<int>>& grid, ListNode* head, TreeNode* root, double f, bool b) { names.push_back(to_string(xs[0] + xs[1] + (int)grid.size() + head->next->val + root->right->val - (b ? 1 : 0) + (int)f - 2)); return names; }',
  };
  it.each(Object.entries(sol) as [Lang, string][])('%s', async (lang, code) => { const r = await R[lang].run({ lang, code, problem: { sig, cmp: 'exact', cases } }); expect(r.error).toBeUndefined(); expect(r.cases).toMatchObject([{ i: 0, ok: true }]); }, T);

  const cls = parseSig('class Bag(cap:int); put(k:int, v:int); get(k:int)->int');
  const cc: ProblemCase[] = [{ in: [['Bag', 2], ['put', 1, 5], ['get', 1], ['get', 9]], out: [null, 5, -1] }];
  const csol: Partial<Record<Lang, string>> = {
    py: 'class Bag:\n    def __init__(self, cap): self.d = {}\n    def put(self, k, v): self.d[k] = v\n    def get(self, k): return self.d.get(k, -1)',
    js: 'class Bag { constructor(cap) { this.d = new Map(); } put(k, v) { this.d.set(k, v); } get(k) { return this.d.get(k) ?? -1; } }',
    go: 'package main\n\ntype Bag struct{ d map[int]int }\n\nfunc NewBag(cap int) *Bag { return &Bag{map[int]int{}} }\nfunc (b *Bag) Put(k, v int) { b.d[k] = v }\nfunc (b *Bag) Get(k int) int {\n\tif v, ok := b.d[k]; ok {\n\t\treturn v\n\t}\n\treturn -1\n}',
    cpp: 'class Bag { map<int,int> d; public: Bag(int cap) {} void put(int k, int v) { d[k] = v; } int get(int k) { return d.count(k) ? d[k] : -1; } };',
  };
  it.each(Object.entries(csol) as [Lang, string][])('class in %s', async (lang, code) => { const r = await R[lang].run({ lang, code, problem: { sig: cls, cmp: 'exact', cases: cc } }); expect(r.error).toBeUndefined(); expect(r.cases).toMatchObject([{ ok: true }]); }, T);

  it.each(['py', 'js', 'ts', 'go', 'cpp'] as Lang[])('the generated %s starter is valid code that does not pass', async (lang) => {
    for (const s of [sig, cls]) { const r = await R[lang].run({ lang, code: starter(s, lang), problem: { sig: s, cmp: 'exact', cases: s === sig ? cases : cc } }); expect(r.error?.kind).not.toBe('compile'); expect(r.cases?.every((c) => c.ok) ?? false).toBe(false); }
  }, T);
});

it('traces Python line by line with variables', async () => {
  const r = await R.py.run({ lang: 'py', code: 'total = 0\nfor x in [2, 3]:\n    total += x\nprint(total)', trace: true });
  expect(r.trace!.map((f) => f.line)).toEqual([1, 2, 3, 2, 3, 2, 4, 4]);
  expect(r.trace!.at(-1)!.vars).toContainEqual(['total', { k: 'v', s: '5' }]);
}, T);
