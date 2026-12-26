/** Runs inside Python itself (Pyodide in the browser, the same Pyodide in CI). */
export const PY_HARNESS = String.raw`
import sys, io, json, time, traceback, copy, builtins
from collections import deque as _deque

# Letting go of a long chain makes Python free one node inside the next, and a browser's stack is too small for that.
# So every node is kept here until the case is over, and then the links are cut one by one.
_nodes = []
def _free(first=0):
    for n in _nodes[first:]:
        if isinstance(n, ListNode): n.next = None
        else: n.left = n.right = None
    del _nodes[first:]

class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next
        _nodes.append(self)
    def __repr__(self):
        out, n = [], self
        while n and len(out) < 20:
            out.append(str(n.val)); n = n.next
        return " -> ".join(out)

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right
        _nodes.append(self)
    def __repr__(self):
        return f"TreeNode({self.val})"

def _to_list(xs):
    head = None
    for x in reversed(xs): head = ListNode(x, head)
    return head
def _from_list(n):
    out = []
    while n and len(out) < 100000: out.append(n.val); n = n.next
    return out
def _to_tree(xs):
    if not xs or xs[0] is None: return None
    root = TreeNode(xs[0]); q = _deque([root]); i = 1
    while i < len(xs):
        p = q.popleft()
        if xs[i] is not None: p.left = TreeNode(xs[i]); q.append(p.left)
        i += 1
        if i < len(xs) and xs[i] is not None: p.right = TreeNode(xs[i]); q.append(p.right)
        i += 1
    return root
def _from_tree(r):
    out, q = [], _deque([r])
    while q:
        n = q.popleft()
        if n is None: out.append(None); continue
        out.append(n.val); q.append(n.left); q.append(n.right)
    while out and out[-1] is None: out.pop()
    return out
def _conv(v, t): return _to_list(v) if t == "List" else _to_tree(v) if t == "Tree" else copy.deepcopy(v)
def _plain(v, t=None):
    if isinstance(v, ListNode) or (v is None and t == "List"): return _from_list(v)
    if isinstance(v, TreeNode) or (v is None and t == "Tree"): return _from_tree(v)
    if isinstance(v, (set, frozenset)): return sorted(v, key=repr)
    if isinstance(v, (list, tuple, _deque)): return [_plain(x) for x in v]
    if isinstance(v, dict): return {str(k): _plain(x) for k, x in v.items()}
    if hasattr(v, "__iter__") and not isinstance(v, str): return [_plain(x) for x in v]
    return v

def _err(e, code):
    line = None
    if isinstance(e, SyntaxError) and e.filename == "main.py":
        line = e.lineno; msg = f"{type(e).__name__}: {e.msg}"
    else:
        for f in traceback.extract_tb(e.__traceback__):
            if f.filename == "main.py": line = f.lineno
        msg = "".join(traceback.format_exception_only(e)).strip()
    return {"message": msg, "line": line, "kind": "compile" if isinstance(e, SyntaxError) else "runtime"}

def _short(v, n=48):
    try: s = repr(v)
    except Exception: s = object.__repr__(v)
    return s if len(s) <= n else s[: n - 1] + "…"
def _val(v):
    if isinstance(v, (list, tuple, _deque)) and len(v) <= 400:
        xs = list(v); return {"k": "l", "items": [_short(x, 14) for x in xs[:24]], "more": max(0, len(xs) - 24), "kind": type(v).__name__}
    if isinstance(v, str) and 1 < len(v) <= 24: return {"k": "l", "items": list(v), "more": 0, "kind": "str"}
    if isinstance(v, (set, frozenset)): return {"k": "l", "items": [_short(x, 14) for x in list(v)[:24]], "more": max(0, len(v) - 24), "kind": "set"}
    if isinstance(v, dict): return {"k": "d", "items": [[_short(k, 14), _short(x, 22)] for k, x in list(v.items())[:14]], "more": max(0, len(v) - 14)}
    return {"k": "v", "s": _short(v)}

class _Stop(BaseException): pass

def _run(req_json):
    req = json.loads(req_json)
    code, tests, prob = req["code"], req.get("tests"), req.get("problem")
    buf = io.StringIO(); res = {"checks": [], "error": None, "trace": None, "cases": None}
    ns = {"__name__": "__main__", "ListNode": ListNode, "TreeNode": TreeNode}
    def check(label, got, want=True):
        ok = (got == want) and (type(got) is type(want) or not isinstance(want, bool))
        if not ok and isinstance(want, float) and isinstance(got, (int, float)): ok = abs(got - want) <= 1e-6 * max(1, abs(want))
        res["checks"].append({"label": label, "ok": bool(ok), "got": _short(got, 300), "want": _short(want, 300)})
    def raises(exc, fn, *a, **k):
        try: fn(*a, **k)
        except exc: return True
        except Exception: return False
        return False
    old = sys.stdout, sys.stderr, builtins.input
    sys.stdout = sys.stderr = buf
    def no_input(prompt=""): raise RuntimeError("input() isn't available here. Put the value in a variable instead.")
    builtins.input = no_input
    sys.setrecursionlimit(3000)
    t0 = time.perf_counter()
    frames = []
    LIMIT = 1500
    def tracer(fr, ev, arg):
        if fr.f_code.co_filename != "main.py": return None
        if ev in ("line", "return", "exception"):
            if len(frames) >= LIMIT: raise _Stop()
            hide = ("__", "ListNode", "TreeNode")
            vs = [(k, _val(v)) for k, v in fr.f_locals.items() if not k.startswith(hide) and not callable(v) and type(v).__name__ != "module"]
            if ev == "return" and fr.f_code.co_name != "<module>": vs.append(("returns", _val(arg)))
            frames.append({"line": fr.f_lineno, "fn": fr.f_code.co_name, "vars": vs[:16], "out": len(buf.getvalue()), "event": ev})
        return tracer
    try:
        obj = compile(code, "main.py", "exec")
        if req.get("trace"): sys.settrace(tracer)
        try: exec(obj, ns)
        finally: sys.settrace(None)
        if prob:
            sig, res["cases"] = prob["sig"], []
            trace_case = req.get("traceCase"); mine = len(_nodes)
            todo = list(enumerate(prob["cases"])) if trace_case is None else [(trace_case, prob["cases"][trace_case])]
            for i, c in todo:
                try:
                    if sig["kind"] == "fn":
                        if sig["name"] not in ns: raise NameError(f"The judge calls a function named {sig['name']}, and it isn't defined.")
                        args = [_conv(v, a["type"]) for v, a in zip(c["in"], sig["args"])]
                        t = time.perf_counter()
                        if trace_case is not None: sys.settrace(tracer)
                        try: got = ns[sig["name"]](*args)
                        finally: sys.settrace(None)
                        ms = (time.perf_counter() - t) * 1000
                        got = _plain(args[0], sig["args"][0]["type"]) if sig["ret"] == "void" else _plain(got, sig["ret"])
                    else:
                        t = time.perf_counter(); ctor, ops = c["in"][0], c["in"][1:]
                        if trace_case is not None: sys.settrace(tracer)
                        try:
                            o = ns[sig["name"]](*ctor[1:]); got = [getattr(o, op[0])(*op[1:]) for op in ops]
                        finally: sys.settrace(None)
                        ms = (time.perf_counter() - t) * 1000; got = [_plain(g) for g in got]
                    res["cases"].append({"i": i, "got": got, "ms": ms})
                except Exception as e:
                    er = _err(e, code); res["cases"].append({"i": i, "error": er["message"] + (f" (line {er['line']})" if er["line"] else ""), "ms": 0})
                    if len([x for x in res["cases"] if x.get("error")]) >= 3: break
                finally: _free(mine)
        if tests is not None:
            ns.update(check=check, raises=raises, out=lambda: buf.getvalue(), src=code)
            try: exec(compile(tests, "tests.py", "exec"), ns)
            except Exception as e:
                er = _err(e, code); res["checks"].append({"label": "Your code ran without crashing", "ok": False, "got": er["message"] + (f" (line {er['line']})" if er["line"] else ""), "want": "no error"})
    except _Stop: pass
    except BaseException as e:
        if isinstance(e, KeyboardInterrupt): raise
        res["error"] = _err(e, code)
    finally:
        sys.settrace(None); sys.stdout, sys.stderr, builtins.input = old; _free()
    res["stdout"] = buf.getvalue()[:60000]; res["ms"] = (time.perf_counter() - t0) * 1000
    if req.get("trace") or req.get("traceCase") is not None: res["trace"] = frames
    return json.dumps(res, default=str)
`;
