---
title: Building in steps, and views
goal: Break a hard question into named steps, and say what each row means.
min: 24
needs: sql/subqueries
---
This query is correct. Try to say what it returns before reading on.

```sql
select rep, total
from (select rep, sum(amount) as total
      from sales group by rep) t
where total > (select avg(total)
               from (select sum(amount) as total
                     from sales group by rep) u);
```

It finds the sales reps whose total beats the average total. You had to start in the middle and work outward, and the same subquery is written twice. Here's the same question with each step named.

@walk sql Above-average reps in three steps
== code
with totals as (
  select rep, sum(amount) as total
  from sales
  group by rep
),
average as (
  select avg(total) as mean from totals
)
select rep, total
from totals, average
where total > mean;
== step
| row sales: A 100 | A 200 | B 50 | C 400 | C 10
The stored table. One row is one sale.
== step 1 2 3 4
| row totals: A 300 | B 50 | C 410
**Step `totals`.** One row is one rep. Five sales became three rows.
== step 6 7 8
| row average: 253.33
| ask: average reads from totals. What is it the average of? :: the three reps' totals | the five sales | the largest total of each rep
**Step `average`** uses the step above it by name. It has one row, the mean of 300, 50 and 410.
== step 9 10 11
| row result: A 300 | C 410
The final query. `from totals, average` pairs every rep with the one average row, so each row can see `mean`. B's 50 is below it.
@end

A step written this way is a **common table expression**, or **CTE**. It gives a name to the result of a query, so later parts can use it like a table.

@rule How `with` works
1. Start with `with`, once. Then `name as ( query )`, and more of them separated by **commas**.
2. A step may use the tables and every step written **before** it. SQLite also tolerates a name defined further down, PostgreSQL doesn't, so always define first.
3. The final query comes after the last bracket, with no comma in between.
4. The names exist for **that one statement**. After the semicolon they're gone.
@end

@why Why name the steps
A nested query has to be read inside out, and the reader must hold every outer layer in their head while working on the inner one. Named steps can be read from the top, each one finished before the next begins. A step can also be used twice without being written twice.

The names cost a few extra lines. For a two-line question a subquery is shorter, and that's fine.
@end

## Write down what one row means

Before writing a step, finish this sentence: "one row of this step is one ...". One rep. One customer and day. One order, with its total.

Most wrong answers in long queries come from a step whose row isn't what its author thought. The method also tells you what to group by: if a row is one customer per month, you group by customer and month.

To check a step, **select from it**. Replace the final query with `select * from totals`, run it, and count the rows against your sentence.

@order sql Put these lines in order: cities that sold more than 100 in total
== lines
with sales(city, amount) as (values ('Pune', 90), ('Agra', 70), ('Pune', 40)),
totals as (select city, sum(amount) as total from sales group by city),
big as (select city from totals where total > 100)
select city from big;
== extra
with big as (select city from totals where total > 100)
where total > 100;
== output
Pune
== why
The first line makes a small table out of a list of rows, which is a handy way to try things. `sales(city, amount)` names its columns. Then `totals` comes before `big`, because `big` reads it. The commas settle it too: every step but the last is followed by one.
@end

## The latest row per group

"Show each customer's most recent order" comes up all the time. `group by` can give you the latest day per customer, but the amount on that day is a different column of a particular row. So do it in two steps: find the day, then join back to fetch the whole row.

@code sql Latest order per customer
From `orders(id, customer, day, amount)`, show each customer's most recent order: `customer`, `day`, `amount`. If a customer has several orders on their latest day, show all of them. Sort by customer, then id.
== seed
create table orders(id integer primary key, customer text, day text, amount integer);
insert into orders values (1,'Asha','2026-01-05',10),(2,'Asha','2026-02-01',7),(3,'Ben','2026-01-09',99),(4,'Ben','2026-01-09',5),(5,'Ben','2025-12-30',40);
== seed2
create table orders(id integer primary key, customer text, day text, amount integer);
insert into orders values (9,'Z','2026-03-01',3),(2,'Z','2025-03-01',8),(3,'Y','2024-01-01',1),(4,'X','2026-03-01',6);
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
join latest l on l.customer = o.customer and l.day = o.day
order by o.customer, o.id;
== ordered
== wrong
select customer, max(day), max(amount) from orders group by customer order by customer;
== wrong
with latest as (select customer, max(day) as day from orders group by customer) select o.customer, o.day, o.amount from orders o join latest l on l.day = o.day order by o.customer, o.id;
== hint
Step one, one row per customer: their latest day.
== hint
Join `orders` to that step on **both** the customer and the day.
== why
`max(day), max(amount)` builds a row that may never have existed: the latest day with the largest amount from any day. Joining on the day alone lets one customer's latest day pull in another customer's order. Ties come out naturally, since both rows match.
@end

## Views: a query with a name that stays

A CTE lasts for one statement. If many queries need the same step, save it as a **view**.

```sql
create view paid_orders as
  select id, customer, amount from orders where status = 'paid';

select sum(amount) from paid_orders;
```

A view stores the **query**, not its rows. Each time you select from it, the query runs again on the data as it is now. `drop view paid_orders` removes the name and no data.

@predict sql The row is added after the view is made
create table stock(item text, qty integer);
insert into stock values ('nails', 0), ('glue', 4);
create view sold_out as select item from stock where qty = 0;
insert into stock values ('tape', 0);
select item from sold_out order by item;
== options
nails
nails\ntape
glue\nnails\ntape
== output
nails
tape
== why
`tape` didn't exist when the view was created. The view kept the question, not the answer, so the question is asked again at the last line.
@end

@code sql Make a view
Create a view named `spend` with one row per customer who has at least one paid order: `customer` and their paid total as `total`. Rows with other statuses don't count.
== seed
create table orders(id integer primary key, customer text, amount integer, status text);
insert into orders values (1,'Asha',500,'paid'),(2,'Asha',300,'refunded'),(3,'Ben',200,'paid'),(4,'Chen',900,'open');
== seed2
create table orders(id integer primary key, customer text, amount integer, status text);
insert into orders values (1,'P',5,'paid'),(2,'P',6,'paid'),(3,'Q',7,'open');
== starter
select customer, amount
from orders
where status = 'paid';
== solution
create view spend as
select customer, sum(amount) as total
from orders
where status = 'paid'
group by customer;
== tests
insert into orders(customer, amount, status) values ('New', 50, 'paid');
select customer, total from spend;
== wrong
create table spend as select customer, sum(amount) as total from orders where status = 'paid' group by customer;
== wrong
create view spend as select customer, sum(amount) as total from orders group by customer;
== hint
`create view spend as` goes in front of an ordinary select.
== why
After your statement, the check adds a new paid order and then reads `spend`. A view shows it. A table made with `create table ... as select` is a copy taken once, so it stays out of date.
@end

@quiz A dashboard query on a view takes 8 seconds. Someone says "it's already a view, so the result is saved and it should be fast". What's true?
- The first run is slow and later runs read the saved result | A plain view keeps no result at all.
+ A view runs its query every time, so it's no faster than writing the query out | Right. It saves typing and keeps one definition, not work.
- Views are faster because the database compiles them once | What's saved is the text of the query. Its rows are computed on each use.
@end

PostgreSQL also has **materialized** views, which do store the rows and show old data until you refresh them. SQLite has no such thing.

@code sql A four-step funnel
`events(user_id, step)` records what visitors did: `visit`, `signup`, `trial`, `pay`, possibly many times each. A user counts at a step only if they also reached **every earlier step**. Return four rows, `step` and `users`, in funnel order. A step nobody reached shows 0.
== seed
create table events(user_id integer, step text);
insert into events values (1,'visit'),(1,'signup'),(1,'trial'),(1,'pay'),(2,'visit'),(2,'visit'),(2,'signup'),(3,'visit'),(4,'pay'),(5,'visit'),(5,'trial');
== seed2
create table events(user_id integer, step text);
insert into events values (1,'visit'),(1,'signup'),(1,'signup'),(2,'signup'),(2,'trial'),(3,'visit'),(3,'signup');
== starter
select step, count(*) as users
from events
group by step;
== solution
with visited as (
  select distinct user_id from events where step = 'visit'
),
signed as (
  select distinct user_id from events
  where step = 'signup' and user_id in (select user_id from visited)
),
tried as (
  select distinct user_id from events
  where step = 'trial' and user_id in (select user_id from signed)
),
paid as (
  select distinct user_id from events
  where step = 'pay' and user_id in (select user_id from tried)
)
select 'visit' as step, count(*) as users from visited
union all select 'signup', count(*) from signed
union all select 'trial', count(*) from tried
union all select 'pay', count(*) from paid;
== ordered
== wrong
select step, count(distinct user_id) from events group by step order by case step when 'visit' then 1 when 'signup' then 2 when 'trial' then 3 else 4 end;
== wrong
select step, count(*) from events group by step order by case step when 'visit' then 1 when 'signup' then 2 when 'trial' then 3 else 4 end;
== hint
Make one step per funnel stage. One row of each is one user.
== hint
The `signup` step is users with a signup who are also in the `visit` step. Each later step checks the one just before it.
== hint
Count each step in its own `select` and stack them with `union all`. `count` over an empty step gives 0, so nothing disappears.
== why
Each step filters by the step before it, so the earlier conditions carry along. Grouping by `step` counts user 4, who paid without ever visiting, and it gives no row at all for a step nobody reached.
@end

@deep Does the database build each step?
Not necessarily. The engine may **merge** a CTE into the main query, which lets it use indexes and filters as if you had written one query. Or it may **materialise** it: compute the rows once into a temporary table. The answer is the same either way.

PostgreSQL normally merges a CTE that is used once, and materialises one that's used several times. You can force the choice with `as materialized` or `as not materialized`, which SQLite accepts too.
@end

@ask
? Is a CTE a temporary table?
No. You can't insert into it, and it's gone when the statement ends. It's a name for part of one query.
? Are CTEs slower than subqueries?
Don't assume either way. Write the clearer one, and measure if it matters. The lesson on query plans shows how.
? Can a view read another view?
Yes. Keep the chain short, or a simple-looking `select` can turn out to run a very large query.
@end

@card How long does a CTE's name last? :: Until the end of the statement it belongs to.
@card What does a view store? :: The query, not its rows. It runs again each time you read it.
@card How do you get the latest row per group with a CTE? :: One step finds each group's max date. Join the table back to it on group <b>and</b> date.
