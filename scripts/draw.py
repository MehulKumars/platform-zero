"""What a "== draw" section can use. Real code runs, and calls show(...) at the moments worth seeing.

    show(3, array(a, lo=lo, mid=mid, hi=hi), vars(want=23), note="Look in the middle.")
    show(4, ..., note="...", ask=("Which half is left?", ["the right half", "the left half"]))   # the right answer first

Marks: hi= the ones to look at, ok= settled or part of the answer, dim= out of the running, bad= wrong or removed.
Each takes one index, a list, a set or a range (for grids: (row, column) pairs; for trees and graphs: node names or values).
"""
import math
FRAMES = []
def _s(v): return "true" if v is True else "false" if v is False else "∞" if v == math.inf else "-∞" if v == -math.inf else v if isinstance(v, (int, str)) or v is None else (f"{v:.4g}" if isinstance(v, float) else str(v))
def _many(x):
    if x is None: return []
    return [x] if isinstance(x, (int, str, tuple, float)) else list(x)
def _marks(hi, ok, dim, bad):
    m = {}
    for name, xs in (("dim", dim), ("ok", ok), ("hi", hi), ("bad", bad)):
        for x in _many(xs): m[x] = name
    return m

def show(line=None, *parts, note, ask=None):
    if line is not None and not isinstance(line, (int, list, tuple)): parts, line = (line, *parts), None
    f = {"note": note.strip(), "parts": [p for p in parts if p]}
    if line is not None: f["line"] = [line] if isinstance(line, int) else list(line)
    if ask: f["ask"] = {"q": ask[0], "o": list(ask[1])}
    assert f["note"], "every frame needs a note"
    assert f["parts"], "every frame needs something to look at"
    assert len(FRAMES) < 80, "more than 80 frames: use a smaller example"
    FRAMES.append(f)

def array(values, name=None, hi=None, ok=None, dim=None, bad=None, window=None, index=True, **pointers):
    """A row of cells. Pointers are named arguments: array(a, i=2, j=5). window=(l, r) draws a frame around l..r."""
    v = list(values); m = {k % len(v) if k < 0 else k: t for k, t in _marks(hi, ok, dim, bad).items() if v and -len(v) <= k < len(v)}
    return {"k": "array", "name": name, "v": [_s(x) for x in v], "m": m, "at": [[k, i] for k, i in pointers.items() if i is not None], "index": index, **({"win": list(window)} if window and window[0] <= window[1] else {})}
def vars(_title=None, **kw): return {"k": "vars", **({"name": _title} if _title else {}), "v": [[k, str(_s(v)) if not isinstance(v, (list, tuple, dict, set)) else repr(v), False] for k, v in kw.items()]}
def out(text): return {"k": "out", "v": str(text)}
def stack(values, name="stack"): return {"k": "row", "name": name, "v": [str(_s(x)) for x in values], "end": "stack"}
def queue(values, name="queue"): return {"k": "row", "name": name, "v": [str(_s(x)) for x in values], "end": "queue"}
def table(entries, name="map", hi=None): return {"k": "map", "name": name, "v": [[_s(k) if not isinstance(k, tuple) else str(k), _s(v) if not isinstance(v, (list, tuple, set, dict)) else str(v)] for k, v in dict(entries).items()], **({"hi": _s(hi) if not isinstance(hi, tuple) else str(hi)} if hi is not None else {})}
def chain(values, next=None, name=None, hi=None, ok=None, dim=None, bad=None, **pointers):
    """A linked list. next[i] is the index node i points at, or None. Without it, each node points at the one after."""
    n = len(values); nx = list(next) if next is not None else [i + 1 if i + 1 < n else None for i in range(n)]
    return {"k": "chain", "name": name, "v": [_s(x) for x in values], "next": nx, "m": _marks(hi, ok, dim, bad), "at": [[k, i] for k, i in pointers.items()]}
def grid(rows, hi=None, ok=None, dim=None, bad=None, row_names=None, col_names=None, name=None, tight=False):
    return {"k": "grid", "name": name, "v": [[_s(x) for x in r] for r in rows], "m": {f"{r},{c}": t for (r, c), t in _marks([hi] if isinstance(hi, tuple) else hi, [ok] if isinstance(ok, tuple) else ok, [dim] if isinstance(dim, tuple) else dim, [bad] if isinstance(bad, tuple) else bad).items()}, **({"rows": [_s(x) for x in row_names]} if row_names is not None else {}), **({"cols": [_s(x) for x in col_names]} if col_names is not None else {}), **({"tight": True} if tight else {})}
def tree(level_order, hi=None, ok=None, dim=None, bad=None, sub=None, name=None, by="value"):
    """A binary tree as a list, level by level, None for a missing child: children of i are 2i+1 and 2i+2.
    Marks and sub={...: "text"} go by value, or by position with by="index"."""
    v = list(level_order); m = _marks(hi, ok, dim, bad); sub = sub or {}; here = [i for i, x in enumerate(v) if x is not None and (i == 0 or v[(i - 1) // 2] is not None)]
    if not here: return None
    depth = max(i + 1 for i in here).bit_length(); w = max(340, 2 ** (depth - 1) * 74); key = lambda i: i if by == "index" else v[i]
    def x(i): d = (i + 1).bit_length() - 1; return w * (i + 1 - 2 ** d + .5) / 2 ** d
    nodes = [{"id": str(i), "x": round(x(i), 1), "y": 30 + 74 * ((i + 1).bit_length() - 1), "t": _s(v[i]), **({"m": m[key(i)]} if key(i) in m else {}), **({"sub": str(_s(sub[key(i)]))} if key(i) in sub else {})} for i in here]
    return {"k": "graph", "name": name, "nodes": nodes, "edges": [{"a": str((i - 1) // 2), "b": str(i)} for i in here if i], "directed": False, "w": w, "h": 74 * depth + (18 if sub else 0)}
def heap(values, **kw): return tree(values, by="index", **kw)
def graph(edges, nodes=None, at=None, hi=None, ok=None, dim=None, bad=None, sub=None, path=None, seen=None, directed=False, name=None):
    """edges: (a, b) or (a, b, weight). at={"A": (0, 0), ...} places nodes on a loose grid; without it they stand in a circle.
    path= edges to light up, seen= edges already used."""
    es = [tuple(e) for e in edges]; ns = list(nodes) if nodes is not None else list(dict.fromkeys(x for e in es for x in e[:2])); m = _marks(hi, ok, dim, bad); sub = sub or {}
    if at: pos = {n: (at[n][0] * 118 + 40, at[n][1] * 92 + 34) for n in ns}
    else: r = max(92, 17 * len(ns)); pos = {n: (r * 1.35 + 44 + 1.35 * r * math.cos(2 * math.pi * i / len(ns) - math.pi / 2), r + 36 + r * math.sin(2 * math.pi * i / len(ns) - math.pi / 2)) for i, n in enumerate(ns)}
    both = lambda xs: {(a, b) for a, b in (tuple(e[:2]) for e in (xs or []))} | (set() if directed else {(b, a) for a, b in (tuple(e[:2]) for e in (xs or []))}); p, q = both(path), both(seen)
    return {"k": "graph", "name": name, "directed": directed, "w": round(max(x for x, _ in pos.values()) + 44), "h": round(max(y for _, y in pos.values()) + (52 if sub else 36)),
        "nodes": [{"id": str(n), "x": round(pos[n][0], 1), "y": round(pos[n][1], 1), "t": _s(n), **({"m": m[n]} if n in m else {}), **({"sub": str(_s(sub[n]))} if n in sub else {})} for n in ns],
        "edges": [{"a": str(e[0]), "b": str(e[1]), **({"t": _s(e[2])} if len(e) > 2 else {}), **({"m": "hi"} if e[:2] in p else {"m": "ok"} if e[:2] in q else {})} for e in es]}
def spans(items, hi=None, ok=None, dim=None, bad=None, at=None, name=None):
    """Intervals on a line: (start, end) or (start, end, label). Marks go by position in the list."""
    m = _marks(hi, ok, dim, bad); v = [{"a": s[0], "b": s[1], **({"t": str(s[2])} if len(s) > 2 else {}), **({"m": m[i]} if i in m else {})} for i, s in enumerate(items)]
    return {"k": "spans", "name": name, "v": v, "lo": min(s["a"] for s in v), "hi": max(s["b"] for s in v), **({"at": at} if at is not None else {})}
def plot(points=(), lines=(), bars=(), x=None, y=None, box=None, name=None):
    """points: (x, y) or (x, y, group) with group "a", "b" or "c". lines: lists of (x, y), or (list, "label"), or (list, "label", "hi").
    bars: (label, value) or (label, value, mark). box=(x0, x1, y0, y1) keeps the axes still between frames."""
    ls = [(l, None, None) if l and isinstance(l[0], (tuple, list)) and len(l[0]) == 2 and isinstance(l[0][0], (int, float)) else (*l, None, None)[:3] for l in lines]
    xs = [p[0] for p in points] + [q[0] for l, *_ in ls for q in l]; ys = [p[1] for p in points] + [q[1] for l, *_ in ls for q in l]; r = lambda n: float(f"{n:.5g}")
    b = box or ((min(xs), max(xs), min(0, *ys, 0), max(ys)) if xs else (0, 1, 0, max([b[1] for b in bars] or [1])))
    return {"k": "plot", "name": name, "points": [[r(p[0]), r(p[1]), *p[2:3]] for p in points], "lines": [{"v": [[r(a), r(b)] for a, b in l], **({"t": t} if t else {}), **({"m": m} if m else {})} for l, t, m in ls], "bars": [list(b) for b in bars], "box": [r(v) for v in b], "x": x, "y": y}
