---
title: Subqueries, EXISTS and set operations
goal: Put a query inside a query, and combine the results of two.
min: 20
v: 2
needs: sql/more-joins, sql/nulls
---
A courier wants the parcels that are heavier than average. That's two questions in a row, and the second can't start until the first has an answer.

@pic Two questions, one after the other
<svg viewBox="0 0 460 170">
  <rect class="box" x="20" y="20" width="200" height="50" rx="8"/><text x="120" y="50">What's the average?</text>
  <path d="M222 45H266"/><path class="solid" d="M274 45l-10-6v12z"/>
  <rect class="mark" x="276" y="20" width="164" height="50" rx="8"/><text class="big" x="358" y="51">6.25</text>
  <path d="M358 72V98"/><path class="solid" d="M358 106l-6-10h12z"/>
  <rect class="main" x="100" y="108" width="340" height="50" rx="8"/><text x="270" y="138">Which parcels weigh more than it?</text>
</svg>
== alt
The first question gives one number, 6.25, and the second question uses that number.
@end

The `parcels` table holds four weights: 2, 9, 4 and 10. Your first idea might be `where kg > avg(kg)`, which fails. `where` looks at one row at a time, before anything is averaged.

@predict sql What does this print?
create table parcels(id integer primary key, kg integer);
insert into parcels values (1,2),(2,9),(3,4),(4,10);

select id from parcels
where kg > (select avg(kg) from parcels)
order by id;
== options
2\n4
1\n3
4
== output
2
4
== why
The query in brackets runs and gives one value, 6.25. The outer query then reads as `where kg > 6.25`. You can't write `where kg > avg(kg)`, because `where` looks at one row at a time, before anything is averaged.
== step 5
| inner = 6.25
The inner query is complete on its own. It averages all four weights: 25 divided by 4.
== step 5
| row kept: 2 | 4
Now each row is tested against that number. 9 and 10 pass, 2 and 4 don't.
@end

## A query where a value goes

A query inside another is a **subquery**. It always sits in brackets.

@word subquery, subqueries :: A query written in brackets inside another query, such as `(select avg(kg) from parcels)`.

@anatomy sql The parcel query, taken apart
select id from parcels
where kg > (select avg(kg) from parcels);
== part select id from parcels :: Outer query | It tests each parcel.
== part (select avg(kg) from parcels) :: Subquery | It gives back one number.
@end

### What it may give back

A result is a table, so it can be one cell, one column or several columns and rows. Where you put the subquery decides which of these is allowed.

@rule Where a subquery can stand
| Place | Example | It may give |
|---|---|---|
| where one value goes | `kg > (select avg(kg) ...)` | one column, at most one row |
| after `in` | `id in (select parcel_id ...)` | one column, any number of rows |
| where a table goes | `from (select ...) t` | any columns and rows |
| after `exists` | `exists (select ...)` | anything: only "is there a row?" counts |
@end

### One value, or trouble

The first kind is a **scalar** subquery. If it finds no row, its value is NULL.

If it finds two or more rows, PostgreSQL stops with an error, while SQLite silently takes the first. Use an aggregate, or filter on a unique column, so it can't happen.

@code sql Above the average price
Show each product that costs more than the average: its `name`, and how much more as `above`. Sort by name.
== seed
create table products(id integer primary key, name text, price integer);
insert into products values (1,'mug',200),(2,'lamp',900),(3,'pen',20),(4,'desk',4000);
== seed2
create table products(id integer primary key, name text, price integer);
insert into products values (1,'a',10),(2,'b',20),(3,'c',60),(4,'d',null);
== starter
select name, price - avg(price) as above
from products;
== solution
select name, price - (select avg(price) from products) as above
from products
where price > (select avg(price) from products)
order by name;
== ordered
== wrong
select name, price - avg(price) as above from products group by name having price > avg(price) order by name;
== hint
The average is a question about the whole table. Ask it in brackets.
== hint
You need it twice: once in `where` to pick rows, once in `select` to subtract.
== why
A scalar subquery can stand wherever a number can, in `select` as well as `where`. Grouping by name can't work: each group is one product, so its average is its own price.
@end

## A subquery that looks outward

So far the inner query could run by itself. A **correlated** subquery mentions a column of the outer row, so its answer can differ from row to row.

"Which riders earn more than the average **in their own city**?"

| name | city | pay |
|---|---|---|
| Ravi | Pune | 10 |
| Sia | Pune | 30 |
| Tom | Agra | 8 |

@walk sql One inner run per outer row
== code
select name from riders r
where pay > (select avg(pay) from riders x
             where x.city = r.city);
== step
| row riders: Ravi Pune 10 | Sia Pune 30 | Tom Agra 8
| row result:
Two aliases, `r` for the row being tested and `x` for the rows being averaged, although both are the same table.
== step 1
| r = Ravi, Pune, 10
Take the first outer row.
== step 2 3
| inner = 20
Run the inner query with `r.city` standing for `'Pune'`. It averages 10 and 30. Ravi's 10 isn't above 20, so he's out.
== step 1
| r = Sia, Pune, 30
| row result: Sia
Next row. The inner query gives 20 again, and 30 passes.
== step 2 3
| r = Tom, Agra, 8
| inner = 8
| ask: Is Tom kept? :: No, 8 is not above 8 | Yes, he is the only one in Agra | Yes, 8 is above the Pune average minus 20
Now the inner query averages Agra only. Tom's pay equals that average, and `>` needs more.
@end

"Once per outer row" is what it means. The engine is free to get the same answers in a cheaper way, such as working out each city's average once.

## Is there a row at all?

`exists (subquery)` is true if the subquery returns at least one row, and false if it returns none. The values don't matter, so people write `select 1`.

`not exists` is the opposite. Both are only ever true or false, never NULL.

@pic Why NOT IN can go silent
<svg viewBox="0 0 460 210">
  <text class="soft" x="230" y="20">products 1 and 2, sales of product 1 and of NULL</text>
  <text class="code" x="120" y="54">2 not in (1, NULL)</text>
  <rect class="box" x="30" y="66" width="180" height="34" rx="7"/><text class="code" x="120" y="88">2 &lt;&gt; 1: true</text>
  <rect class="bad" x="30" y="108" width="180" height="34" rx="7"/><text class="code" x="120" y="130">2 &lt;&gt; NULL: NULL</text>
  <text x="120" y="172">together: NULL</text><text class="soft" x="120" y="196">product 2 is dropped</text>
  <text class="code" x="345" y="54">not exists</text>
  <rect class="box" x="255" y="66" width="180" height="76" rx="7"/><text x="345" y="98">any sale with</text><text x="345" y="120">product_id = 2?</text>
  <text x="345" y="172">no row: true</text><text class="soft" x="345" y="196">product 2 is kept</text>
</svg>
== alt
NOT IN compares 2 with every value, including NULL, and ends up unknown. NOT EXISTS looks for a matching row, finds none and is true.
@end

@predict sql One sale was recorded without a product. What do the two counts give?
create table products(id integer);
create table sales(product_id integer);
insert into products values (1),(2);
insert into sales values (1),(null);

select count(*) from products
where id not in (select product_id from sales);

select count(*) from products p
where not exists (select 1 from sales s where s.product_id = p.id);
== options
1\n1
0\n1
1\n2
== output
0
1
== why
`2 not in (1, NULL)` means `2 <> 1 and 2 <> NULL`, which is `true and NULL`, which is NULL. So nothing is kept. `not exists` searches for a sale of product 2, finds no row, and is simply true. This is why `not exists` is the safe way to say "there is none".
@end

@why Why a query can go where a table goes
Every query takes tables in and gives a table out. Because the output is the same kind of thing as the input, it can be fed straight into another query, to any depth. SQL doesn't need a separate way to "save a step and use it later" to answer a two-step question.

The cost is in reading. You have to start at the innermost bracket and work out, which gets tiring at three levels. The next lesson gives the steps names.
@end

## Every one of them

SQL has `exists` ("at least one") but no "for all". You turn the sentence around. "Every item is in stock" becomes "there is **no** item that is **not** in stock".

@quiz Which condition on an order `o` means "every item is in stock"?
- `exists (select 1 from items i where i.order_id = o.id and i.in_stock = 1)` | That's "at least one item is in stock".
+ `not exists (select 1 from items i where i.order_id = o.id and i.in_stock = 0)` | Right. You search for a counterexample and require that there is none. Note that an order with no items passes too.
- `not exists (select 1 from items i where i.order_id = o.id and i.in_stock = 1)` | That's "no item is in stock".
@end

### Two turns, two subqueries

"Who bought every tea?" turns into: keep a customer if there is **no** tea that they have **not** bought.

@pic Look for the gap
<svg viewBox="0 0 460 150">
  <text class="soft" x="220" y="24">Assam</text><text class="soft" x="330" y="24">Oolong</text>
  <text x="80" y="62">Asha</text><rect class="good" x="170" y="40" width="100" height="34" rx="7"/><text x="220" y="62">bought</text><rect class="good" x="280" y="40" width="100" height="34" rx="7"/><text x="330" y="62">bought</text>
  <text x="80" y="102">Ben</text><rect class="good" x="170" y="80" width="100" height="34" rx="7"/><text x="220" y="102">bought</text><rect class="bad" x="280" y="80" width="100" height="34" rx="7"/><text x="330" y="102">gap</text>
  <text class="soft" x="230" y="140">one gap is enough to drop a customer</text>
</svg>
== alt
Asha has bought both teas, so there's no gap and she is kept. Ben never bought the second one, so he is dropped.
@end

@code sql Customers who bought every tea
Show the `name` of each customer who has bought **every** product of kind `tea`, sorted by name. A customer may buy the same product many times, and some sales have no product recorded.
== seed
create table customers(id integer primary key, name text);
create table products(id integer primary key, kind text);
create table sales(customer_id integer, product_id integer);
insert into customers values (1,'Asha'),(2,'Ben'),(3,'Chen'),(4,'Devi');
insert into products values (10,'tea'),(11,'tea'),(12,'cup');
insert into sales values (1,10),(1,11),(2,10),(2,10),(2,12),(3,11),(3,10),(3,null),(4,12),(4,11);
== seed2
create table customers(id integer primary key, name text);
create table products(id integer primary key, kind text);
create table sales(customer_id integer, product_id integer);
insert into customers values (1,'Q'),(2,'P'),(3,'R');
insert into products values (1,'tea'),(2,'tea'),(3,'tea'),(4,'cup');
insert into sales values (1,1),(1,2),(1,4),(2,3),(2,2),(2,1),(3,1),(3,1),(3,1),(3,null);
== starter
select name from customers;
== solution
select c.name
from customers c
where not exists (
  select 1 from products p
  where p.kind = 'tea'
    and not exists (
      select 1 from sales s
      where s.customer_id = c.id and s.product_id = p.id
    )
)
order by c.name;
== ordered
== wrong
select c.name from customers c join sales s on s.customer_id = c.id join products p on p.id = s.product_id where p.kind = 'tea' group by c.id having count(*) = (select count(*) from products where kind = 'tea') order by c.name;
== wrong
select c.name from customers c where exists (select 1 from sales s join products p on p.id = s.product_id where s.customer_id = c.id and p.kind = 'tea') order by c.name;
== hint
Say it as a negative: there's no tea that this customer has not bought.
== hint
That's a `not exists` over teas, and inside it a `not exists` over this customer's sales of that tea.
== hint
The innermost query mentions both `c.id` and `p.id`. It asks: did this customer ever buy this tea?
== why
Read it outward: keep a customer if you can't find a tea for which you can't find a sale. Counting also works if you count **different** teas, with `count(distinct p.id)`. With `count(*)`, buying one tea twice looks like buying two teas. If there were no teas at all, every customer would pass, since there'd be no counterexample.
@end

## Stacking two results

The other way to use two queries is to put one result under, or against, the other.

@pic Two lists, three regions
<svg viewBox="0 0 460 170">
  <rect class="box" x="20" y="44" width="140" height="60" rx="8"/><text x="90" y="80">only old</text>
  <rect class="mark" x="160" y="44" width="140" height="60" rx="8"/><text x="230" y="80">both</text>
  <rect class="box" x="300" y="44" width="140" height="60" rx="8"/><text x="370" y="80">only new</text>
  <path class="open" d="M20 34V26H300V34"/><text class="code" x="160" y="18">old_list</text>
  <path class="open" d="M160 114V122H440V114"/><text class="code" x="300" y="142">new_list</text>
  <text class="soft" x="230" y="164">intersect is the middle, except is one end</text>
</svg>
== alt
Old and new overlap. The overlap is what intersect returns, and each except returns one of the two ends.
@end

@rule Set operations
| Written | Keeps |
|---|---|
| `union all` | every row of both, duplicates included |
| `union` | rows of either, each once |
| `intersect` | rows that are in both, each once |
| `except` | rows of the first that aren't in the second, each once |

Both sides need the same **number** of columns, matched by position. Column names come from the first query. One `order by` goes at the very end and sorts the whole result. In all of these, two NULLs count as the same value.
@end

SQLite applies a chain of them **left to right**. PostgreSQL does `intersect` before the others, so the same text can mean two things. When you mix them, put each pair in its own subquery and the question disappears.

@spot sql This should give total takings from both tills, and it comes out too low. Which line is wrong?
== code
select sum(amount) from (
  select amount from front_till  ~~ reads every sale at the front
  union  --!!
  select amount from back_till  ~~ reads every sale at the back
) t;  ~~ a subquery in from needs brackets and may have an alias
== why
`union` removes duplicate rows, and here a row is only an amount. Two separate sales of 50 are two equal rows, so one disappears. `union all` keeps them. Use `union` only when you really mean "each value once".
@end

### Mixing two of them

@code sql In one list but not the other
`old_list(email)` and `new_list(email)` should match. Show every address that's in **exactly one** of them, with a second column `side` that holds `only old` or `only new`. Sort by email.
== seed
create table old_list(email text);
create table new_list(email text);
insert into old_list values ('a@x'),('b@x'),('c@x'),('c@x');
insert into new_list values ('b@x'),('d@x');
== seed2
create table old_list(email text);
create table new_list(email text);
insert into old_list values ('m@y'),('n@y');
insert into new_list values ('n@y'),('o@y'),('p@y'),('p@y');
== starter
select email, 'only old' as side from old_list
except
select email, 'only new' from new_list;
== solution
select email, 'only old' as side
from (select email from old_list except select email from new_list) a
union all
select email, 'only new'
from (select email from new_list except select email from old_list) b
order by email;
== ordered
== wrong
select email, 'only old' as side from old_list except select email, 'only new' from new_list order by email;
== wrong
select email, 'only old' as side from old_list where email not in (select email from new_list) union all select email, 'only new' from new_list where email not in (select email from old_list) order by email;
== hint
Find one direction first: in old, except those in new. Then the other direction.
== hint
`a except b union all b except a` is read left to right and goes wrong. Wrap each `except` in its own subquery in `from`.
== hint
Add the label outside the subquery, so it doesn't take part in the comparison.
== why
If the label is inside the `except`, `('b@x','only old')` and `('b@x','only new')` are different rows, so nothing is removed. Writing it with `not in` instead lists `c@x` twice, because `not in` keeps duplicates and `except` doesn't.
@end

@deep ANY and ALL
PostgreSQL also lets you write `price > all (select price from ...)` and `= any (...)`. SQLite has neither. `= any` means the same as `in`, and "greater than all" can be written as `not exists` of a row that's at least as big.
@end

@ask
? Subquery or join: which should I write?
Use a join when you need columns from both tables. Use `exists` when you only need to know whether a match is there, because it can't repeat your rows.
? What does `in` do with an empty list?
`x in` an empty result is false, and `x not in` it is true, even if `x` is NULL. The NULL trouble comes from a NULL **inside** the list.
? Can a subquery in `from` use a column of the table listed beside it?
Not in SQLite. PostgreSQL can, if you write the word `lateral` before it. Correlated subqueries in `where` and `select` work in both.
@end

@card Why prefer <code>not exists</code> to <code>not in</code> with a subquery? :: One NULL in the list makes <code>not in</code> never true. <code>not exists</code> only asks whether a row is found.
@card How do you say "for all" in SQL? :: <code>not exists</code> a counterexample.
@card <code>union</code> or <code>union all</code> when adding up two lists of amounts? :: <code>union all</code>. <code>union</code> drops equal rows, so real repeats are lost.
