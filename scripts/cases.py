"""Builds and proves the test cases for every problem.

For each problem: run the reference solution on the hand-written cases, race it against an independent
brute force on random inputs, save the cases, then plant small bugs in the reference (mutants) and make
sure the saved cases catch them. Usage: python3 scripts/cases.py [--check] [ids...]
"""
import ast, copy, json, math, os, random, re, signal, sys, time
sys.setrecursionlimit(20000)
sys.path.insert(0, os.path.dirname(__file__))
ROOT = os.path.join(os.path.dirname(__file__), "..", "content")
ts = open(os.path.join(ROOT, "..", "src", "run", "py-harness.ts"), encoding="utf8").read()
H = {}; exec(ts.split("String.raw`", 1)[1].rsplit("`;", 1)[0], H)

def sections(src):
    fm, body = re.match(r"---\n(.*?)\n---\n(.*)", src, re.S).groups()
    meta = dict((k.strip(), v.strip()) for k, v in (l.split(":", 1) for l in fm.split("\n") if ":" in l))
    out, cur = {}, None
    for l in body.split("\n"):
        m = re.match(r"^== ([a-z0-9]+)\s*$", l)
        if m: cur = []; out.setdefault(m[1], []).append(cur)
        elif cur is not None: cur.append(l)
    return meta, {k: ["\n".join(x).strip("\n") for x in v] for k, v in out.items()}

def sig(s):
    args = lambda a: [dict(zip(("name", "type"), (y.strip() for y in x.split(":")))) for x in a.split(",")] if a.strip() else []
    if s.startswith("class "):
        h = re.match(r"class (\w+)\((.*?)\)", s); return {"kind": "class", "name": h[1], "ctor": args(h[2])}
    m = re.match(r"(\w+)\((.*?)\)->(\S+)", s); return {"kind": "fn", "name": m[1], "args": args(m[2]), "ret": m[3]}

class Slow(BaseException): pass
def _alarm(*_): raise Slow()
signal.signal(signal.SIGALRM, _alarm)

def call(ns, sg, inp, limit=5.0):
    signal.setitimer(signal.ITIMER_REAL, limit)
    try:
        if sg["kind"] == "class":
            o = ns[sg["name"]](*inp[0][1:]); return [H["_plain"](getattr(o, op[0])(*op[1:])) for op in inp[1:]]
        a = [H["_conv"](v, t["type"]) for v, t in zip(inp, sg["args"])]
        r = ns[sg["name"]](*a)
        return H["_plain"](a[0], sg["args"][0]["type"]) if sg["ret"] == "void" else H["_plain"](r, sg["ret"])
    finally: signal.setitimer(signal.ITIMER_REAL, 0)

key = lambda x: json.dumps(x)
def same(g, w, cmp):
    if cmp == "float":
        if isinstance(w, list): return isinstance(g, list) and len(g) == len(w) and all(same(a, b, cmp) for a, b in zip(g, w))
        return abs(g - w) <= 1e-6 * max(1, abs(w)) if isinstance(g, (int, float)) and isinstance(w, (int, float)) else g is w
    if isinstance(w, list) and isinstance(g, list):
        if cmp == "deepset": g, w = [sorted(x, key=key) if isinstance(x, list) else x for x in g], [sorted(x, key=key) if isinstance(x, list) else x for x in w]
        if cmp in ("set", "deepset"): g, w = sorted(g, key=key), sorted(w, key=key)
    return key(g) == key(w)

def load(code):
    ns = {"ListNode": H["ListNode"], "TreeNode": H["TreeNode"], "__name__": "p"}; exec(compile(code, "p", "exec"), ns); return ns

class Mut(ast.NodeTransformer):
    """Applies exactly one small bug, chosen by index."""
    def __init__(s, k): s.k, s.i, s.what = k, 0, None
    def hit(s, what):
        s.i += 1
        if s.i - 1 == s.k: s.what = what; return True
    def visit_Compare(s, n):
        s.generic_visit(n); swap = {ast.Lt: ast.LtE, ast.LtE: ast.Lt, ast.Gt: ast.GtE, ast.GtE: ast.Gt, ast.Eq: ast.NotEq, ast.NotEq: ast.Eq, ast.In: ast.NotIn, ast.NotIn: ast.In}
        t = swap.get(type(n.ops[0]))
        if t and s.hit(f"line {n.lineno}: {type(n.ops[0]).__name__} -> {t.__name__}"): n.ops[0] = t()
        return n
    def visit_BinOp(s, n):
        s.generic_visit(n); swap = {ast.Add: ast.Sub, ast.Sub: ast.Add, ast.FloorDiv: ast.Mult, ast.BitXor: ast.BitOr, ast.BitAnd: ast.BitOr}
        t = swap.get(type(n.op))
        if t and s.hit(f"line {n.lineno}: {type(n.op).__name__} -> {t.__name__}"): n.op = t()
        return n
    def visit_Constant(s, n):
        if type(n.value) is int and s.hit(f"line {n.lineno}: {n.value} -> {n.value + 1}"): return ast.copy_location(ast.Constant(n.value + 1), n)
        if type(n.value) is bool and s.hit(f"line {n.lineno}: {n.value} flipped"): return ast.copy_location(ast.Constant(not n.value), n)
        return n
    def visit_Call(s, n):
        s.generic_visit(n)
        if isinstance(n.func, ast.Name) and n.func.id in ("min", "max") and s.hit(f"line {n.lineno}: {n.func.id} swapped"): n.func.id = "max" if n.func.id == "min" else "min"
        return n
    def visit_BoolOp(s, n):
        s.generic_visit(n)
        if s.hit(f"line {n.lineno}: and/or swapped"): n.op = ast.Or() if isinstance(n.op, ast.And) else ast.And()
        return n

def mutants(code):
    k = 0
    while True:
        m = Mut(k); t = m.visit(ast.parse(code))
        if m.what is None: return
        k += 1; yield m.what, compile(ast.fix_missing_locations(t), "p", "exec")

def survives(obj, sg, cases, cmp):
    ns = {"ListNode": H["ListNode"], "TreeNode": H["TreeNode"], "__name__": "p"}
    try:
        exec(obj, ns)
        for c in cases:
            if not same(call(ns, sg, copy.deepcopy(c["in"]), 1.0), c["out"], cmp): return False
    except (Exception, Slow): return False
    return True

def problem(pid):
    meta, s = sections(open(f"{ROOT}/problems/{pid}.md", encoding="utf8").read())
    sg, cmp = sig(meta["sig"]), meta.get("cmp", "exact")
    ns = load(s["solution"][0]); br = load(s["brute"][0]) if s.get("brute") else None
    cases, notes, spare = [], [], []
    for i, l in enumerate(x for x in s["cases"][0].split("\n") if x.strip()):
        a, _, b = l.partition(" => "); inp = json.loads(f"[{a}]"); got = call(ns, sg, copy.deepcopy(inp))
        if b and not same(got, json.loads(b), cmp): raise SystemExit(f"{pid}: case {a[:80]} gives {got}, the page says {b}")
        if br and not same(call(br, sg, copy.deepcopy(inp)), got, cmp): raise SystemExit(f"{pid}: brute force disagrees on {a[:80]}")
        cases.append({"in": inp, "out": json.loads(b) if b else got, **({"hidden": True} if i >= 3 else {})})
    raced = 0
    if s.get("gen"):
        g = {"random": random, "math": math}; exec(s["gen"][0], g); rng = random.Random(7)
        for k in range(300 if br else 30):
            inp = json.loads(json.dumps(g["gen"](rng, 1 + k % 9))); got = call(ns, sg, copy.deepcopy(inp))
            if br:
                w = call(br, sg, copy.deepcopy(inp)); raced += 1
                if not same(got, w, cmp): raise SystemExit(f"{pid}: solution {got} but brute force {w} on {json.dumps(inp)[:300]}")
            c = {"in": inp, "out": got, "hidden": True}
            if k % (12 if br else 1) == 11 % (12 if br else 1): cases.append(c)
            else: spare.append(c)
        if "big" in g:
            t = time.time(); inp = json.loads(json.dumps(g["big"](rng))); got = call(ns, sg, copy.deepcopy(inp), 20)
            cases.append({"in": inp, "out": got, "hidden": True, "big": True}); notes.append(f"big {time.time() - t:.2f}s")
            for w in s.get("slow", []):
                # Measured against the good solution on the same machine, so a fast or busy computer changes nothing.
                t0 = time.perf_counter(); call(ns, sg, copy.deepcopy(inp), 20); room = max(0.8, 8 * (time.perf_counter() - t0))
                try: call(load(w), sg, copy.deepcopy(inp), room); raise SystemExit(f"{pid}: the slow solution isn't much slower on the big case")
                except Slow: notes.append("slow solution times out")
    for w in s.get("wrong", []):
        if survives(compile(w, "p", "exec"), sg, cases, cmp): raise SystemExit(f"{pid}: a wrong solution passes every case")
    ms = list(mutants(s["solution"][0])); small = [c for c in cases if not c.get("big")]
    alive = []
    for w, o in ms:
        if not survives(o, sg, small, cmp): continue
        killer = next((c for c in spare if not survives(o, sg, [c], cmp)), None)
        if killer: cases.append(killer); small.append(killer)
        else: alive.append(w)
    return cases, raced, len(ms), alive, notes

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("-")]; check = "--check" in sys.argv
    ids = args or sorted(f[:-3] for f in os.listdir(f"{ROOT}/problems") if f.endswith(".md"))
    share = next((a[8:].split('/') for a in sys.argv if a.startswith('--shard=')), None)  # --shard=2/4 does every fourth problem
    if share: ids = ids[int(share[0]) - 1::int(share[1])]
    os.makedirs(f"{ROOT}/cases", exist_ok=True); tm = ta = tr = 0; fails = 0
    for pid in ids:
        try: cases, raced, n, alive, notes = problem(pid)
        except SystemExit as e: print("FAIL", e); fails += 1; continue
        except Exception as e: print("FAIL", pid, type(e).__name__, e); fails += 1; continue
        tm += n; ta += len(alive); tr += raced; path = f"{ROOT}/cases/{pid}.json"; data = json.dumps(cases, separators=(",", ":"), ensure_ascii=False)
        if check:
            if open(path, encoding="utf8").read() != data: print("FAIL", pid, "saved cases are out of date"); fails += 1
        else: open(path, "w", encoding="utf8").write(data)
        if alive and "-v" in sys.argv or len(alive) > max(2, n * 0.2): print(f"{pid}: {len(cases)} cases, {n - len(alive)}/{n} planted bugs caught; missed: {'; '.join(alive)}")
    print(f"{len(ids) - fails}/{len(ids)} problems ok, {tr} random races against brute force, {tm - ta}/{tm} planted bugs caught")
    sys.exit(1 if fails else 0)
