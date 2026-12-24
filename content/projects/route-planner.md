---
kind: capstone
title: City route planner
pitch: Turn a messy timetable into journeys people can trust, with changes, closures and thousands of questions a minute.
line: dsa
kit: py
level: 2
hours: 5
skills: graphs, Dijkstra, state design, caching
needs: dsa/graphs, dsa/heaps
stretch: Add departure times, so that waiting for the next train counts; Let a station be closed for one line only; Read walking links between nearby stations
---
Kavita runs the information desk at Nagar Transit. "People ask us the same thing all day: how do I get from here to there? The map on the wall is two years old, and the only up to date thing we have is the timetable that the operations team types by hand."

Each line of that file is one transit line: its name, a colon, then stations with the minutes between them.

```
Blue: Central, 4, Museum, 3, Old Market, 6, Harbour
```

Trains run both ways, unless the name ends in `(one way)`. The typing is uneven: stray spaces, capitals that change from line to line, comments starting with `#`. She also mentions, on her way out, that when a station is shut for repairs "the trains still go through it".

Done means: a planner that answers correctly, says which trains to take, copes with closed stations, offers a second choice, and keeps up with the website at rush hour.

@start
== starter
TIMETABLE = """
# Nagar Transit, typed by operations
Blue:   Central, 4, Museum, 3, Old Market, 6, Harbour
green:  old market , 2, Hospital,5,  University, 7, Airport
Red:    Central, 9, Stadium, 8, University

Night (one way): Harbour, 15, Airport, 12, Central
"""

def load(text):
    """Return {station: [(neighbour, minutes, line), ...]}."""
    graph = {}
    # Your code here
    return graph

def stations(graph):
    return []
@end

@milestone Read the timetable
Write `load(text)`. It returns a dictionary: each station maps to a list of `(neighbour, minutes, line)`. Write `stations(graph)` too, giving the names in alphabetical order.

- Tidy names so that `old market ` and `Old Market` are one station: single spaces, each word capitalised. Line names too: `green` is `Green`.
- A line ending in `(one way)` only runs forwards. Drop those words from its name.
- Skip blank lines and comments.
- A broken line raises `ValueError`, and its message includes `line` and the number, such as `line 7`, counted from 1 in the text you were given. Don't guess what the typist meant.
== tests
g = load(TIMETABLE)
check("every station once, names tidied", stations(g), ["Airport", "Central", "Harbour", "Hospital", "Museum", "Old Market", "Stadium", "University"])
check("a ride works in both directions", (("Museum", 4, "Blue") in g["Central"], ("Central", 4, "Blue") in g["Museum"]), (True, True))
check("a one way line only goes forward", (("Airport", 15, "Night") in g["Harbour"], ("Harbour", 15, "Night") in g["Airport"]), (True, False))
def bad(text):
    try:
        load(text)
    except ValueError as e:
        return str(e).lower()
    return "no error"
check("a typo is reported with its line number", "line 2" in bad("Blue: A, 3, B\nRed: A, x, C"), True)
check("a missing number is an error, not a guess", "line 1" in bad("Blue: A, B, C, 4"), True)
== hint
Deal with one row at a time: skip it, or split at the first `:` into the name and the rest.
== hint
After splitting the rest at commas you have station, minutes, station, minutes, station. So there is an odd number of parts, at least 3.
== hint
Step through them with `range(0, len(parts) - 2, 2)`: `parts[i]`, `parts[i + 1]`, `parts[i + 2]`.
== hint
Both ends of every ride need a key in the graph, even a station with no way out. `graph.setdefault(b, [])`.
== solution
TIMETABLE = """
# Nagar Transit, typed by operations
Blue:   Central, 4, Museum, 3, Old Market, 6, Harbour
green:  old market , 2, Hospital,5,  University, 7, Airport
Red:    Central, 9, Stadium, 8, University

Night (one way): Harbour, 15, Airport, 12, Central
"""

def clean(name):
    return " ".join(name.split()).title()

def load(text):
    """Return {station: [(neighbour, minutes, line), ...]}."""
    graph = {}
    for number, raw in enumerate(text.splitlines(), 1):
        row = raw.strip()
        if not row or row.startswith("#"):
            continue
        if ":" not in row:
            raise ValueError(f"line {number}: expected 'Name: stations'")
        name, rest = row.split(":", 1)
        one_way = name.strip().lower().endswith("(one way)")
        if one_way:
            name = name.strip()[:-len("(one way)")]
        name = clean(name)
        parts = [p.strip() for p in rest.split(",")]
        if len(parts) < 3 or len(parts) % 2 == 0:
            raise ValueError(f"line {number}: stations and minutes must alternate")
        for i in range(0, len(parts) - 2, 2):
            a, b = clean(parts[i]), clean(parts[i + 2])
            if not parts[i + 1].isdigit() or int(parts[i + 1]) < 1:
                raise ValueError(f"line {number}: '{parts[i + 1]}' is not a number of minutes")
            minutes = int(parts[i + 1])
            graph.setdefault(a, []).append((b, minutes, name))
            graph.setdefault(b, [])
            if not one_way:
                graph[b].append((a, minutes, name))
    return graph

def stations(graph):
    return sorted(graph)
== why
Raising on a bad row looks unfriendly. The alternative is worse: a silently skipped row is a line that vanishes from the city, and riders find out before you do. With a line number, operations can fix it in a minute.
@end

@milestone The fastest ride
Write `route(graph, start, goal)`. It returns `(minutes, [stations])` for the fastest ride, or `None` if you can't get there. An unknown station raises `ValueError`, because "no such place" and "no way there" are different answers. Ignore the time it takes to change lines for now.
== tests
g = load(TIMETABLE)
check("the fastest way to the airport", route(g, "Central", "Airport"), (21, ["Central", "Museum", "Old Market", "Hospital", "University", "Airport"]))
check("staying put costs nothing", route(g, "Museum", "Museum"), (0, ["Museum"]))
check("one way lines are respected", (route(g, "Airport", "Central")[0], route(g, "Central", "Airport")[0]), (12, 21))
check("no way there", route(load("A: X, 1, Y\nB (one way): Z, 2, X"), "X", "Z"), None)
check("an unknown station is an error", raises(ValueError, route, g, "Central", "Narnia"), True)
== hint
The rides have different lengths, so counting stops is not enough. Which search always takes the closest thing next?
== hint
Dijkstra's algorithm: a heap of `(minutes, path)`, and a set of stations already settled.
== hint
Check for the goal when you take it **off** the heap, not when you put it on. A shorter way may still be waiting.
== solution
import heapq

TIMETABLE = """
# Nagar Transit, typed by operations
Blue:   Central, 4, Museum, 3, Old Market, 6, Harbour
green:  old market , 2, Hospital,5,  University, 7, Airport
Red:    Central, 9, Stadium, 8, University

Night (one way): Harbour, 15, Airport, 12, Central
"""

def clean(name):
    return " ".join(name.split()).title()

def load(text):
    """Return {station: [(neighbour, minutes, line), ...]}."""
    graph = {}
    for number, raw in enumerate(text.splitlines(), 1):
        row = raw.strip()
        if not row or row.startswith("#"):
            continue
        if ":" not in row:
            raise ValueError(f"line {number}: expected 'Name: stations'")
        name, rest = row.split(":", 1)
        one_way = name.strip().lower().endswith("(one way)")
        if one_way:
            name = name.strip()[:-len("(one way)")]
        name = clean(name)
        parts = [p.strip() for p in rest.split(",")]
        if len(parts) < 3 or len(parts) % 2 == 0:
            raise ValueError(f"line {number}: stations and minutes must alternate")
        for i in range(0, len(parts) - 2, 2):
            a, b = clean(parts[i]), clean(parts[i + 2])
            if not parts[i + 1].isdigit() or int(parts[i + 1]) < 1:
                raise ValueError(f"line {number}: '{parts[i + 1]}' is not a number of minutes")
            minutes = int(parts[i + 1])
            graph.setdefault(a, []).append((b, minutes, name))
            graph.setdefault(b, [])
            if not one_way:
                graph[b].append((a, minutes, name))
    return graph

def stations(graph):
    return sorted(graph)

def route(graph, start, goal):
    """(minutes, [stations]) for the fastest ride, or None."""
    for s in (start, goal):
        if s not in graph:
            raise ValueError(f"unknown station: {s}")
    queue = [(0, [start])]
    done = set()
    while queue:
        minutes, path = heapq.heappop(queue)
        here = path[-1]
        if here == goal:
            return minutes, path
        if here in done:
            continue
        done.add(here)
        for there, cost, _ in graph[here]:
            if there not in done:
                heapq.heappush(queue, (minutes + cost, path + [there]))
    return None
== why
Keeping the whole path in each heap entry is the readable choice: a few thousand stations at most, and no second pass to rebuild the route. On a road map with millions of points you would store one "came from" per node instead.
@end

@milestone Changing lines costs time
"Your planner told a man to change trains three times to save one minute." A change takes about 4 minutes.

Write `journey(graph, start, goal, transfer=4)`. It returns `{"minutes": 25, "changes": 1, "legs": [(line, from, to, minutes), ...]}`, or `None`. A leg is a whole stretch on one line, and its minutes are riding time only. The total also counts the changes. Boarding the first train is free. Unknown stations raise as before, and staying where you are is 0 minutes with no legs. If two journeys take equally long, prefer fewer changes. Keep `route` as it is.
== tests
g = load(TIMETABLE)
check("the legs a rider needs", journey(g, "Central", "Airport")["legs"], [("Blue", "Central", "Old Market", 7), ("Green", "Old Market", "Airport", 14)])
check("changing lines adds time", (journey(g, "Central", "Airport")["minutes"], journey(g, "Central", "Airport", transfer=0)["minutes"]), (25, 21))
check("boarding the first train is free", journey(g, "Central", "Museum"), {"minutes": 4, "changes": 0, "legs": [("Blue", "Central", "Museum", 4)]})
trap = load("Slow: A, 6, B, 5, C\nQuick: A, 3, B")
check("the fastest way to a middle station is not always the one to keep", (journey(trap, "A", "C", transfer=10)["minutes"], journey(trap, "A", "C", transfer=10)["changes"]), (11, 0))
tie = load("P: A, 5, B\nQ: B, 5, C\nR: A, 14, C")
check("on equal time, fewer changes wins", journey(tie, "A", "C")["changes"], 0)
check("already there", journey(g, "Museum", "Museum"), {"minutes": 0, "changes": 0, "legs": []})
== hint
Arriving at a station on Blue and arriving on Red are different situations: what comes next costs different amounts.
== hint
Search over pairs of `(station, line you arrived on)`, and use `""` for "not on a train yet".
== hint
Put `(minutes, changes, station, line, rides)` on the heap. Tuples compare left to right, so ties on time go to fewer changes.
== hint
Build the legs at the end: walk through the rides and merge neighbours with the same line.
== solution
import heapq

TIMETABLE = """
# Nagar Transit, typed by operations
Blue:   Central, 4, Museum, 3, Old Market, 6, Harbour
green:  old market , 2, Hospital,5,  University, 7, Airport
Red:    Central, 9, Stadium, 8, University

Night (one way): Harbour, 15, Airport, 12, Central
"""

def clean(name):
    return " ".join(name.split()).title()

def load(text):
    """Return {station: [(neighbour, minutes, line), ...]}."""
    graph = {}
    for number, raw in enumerate(text.splitlines(), 1):
        row = raw.strip()
        if not row or row.startswith("#"):
            continue
        if ":" not in row:
            raise ValueError(f"line {number}: expected 'Name: stations'")
        name, rest = row.split(":", 1)
        one_way = name.strip().lower().endswith("(one way)")
        if one_way:
            name = name.strip()[:-len("(one way)")]
        name = clean(name)
        parts = [p.strip() for p in rest.split(",")]
        if len(parts) < 3 or len(parts) % 2 == 0:
            raise ValueError(f"line {number}: stations and minutes must alternate")
        for i in range(0, len(parts) - 2, 2):
            a, b = clean(parts[i]), clean(parts[i + 2])
            if not parts[i + 1].isdigit() or int(parts[i + 1]) < 1:
                raise ValueError(f"line {number}: '{parts[i + 1]}' is not a number of minutes")
            minutes = int(parts[i + 1])
            graph.setdefault(a, []).append((b, minutes, name))
            graph.setdefault(b, [])
            if not one_way:
                graph[b].append((a, minutes, name))
    return graph

def stations(graph):
    return sorted(graph)

def route(graph, start, goal):
    """(minutes, [stations]) for the fastest ride, or None."""
    for s in (start, goal):
        if s not in graph:
            raise ValueError(f"unknown station: {s}")
    queue = [(0, [start])]
    done = set()
    while queue:
        minutes, path = heapq.heappop(queue)
        here = path[-1]
        if here == goal:
            return minutes, path
        if here in done:
            continue
        done.add(here)
        for there, cost, _ in graph[here]:
            if there not in done:
                heapq.heappush(queue, (minutes + cost, path + [there]))
    return None

def journey(graph, start, goal, transfer=4):
    """{"minutes", "changes", "legs": [(line, from, to, minutes)]} or None."""
    for s in (start, goal):
        if s not in graph:
            raise ValueError(f"unknown station: {s}")
    # A state is (station, line we are sitting in). The line is "" before boarding.
    queue = [(0, 0, start, "", [])]
    done = set()
    while queue:
        minutes, changes, here, line, rides = heapq.heappop(queue)
        if here == goal:
            return {"minutes": minutes, "changes": changes, "legs": legs(rides)}
        if (here, line) in done:
            continue
        done.add((here, line))
        for there, cost, next_line in graph[here]:
            change = 1 if line and next_line != line else 0
            if (there, next_line) not in done:
                heapq.heappush(queue, (minutes + cost + change * transfer, changes + change, there, next_line, rides + [(next_line, here, there, cost)]))
    return None

def legs(rides):
    out = []
    for line, a, b, cost in rides:
        if out and out[-1][0] == line:
            out[-1] = (line, out[-1][1], b, out[-1][3] + cost)
        else:
            out.append((line, a, b, cost))
    return out
== why
The trade-off is size against truth. Searching stations is smaller, but it keeps only one best way into each station, and the best way to **this** station may be the wrong one to continue from. Searching `(station, line)` pairs makes the graph a few times bigger and gives the right answer.
@end

@milestone Closed stations
Add `closed=()` to `journey`: station names that are shut today. Remember what Kavita said on her way out. Trains run through a closed station, but nobody can get on, get off or change there.
== tests
g = load(TIMETABLE)
check("trains run through a closed station", journey(g, "Central", "Harbour", closed={"Old Market"}), {"minutes": 13, "changes": 0, "legs": [("Blue", "Central", "Harbour", 13)]})
check("you can't change trains at a closed station", journey(g, "Central", "Airport", closed=["Old Market"]), {"minutes": 28, "changes": 1, "legs": [("Red", "Central", "University", 17), ("Green", "University", "Airport", 7)]})
check("you can't start or end at a closed station", (journey(g, "Museum", "Harbour", closed={"Museum"}), journey(g, "Harbour", "Museum", closed={"Museum"})), (None, None))
check("closing is for this question only", journey(g, "Central", "Airport")["minutes"], 25)
== hint
Deleting the station from the graph would also cut every line that passes through it.
== hint
Start or goal closed: there is no journey.
== hint
Passing through is staying on the same line. Only a **change** at a closed station has to be refused.
== solution
import heapq

TIMETABLE = """
# Nagar Transit, typed by operations
Blue:   Central, 4, Museum, 3, Old Market, 6, Harbour
green:  old market , 2, Hospital,5,  University, 7, Airport
Red:    Central, 9, Stadium, 8, University

Night (one way): Harbour, 15, Airport, 12, Central
"""

def clean(name):
    return " ".join(name.split()).title()

def load(text):
    """Return {station: [(neighbour, minutes, line), ...]}."""
    graph = {}
    for number, raw in enumerate(text.splitlines(), 1):
        row = raw.strip()
        if not row or row.startswith("#"):
            continue
        if ":" not in row:
            raise ValueError(f"line {number}: expected 'Name: stations'")
        name, rest = row.split(":", 1)
        one_way = name.strip().lower().endswith("(one way)")
        if one_way:
            name = name.strip()[:-len("(one way)")]
        name = clean(name)
        parts = [p.strip() for p in rest.split(",")]
        if len(parts) < 3 or len(parts) % 2 == 0:
            raise ValueError(f"line {number}: stations and minutes must alternate")
        for i in range(0, len(parts) - 2, 2):
            a, b = clean(parts[i]), clean(parts[i + 2])
            if not parts[i + 1].isdigit() or int(parts[i + 1]) < 1:
                raise ValueError(f"line {number}: '{parts[i + 1]}' is not a number of minutes")
            minutes = int(parts[i + 1])
            graph.setdefault(a, []).append((b, minutes, name))
            graph.setdefault(b, [])
            if not one_way:
                graph[b].append((a, minutes, name))
    return graph

def stations(graph):
    return sorted(graph)

def route(graph, start, goal):
    """(minutes, [stations]) for the fastest ride, or None."""
    for s in (start, goal):
        if s not in graph:
            raise ValueError(f"unknown station: {s}")
    queue = [(0, [start])]
    done = set()
    while queue:
        minutes, path = heapq.heappop(queue)
        here = path[-1]
        if here == goal:
            return minutes, path
        if here in done:
            continue
        done.add(here)
        for there, cost, _ in graph[here]:
            if there not in done:
                heapq.heappush(queue, (minutes + cost, path + [there]))
    return None

def journey(graph, start, goal, transfer=4, closed=()):
    """{"minutes", "changes", "legs": [(line, from, to, minutes)]} or None."""
    for s in (start, goal):
        if s not in graph:
            raise ValueError(f"unknown station: {s}")
    if start in closed or goal in closed:
        return None
    # A state is (station, line we are sitting in). The line is "" before boarding.
    queue = [(0, 0, start, "", [])]
    done = set()
    while queue:
        minutes, changes, here, line, rides = heapq.heappop(queue)
        if here == goal:
            return {"minutes": minutes, "changes": changes, "legs": legs(rides)}
        if (here, line) in done:
            continue
        done.add((here, line))
        for there, cost, next_line in graph[here]:
            change = 1 if line and next_line != line else 0
            if change and here in closed:
                continue
            if (there, next_line) not in done:
                heapq.heappush(queue, (minutes + cost + change * transfer, changes + change, there, next_line, rides + [(next_line, here, there, cost)]))
    return None

def legs(rides):
    out = []
    for line, a, b, cost in rides:
        if out and out[-1][0] == line:
            out[-1] = (line, out[-1][1], b, out[-1][3] + cost)
        else:
            out.append((line, a, b, cost))
    return out
== why
Filtering during the search leaves the network untouched, so tomorrow's question needs no repair work. Building a modified copy per closure also works, but it can go wrong in exactly the way the brief warns about.
@end

@milestone A second choice
Write `alternatives(graph, start, goal, k=3, transfer=4, closed=(), slack=15)`: up to `k` **different** journeys, fastest first. Build the candidates like this:

1. the best journey
2. for each line it uses, the best journey that avoids that line entirely
3. the journey with the fewest changes (the fastest of those), with its `minutes` still counted at the normal `transfer` cost

Remove repeats (same legs), and leave out anything more than `slack` minutes slower than the best. Sort by minutes, then changes.
== tests
g = load(TIMETABLE)
opts = alternatives(g, "Central", "Airport")
check("three different ways, fastest first", [(o["minutes"], [leg[0] for leg in o["legs"]]) for o in opts], [(25, ["Blue", "Green"]), (28, ["Red", "Green"]), (32, ["Blue", "Night"])])
check("you choose how many", len(alternatives(g, "Central", "Airport", k=2)), 2)
check("much slower options are left out", [o["minutes"] for o in alternatives(g, "Central", "Airport", slack=5)], [25, 28])
h = load("X: A, 5, M\nY: M, 5, Z\nV: M, 6, Z\nU: A, 6, N\nW: N, 6, Z\nDirect: A, 20, Z")
check("the no-change option is offered even when it is slow", [(o["minutes"], o["changes"]) for o in alternatives(h, "A", "Z", k=5)], [(14, 1), (15, 1), (16, 1), (20, 0)])
check("no route, no options", alternatives(load("A: P, 1, Q\nB: R, 1, S"), "P", "S"), [])
check("closures apply to every option", [o["minutes"] for o in alternatives(g, "Central", "Airport", closed={"Old Market"})], [28, 32])
== hint
Give `journey` one more argument, `banned=()`, and skip rides on those lines.
== hint
For the fewest changes, search again with a huge transfer cost. Then recompute `minutes`: the riding time plus `changes * transfer`.
== hint
Legs are a list of tuples. `tuple(j["legs"])` can go in a set to spot repeats.
== solution
import heapq

TIMETABLE = """
# Nagar Transit, typed by operations
Blue:   Central, 4, Museum, 3, Old Market, 6, Harbour
green:  old market , 2, Hospital,5,  University, 7, Airport
Red:    Central, 9, Stadium, 8, University

Night (one way): Harbour, 15, Airport, 12, Central
"""

def clean(name):
    return " ".join(name.split()).title()

def load(text):
    """Return {station: [(neighbour, minutes, line), ...]}."""
    graph = {}
    for number, raw in enumerate(text.splitlines(), 1):
        row = raw.strip()
        if not row or row.startswith("#"):
            continue
        if ":" not in row:
            raise ValueError(f"line {number}: expected 'Name: stations'")
        name, rest = row.split(":", 1)
        one_way = name.strip().lower().endswith("(one way)")
        if one_way:
            name = name.strip()[:-len("(one way)")]
        name = clean(name)
        parts = [p.strip() for p in rest.split(",")]
        if len(parts) < 3 or len(parts) % 2 == 0:
            raise ValueError(f"line {number}: stations and minutes must alternate")
        for i in range(0, len(parts) - 2, 2):
            a, b = clean(parts[i]), clean(parts[i + 2])
            if not parts[i + 1].isdigit() or int(parts[i + 1]) < 1:
                raise ValueError(f"line {number}: '{parts[i + 1]}' is not a number of minutes")
            minutes = int(parts[i + 1])
            graph.setdefault(a, []).append((b, minutes, name))
            graph.setdefault(b, [])
            if not one_way:
                graph[b].append((a, minutes, name))
    return graph

def stations(graph):
    return sorted(graph)

def route(graph, start, goal):
    """(minutes, [stations]) for the fastest ride, or None."""
    for s in (start, goal):
        if s not in graph:
            raise ValueError(f"unknown station: {s}")
    queue = [(0, [start])]
    done = set()
    while queue:
        minutes, path = heapq.heappop(queue)
        here = path[-1]
        if here == goal:
            return minutes, path
        if here in done:
            continue
        done.add(here)
        for there, cost, _ in graph[here]:
            if there not in done:
                heapq.heappush(queue, (minutes + cost, path + [there]))
    return None

def journey(graph, start, goal, transfer=4, closed=(), banned=()):
    """{"minutes", "changes", "legs": [(line, from, to, minutes)]} or None."""
    for s in (start, goal):
        if s not in graph:
            raise ValueError(f"unknown station: {s}")
    if start in closed or goal in closed:
        return None
    # A state is (station, line we are sitting in). The line is "" before boarding.
    queue = [(0, 0, start, "", [])]
    done = set()
    while queue:
        minutes, changes, here, line, rides = heapq.heappop(queue)
        if here == goal:
            return {"minutes": minutes, "changes": changes, "legs": legs(rides)}
        if (here, line) in done:
            continue
        done.add((here, line))
        for there, cost, next_line in graph[here]:
            if next_line in banned:
                continue
            change = 1 if line and next_line != line else 0
            if change and here in closed:
                continue
            if (there, next_line) not in done:
                heapq.heappush(queue, (minutes + cost + change * transfer, changes + change, there, next_line, rides + [(next_line, here, there, cost)]))
    return None

def legs(rides):
    out = []
    for line, a, b, cost in rides:
        if out and out[-1][0] == line:
            out[-1] = (line, out[-1][1], b, out[-1][3] + cost)
        else:
            out.append((line, a, b, cost))
    return out

def alternatives(graph, start, goal, k=3, transfer=4, closed=(), slack=15):
    """Up to k clearly different journeys, the fastest first."""
    best = journey(graph, start, goal, transfer, closed)
    if best is None:
        return []
    found = [best]
    for line in sorted({leg[0] for leg in best["legs"]}):
        found.append(journey(graph, start, goal, transfer, closed, banned={line}))
    calm = journey(graph, start, goal, 10_000, closed)
    calm["minutes"] = sum(leg[3] for leg in calm["legs"]) + calm["changes"] * transfer
    found.append(calm)
    out, seen = [], set()
    for j in sorted((j for j in found if j), key=lambda j: (j["minutes"], j["changes"], j["legs"])):
        key = tuple(j["legs"])
        if key not in seen and j["minutes"] <= best["minutes"] + slack:
            seen.add(key)
            out.append(j)
    return out[:k]
== why
Textbooks offer "the k shortest paths". Here the second to tenth shortest are usually the same trip with one silly detour, which helps nobody. Banning a line gives options that differ in a way a rider cares about, especially when that line is delayed. The price: it can miss a good option that shares a line with the best one.
@end

@milestone Rush hour
The website asks thousands of questions a minute, mostly from the same few big stations. Write a class `Planner(graph, transfer=4)` with `.journey(start, goal, closed=())`, giving the same answers as `journey`.

One Dijkstra search can answer **every** destination from a starting point. Remember it. Count the searches you run in `.searches`. A closure must never get a remembered answer from an open day, and an empty `closed` is an open day. Someone may edit the answer they got, and the next caller must not see the damage.
== tests
rows = [f"Row {r}: " + ", 2, ".join(f"R{r} C{c}" for c in range(12)) for r in range(12)]
cols = [f"Col {c}: " + ", 3, ".join(f"R{r} C{c}" for r in range(12)) for c in range(12)]
city = load("\n".join(rows + cols))
names = stations(city)
p = Planner(city)
asked = [(names[(i % 12) * 11], names[(i * 37) % 144]) for i in range(3000)]
answers = [p.journey(a, b) for a, b in asked]
check("3,000 questions from 12 places need only 12 searches", p.searches, 12)
check("same answers as asking one at a time", all(answers[i]["minutes"] == journey(city, a, b)["minutes"] and answers[i]["changes"] == journey(city, a, b)["changes"] for i, (a, b) in enumerate(asked[:40])), True)
g = load(TIMETABLE)
q = Planner(g)
check("normal day", q.journey("Central", "Airport")["minutes"], 25)
check("a closure gives a new answer, not a remembered one", q.journey("Central", "Airport", closed={"Old Market"})["minutes"], 28)
check("and the normal answer is still there", (q.journey("Central", "Airport")["minutes"], q.journey("Central", "Museum", closed=[])["minutes"], q.searches), (25, 4, 2))
first = q.journey("Central", "Airport"); first["legs"].clear()
check("changing an answer doesn't spoil the next one", len(q.journey("Central", "Airport")["legs"]), 2)
check("unknown stations are still an error", raises(ValueError, q.journey, "Central", "Narnia"), True)
== hint
Dijkstra settles stations one at a time, nearest first. Don't stop at the goal: keep the first arrival at every station.
== hint
What can change the answer for the same start? Put all of it in the cache key. A `frozenset` of closed stations can be part of a key.
== hint
Move the search into a generator that yields each station the first time it is reached. `journey` stops at the goal, `Planner` takes them all.
== hint
Return a copy, so a caller who edits the answer can't damage the cache.
== solution
import heapq

TIMETABLE = """
# Nagar Transit, typed by operations
Blue:   Central, 4, Museum, 3, Old Market, 6, Harbour
green:  old market , 2, Hospital,5,  University, 7, Airport
Red:    Central, 9, Stadium, 8, University

Night (one way): Harbour, 15, Airport, 12, Central
"""

def clean(name):
    return " ".join(name.split()).title()

def load(text):
    """Return {station: [(neighbour, minutes, line), ...]}."""
    graph = {}
    for number, raw in enumerate(text.splitlines(), 1):
        row = raw.strip()
        if not row or row.startswith("#"):
            continue
        if ":" not in row:
            raise ValueError(f"line {number}: expected 'Name: stations'")
        name, rest = row.split(":", 1)
        one_way = name.strip().lower().endswith("(one way)")
        if one_way:
            name = name.strip()[:-len("(one way)")]
        name = clean(name)
        parts = [p.strip() for p in rest.split(",")]
        if len(parts) < 3 or len(parts) % 2 == 0:
            raise ValueError(f"line {number}: stations and minutes must alternate")
        for i in range(0, len(parts) - 2, 2):
            a, b = clean(parts[i]), clean(parts[i + 2])
            if not parts[i + 1].isdigit() or int(parts[i + 1]) < 1:
                raise ValueError(f"line {number}: '{parts[i + 1]}' is not a number of minutes")
            minutes = int(parts[i + 1])
            graph.setdefault(a, []).append((b, minutes, name))
            graph.setdefault(b, [])
            if not one_way:
                graph[b].append((a, minutes, name))
    return graph

def stations(graph):
    return sorted(graph)

def route(graph, start, goal):
    """(minutes, [stations]) for the fastest ride, or None."""
    for s in (start, goal):
        if s not in graph:
            raise ValueError(f"unknown station: {s}")
    queue = [(0, [start])]
    done = set()
    while queue:
        minutes, path = heapq.heappop(queue)
        here = path[-1]
        if here == goal:
            return minutes, path
        if here in done:
            continue
        done.add(here)
        for there, cost, _ in graph[here]:
            if there not in done:
                heapq.heappush(queue, (minutes + cost, path + [there]))
    return None

def explore(graph, start, transfer, closed, banned=()):
    """Yields (station, minutes, changes, rides), nearest first, each station once."""
    # A state is (station, line we are sitting in). The line is "" before boarding.
    queue = [(0, 0, start, "", [])]
    done, reached = set(), set()
    while queue:
        minutes, changes, here, line, rides = heapq.heappop(queue)
        if here not in reached:
            reached.add(here)
            yield here, minutes, changes, rides
        if (here, line) in done:
            continue
        done.add((here, line))
        for there, cost, next_line in graph[here]:
            if next_line in banned:
                continue
            change = 1 if line and next_line != line else 0
            if change and here in closed:
                continue
            if (there, next_line) not in done:
                heapq.heappush(queue, (minutes + cost + change * transfer, changes + change, there, next_line, rides + [(next_line, here, there, cost)]))

def journey(graph, start, goal, transfer=4, closed=(), banned=()):
    """{"minutes", "changes", "legs": [(line, from, to, minutes)]} or None."""
    for s in (start, goal):
        if s not in graph:
            raise ValueError(f"unknown station: {s}")
    if start in closed or goal in closed:
        return None
    for here, minutes, changes, rides in explore(graph, start, transfer, closed, banned):
        if here == goal:
            return {"minutes": minutes, "changes": changes, "legs": legs(rides)}
    return None

def legs(rides):
    out = []
    for line, a, b, cost in rides:
        if out and out[-1][0] == line:
            out[-1] = (line, out[-1][1], b, out[-1][3] + cost)
        else:
            out.append((line, a, b, cost))
    return out

def alternatives(graph, start, goal, k=3, transfer=4, closed=(), slack=15):
    """Up to k clearly different journeys, the fastest first."""
    best = journey(graph, start, goal, transfer, closed)
    if best is None:
        return []
    found = [best]
    for line in sorted({leg[0] for leg in best["legs"]}):
        found.append(journey(graph, start, goal, transfer, closed, banned={line}))
    calm = journey(graph, start, goal, 10_000, closed)
    calm["minutes"] = sum(leg[3] for leg in calm["legs"]) + calm["changes"] * transfer
    found.append(calm)
    out, seen = [], set()
    for j in sorted((j for j in found if j), key=lambda j: (j["minutes"], j["changes"], j["legs"])):
        key = tuple(j["legs"])
        if key not in seen and j["minutes"] <= best["minutes"] + slack:
            seen.add(key)
            out.append(j)
    return out[:k]

class Planner:
    """Answers many questions about one network. One search covers every destination."""

    def __init__(self, graph, transfer=4):
        self.graph, self.transfer = graph, transfer
        self.cache = {}
        self.searches = 0

    def journey(self, start, goal, closed=()):
        for s in (start, goal):
            if s not in self.graph:
                raise ValueError(f"unknown station: {s}")
        closed = frozenset(closed)
        if start in closed or goal in closed:
            return None
        key = (start, closed)
        if key not in self.cache:
            self.searches += 1
            self.cache[key] = {here: {"minutes": m, "changes": c, "legs": legs(rides)}
                               for here, m, c, rides in explore(self.graph, start, self.transfer, closed)}
        found = self.cache[key].get(goal)
        return found and {**found, "legs": list(found["legs"])}
== why
Memory for speed. Each remembered start costs one answer per station, which is nothing here. The dangerous part of any cache is the key: leave the closures out and the site sends people to a shut station with great confidence. If closures changed every second, the cache would stop paying for itself.
@end
