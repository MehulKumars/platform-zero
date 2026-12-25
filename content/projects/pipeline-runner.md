---
kind: capstone
title: A tiny build runner
pitch: Turn a deploy checklist into a pipeline that runs steps in order, skips what has not changed, retries what is flaky and says plainly what broke.
line: work
kit: py
level: 2
hours: 5
skills: parsing, dependency order, caching, retries, clear failure reports
needs: work/testing, ship/pipelines, dsa/graphs
stretch: Run independent steps at the same time and keep the report in a fixed order; Give every step a time limit; Run it for real on your own machine with subprocess
---
Ben, on your team, is tired. "Releasing is a wiki page with fourteen steps. People skip one, or run them in the wrong order, and then we're debugging production. I want to type one command."

He wants it small. "Don't run the build again if nothing changed, it takes ages. One of the browser tests fails now and then for no reason, so give it another go. If something breaks, stop. Well, the chat message about how it went still has to go out, even then."

The runner reads a description like this:

```
step install
  run: npm ci
  files: package-lock.json

step test
  run: npm test
  needs: install
  files: src/*, package-lock.json
  retry: 2
```

Commands aren't really run here. The runner is given a function `execute(name, command)` that returns `(exit_code, output)`, so a test can decide what succeeds. An exit code of 0 means success.

@start
== starter
def parse(text):
    """{name: {"run": str, "needs": [...], "files": [...], "retry": int}}, in the order written."""
    steps = {}
    return steps
@end

@milestone Read the pipeline
Write `parse(text)`. It returns `{name: {"run", "needs", "files", "retry"}}` in the order written. `needs` and `files` are lists split at commas, `retry` is a number, and each has an empty default.

Raise `ValueError` for: an unknown setting, a setting before any step, a step defined twice, a step without `run`, a `needs` naming no step, a bad `retry`, or no steps at all. Put `line N` in the message wherever one line is to blame. Skip blank lines and `#` comments.
== tests
PIPE = """# release
step install
  run: npm ci
  files: package-lock.json

step test
  run: npm test -- --ci: yes
  needs: install
  files: src/*, package-lock.json
  retry: 2
"""
p = parse(PIPE)
check("steps in the order written", list(p), ["install", "test"])
check("only the first colon splits", p["test"]["run"], "npm test -- --ci: yes")
check("lists are split at commas", (p["test"]["needs"], p["test"]["files"]), (["install"], ["src/*", "package-lock.json"]))
check("defaults for what is left out", (p["install"]["needs"], p["install"]["retry"], p["test"]["retry"]), ([], 0, 2))
def why(text):
    try:
        parse(text)
    except ValueError as e:
        return str(e)
    return "no error"
check("a misspelt setting is an error, with its line", ("line 3" in why("step a\n run: x\n need: b"), "need" in why("step a\n run: x\n need: b")), (True, True))
check("a step twice", "line 3" in why("step a\n run: x\nstep a\n run: y"), True)
check("an unknown dependency is named", "biuld" in why("step a\n run: x\n needs: biuld"), True)
check("nothing to run, or no steps at all", (why("step a") != "no error", why("") != "no error"), (True, True))
check("a bad retry", "line 3" in why("step a\n run: x\n retry: lots"), True)
== hint
A line that starts without a space opens a step. Indented lines belong to the last one opened.
== hint
`line.strip().partition(":")` splits at the first colon only.
== hint
Check `needs` after reading everything, since a step may need one written further down.
== solution
def parse(text):
    """{name: {"run": str, "needs": [...], "files": [...], "retry": int}}, in the order written."""
    steps, current = {}, None
    for number, line in enumerate(text.splitlines(), 1):
        def fail(why):
            raise ValueError(f"line {number}: {why}")
        if not line.strip() or line.strip().startswith("#"):
            continue
        if not line[0].isspace():
            word, _, name = line.strip().partition(" ")
            name = name.strip()
            if word != "step" or not name:
                fail("expected 'step NAME'")
            if name in steps:
                fail(f"step '{name}' is defined twice")
            current = steps[name] = {"run": "", "needs": [], "files": [], "retry": 0}
            continue
        if current is None:
            fail("a setting before the first step")
        key, colon, value = line.strip().partition(":")
        value = value.strip()
        if not colon:
            fail("expected 'key: value'")
        if key == "run":
            current["run"] = value
        elif key in ("needs", "files"):
            current[key] = [v.strip() for v in value.split(",") if v.strip()]
        elif key == "retry":
            if not value.isdigit():
                fail("retry must be a whole number")
            current["retry"] = int(value)
        else:
            fail(f"unknown setting '{key}'")
    if not steps:
        raise ValueError("no steps")
    for name, step in steps.items():
        if not step["run"]:
            raise ValueError(f"step '{name}' has nothing to run")
        for need in step["needs"]:
            if need not in steps:
                raise ValueError(f"step '{name}' needs unknown step '{need}'")
    return steps
== why
The strictness is the point. A runner that ignores `need:` because it expected `needs:` will deploy before testing and report success. Ben could have asked for YAML. Python's standard library can't read it, and a format with a handful of settings is quick to read and gives exact error messages.
@end

@milestone Find the order
Write `order(steps)`: every name once, each after all it needs. When several are ready, take the one written first, so that the same file always runs the same way. If steps need each other in a circle, raise `ValueError` containing `circular` and the names in the circle, and no others.
== tests
def mk(**needs):
    return {name: {"run": "x", "needs": n.split(), "files": [], "retry": 0} for name, n in needs.items()}
check("needs come first", order(mk(deploy="build test", test="build", build="")), ["build", "test", "deploy"])
check("otherwise the file order holds", order(mk(b="", a="", c="")), ["b", "a", "c"])
check("a step freed early goes before later ones", order(mk(a="", b="a", c="")), ["a", "b", "c"])
def why(steps):
    try:
        order(steps)
    except ValueError as e:
        return str(e)
    return "no error"
msg = why(mk(start="", alpha="gamma", bravo="alpha", gamma="bravo", after="alpha"))
check("a circle is refused, and its steps named", all(x in msg for x in ["alpha", "bravo", "gamma", "circular"]), True)
check("innocent steps are not blamed", ("start" in msg, "after" in msg), (False, False))
check("a step that needs itself is a circle", "circular" in why(mk(a="a")), True)
== hint
Repeatedly take the first step, in file order, that isn't done and whose needs all are.
== hint
If none is ready and some remain, there is a circle.
== hint
To name it, start at any remaining step and keep following an unfinished need until you meet a name again. The circle starts at that name.
== solution
def parse(text):
    """{name: {"run": str, "needs": [...], "files": [...], "retry": int}}, in the order written."""
    steps, current = {}, None
    for number, line in enumerate(text.splitlines(), 1):
        def fail(why):
            raise ValueError(f"line {number}: {why}")
        if not line.strip() or line.strip().startswith("#"):
            continue
        if not line[0].isspace():
            word, _, name = line.strip().partition(" ")
            name = name.strip()
            if word != "step" or not name:
                fail("expected 'step NAME'")
            if name in steps:
                fail(f"step '{name}' is defined twice")
            current = steps[name] = {"run": "", "needs": [], "files": [], "retry": 0}
            continue
        if current is None:
            fail("a setting before the first step")
        key, colon, value = line.strip().partition(":")
        value = value.strip()
        if not colon:
            fail("expected 'key: value'")
        if key == "run":
            current["run"] = value
        elif key in ("needs", "files"):
            current[key] = [v.strip() for v in value.split(",") if v.strip()]
        elif key == "retry":
            if not value.isdigit():
                fail("retry must be a whole number")
            current["retry"] = int(value)
        else:
            fail(f"unknown setting '{key}'")
    if not steps:
        raise ValueError("no steps")
    for name, step in steps.items():
        if not step["run"]:
            raise ValueError(f"step '{name}' has nothing to run")
        for need in step["needs"]:
            if need not in steps:
                raise ValueError(f"step '{name}' needs unknown step '{need}'")
    return steps

def order(steps):
    """Step names so that each comes after everything it needs. Ties go in file order."""
    done = []
    while len(done) < len(steps):
        ready = next((n for n, s in steps.items() if n not in done and all(x in done for x in s["needs"])), None)
        if ready is None:
            path = [next(n for n in steps if n not in done)]
            while True:
                after = next(x for x in steps[path[-1]]["needs"] if x not in done)
                if after in path:
                    cycle = path[path.index(after):] + [after]
                    raise ValueError("circular dependency: " + " -> ".join(cycle))
                path.append(after)
        done.append(ready)
    return done
== why
This is a topological sort. Scanning from the top each time costs more than a queue would, and with fourteen steps nobody can tell. In return the order is stable and obvious. A predictable runner is easier to trust than a fast one.
@end

@milestone Run, and stop when it breaks
Write `run(steps, execute)`, returning `{name: {"status", "attempts", "output"}}` in the order dealt with. Status is `passed`, `failed` or `skipped`. After a failure, no further step starts.

Then there's Ben's chat message. Add a setting `when: always` to `parse`. Such steps run after all the others, whether or not anything failed. A normal step can't need one. Leave `order` as it is, and arrange this in `run`.
== tests
PIPE = """
step notify
  run: send-message
  when: always
step build
  run: make
step test
  run: make test
  needs: build
step deploy
  run: ship
  needs: test
"""
def fake(failing=()):
    seen = []
    def execute(name, command):
        seen.append((name, command))
        return (1, "boom") if name in failing else (0, "ok")
    return execute, seen
ex, seen = fake()
r = run(parse(PIPE), ex)
check("everything runs in order, the message last", seen, [("build", "make"), ("test", "make test"), ("deploy", "ship"), ("notify", "send-message")])
check("and passes", [r[n]["status"] for n in r], ["passed"] * 4)
ex, seen = fake({"build"})
r = run(parse(PIPE), ex)
check("after a failure nothing else starts, except the message", [n for n, _ in seen], ["build", "notify"])
check("the report says what was skipped", [(n, r[n]["status"]) for n in r], [("build", "failed"), ("test", "skipped"), ("deploy", "skipped"), ("notify", "passed")])
check("output is kept", (r["build"]["output"], r["test"]["attempts"]), ("boom", 0))
def why(text):
    try:
        parse(text)
    except ValueError as e:
        return str(e)
    return "no error"
check("a normal step can't wait for a final one", why("step a\n run: x\n when: always\nstep b\n run: y\n needs: a") != "no error", True)
check("'when' has one value", "line 3" in why("step a\n run: x\n when: sometimes"), True)
== hint
Split the ordered names into normal ones and `always` ones, and join them in that order.
== hint
One flag remembers that something failed. Skipped steps have 0 attempts and no output.
== hint
Don't forget to give every step a `when`, empty by default.
== solution
def parse(text):
    """{name: {"run": str, "needs": [...], "files": [...], "retry": int}}, in the order written."""
    steps, current = {}, None
    for number, line in enumerate(text.splitlines(), 1):
        def fail(why):
            raise ValueError(f"line {number}: {why}")
        if not line.strip() or line.strip().startswith("#"):
            continue
        if not line[0].isspace():
            word, _, name = line.strip().partition(" ")
            name = name.strip()
            if word != "step" or not name:
                fail("expected 'step NAME'")
            if name in steps:
                fail(f"step '{name}' is defined twice")
            current = steps[name] = {"run": "", "needs": [], "files": [], "retry": 0, "when": ""}
            continue
        if current is None:
            fail("a setting before the first step")
        key, colon, value = line.strip().partition(":")
        value = value.strip()
        if not colon:
            fail("expected 'key: value'")
        if key == "run":
            current["run"] = value
        elif key in ("needs", "files"):
            current[key] = [v.strip() for v in value.split(",") if v.strip()]
        elif key == "retry":
            if not value.isdigit():
                fail("retry must be a whole number")
            current["retry"] = int(value)
        elif key == "when":
            if value != "always":
                fail("the only 'when' is 'always'")
            current["when"] = value
        else:
            fail(f"unknown setting '{key}'")
    if not steps:
        raise ValueError("no steps")
    for name, step in steps.items():
        if not step["run"]:
            raise ValueError(f"step '{name}' has nothing to run")
        for need in step["needs"]:
            if need not in steps:
                raise ValueError(f"step '{name}' needs unknown step '{need}'")
            if steps[need]["when"] == "always" and step["when"] != "always":
                raise ValueError(f"step '{name}' can't need '{need}', which runs at the end")
    return steps

def order(steps):
    """Step names so that each comes after everything it needs. Ties go in file order."""
    done = []
    while len(done) < len(steps):
        ready = next((n for n, s in steps.items() if n not in done and all(x in done for x in s["needs"])), None)
        if ready is None:
            path = [next(n for n in steps if n not in done)]
            while True:
                after = next(x for x in steps[path[-1]]["needs"] if x not in done)
                if after in path:
                    cycle = path[path.index(after):] + [after]
                    raise ValueError("circular dependency: " + " -> ".join(cycle))
                path.append(after)
        done.append(ready)
    return done

def run(steps, execute):
    """{name: {"status", "attempts", "output"}} in the order things were dealt with."""
    names = order(steps)
    names = [n for n in names if steps[n]["when"] != "always"] + [n for n in names if steps[n]["when"] == "always"]
    results, broken = {}, False
    for name in names:
        step = steps[name]
        if broken and step["when"] != "always":
            results[name] = {"status": "skipped", "attempts": 0, "output": ""}
            continue
        code, output = execute(name, step["run"])
        status = "passed" if code == 0 else "failed"
        broken = broken or code != 0
        results[name] = {"status": status, "attempts": 1, "output": output}
    return results
== why
Stopping everything is blunt. Steps that don't depend on the failed one could safely continue and tell you about a second problem in the same run. Ben asked for a release, where carrying on after a failure is the risky choice. For a test suite you might choose the opposite.
@end

@milestone The flaky test
Honour `retry`: a failing step is tried again up to that many more times. `attempts` counts the tries and `output` is the last one. If `execute` raises an exception, that attempt failed, and the output says what was raised.
== tests
def script(*codes):
    left = list(codes)
    def execute(name, command):
        c = left.pop(0)
        if c == "crash":
            raise TimeoutError("no answer")
        return c, f"exit {c}"
    return execute, left
one = lambda retry: parse(f"step e2e\n run: browser\n retry: {retry}")
ex, left = script(1, 0, 0)
r = run(one(2), ex)["e2e"]
check("a flaky step passes on the second go", (r["status"], r["attempts"], r["output"]), ("passed", 2, "exit 0"))
check("and is not run a third time", left, [0])
ex, _ = script(1, 1, 1)
r = run(one(2), ex)["e2e"]
check("two retries means three attempts, then failed", (r["status"], r["attempts"]), ("failed", 3))
ex, _ = script(1)
check("no retry unless asked", run(one(0), ex)["e2e"]["attempts"], 1)
ex, _ = script("crash", 0)
check("a crash is a failed attempt, not the end of the runner", run(one(1), ex)["e2e"]["status"], "passed")
ex, _ = script("crash")
r = run(one(0), ex)["e2e"]
check("and says what happened", (r["status"], "no answer" in r["output"]), ("failed", True))
== hint
`range(1, retry + 2)` gives the attempt numbers.
== hint
Leave the loop as soon as the exit code is 0.
== hint
Catch `Exception` around the call to `execute`, and turn it into an exit code of 1 and a message.
== solution
def parse(text):
    """{name: {"run": str, "needs": [...], "files": [...], "retry": int}}, in the order written."""
    steps, current = {}, None
    for number, line in enumerate(text.splitlines(), 1):
        def fail(why):
            raise ValueError(f"line {number}: {why}")
        if not line.strip() or line.strip().startswith("#"):
            continue
        if not line[0].isspace():
            word, _, name = line.strip().partition(" ")
            name = name.strip()
            if word != "step" or not name:
                fail("expected 'step NAME'")
            if name in steps:
                fail(f"step '{name}' is defined twice")
            current = steps[name] = {"run": "", "needs": [], "files": [], "retry": 0, "when": ""}
            continue
        if current is None:
            fail("a setting before the first step")
        key, colon, value = line.strip().partition(":")
        value = value.strip()
        if not colon:
            fail("expected 'key: value'")
        if key == "run":
            current["run"] = value
        elif key in ("needs", "files"):
            current[key] = [v.strip() for v in value.split(",") if v.strip()]
        elif key == "retry":
            if not value.isdigit():
                fail("retry must be a whole number")
            current["retry"] = int(value)
        elif key == "when":
            if value != "always":
                fail("the only 'when' is 'always'")
            current["when"] = value
        else:
            fail(f"unknown setting '{key}'")
    if not steps:
        raise ValueError("no steps")
    for name, step in steps.items():
        if not step["run"]:
            raise ValueError(f"step '{name}' has nothing to run")
        for need in step["needs"]:
            if need not in steps:
                raise ValueError(f"step '{name}' needs unknown step '{need}'")
            if steps[need]["when"] == "always" and step["when"] != "always":
                raise ValueError(f"step '{name}' can't need '{need}', which runs at the end")
    return steps

def order(steps):
    """Step names so that each comes after everything it needs. Ties go in file order."""
    done = []
    while len(done) < len(steps):
        ready = next((n for n, s in steps.items() if n not in done and all(x in done for x in s["needs"])), None)
        if ready is None:
            path = [next(n for n in steps if n not in done)]
            while True:
                after = next(x for x in steps[path[-1]]["needs"] if x not in done)
                if after in path:
                    cycle = path[path.index(after):] + [after]
                    raise ValueError("circular dependency: " + " -> ".join(cycle))
                path.append(after)
        done.append(ready)
    return done

def attempt(step, name, execute):
    """Runs one step, again if it fails and may be retried."""
    for tries in range(1, step["retry"] + 2):
        try:
            code, output = execute(name, step["run"])
        except Exception as error:
            code, output = 1, f"{type(error).__name__}: {error}"
        if code == 0:
            break
    return {"status": "passed" if code == 0 else "failed", "attempts": tries, "output": output}

def run(steps, execute):
    """{name: {"status", "attempts", "output"}} in the order things were dealt with."""
    names = order(steps)
    names = [n for n in names if steps[n]["when"] != "always"] + [n for n in names if steps[n]["when"] == "always"]
    results, broken = {}, False
    for name in names:
        step = steps[name]
        if broken and step["when"] != "always":
            results[name] = {"status": "skipped", "attempts": 0, "output": ""}
            continue
        results[name] = attempt(step, name, execute)
        broken = broken or results[name]["status"] == "failed"
    return results
== why
Retrying keeps releases moving, and it also hides real bugs: a race that fails one time in three is still in the product. That is why the retry is set per step, off by default, and counted. Someone should fix the flaky test, and the count is how they will know which.
@end

@milestone Don't do it twice
`run(steps, execute, files=None, cache=None)`, where `files` maps paths to contents. A step with `files:` patterns (matched with `fnmatch`) gets a fingerprint of its command, the matching paths and contents, and the fingerprints of what it needs. If a pass is stored under it in `cache`, don't run it: status `cached`, 0 attempts, the stored output.

Store passes only. Never cache a step without `files`, a `when: always` step, or one that needs an uncacheable step.
== tests
PIPE = """
step install
  run: npm ci
  files: lock.json
step build
  run: npm run build
  needs: install
  files: src/*
step smoke
  run: curl site
  needs: build
"""
ran = []
def execute(name, command):
    ran.append(name)
    return (1, "bad") if "BUG" in files.get("src/app.js", "") and name == "build" else (0, "fine")
files = {"lock.json": "1", "src/app.js": "a", "README.md": "hi"}
cache = {}
def go(text=PIPE):
    ran.clear()
    return [s["status"] for s in run(parse(text), execute, files, cache).values()]
check("the first time everything runs", (go(), ran), (["passed"] * 3, ["install", "build", "smoke"]))
check("then unchanged steps come from the cache", (go(), ran), (["cached", "cached", "passed"], ["smoke"]))
files["README.md"] = "new"
check("a file no step reads changes nothing", (go(), ran), (["cached", "cached", "passed"], ["smoke"]))
files["src/app.js"] = "b"
check("a changed source file rebuilds, without installing again", (go(), ran), (["cached", "passed", "passed"], ["build", "smoke"]))
files["lock.json"] = "2"
check("a change upstream reruns what depends on it", (go(), ran), (["passed", "passed", "passed"], ["install", "build", "smoke"]))
files["src/new.js"] = ""
go()
check("so does a new file", "build" in ran, True)
del files["src/new.js"]
check("a new command is not the old result", (go(PIPE.replace("npm run build", "npm run build --prod")), "build" in ran), (["cached", "passed", "passed"], True))
files["src/app.js"] = "BUG"
check("failures are never remembered", (go(), go(), ran), (["cached", "failed", "skipped"], ["cached", "failed", "skipped"], ["build"]))
check("without a cache everything runs", [s["status"] for s in run(parse("step a\n run: x\n files: *"), lambda n, c: (0, ""), {}).values()], ["passed"])
== hint
Sort the matching `(path, body)` pairs, so that the order of the dictionary doesn't matter.
== hint
`hashlib.sha256(json.dumps([...]).encode()).hexdigest()` makes the fingerprint.
== hint
Keep each step's key in a dictionary while running, `None` when it has none. Dependents put those keys in their own.
== solution
import hashlib
import json
from fnmatch import fnmatch

def parse(text):
    """{name: {"run": str, "needs": [...], "files": [...], "retry": int}}, in the order written."""
    steps, current = {}, None
    for number, line in enumerate(text.splitlines(), 1):
        def fail(why):
            raise ValueError(f"line {number}: {why}")
        if not line.strip() or line.strip().startswith("#"):
            continue
        if not line[0].isspace():
            word, _, name = line.strip().partition(" ")
            name = name.strip()
            if word != "step" or not name:
                fail("expected 'step NAME'")
            if name in steps:
                fail(f"step '{name}' is defined twice")
            current = steps[name] = {"run": "", "needs": [], "files": [], "retry": 0, "when": ""}
            continue
        if current is None:
            fail("a setting before the first step")
        key, colon, value = line.strip().partition(":")
        value = value.strip()
        if not colon:
            fail("expected 'key: value'")
        if key == "run":
            current["run"] = value
        elif key in ("needs", "files"):
            current[key] = [v.strip() for v in value.split(",") if v.strip()]
        elif key == "retry":
            if not value.isdigit():
                fail("retry must be a whole number")
            current["retry"] = int(value)
        elif key == "when":
            if value != "always":
                fail("the only 'when' is 'always'")
            current["when"] = value
        else:
            fail(f"unknown setting '{key}'")
    if not steps:
        raise ValueError("no steps")
    for name, step in steps.items():
        if not step["run"]:
            raise ValueError(f"step '{name}' has nothing to run")
        for need in step["needs"]:
            if need not in steps:
                raise ValueError(f"step '{name}' needs unknown step '{need}'")
            if steps[need]["when"] == "always" and step["when"] != "always":
                raise ValueError(f"step '{name}' can't need '{need}', which runs at the end")
    return steps

def order(steps):
    """Step names so that each comes after everything it needs. Ties go in file order."""
    done = []
    while len(done) < len(steps):
        ready = next((n for n, s in steps.items() if n not in done and all(x in done for x in s["needs"])), None)
        if ready is None:
            path = [next(n for n in steps if n not in done)]
            while True:
                after = next(x for x in steps[path[-1]]["needs"] if x not in done)
                if after in path:
                    cycle = path[path.index(after):] + [after]
                    raise ValueError("circular dependency: " + " -> ".join(cycle))
                path.append(after)
        done.append(ready)
    return done

def attempt(step, name, execute):
    """Runs one step, again if it fails and may be retried."""
    for tries in range(1, step["retry"] + 2):
        try:
            code, output = execute(name, step["run"])
        except Exception as error:
            code, output = 1, f"{type(error).__name__}: {error}"
        if code == 0:
            break
    return {"status": "passed" if code == 0 else "failed", "attempts": tries, "output": output}

def cache_key(step, files, need_keys):
    """A fingerprint of everything that can change the result, or None if we can't know."""
    if not step["files"] or step["when"] == "always" or None in need_keys:
        return None
    inputs = sorted((path, body) for path, body in files.items() if any(fnmatch(path, p) for p in step["files"]))
    return hashlib.sha256(json.dumps([step["run"], inputs, need_keys]).encode()).hexdigest()

def run(steps, execute, files=None, cache=None):
    """{name: {"status", "attempts", "output"}} in the order things were dealt with."""
    names = order(steps)
    names = [n for n in names if steps[n]["when"] != "always"] + [n for n in names if steps[n]["when"] == "always"]
    files = files or {}
    cache = {} if cache is None else cache
    results, keys, broken = {}, {}, False
    for name in names:
        step = steps[name]
        if broken and step["when"] != "always":
            results[name] = {"status": "skipped", "attempts": 0, "output": ""}
            continue
        key = keys[name] = cache_key(step, files, [keys.get(n) for n in step["needs"]])
        if key is not None and key in cache:
            results[name] = {"status": "cached", "attempts": 0, "output": cache[key]}
            continue
        results[name] = attempt(step, name, execute)
        if key is not None and results[name]["status"] == "passed":
            cache[key] = results[name]["output"]
        broken = broken or results[name]["status"] == "failed"
    return results
== why
A cache is only as honest as its list of inputs. If `build` also reads `config.json` and nobody listed it, you ship the old settings and the report says all is well. So no `files` means no caching: the slow mistake is cheaper than the wrong one. Real tools add the version of the compiler and the environment for the same reason.
@end

@milestone Say what happened
Write `summary(results)` and `main(text, execute, files=None, cache=None)`, which returns `(exit_code, report)`.

One line per step: `ok`, `cached`, `FAILED` or `skipped`, then the name. Add `(2 attempts, flaky)` to a pass that needed retries, and `(3 attempts)` to a failure that had them. Under a failure, the last 5 lines of its output (a final newline doesn't add an empty one), indented 4 spaces. End with `PASS: ` or `FAIL: ` and the counts, in the order failed, passed, cached, skipped, leaving out zeros, such as `FAIL: 1 failed, 2 passed, 1 skipped`.

Exit code 0 for success, 1 for a failed step, 2 with `ERROR: ...` for a pipeline that can't be run.
== tests
PIPE = """
step build
  run: make
  files: src/*
step e2e
  run: browser
  needs: build
  retry: 1
step deploy
  run: ship
  needs: e2e
step notify
  run: message
  when: always
"""
def world(fail=(), flaky=()):
    seen = []
    def execute(name, command):
        seen.append(name)
        if name in fail or (name in flaky and seen.count(name) == 1):
            return 1, "\n".join(f"line {i}" for i in range(1, 21)) + "\n"
        return 0, "quiet success"
    return execute
code, text = main(PIPE, world(flaky={"e2e"}), {"src/a": "1"})
check("success is exit code 0", code, 0)
check("one line per step, then the verdict", [l.split()[0] for l in text.splitlines()], ["ok", "ok", "ok", "ok", "PASS:"])
check("a flaky pass is called out", "e2e (2 attempts, flaky)" in text, True)
check("successful output stays quiet", "quiet success" in text, False)
cache = {}
main(PIPE, world(), {"src/a": "1"}, cache)
code, text = main(PIPE, world(fail={"e2e"}), {"src/a": "1"}, cache)
check("a failure is exit code 1", code, 1)
check("the last line adds it up", text.splitlines()[-1], "FAIL: 1 failed, 1 passed, 1 cached, 1 skipped")
check("the end of the failed output is shown", ("    line 20" in text.splitlines(), "    line 16" in text.splitlines(), "    line 15" in text.splitlines()), (True, True, False))
code, text = main("step a\n run: x\n needs: a", world())
check("a broken pipeline runs nothing and exits 2", (code, text.startswith("ERROR:"), "circular" in text), (2, True, True))
check("so does a typo", main("stpe a", world())[0], 2)
== hint
`f"{label:<8}{name}"` lines the names up.
== hint
`output.rstrip().splitlines()[-5:]` is the tail.
== hint
Call `parse` and `order` inside one `try`, before anything runs.
== solution
import hashlib
import json
from fnmatch import fnmatch

def parse(text):
    """{name: {"run": str, "needs": [...], "files": [...], "retry": int}}, in the order written."""
    steps, current = {}, None
    for number, line in enumerate(text.splitlines(), 1):
        def fail(why):
            raise ValueError(f"line {number}: {why}")
        if not line.strip() or line.strip().startswith("#"):
            continue
        if not line[0].isspace():
            word, _, name = line.strip().partition(" ")
            name = name.strip()
            if word != "step" or not name:
                fail("expected 'step NAME'")
            if name in steps:
                fail(f"step '{name}' is defined twice")
            current = steps[name] = {"run": "", "needs": [], "files": [], "retry": 0, "when": ""}
            continue
        if current is None:
            fail("a setting before the first step")
        key, colon, value = line.strip().partition(":")
        value = value.strip()
        if not colon:
            fail("expected 'key: value'")
        if key == "run":
            current["run"] = value
        elif key in ("needs", "files"):
            current[key] = [v.strip() for v in value.split(",") if v.strip()]
        elif key == "retry":
            if not value.isdigit():
                fail("retry must be a whole number")
            current["retry"] = int(value)
        elif key == "when":
            if value != "always":
                fail("the only 'when' is 'always'")
            current["when"] = value
        else:
            fail(f"unknown setting '{key}'")
    if not steps:
        raise ValueError("no steps")
    for name, step in steps.items():
        if not step["run"]:
            raise ValueError(f"step '{name}' has nothing to run")
        for need in step["needs"]:
            if need not in steps:
                raise ValueError(f"step '{name}' needs unknown step '{need}'")
            if steps[need]["when"] == "always" and step["when"] != "always":
                raise ValueError(f"step '{name}' can't need '{need}', which runs at the end")
    return steps

def order(steps):
    """Step names so that each comes after everything it needs. Ties go in file order."""
    done = []
    while len(done) < len(steps):
        ready = next((n for n, s in steps.items() if n not in done and all(x in done for x in s["needs"])), None)
        if ready is None:
            path = [next(n for n in steps if n not in done)]
            while True:
                after = next(x for x in steps[path[-1]]["needs"] if x not in done)
                if after in path:
                    cycle = path[path.index(after):] + [after]
                    raise ValueError("circular dependency: " + " -> ".join(cycle))
                path.append(after)
        done.append(ready)
    return done

def attempt(step, name, execute):
    """Runs one step, again if it fails and may be retried."""
    for tries in range(1, step["retry"] + 2):
        try:
            code, output = execute(name, step["run"])
        except Exception as error:
            code, output = 1, f"{type(error).__name__}: {error}"
        if code == 0:
            break
    return {"status": "passed" if code == 0 else "failed", "attempts": tries, "output": output}

def cache_key(step, files, need_keys):
    """A fingerprint of everything that can change the result, or None if we can't know."""
    if not step["files"] or step["when"] == "always" or None in need_keys:
        return None
    inputs = sorted((path, body) for path, body in files.items() if any(fnmatch(path, p) for p in step["files"]))
    return hashlib.sha256(json.dumps([step["run"], inputs, need_keys]).encode()).hexdigest()

def run(steps, execute, files=None, cache=None):
    """{name: {"status", "attempts", "output"}} in the order things were dealt with."""
    names = order(steps)
    names = [n for n in names if steps[n]["when"] != "always"] + [n for n in names if steps[n]["when"] == "always"]
    files = files or {}
    cache = {} if cache is None else cache
    results, keys, broken = {}, {}, False
    for name in names:
        step = steps[name]
        if broken and step["when"] != "always":
            results[name] = {"status": "skipped", "attempts": 0, "output": ""}
            continue
        key = keys[name] = cache_key(step, files, [keys.get(n) for n in step["needs"]])
        if key is not None and key in cache:
            results[name] = {"status": "cached", "attempts": 0, "output": cache[key]}
            continue
        results[name] = attempt(step, name, execute)
        if key is not None and results[name]["status"] == "passed":
            cache[key] = results[name]["output"]
        broken = broken or results[name]["status"] == "failed"
    return results

LABELS = {"passed": "ok", "cached": "cached", "failed": "FAILED", "skipped": "skipped"}

def summary(results):
    """The report a tired person reads at 6 pm."""
    lines = []
    for name, r in results.items():
        note = ""
        if r["attempts"] > 1:
            note = f" ({r['attempts']} attempts, flaky)" if r["status"] == "passed" else f" ({r['attempts']} attempts)"
        lines.append(f"{LABELS[r['status']]:<8}{name}{note}")
        if r["status"] == "failed":
            lines += ["    " + text for text in r["output"].rstrip().splitlines()[-5:]]
    statuses = [r["status"] for r in results.values()]
    counts = ", ".join(f"{statuses.count(s)} {s}" for s in ("failed", "passed", "cached", "skipped") if s in statuses)
    lines.append(("FAIL: " if "failed" in statuses else "PASS: ") + counts)
    return "\n".join(lines)

def main(text, execute, files=None, cache=None):
    """(exit code, report). 0 is success, 1 a failed step, 2 a pipeline we can't run."""
    try:
        steps = parse(text)
        order(steps)
    except ValueError as error:
        return 2, f"ERROR: {error}"
    results = run(steps, execute, files, cache)
    failed = any(r["status"] == "failed" for r in results.values())
    return int(failed), summary(results)
== why
Silence for what worked and detail for what didn't: a person looking at 2,000 lines of successful install messages will miss the one that matters. The separate exit code 2 lets another program tell "your code is broken" from "your pipeline file is broken".
@end
