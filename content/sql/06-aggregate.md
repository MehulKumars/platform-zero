---
title: Counting and grouping
goal: Turn many rows into one line for each group, and filter those lines.
min: 30
---
@predict sql Three orders, one with no amount. What comes out?
create table t (city text, amount integer);
insert into t values ('Pune', 10), ('Pune', 30), ('Delhi', null);
select count(*), count(amount), avg(amount) from t;
== options
3 | 2 | 20
3 | 3 | 13
3 | 2 | 13
== output
3 | 2 | 20
== why
`count(*)` counts rows. `count(amount)` counts the rows where `amount` isn't `NULL`. `avg` also leaves unknown values out, so it's 40 divided by 2, not by 3.
@end

So far each row of a result came from one row of the table. An **aggregate function** takes many rows and gives back **one** value.

@rule What each aggregate does
| Function | Gives | With NULLs | Over no values |
|---|---|---|---|
| `count(*)` | how many rows | counts every row | 0 |
| `count(x)` | how many values of `x` | skips them | 0 |
| `count(distinct x)` | how many different values | skips them | 0 |
| `sum(x)` | the total | skips them | `NULL` |
| `avg(x)` | total divided by `count(x)` | skips them | `NULL` |
| `min(x)`, `max(x)` | smallest, largest | skips them | `NULL` |

"No values" means no rows, or rows where `x` is always `NULL`. SQLite also has `total(x)`, which is like `sum` but gives 0 there. Elsewhere write `coalesce(sum(x), 0)`.
@end

A query with an aggregate and no `group by` puts all the rows in one group, and returns **exactly one row**, even when there's nothing to count.

@predict sql Nobody spent over 100. What does this return?
create table t (amount integer);
insert into t values (10), (30);
select count(*), sum(amount), coalesce(sum(amount), 0), max(amount) from t where amount > 100;
== options
0 | NULL | 0 | NULL
0 | 0 | 0 | 0
NULL | NULL | 0 | NULL
== output
0 | NULL | 0 | NULL
== why
`where` leaves no rows. You still get one row back. A count of nothing is 0, but the sum or the largest of nothing has no value, so it's `NULL` until `coalesce` replaces it.
@end

## One line per group

`group by city` sorts the rows into piles, one pile for each different city. Then each aggregate is worked out **once per pile**, and each pile becomes one row of the result.

`where` chooses which rows go into the piles. `having` is a second filter that runs afterwards and chooses which **piles** to keep, so its condition can use aggregates.

@viz Orders by city
Each clause changes the table. Follow how many rows are left.
== code
select city, count(*) as orders, sum(amount) as total
from orders
where status = 'done'
group by city
having sum(amount) >= 500
order by total desc;
== draw
import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("create table orders (id integer primary key, city text, amount integer, status text); insert into orders values (1,'Pune',300,'done'),(2,'Delhi',200,'done'),(3,'Pune',400,'done'),(4,'Goa',900,'void'),(5,'Delhi',150,'done'),(6,'Goa',600,'done');")
def view(q, name, **marks):
    c = db.execute(q)
    return grid([list(r) for r in c], col_names=[d[0] for d in c.description], name=name, **marks)
w = "from orders where status='done'"
show(2, view("select * from orders", "after from"), note="`from orders`: all six rows.")
show(3, view(f"select * {w}", "after where"), note="`where status = 'done'` looks at single rows. Order 4 is void, so it never reaches a pile.", ask=("How many rows will the result have after grouping by city?", ["3", "5", "2"]))
show(4, view(f"select * {w} and city='Delhi'", "pile: Delhi"), view(f"select * {w} and city='Goa'", "pile: Goa"), view(f"select * {w} and city='Pune'", "pile: Pune"), note="`group by city` makes three piles from the five rows.")
show([1, 4], view(f"select city, count(*) as orders, sum(amount) as total {w} group by city order by city", "one row per pile"), note="`count(*)` and `sum(amount)` run inside each pile, and each pile shrinks to one row. Goa's total is 600, without the void order.")
show(5, view(f"select city, count(*) as orders, sum(amount) as total {w} group by city having sum(amount)>=500 order by city", "after having"), note="`having sum(amount) >= 500` tests each pile. Delhi's 350 isn't enough.")
show(6, view(f"select city, count(*) as orders, sum(amount) as total {w} group by city having sum(amount)>=500 order by total desc", "result"), note="`order by total desc` sorts what's left, using the alias made by `select`.")
@end

With two keys, `group by city, status` makes one pile for each **pair** that occurs: Pune done, Pune void, and so on. Rows with `NULL` in the key form a pile of their own. If `where` leaves no rows, there are no piles, and a grouped query returns **no rows**, unlike a query without `group by`.

@order sql Cities with at least two finished orders, the busiest first
== lines
create table orders (city text, status text);
insert into orders values ('Pune','done'),('Pune','done'),('Goa','done'),('Delhi','done'),('Delhi','done'),('Delhi','done'),('Goa','void');
select city, count(*) as n
from orders
where status = 'done'
group by city
having count(*) >= 2
order by n desc;
== extra
where count(*) >= 2
having status = 'done'
== output
Delhi | 3
Pune | 2
== why
The written order is `select`, `from`, `where`, `group by`, `having`, `order by`. `where` can't hold `count(*)`, since when it runs there are no piles to count yet.
@end

## Only keys and aggregates

A pile has many rows, so what would a plain column show?

@spot sql The report should show each city's largest order. The names next to the amounts turn out to be random. Which line is the problem?
== code
select city,  ~~ the group key has one value per pile
       customer,  --!!
       sum(amount) as total  ~~ an aggregate gives one value per pile
from orders  ~~ the right table
group by city;  ~~ one row per city is what the report wants
== why
`customer` is neither a group key nor inside an aggregate. A pile for Pune holds several customers, and SQLite takes the value from whichever row it likes. PostgreSQL rejects the query.
@end

@rule What may appear after select in a grouped query
1. The expressions you grouped by.
2. Aggregates.
3. Things built only from 1 and 2, such as `upper(city)` or `sum(amount) / count(*)`.

SQLite breaks this rule silently: a **bare column**, one that is neither, gets the value from some row of the pile. One special case is defined: with a single `min` or `max` in the query, bare columns come from the row that holds that minimum or maximum. PostgreSQL gives an error, except when you group by a table's primary key, which fixes every other column of that table.
@end

@why Why a plain column isn't allowed
A group may hold a thousand different customers. There's no single one to show, and picking one at random gives a report that looks right and isn't. PostgreSQL makes you say which you want, with `max(customer)`, a second group key or something else. SQLite chose to accept the query, which is shorter to write and lets mistakes through.
@end

@code sql Big spenders
From `orders(customer, amount, status)`, find the customers whose `'done'` orders add up to at least 1000. Show `customer` and `total`, highest first.
== seed
create table orders(customer text, amount integer, status text);
insert into orders values ('Asha',600,'done'),('Asha',500,'done'),('Ben',2000,'cancelled'),('Chen',999,'done'),('Dev',1000,'done');
== seed2
create table orders(customer text, amount integer, status text);
insert into orders values ('P',400,'done'),('P',400,'done'),('P',400,'cancelled'),('Q',3000,'done');
== starter
select customer, amount
from orders;
== solution
select customer, sum(amount) as total
from orders
where status = 'done'
group by customer
having sum(amount) >= 1000
order by total desc;
== ordered
== wrong
select customer, sum(amount) as total from orders group by customer having sum(amount) >= 1000 order by total desc;
== wrong
select customer, sum(amount) as total from orders where status = 'done' and amount >= 1000 group by customer order by total desc;
== hint
Two filters: one on single orders, one on each customer's total.
== hint
`where` runs before grouping and `having` after it.
== why
"Is it done?" is a question about one row, so it goes in `where`. "Is the total at least 1000?" is a question about a pile, so it goes in `having`.
@end

## Counting only some rows

To count open and closed tickets side by side, you can't use `where`, which would remove rows for both counts. Put the condition **inside** the aggregate:

```sql
select count(*) filter (where status = 'open') as open,
       sum(case when status = 'closed' then 1 else 0 end) as closed
from tickets;
```

`filter (where ...)` hands an aggregate only the rows that pass. The `case` form does the same by turning each row into 1 or 0, and works in databases that lack `filter`. This is called **conditional aggregation**.

@code sql Tickets in one row
From `tickets(id, status)`, return one row with three columns: the number open, the number closed, and the share that are closed as a number from 0 to 1.
== seed
create table tickets(id integer, status text);
insert into tickets values (1,'open'),(2,'closed'),(3,'closed'),(4,'closed');
== seed2
create table tickets(id integer, status text);
insert into tickets values (1,'open'),(2,'open'),(3,'closed'),(4,'waiting');
== starter
select status, count(*) from tickets group by status;
== solution
select count(*) filter (where status = 'open') as open,
       count(*) filter (where status = 'closed') as closed,
       1.0 * count(*) filter (where status = 'closed') / count(*) as closed_share
from tickets;
== wrong
select sum(status = 'open'), sum(status = 'closed'), sum(status = 'closed') / count(*) from tickets;
== wrong
select count(*) filter (where status = 'open'), count(*) filter (where status = 'closed'), avg(case when status = 'closed' then 1.0 end) from tickets;
== hint
One row and no `group by`. Each column is an aggregate with its own condition.
== hint
For the share, divide the closed count by `count(*)`, and watch out for integer division.
== why
`1.0 *` makes the division a real one. `avg(case when status = 'closed' then 1.0 else 0.0 end)` also works: the average of ones and zeros is the share of ones. The `else 0.0` matters, because `avg` would skip a `NULL`.
@end

@quiz A `ratings` table has `stars` of 4, 2 and `NULL` (not rated yet). What is `avg(stars)`, and what follows?
- 2, because NULL counts as 0 | `avg` doesn't turn NULL into 0. It leaves the row out.
+ 3, the average of the two ratings that exist | Right. If you do want "not rated" to count as 0, say so: `avg(coalesce(stars, 0))` gives 2.
- NULL, because one value is unknown | Plain arithmetic would give NULL, but aggregates skip NULLs.
@end

## Groups that aren't there

Grouping can only make piles from rows it receives. A city with no finished orders gets no pile, so it's **missing** from the report, not listed with 0. If `where` removed its rows, move the condition into a `filter`: the rows stay, the pile exists, and the count can be 0. A city with no rows in the table at all can't appear this way. That needs a list of cities and a join, the next lesson.

@code sql Delivery share by city
From `orders(city, amount, status)`, show **every city that has any order**, with: `city`, the number of orders, the number that are `'done'`, the total amount of the done ones (0 if none), and the share of orders that are done, rounded to 2 decimals. Only include cities with at least 2 orders. Best share first, then city name.
== seed
create table orders(city text, amount integer, status text);
insert into orders values ('Pune',100,'done'),('Pune',200,'done'),('Pune',300,'void'),('Goa',500,'void'),('Goa',600,null),('Agra',50,'done'),('Agra',70,'done'),('Delhi',900,'done');
== seed2
create table orders(city text, amount integer, status text);
insert into orders values ('A',1,null),('A',2,null),('B',5,'done'),('B',null,'done'),('C',9,'done'),('C',9,'void'),('D',4,'done');
== starter
select city, count(*)
from orders
where status = 'done'
group by city;
== solution
select city,
       count(*) as orders,
       count(*) filter (where status = 'done') as done,
       coalesce(sum(amount) filter (where status = 'done'), 0) as done_amount,
       round(1.0 * count(*) filter (where status = 'done') / count(*), 2) as share
from orders
group by city
having count(*) >= 2
order by share desc, city;
== ordered
== wrong
select city, count(*), count(*), sum(amount), 1.0 from orders where status = 'done' group by city having count(*) >= 2 order by city;
== wrong
select city, count(*), count(*) filter (where status = 'done'), sum(amount) filter (where status = 'done'), round(1.0 * count(*) filter (where status = 'done') / count(*), 2) as s from orders group by city having count(*) >= 2 order by s desc, city;
== wrong
select city, count(*), count(*) filter (where status = 'done'), coalesce(sum(amount) filter (where status = 'done'), 0), round(count(*) filter (where status = 'done') / count(*), 2) as s from orders group by city having count(*) >= 2 order by s desc, city;
== hint
Don't remove the unfinished orders in `where`. Goa has to keep its pile.
== hint
Three of the columns use `filter (where status = 'done')`. The sum of nothing needs `coalesce`.
== hint
Share: `round(1.0 * count(*) filter (where status = 'done') / count(*), 2)`, and `having count(*) >= 2`.
== why
All the orders go into the piles, so each pile can answer both "how many" and "how many done". `having` then drops Delhi, which has one order. Goa stays with a share of 0, the row a manager most needs to see.
@end

@ask
? Can I use an alias in `having`?
SQLite allows `having total >= 500`. PostgreSQL doesn't, so repeat the aggregate: `having sum(amount) >= 500`.
? Is `count(1)` faster than `count(*)`?
They count the same rows. Write `count(*)`, which says what you mean.
? Can a condition go in either `where` or `having`?
If it's about a group key, such as `city <> 'Goa'`, both give the same result. Prefer `where`: the rows are dropped before any work is spent grouping them.
@end

@card <code>where</code> or <code>having</code>? :: <code>where</code> filters rows before grouping. <code>having</code> filters groups after.
@card What does <code>count(col)</code> skip that <code>count(*)</code> counts? :: Rows where col is NULL.
@card What do <code>count</code> and <code>sum</code> give over no rows? :: count gives 0, sum gives NULL.
