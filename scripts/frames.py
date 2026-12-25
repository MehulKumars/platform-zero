"""Runs every "== draw" section and saves its frames in content/viz/. Usage: python3 scripts/frames.py [--check] [dsa/binary-search p-two-sum ...]"""
import hashlib, json, os, random, re, sys, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.setrecursionlimit(5000)
import draw
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content"); NAMES = {k: v for k, v in draw.__dict__.items() if not k.startswith("_") and k != "FRAMES"}
strip = lambda s: re.sub(r"\s+$", "", re.sub(r"^\n+", "", s))
def draws(src):
    """The draw sections, exactly as the site's own parser reads them."""
    found, cur = [], None
    for l in src.split("\n"):
        if re.match(r"^== draw\s*$", l): cur = []; found.append(cur)
        elif cur is not None and (l == "@end" or re.match(r"^== [a-z0-9]+\s*$", l)): cur = None
        elif cur is not None: cur.append(l)
    return [strip("\n".join(x)) for x in found]
def run(code):
    draw.FRAMES.clear(); random.seed(7); exec(compile(code, "draw", "exec"), {**NAMES, "__name__": "draw"}); f = json.loads(json.dumps(draw.FRAMES, ensure_ascii=False))
    assert len(f) >= 2, "a picture needs at least two frames"
    return f
def main():
    check = "--check" in sys.argv; only = [a for a in sys.argv[1:] if not a.startswith("-")]; bad = n = total = 0; os.makedirs(f"{ROOT}/viz", exist_ok=True); used = set()
    files = [(f"{d}-{re.sub(r'^[0-9]+-', '', f[:-3])}" if d != "problems" else f"p-{f[:-3]}", os.path.join(ROOT, d, f)) for d in sorted(os.listdir(ROOT)) if os.path.isdir(os.path.join(ROOT, d)) and d not in ("viz", "cases", "projects", "shots") for f in sorted(os.listdir(os.path.join(ROOT, d))) if f.endswith(".md")]
    for name, path in files:
        if only and not any(name.startswith(o.replace("/", "-")) for o in only): used.add(name); continue
        ds = draws(open(path, encoding="utf8").read())
        if not ds: continue
        used.add(name); out = {}
        for i, d in enumerate(ds):
            try: out[hashlib.sha256(d.encode()).hexdigest()[:16]] = run(d); n += 1; total += len(draw.FRAMES)
            except Exception as e:
                at = next((t.lineno for t in reversed(traceback.extract_tb(e.__traceback__)) if t.filename == "draw"), "?"); bad += 1; print(f"  ✗ {name}, picture {i + 1}, draw line {at}: {type(e).__name__}: {e}")
        p = f"{ROOT}/viz/{name}.json"; data = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
        if check: 
            if not os.path.exists(p) or open(p, encoding="utf8").read() != data: bad += 1; print(f"  ✗ {name}: its saved pictures are out of date, run python3 scripts/frames.py {name}")
        else: open(p, "w", encoding="utf8").write(data)
    for f in os.listdir(f"{ROOT}/viz"):
        if f[:-5] not in used and not check: os.remove(f"{ROOT}/viz/{f}")
    print(f"{n} pictures, {total} frames" + (f", {bad} problems" if bad else "")); sys.exit(1 if bad else 0)
if __name__ == "__main__":
    # Python shuffles sets of text on every start. Pictures must come out the same each time, so that's switched off.
    if os.environ.get("PYTHONHASHSEED") != "0": os.execve(sys.executable, [sys.executable, *sys.argv], {**os.environ, "PYTHONHASHSEED": "0"})
    main()
