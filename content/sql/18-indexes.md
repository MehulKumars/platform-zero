---
title: How an index finds a row
goal: Design the index a query needs, and say why others wouldn't help.
min: 34
---
A table has ten million customers. You ask for the one with a certain email address. With nothing to go on, the database reads every row and compares, which is called a **full scan**. Ten times the rows means ten times the work.

`explain query plan` in front of a query asks SQLite how it intends to run it, without running it.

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

An **index** is a second structure holding some columns of the table, kept sorted, with a way back to each full row. You make one with `create index by_email on users(email);`. Queries don't mention it. The database decides when to use it, and keeps it up to date on every write.

## The shape of the sorted copy

A sorted list in one long block would be slow to insert into. So the database cuts the data into **pages**, fixed-size blocks that it reads from disk one at a time (4,096 bytes by default in SQLite). The pages form a tree called a **B-tree**.

- The bottom pages, the **leaves**, hold the sorted entries. Each entry is the indexed value and the row's id.
- The pages above hold only signposts: values that say which page below to go to.
- There's one page at the top, the **root**, and every leaf is the same number of steps from it.

That's the usual textbook shape. SQLite's index trees also keep some entries in the upper pages, and a lookup works the same way.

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

Count what happened. One name cost three index pages and two table pages. With real pages holding about 200 entries, three levels already cover 200 × 200 × 200, which is 8 million rows. A tree over a billion rows is only a level or two taller.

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

@rule What an index on column x can do
1. Find rows with `x = value` or `x in (...)`.
2. Find rows in a range: `<`, `>`, `between`.
3. Hand rows over already sorted by `x`, forwards or backwards.
4. It does this by the **stored value of x**. A condition that needs some other value, such as `lower(x)`, can't use the order.
@end

@quiz A phone book is sorted by surname, then by first name. Which search means reading the whole book?
- Everyone called Rao | Jump to Rao and read along.
- Meera Rao | Jump to Rao, then to Meera inside it.
+ Everyone whose first name is Meera | The Meeras are scattered through every surname. The order by first name only exists inside one surname.
== why
An index on `(surname, first_name)` is that phone book.
@end

## Two or more columns

`create index i on orders(customer, day)` sorts by customer, and by day among rows of the same customer. It's a **composite index**.

@rule Which conditions a composite index on (a, b, c) helps
1. The conditions must start at the left: `a`, or `a` and `b`, or all three. This is the **leftmost prefix**.
2. Columns compared with `=` come first. After the first column compared with a range, later columns can't narrow the search.
3. After the `=` columns, the entries are sorted by the next column, so `order by` it needs no sorting step.
@end

With `b` alone, expect a scan. SQLite can sometimes hop across the values of `a`, but only after gathering statistics with `analyze`, so don't design around it.

If the index holds **every** column a query uses, the table is never visited. The plan calls it a **covering index**. In SQLite every index carries the rowid, so `id` comes free when `id` is the `integer primary key`.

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

## When the order can't help

@quiz The column `created_at` holds text such as `'2026-01-01 09:30:00'` and is indexed. Which filter can use the index to search?
- `where date(created_at) = '2026-01-01'` | The index is sorted by the stored text, and the database doesn't reason about what `date` does to that order.
+ `where created_at >= '2026-01-01' and created_at < '2026-01-02'` | One continuous slice of the sorted values.
- `where created_at like '%09:30%'` | A pattern that starts with `%` could match anywhere in the order.

@end

A pattern with a fixed start, such as `like 'ab%'`, has a catch in SQLite. `like` ignores case there, and an ordinary index is case-sensitive, so it still scans. An index made with `collate nocase`, which sorts and compares without regard to case, fixes it. PostgreSQL has its own condition: a plain index serves `like 'ab%'` only with certain text sorting settings.

When you must search by a computed value, index the computation. That's an **expression index**: `create index i on t(lower(email))`. The query has to write the same expression.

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

There's also the **partial index**, which holds only some rows: `create index open_orders on orders(day) where status = 'open';`. It stays small when most orders are closed, and serves queries whose `where` includes that condition.

## What an index costs

Every `insert` and `delete` changes each index on the table, and an `update` changes the ones holding that column. Indexes also take disk space. A `primary key` or `unique` constraint already creates an index (except `integer primary key`, which is the table's own order), so don't add another.

@quiz A query asks for all orders that are `status = 'done'`, and that's 90% of the table. There's an index on `status`. Why might the database ignore it?
- The index is out of date | Indexes are updated with every write.
+ Fetching most rows one at a time through the index costs more than reading the table once, in order | You saw four rows touch every table page. Here it's millions of rows.
- An index can't hold text | It can, and it's sorted like anything else.

@end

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
? Should I index every column I filter by?
Index what frequent or slow queries filter, join and sort by. A small table, or a column with two values, rarely needs one.
? Is a foreign key column indexed automatically?
No, not in SQLite or PostgreSQL. It's usually worth adding, because joins and parent deletes search by it.
? Are there indexes that aren't B-trees?
Yes. PostgreSQL has hash indexes, and others built for text search, JSON and geometry. The B-tree is the default because it does equality, ranges and order.
@end

@card Why can a B-tree find one row among millions in a few page reads? :: Each page points to hundreds of pages below, so each level multiplies the rows covered by hundreds.
@card An index on <code>(a, b)</code> helps which filters? :: <code>a</code> alone, or <code>a</code> and <code>b</code>. Expect no help for <code>b</code> alone.
@card Which columns go first in a composite index? :: Those compared with <code>=</code>, then the one used for a range or for sorting.
@card What is a covering index? :: One that holds every column the query needs, so the table is never read.
