---
kind: capstone
title: Bike share year
pitch: Answer a transport team's hardest questions about a year of bike rides, then fix the query that's making their support screen crawl.
line: sql
kit: py
level: 3
hours: 5
skills: joins, views, window functions, cohorts, query plans, indexes
needs: sql/windows, sql/indexes, py/functions
stretch: Find the hour each district is busiest, per weekday; Flag rides that are much faster than others on the same route; Put the monthly table on a page with a chart
---
Dev manages a city bike share with a few hundred riders. The council meets next month and will ask where to add docks and whether new riders stick around. All Dev has is the app's database, and a support team who say the "ride history" screen takes ages.

"The data is what it is," Dev says. "People unlock a bike, change their mind and push it straight back. Some rides never get an end time, because a dock failed or the bike vanished. Pay-as-you-go riders have no account. One new station has never had a single ride, and I still need to see it."

The database is SQLite, built by the Python at the top of the file, the same way every time. You write the SQL inside small Python functions. The tables:

- `stations(id, name, district, docks)`
- `riders(id, plan, joined)`
- `rides(id, rider_id, start_id, end_id, started_at, ended_at)`, with times as `'2025-03-14 08:05:00'`

The checks mostly use tiny databases made up for the purpose, so work out the answer to a question by hand before you write it.

@start
== starter
import random
import sqlite3
from datetime import datetime, timedelta

# ---------- the data (read it, leave it as it is) ----------
SCHEMA = """
create table stations(id integer primary key, name text, district text, docks integer);
create table riders(id integer primary key, plan text, joined text);
create table rides(id integer primary key, rider_id integer, start_id integer,
                   end_id integer, started_at text, ended_at text);
"""

def empty_db():
    db = sqlite3.connect(":memory:")
    db.executescript(SCHEMA)
    return db

def year_db():
    rnd = random.Random(7)
    db = empty_db()
    names = [("Central", "Old Town", 20), ("Market", "Old Town", 12), ("Museum", "Old Town", 10),
             ("Docks", "Riverside", 16), ("Ferry", "Riverside", 8), ("Campus", "Hill", 24),
             ("Hospital", "Hill", 10), ("Tram End", "Hill", 6)]
    db.executemany("insert into stations values (?,?,?,?)", [(i + 1, *s) for i, s in enumerate(names)])
    riders = [(i, rnd.choice(["annual", "monthly", "monthly", "casual"]),
               f"2025-{rnd.randint(1, 12):02d}-{rnd.randint(1, 28):02d}") for i in range(1, 401)]
    db.executemany("insert into riders values (?,?,?)", riders)
    rows, fmt = [], "%Y-%m-%d %H:%M:%S"
    for i in range(1, 12001):
        rider = rnd.choice(riders) if rnd.random() < 0.85 else None
        first_day = datetime.fromisoformat(rider[2]) if rider else datetime(2025, 1, 1)
        day = first_day + timedelta(days=int((datetime(2025, 12, 31) - first_day).days * rnd.random() ** 2))
        start = day + timedelta(hours=rnd.choice([7, 8, 8, 9, 12, 17, 17, 18, 21]), seconds=rnd.randrange(3600))
        seconds = rnd.choice([rnd.randrange(5, 60)] + [rnd.randrange(120, 2400)] * 19)
        end = None if rnd.random() < 0.02 else (start + timedelta(seconds=seconds)).strftime(fmt)
        rows.append((i, rider[0] if rider else None, rnd.choice([1, 1, 1, 2, 3, 4, 5, 6, 6, 7]),
                     rnd.randint(1, 7) if end else None, start.strftime(fmt), end))
    db.executemany("insert into rides values (?,?,?,?,?,?)", rows)
    return db

# ---------- the support screen's query ----------
HISTORY_SQL = """
select r.started_at,
       (select name from stations where id = r.start_id),
       (select name from stations where id = r.end_id)
from rides r
where r.rider_id = ? and substr(r.started_at, 1, 7) = ?
order by r.started_at desc
"""

def rider_history(db, rider_id, month):
    return db.execute(HISTORY_SQL, (rider_id, month)).fetchall()

# ---------- your work ----------

def setup(db):
    db.executescript("""
        drop view if exists real_rides;
        -- create view real_rides as ...
    """)

def monthly(db):
    return db.execute("""
        select null
    """).fetchall()
@end

@milestone Decide what a ride is
Every later number depends on this, so write it down once, as a view. In `setup(db)`, create the view `real_rides`: all columns of `rides`, plus `minutes`, for rides that have an end and lasted at least 60 seconds. A ride of exactly 60 seconds counts, so compare whole seconds with `unixepoch`. `julianday` gives fractions of a day, which can come out a hair under.

Then write `monthly(db)`, returning rows of `(month, rides, average_minutes)` from the view, oldest first. Months look like `'2025-03'`, and the average has one decimal.
== tests
def tiny(rides, stations=None, riders=None):
    db = empty_db()
    db.executemany("insert into stations values (?,?,?,?)", stations or [(1, "A", "North", 10), (2, "B", "North", 5), (3, "C", "South", 4), (4, "D", "South", 8)])
    db.executemany("insert into riders values (?,?,?)", riders or [])
    for i, (rider, a, b, start, end) in enumerate(rides, 1):
        db.execute("insert into rides values (?,?,?,?,?,?)", (i, rider, a, b, "2025-" + start, end and "2025-" + end))
    setup(db)
    return db

db = tiny([(1, 1, 2, "01-05 08:00:00", "01-05 08:10:00"),
           (None, 1, 2, "01-06 08:00:00", "01-06 08:20:00"),
           (1, 1, 1, "01-07 08:00:00", "01-07 08:00:59"),
           (1, 1, 2, "01-08 08:00:00", None),
           (1, 2, 1, "02-01 23:59:30", "02-02 00:00:30")])
check("the view keeps only finished rides of a minute or more", db.execute("select id from real_rides order by id").fetchall(), [(1,), (2,), (5,)])
check("it knows how long each took", db.execute("select round(minutes, 2) from real_rides order by id").fetchall(), [(10.0,), (20.0,), (1.0,)])
check("rides and average minutes by month", monthly(db), [("2025-01", 2, 15.0), ("2025-02", 1, 1.0)])
year = year_db(); setup(year)
real = [r for r in year.execute("select started_at, ended_at from rides where ended_at is not null") if (datetime.fromisoformat(r[1]) - datetime.fromisoformat(r[0])).total_seconds() >= 60]
check("on the whole year, every real ride is counted once", sum(row[1] for row in monthly(year)), len(real))
== hint
A view is a saved `select` with a name. Everything that reads it gets the same definition.
== hint
`unixepoch(ended_at) - unixepoch(started_at)` is the length in seconds. Divide by `60.0` to keep the fraction.
== hint
`substr(started_at, 1, 7)` is the month. Group by it.
== solution
import random
import sqlite3
from datetime import datetime, timedelta

# ---------- the data (read it, leave it as it is) ----------
SCHEMA = """
create table stations(id integer primary key, name text, district text, docks integer);
create table riders(id integer primary key, plan text, joined text);
create table rides(id integer primary key, rider_id integer, start_id integer,
                   end_id integer, started_at text, ended_at text);
"""

def empty_db():
    db = sqlite3.connect(":memory:")
    db.executescript(SCHEMA)
    return db

def year_db():
    rnd = random.Random(7)
    db = empty_db()
    names = [("Central", "Old Town", 20), ("Market", "Old Town", 12), ("Museum", "Old Town", 10),
             ("Docks", "Riverside", 16), ("Ferry", "Riverside", 8), ("Campus", "Hill", 24),
             ("Hospital", "Hill", 10), ("Tram End", "Hill", 6)]
    db.executemany("insert into stations values (?,?,?,?)", [(i + 1, *s) for i, s in enumerate(names)])
    riders = [(i, rnd.choice(["annual", "monthly", "monthly", "casual"]),
               f"2025-{rnd.randint(1, 12):02d}-{rnd.randint(1, 28):02d}") for i in range(1, 401)]
    db.executemany("insert into riders values (?,?,?)", riders)
    rows, fmt = [], "%Y-%m-%d %H:%M:%S"
    for i in range(1, 12001):
        rider = rnd.choice(riders) if rnd.random() < 0.85 else None
        first_day = datetime.fromisoformat(rider[2]) if rider else datetime(2025, 1, 1)
        day = first_day + timedelta(days=int((datetime(2025, 12, 31) - first_day).days * rnd.random() ** 2))
        start = day + timedelta(hours=rnd.choice([7, 8, 8, 9, 12, 17, 17, 18, 21]), seconds=rnd.randrange(3600))
        seconds = rnd.choice([rnd.randrange(5, 60)] + [rnd.randrange(120, 2400)] * 19)
        end = None if rnd.random() < 0.02 else (start + timedelta(seconds=seconds)).strftime(fmt)
        rows.append((i, rider[0] if rider else None, rnd.choice([1, 1, 1, 2, 3, 4, 5, 6, 6, 7]),
                     rnd.randint(1, 7) if end else None, start.strftime(fmt), end))
    db.executemany("insert into rides values (?,?,?,?,?,?)", rows)
    return db

# ---------- the support screen's query ----------
HISTORY_SQL = """
select r.started_at,
       (select name from stations where id = r.start_id),
       (select name from stations where id = r.end_id)
from rides r
where r.rider_id = ? and substr(r.started_at, 1, 7) = ?
order by r.started_at desc
"""

def rider_history(db, rider_id, month):
    return db.execute(HISTORY_SQL, (rider_id, month)).fetchall()

# ---------- your work ----------

def setup(db):
    db.executescript("""
        drop view if exists real_rides;
        create view real_rides as
        select *, (unixepoch(ended_at) - unixepoch(started_at)) / 60.0 as minutes
        from rides
        where ended_at is not null
          and unixepoch(ended_at) - unixepoch(started_at) >= 60;
    """)

def monthly(db):
    return db.execute("""
        select substr(started_at, 1, 7) as month, count(*), round(avg(minutes), 1)
        from real_rides
        group by month
        order by month
    """).fetchall()
== why
If each report filtered junk in its own way, two charts would disagree in the council meeting and nobody could say which was right. A view gives the word "ride" one meaning. Pay-as-you-go rides stay in: no account doesn't mean no ride.
@end

@milestone Which stations earn their docks
Write `busiest(db)`: one row per station, `(name, district, rides, per_dock)`, where `rides` counts real rides **starting** there and `per_dock` is rides divided by docks, to 2 decimals. Highest `per_dock` first, then name.

Every station appears, including those with no rides.
== tests
def tiny(rides, stations=None, riders=None):
    db = empty_db()
    db.executemany("insert into stations values (?,?,?,?)", stations or [(1, "A", "North", 10), (2, "B", "North", 5), (3, "C", "South", 4), (4, "D", "South", 8)])
    db.executemany("insert into riders values (?,?,?)", riders or [])
    for i, (rider, a, b, start, end) in enumerate(rides, 1):
        db.execute("insert into rides values (?,?,?,?,?,?)", (i, rider, a, b, "2025-" + start, end and "2025-" + end))
    setup(db)
    return db

db = tiny([(1, 1, 2, "01-05 08:00:00", "01-05 08:10:00")] * 4 + [(1, 2, 1, "01-05 09:00:00", "01-05 09:10:00")] * 3 + [(1, 3, 1, "01-05 09:00:00", "01-05 09:00:30")])
check("every station, busiest per dock first", busiest(db), [("B", "North", 3, 0.6), ("A", "North", 4, 0.4), ("C", "South", 0, 0.0), ("D", "South", 0, 0.0)])
year = year_db(); setup(year)
check("the unused station is still listed", [row[2] for row in busiest(year) if row[0] == "Tram End"], [0])
== hint
Start from `stations`, because that's the list that has to be complete.
== hint
`left join real_rides r on r.start_id = s.id`, then count `r.id`, not `*`.
== hint
`count(*)` would count the empty row a left join makes, giving 1 ride to an unused station. Multiply by `1.0` before dividing.
== solution
import random
import sqlite3
from datetime import datetime, timedelta

# ---------- the data (read it, leave it as it is) ----------
SCHEMA = """
create table stations(id integer primary key, name text, district text, docks integer);
create table riders(id integer primary key, plan text, joined text);
create table rides(id integer primary key, rider_id integer, start_id integer,
                   end_id integer, started_at text, ended_at text);
"""

def empty_db():
    db = sqlite3.connect(":memory:")
    db.executescript(SCHEMA)
    return db

def year_db():
    rnd = random.Random(7)
    db = empty_db()
    names = [("Central", "Old Town", 20), ("Market", "Old Town", 12), ("Museum", "Old Town", 10),
             ("Docks", "Riverside", 16), ("Ferry", "Riverside", 8), ("Campus", "Hill", 24),
             ("Hospital", "Hill", 10), ("Tram End", "Hill", 6)]
    db.executemany("insert into stations values (?,?,?,?)", [(i + 1, *s) for i, s in enumerate(names)])
    riders = [(i, rnd.choice(["annual", "monthly", "monthly", "casual"]),
               f"2025-{rnd.randint(1, 12):02d}-{rnd.randint(1, 28):02d}") for i in range(1, 401)]
    db.executemany("insert into riders values (?,?,?)", riders)
    rows, fmt = [], "%Y-%m-%d %H:%M:%S"
    for i in range(1, 12001):
        rider = rnd.choice(riders) if rnd.random() < 0.85 else None
        first_day = datetime.fromisoformat(rider[2]) if rider else datetime(2025, 1, 1)
        day = first_day + timedelta(days=int((datetime(2025, 12, 31) - first_day).days * rnd.random() ** 2))
        start = day + timedelta(hours=rnd.choice([7, 8, 8, 9, 12, 17, 17, 18, 21]), seconds=rnd.randrange(3600))
        seconds = rnd.choice([rnd.randrange(5, 60)] + [rnd.randrange(120, 2400)] * 19)
        end = None if rnd.random() < 0.02 else (start + timedelta(seconds=seconds)).strftime(fmt)
        rows.append((i, rider[0] if rider else None, rnd.choice([1, 1, 1, 2, 3, 4, 5, 6, 6, 7]),
                     rnd.randint(1, 7) if end else None, start.strftime(fmt), end))
    db.executemany("insert into rides values (?,?,?,?,?,?)", rows)
    return db

# ---------- the support screen's query ----------
HISTORY_SQL = """
select r.started_at,
       (select name from stations where id = r.start_id),
       (select name from stations where id = r.end_id)
from rides r
where r.rider_id = ? and substr(r.started_at, 1, 7) = ?
order by r.started_at desc
"""

def rider_history(db, rider_id, month):
    return db.execute(HISTORY_SQL, (rider_id, month)).fetchall()

# ---------- your work ----------

def setup(db):
    db.executescript("""
        drop view if exists real_rides;
        create view real_rides as
        select *, (unixepoch(ended_at) - unixepoch(started_at)) / 60.0 as minutes
        from rides
        where ended_at is not null
          and unixepoch(ended_at) - unixepoch(started_at) >= 60;
    """)

def monthly(db):
    return db.execute("""
        select substr(started_at, 1, 7) as month, count(*), round(avg(minutes), 1)
        from real_rides
        group by month
        order by month
    """).fetchall()

def busiest(db):
    return db.execute("""
        select s.name, s.district, count(r.id),
               round(1.0 * count(r.id) / s.docks, 2) as per_dock
        from stations s
        left join real_rides r on r.start_id = s.id
        group by s.id
        order by per_dock desc, s.name
    """).fetchall()
== why
Dev wants to know where to add docks, so raw ride counts mislead: a 24 dock station with many rides may be half empty all day. Dividing by capacity compares like with like.
@end

@milestone The routes people ride
Write `top_routes(db, n=3)`: the `n` most ridden routes in each district, counting real rides, where the district is that of the start station. Rows are `(district, from_name, to_name, rides, place)`.

- A to B and B to A are different routes. Round trips don't count as routes.
- Equal counts share a place, as in a race: 1, 2, 2, 4.
- Order by district, place, then the two names.
== tests
def tiny(rides, stations=None, riders=None):
    db = empty_db()
    db.executemany("insert into stations values (?,?,?,?)", stations or [(1, "A", "North", 10), (2, "B", "North", 5), (3, "C", "South", 4), (4, "D", "South", 8)])
    db.executemany("insert into riders values (?,?,?)", riders or [])
    for i, (rider, a, b, start, end) in enumerate(rides, 1):
        db.execute("insert into rides values (?,?,?,?,?,?)", (i, rider, a, b, "2025-" + start, end and "2025-" + end))
    setup(db)
    return db

def rides_of(a, b, times):
    return [(1, a, b, "03-01 08:00:00", "03-01 08:15:00")] * times
db = tiny(rides_of(1, 2, 5) + rides_of(2, 1, 3) + rides_of(1, 3, 3) + rides_of(2, 3, 1) + rides_of(3, 4, 2) + rides_of(1, 1, 9))
check("top routes per starting district, ties sharing a place", top_routes(db, 2),
      [("North", "A", "B", 5, 1), ("North", "A", "C", 3, 2), ("North", "B", "A", 3, 2), ("South", "C", "D", 2, 1)])
check("the caller chooses how many places", top_routes(db, 1), [("North", "A", "B", 5, 1), ("South", "C", "D", 2, 1)])
== hint
First count rides per `(start_id, end_id)`. Rank those counts afterwards.
== hint
`rank() over (partition by district order by rides desc)` gives places with shared ties. `stations` needs joining twice, under two names.
== hint
You can't filter on a window function in `where` of the same query. Put it in a `with` step and filter in the next one.
== solution
import random
import sqlite3
from datetime import datetime, timedelta

# ---------- the data (read it, leave it as it is) ----------
SCHEMA = """
create table stations(id integer primary key, name text, district text, docks integer);
create table riders(id integer primary key, plan text, joined text);
create table rides(id integer primary key, rider_id integer, start_id integer,
                   end_id integer, started_at text, ended_at text);
"""

def empty_db():
    db = sqlite3.connect(":memory:")
    db.executescript(SCHEMA)
    return db

def year_db():
    rnd = random.Random(7)
    db = empty_db()
    names = [("Central", "Old Town", 20), ("Market", "Old Town", 12), ("Museum", "Old Town", 10),
             ("Docks", "Riverside", 16), ("Ferry", "Riverside", 8), ("Campus", "Hill", 24),
             ("Hospital", "Hill", 10), ("Tram End", "Hill", 6)]
    db.executemany("insert into stations values (?,?,?,?)", [(i + 1, *s) for i, s in enumerate(names)])
    riders = [(i, rnd.choice(["annual", "monthly", "monthly", "casual"]),
               f"2025-{rnd.randint(1, 12):02d}-{rnd.randint(1, 28):02d}") for i in range(1, 401)]
    db.executemany("insert into riders values (?,?,?)", riders)
    rows, fmt = [], "%Y-%m-%d %H:%M:%S"
    for i in range(1, 12001):
        rider = rnd.choice(riders) if rnd.random() < 0.85 else None
        first_day = datetime.fromisoformat(rider[2]) if rider else datetime(2025, 1, 1)
        day = first_day + timedelta(days=int((datetime(2025, 12, 31) - first_day).days * rnd.random() ** 2))
        start = day + timedelta(hours=rnd.choice([7, 8, 8, 9, 12, 17, 17, 18, 21]), seconds=rnd.randrange(3600))
        seconds = rnd.choice([rnd.randrange(5, 60)] + [rnd.randrange(120, 2400)] * 19)
        end = None if rnd.random() < 0.02 else (start + timedelta(seconds=seconds)).strftime(fmt)
        rows.append((i, rider[0] if rider else None, rnd.choice([1, 1, 1, 2, 3, 4, 5, 6, 6, 7]),
                     rnd.randint(1, 7) if end else None, start.strftime(fmt), end))
    db.executemany("insert into rides values (?,?,?,?,?,?)", rows)
    return db

# ---------- the support screen's query ----------
HISTORY_SQL = """
select r.started_at,
       (select name from stations where id = r.start_id),
       (select name from stations where id = r.end_id)
from rides r
where r.rider_id = ? and substr(r.started_at, 1, 7) = ?
order by r.started_at desc
"""

def rider_history(db, rider_id, month):
    return db.execute(HISTORY_SQL, (rider_id, month)).fetchall()

# ---------- your work ----------

def setup(db):
    db.executescript("""
        drop view if exists real_rides;
        create view real_rides as
        select *, (unixepoch(ended_at) - unixepoch(started_at)) / 60.0 as minutes
        from rides
        where ended_at is not null
          and unixepoch(ended_at) - unixepoch(started_at) >= 60;
    """)

def monthly(db):
    return db.execute("""
        select substr(started_at, 1, 7) as month, count(*), round(avg(minutes), 1)
        from real_rides
        group by month
        order by month
    """).fetchall()

def busiest(db):
    return db.execute("""
        select s.name, s.district, count(r.id),
               round(1.0 * count(r.id) / s.docks, 2) as per_dock
        from stations s
        left join real_rides r on r.start_id = s.id
        group by s.id
        order by per_dock desc, s.name
    """).fetchall()

def top_routes(db, n=3):
    return db.execute("""
        with routes as (
            select start_id, end_id, count(*) as rides
            from real_rides
            where start_id <> end_id
            group by start_id, end_id
        ), ranked as (
            select a.district, a.name as from_name, b.name as to_name, rides,
                   rank() over (partition by a.district order by rides desc) as place
            from routes
            join stations a on a.id = start_id
            join stations b on b.id = end_id
        )
        select * from ranked
        where place <= ?
        order by district, place, from_name, to_name
    """, (n,)).fetchall()
== why
`rank` can return more than `n` rows when there's a tie, and that's the honest answer. `row_number` would cut a tie by whatever order the database happened to use, and next month a different route would "win" with the same numbers.
@end

@milestone Where the bikes run out
The morning complaint is an empty station. Write `bikes_needed(db, day)`: for each station, how many bikes had to be there at midnight so that nobody that day found it empty. Rows are `(name, needed)`, only where `needed` is above 0, most first, then name.

Walk through the day: a departure takes a bike, an arrival returns one, and at the same second the arrival counts first. Use **all** rides here, not only real ones.
== tests
def tiny(rides, stations=None, riders=None):
    db = empty_db()
    db.executemany("insert into stations values (?,?,?,?)", stations or [(1, "A", "North", 10), (2, "B", "North", 5), (3, "C", "South", 4), (4, "D", "South", 8)])
    db.executemany("insert into riders values (?,?,?)", riders or [])
    for i, (rider, a, b, start, end) in enumerate(rides, 1):
        db.execute("insert into rides values (?,?,?,?,?,?)", (i, rider, a, b, "2025-" + start, end and "2025-" + end))
    setup(db)
    return db

db = tiny([(1, 1, 2, "05-10 07:00:00", "05-10 07:10:00"),
           (2, 1, 2, "05-10 07:01:00", "05-10 07:12:00"),
           (3, 2, 1, "05-10 07:30:00", "05-10 07:40:00"),
           (4, 1, 3, "05-10 08:00:00", None),
           (5, 1, 3, "05-10 08:05:00", "05-10 08:20:00"),
           (6, 4, 1, "05-09 23:50:00", "05-10 00:05:00"),
           (7, 2, 4, "05-11 07:00:00", "05-11 07:10:00")])
check("bikes each station needed at midnight", bikes_needed(db, "2025-05-10"), [("A", 2)])
swap = tiny([(1, 2, 1, "06-01 08:00:00", "06-01 09:00:00"), (2, 1, 2, "06-01 09:00:00", "06-01 09:30:00")])
check("a bike arriving that same second can be taken", bikes_needed(swap, "2025-06-01"), [("B", 1)])
check("a quiet day needs nothing", bikes_needed(swap, "2025-06-02"), [])
== hint
Turn each ride into two rows: minus one at its start station, plus one at its end station. `union all` stacks them.
== hint
A running total is `sum(change) over (partition by station order by at, change desc rows unbounded preceding)`.
== hint
The lowest point of the running total, with its sign flipped, is the number needed. A ride with no end only produces the departure.
== solution
import random
import sqlite3
from datetime import datetime, timedelta

# ---------- the data (read it, leave it as it is) ----------
SCHEMA = """
create table stations(id integer primary key, name text, district text, docks integer);
create table riders(id integer primary key, plan text, joined text);
create table rides(id integer primary key, rider_id integer, start_id integer,
                   end_id integer, started_at text, ended_at text);
"""

def empty_db():
    db = sqlite3.connect(":memory:")
    db.executescript(SCHEMA)
    return db

def year_db():
    rnd = random.Random(7)
    db = empty_db()
    names = [("Central", "Old Town", 20), ("Market", "Old Town", 12), ("Museum", "Old Town", 10),
             ("Docks", "Riverside", 16), ("Ferry", "Riverside", 8), ("Campus", "Hill", 24),
             ("Hospital", "Hill", 10), ("Tram End", "Hill", 6)]
    db.executemany("insert into stations values (?,?,?,?)", [(i + 1, *s) for i, s in enumerate(names)])
    riders = [(i, rnd.choice(["annual", "monthly", "monthly", "casual"]),
               f"2025-{rnd.randint(1, 12):02d}-{rnd.randint(1, 28):02d}") for i in range(1, 401)]
    db.executemany("insert into riders values (?,?,?)", riders)
    rows, fmt = [], "%Y-%m-%d %H:%M:%S"
    for i in range(1, 12001):
        rider = rnd.choice(riders) if rnd.random() < 0.85 else None
        first_day = datetime.fromisoformat(rider[2]) if rider else datetime(2025, 1, 1)
        day = first_day + timedelta(days=int((datetime(2025, 12, 31) - first_day).days * rnd.random() ** 2))
        start = day + timedelta(hours=rnd.choice([7, 8, 8, 9, 12, 17, 17, 18, 21]), seconds=rnd.randrange(3600))
        seconds = rnd.choice([rnd.randrange(5, 60)] + [rnd.randrange(120, 2400)] * 19)
        end = None if rnd.random() < 0.02 else (start + timedelta(seconds=seconds)).strftime(fmt)
        rows.append((i, rider[0] if rider else None, rnd.choice([1, 1, 1, 2, 3, 4, 5, 6, 6, 7]),
                     rnd.randint(1, 7) if end else None, start.strftime(fmt), end))
    db.executemany("insert into rides values (?,?,?,?,?,?)", rows)
    return db

# ---------- the support screen's query ----------
HISTORY_SQL = """
select r.started_at,
       (select name from stations where id = r.start_id),
       (select name from stations where id = r.end_id)
from rides r
where r.rider_id = ? and substr(r.started_at, 1, 7) = ?
order by r.started_at desc
"""

def rider_history(db, rider_id, month):
    return db.execute(HISTORY_SQL, (rider_id, month)).fetchall()

# ---------- your work ----------

def setup(db):
    db.executescript("""
        drop view if exists real_rides;
        create view real_rides as
        select *, (unixepoch(ended_at) - unixepoch(started_at)) / 60.0 as minutes
        from rides
        where ended_at is not null
          and unixepoch(ended_at) - unixepoch(started_at) >= 60;
    """)

def monthly(db):
    return db.execute("""
        select substr(started_at, 1, 7) as month, count(*), round(avg(minutes), 1)
        from real_rides
        group by month
        order by month
    """).fetchall()

def busiest(db):
    return db.execute("""
        select s.name, s.district, count(r.id),
               round(1.0 * count(r.id) / s.docks, 2) as per_dock
        from stations s
        left join real_rides r on r.start_id = s.id
        group by s.id
        order by per_dock desc, s.name
    """).fetchall()

def top_routes(db, n=3):
    return db.execute("""
        with routes as (
            select start_id, end_id, count(*) as rides
            from real_rides
            where start_id <> end_id
            group by start_id, end_id
        ), ranked as (
            select a.district, a.name as from_name, b.name as to_name, rides,
                   rank() over (partition by a.district order by rides desc) as place
            from routes
            join stations a on a.id = start_id
            join stations b on b.id = end_id
        )
        select * from ranked
        where place <= ?
        order by district, place, from_name, to_name
    """, (n,)).fetchall()

def bikes_needed(db, day):
    return db.execute("""
        with moves as (
            select start_id as station, started_at as at, -1 as change
            from rides where date(started_at) = :day
            union all
            select end_id, ended_at, 1
            from rides where date(ended_at) = :day
        ), running as (
            select station,
                   sum(change) over (partition by station order by at, change desc
                                     rows unbounded preceding) as level
            from moves
        )
        select s.name, -min(level) as needed
        from running
        join stations s on s.id = running.station
        group by s.id
        having needed > 0
        order by needed desc, s.name
    """, {"day": day}).fetchall()
== why
This question uses the raw table on purpose. A ride that never ended still took a bike away, so leaving it out would promise a bike that isn't there. "Which rows count" has a different answer for different questions, so each one should say which it used.
@end

@milestone Do new riders stick?
Write `came_back(db)`: for riders grouped by the month they joined and their plan, how many took a second real ride within 14 days of their first. Rows are `(month, plan, riders, came_back, share)`, share to 2 decimals, ordered by month then plan.

`riders` counts everyone in the group, including people who never rode.
== tests
def tiny(rides, stations=None, riders=None):
    db = empty_db()
    db.executemany("insert into stations values (?,?,?,?)", stations or [(1, "A", "North", 10), (2, "B", "North", 5), (3, "C", "South", 4), (4, "D", "South", 8)])
    db.executemany("insert into riders values (?,?,?)", riders or [])
    for i, (rider, a, b, start, end) in enumerate(rides, 1):
        db.execute("insert into rides values (?,?,?,?,?,?)", (i, rider, a, b, "2025-" + start, end and "2025-" + end))
    setup(db)
    return db

riders = [(1, "annual", "2025-01-03"), (2, "annual", "2025-01-09"), (3, "annual", "2025-01-20"), (4, "monthly", "2025-01-02"), (5, "monthly", "2025-02-01")]
def on(rider, day, seconds=600):
    end = datetime.fromisoformat(f"2025-{day} 08:00:00") + timedelta(seconds=seconds)
    return (rider, 1, 2, f"{day} 08:00:00", end.strftime("%m-%d %H:%M:%S"))
db = tiny([on(1, "01-04"), on(1, "01-18"), on(2, "01-10"), on(2, "01-25"), on(2, "01-26"),
           on(4, "01-05", 20), on(4, "01-06"), on(4, "03-01"), on(5, "02-02"), on(5, "02-03")], riders=riders)
check("who took a second ride within 14 days, by join month and plan", came_back(db),
      [("2025-01", "annual", 3, 1, 0.33), ("2025-01", "monthly", 1, 0, 0.0), ("2025-02", "monthly", 1, 1, 1.0)])
year = year_db(); setup(year)
check("on the whole year, every rider is counted once", sum(row[2] for row in came_back(year)), 400)
== hint
Two steps: one row per rider saying whether they came back, then group all riders.
== hint
`row_number()` finds the first ride and `lead(started_at)` puts the next ride's time on the same row. `julianday` differences are in days.
== hint
Start the second step from `riders` with a left join. `count(*) filter (where back)` counts the yes answers.
== solution
import random
import sqlite3
from datetime import datetime, timedelta

# ---------- the data (read it, leave it as it is) ----------
SCHEMA = """
create table stations(id integer primary key, name text, district text, docks integer);
create table riders(id integer primary key, plan text, joined text);
create table rides(id integer primary key, rider_id integer, start_id integer,
                   end_id integer, started_at text, ended_at text);
"""

def empty_db():
    db = sqlite3.connect(":memory:")
    db.executescript(SCHEMA)
    return db

def year_db():
    rnd = random.Random(7)
    db = empty_db()
    names = [("Central", "Old Town", 20), ("Market", "Old Town", 12), ("Museum", "Old Town", 10),
             ("Docks", "Riverside", 16), ("Ferry", "Riverside", 8), ("Campus", "Hill", 24),
             ("Hospital", "Hill", 10), ("Tram End", "Hill", 6)]
    db.executemany("insert into stations values (?,?,?,?)", [(i + 1, *s) for i, s in enumerate(names)])
    riders = [(i, rnd.choice(["annual", "monthly", "monthly", "casual"]),
               f"2025-{rnd.randint(1, 12):02d}-{rnd.randint(1, 28):02d}") for i in range(1, 401)]
    db.executemany("insert into riders values (?,?,?)", riders)
    rows, fmt = [], "%Y-%m-%d %H:%M:%S"
    for i in range(1, 12001):
        rider = rnd.choice(riders) if rnd.random() < 0.85 else None
        first_day = datetime.fromisoformat(rider[2]) if rider else datetime(2025, 1, 1)
        day = first_day + timedelta(days=int((datetime(2025, 12, 31) - first_day).days * rnd.random() ** 2))
        start = day + timedelta(hours=rnd.choice([7, 8, 8, 9, 12, 17, 17, 18, 21]), seconds=rnd.randrange(3600))
        seconds = rnd.choice([rnd.randrange(5, 60)] + [rnd.randrange(120, 2400)] * 19)
        end = None if rnd.random() < 0.02 else (start + timedelta(seconds=seconds)).strftime(fmt)
        rows.append((i, rider[0] if rider else None, rnd.choice([1, 1, 1, 2, 3, 4, 5, 6, 6, 7]),
                     rnd.randint(1, 7) if end else None, start.strftime(fmt), end))
    db.executemany("insert into rides values (?,?,?,?,?,?)", rows)
    return db

# ---------- the support screen's query ----------
HISTORY_SQL = """
select r.started_at,
       (select name from stations where id = r.start_id),
       (select name from stations where id = r.end_id)
from rides r
where r.rider_id = ? and substr(r.started_at, 1, 7) = ?
order by r.started_at desc
"""

def rider_history(db, rider_id, month):
    return db.execute(HISTORY_SQL, (rider_id, month)).fetchall()

# ---------- your work ----------

def setup(db):
    db.executescript("""
        drop view if exists real_rides;
        create view real_rides as
        select *, (unixepoch(ended_at) - unixepoch(started_at)) / 60.0 as minutes
        from rides
        where ended_at is not null
          and unixepoch(ended_at) - unixepoch(started_at) >= 60;
    """)

def monthly(db):
    return db.execute("""
        select substr(started_at, 1, 7) as month, count(*), round(avg(minutes), 1)
        from real_rides
        group by month
        order by month
    """).fetchall()

def busiest(db):
    return db.execute("""
        select s.name, s.district, count(r.id),
               round(1.0 * count(r.id) / s.docks, 2) as per_dock
        from stations s
        left join real_rides r on r.start_id = s.id
        group by s.id
        order by per_dock desc, s.name
    """).fetchall()

def top_routes(db, n=3):
    return db.execute("""
        with routes as (
            select start_id, end_id, count(*) as rides
            from real_rides
            where start_id <> end_id
            group by start_id, end_id
        ), ranked as (
            select a.district, a.name as from_name, b.name as to_name, rides,
                   rank() over (partition by a.district order by rides desc) as place
            from routes
            join stations a on a.id = start_id
            join stations b on b.id = end_id
        )
        select * from ranked
        where place <= ?
        order by district, place, from_name, to_name
    """, (n,)).fetchall()

def bikes_needed(db, day):
    return db.execute("""
        with moves as (
            select start_id as station, started_at as at, -1 as change
            from rides where date(started_at) = :day
            union all
            select end_id, ended_at, 1
            from rides where date(ended_at) = :day
        ), running as (
            select station,
                   sum(change) over (partition by station order by at, change desc
                                     rows unbounded preceding) as level
            from moves
        )
        select s.name, -min(level) as needed
        from running
        join stations s on s.id = running.station
        group by s.id
        having needed > 0
        order by needed desc, s.name
    """, {"day": day}).fetchall()

def came_back(db):
    return db.execute("""
        with numbered as (
            select rider_id, started_at,
                   row_number() over (partition by rider_id order by started_at) as n,
                   lead(started_at) over (partition by rider_id order by started_at) as next_at
            from real_rides
        ), firsts as (
            select rider_id, julianday(next_at) - julianday(started_at) <= 14 as back
            from numbered
            where n = 1
        )
        select substr(joined, 1, 7) as month, plan,
               count(*), count(*) filter (where back),
               round(1.0 * count(*) filter (where back) / count(*), 2)
        from riders
        left join firsts on firsts.rider_id = riders.id
        group by month, plan
        order by month, plan
    """).fetchall()
== why
Dropping people who never rode would make every plan look better, and they're the ones the council should hear about. Riders who joined in late December haven't had 14 days yet, so say that next to the last row before anyone calls December a disaster.
@end

@milestone Fix the slow screen
`rider_history` reads every ride in the table to show one rider's month. Write `speed_up(db)`, which adds what's missing, and rewrite `HISTORY_SQL` so the database can use it. The screen must show exactly what it shows now.

The checks read SQLite's query plan: no full scan of `rides`, the index used for both rider and date, and no extra sort. Run `explain query plan` yourself to see it.
== tests
year = year_db(); setup(year); speed_up(year)
names = dict(year.execute("select id, name from stations"))
raw = year.execute("select rider_id, started_at, start_id, end_id from rides").fetchall()
def expected(rider, month):
    return sorted(((s, names[a], names.get(b)) for r, s, a, b in raw if r == rider and s.startswith(month)), reverse=True)
picks = [(r, s[:7]) for r, s, _, _ in raw[:400:40] if r] + [(1, "2025-12"), (9999, "2025-01")]
check("the screen shows the same history as before", [rider_history(year, *p) for p in picks], [expected(*p) for p in picks])
seen = []
year.set_trace_callback(seen.append)
rider_history(year, 5, "2025-12")
year.set_trace_callback(None)
query = [q for q in seen if q.lstrip().lower().startswith(("select", "with"))][-1]
plan = [row[3] for row in year.execute("explain query plan " + query)]
check("rides are found through an index, not by reading them all", any(p.startswith("SCAN r") for p in plan), False)
check("the index narrows by rider and by date", any("rider_id=?" in p and "started_at>?" in p for p in plan), True)
check("no separate sorting step", any("TEMP B-TREE" in p for p in plan), False)
speed_up(year)
check("running the setup twice is safe", len(rider_history(year, 1, "2025-12")), len(expected(1, "2025-12")))
== hint
An index on `(rider_id, started_at)` is sorted by rider, then time. Which two things does this screen ask for?
== hint
`substr(started_at, 1, 7) = ?` hides the column inside a function, so the index can't be used for dates. Compare `started_at` itself with a start and an end.
== hint
`started_at >= ?2 || '-01' and started_at < date(?2 || '-01', '+1 month')`. Join `stations` for the names, with a left join for the end station.
== solution
import random
import sqlite3
from datetime import datetime, timedelta

# ---------- the data (read it, leave it as it is) ----------
SCHEMA = """
create table stations(id integer primary key, name text, district text, docks integer);
create table riders(id integer primary key, plan text, joined text);
create table rides(id integer primary key, rider_id integer, start_id integer,
                   end_id integer, started_at text, ended_at text);
"""

def empty_db():
    db = sqlite3.connect(":memory:")
    db.executescript(SCHEMA)
    return db

def year_db():
    rnd = random.Random(7)
    db = empty_db()
    names = [("Central", "Old Town", 20), ("Market", "Old Town", 12), ("Museum", "Old Town", 10),
             ("Docks", "Riverside", 16), ("Ferry", "Riverside", 8), ("Campus", "Hill", 24),
             ("Hospital", "Hill", 10), ("Tram End", "Hill", 6)]
    db.executemany("insert into stations values (?,?,?,?)", [(i + 1, *s) for i, s in enumerate(names)])
    riders = [(i, rnd.choice(["annual", "monthly", "monthly", "casual"]),
               f"2025-{rnd.randint(1, 12):02d}-{rnd.randint(1, 28):02d}") for i in range(1, 401)]
    db.executemany("insert into riders values (?,?,?)", riders)
    rows, fmt = [], "%Y-%m-%d %H:%M:%S"
    for i in range(1, 12001):
        rider = rnd.choice(riders) if rnd.random() < 0.85 else None
        first_day = datetime.fromisoformat(rider[2]) if rider else datetime(2025, 1, 1)
        day = first_day + timedelta(days=int((datetime(2025, 12, 31) - first_day).days * rnd.random() ** 2))
        start = day + timedelta(hours=rnd.choice([7, 8, 8, 9, 12, 17, 17, 18, 21]), seconds=rnd.randrange(3600))
        seconds = rnd.choice([rnd.randrange(5, 60)] + [rnd.randrange(120, 2400)] * 19)
        end = None if rnd.random() < 0.02 else (start + timedelta(seconds=seconds)).strftime(fmt)
        rows.append((i, rider[0] if rider else None, rnd.choice([1, 1, 1, 2, 3, 4, 5, 6, 6, 7]),
                     rnd.randint(1, 7) if end else None, start.strftime(fmt), end))
    db.executemany("insert into rides values (?,?,?,?,?,?)", rows)
    return db

# ---------- the support screen's query ----------
HISTORY_SQL = """
select r.started_at, a.name, b.name
from rides r
join stations a on a.id = r.start_id
left join stations b on b.id = r.end_id
where r.rider_id = ?1
  and r.started_at >= ?2 || '-01'
  and r.started_at < date(?2 || '-01', '+1 month')
order by r.started_at desc
"""

def rider_history(db, rider_id, month):
    return db.execute(HISTORY_SQL, (rider_id, month)).fetchall()

# ---------- your work ----------

def setup(db):
    db.executescript("""
        drop view if exists real_rides;
        create view real_rides as
        select *, (unixepoch(ended_at) - unixepoch(started_at)) / 60.0 as minutes
        from rides
        where ended_at is not null
          and unixepoch(ended_at) - unixepoch(started_at) >= 60;
    """)

def monthly(db):
    return db.execute("""
        select substr(started_at, 1, 7) as month, count(*), round(avg(minutes), 1)
        from real_rides
        group by month
        order by month
    """).fetchall()

def busiest(db):
    return db.execute("""
        select s.name, s.district, count(r.id),
               round(1.0 * count(r.id) / s.docks, 2) as per_dock
        from stations s
        left join real_rides r on r.start_id = s.id
        group by s.id
        order by per_dock desc, s.name
    """).fetchall()

def top_routes(db, n=3):
    return db.execute("""
        with routes as (
            select start_id, end_id, count(*) as rides
            from real_rides
            where start_id <> end_id
            group by start_id, end_id
        ), ranked as (
            select a.district, a.name as from_name, b.name as to_name, rides,
                   rank() over (partition by a.district order by rides desc) as place
            from routes
            join stations a on a.id = start_id
            join stations b on b.id = end_id
        )
        select * from ranked
        where place <= ?
        order by district, place, from_name, to_name
    """, (n,)).fetchall()

def bikes_needed(db, day):
    return db.execute("""
        with moves as (
            select start_id as station, started_at as at, -1 as change
            from rides where date(started_at) = :day
            union all
            select end_id, ended_at, 1
            from rides where date(ended_at) = :day
        ), running as (
            select station,
                   sum(change) over (partition by station order by at, change desc
                                     rows unbounded preceding) as level
            from moves
        )
        select s.name, -min(level) as needed
        from running
        join stations s on s.id = running.station
        group by s.id
        having needed > 0
        order by needed desc, s.name
    """, {"day": day}).fetchall()

def came_back(db):
    return db.execute("""
        with numbered as (
            select rider_id, started_at,
                   row_number() over (partition by rider_id order by started_at) as n,
                   lead(started_at) over (partition by rider_id order by started_at) as next_at
            from real_rides
        ), firsts as (
            select rider_id, julianday(next_at) - julianday(started_at) <= 14 as back
            from numbered
            where n = 1
        )
        select substr(joined, 1, 7) as month, plan,
               count(*), count(*) filter (where back),
               round(1.0 * count(*) filter (where back) / count(*), 2)
        from riders
        left join firsts on firsts.rider_id = riders.id
        group by month, plan
        order by month, plan
    """).fetchall()

def speed_up(db):
    db.execute("create index if not exists rides_rider_time on rides(rider_id, started_at)")
== why
The index turns "read 12,000 rows" into "jump to this rider, read a few, already in order". It isn't free: every new ride now has to be added to the index too, and it takes space. One index that serves a screen support opens all day is a good trade. Six indexes added just in case would not be. The measured fix is the plan, not the stopwatch, because on a small table both versions feel instant until the table grows.
@end
