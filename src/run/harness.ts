import type { ClassSig, FnSig, Lang, ProblemCase, Sig, SigType } from '../engine/types.ts';

const elem = (t: SigType) => t.slice(0, -2) as SigType;
const isArr = (t: SigType) => t.endsWith('[]');

export const cppType = (t: SigType): string => isArr(t) ? `vector<${cppType(elem(t))}>` : ({ int: 'int', float: 'double', bool: 'bool', str: 'string', void: 'void', List: 'ListNode*', Tree: 'TreeNode*' } as Record<string, string>)[t];
export const goType = (t: SigType): string => isArr(t) ? `[]${goType(elem(t))}` : ({ int: 'int', float: 'float64', bool: 'bool', str: 'string', void: '', List: '*ListNode', Tree: '*TreeNode' } as Record<string, string>)[t];
export const pyType = (t: SigType): string => isArr(t) ? `list[${pyType(elem(t))}]` : ({ int: 'int', float: 'float', bool: 'bool', str: 'str', void: 'None', List: 'ListNode | None', Tree: 'TreeNode | None' } as Record<string, string>)[t];
export const tsType = (t: SigType): string => isArr(t) ? `${tsType(elem(t))}[]` : ({ int: 'number', float: 'number', bool: 'boolean', str: 'string', void: 'void', List: 'ListNode | null', Tree: 'TreeNode | null' } as Record<string, string>)[t];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const goZero = (t: SigType) => isArr(t) || t === 'List' || t === 'Tree' ? 'nil' : ({ int: '0', float: '0', bool: 'false', str: '""' } as Record<string, string>)[t];

/** The stub a learner starts from, generated from the signature so every language always matches the judge. */
export function starter(sig: Sig, lang: Lang): string {
  if (sig.kind === 'fn') {
    const a = sig.args;
    if (lang === 'py') return `def ${sig.name}(${a.map((x) => `${x.name}: ${pyType(x.type)}`).join(', ')}) -> ${pyType(sig.ret)}:\n    # Your code here\n    pass\n`;
    if (lang === 'js') return `function ${sig.name}(${a.map((x) => x.name).join(', ')}) {\n  // Your code here\n}\n`;
    if (lang === 'ts') return `function ${sig.name}(${a.map((x) => `${x.name}: ${tsType(x.type)}`).join(', ')}): ${tsType(sig.ret)} {\n  // Your code here\n  throw new Error("not written yet");\n}\n`;
    if (lang === 'go') return `package main\n\nfunc ${sig.name}(${a.map((x) => `${x.name} ${goType(x.type)}`).join(', ')}) ${goType(sig.ret)} {\n\t// Your code here\n\treturn ${goZero(sig.ret)}\n}\n`;
    return `${cppType(sig.ret)} ${sig.name}(${a.map((x) => `${cppType(x.type)}${isArr(x.type) || x.type === 'str' ? '&' : ''} ${x.name}`).join(', ')}) {\n    // Your code here\n    return {};\n}\n`;
  }
  const c = sig;
  if (lang === 'py') return `class ${c.name}:\n    def __init__(self${c.ctor.map((x) => `, ${x.name}: ${pyType(x.type)}`).join('')}):\n        pass\n` + c.methods.map((m) => `\n    def ${m.name}(self${m.args.map((x) => `, ${x.name}: ${pyType(x.type)}`).join('')}) -> ${pyType(m.ret)}:\n        pass\n`).join('');
  if (lang === 'js') return `class ${c.name} {\n  constructor(${c.ctor.map((x) => x.name).join(', ')}) {\n  }\n${c.methods.map((m) => `\n  ${m.name}(${m.args.map((x) => x.name).join(', ')}) {\n  }\n`).join('')}}\n`;
  if (lang === 'ts') return `class ${c.name} {\n  constructor(${c.ctor.map((x) => `${x.name}: ${tsType(x.type)}`).join(', ')}) {\n  }\n${c.methods.map((m) => `\n  ${m.name}(${m.args.map((x) => `${x.name}: ${tsType(x.type)}`).join(', ')}): ${tsType(m.ret)} {\n    throw new Error("not written yet");\n  }\n`).join('')}}\n`;
  if (lang === 'go') return `package main\n\ntype ${c.name} struct {\n}\n\nfunc New${c.name}(${c.ctor.map((x) => `${x.name} ${goType(x.type)}`).join(', ')}) *${c.name} {\n\treturn &${c.name}{}\n}\n${c.methods.map((m) => `\nfunc (c *${c.name}) ${cap(m.name)}(${m.args.map((x) => `${x.name} ${goType(x.type)}`).join(', ')}) ${goType(m.ret)}${m.ret === 'void' ? '' : ' '}{\n${m.ret === 'void' ? '' : `\treturn ${goZero(m.ret)}\n`}}\n`).join('')}`;
  return `class ${c.name} {\npublic:\n    ${c.name}(${c.ctor.map((x) => `${cppType(x.type)} ${x.name}`).join(', ')}) {\n    }\n${c.methods.map((m) => `\n    ${cppType(m.ret)} ${m.name}(${m.args.map((x) => `${cppType(x.type)} ${x.name}`).join(', ')}) {\n${m.ret === 'void' ? '' : '        return {};\n'}    }\n`).join('')}};\n`;
}

/** Flat text encoding of the inputs for the compiled languages: arrays are "count items", strings are "bytes:text". */
function enc(v: unknown, t: SigType): string {
  if (isArr(t)) return `${(v as unknown[]).length} ${(v as unknown[]).map((x) => enc(x, elem(t))).join(' ')}`;
  if (t === 'str') { const s = v as string; return `${new TextEncoder().encode(s).length}:${s}`; }
  if (t === 'bool') return v ? '1' : '0';
  if (t === 'List') return enc(v, 'int[]');
  if (t === 'Tree') return `${(v as unknown[]).length} ${(v as (number | null)[]).map((x) => (x === null ? 'n' : x)).join(' ')}`;
  return String(v);
}
export function stdinFor(sig: Sig, cases: ProblemCase[]): string {
  if (sig.kind === 'fn') return cases.map((c) => sig.args.map((a, i) => enc(c.in[i], a.type)).join(' ')).join('\n') + '\n';
  return cases.map((c) => {
    const [ctor, ...ops] = c.in as [string, ...unknown[]][];
    return `${sig.ctor.map((a, i) => enc(ctor[i + 1], a.type)).join(' ')} ${ops.length} ${ops.map((o) => { const k = sig.methods.findIndex((m) => m.name === o[0]); return `${k} ${sig.methods[k].args.map((a, i) => enc(o[i + 1], a.type)).join(' ')}`; }).join(' ')}`;
  }).join('\n') + '\n';
}

export const CPP_HEADERS = 'algorithm array bitset climits cmath cstdint cstdio cstdlib cstring deque functional iomanip iostream limits list map memory numeric optional queue set sstream stack string string_view tuple unordered_map unordered_set utility variant vector'.split(' ');
export const CPP_PRELUDE = CPP_HEADERS.map((h) => `#include <${h}>`).join('\n') + `
using namespace std;
struct ListNode { int val; ListNode* next; ListNode(int v = 0, ListNode* n = nullptr) : val(v), next(n) {} };
struct TreeNode { int val; TreeNode* left; TreeNode* right; TreeNode(int v = 0, TreeNode* l = nullptr, TreeNode* r = nullptr) : val(v), left(l), right(r) {} };
`;
const CPP_IO = `
namespace bl {
inline string esc(const string& s) { string o = "\\""; char b[8]; for (unsigned char c : s) { if (c == '"' || c == '\\\\') { o += '\\\\'; o += (char)c; } else if (c < 32) { snprintf(b, 8, "\\\\u%04x", c); o += b; } else o += (char)c; } return o + "\\""; }
inline string js(bool v) { return v ? "true" : "false"; }
inline string js(int v) { return to_string(v); }
inline string js(long v) { return to_string(v); }
inline string js(long long v) { return to_string(v); }
inline string js(unsigned v) { return to_string(v); }
inline string js(unsigned long v) { return to_string(v); }
inline string js(char v) { return esc(string(1, v)); }
inline string js(double v) { ostringstream o; o << setprecision(15) << v; return o.str(); }
inline string js(const char* v) { return esc(v); }
inline string js(const string& v) { return esc(v); }
inline string js(ListNode* n) { string o = "["; int k = 0; for (; n && k < 100000; n = n->next, k++) o += (k ? "," : "") + to_string(n->val); return o + "]"; }
inline string js(TreeNode* r) { vector<string> v; deque<TreeNode*> q{r}; while (!q.empty()) { auto n = q.front(); q.pop_front(); if (!n) { v.push_back("null"); continue; } v.push_back(to_string(n->val)); q.push_back(n->left); q.push_back(n->right); } while (!v.empty() && v.back() == "null") v.pop_back(); string o = "["; for (size_t i = 0; i < v.size(); i++) o += (i ? "," : "") + v[i]; return o + "]"; }
template <class T> string js(const optional<T>& v) { return v ? js(*v) : "null"; }
template <class A, class B> string js(const pair<A, B>& v) { return "[" + js(v.first) + "," + js(v.second) + "]"; }
template <class T> string js(const vector<T>& v) { string o = "["; for (size_t i = 0; i < v.size(); i++) { if (i) o += ","; T x = v[i]; o += js(x); } return o + "]"; }
template <class T, size_t N> string js(const array<T, N>& v) { return js(vector<T>(v.begin(), v.end())); }
template <class K, class V> string js(const map<K, V>& v) { string o = "{"; bool f = true; for (auto& [k, x] : v) { if (!f) o += ","; f = false; o += js(k) + ":" + js(x); } return o + "}"; }
inline void rd(int& x) { cin >> x; }
inline void rd(double& x) { cin >> x; }
inline void rd(bool& x) { int k; cin >> k; x = k; }
inline void rd(string& s) { size_t n; char c; cin >> n; cin.get(c); s.resize(n); if (n) cin.read(&s[0], n); }
template <class T> void rd(vector<T>& v) { int n; cin >> n; v.clear(); v.reserve(n); for (int i = 0; i < n; i++) { T x; rd(x); v.push_back(move(x)); } }
inline void rd(ListNode*& h) { vector<int> v; rd(v); h = nullptr; for (int i = (int)v.size() - 1; i >= 0; i--) h = new ListNode(v[i], h); }
inline void rd(TreeNode*& r) { int n; cin >> n; vector<string> t(n); for (auto& s : t) cin >> s; r = nullptr; if (!n || t[0] == "n") return; r = new TreeNode(stoi(t[0])); deque<TreeNode*> q{r}; int i = 1; while (i < n) { auto p = q.front(); q.pop_front(); if (t[i] != "n") { p->left = new TreeNode(stoi(t[i])); q.push_back(p->left); } i++; if (i < n && t[i] != "n") { p->right = new TreeNode(stoi(t[i])); q.push_back(p->right); } i++; } }
}
template <class A, class B> void check(const string& label, const A& got, const B& want) { bool ok = (got == want); cout << endl << "\\x01{\\"label\\":" << bl::esc(label) << ",\\"ok\\":" << (ok ? "true" : "false") << ",\\"got\\":" << bl::esc(bl::js(got)) << ",\\"want\\":" << bl::esc(bl::js(want)) << "}" << endl; }
`;

export function cppProgram(user: string, tests: string | undefined, sig?: Sig): { src: string; userStart: number } {
  const pre = CPP_PRELUDE + CPP_IO + '#line 1 "main.cpp"\n';
  const code = user.replace(/^#include\s*<bits\/stdc\+\+\.h>/m, '//$&');
  if (sig) return { src: `${pre}${code}\n#line 1 "judge.cpp"\n#include <chrono>\n${cppDriver(sig)}`, userStart: 0 };
  if (tests === undefined) return { src: `${pre}${code}\n`, userStart: 0 };
  const hasMain = /\bint\s+main\s*\(/.test(code);
  return { src: `${pre}${code.replace(/\bint\s+main\s*\(/, 'int user_main(')}\n#line 1 "tests.cpp"\n${tests.includes('void tests(') ? tests : `void tests() {\n#line 1 "tests.cpp"\n${tests}\n}`}\nint main() { ${hasMain ? 'user_main();' : ''} tests(); }\n`, userStart: 0 };
}
function cppDriver(sig: Sig): string {
  const now = 'chrono::duration<double, milli>(chrono::steady_clock::now().time_since_epoch()).count()';
  const out = (body: string) => `int main() { ios::sync_with_stdio(false); int T; cin >> T; for (int i = 0; i < T; i++) { ${body} cout << "\\n\\x01{\\"i\\":" << i << ",\\"got\\":" << r << ",\\"ms\\":" << (${now} - t0) << "}" << endl; } }`;
  if (sig.kind === 'fn') {
    const inplace = sig.ret === 'void';
    return out(`${sig.args.map((a) => `${cppType(a.type)} ${a.name}_; bl::rd(${a.name}_);`).join(' ')} double t0 = ${now}; ${inplace ? `${sig.name}(${sig.args.map((a) => a.name + '_').join(', ')}); string r = bl::js(${sig.args[0].name}_);` : `auto res = ${sig.name}(${sig.args.map((a) => a.name + '_').join(', ')}); string r = bl::js(res);`}`);
  }
  const ms = sig.methods.map((m, k) => `case ${k}: { ${m.args.map((a) => `${cppType(a.type)} ${a.name}_; bl::rd(${a.name}_);`).join(' ')} ${m.ret === 'void' ? `o.${m.name}(${m.args.map((a) => a.name + '_').join(', ')}); r += "null";` : `r += bl::js(o.${m.name}(${m.args.map((a) => a.name + '_').join(', ')}));`} break; }`).join(' ');
  return out(`${sig.ctor.map((a) => `${cppType(a.type)} ${a.name}_; bl::rd(${a.name}_);`).join(' ')} double t0 = ${now}; ${sig.name} o${sig.ctor.length ? `(${sig.ctor.map((a) => a.name + '_').join(', ')})` : ''}; int n; cin >> n; string r = "["; for (int j = 0; j < n; j++) { if (j) r += ","; int k; cin >> k; switch (k) { ${ms} } } r += "]";`);
}

const GO_LIB = `package main

import (
	"bufio"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"reflect"
	"strconv"
	"time"
)

type ListNode struct {
	Val  int
	Next *ListNode
}
type TreeNode struct {
	Val         int
	Left, Right *TreeNode
}

var blIn = bufio.NewReaderSize(os.Stdin, 1<<16)

func blTok() string {
	var b []byte
	for {
		c, e := blIn.ReadByte()
		if e != nil {
			break
		}
		if c == ' ' || c == '\\n' {
			if len(b) > 0 {
				break
			}
			continue
		}
		if c == ':' {
			break
		}
		b = append(b, c)
	}
	return string(b)
}
func blInt() int { n, _ := strconv.Atoi(blTok()); return n }
func blRead(p any) { blVal(reflect.ValueOf(p).Elem()) }
func blVal(v reflect.Value) {
	switch x := v.Addr().Interface().(type) {
	case **ListNode:
		n := blInt()
		var head ListNode
		t := &head
		for i := 0; i < n; i++ {
			t.Next = &ListNode{Val: blInt()}
			t = t.Next
		}
		*x = head.Next
		return
	case **TreeNode:
		n := blInt()
		s := make([]string, n)
		for i := range s {
			s[i] = blTok()
		}
		mk := func(i int) *TreeNode {
			if i >= n || s[i] == "n" {
				return nil
			}
			k, _ := strconv.Atoi(s[i])
			return &TreeNode{Val: k}
		}
		root := mk(0)
		*x = root
		q := []*TreeNode{root}
		for i := 1; i < n; i += 2 {
			p := q[0]
			q = q[1:]
			if p.Left = mk(i); p.Left != nil {
				q = append(q, p.Left)
			}
			if p.Right = mk(i + 1); p.Right != nil {
				q = append(q, p.Right)
			}
		}
		return
	}
	switch v.Kind() {
	case reflect.Int:
		v.SetInt(int64(blInt()))
	case reflect.Float64:
		f, _ := strconv.ParseFloat(blTok(), 64)
		v.SetFloat(f)
	case reflect.Bool:
		v.SetBool(blInt() == 1)
	case reflect.String:
		b := make([]byte, blInt())
		io.ReadFull(blIn, b)
		v.SetString(string(b))
	case reflect.Slice:
		n := blInt()
		s := reflect.MakeSlice(v.Type(), n, n)
		for i := 0; i < n; i++ {
			blVal(s.Index(i))
		}
		v.Set(s)
	}
}
func blPlain(x any) any {
	switch n := x.(type) {
	case *ListNode:
		o := []int{}
		for ; n != nil && len(o) < 100000; n = n.Next {
			o = append(o, n.Val)
		}
		return o
	case *TreeNode:
		o := []any{}
		q := []*TreeNode{n}
		for len(q) > 0 {
			t := q[0]
			q = q[1:]
			if t == nil {
				o = append(o, nil)
				continue
			}
			o = append(o, t.Val)
			q = append(q, t.Left, t.Right)
		}
		for len(o) > 0 && o[len(o)-1] == nil {
			o = o[:len(o)-1]
		}
		return o
	}
	return x
}
func blEmit(v any) { b, _ := json.Marshal(v); fmt.Printf("\\n\\x01%s\\n", b) }
func blNow() float64 { return float64(time.Now().UnixNano()) / 1e6 }
func check(label string, got, want any) {
	blEmit(map[string]any{"label": label, "ok": reflect.DeepEqual(got, want), "got": fmt.Sprintf("%#v", got), "want": fmt.Sprintf("%#v", want)})
}
`;
export function goFiles(user: string, tests: string | undefined, sig?: Sig): Record<string, string> {
  let main = /^\s*package\s+main/m.test(user) ? user : `package main; ${user}`;
  if (tests === undefined && !sig) return { 'main.go': main };
  const hasMain = /^func\s+main\s*\(\s*\)/m.test(main);
  main = main.replace(/^func\s+main\s*\(\s*\)/m, 'func userMain()');
  const files: Record<string, string> = { 'main.go': main, 'zz_lib.go': GO_LIB };
  if (sig) files['zz_judge.go'] = `package main\n\nfunc main() {\n\tT := blInt()\n\tfor i := 0; i < T; i++ {\n${goDriver(sig)}\n\t}\n}\n`;
  else {
    const imp = /^import\s*(?:\([\s\S]*?\n\)\n|"[^"]+"\n)/.exec(tests!)?.[0] ?? '';
    files['zz_tests.go'] = `package main\n${imp}\nfunc main() {\n${hasMain ? '\tuserMain()\n' : ''}//line tests.go:1\n${tests!.slice(imp.length)}\n}\n`;
  }
  return files;
}
function goDriver(sig: Sig): string {
  const rd = (a: { name: string; type: SigType }) => `var ${a.name}_ ${goType(a.type)}; blRead(&${a.name}_);`;
  const list = (as: { name: string }[]) => as.map((a) => a.name + '_').join(', ');
  const emit = 'blEmit(map[string]any{"i": i, "got": blPlain(r), "ms": blNow() - t0})';
  if (sig.kind === 'fn') return `${sig.args.map(rd).join(' ')} t0 := blNow(); ${sig.ret === 'void' ? `${sig.name}(${list(sig.args)}); r := ${sig.args[0].name}_` : `r := ${sig.name}(${list(sig.args)})`}; ${emit}`;
  return `${sig.ctor.map(rd).join(' ')} t0 := blNow(); o := New${sig.name}(${list(sig.ctor)}); n := blInt(); r := []any{}
for j := 0; j < n; j++ { switch blInt() {
${sig.methods.map((m, k) => `case ${k}: ${m.args.map(rd).join(' ')} ${m.ret === 'void' ? `o.${cap(m.name)}(${list(m.args)}); r = append(r, nil)` : `r = append(r, blPlain(o.${cap(m.name)}(${list(m.args)})))`}`).join('\n')}
} }; ${emit}`;
}

export const JS_PRELUDE = `
class ListNode { constructor(val = 0, next = null) { this.val = val; this.next = next; } }
class TreeNode { constructor(val = 0, left = null, right = null) { this.val = val; this.left = left; this.right = right; } }
`;
export const TS_PRELUDE = `
declare class ListNode { val: number; next: ListNode | null; constructor(val?: number, next?: ListNode | null); }
declare class TreeNode { val: number; left: TreeNode | null; right: TreeNode | null; constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null); }
declare function check(label: string, got: unknown, want: unknown): void;
declare function out(): string;
declare const src: string;
declare const sleep: (ms: number) => Promise<void>;
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
declare function typeIs<T extends true>(): void;
`;
export type { ClassSig, FnSig };
