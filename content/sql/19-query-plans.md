---
title: Reading plans and optimising
goal: Read a query plan, change one thing and confirm it helped.
min: 20
v: 2
---
A report that took a blink last spring now takes eight seconds. The SQL hasn't changed, the tables have grown. Guessing wastes an afternoon, and the database can tell you what it's doing.

@pic You say what, the planner says how
<svg viewBox="0 0 460 100">
  <rect class="box" x="8" y="28" width="124" height="46" rx="8"/><text x="70" y="56">your SQL</text>
  <path d="M134 51h30"/><path class="solid" d="M172 51l-10-6v12z"/>
  <rect class="mark" x="172" y="28" width="116" height="46" rx="8"/><text x="230" y="56">planner</text>
  <path d="M290 51h30"/><path class="solid" d="M328 51l-10-6v12z"/>
  <rect class="main" x="328" y="28" width="124" height="46" rx="8"/><text x="390" y="56">the plan</text>
</svg>
== alt
The planner turns your query into a plan: which index, which table first, whether to sort.
@end

The **planner** is the part of the database that chooses the way. `explain query plan` prints its choice.

@predict sql What does the plan say?
create table orders(id integer primary key, total integer);
explain query plan select * from orders where id = 5;
== options
SEARCH orders USING INTEGER PRIMARY KEY (rowid=?)
SCAN orders
== output
SEARCH orders USING INTEGER PRIMARY KEY (rowid=?)
== why
The table is itself sorted by `id`, so the database jumps to row 5. It doesn't read the others.
@end

## What the lines say

@anatomy sql One line of a plan
SEARCH o USING INDEX by_customer (customer_id=?)
== part SEARCH :: How | Jumps to matching rows.
== part by_customer :: Index | The one it chose.
== part customer_id=? :: On what | The column it searched.
@end

@rule Reading SQLite's plan
| Line says | It means |
|---|---|
| `SCAN t` | every row of `t` is read |
| `SEARCH t USING INDEX i (a=?)` | index `i` jumps to the matching rows, then each is fetched from `t` |
| `SEARCH t USING COVERING INDEX i` | the index alone holds everything needed |
| `SEARCH t USING INTEGER PRIMARY KEY` | a jump in the table itself, by `id` |
| `USE TEMP B-TREE FOR ORDER BY` (or `GROUP BY`, `DISTINCT`) | no index gave the order, so a temporary sorted structure is built |
| `CORRELATED SCALAR SUBQUERY` | the lines under it run again for each row of the outer query |

`SCAN t USING INDEX i` still reads every entry, in the index's order. Two table lines in a join are **nested loops**: the first is the outer one, and the second runs once for every row the first produces.
@end

### A query per row

A subquery that mentions the outer row shows up as `CORRELATED SCALAR SUBQUERY`, with its own lines under it.

@predict sql What does this print?
create table customers(id integer primary key, name text);
create table orders(id integer primary key, customer_id integer, total integer);
explain query plan
select name, (select count(*) from orders o where o.customer_id = c.id)
from customers c;
== options
SCAN c\nCORRELATED SCALAR SUBQUERY 1\nSCAN o
SCAN o\nSCAN c
SCAN c\nSEARCH o USING INDEX (customer_id=?)
== output
SCAN c
CORRELATED SCALAR SUBQUERY 1
SCAN o
== why
For each customer, the whole of `orders` is read. 1,000 customers and 50,000 orders make 50 million rows visited. An index on `orders(customer_id)` turns the inner `SCAN` into a `SEARCH`.
@end

## Read a real plan

Here's a report: what each Pune customer has spent, biggest first.

@walk sql The plan, before and after
The plan lines are what SQLite prints for this query.
== code
select c.name, sum(o.total) as spent
from customers c
join orders o on o.customer_id = c.id
where c.city = 'Pune'
group by c.name
order by spent desc;
== step
| row Plan: SCAN o | SEARCH c by primary key | TEMP B-TREE group | TEMP B-TREE order
No index yet. Four lines, read from the top.
== step 3
| row Now: SCAN o
Every order is read, including those from other cities.
== step 3 4
| row Now: SEARCH c by primary key
Each order's customer is looked up, and only then is the city tested.
== step 5
| row Now: TEMP B-TREE group
No index handed the rows over by name, so a sorted structure is built to group them.
== step 6
| row Now: TEMP B-TREE order
`spent` doesn't exist until the sums are done, so sorting by it is its own step.
== step
| ask: We add an index on customers(city) only. What changes? :: Nothing | orders is no longer scanned | the sorting disappears
| row Plan: SCAN o | SEARCH c by primary key | TEMP B-TREE group | TEMP B-TREE order
SQLite still has no way to find a customer's orders, so it starts from `orders` as before.
== step
| row Plan: SEARCH c by_city | SEARCH o by_customer | TEMP B-TREE group | TEMP B-TREE order
Now add an index on `orders(customer_id)`. Customers come first, only Pune ones, and each fetches its own orders.
@end

### Nested loops

@word ~loop, loops :: Work done again for each item, such as one search for every customer.

Two table lines in a join are **nested loops**. The first is the outer one, and the second runs once for every row the first produces.

@pic Customers outside, orders inside
<svg viewBox="0 0 460 140">
  <rect class="dash" x="10" y="10" width="440" height="120" rx="10"/><text x="230" y="34">for each Pune customer</text>
  <rect class="main" x="80" y="54" width="300" height="56" rx="8"/><text x="230" y="78">search by_customer</text><text class="soft" x="230" y="100">fetch that customer's orders</text>
</svg>
== alt
An outer loop over customers holds an inner search over orders.
@end

## The same job in PostgreSQL

PostgreSQL uses `explain`, and `explain analyze` to add real measurements.

@anatomy sql A line with measurements
(cost=0.29..8.45 rows=3 width=16) (actual time=0.010..0.015 rows=40 loops=20)
== part cost=0.29..8.45 :: Cost | Planner units, not milliseconds.
== part rows=3 :: Guess | Rows it expected.
== part rows=40 :: Real | What happened.
== part loops=20 :: Runs | Figures are per loop.
@end

A guess of 3 against a real 40 means the planner is working from wrong **statistics**, facts about table sizes and how values spread. `analyze;` gathers them.

| Line | Means |
|---|---|
| `Seq Scan` | every row |
| `Index Scan` | index, then the row |
| `Index Only Scan` | covering index |
| `Bitmap Heap Scan` | collect matches, then visit pages in order |

Joins are a **nested loop**, a **hash** join (build a lookup table of one side) or a **merge join** (walk two sorted inputs together).

`explain analyze` really runs the statement. On a `delete`, put it between `begin` and `rollback`.

@quiz A PostgreSQL plan line says `actual time=0.02..2.00 rows=5 loops=1000`. About how long did that step take in total, and how many rows did it give?
- 2 ms and 5 rows | Those are the figures for one run of the step.
+ 2 seconds and 5,000 rows | Right. 1,000 loops of 2 ms and 5 rows each.
- 1,000 ms and 1,000 rows | Multiply the per-loop figures by the loop count.

@end

## Pages and round trips

`limit 20 offset 10000` reads 10,020 rows and throws 10,000 away, even with the right index. Later pages get slower. **Keyset pagination** remembers the last row shown and asks for what comes after it.

@pic Two ways to reach page 501
<svg viewBox="0 0 460 120">
  <text class="soft" x="56" y="32">offset</text><rect class="bad" x="110" y="14" width="260" height="28" rx="5"/><text x="240" y="33">read and thrown away</text><rect class="good" x="376" y="14" width="74" height="28" rx="5"/><text x="413" y="33">page</text>
  <text class="soft" x="56" y="90">keyset</text><rect class="dash" x="110" y="72" width="260" height="28" rx="5"/><text x="240" y="91">skipped by the search</text><rect class="good" x="376" y="72" width="74" height="28" rx="5"/><text x="413" y="91">page</text>
</svg>
== alt
Offset reads all earlier rows. A keyset search starts right at the page.
@end

```sql
select * from orders
where (day, id) < ('2026-03-01', 812)   -- the last row shown
order by day desc, id desc
limit 20;
```

`(day, id) < (x, y)` means day is smaller, or day is equal and `id` is smaller. You can go to "next", not to "page 500".

@code sql The next page
`last_seen` holds the `day` and `id` of the last order on screen. Show the next 2 orders, `id` and `day`, newest first, with larger `id`s first within a day. Don't use `offset`.
== seed
create table orders(id integer primary key, day text);
insert into orders values (1,'2026-03-01'),(2,'2026-03-02'),(3,'2026-03-02'),(4,'2026-03-02'),(5,'2026-03-03'),(6,'2026-02-28');
create table last_seen(day text, id integer);
insert into last_seen values ('2026-03-02',3);
== seed2
create table orders(id integer primary key, day text);
insert into orders values (1,'2026-05-05'),(2,'2026-05-05'),(3,'2026-05-05'),(4,'2026-05-04');
create table last_seen(day text, id integer);
insert into last_seen values ('2026-05-05',2);
== starter
select o.id, o.day from orders o, last_seen l
where o.day < l.day
order by o.day desc, o.id desc
limit 2;
== solution
select o.id, o.day from orders o, last_seen l
where (o.day, o.id) < (l.day, l.id)
order by o.day desc, o.id desc
limit 2;
== ordered
== wrong
select o.id, o.day from orders o, last_seen l where o.day <= l.day and o.id < l.id order by o.day desc, o.id desc limit 2;
== hint
The starter loses the orders from the same day that weren't shown yet.
== hint
Compare both columns at once: `(o.day, o.id) < (l.day, l.id)`.
== why
The `id` breaks ties, so every row has one definite place and none is skipped or shown twice. It also keeps working when new orders arrive at the top, where `offset` would shift everything down.
@end

### N+1

Code loads 50 orders, then runs one query per order to fetch its customer. That's 51 queries, called **N+1**. Each plan looks fine. The cost is in the round trips.

@flow One query, then fifty more
== between Program | Database
== steps
1 > 2 give me 50 orders
1 > 2 customer of order 1?
1 > 2 customer of order 2?
1 . and 48 more
== note
A join, or one `where id in (...)`, does it in one or two trips.
@end

## Change one thing

@flow The method
== between You | Database
== steps
1 > 2 time it on realistic data
1 > 2 explain query plan
2 > 1 scan, temp b-tree, subquery per row
1 > 2 change one thing
1 > 2 read the plan and time it again
@end

If a change didn't help, take it out. A ten-row test table says little: the best route through ten rows is often the worst through ten million.

@code sql Take the sorting out
The dashboard runs `select city, count(*) from customers group by city`, and the plan shows a temporary B-tree. Add one index, named `by_city`, that removes it.
== seed
create table customers(id integer primary key, name text, city text);
== starter
create index by_city on customers(name);
== solution
create index by_city on customers(city);
== tests
explain query plan select city, count(*) from customers group by city;
== wrong
create index by_city on customers(name, city);
== hint
Grouping is easy when equal values arrive next to each other.
== why
The index hands over the rows city by city, so each group can be counted and finished before the next begins. It also covers the query, so the table isn't read.
@end

### Conditions an index can use

A condition that compares the bare column with a value is called **sargable**. `strftime('%Y', day) = '2026'` wraps the column, so it isn't. Move the work to the other side.

@fill sql Rewrite "orders placed in 2026" so that an index on day can search
== code
create table orders(id integer primary key, day text);
create index by_day on orders(day);
insert into orders(day) values ('2025-12-31'), ('2026-01-01'), ('2026-12-31'), ('2027-01-01');
select id from orders
where day >= [['2026-01-01']] and day < [['2027-01-01']]
order by day;
== output
2
3
== why
Start of the year included, start of the next excluded. This half-open range needs no thought about the last day or a time such as `2026-12-31 23:59`.
@end

### Two problems at once

@code sql Fix the slow report
The view `report` gives each Pune customer's total for 2026. It's slow for two reasons. Keep its shape (a subquery per customer) and fix both: add an index named `by_city` on `customers` and one named `by_customer_day` on `orders`, and rewrite the year test so the index can search on it.
== seed
create table customers(id integer primary key, name text, city text);
create table orders(id integer primary key, customer_id integer, day text, total integer);
insert into customers values (1,'Asha','Pune'),(2,'Ben','Delhi'),(3,'Chitra','Pune');
insert into orders values (1,1,'2025-12-31',9),(2,1,'2026-01-01',10),(3,1,'2026-12-31',20),(4,3,'2027-01-01',5),(5,3,'2026-06-01',7),(6,2,'2026-02-02',99);
== starter
create view report as
select c.name,
  (select sum(o.total) from orders o
   where o.customer_id = c.id and strftime('%Y', o.day) = '2026') as total
from customers c
where c.city = 'Pune';
== solution
create index by_city on customers(city);
create index by_customer_day on orders(customer_id, day);
create view report as
select c.name,
  (select sum(o.total) from orders o
   where o.customer_id = c.id and o.day >= '2026-01-01' and o.day < '2027-01-01') as total
from customers c
where c.city = 'Pune';
== tests
create table verdict(ok integer constraint the_report_must_give_the_right_totals check (ok));
insert into verdict select (select group_concat(name || ':' || total) from (select * from report order by name)) is 'Asha:30,Chitra:7';
explain query plan select * from report;
== wrong
create index by_city on customers(city);
create index by_customer_day on orders(customer_id);
create view report as select c.name, (select sum(o.total) from orders o where o.customer_id = c.id and strftime('%Y', o.day) = '2026') as total from customers c where c.city = 'Pune';
== wrong
create index by_city on customers(city);
create index by_customer_day on orders(customer_id, day);
create view report as select c.name, (select sum(o.total) from orders o where o.customer_id = c.id and strftime('%Y', o.day) = '2026') as total from customers c where c.city = 'Pune';
== wrong
create index by_city on customers(city);
create index by_customer_day on orders(customer_id, day);
create view report as select c.name, (select sum(o.total) from orders o where o.customer_id = c.id and o.day >= '2026-01-01' and o.day <= '2027-01-01') as total from customers c where c.city = 'Pune';
== hint
One index finds the Pune customers. The other must find one customer's orders, and then only one year of them.
== hint
`orders(customer_id, day)`, and `o.day >= '2026-01-01' and o.day < '2027-01-01'`.
== why
After the fix the plan shows a `SEARCH` on each table, and the inner one uses both columns: `customer_id=? AND day>? AND day<?`. Adding only the indexes would still have read every order each customer ever placed.
@end

@ask
? A query is slow. What do you do?
Go through the steps: time it on real data, read the plan, name what you see (a scan, a temporary sort, a query per row), change one thing and measure again.
? When is a full scan fine?
When the table is small, or the query needs most of its rows anyway.
? Can I force the planner to use an index?
SQLite has `indexed by`, which fails if the index can't be used. PostgreSQL has no built-in hints. Usually find why the planner disagrees.
? The plan looks good and it's still slow. What now?
Count how often the program runs it and how many rows come back. Also check whether it's waiting for a lock, which no plan shows.
@end

@card What does <code>SCAN</code> against <code>SEARCH</code> mean in a plan? :: Scan reads every row. Search jumps to the matching ones through an index or the primary key.
@card Why does <code>offset</code> get slower on later pages? :: The skipped rows are still produced and thrown away. Keyset pagination searches to the last row seen.
@card In PostgreSQL's plan, what do you do with <code>loops</code>? :: Multiply the per-loop time and rows by it.
