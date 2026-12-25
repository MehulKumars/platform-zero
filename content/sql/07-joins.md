---
title: Joins
goal: Combine tables without losing rows or counting them twice.
min: 12
---
Good databases store each fact once. A customer's name lives in `customers`, and each order just holds a `customer_id`. A join puts them back together.

@predict sql How many rows come back?
with customers(id, name) as (values (1, 'Asha'), (2, 'Ben')),
     orders(id, customer_id) as (values (10, 1), (11, 1))
select count(*) from customers join orders on orders.customer_id = customers.id;
== output
2
== why
One row per **matching pair**: Asha with order 10, and Asha with order 11. Ben has no orders, so a plain (inner) join drops him.
@end

- `join` keeps only rows with a match on both sides.
- `left join` keeps **every** row from the left table and fills in NULL where there's no match.

@code sql Everyone and their order count
Show every customer's `name` and number of orders, including those with none, sorted by name.
== seed
create table customers(id integer primary key, name text);
create table orders(id integer primary key, customer_id integer, amount integer);
insert into customers values (1,'Asha'),(2,'Ben'),(3,'Chen');
insert into orders values (10,1,5),(11,1,7),(12,3,1);
== seed2
create table customers(id integer primary key, name text);
create table orders(id integer primary key, customer_id integer, amount integer);
insert into customers values (1,'Q'),(2,'P');
insert into orders values (1,1,1);
== starter
select c.name, count(*) as orders
from customers c
join orders o on o.customer_id = c.id
group by c.id
order by c.name;
== solution
select c.name, count(o.id) as orders
from customers c
left join orders o on o.customer_id = c.id
group by c.id
order by c.name;
== ordered
== wrong
select c.name, count(*) as orders from customers c left join orders o on o.customer_id = c.id group by c.id order by c.name;
== hint
Ben is missing. Which join keeps rows that have no match?
== hint
Now Ben shows 1 instead of 0? `count(*)` counts his NULL-filled row. Count something from the orders table instead.
== why
`left join` with `count(o.id)` is one of the most useful pairs in SQL.
@end

@code sql Customers who never ordered
List the names of customers without a single order, using the same tables.
== seed
create table customers(id integer primary key, name text);
create table orders(id integer primary key, customer_id integer, amount integer);
insert into customers values (1,'Asha'),(2,'Ben'),(3,'Chen');
insert into orders values (10,1,5),(12,3,1);
== seed2
create table customers(id integer primary key, name text);
create table orders(id integer primary key, customer_id integer, amount integer);
insert into customers values (1,'Q'),(2,'P'),(3,'R');
insert into orders values (1,1,1),(2,null,4);
== starter
select name from customers;
== solution
select c.name
from customers c
left join orders o on o.customer_id = c.id
where o.id is null;
== wrong
select name from customers where id not in (select customer_id from orders);
== hint
After a left join, unmatched customers have NULL in every order column.
== why
`not in (select customer_id ...)` looks tidier but returns **nothing** if a single `customer_id` is NULL, because "not equal to unknown" is never true. `not exists` is safe.
@end

@quiz You join orders to `payments` and to `items`, then sum `payments.amount`. The total is far too high. Why?
- `sum` has a rounding error | Rounding never makes a total several times too large.
+ Each payment is repeated once for every item in the order | Right. This is called fan-out. Sum each table in its own subquery, then join the results.
- `join` should be `left join` | That changes which rows are kept, not how often they repeat.

@end

@code sql Avoid the double count
For each order, show `id`, the total paid and the number of items. An order can have several payments **and** several items.
== seed
create table orders(id integer primary key);
create table payments(order_id integer, amount integer);
create table items(order_id integer, sku text);
insert into orders values (1),(2);
insert into payments values (1,50),(1,50),(2,30);
insert into items values (1,'a'),(1,'b'),(1,'c'),(2,'a');
== seed2
create table orders(id integer primary key);
create table payments(order_id integer, amount integer);
create table items(order_id integer, sku text);
insert into orders values (7);
insert into payments values (7,10),(7,5);
insert into items values (7,'a'),(7,'b');
== starter
select o.id, sum(p.amount) as paid, count(i.sku) as items
from orders o
join payments p on p.order_id = o.id
join items i on i.order_id = o.id
group by o.id;
== solution
select o.id, p.paid, i.items
from orders o
join (select order_id, sum(amount) as paid from payments group by order_id) p on p.order_id = o.id
join (select order_id, count(*) as items from items group by order_id) i on i.order_id = o.id;
== wrong
select o.id, sum(distinct p.amount) as paid, count(distinct i.sku) as items from orders o join payments p on p.order_id = o.id join items i on i.order_id = o.id group by o.id;
== hint
Shrink each table to one row per order **before** joining.
== why
`sum(distinct ...)` seems to fix it until two payments happen to be the same amount. Before trusting any total, ask: "what does one row mean now?"
@end

@ask
? What about `right join` and `full join`?
A right join is a left join written backwards, so people rarely use it. A full join keeps unmatched rows from both sides, which is handy for comparing two lists.
? Does the order of tables matter?
For inner joins, not for the result. For left joins, very much: the left table is the one kept whole.
@end

@card <code>join</code> or <code>left join</code>? :: <code>join</code> keeps only matches. <code>left join</code> keeps every row of the left table, with NULLs where nothing matched.
@card What is fan-out? :: Joining two "many" tables to one row repeats values, so sums come out too high. Aggregate each table first.
