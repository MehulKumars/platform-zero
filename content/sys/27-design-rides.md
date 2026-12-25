---
title: "Design: ride matching"
goal: Find drivers near a rider from fast-changing positions, and give each ride to exactly one driver.
min: 30
---
A rider taps **Request**. Within a few seconds one nearby driver should be on the way. Drivers' phones report where they are every few seconds, and every driver is moving.

@quiz Which of these may be slightly wrong without real harm?
+ A driver's position on the rider's map | Yes. A dot a few seconds old does no harm, and the next report fixes it.
- Which driver has accepted a ride | Two riders told the same car is coming is a failure you can't smooth over.
- Whether a trip has started or ended | Money and safety hang on it.
@end

The scope: drivers report positions, a rider requests a ride, one free driver nearby accepts it, and the trip is tracked until it ends. Prices, payment and maps with routes come from other services.

## The writes

@fill py A million drivers are online. Each reports every 4 seconds
== code
drivers = 1_000_000
interval = [[4]]
report_bytes = 100

writes = drivers // [[interval]]
per_day = writes * [[86_400||86400]] * report_bytes

print(writes, "position writes a second")
print(per_day // 10**12, "TB a day if every report is kept")
== output
250000 position writes a second
2 TB a day if every report is kept
== why
250,000 writes a second is far beyond one database that records every one durably. Ride requests are a tiny fraction of that. So the position writes get their own path.
@end

@quiz Where should the positions that are used to find drivers be kept?
+ In memory, only the latest one for each driver | Right. An old position is no use for finding a car, and a lost one is replaced within seconds.
- In the main database, one new row for every report | 250,000 durable writes a second, into a table that grows without end, to read only the newest rows.
- In the main database, updating one row for each driver | The table stays small, and you still pay for 250,000 durable writes a second for data that's stale in 4 seconds.
- In each rider's app, sent there as drivers move | A million moving drivers can't be sent to every phone.
@end

So keep the latest position of each driver in **memory**, spread over several servers, and let it expire after 30 seconds or so without a report, which removes drivers whose phones went quiet. If that memory is lost, the next round of reports rebuilds it within seconds. The history, for receipts and disputes, is appended to a log and written to cheap storage later.

That gives the interface two very different halves.

| Call | Who | How often |
|---|---|---|
| `report(position)` | driver's app | every few seconds, no reply needed |
| `POST /rides` with a pickup point and an idempotency key | rider's app | once per trip |
| `accept(ride)` or `decline(ride)` | driver's app | after an offer |
| `move(ride, new state)` | driver's or rider's app | a few times per trip |

## Who is near?

Positions have two numbers. An ordinary index sorts by one.

@predict py An index on x finds the drivers in the right strip. How many must still be checked?
# a 100 by 100 km city, one driver every km
drivers = [(x, y) for x in range(100) for y in range(100)]

strip = [d for d in drivers if 48 <= d[0] <= 52]
box = [d for d in strip if 48 <= d[1] <= 52]

print(len(strip), len(box))
== options
25 25
500 25
10000 500
== output
500 25
== why
The index narrows x to 5 km and then hands over that whole strip, from one end of the city to the other. Only 25 of the 500 are near. A second index on y gives the other strip, with the same waste. You need one key that means "this part of the map".
@end

That key is a **grid cell**. Cut the map into squares, and a position's cell is its two coordinates divided by the cell size, rounded down. Keep a set of drivers for each cell. A driver who moves across a line is taken out of one set and put into another.

@viz A rider in cell (1, 1)
Cells are 1 km wide. Watch which cells are searched.
== draw
size = 1.0
rider = (1.9, 1.9)
drivers = {"A": (1.1, 1.1), "B": (2.1, 2.1), "C": (0.5, 1.5), "D": (3.5, 0.5), "E": (3.2, 3.6)}
cell = lambda p: (int(p[0] // size), int(p[1] // size))
def rows(names):
    g = [["" for _ in range(4)] for _ in range(4)]
    for n, p in [("R", rider)] + [(n, drivers[n]) for n in names]:
        x, y = cell(p)
        g[y][x] += n
    return g
home = cell(rider)
km = lambda n: round(((drivers[n][0] - rider[0]) ** 2 + (drivers[n][1] - rider[1]) ** 2) ** 0.5, 2)
show(grid(rows(drivers), hi=(home[1], home[0])), note="R is the rider at (1.9, 1.9), almost on a corner of her cell (1, 1). Rows are y and columns are x, both counted from 0.")
inside = [n for n in drivers if cell(drivers[n]) == home]
show(grid(rows(drivers), hi=(home[1], home[0])), table({n: km(n) for n in inside}, name="km, own cell only"),
     note="Searching only her cell finds A.", ask=("Is A the nearest driver?", ["no, someone over the line is closer", "yes, A shares her cell"]))
around = [(home[1] + dy, home[0] + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1)]
near = [n for n in drivers if (cell(drivers[n])[1], cell(drivers[n])[0]) in around]
show(grid(rows(drivers), hi=around), table({n: km(n) for n in near}, name="km, nine cells"),
     note="Search her cell **and the eight around it**. B, in the next cell diagonally, is far closer than A.")
show(grid(rows(drivers), hi=around, dim=[(0, 3), (3, 3)]), table({n: km(n) for n in sorted(near, key=km)}, name="sorted by true distance"),
     note="D and E were never looked at. The few candidates are measured exactly and sorted, and with a radius of 1 km only B is kept.")
@end

@rule Finding nearby drivers
1. Work out the rider's cell.
2. Collect the drivers of that cell and of every cell within reach. With cells at least as wide as the search radius, that's the 3 by 3 block.
3. Compute the true distance to each and drop those beyond the radius. The block is a square, your radius is a circle.
4. Rank what's left by **travel time** from a routing service, not by straight line. A driver across a river can be 300 m away and 15 minutes off.
5. If too few remain, widen the search by one ring of cells and repeat.
@end

@code py Search the neighbouring cells
Positions are in km. `nearby(x, y, radius)` returns the ids of drivers within `radius`, nearest first. `radius` is never larger than the cell size. Look only at the nine cells.
== starter
import math

class Grid:
    def __init__(self, size):
        self.size = size
        self.cells = {}      # (cx, cy) -> set of driver ids
        self.where = {}      # driver id -> (x, y)

    def cell(self, x, y):
        return (math.floor(x / self.size), math.floor(y / self.size))

    def move(self, driver, x, y):
        self.where[driver] = (x, y)
        self.cells.setdefault(self.cell(x, y), set()).add(driver)

    def nearby(self, x, y, radius):
        return list(self.cells.get(self.cell(x, y), set()))
== solution
import math

class Grid:
    def __init__(self, size):
        self.size = size
        self.cells = {}      # (cx, cy) -> set of driver ids
        self.where = {}      # driver id -> (x, y)

    def cell(self, x, y):
        return (math.floor(x / self.size), math.floor(y / self.size))

    def move(self, driver, x, y):
        if driver in self.where:
            self.cells[self.cell(*self.where[driver])].discard(driver)
        self.where[driver] = (x, y)
        self.cells.setdefault(self.cell(x, y), set()).add(driver)

    def nearby(self, x, y, radius):
        cx, cy = self.cell(x, y)
        found = []
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for driver in self.cells.get((cx + dx, cy + dy), set()):
                    away = math.dist((x, y), self.where[driver])
                    if away <= radius:
                        found.append((away, driver))
        return [driver for away, driver in sorted(found)]
== tests
g = Grid(1.0)
g.move("a", 1.1, 1.1); g.move("b", 2.1, 2.1); g.move("c", 3.5, 3.5)
check("finds across the line, nearest first", g.nearby(1.9, 1.9, 1.0), ["b"])
g.move("d", 1.8, 1.8); g.move("e", 1.2, 1.9)
check("nearest first", g.nearby(1.9, 1.9, 1.0), ["d", "b", "e"])
g.move("d", 9.0, 9.0)
check("a driver who drove away is gone", g.nearby(1.9, 1.9, 1.0), ["b", "e"])
check("and is in one cell only", sum("d" in s for s in g.cells.values()), 1)
g.move("f", -0.2, 0.1)
check("cells below zero work", g.nearby(0.1, 0.1, 0.5), ["f"])
== hint
Two things are wrong: a driver who moves stays in the old cell, and only one cell is searched.
== hint
Loop `dx` and `dy` over -1, 0 and 1, then keep the drivers whose `math.dist` is within the radius.
== wrong
import math

class Grid:
    def __init__(self, size):
        self.size = size
        self.cells = {}
        self.where = {}

    def cell(self, x, y):
        return (math.floor(x / self.size), math.floor(y / self.size))

    def move(self, driver, x, y):
        self.where[driver] = (x, y)
        self.cells.setdefault(self.cell(x, y), set()).add(driver)

    def nearby(self, x, y, radius):
        cx, cy = self.cell(x, y)
        found = set()
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                found |= self.cells.get((cx + dx, cy + dy), set())
        near = [(math.dist((x, y), self.where[d]), d) for d in found]
        return [d for away, d in sorted(near) if away <= radius]
== why
A missing removal from the old cell is easy to overlook, because the distance check often hides it. But a driver left in two searched cells is listed twice, the sets grow all day, and every search gets slower.
@end

@deep Geohashes and uneven cities
A **geohash** turns a position into a short piece of text by halving the world again and again. Each added character makes the area smaller, so positions that share a long prefix are in the same area, and an ordinary sorted index can find them. At 6 characters, a geohash area is roughly 1.2 km by 0.6 km at the equator. The reverse isn't true: two points a metre apart on either side of a boundary can have quite different text, so you still search the neighbouring areas.

One cell size suits no city, since a station forecourt holds hundreds of cars and a suburb holds two. A **quadtree** splits a square into four only where it holds too many, giving small squares downtown and large ones outside. Libraries and databases with geographic indexes do this kind of thing for you. Redis, for example, stores positions in a sorted set ordered by a geohash number.
@end

## One driver, one ride

The program that does this is the **matcher**. It offers the ride to the best driver and waits, say, 10 seconds. No answer or a refusal means the next one. The danger is two riders close together, whose matchers both see the same free driver.

@predict py Both matchers check first, then write. Who gets driver 7?
status = {"d7": "free"}
rides = {}

# both matchers look before either one writes
ana_sees = status["d7"]
ben_sees = status["d7"]

for rider, seen in [("ana", ana_sees), ("ben", ben_sees)]:
    if seen == "free":
        status["d7"] = "busy"
        rides[rider] = "d7"

print(rides)
== output
{'ana': 'd7', 'ben': 'd7'}
== why
Both decided from what was true before either wrote. Checking and reserving have to be **one** step that only one caller can win: in SQL, `update drivers set ride_id = ? where id = ? and ride_id is null`, then look at the number of rows changed. In Redis, `SET key value NX EX 15`, which writes only if the key isn't there, and forgets it after 15 seconds.
@end

@code py Reserve with an expiry
`reserve(driver, ride, now)` holds a driver for `ride` for `hold` seconds. It returns `True` if the driver was free, if an earlier hold has run out, or if this same ride already holds them (a repeat renews the hold). `release(driver, ride)` frees the driver only if that ride holds them.
== starter
class Holds:
    def __init__(self, hold):
        self.hold = hold
        self.held = {}    # driver -> (ride, until)

    def reserve(self, driver, ride, now):
        self.held[driver] = (ride, now + self.hold)
        return True

    def release(self, driver, ride):
        self.held.pop(driver, None)
== solution
class Holds:
    def __init__(self, hold):
        self.hold = hold
        self.held = {}    # driver -> (ride, until)

    def reserve(self, driver, ride, now):
        current = self.held.get(driver)
        if current and current[0] != ride and now < current[1]:
            return False
        self.held[driver] = (ride, now + self.hold)
        return True

    def release(self, driver, ride):
        if driver in self.held and self.held[driver][0] == ride:
            del self.held[driver]
== tests
h = Holds(10)
check("a free driver", h.reserve("d7", "ana", 0), True)
check("taken", h.reserve("d7", "ben", 5), False)
check("a repeat is fine", h.reserve("d7", "ana", 6), True)
check("and renews the hold", h.reserve("d7", "ben", 12), False)
check("after the hold runs out", h.reserve("d7", "ben", 16), True)
h.release("d7", "ana")
check("an old ride can't release a newer hold", h.reserve("d7", "cy", 17), False)
h.release("d7", "ben")
check("the holder can", h.reserve("d7", "cy", 17), True)
== hint
Say no in one case only: another ride holds the driver and its time isn't up.
== hint
In `release`, compare the stored ride before deleting.
== why
The expiry means a matcher that crashes can't lock a driver for ever. It also means a slow one may act after its hold ran out, so the accept must check again that its ride still holds the driver. In this exercise one program runs the steps in turn. Across servers, the same logic must happen inside the database or Redis as one operation.
@end

## The trip

After acceptance the ride moves through fixed states. Writing the allowed moves down stops a late or repeated message from doing damage.

@code py Allowed moves only
The path is `requested`, `accepted`, `arrived`, `started`, `finished`. A ride may also go to `cancelled` from `requested`, `accepted` or `arrived`. `move(state, new)` returns the state afterwards: `new` if the move is allowed, and the old state if not.
== starter
def move(state, new):
    return new
== solution
ALLOWED = {
    "requested": {"accepted", "cancelled"},
    "accepted": {"arrived", "cancelled"},
    "arrived": {"started", "cancelled"},
    "started": {"finished"},
}

def move(state, new):
    return new if new in ALLOWED.get(state, set()) else state
== tests
check("accept", move("requested", "accepted"), "accepted")
check("no skipping", move("requested", "finished"), "requested")
check("cancel before the start", move("arrived", "cancelled"), "cancelled")
check("not after it", move("started", "cancelled"), "started")
check("a finished ride stays finished", move("finished", "started"), "finished")
check("a late accept can't revive a cancelled ride", move("cancelled", "accepted"), "cancelled")
== hint
Make a dictionary from each state to the set of states that may follow it.
== why
The same map becomes the condition in the database: `set state = 'accepted' where id = ? and state = 'requested'`. A rider's cancel and a driver's accept can cross on the way. If the cancel is applied first, the accept is refused. If the accept is first, the cancel can still follow, since an accepted ride may be cancelled.
@end

## One request, start to finish

@walk text Priya asks for a ride
== step
| row Path: driver phones | location service (in memory)
| row Ride: none
Before she does anything, positions have been streaming in, 250,000 a second, to location servers split by region.
== step
| row Path: Priya's app | ride service | database
| row Ride: requested
The ride service saves the ride as `requested` and answers at once with its id. The request carries an idempotency key, so a second tap doesn't make a second ride.
== step
| row Path: matcher | location service (in memory)
| candidates = d7, d2, d9
A matcher takes the ride from a queue, asks the location service for free drivers in the nine cells, and ranks them by travel time.
== step
| row Path: matcher | hold store
| ask: Another rider's matcher has just reserved d7. What happens to Priya's ride? :: the matcher tries d2 | both riders get d7 | the ride fails
| held = d2 for Priya, 10 s
The reserve for `d7` fails, so it reserves `d2` and sends the offer to that phone.
== step
| row Path: driver d2 | ride service | database
| row Ride: requested | accepted
The driver taps accept. One conditional update moves the ride from `requested` to `accepted`.
== step
| row Path: ride service | Priya's app
| out: d2 is 4 minutes away
Priya is told, and from now on she receives that driver's positions until the trip ends.
@end

Location and matching are split by **region**, such as a city, since a rider never needs a driver from another country. A rider at a border needs cells from two servers, so the matcher asks both.

@open A plane lands and 3,000 people request a ride from one airport in five minutes. What strains, and what do you do?
== model
One or a few cells get almost all the writes and searches, so the server that owns them is hot while others idle. I'd split dense areas into smaller cells and spread them over servers, or copy the airport's driver sets for reading. Matching is the other strain: many matchers fight over the same front drivers and most reserves fail. For a place like this I'd stop matching one request at a time and either keep a first-in queue of drivers against a queue of riders, or collect requests for a few seconds and assign them as a batch. Ride requests go into a queue, and riders see the true wait. I'd watch the age of the oldest unmatched ride.
== rubric
- Says one area is hot, and that adding servers elsewhere doesn't help by itself
- Splits or copies the busy cells
- Notices contention for the same drivers, and changes how they're assigned
- Tells riders about the wait, and queues the load
@end

@why Why positions and rides live in different places
They need opposite things. Positions arrive constantly, matter for seconds and can be lost, so memory and expiry fit. A ride is written a handful of times, matters for years and must never be given to two drivers, so it belongs in a database with transactions. Putting both in one store would mean paying for durability 250,000 times a second, or losing rides when a server restarts.
@end

@ask
? Why not ask every driver's distance? A computer is fast.
For one search, a million distances is some milliseconds of work at best, and there are many searches a second, while the positions keep changing. The grid looks at a few dozen drivers.
? How big should a cell be?
About the size of your usual search radius. Much smaller and you visit many cells per search, much larger and each holds drivers you'll throw away.
? Does the driver's app need to report every 4 seconds?
It can report less when standing still and more during a trip. That alone removes a large share of the writes.
@end

@card Why doesn't an index on latitude, then longitude, find nearby points well? :: It narrows one direction to a strip across the whole map, and most of the strip is far away. Key by grid cell or geohash.
@card Why search the neighbouring cells too? :: The nearest driver may be a few metres over a cell's edge.
@card How do you stop two rides taking one driver? :: Check and reserve in one atomic, conditional write that only one caller can win, with an expiry.
