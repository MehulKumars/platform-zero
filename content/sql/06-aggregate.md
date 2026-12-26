---
title: Counting and grouping
goal: Turn many rows into one line for each group, and filter those lines.
min: 20
v: 2
---
The owner of a delivery shop doesn't want to read every order. She wants one line: how many orders, and how much money.

@pic Three rows become one line
<svg viewBox="0 0 460 130">
  <text class="soft" x="56" y="34">city</text><text class="soft" x="136" y="34">amount</text><rect class="box" x="16" y="40" width="76" height="26" rx="5"/><text x="54" y="58.5">Pune</text><rect class="box" x="96" y="40" width="76" height="26" rx="5"/><text x="134" y="58.5">50</text><rect class="box" x="16" y="70" width="76" height="26" rx="5"/><text x="54" y="88.5">Pune</text><rect class="box" x="96" y="70" width="76" height="26" rx="5"/><text x="134" y="88.5">20</text><rect class="box" x="16" y="100" width="76" height="26" rx="5"/><text x="54" y="118.5">Delhi</text><rect class="box" x="96" y="100" width="76" height="26" rx="5"/><text x="134" y="118.5">70</text>
  <path d="M188 82L248.0 82.0"/><path class="solid" d="M256 82L246.0 76.0L246.0 88.0z"/>
  <text class="soft" x="310" y="64">orders</text><text class="soft" x="400" y="64">total</text><rect class="main" x="270" y="70" width="76" height="26" rx="5"/><text x="308" y="88.5">3</text><rect class="main" x="350" y="70" width="96" height="26" rx="5"/><text x="398" y="88.5">140</text>
</svg>
== alt
Three order rows with amounts 50, 20 and 70 turn into a single line: 3 orders, total 140.
@end

@quiz The owner's table holds three orders. She asks for one line that counts them. How many rows should the answer have?
+ One | Right. Three rows go in, and one row with a number in it comes out.
- Three, one beside each order | That would repeat every order, which is what she doesn't want to read.
- None, a count isn't a row | The answer to a query is always a table, so the count arrives as a row in it.
@end

## Many rows in, one value out

So far each row of a result came from one row of the table. An **aggregate function** takes many rows and gives back **one** value.

@word aggregate function, aggregate functions, aggregate, aggregates :: A function that takes many rows and gives one value, such as `count` or `sum`.

@rule What each aggregate does
| Function | Gives | With NULLs | Over no values |
|---|---|---|---|
| `count(*)` | how many rows | counts every row | 0 |
| `count(x)` | how many values of `x` | skips them | 0 |
| `count(distinct x)` | how many different values | skips them | 0 |
| `sum(x)` | the total | skips them | `NULL` |
| `avg(x)` | total divided by `count(x)` | skips them | `NULL` |
| `min(x)`, `max(x)` | smallest, largest | skips them | `NULL` |

"No values" means no rows, or rows where `x` is always `NULL`.
@end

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
### When there's nothing to count

With an aggregate and no grouping, you get **exactly one row**, even when no rows went in.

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

@pic No rows in, one row out
<svg viewBox="0 0 460 110">
  <rect class="dash" x="16" y="20" width="150" height="70" rx="10"/>
  <text class="soft" x="91" y="60">no rows</text>
  <path d="M176 55L236.0 55.0"/><path class="solid" d="M244 55L234.0 49.0L234.0 61.0z"/>
  <text class="soft" x="288" y="38">count</text><text class="soft" x="352" y="38">sum</text><text class="soft" x="416" y="38">max</text><rect class="main" x="256" y="44" width="60" height="26" rx="5"/><text x="286" y="62.5">0</text><rect class="main" x="320" y="44" width="60" height="26" rx="5"/><text x="350" y="62.5">NULL</text><rect class="main" x="384" y="44" width="60" height="26" rx="5"/><text x="414" y="62.5">NULL</text>
</svg>
== alt
From no rows, the result is still one row: count is 0, and sum and max are NULL.
@end

## One line for each group

`group by city` sorts the rows into piles, one pile for each city. Each aggregate is then worked out **once per pile**, and each pile becomes one row.

@word ~group, groups :: A pile of rows that share a value, such as all the orders from one city.

`where` chooses which rows go into the piles. `having` runs afterwards and chooses which **piles** to keep, so it can use aggregates.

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

With two keys, `group by city, status` makes a pile for each **pair** that occurs. Rows with `NULL` in the key form a pile of their own. If `where` leaves no rows, there are no piles and **no rows** come back.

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

A pile has many rows. So what would a plain column show?

@pic One pile, several names
<svg viewBox="0 0 460 150">
  <text class="soft" x="56" y="34">city</text><text class="soft" x="141" y="34">customer</text><text class="soft" x="221" y="34">amount</text><rect class="box" x="16" y="40" width="76" height="26" rx="5"/><text x="54" y="58.5">Pune</text><rect class="box" x="96" y="40" width="86" height="26" rx="5"/><text x="139" y="58.5">Asha</text><rect class="box" x="186" y="40" width="66" height="26" rx="5"/><text x="219" y="58.5">300</text><rect class="box" x="16" y="70" width="76" height="26" rx="5"/><text x="54" y="88.5">Pune</text><rect class="box" x="96" y="70" width="86" height="26" rx="5"/><text x="139" y="88.5">Ravi</text><rect class="box" x="186" y="70" width="66" height="26" rx="5"/><text x="219" y="88.5">400</text><rect class="box" x="16" y="100" width="76" height="26" rx="5"/><text x="54" y="118.5">Pune</text><rect class="box" x="96" y="100" width="86" height="26" rx="5"/><text x="139" y="118.5">Mina</text><rect class="box" x="186" y="100" width="66" height="26" rx="5"/><text x="219" y="118.5">200</text>
  <path d="M262 82L298.0 82.0"/><path class="solid" d="M306 82L296.0 76.0L296.0 88.0z"/>
  <text class="soft" x="339" y="64">city</text><text class="soft" x="385" y="64">who?</text><text class="soft" x="431" y="64">sum</text><rect class="main" x="316" y="70" width="42" height="26" rx="5"/><text x="337" y="88.5">Pune</text><rect class="bad" x="362" y="70" width="42" height="26" rx="5"/><text x="383" y="88.5">?</text><rect class="main" x="408" y="70" width="42" height="26" rx="5"/><text x="429" y="88.5">900</text>
</svg>
== alt
Three Pune rows with three different customers become one line. The city is Pune and the sum is 900, but there is no single customer to show.
@end

@spot sql The report should show each city's total. The customer name beside each total means nothing. Which line is the problem?
== code
select city,  ~~ the group key has one value per pile
       customer,  --!!
       sum(amount) as total  ~~ an aggregate gives one value per pile
from orders  ~~ the right table
group by city;  ~~ one row per city is what the report wants
== why
`customer` is neither a group key nor inside an aggregate. A pile for Pune holds several customers, and SQLite takes the value from whichever row it likes. PostgreSQL rejects the query.
@end

After `select`, a grouped query may use the columns you grouped by, aggregates, and things built from those two, such as `upper(city)`.

A column that is neither is called a **bare column**. SQLite takes its value from some row of the pile. PostgreSQL gives an error.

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

## Zeros that go missing

To count two kinds of order side by side, `where` won't do, because it removes rows for both counts. Put the condition **inside** the aggregate.

@see sql Two counts from the same rows
create table tickets (id integer, status text);
insert into tickets values (1,'open'),(2,'closed'),(3,'closed'),(4,'closed');
select count(*) filter (where status = 'open') as open,
       sum(case when status = 'closed' then 1 else 0 end) as closed
from tickets;
== output
1 | 3
== note
`filter (where ...)` hands an aggregate only the rows that pass. The `case` form turns each row into 1 or 0, and works in databases without `filter`.
@end

### A group needs rows to exist

Grouping only makes piles from rows it receives. A city whose orders were all removed by `where` gets no pile, so it's **missing** from the report, not listed with 0.

@pic Where the condition goes
<svg viewBox="0 0 460 140">
  <text class="code" x="112" y="20">in where</text>
  <text class="code" x="348" y="20">in filter</text>
  <rect class="box" x="50" y="32" width="124" height="34" rx="7"/><text x="112" y="54">Pune: 2</text>
  <rect class="dash" x="50" y="76" width="124" height="34" rx="7"/><text x="112" y="98">Goa: gone</text>
  <rect class="box" x="286" y="32" width="124" height="34" rx="7"/><text x="348" y="54">Pune: 2</text>
  <rect class="mark" x="286" y="76" width="124" height="34" rx="7"/><text x="348" y="98">Goa: 0</text>
  <text class="soft" x="230" y="132">Goa has orders, but none finished</text>
</svg>
== alt
With the condition in where, Goa disappears from the report. With the condition in filter, Goa stays and shows 0.
@end

Keep the rows, and move the condition into a `filter`. A city with no rows in the table at all can't appear this way. That takes a list of cities and a join, the next lesson.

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

@deep Bare columns, and count without rows
SQLite defines one case for bare columns: with a single `min` or `max` in the query, they come from the row that holds that value. PostgreSQL also allows other columns when you group by a table's primary key, which fixes them all.

SQLite has `total(x)`, which is like `sum` but gives 0 over no values. Elsewhere write `coalesce(sum(x), 0)`.
@end

@ask
? Can I use an alias in `having`?
SQLite allows `having total >= 500`. PostgreSQL doesn't, so repeat the aggregate: `having sum(amount) >= 500`.
? Is `count(1)` faster than `count(*)`?
They count the same rows. Write `count(*)`, which says what you mean.
? Can a condition go in either `where` or `having`?
If it's about a group key, such as `city <> 'Goa'`, both give the same result. Prefer `where`: the rows are dropped before any work is spent grouping them.
? Why does PostgreSQL refuse a plain column in a grouped query?
A group may hold a thousand customers, so there's no single one to show. Say which you want, with `max(customer)` or a second group key.
@end

@card <code>where</code> or <code>having</code>? :: <code>where</code> filters rows before grouping. <code>having</code> filters groups after.
@card What does <code>count(col)</code> skip that <code>count(*)</code> counts? :: Rows where col is NULL.
@card What do <code>count</code> and <code>sum</code> give over no rows? :: count gives 0, sum gives NULL.
