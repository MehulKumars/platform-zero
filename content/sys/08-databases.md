---
title: Choosing a store, and indexes
goal: Pick a database for the way you read and write it, and index it for that.
min: 20
v: 2
needs: sql/indexes
---
A shop keeps 20 million orders, about 200 bytes each. That's 4 GB. A customer opens "My orders", and the database has to find their 30 rows among the 20 million.

@pic Thirty rows, somewhere in 4 GB
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="40" width="120" height="70" rx="10"/>
  <text x="70" y="80">app server</text>
  <path d="M130 75h36"/>
  <path class="solid" d="M166 67l12 8-12 8z"/>
  <rect class="dash" x="190" y="10" width="260" height="190" rx="12"/>
  <text class="soft" x="320" y="34">database machine</text>
  <rect class="box" x="210" y="46" width="220" height="30" rx="4"/>
  <rect class="box" x="210" y="80" width="220" height="30" rx="4"/>
  <rect class="mark" x="210" y="114" width="220" height="30" rx="4"/>
  <text x="320" y="135">one of the 30 rows</text>
  <rect class="box" x="210" y="148" width="220" height="30" rx="4"/>
  <text class="soft" x="70" y="150">"my orders"</text>
</svg>
== alt
An app server asks a database machine for one customer's orders. Among the many stripes of the orders table, a wanted row sits somewhere in the middle.
@end

@quiz The table has no index and comes off the disk at about 1 GB a second. Roughly how long does this one page view take?
- About 4 milliseconds | That would mean reading 4 MB. With nothing to tell it where the rows are, the database has to look at all 4,000 MB.
+ About 4 seconds | 4 GB at 1 GB a second. With the table already in memory it would be several times faster, and still far too slow for a page many people open.
- About the time of reading 30 rows | The database can only go straight to the 30 rows if something tells it where they are. Here nothing does.
== why
Reading every row to find a few is a **full scan**. Its cost grows with the size of the table, not with the size of the answer.
@end

## Four reads instead of a scan

You know an index as a sorted copy of some columns. Here's why it stays fast when the table grows.

It's usually a **B-tree**. The sorted values are cut into fixed-size blocks called **pages**, and pages of signposts sit on top. Each signpost page points to a few hundred pages below it.

@word B-tree, B-trees :: The usual shape of a database index: sorted values in fixed-size pages, with pages of signposts on top that lead to the right one.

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

### Why growth barely shows

Each level multiplies what the level above can cover. With 200 entries to a page, three levels cover 8 million rows and four cover 1.6 billion. A table that grows a hundred times costs a lookup about one more page.

Searching a sorted list in memory does the same thing on a small scale. Each look throws away part of what's left.

@predict js How many looks?
const xs = Array.from({ length: 1000 }, (_, i) => i * 2);

let low = 0, high = xs.length - 1, looks = 0;
while (low <= high) {
  const mid = Math.floor((low + high) / 2);
  looks += 1;
  if (xs[mid] === 1998) break;
  if (xs[mid] < 1998) low = mid + 1;
  else high = mid - 1;
}

console.log(looks, Math.ceil(Math.log(1e9) / Math.log(200)));
== options
10 4
500 4
1000 9
== output
10 4
== why
Looking for the last of 1,000 values halves what's left each time: 500, 250, 125 and so on, 10 looks in all. A B-tree page splits into 200 instead of 2, so a billion rows need only 4 levels of index.
@end

## Index the query you run

### Two columns have one order

An index on two or more columns is a **composite index**. It's sorted by the first column, and rows that tie there are sorted by the next.

@pic An index on (customer, placed_on)
<svg viewBox="0 0 460 214">
  <text class="soft" x="90" y="24">customer</text>
  <text class="soft" x="230" y="24">placed_on</text>
  <rect class="box" x="20" y="36" width="280" height="30" rx="4"/>
  <text x="90" y="57">6</text>
  <text class="code" x="230" y="57">2026-12-30</text>
  <rect class="main" x="20" y="70" width="280" height="30" rx="4"/>
  <text x="90" y="91">7</text>
  <text class="code" x="230" y="91">2026-03-02</text>
  <rect class="main" x="20" y="104" width="280" height="30" rx="4"/>
  <text x="90" y="125">7</text>
  <text class="code" x="230" y="125">2026-12-11</text>
  <rect class="box" x="20" y="138" width="280" height="30" rx="4"/>
  <text x="90" y="159">8</text>
  <text class="code" x="230" y="159">2026-01-15</text>
  <path d="M312 72h12v60h-12"/>
  <text x="392" y="98">one stretch</text>
  <text x="392" y="120">for 7</text>
  <text class="soft" x="230" y="200">December dates are not in one place</text>
</svg>
== alt
Index entries sorted by customer and then by date. Both entries for customer 7 sit together. The December dates are spread out, under different customers.
@end

So `customer = 7` jumps to one stretch, and a date range narrows it further. A date alone can't jump anywhere. Put the columns you compare with `=` first, then the one you sort or range on.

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

### What it costs

Every `insert` changes the table and each of its indexes. With five indexes, one new order means six structures to update. Each also takes disk and memory.

So don't index every column. One with two or three values barely helps reads: half the table matches, and fetching half a table row by row is slower than scanning it. You still pay for it on every write.

@why Why reads and writes pull against each other
A structure can only speed up a read by holding the data arranged for that read: sorted, grouped or added up in advance. Every arrangement has to change when the data changes. So each index trades some write speed and space for one family of queries, and you choose which queries deserve it.
@end

## When writes are the problem

A B-tree changes pages in place. A new row lands on whichever page its value belongs to, so thousands of random inserts rewrite pages all over the disk.

An **LSM tree** (log-structured merge tree) makes the other trade. Stores built for heavy writing, such as Cassandra and RocksDB, use it.

@pic Where a write goes in an LSM tree
<svg viewBox="0 0 460 210">
  <text class="soft" x="115" y="24">memory</text>
  <rect class="main" x="40" y="34" width="150" height="50" rx="8"/>
  <text x="115" y="65">memtable</text>
  <text class="soft" x="345" y="24">disk</text>
  <rect class="box" x="270" y="34" width="150" height="50" rx="8"/>
  <text x="345" y="65">append to a log</text>
  <path d="M190 59h68"/>
  <path class="solid" d="M258 51l12 8-12 8z"/>
  <path d="M115 84v46"/>
  <path class="solid" d="M107 130l8 12 8-12z"/>
  <text class="soft start" x="128" y="118">when full</text>
  <rect class="mark" x="40" y="142" width="120" height="40" rx="8"/>
  <text x="100" y="168">new file</text>
  <rect class="box" x="170" y="142" width="120" height="40" rx="8"/>
  <text x="230" y="168">older file</text>
  <rect class="box" x="300" y="142" width="120" height="40" rx="8"/>
  <text x="360" y="168">oldest file</text>
</svg>
== alt
A write is appended to a log on disk and placed in a table in memory called the memtable. When that is full it becomes a new sorted file on disk, beside older files.
@end

@word LSM tree, LSM trees :: A way of storing data where writes gather in memory and go to disk as sorted files, which are merged later.
@word ~compaction :: Merging several sorted files into one, and dropping values that have been replaced.
@word tombstone, tombstones :: A stored marker that says a key was deleted.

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

Writes become cheap and sequential. Reads pay, because a key may be in any file. So each file keeps a small summary, a Bloom filter, that says "certainly not here" for most keys.

A delete is a write too. It stores a marker called a **tombstone**, so that an older file can't bring the value back.

@code js A tiny LSM store
Finish `flush`, `get` and `compact`. A value of `null` is a tombstone. `runs` is a list of `Map`s, one per file, oldest first.

- `flush` moves the memtable into a new run, sorted by key
- `get` returns the newest value, or `null`
- `compact` merges every run into one and drops tombstones
== starter
class LSM {
  constructor(limit) {
    this.limit = limit;
    this.mem = new Map();
    this.runs = [];
  }

  put(key, value) {
    this.mem.set(key, value);
    if (this.mem.size >= this.limit) this.flush();
  }

  delete(key) {
    this.put(key, null);
  }

  flush() {}

  get(key) {
    return this.mem.get(key) ?? null;
  }

  compact() {}
}
== solution
class LSM {
  constructor(limit) {
    this.limit = limit;
    this.mem = new Map();
    this.runs = [];
  }

  put(key, value) {
    this.mem.set(key, value);
    if (this.mem.size >= this.limit) this.flush();
  }

  delete(key) {
    this.put(key, null);
  }

  flush() {
    if (this.mem.size === 0) return;
    const sorted = [...this.mem].sort(([a], [b]) => a.localeCompare(b));
    this.runs.push(new Map(sorted));
    this.mem = new Map();
  }

  get(key) {
    if (this.mem.has(key)) return this.mem.get(key);
    for (const run of this.runs.toReversed()) {
      if (run.has(key)) return run.get(key);
    }
    return null;
  }

  compact() {
    const merged = new Map(this.runs.flatMap((run) => [...run]));
    const live = [...merged]
      .filter(([, value]) => value !== null)
      .sort(([a], [b]) => a.localeCompare(b));
    this.runs = live.length ? [new Map(live)] : [];
  }
}
== tests
const s = new LSM(2);
s.put("ant", 1); s.put("cat", 2);
check("a full memtable becomes a run", [s.mem.size, s.runs.map((r) => [...r])], [0, [[["ant", 1], ["cat", 2]]]]);
check("reads from a run", s.get("cat"), 2);
s.put("ant", 9); s.put("dog", 4);
check("the newest run wins", s.get("ant"), 9);
s.delete("cat");
check("a delete in memory hides the old value", s.get("cat"), null);
s.put("eel", 5);
check("and still hides it after a flush", s.get("cat"), null);
s.compact();
check("compaction leaves one run", s.runs.length, 1);
check("with only live values, in key order", [...(s.runs[0] ?? [])], [["ant", 9], ["dog", 4], ["eel", 5]]);
== wrong
class LSM {
  constructor(limit) { this.limit = limit; this.mem = new Map(); this.runs = []; }
  put(key, value) { this.mem.set(key, value); if (this.mem.size >= this.limit) this.flush(); }
  delete(key) { this.put(key, null); }
  flush() { if (this.mem.size) { this.runs.push(new Map([...this.mem].sort())); this.mem = new Map(); } }
  get(key) {
    if (this.mem.has(key)) return this.mem.get(key);
    for (const run of this.runs) if (run.has(key)) return run.get(key);
    return null;
  }
  compact() {
    const merged = new Map(this.runs.flatMap((r) => [...r]));
    this.runs = [new Map([...merged].filter(([, v]) => v !== null).sort())];
  }
}
== wrong
class LSM {
  constructor(limit) { this.limit = limit; this.mem = new Map(); this.runs = []; }
  put(key, value) { this.mem.set(key, value); if (this.mem.size >= this.limit) this.flush(); }
  delete(key) { this.mem.delete(key); }
  flush() { if (this.mem.size) { this.runs.push(new Map([...this.mem].sort())); this.mem = new Map(); } }
  get(key) {
    if (this.mem.has(key)) return this.mem.get(key);
    for (const run of this.runs.toReversed()) if (run.has(key)) return run.get(key);
    return null;
  }
  compact() {
    const merged = new Map(this.runs.flatMap((r) => [...r]));
    this.runs = [new Map([...merged].sort())];
  }
}
== hint
`get` looks in the memtable, then in the runs from newest to oldest. Ask with `has`, so a stored `null` counts as found.
== hint
`new Map(pairs)` keeps the last value it sees for a key. Feed it the runs from oldest to newest, then drop the `null`s.
== why
Removing a key from the memtable alone would leave the old value in a file, and the next read would find it. Compaction may drop tombstones here only because it merges **every** run, so nothing older is left for them to hide.
@end

## Stores built for one question

Each kind of database arranges data for its own question. It answers that one fast, and other questions badly or not at all.

@pic The same machine, asked different things
<svg viewBox="0 0 460 244">
  <rect class="main" x="10" y="10" width="215" height="66" rx="10"/>
  <text x="117" y="38">key-value</text>
  <text class="soft" x="117" y="62">one key, one value</text>
  <rect class="main" x="235" y="10" width="215" height="66" rx="10"/>
  <text x="342" y="38">document</text>
  <text class="soft" x="342" y="62">one nested thing</text>
  <rect class="box" x="10" y="90" width="215" height="66" rx="10"/>
  <text x="117" y="118">wide-column</text>
  <text class="soft" x="117" y="142">a key's rows, in order</text>
  <rect class="box" x="235" y="90" width="215" height="66" rx="10"/>
  <text x="342" y="118">columnar</text>
  <text class="soft" x="342" y="142">one column, all rows</text>
  <rect class="box" x="10" y="170" width="215" height="66" rx="10"/>
  <text x="117" y="198">search</text>
  <text class="soft" x="117" y="222">best match for words</text>
  <rect class="box" x="235" y="170" width="215" height="66" rx="10"/>
  <text x="342" y="198">graph</text>
  <text class="soft" x="342" y="222">links of links</text>
</svg>
== alt
Six kinds of store and the question each is built for: key-value, document, wide-column, columnar, search and graph.
@end

@rule Kinds of store
| Kind | Examples |
|---|---|
| relational: any question across related tables, with transactions | PostgreSQL, MySQL |
| key-value | Redis, DynamoDB |
| document | MongoDB |
| wide-column, made for very many writes | Cassandra, Bigtable |
| columnar | ClickHouse, BigQuery |
| search | Elasticsearch |
| graph | Neo4j |
@end

Start with a relational database unless you can name the need it won't meet. "NoSQL" doesn't mean faster.

@sort A shop already has a relational database. Which store is built for each of these extra jobs?
== buckets
Key-value
Wide-column
Columnar
Search
== items
1 Look up a signed-in session by its token, on every request | One key, one value, nothing else asked.
2 Store a reading from 40,000 scanners every second, and read the last hour of one scanner | Very many writes, and each read is one key's rows in time order.
3 Add up revenue by month over 2 billion order lines | It reads two columns of every row, so storing by column skips all the rest.
4 Find "red rain jacket", typos included, best match first | Ranking text is what a search engine is for.
1 Fetch a cached product page by its address | The address is the key, the page is the value.
== why
You'd only add one of these when the relational database can't do that job well enough. Every extra store is another thing to back up, watch and keep in step.
@end

## When the database is slow

Interviewers like this question, and the order of your answer matters more than any product name.

@pic Five moves, cheapest to undo first
<svg viewBox="0 0 460 240">
  <rect class="good" x="10" y="10" width="300" height="36" rx="8"/>
  <text x="160" y="34">1. fix queries, add indexes</text>
  <rect class="good" x="40" y="56" width="300" height="36" rx="8"/>
  <text x="190" y="80">2. cache what's read often</text>
  <rect class="box" x="70" y="102" width="300" height="36" rx="8"/>
  <text x="220" y="126">3. a bigger machine</text>
  <rect class="mark" x="100" y="148" width="300" height="36" rx="8"/>
  <text x="250" y="172">4. replicas: copies for reads</text>
  <rect class="mark" x="130" y="194" width="300" height="36" rx="8"/>
  <text x="280" y="218">5. shards: split the data</text>
</svg>
== alt
Five steps going down: fix queries and indexes, cache, buy a bigger machine, add replicas, split into shards.
@end

Each step is harder to undo than the one before. A **replica** is another machine holding a copy of the database. A **shard** is a machine holding one slice of it. The next two lessons draw both.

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

@deep Does "not b alone" always hold?
Some databases can use an index on `(a, b)` for `b = ?` by jumping from one value of `a` to the next and searching inside each. It's called a **skip scan**. SQLite does it after `analyze` has gathered statistics, and PostgreSQL added it for B-trees in version 18. It pays off only when `a` has few distinct values, so don't design an index around it.
@end

@ask
? Is the primary key already indexed?
Yes. A `primary key` or `unique` constraint comes with an index, because the database needs one to check for duplicates.
? Can one database be two kinds?
Often. PostgreSQL stores JSON documents and does text search. Using what you already run is usually cheaper than adding a second system.
? An interviewer asks "SQL or NoSQL?"
Don't pick a side. Say what is written and read, by which key, how often, and whether changes need transactions. Then name the store that fits, and what you give up.
@end

@card On an index over <code>(a, b)</code>, which columns go first? :: Those compared with <code>=</code>, then the one used for a range or for sorting.
@card What does an LSM tree trade, compared with a B-tree? :: Writes become cheap sequential appends and merges. Reads may have to check several files.
@card Why not index every column? :: Every write must update every index, and each one takes space.
