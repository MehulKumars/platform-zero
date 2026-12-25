---
title: Choosing a store, and indexes
goal: Pick a database for the way you read and write it, and index it for that.
min: 30
needs: sys/estimation, sql/select
---
A shop keeps 20 million orders, about 200 bytes each. That's 4 GB. A customer opens "My orders", and the database has to find their 30 rows among the 20 million.

@quiz The orders table has no index, and it has to come off the disk at about 1 GB a second. Roughly how long does this one page view take?
- About 4 milliseconds | That would mean reading 4 MB. With nothing to tell it where the rows are, the database has to look at all 4,000 MB.
+ About 4 seconds | 4 GB at 1 GB a second. With the table already in memory it would be several times faster, and still far too slow for a page that many people open.
- About the time of reading 30 rows | The database can only go straight to the 30 rows if something tells it where they are. Here nothing does.
== why
Reading every row to find a few is a **full scan**. Its cost grows with the size of the table, not with the size of the answer.
@end

## A sorted structure on the side

An **index** is a second structure that holds one or more columns in sorted order, with a pointer back to each row. It's usually a **B-tree**: the sorted values are cut into fixed-size blocks called **pages**, and pages of signposts sit on top of them. Each signpost page points to a few hundred pages below it.

@viz One row in a million, two ways
The table has 1,000,000 rows, 100 to a page. The index pages here hold 100 entries each.
== draw
rows, per_page, fan, want = 1_000_000, 100, 100, 734_512
pages = rows // per_page
ms_per_random = 0.1
scan_ms = pages * 8_000 / 1_000_000_000 * 1000
read = 0
done = []
for part in range(10):
    lo, hi = part * rows // 10, (part + 1) * rows // 10
    read = hi
    done.append(part)
    if part in (0, 4, 9):
        found = lo <= want < hi
        show(array([f"{i}00k" for i in range(10)], name="the table in ten stretches", ok=list(done), index=False), vars(rows_examined=f"{read:,}", pages_read=f"{read // per_page:,}"),
             note={0: "A full scan. No order to use, so start at the first page and compare every row.", 4: f"Half way. Row {want:,} is still further on.", 9: f"The end. Without a unique rule on the column, the database can't stop at the first match. {pages:,} pages of 8 KB is 80 MB, about {scan_ms:.0f} ms at 1 GB a second."}[part])
names = ["root", "middle", "leaf", "table page"]
at = {n: (0, i) for i, n in enumerate(names)}
edges = list(zip(names, names[1:]))
lo, hi = 0, rows
sub = {}
for i, n in enumerate(names[:3]):
    size = (hi - lo) // fan
    k = (want - lo) // size
    before = hi - lo
    lo, hi = lo + k * size, lo + (k + 1) * size
    sub[n] = f"signpost {k}"
    show(graph(edges, at=at, hi=n, ok=names[:i], sub=dict(sub), directed=True), vars(rows_still_possible=f"{hi - lo:,}", pages_read=i + 1),
         note=(f"The B-tree. Read one page. Its {fan} signposts split {before:,} rows into stretches of {size:,}, and only one stretch can hold {want:,}." if i == 0 else f"One more page, and {before:,} possibilities become {size:,}." if i == 1 else "The leaf page holds the value itself and where its row is."),
         **({"ask": ("The root left 10,000 rows. How many are left after one more page?", ["100", "5,000", "9,900"])} if i == 1 else {}))
show(graph(edges, at=at, ok=names, sub=dict(sub), directed=True), vars(pages_read=4), note=f"One last read fetches the row from the table. Four pages at about {ms_per_random} ms each is {4 * ms_per_random:.1f} ms, against {scan_ms:.0f} ms for the scan.")
@end

Each level multiplies what the one above can cover by a few hundred. With 200 entries to a page, three levels cover 8 million rows and four levels cover 1.6 billion. So a table that grows a hundred times costs a lookup about one more page.

Looking in a sorted list works the same way on a small scale: each look throws part of the list away.

@predict py How many looks?
import math

xs = list(range(0, 2000, 2))

lo, hi, looks = 0, len(xs) - 1, 0
while lo <= hi:
    mid = (lo + hi) // 2
    looks += 1
    if xs[mid] == 1998:
        break
    if xs[mid] < 1998:
        lo = mid + 1
    else:
        hi = mid - 1

print(len(xs), looks, math.ceil(math.log(1_000_000_000, 200)))
== options
1000 10 4
1000 500 4
1000 1000 9
== output
1000 10 4
== why
The list has 1,000 values, and looking for the last one halves what's left each time: 500, 250, 125 and so on, 10 looks in all. A B-tree page splits into 200 instead of 2, so a billion rows need only 4 pages.
@end

## What order the columns are in

An index on one column helps `=`, ranges such as `>=`, and `order by` on that column, because all three are about sorted order. An index on two or more columns is a **composite index**, and there the order you list them in decides what it can do.

@rule What an index on (a, b) can do
The entries are sorted by `a`. Rows with the same `a` are sorted by `b`.

1. `a = ?` narrows the search.
2. `a = ? and b = ?` narrows it twice. So does `a = ? and b >= ?`.
3. `b = ?` alone can't jump to one place, because each value of `a` has its own run of `b`.
4. Put columns compared with `=` first, then the one used for a range or for sorting. After a range column, later columns no longer narrow the stretch being read.
5. The index is sorted by the **stored** value. `lower(a)`, `substr(a, 1, 4)` or `like '%x'` need some other order, so they can't use it.
@end

An index that holds every column a query asks for is a **covering index**: the database answers from the index and never visits the table.

@code sql Index the busiest query
The "My orders" page runs `select * from orders where customer = 7 and status = 'paid' order by placed_on desc`. Replace the index `idx` with one that finds those rows and already has them in date order. Keep the name `idx`.
== seed
create table orders(id integer primary key, customer integer, status text, placed_on text, total integer);
== starter
create index idx on orders(placed_on);
== solution
create index idx on orders(customer, status, placed_on);
== tests
select case
  when cols like 'customer,status,placed_on%' or cols like 'status,customer,placed_on%' then 'searches by both, already in date order'
  else 'still has to read or sort more than it needs'
end as result
from (select group_concat(name) as cols from pragma_index_info('idx'));
== wrong
create index idx on orders(placed_on, customer, status);
== wrong
create index idx on orders(customer, placed_on);
== wrong
create index idx on orders(customer, status);
== hint
Two columns are compared with `=`, and one is used for the order. Which kind goes first?
== hint
`create index idx on orders(..., ..., ...);` with the date last.
== why
Inside customer 7 and status `paid`, the entries are already in date order, so the database reads them backwards and stops. `(customer, placed_on)` finds customer 7 but has to visit rows of every status. `(customer, status)` finds the right rows and then sorts them.
@end

@spot sql There's an index on `orders(customer, placed_on)`. Which line stops it from narrowing the search to December?
== code
select id, total
from orders
where customer = 7  ~~ an equality on the first column of the index, exactly what it is sorted by
  and substr(placed_on, 1, 7) = '2026-12'  --!!
order by placed_on;  ~~ the index is already sorted by date inside one customer, so this costs nothing extra
== why
The index stores `placed_on`, not the first seven letters of it. The database can still jump to customer 7, then has to work out `substr` on every one of their orders. Write a range on the stored value instead: `placed_on >= '2026-12-01' and placed_on < '2027-01-01'`.
@end

## Indexes aren't free

Every `insert` changes the table and each of its indexes. With five indexes, one new order means six structures to update. An index also takes disk and memory.

So don't index every column. An index on a column with two or three values does little for reads, because half the table matches and fetching half a table one row at a time is slower than scanning it. It still costs you on every write.

@why Why reads and writes pull against each other
A structure can only speed up a read by holding the data arranged for that read: sorted, grouped or added up in advance. Every arrangement has to be changed when the data changes. So each index trades some write speed and space for one family of queries, and you choose which queries deserve it.
@end

## When writes are the problem

A B-tree changes pages in place. A new row lands on whichever page its value belongs to, so thousands of random inserts mean thousands of pages rewritten all over the disk.

An **LSM tree** (log-structured merge tree) takes the other side of the trade. Stores built for heavy writing, such as Cassandra and RocksDB, use it.

@walk text Five writes into an LSM tree
The sorted table in memory is called the **memtable**. This one is full at two keys.
== step
| row Memtable:
| row Files on disk:
A write is appended to a log on disk, so a crash can't lose it, and put in the memtable. Nothing else is touched.
== step
| row Memtable: ant=1 | cat=2
`put ant 1`, `put cat 2`. The memtable is now full.
== step
| row Memtable:
| row Files on disk: ant=1 cat=2
The whole memtable is written out as one sorted file, front to back. A file is never changed after that.
== step
| row Memtable: ant=9
`put ant 9`. The old value stays in the old file. The newer entry wins because readers look in newer places first.
== step
| row Memtable:
| row Files on disk: ant=9 dog=4 | ant=1 cat=2
| ask: Which places might a read of cat have to check now? :: the memtable, then the newer file, then the older one | only the older file, because it knows where cat is | only the newest file
`put dog 4` fills the memtable again, and a second file is written. Newest is on the left.
== step
| row Files on disk: ant=9 cat=2 dog=4
In the background, **compaction** merges sorted files into one and drops values that have been replaced. It reads and writes sequentially, which disks do fast.
@end

Writes become cheap and sequential. Reads pay: a key may be in any file, so each file keeps a small summary (a Bloom filter, from the lesson on cache failures) that says "certainly not here" for most keys. A delete is also a write. It stores a marker called a **tombstone**, so that an older file can't bring the value back.

@code py A tiny LSM store
Finish `flush`, `get` and `compact`. `None` as a value is a tombstone. `runs` is a list of dictionaries, one per file, oldest first.
== starter
class LSM:
    def __init__(self, limit):
        self.limit = limit
        self.mem = {}
        self.runs = []

    def put(self, key, value):
        self.mem[key] = value
        if len(self.mem) >= self.limit:
            self.flush()

    def delete(self, key):
        self.put(key, None)

    def flush(self):
        pass  # move the memtable into a new sorted run

    def get(self, key):
        return self.mem.get(key)

    def compact(self):
        pass  # merge every run into one
== solution
class LSM:
    def __init__(self, limit):
        self.limit = limit
        self.mem = {}
        self.runs = []

    def put(self, key, value):
        self.mem[key] = value
        if len(self.mem) >= self.limit:
            self.flush()

    def delete(self, key):
        self.put(key, None)

    def flush(self):
        if self.mem:
            self.runs.append(dict(sorted(self.mem.items())))
            self.mem = {}

    def get(self, key):
        if key in self.mem:
            return self.mem[key]
        for run in reversed(self.runs):
            if key in run:
                return run[key]
        return None

    def compact(self):
        merged = {}
        for run in self.runs:
            merged.update(run)
        live = {k: v for k, v in sorted(merged.items()) if v is not None}
        self.runs = [live] if live else []
== tests
s = LSM(2)
s.put("ant", 1); s.put("cat", 2)
check("a full memtable becomes a run", (s.mem, s.runs), ({}, [{"ant": 1, "cat": 2}]))
check("reads from a run", s.get("cat"), 2)
s.put("ant", 9); s.put("dog", 4)
check("the newest run wins", s.get("ant"), 9)
s.delete("cat")
check("a delete in memory hides the old value", s.get("cat"), None)
s.put("eel", 5)
check("and still hides it after a flush", s.get("cat"), None)
s.compact()
check("compaction leaves one run", len(s.runs), 1)
check("with only live values", s.runs[0], {"ant": 9, "dog": 4, "eel": 5})
check("keys in order", list(s.runs[0]), ["ant", "dog", "eel"])
== wrong
class LSM:
    def __init__(self, limit):
        self.limit, self.mem, self.runs = limit, {}, []
    def put(self, key, value):
        self.mem[key] = value
        if len(self.mem) >= self.limit: self.flush()
    def delete(self, key):
        self.put(key, None)
    def flush(self):
        if self.mem: self.runs.append(dict(sorted(self.mem.items()))); self.mem = {}
    def get(self, key):
        if key in self.mem: return self.mem[key]
        for run in self.runs:
            if key in run: return run[key]
        return None
    def compact(self):
        merged = {}
        for run in self.runs: merged.update(run)
        self.runs = [{k: v for k, v in sorted(merged.items()) if v is not None}]
== wrong
class LSM:
    def __init__(self, limit):
        self.limit, self.mem, self.runs = limit, {}, []
    def put(self, key, value):
        self.mem[key] = value
        if len(self.mem) >= self.limit: self.flush()
    def delete(self, key):
        self.mem.pop(key, None)
    def flush(self):
        if self.mem: self.runs.append(dict(sorted(self.mem.items()))); self.mem = {}
    def get(self, key):
        if key in self.mem: return self.mem[key]
        for run in reversed(self.runs):
            if key in run: return run[key]
        return None
    def compact(self):
        merged = {}
        for run in self.runs: merged.update(run)
        self.runs = [dict(sorted(merged.items()))]
== hint
`get` looks in the memtable, then in the runs from newest to oldest. Test with `key in run`, so a stored `None` counts as found.
== hint
To compact, update one dictionary with each run from oldest to newest, then drop the `None` values.
== why
Removing a key from the memtable alone would leave the old value in a file, and the next read would find it. Compaction may drop tombstones here only because it merges **every** run, so nothing older is left for them to hide.
@end

## Which kind of store

| Kind | Built for this question | Examples |
|---|---|---|
| Relational | any question across related tables, with transactions | PostgreSQL, MySQL |
| Key-value | "give me the value for this key" | Redis, DynamoDB |
| Document | "give me this whole thing", nested, in one read | MongoDB |
| Wide-column | "rows for this key, in this order", with very many writes | Cassandra, Bigtable |
| Graph | "who is connected to whom, several steps out" | Neo4j |
| Columnar | "add up one column over billions of rows" | ClickHouse, BigQuery |
| Search | "which documents match these words, best first" | Elasticsearch |

Start with a relational database unless you can name the need it won't meet. Each store below the first row is fast because it arranges data for its own question, and it answers other questions badly or not at all. "NoSQL" doesn't mean faster.

@quiz A factory records a reading from each of 40,000 machines every second. The only query is "the last hour for machine X". Which kind fits best?
- A graph database | Machines here have no connections to follow.
+ A wide-column store | 40,000 writes a second, and every read is one key's rows in time order. Both halves match what it's built for.
- A search engine | There are no words to match, only a machine id and a time.
- A document database, one growing document per machine | A document that grows forever gets slower to rewrite and hits size limits.
@end

@open A shop needs a product catalogue with free-text search, orders and payments, login sessions, and a monthly sales report. Which stores would you use? Defend each one, and say what you'd start with on day one.
== model
Day one: PostgreSQL alone. Products, orders and payments are related and need transactions. PostgreSQL has text search good enough for a few thousand products, sessions fit in a table, and the report is a nightly query.

Add later, each for a named reason: a key-value store for sessions and cached product pages when those reads load the database; a search engine when ranking and typo handling matter to sales, fed from the database, which stays the source of truth; a columnar store when report queries slow down the shop's own queries.

Each extra store is another thing to back up, monitor and keep in step.
== rubric
- Orders and payments are in a relational database, for transactions
- Each extra store is tied to a query it serves better
- Says which store holds the truth when data is copied
- Counts the cost of running more than one store
@end

@rule When the database is slow, try these in order
1. Fix the slow queries and add the indexes they need.
2. Cache what's read often.
3. Get a bigger machine.
4. Add replicas, which are copies that serve reads.
5. Shard: split the data across machines.

Each step is harder to undo than the one before. The last two are the next lessons.
@end

@deep Does "not b alone" always hold?
Some databases can use an index on `(a, b)` for `b = ?` by jumping from one value of `a` to the next and searching inside each. It's called a **skip scan**. SQLite does it after `analyze` has gathered statistics, and PostgreSQL added it for B-trees in version 18. It pays off only when `a` has few distinct values, so don't design an index around it.
@end

@ask
? Is the primary key already indexed?
Yes. A `primary key` or `unique` constraint comes with an index, because the database needs one to check for duplicates.
? How do I know a query uses my index?
Ask the database. `explain query plan` in SQLite and `explain` in PostgreSQL show what it intends to do. `SCAN` or `Seq Scan` means it reads the whole thing.
? Can one database be two kinds?
Often. PostgreSQL stores JSON documents and does text search. Using what you already run is usually cheaper than adding a second system.
@end

@card On an index over <code>(a, b)</code>, which columns go first? :: Those compared with <code>=</code>, then the one used for a range or for sorting.
@card What does an LSM tree trade, compared with a B-tree? :: Writes become cheap sequential appends and merges. Reads may have to check several files.
@card Why not index every column? :: Every write must update every index, and each one takes space.
