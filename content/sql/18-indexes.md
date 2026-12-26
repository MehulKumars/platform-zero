---
title: How an index finds a row
goal: Design the index a query needs, and say why others wouldn't help.
min: 20
v: 2
---
A shop has ten million customers. You ask for the one with a certain email address. With nothing to go on, the database reads every row and compares.

@pic Read everything, or jump
<svg viewBox="0 0 460 130">
  <text class="soft" x="60" y="30">scan</text>
  <rect class="bad" x="110" y="12" width="52" height="28" rx="5"/><rect class="bad" x="168" y="12" width="52" height="28" rx="5"/><rect class="bad" x="226" y="12" width="52" height="28" rx="5"/><rect class="bad" x="284" y="12" width="52" height="28" rx="5"/><rect class="bad" x="342" y="12" width="52" height="28" rx="5"/><rect class="bad" x="400" y="12" width="52" height="28" rx="5"/>
  <text class="soft" x="60" y="94">search</text>
  <rect class="box" x="110" y="76" width="52" height="28" rx="5"/><rect class="box" x="168" y="76" width="52" height="28" rx="5"/><rect class="box" x="226" y="76" width="52" height="28" rx="5"/><rect class="good" x="284" y="76" width="52" height="28" rx="5"/><rect class="box" x="342" y="76" width="52" height="28" rx="5"/><rect class="box" x="400" y="76" width="52" height="28" rx="5"/>
  <path d="M310 58v8"/><path class="solid" d="M310 74l-6-9h12z"/>
</svg>
== alt
A scan visits every row. A search goes straight to the one that matches.
@end

That first way is a **full scan**: ten times the rows means ten times the work. `explain query plan` in front of a query asks SQLite how it would run it, without running it.

@predict sql What does the plan say?
create table users(id integer primary key, email text, city text);
create index by_email on users(email);
explain query plan select id from users where city = 'Pune';
== options
SCAN users
SEARCH users USING INDEX by_email (email=?)
== output
SCAN users
== why
`SCAN` means reading every row. There is an index, but it's sorted by email, and the question is about city. `SEARCH` is the word for jumping straight to the matching part.
@end

## A sorted copy with pointers

An **index** is a second structure holding some columns of the table, kept sorted, with a way back to each full row. Queries don't mention it.

@word ~index, indexes :: A sorted copy of some columns, kept by the database so it can find rows without reading them all.

@anatomy sql Making one
create index by_email on users(email);
== part by_email :: Name | Shows up in plans.
== part users(email) :: What | Which table, sorted by which column.
@end

The database decides when to use it, and updates it on every write.

### A tree of pages

A sorted list in one block would be slow to insert into. So the data is cut into **pages**, fixed-size blocks read one at a time (4,096 bytes by default in SQLite). They form a **B-tree**.

There's one page at the top, the **root**. The bottom pages, the **leaves**, are all the same number of steps from it.

@viz Which pages does a lookup touch?
An index on `name`, and the table it points into. Real pages hold hundreds of entries. These hold three so you can see them.
== draw
root, a, b = "Gus", "Dev", "Jon"
leaves = [["Abe", "Bea", "Cal"], ["Dev", "Eve", "Fay"], ["Gus", "Hal", "Ira"], ["Jon", "Kit", "Lou"]]
label = [" ".join(x) for x in leaves]
rowid = {"Abe": 9, "Bea": 4, "Cal": 11, "Dev": 2, "Eve": 7, "Fay": 12, "Gus": 5, "Hal": 1, "Ira": 10, "Jon": 3, "Kit": 8, "Lou": 6}
at = {root: (2.1, 0), a: (.65, 1), b: (3.55, 1)}
for i, l in enumerate(label): at[l] = (i * 1.4, 2)
edges = [(root, a), (root, b), (a, label[0]), (a, label[1]), (b, label[2]), (b, label[3])]
tp = ["1 2 3 4", "5 6 7 8", "9 10 11 12"]
tat = {"5 and 9": (2.1, 0), tp[0]: (.65, 1), tp[1]: (2.1, 1), tp[2]: (3.55, 1)}
tedges = [("5 and 9", x) for x in tp]
def table_page(r): return tp[(r - 1) // 4]
def index(hi=None, ok=None, path=None): return graph(edges, at=at, hi=hi, ok=ok, path=path, name="index on name")
def rows(hi=None, ok=None, path=None): return graph(tedges, at=tat, hi=hi, ok=ok, path=path, name="the table, sorted by rowid")
def find(k, sep): return "right" if k >= sep else "left"

show(index(), rows(), note="Two trees. The index is sorted by name. The table is itself a tree, sorted by rowid, and its leaf pages hold the whole rows. We want `where name = 'Hal'`.")
assert find("Hal", root) == "right" and find("Hal", b) == "left"
show(index(hi=root), rows(), vars(index_pages_read=1), note="Read the root. It holds `Gus`: smaller names are to the left, `Gus` and later to the right. `Hal` comes after `Gus`, so go right.", ask=("Where does the lookup go from the root?", ["to the page holding Jon", "to the page holding Dev", "it reads both"]))
show(index(hi=b, path=[(root, b)]), rows(), vars(index_pages_read=2), note="This page holds `Jon`. `Hal` comes before it, so go left.")
show(index(ok=label[2], path=[(root, b), (b, label[2])]), rows(), vars(index_pages_read=3), note=f"The leaf. `Hal` is here, with rowid {rowid['Hal']}. Three pages read, and the other names were never looked at. The index doesn't hold the rest of the row.")
show(index(ok=label[2], path=[(root, b), (b, label[2])]), rows(ok=table_page(rowid["Hal"]), path=[("5 and 9", table_page(rowid["Hal"]))]), vars(index_pages_read=3, table_pages_read=2), note="So there's a second search, down the table's tree, for rowid 1. Its root and one leaf. Five pages in total.")

show(index(), rows(), note="Now a range: `where name >= 'Eve' and name <= 'Hal'`. The first half of the work is the same as before: find where `Eve` would be.")
show(index(hi=a, path=[(root, a)]), rows(), vars(index_pages_read=2), note="Root, then left, because `Eve` comes before `Gus`.")
touched = []
names = [n for l in leaves for n in l if "Eve" <= n <= "Hal"]
show(index(ok=label[1], path=[(root, a), (a, label[1])]), rows(), table(dict((n, f"rowid {rowid[n]}") for n in names[:2]), name="found so far"), note="In this leaf, `Eve` and `Fay` are in the range, and they're next to each other because the index is sorted.")
show(index(ok=[label[1], label[2]]), rows(), table(dict((n, f"rowid {rowid[n]}") for n in names), name="found so far"), note="Keep reading into the next leaf until a name is past `Hal`. `Ira` is, so stop. Many databases link each leaf to the next. SQLite steps back up to the parent to find it. Either way, a range is one search and then a walk.")
order = [table_page(rowid[n]) for n in names]
show(index(ok=[label[1], label[2]]), rows(ok=sorted(set(order))), table(dict((n, f"rowid {rowid[n]}, page {tp.index(table_page(rowid[n])) + 1}") for n in names), name="rows to fetch"), note="Now fetch the four rows. Neighbours in the index are scattered in the table: this goes to page 2, page 3, page 2 and page 1. Four rows cost a visit to **every** page of the table.")
@end

In the textbook B-tree, pages above the leaves hold only signposts. SQLite's index trees also keep some entries up there, and a lookup works the same way. With about 200 entries a page, three levels cover 8 million rows.

@order sql `select name, city from people where name = 'Kit'` with an index on `name` only. Put the database's steps in order.
== lines
select 'read the root page of the index';
select 'follow signposts down to the leaf that would hold Kit';
select 'find Kit in the leaf and note the rowid';
select 'search the table tree for that rowid';
select 'take city from the row';
== extra
select 'read every leaf of the index';
== output
read the root page of the index
follow signposts down to the leaf that would hold Kit
find Kit in the leaf and note the rowid
search the table tree for that rowid
take city from the row
== why
Two searches, one in each tree. If the query asked only for `name`, the last two steps would disappear.
@end

## When the order can't help

An index on a column can find one value, several (`in`), or a range (`<`, `>`, `between`). It can also hand rows over already sorted.

It does all this by the **stored value**. A condition that needs some other value can't use the order.

@pic Sorted by the stored text
<svg viewBox="0 0 460 120">
  <rect class="box" x="10" y="20" width="106" height="34" rx="6"/><text class="code" x="63" y="42">Asha@x</text>
  <rect class="box" x="124" y="20" width="106" height="34" rx="6"/><text class="code" x="177" y="42">Zoe@x</text>
  <rect class="box" x="238" y="20" width="106" height="34" rx="6"/><text class="code" x="291" y="42">asha@x</text>
  <rect class="box" x="352" y="20" width="98" height="34" rx="6"/><text class="code" x="401" y="42">ben@x</text>
  <path d="M63 56v14M291 56v14"/><path d="M63 70H291"/>
  <text class="soft" x="230" y="100">lower(email) = 'asha@x' matches two places far apart</text>
</svg>
== alt
Capitals sort before small letters, so two spellings of one address sit far apart in the index.
@end

@quiz The column `created_at` holds text such as `'2026-01-01 09:30:00'` and is indexed. Which filter can use the index to search?
- `where date(created_at) = '2026-01-01'` | The index is sorted by the stored text, and the database doesn't reason about what `date` does to that order.
+ `where created_at >= '2026-01-01' and created_at < '2026-01-02'` | One continuous slice of the sorted values.
- `where created_at like '%09:30%'` | A pattern that starts with `%` could match anywhere in the order.

@end

A pattern with a fixed start, such as `like 'ab%'`, has a catch. `like` ignores case in SQLite and an ordinary index doesn't, so it still scans. An index made with `collate nocase`, which ignores case, fixes it.

### Index the computed value

When you must search by a computed value, index the computation. That's an **expression index**, and the query must write the same expression.

@code sql Find the address whatever its capitals
People sign in with `select * from users where lower(email) = ?`. Add one index named `by_lower` that turns this scan into a search.
== seed
create table users(id integer primary key, email text not null, name text);
== starter
create index by_lower on users(email);
== solution
create index by_lower on users(lower(email));
== tests
explain query plan select * from users where lower(email) = 'asha@example.com';
== wrong
create index by_lower on users(email collate nocase);
== hint
Index the expression the query compares, not the column.
== why
`lower(email)` is now worked out when a row is written and stored in order. With `create unique index` it also stops `Asha@x.com` and `asha@x.com` from being two accounts.
@end

## Two columns, one order

`create index i on orders(customer, day)` sorts by customer, and by day among rows of the same customer. It's a **composite index**.

@pic Entries of an index on (customer, day)
<svg viewBox="0 0 460 140">
  <rect class="box" x="10" y="20" width="82" height="50" rx="6"/><text x="51" y="42">3</text><text class="soft" x="51" y="62">9 Jan</text>
  <rect class="mark" x="100" y="20" width="82" height="50" rx="6"/><text x="141" y="42">7</text><text class="soft" x="141" y="62">2 Jan</text>
  <rect class="mark" x="190" y="20" width="82" height="50" rx="6"/><text x="231" y="42">7</text><text class="soft" x="231" y="62">5 Feb</text>
  <rect class="mark" x="280" y="20" width="82" height="50" rx="6"/><text x="321" y="42">7</text><text class="soft" x="321" y="62">8 Mar</text>
  <rect class="box" x="370" y="20" width="82" height="50" rx="6"/><text x="411" y="42">9</text><text class="soft" x="411" y="62">1 Jan</text>
  <text class="soft" x="231" y="100">customer 7 is one block, already in day order</text>
  <text class="soft" x="231" y="124">January dates are spread across the customers</text>
</svg>
== alt
Sorted by customer first, then by day. One customer's entries are neighbours, and a day on its own is not.
@end

The conditions must start at the left: that's the **leftmost prefix**. Put `=` columns first. After the first range, later columns can't narrow the search. After the `=` columns, `order by` the next one needs no sort.

With `day` alone, expect a scan. SQLite can sometimes hop over `customer` after `analyze` has gathered statistics, so don't design around it.

### Covering

If the index holds **every** column a query uses, the table is never visited. That's a **covering index**. In SQLite every index carries the rowid, so an `integer primary key` comes free.

@predict sql Only one column differs. What does the plan say?
create table members(id integer primary key, city text, name text, age integer);
create index by_city on members(city, name);
explain query plan select name, age from members where city = 'Pune';
== options
SEARCH members USING COVERING INDEX by_city (city=?)
SEARCH members USING INDEX by_city (city=?)
SCAN members
== output
SEARCH members USING INDEX by_city (city=?)
== why
The index finds the Pune rows. `name` is in it, `age` isn't, so each match still needs a trip to the table. Take `age` out of the `select` and the word `COVERING` appears.
@end

@code sql Make it a search
The app runs `select * from orders where customer = 7 order by day desc` all day. Change the index so that the database finds that customer's orders already in order, with no separate sort. Keep the name `idx`.
== seed
create table orders(id integer primary key, customer integer, day text, amount integer, note text);
== starter
create index idx on orders(day);
== solution
create index idx on orders(customer, day);
== tests
explain query plan select * from orders where customer = 7 order by day desc;
== wrong
create index idx on orders(day, customer);
== wrong
create index idx on orders(customer);
== hint
Which column narrows the search with `=`?
== hint
Customer first, then the column you sort by.
== why
Inside customer 7 the entries are in day order, so the database reads them from the end. With `(customer)` alone the plan adds `USE TEMP B-TREE FOR ORDER BY`: it has to sort what it found.
@end

## What an index costs

Every `insert` and `delete` changes each index on the table, and an `update` changes the ones holding that column. Indexes also take disk space.

@pic One insert, several writes
<svg viewBox="0 0 460 170">
  <rect class="mark" x="10" y="62" width="120" height="44" rx="8"/><text x="70" y="89">insert</text>
  <path d="M132 84L268 34M132 84H268M132 84L268 134"/>
  <rect class="main" x="270" y="14" width="180" height="40" rx="7"/><text x="360" y="39">the table</text>
  <rect class="box" x="270" y="64" width="180" height="40" rx="7"/><text x="360" y="89">index on email</text>
  <rect class="box" x="270" y="114" width="180" height="40" rx="7"/><text x="360" y="139">index on city</text>
</svg>
== alt
One new row is written into the table and into both indexes.
@end

A `primary key` or `unique` constraint already creates an index (except `integer primary key`, which is the table's own order), so don't add another.

A condition that keeps few rows is **selective**, and that's where indexes pay.

@code sql Four queries, two indexes
`members(id, city, email, joined_on, name, note)` is queried in four ways. Create as few indexes, with as few columns, as will let every one search, with no sorting step.

1. `where email = ?`
2. `where city = ?`
3. `where city = ? and joined_on >= ?`
4. `where city = ? order by joined_on desc`

All of them `select *`.
== seed
create table members(id integer primary key, city text, email text, joined_on text, name text, note text);
== starter
create index a on members(email);
create index b on members(city);
create index c on members(joined_on);
== solution
create index a on members(email);
create index b on members(city, joined_on);
== tests
select (select group_concat(c.name) from pragma_index_info(i.name) c) as cols
from pragma_index_list('members') i;
== wrong
create index a on members(email); create index b on members(city); create index c on members(city, joined_on);
== wrong
create index a on members(email); create index b on members(joined_on, city);
== hint
Three of the queries start with the same column.
== hint
One index serves 2, 3 and 4 if its first column is `city`. What should the second be?
== why
`(city, joined_on)` covers `city` alone by the leftmost prefix, then the range in 3, then the order in 4. An index on `city` beside it would cost writes and give nothing.
@end

@ask
? There's an index, and the database ignores it. Why?
Check that the query compares the stored value and starts at the index's left column. Also, if most rows match, one table scan is cheaper than fetching them one by one through the index.
? Is a foreign key column indexed automatically?
No, not in SQLite or PostgreSQL. It's usually worth adding, because joins and parent deletes search by it.
? Are there indexes that aren't B-trees?
Yes. PostgreSQL has several, for text search and geometry among other things. The B-tree is the default because it does equality, ranges and order.
@end

@card Why can a B-tree find one row among millions in a few page reads? :: Each page points to hundreds of pages below, so each level multiplies the rows covered by hundreds.
@card An index on <code>(a, b)</code> helps which filters? :: <code>a</code> alone, or <code>a</code> and <code>b</code>. Expect no help for <code>b</code> alone.
@card Which columns go first in a composite index? :: Those compared with <code>=</code>, then the one used for a range or for sorting.
@card What is a covering index? :: One that holds every column the query needs, so the table is never read.
