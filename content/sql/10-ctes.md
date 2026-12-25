---
title: Building a query in steps
goal: Break a hard question into named steps with common table expressions.
min: 9
---
Long queries are hard because they're read inside out. `with` lets you write them from top to bottom, naming each step.

```sql
with paid as (
  select customer_id, sum(amount) as total from orders group by customer_id
)
select * from paid where total > 100;
```

@code sql Above average
From `sales(rep, amount)`, find reps whose total is above the average of all reps' totals. Show `rep` and `total`.
== seed
create table sales(rep text, amount integer);
insert into sales values ('A',100),('A',200),('B',50),('C',400),('C',10);
== seed2
create table sales(rep text, amount integer);
insert into sales values ('X',1),('X',1),('X',1),('X',5),('Y',6),('Z',9);
== starter
with totals as (
  select rep, sum(amount) as total
  from sales
  group by rep
)
select rep, total from totals;
== solution
with totals as (
  select rep, sum(amount) as total
  from sales
  group by rep
)
select rep, total
from totals
where total > (select avg(total) from totals);
== wrong
with totals as (select rep, sum(amount) as total from sales group by rep)
select rep, total from totals where total > (select avg(amount) from sales);
== hint
You need the average of the **totals**, not of the single sales. `totals` is already there to use.
== hint
A query in brackets that returns one value can be used like a number: `(select avg(total) from totals)`.
== why
You used `totals` twice. That's the other benefit of naming a step.
@end

@code sql Latest order per customer
From `orders(id, customer, day, amount)`, show each customer's most recent order: `customer`, `day`, `amount`. No customer has two orders on one day.
== seed
create table orders(id integer, customer text, day text, amount integer);
insert into orders values (1,'A','2026-01-05',10),(2,'A','2026-02-01',7),(3,'B','2026-01-09',99);
== seed2
create table orders(id integer, customer text, day text, amount integer);
insert into orders values (9,'Z','2026-03-01',3),(2,'Z','2025-03-01',8),(3,'Y','2024-01-01',1);
== starter
select customer, max(day)
from orders
group by customer;
== solution
with latest as (
  select customer, max(day) as day
  from orders
  group by customer
)
select o.customer, o.day, o.amount
from orders o
join latest l on l.customer = o.customer and l.day = o.day;
== wrong
select customer, max(day), max(amount) from orders group by customer;
== hint
First find each customer's latest day. Then join back to `orders` to pick up the rest of that row.
== why
"The latest row per group" comes up constantly. The next station shows a shorter way, using a window function.
@end

@predict sql
with recursive n(x) as (
  select 1
  union all
  select x * 2 from n where x < 20
)
select x from n;
== output
1
2
4
8
16
32
== why
A recursive step feeds its own output back in until nothing new appears. 16 passes the test and produces 32, which then stops. This is how you walk trees in SQL: managers, folders, comment threads.
@end

@quiz When is a view better than a `with` step?
+ When several queries need the same step | Right. A view is a named query saved in the database.
- When the query is slow | A plain view runs the same work each time. A *materialised* view stores the result.
- Never | Views are a good way to give everyone one definition of "active customer".

@end

@ask
? Are CTEs slower than subqueries?
Usually not. Since version 12, PostgreSQL merges simple ones into the main query. Write for clarity, then measure.
? How do I debug a long query?
Run it one step at a time: replace the final select with `select * from step_one`, check it, then move on.
@end

@card How do you get the latest row per group without window functions? :: Find each group's max date in one step, then join back to the table on group and date.
