---
title: Counting and grouping
goal: Turn many rows into one line per group.
min: 9
---
@predict sql
with t(city, amount) as (values ('Pune', 10), ('Pune', 30), ('Delhi', null))
select count(*), count(amount), avg(amount) from t;
== output
3 | 2 | 20
== why
`count(*)` counts rows. `count(amount)` counts only rows where amount is known, and `avg` ignores unknowns too. So the average here is 40 ÷ 2, not 40 ÷ 3.
@end

`group by` makes one pile per value, then each aggregate boils a pile down to one number.

```sql
select city, count(*) as orders, sum(amount) as total
from orders
group by city;
```

Anything in `select` must be either in `group by` or inside an aggregate. Otherwise, which of the pile's values should it show? PostgreSQL refuses. SQLite quietly picks one, which is worse.

@code sql Big spenders
From `orders(customer, amount, status)`, find customers whose `'done'` orders add up to at least 1000. Show `customer` and `total`, highest first.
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
Filter **rows** (only done orders) before grouping. Filter **groups** (total at least 1000) after.
== hint
`where` runs before grouping, and `having` runs after it.
== why
`where` chooses what goes into the piles. `having` chooses which piles to keep.
@end

@code sql How many of each, in one row
From `tickets(id, status)`, return one row with three columns: how many are open, how many are closed, and the share that are closed as a decimal from 0 to 1.
== seed
create table tickets(id integer, status text);
insert into tickets values (1,'open'),(2,'closed'),(3,'closed'),(4,'closed');
== seed2
create table tickets(id integer, status text);
insert into tickets values (1,'open'),(2,'open'),(3,'closed');
== starter
select status, count(*) from tickets group by status;
== solution
select
  sum(case when status = 'open' then 1 else 0 end) as open,
  sum(case when status = 'closed' then 1 else 0 end) as closed,
  avg(case when status = 'closed' then 1.0 else 0.0 end) as closed_share
from tickets;
== wrong
select sum(status = 'open'), sum(status = 'closed'), sum(status = 'closed') / count(*) from tickets;
== hint
`case when status = 'open' then 1 else 0 end` turns each row into 1 or 0. Adding those up counts them.
== hint
The average of ones and zeros *is* the share. Use `1.0` so it isn't whole-number division.
== why
This is **conditional aggregation**: several counts in one pass over the table. Every dashboard uses it.
@end

@ask
? `count(distinct x)`?
Counts different values. "How many customers ordered?" is `count(distinct customer)`.
? Why is my percentage 0?
Whole-number division. Multiply by `1.0` or `100.0` first.
@end

@card <code>where</code> or <code>having</code>? :: <code>where</code> filters rows before grouping. <code>having</code> filters groups after.
@card What does <code>count(col)</code> skip? :: Rows where col is NULL. <code>count(*)</code> skips nothing.
