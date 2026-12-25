---
title: Terminus: build a tiny database
goal: Build a key-value store that keeps its data through a crash, and say what it guarantees.
min: 60
capstone: yes
needs: py/files, py/classes, py/errors, py/testing, py/complexity
---
A **key-value store** is a dictionary that's still there after the program stops. You give it a key and a value, and later you ask for the key. You're going to build one, and then break it on purpose.

The method is the one you'd use for any system with state. Keep the data in memory, where reading is fast. Write every **change** to the end of a file, called a **log**, before applying it. After a crash, read the log from the top and apply each change again, which is called **replaying** it.

Adding a line to the end of a file costs about the same whether the file holds ten lines or ten million. Saving the whole dictionary after each change would cost more as it grows.

Each line of our log is one change, as JSON:

```json
["set", "stock:pens", 40]
["set", "stock:ink", 7]
["del", "stock:pens"]
```

@walk text A crash, and a tidy-up
== step
| row Log: set a 1 | set b 2 | set a 3
| row Memory: a=3 | b=2
Three changes, applied in order. The later `set a` replaced the earlier value in memory, but both lines stay in the log.
== step
| row Log: set a 1 | set b 2 | set a 3 | set c (cut off)
The power fails while the fourth line is being written, and only part of it reaches the file. The program never got as far as saying "saved".
== step
| row Memory: a=3 | b=2
| ask: The restarted program reads four lines, and the last is half a line. What should it do? :: apply three and drop the fourth | refuse all four | guess the rest of the fourth
On restart, memory is empty and the log is replayed from the top.
== step
| row Log: set a 1 | set b 2 | set a 3
The half line is cut off the file, so the next change starts on a clean line.
== step
| row Log: set a 3 | set b 2
**Compaction** rewrites the log with one `set` for each key that still exists. Replaying these two lines gives the same memory as replaying three.
@end

@quiz During a restart, line 3 of a 500-line log can't be read. Lines 4 to 500 are fine. What should the database do?
- Skip line 3 and carry on | Line 3 might have been a delete, or the only write of an important key. Carrying on would hand out wrong data with no sign that anything happened.
+ Stop with an error that names the line | Right. A crash can only damage the end of a file that grows at the end. A broken line followed by good ones means something else went wrong, and a person should look.
- Drop line 3 and everything after it | That throws away 497 changes that were confirmed.
- Start empty | Then the next changes are written into a log whose history the program is ignoring.
@end

@code py Step 1: the store in memory
Build `Store` with `set`, `get`, `delete`, and support for `len(store)` and `key in store`. Every change is appended to `self.log` as a line of JSON **before** it changes `self.data`. `get` returns `None` for a missing key. Deleting a missing key does nothing and logs nothing.
== starter
import json

class Store:
    def __init__(self):
        self.data = {}
        self.log = []

    def set(self, key, value):
        pass

    def get(self, key):
        pass

    def delete(self, key):
        pass
== solution
import json

class Store:
    def __init__(self):
        self.data = {}
        self.log = []

    def set(self, key, value):
        self.log.append(json.dumps(["set", key, value]))
        self.data[key] = value

    def get(self, key):
        return self.data.get(key)

    def delete(self, key):
        if key in self.data:
            self.log.append(json.dumps(["del", key]))
            del self.data[key]

    def __len__(self):
        return len(self.data)

    def __contains__(self, key):
        return key in self.data
== tests
import json
s = Store()
s.set("a", 1); s.set("a", 2); s.set("b", None)
check("reads the latest value", s.get("a"), 2)
check("missing key", s.get("zzz"), None)
check("len counts keys", len(s), 2)
check("a key holding None is still there", "b" in s, True)
s.delete("a"); s.delete("a")
check("deleted", ("a" in s, len(s)), (False, 1))
check("one log line for each real change", [json.loads(x) for x in s.log], [["set", "a", 1], ["set", "a", 2], ["set", "b", None], ["del", "a"]])
try:
    s.set("c", {1, 2})
except TypeError:
    pass
check("a value that can't be logged isn't stored", "c" in s, False)
== wrong
import json
class Store:
    def __init__(self):
        self.data = {}; self.log = []
    def set(self, key, value):
        self.log.append(json.dumps(["set", key, value])); self.data[key] = value
    def get(self, key): return self.data.get(key)
    def delete(self, key):
        self.log.append(json.dumps(["del", key])); self.data.pop(key, None)
    def __len__(self): return len(self.data)
    def __contains__(self, key): return key in self.data
== wrong
import json
class Store:
    def __init__(self):
        self.data = {}; self.log = []
    def set(self, key, value):
        self.data[key] = value; self.log.append(json.dumps(["set", key, value]))
    def get(self, key): return self.data.get(key)
    def delete(self, key):
        if key in self.data:
            self.log.append(json.dumps(["del", key])); del self.data[key]
    def __len__(self): return len(self.data)
    def __contains__(self, key): return key in self.data
== hint
`len(s)` calls `__len__`, and `key in s` calls `__contains__`.
== hint
In `set`, build and append the line first. If `json.dumps` raises, the data is then untouched.
== why
This order is called **write-ahead logging**. If memory changed first and the logging then failed, readers would see a value that a restart would lose.
@end

@code py Step 2: replay the log
Write `recover(log)`, which takes a list of log lines and returns the dictionary they describe. A crash may have cut the **last** line short, so ignore it if it can't be read. An unreadable line anywhere else is damage: raise `ValueError` with its line number, counting from 1.
== starter
import json

def recover(log):
    data = {}
    for line in log:
        entry = json.loads(line)
    return data
== solution
import json

def recover(log):
    data = {}
    for number, line in enumerate(log, start=1):
        try:
            entry = json.loads(line)
        except json.JSONDecodeError as error:
            if number == len(log):
                break
            raise ValueError(f"log damaged at line {number}") from error
        if entry[0] == "set":
            data[entry[1]] = entry[2]
        else:
            data.pop(entry[1], None)
    return data
== tests
good = ['["set", "a", 1]', '["set", "b", 2]', '["del", "a"]']
check("replays", recover(good), {"b": 2})
check("ignores a torn last line", recover(good + ['["set", "c", ']), {"b": 2})
try:
    recover(['["set", "a", 1]', '["se', '["set", "b", 2]']); message = "no error"
except ValueError as e:
    message = str(e)
check("refuses damage in the middle and names line 2", "2" in message and "line" in message.lower())
check("empty log", recover([]), {})
== wrong
import json
def recover(log):
    data = {}
    for line in log:
        try: entry = json.loads(line)
        except ValueError: continue
        if entry[0] == "set": data[entry[1]] = entry[2]
        else: data.pop(entry[1], None)
    return data
== hint
`enumerate(log, start=1)` gives each line with its number. The last line's number equals `len(log)`.
== hint
`json.JSONDecodeError` is a kind of `ValueError`. Catch it, then decide: the last line, or damage?
== why
The store forgives in the one place where a crash is expected to leave a mess, and stops everywhere else. `raise ... from error` keeps the JSON error in the traceback for whoever has to repair the file.
@end

@code py Step 3: compaction
Setting one counter a million times leaves a million lines for one key. Write `compact(log)`, which returns the shortest log that rebuilds the same data, with keys in the order a replayed dictionary would hold them. You may assume every line is good.
== starter
import json

def compact(log):
    return log
== solution
import json

def compact(log):
    data = {}
    for line in log:
        entry = json.loads(line)
        if entry[0] == "set":
            data[entry[1]] = entry[2]
        else:
            data.pop(entry[1], None)
    return [json.dumps(["set", k, v]) for k, v in data.items()]
== tests
import json
log = [json.dumps(["set", "n", i]) for i in range(1000)] + ['["set", "x", 1]', '["del", "x"]']
check("one line left", compact(log), ['["set", "n", 999]'])
check("order kept", compact(['["set", "b", 1]', '["set", "a", 2]', '["set", "b", 3]']), ['["set", "b", 3]', '["set", "a", 2]'])
check("a key set again after a delete goes to the end", compact(['["set", "a", 1]', '["set", "b", 2]', '["del", "a"]', '["set", "a", 3]']), ['["set", "b", 2]', '["set", "a", 3]'])
== wrong
import json
def compact(log):
    seen = {}
    for line in log:
        seen[json.loads(line)[1]] = line
    return list(seen.values())
== hint
You've already written the hard part: replaying.
== hint
Replay into a dictionary, then make one `set` line for each key that's left.
== why
A dictionary keeps the order keys were first inserted, and deleting then setting a key inserts it afresh. Keeping only the last line per key isn't enough: that line may be a delete, or sit in the wrong position.
@end

## Put the log on disk

A list in memory vanishes with the program, so the log now goes in a file. Three details decide whether it survives.

**Forcing it out.** `f.write` puts text in a buffer inside your program. `f.flush()` hands the buffer to the operating system, which may still hold it in memory for a while. `os.fsync(f.fileno())` asks the system to put it on the disk now. Only then can a power cut not take it.

**What counts as written.** Each record ends with `"\n"`. A tail with no newline was never finished, even if it happens to be valid JSON.

**Cutting the tail.** Ignoring a torn tail isn't enough. The next append would be glued onto it, and one good change plus the torn text would become a damaged line in the middle. Remove it before writing anything. `path.read_bytes()` gives the file as bytes, `raw.rfind(b"\n")` finds the last newline (or -1), and `os.truncate(path, size)` cuts a file down to `size` bytes.

@code py Step 4: a store that survives
`Store(path)` replays the file at `path` if it exists, and cuts off any tail without a newline. `set` and `delete` append a line, `flush`, call `os.fsync`, and only then change memory. A complete line that isn't valid JSON should raise `ValueError`.
== starter
import json
import os
from pathlib import Path

class Store:
    def __init__(self, path):
        self.path = Path(path)
        self.data = {}

    def get(self, key):
        return self.data.get(key)

    def set(self, key, value):
        pass

    def delete(self, key):
        pass
== solution
import json
import os
from pathlib import Path

class Store:
    def __init__(self, path):
        self.path = Path(path)
        self.data = {}
        raw = self.path.read_bytes() if self.path.exists() else b""
        keep = raw.rfind(b"\n") + 1
        if keep < len(raw):
            os.truncate(self.path, keep)
        for line in raw[:keep].decode("utf-8").splitlines():
            self._apply(json.loads(line))

    def _apply(self, entry):
        if entry[0] == "set":
            self.data[entry[1]] = entry[2]
        else:
            self.data.pop(entry[1], None)

    def _write(self, entry):
        with open(self.path, "a", encoding="utf-8") as f:
            f.write(json.dumps(entry) + "\n")
            f.flush()
            os.fsync(f.fileno())
        self._apply(entry)

    def get(self, key):
        return self.data.get(key)

    def set(self, key, value):
        self._write(["set", key, value])

    def delete(self, key):
        if key in self.data:
            self._write(["del", key])
== tests
import os
from pathlib import Path
def fresh(name):
    p = Path(name); p.unlink(missing_ok=True); return p
def add(p, text):
    with open(p, "a", encoding="utf-8") as f: f.write(text)

p = fresh("pz_db_one.log")
s = Store(p)
s.set("a", 1); s.set("b", "two"); s.delete("a"); s.delete("nothing")
t = Store(p)
check("data is there after reopening", (t.get("a"), t.get("b")), (None, "two"))
check("one line for each real change", len(p.read_text(encoding="utf-8").splitlines()), 3)

add(p, '["set", "c", ')
u = Store(p)
check("a torn tail is ignored", (u.get("b"), u.get("c")), ("two", None))
u.set("d", 4)
v = Store(p)
check("writing after a torn tail works", (v.get("b"), v.get("d")), ("two", 4))

add(p, '["set", "z", 1]')
check("a line without its newline doesn't count", Store(p).get("z"), None)

q = fresh("pz_db_two.log")
q.write_text('["set", "a", 1]\n["se\n["set", "b", 2]\n', encoding="utf-8")
check("damage in the middle raises ValueError", raises(ValueError, Store, q), True)

r = fresh("pz_db_three.log")
w = Store(r)
real, calls = os.fsync, []
def broken(fd):
    calls.append(fd); raise OSError("disk full")
os.fsync = broken
try:
    w.set("k", 1)
except OSError:
    pass
finally:
    os.fsync = real
check("each write calls os.fsync", len(calls), 1)
check("a failed write leaves memory unchanged", w.get("k"), None)
== wrong
import json, os
from pathlib import Path
class Store:
    def __init__(self, path):
        self.path = Path(path); self.data = {}
        if self.path.exists():
            lines = self.path.read_text(encoding="utf-8").split("\n")
            for line in lines[:-1]:
                self._apply(json.loads(line))
    def _apply(self, e):
        if e[0] == "set": self.data[e[1]] = e[2]
        else: self.data.pop(e[1], None)
    def _write(self, e):
        with open(self.path, "a", encoding="utf-8") as f:
            f.write(json.dumps(e) + "\n"); f.flush(); os.fsync(f.fileno())
        self._apply(e)
    def get(self, k): return self.data.get(k)
    def set(self, k, v): self._write(["set", k, v])
    def delete(self, k):
        if k in self.data: self._write(["del", k])
== hint
Put the replaying of one entry in its own method, so that opening and writing share it.
== hint
In `__init__`: read the bytes, set `keep = raw.rfind(b"\n") + 1`, truncate if `keep < len(raw)`, then replay `raw[:keep]`.
== hint
In the writing method: `with open(self.path, "a", encoding="utf-8")`, write the line and `"\n"`, flush, fsync, then apply.
== why
`rfind` returns -1 when there's no newline, so `keep` becomes 0 and the whole torn file is cut, which is right. An exception from the disk leaves `_write` before memory changes, so the caller learns that nothing was saved.
@end

@spot py Compaction on disk. A crash during this method can lose every key. Which line causes it?
== code
def compact(self):
    lines = [json.dumps(["set", k, v]) + "\n" for k, v in self.data.items()]  ~~ building the new contents in memory harms nothing
    with open(self.path, "w", encoding="utf-8") as f:  #!!
        f.writelines(lines)  ~~ this writes the right lines, into a file that has already been emptied
        f.flush()  ~~ needed before fsync
        os.fsync(f.fileno())  ~~ correct, but the old log is long gone by now
== why
Mode `"w"` empties the file the moment it opens. Until the new lines are on the disk, there's no complete copy anywhere. Write to a second file, such as `store.log.tmp`, flush and fsync it, and then call `os.replace(tmp, self.path)`. That rename swaps the files in one step, so a crash leaves you with either the whole old log or the whole new one.
@end

@code py Step 5: tests that catch bad recovery
Now write the tests. `run_tests(recover)` gets some version of `recover` from step 2. It must finish quietly for a correct one, and raise an error (a failing `assert` is enough) for a broken one. The checker hands you four broken versions.
== starter
def run_tests(recover):
    assert recover([]) == {}
== solution
def run_tests(recover):
    assert recover([]) == {}
    assert recover(['["set", "a", 1]', '["set", "a", 2]']) == {"a": 2}
    assert recover(['["set", "a", 1]', '["del", "a"]']) == {}
    assert recover(['["set", "a", 1]', '["se']) == {"a": 1}
    try:
        recover(['["se', '["set", "b", 2]'])
    except ValueError:
        pass
    else:
        assert False, "damage in the middle was accepted"
== tests
import json
def make(skip_all=False, strict=False, no_delete=False, first_wins=False):
    def recover(log):
        data = {}
        for i, line in enumerate(log):
            try:
                e = json.loads(line)
            except ValueError:
                if skip_all: continue
                if i == len(log) - 1 and not strict: break
                raise
            if e[0] == "set":
                if first_wins: data.setdefault(e[1], e[2])
                else: data[e[1]] = e[2]
            elif not no_delete:
                data.pop(e[1], None)
        return data
    return recover
def passes(fn):
    try:
        run_tests(fn); return True
    except Exception:
        return False
check("a correct recover passes", passes(make()), True)
check("catches: skips every broken line", passes(make(skip_all=True)), False)
check("catches: fails on a torn last line", passes(make(strict=True)), False)
check("catches: forgets deletes", passes(make(no_delete=True)), False)
check("catches: keeps the first value", passes(make(first_wins=True)), False)
== wrong
def run_tests(recover):
    assert recover([]) == {}
    assert recover(['["set", "a", 1]', '["set", "a", 2]']) == {"a": 2}
    assert recover(['["set", "a", 1]', '["del", "a"]']) == {}
    assert recover(['["set", "a", 1]', '["se']) == {"a": 1}
== wrong
def run_tests(recover):
    assert recover(['["set", "a", 1]']) == {"a": 1}
== hint
One small test per promise: later values win, deletes delete, a torn end is dropped, damage is refused.
== hint
To test that something raises: call it inside `try`, and `assert False` in the `else` part.
== why
Each test is short enough that when it fails you know which promise broke. The test people leave out is the one for damage, because it checks that something goes wrong on purpose.
@end

## What your store costs

`n` is the number of lines in the log.

| Operation | Time | What dominates |
|---|---|---|
| `get`, `key in store`, `len` | O(1) on average | a dictionary lookup |
| `set`, `delete` | O(1) on average, plus one append | waiting for `fsync`, by far |
| opening | O(n) | replaying every line |
| compaction | O(number of keys) | writing each key once |
| memory | grows with the number of keys | every value is held at once |

Compaction is what keeps `n`, and so the time to restart, from growing for ever.

@open Explain your store to a colleague in five or six sentences: what it guarantees after a crash, what it doesn't, and what you'd add next.
== model
Every change is appended to a log and forced to disk before it touches memory, so once `set` returns, a restart will find that change. A change that was cut off halfway is dropped, and it was never confirmed. Damage anywhere else stops the program with an error. It doesn't protect against a lost or broken disk, it can't notice a changed digit that's still valid JSON, and two programs writing the same file would corrupt it. All values must fit in memory and be things JSON can hold, and a tuple comes back as a list after a restart. Next I'd add a checksum to each line and keep a backup on another machine.
== rubric
- Says a change is logged and synced before it's confirmed
- Explains why dropping the torn tail loses no confirmed change
- Names at least two things it does **not** protect against
- Gives a concrete next step
@end

@ask
? Do real databases work like this?
The idea is widely used. Redis, for one, can log every write to an append-only file, replay it at startup and rewrite it when it grows too long.
? Isn't `fsync` on every write slow?
Yes. That's why databases often let you choose: sync every write, or once a second and accept losing that second. Whichever you pick, say so.
? Can the replace itself be trusted?
`os.replace` is a single step on the same file system, so a reader sees the old file or the new one. Real databases take further care over how each operating system records the rename.
? Is this good enough for a portfolio?
Yes, in its own repository, with the tests and a README that states the guarantees and the limits. Explaining the trade-offs matters more than the size.
@end

@card What is write-ahead logging? :: Record a change in a log on disk before applying it, so a restart can replay what was confirmed.
@card Does <code>flush()</code> mean the data is on disk? :: No. It hands it to the operating system. <code>os.fsync</code> forces it to the disk.
@card How do you rewrite an important file safely? :: Write a temporary file, fsync it, then <code>os.replace</code> it over the old one.
