---
title: Reading plans and optimising
goal: Read a query plan, change one thing and confirm it helped.
min: 32
---
A report that took a blink last spring now takes eight seconds. The SQL hasn't changed, the tables have grown. Guessing at fixes wastes an afternoon, and the database can tell you what it's doing.

You write what you want, and a part of the database called the **planner** chooses how to get it: which index, which table first, whether to sort. `explain query plan` prints that choice.

@rule Reading SQLite's plan
| Line says | It means |
|---|---|
| `SCAN t` | every row of `t` is read |
| `SEARCH t USING INDEX i (a=?)` | index `i` jumps to the matching rows, then each is fetched from `t` |
| `SEARCH t USING COVERING INDEX i` | the index alone holds everything needed |
| `SEARCH t USING INTEGER PRIMARY KEY` | a jump in the table itself, by id |
| `USE TEMP B-TREE FOR ORDER BY` (or `GROUP BY`, `DISTINCT`) | no index gave the order, so a temporary sorted structure is built |
| `CORRELATED SCALAR SUBQUERY` | the lines under it run again for each row of the outer query |

`SCAN t USING INDEX i` still reads every entry, in the index's order. Two table lines in a join are **nested loops**: the first is the outer one, and the second runs once for every row the first produces.
@end

@walk sql One join, before and after an index
Say there are 1,000 customers, 20 of them in Pune, and 50,000 orders.
== code
select c.name, o.total
from customers c
join orders o on o.customer_id = c.id
where c.city = 'Pune';
== step
| row Plan: SCAN o | SEARCH c by primary key
No index helps find orders by customer. So SQLite starts with `orders`, the table it can't jump into, and looks each order's customer up by id.
== step 3 4
| outer_loop = 50,000 orders
| customer_lookups = 50,000
| rows_kept = only the Pune ones
Every order is read and its customer fetched, and most are then thrown away because the city is wrong.
== step
| row Plan: SCAN c | SEARCH o by index
| outer_loop gone
| customer_lookups gone
| rows_kept gone
Now `create index by_customer on orders(customer_id)`. The planner swaps the tables: customers first.
== step 4
| ask: How many times is the orders index searched now? :: 20 | 1,000 | 50,000
| customers_read = 1,000
`where` is applied while `customers` is read, and only Pune customers go on to the inner loop.
== step 3
| index_searches = 20
Each of the 20 does one search and fetches its own orders, about 1,000 rows in all. An index on `customers(city)` would also turn the first scan of 1,000 into a search for 20.
@end

The join is written the same both times. You can't tell from the SQL which table goes first, only from the plan.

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

## The method

1. **Measure.** Find the slow query and time it on data the size of the real thing.
2. **Read the plan.** Look for a scan of a big table, a temporary B-tree, a subquery run per row.
3. **Change one thing**: an index, or the way a condition is written.
4. **Read the plan and time it again.** If it didn't help, take the change out.

A plan from a ten-row test table says little about the real one. The planner chooses partly from **statistics**, facts about how big tables are and how values spread. `analyze;` gathers them. The same SQL can get a different plan on different data, which is deliberate: the best route through ten rows is often the worst through ten million.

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

@quiz On your laptop, with 50 orders, a query takes 1 ms and its plan shows `SCAN orders`. Production has 40 million orders. What can you conclude?
- It'll take about 1 ms there too | A scan's work grows with the table. That's 800,000 times as many rows.
+ Very little, until you test on data of a realistic size | Right. The time, and maybe the plan itself, will differ.
- It's fine, because the plan has only one line | One line that reads 40 million rows is a lot of work.

@end

## Conditions an index can use

A condition that compares the bare column with a value is often called **sargable**: an index can search for it. `day * 1 = 5`, `lower(name) = 'x'` and `strftime('%Y', day) = '2026'` wrap the column, so they aren't. Move the work to the other side.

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

## Pages of results

`order by day desc, id desc limit 20 offset 10000` reads 10,020 rows and throws 10,000 away, even with the perfect index. Later pages get slower. **Keyset pagination** remembers the last row shown and asks for what comes after it:

```sql
select * from orders
where (day, id) < ('2026-03-01', 812)   -- the last row of the previous page
order by day desc, id desc
limit 20;
```

`(day, id) < (x, y)` is a **row value** comparison: day is smaller, or day is equal and id is smaller. With an index on `day` the database jumps straight there. The price is that you can go to "next" and not to "page 500".

@code sql The next page
`last_seen` holds the `day` and `id` of the last order on screen. Show the next 2 orders, `id` and `day`, newest first, with larger ids first within a day. Don't use `offset`.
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

## The mistake that hides in the program

Code loads 50 orders, then loops and runs one query per order to fetch its customer. That's 51 queries, called **N+1**. Each plan looks perfect, and the cost is in the 51 round trips. Fetch them together with a join, or one `where id in (...)`.

## The same job in PostgreSQL

PostgreSQL uses `explain`, and `explain analyze` to add real measurements. A line looks like this:

```text
Index Scan using by_customer on orders
  (cost=0.29..8.45 rows=3 width=16) (actual time=0.010..0.015 rows=40 loops=20)
```

- `cost` is in the planner's own units, **not milliseconds**. Reading one page in order counts as 1.
- `rows` appears twice: the estimate, then what happened. 3 against 40 means the planner is working from a wrong guess, often old statistics.
- `loops=20` means the step ran 20 times. Times and rows are **per loop**, so multiply.
- The scans are `Seq Scan` (every row), `Index Scan`, `Index Only Scan` (covering) and `Bitmap Heap Scan` (collect matches from the index, then visit the pages in order).
- Joins are done by **nested loop** (look up once per outer row), **hash join** (build a lookup table of one side) or **merge join** (walk two sorted inputs together).

`explain analyze` really runs the statement. On a `delete`, put it between `begin` and `rollback`.

@quiz A PostgreSQL plan line says `actual time=0.02..2.00 rows=5 loops=1000`. About how long did that step take in total, and how many rows did it give?
- 2 ms and 5 rows | Those are the figures for one run of the step.
+ 2 seconds and 5,000 rows | Right. 1,000 loops of 2 ms and 5 rows each.
- 1,000 ms and 1,000 rows | Multiply the per-loop figures by the loop count.

@end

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
? Can I force the planner to use an index?
SQLite has `indexed by`, which fails if the index can't be used. PostgreSQL has no hints built in. Usually the better fix is to find why the planner disagrees: missing statistics, or a condition it can't search.
? When is a full scan fine?
When the table is small, or the query needs most of its rows anyway.
? The plan looks good and it's still slow. What now?
Count how many times the program runs it, and how many rows come back. Also check whether it's waiting for another transaction's lock, which no plan shows.
@end

@card What does <code>SCAN</code> against <code>SEARCH</code> mean in a plan? :: Scan reads every row. Search jumps to the matching ones through an index or the primary key.
@card Why does <code>offset</code> get slower on later pages? :: The skipped rows are still produced and thrown away. Keyset pagination searches to the last row seen.
@card In PostgreSQL's plan, what do you do with <code>loops</code>? :: Multiply the per-loop time and rows by it.
