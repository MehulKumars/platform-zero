---
title: Terminus: build a tiny database
goal: Combine everything on this line into a key-value store that survives a crash.
min: 25
capstone: yes
needs: py/dicts, py/errors, py/classes
---
Real databases such as Redis and Bitcask keep data in memory for speed, and write every change to the end of a **log** for safety. After a crash they replay the log. You'll build the same thing in three steps.

@quiz The power fails halfway through writing a line to the log. What should the database do on restart?
- Refuse to start | Every earlier write is fine. Losing everything over one half-written line is much worse.
+ Replay the good lines and ignore the broken last one | Right. That write was never confirmed, so nobody was promised it.
- Guess what the line meant | A database that guesses is a database nobody trusts.

@end

@code py Step 1: set, get, delete
Every change goes into `self.log` as a line of JSON *before* it changes `self.data`. `get` returns `None` for a missing key. Deleting a missing key does nothing and logs nothing.
== starter
import json

class Store:
    def __init__(self):
        self.data = {}
        self.log = []

    def set(self, key, value):
        self.log.append(json.dumps(["set", key, value]))
        # now change the data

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
== tests
s = Store()
s.set("a", 1); s.set("a", 2)
check("reads the latest value", s.get("a"), 2)
check("missing key", s.get("zzz"), None)
s.delete("a"); s.delete("a")
check("deleted", s.get("a"), None)
check("log has every real change", len(s.log), 3)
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
== hint
`self.data.get(key)` already returns `None` when the key is missing.
== why
Writing the log first is called **write-ahead logging**. If you changed memory first and crashed before logging, you'd have told someone "saved" and lost it.
@end

@code py Step 2: recover after a crash
Write `recover(log)`, which rebuilds the data dictionary from log lines. The **last** line may be cut short, so ignore it if it's broken. A broken line anywhere else means real damage, so raise `ValueError`.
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
    for i, line in enumerate(log):
        try:
            entry = json.loads(line)
        except json.JSONDecodeError:
            if i == len(log) - 1:
                break
            raise ValueError(f"log damaged at line {i + 1}")
        if entry[0] == "set":
            data[entry[1]] = entry[2]
        else:
            data.pop(entry[1], None)
    return data
== tests
good = ['["set", "a", 1]', '["set", "b", 2]', '["del", "a"]']
check("replays", recover(good), {"b": 2})
check("ignores a torn last line", recover(good + ['["set", "c", ']), {"b": 2})
check("refuses damage in the middle", raises(ValueError, recover, ['["se', '["set", "b", 2]']), True)
try: recover(['["set", "a", 1]', '["se', '["set", "b", 2]'])
except ValueError as e: check("says which line", "2" in str(e), True)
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
Use `enumerate` so you know which line you're on, and compare it with `len(log) - 1`.
== hint
`json.JSONDecodeError` is a kind of `ValueError`. Catch it, then decide: last line, or damage?
== why
Skipping every broken line would hide real corruption. A good system is forgiving in the one place where failure is expected, and loud everywhere else.
@end

@code py Step 3: compaction
The log grows for ever: setting one counter a million times leaves a million lines. Write `compact(log)`, which returns the shortest log that rebuilds the same data, with keys in the order they were first set.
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
log = [json.dumps(["set", "n", i]) for i in range(1000)] + ['["set", "x", 1]', '["del", "x"]']
check("one line left", compact(log), ['["set", "n", 999]'])
check("order kept", compact(['["set", "b", 1]', '["set", "a", 2]', '["set", "b", 3]']), ['["set", "b", 3]', '["set", "a", 2]'])
check("compacting twice changes nothing", compact(compact(log)), compact(log))
== wrong
import json
def compact(log):
    seen = {}
    for line in log:
        seen[json.loads(line)[1]] = line
    return list(seen.values())
== hint
Replay the log into a dictionary, then write one `set` line per key that's left.
== why
You've built the core of a real storage engine. Bitcask, and the LSM trees inside many databases, are this idea plus files and an index.
@end

@open Explain your store to a colleague in four or five sentences: what it guarantees after a crash, what it doesn't, and what you'd add next.
== model
Every change is appended to a log before it touches memory, so after a crash we replay the log and get back every confirmed write. A half-written last line is dropped, because that write was never confirmed. It doesn't protect against a lost disk, and it handles one user at a time. All data has to fit in memory, and restart time grows with the log, which is why we compact. Next I'd force the log to disk before confirming a write, and add a checksum to each line so silent damage is noticed.
== rubric
- Says that writes are logged before memory changes
- Explains why the torn last line can be dropped
- Names at least one thing it does **not** protect against
- Gives a concrete next step
@end

@ask
? Why not just save the whole dictionary each time?
That works for small data. With a gigabyte, every tiny change would rewrite a gigabyte. Appending one line is cheap at any size.
? Does writing to a file mean it's on the disk?
Not yet. The operating system holds it in memory for a while. Databases call `fsync` to force it down, which is slow, so they often group several writes per `fsync`.
? Is this good enough for a portfolio?
Yes, if you put it in your own repo with files, tests and a README that states its guarantees. Explaining the trade-offs matters more than the size.
@end

@card What is write-ahead logging? :: Record the change in a durable log before applying it, so a crash can be repaired by replaying the log.
