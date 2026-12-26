---
title: Joins, one pair at a time
goal: Work out the result of any inner or left join by hand.
min: 20
v: 2
---
A shop keeps two tables. `customers` has one row per person. `orders` has one row per order, and instead of repeating the person's name it holds their `id`.

@pic orders points at customers
<svg viewBox="0 0 460 152">
  <text class="code" x="82" y="26">customers</text><text class="soft" x="37" y="46">id</text><text class="soft" x="107" y="46">name</text><rect class="main" x="12" y="52" width="46" height="26" rx="5"/><text x="35" y="70.5">1</text><rect class="box" x="62" y="52" width="86" height="26" rx="5"/><text x="105" y="70.5">Asha</text><rect class="box" x="12" y="82" width="46" height="26" rx="5"/><text x="35" y="100.5">2</text><rect class="box" x="62" y="82" width="86" height="26" rx="5"/><text x="105" y="100.5">Ben</text>
  <text class="code" x="358" y="26">orders</text><text class="soft" x="328" y="46">customer_id</text><text class="soft" x="418" y="46">id</text><rect class="main" x="268" y="52" width="116" height="26" rx="5"/><text x="326" y="70.5">1</text><rect class="box" x="388" y="52" width="56" height="26" rx="5"/><text x="416" y="70.5">10</text><rect class="main" x="268" y="82" width="116" height="26" rx="5"/><text x="326" y="100.5">1</text><rect class="box" x="388" y="82" width="56" height="26" rx="5"/><text x="416" y="100.5">11</text>
  <path d="M266 65L160.0 65.0"/><path class="solid" d="M152 65L162.0 71.0L162.0 59.0z"/>
  <path d="M266 95L159.8 71.7"/><path class="solid" d="M152 70L160.5 78.0L163.1 66.3z"/>
</svg>
== alt
Both orders, 10 and 11, hold customer_id 1, which points at Asha's row. Nothing points at Ben.
@end

The owner wants each order beside the name of whoever placed it.

@predict sql Two customers, two orders. How many rows come back?
create table customers(id integer primary key, name text);
create table orders(id integer primary key, customer_id integer);
insert into customers values (1,'Asha'),(2,'Ben');
insert into orders values (10,1),(11,1);

select customers.name, orders.id
from customers
join orders on orders.customer_id = customers.id;
== options
Asha | 10\nBen | 11
Asha | 10\nAsha | 11
Asha | 10\nAsha | 11\nBen | NULL
== output
Asha | 10
Asha | 11
== why
Asha appears twice, because two orders point at her. Ben doesn't appear at all, because none does. A join doesn't walk down the customers and fetch "the" order for each. It works on **pairs** of rows.
@end

## Every pair, then keep some

A column that points at a row of another table is a **foreign key**. Here `orders.customer_id` points at `customers.id`. A **join** follows those pointers and builds wider rows from two narrower ones.

@word foreign key, foreign keys :: A column that holds the key of a row in another table, such as `orders.customer_id`.
@word ~join, joins :: Putting rows of two tables side by side, where a condition says they belong together.

The **left** table is written before the word `join`, and the **right** table after it. The condition after `on` says which pairs belong together.

@viz All nine pairs, then the ones that stay
Three customers and three orders. Watch which rows survive.
== draw
customers = [(1, "Asha"), (2, "Ben"), (3, "Chen")]
orders = [(101, 1, 500), (102, 1, 80), (103, 3, 250)]
cols = ["c.id", "c.name", "o.id", "o.customer_id", "o.amount"]
pairs = [(*c, *o) for c in customers for o in orders]
show(grid([[*c] for c in customers], col_names=["id", "name"], name="customers c"),
     grid([[*o] for o in orders], col_names=["id", "customer_id", "amount"], name="orders o"),
     note="The two tables. The query is `from customers c left join orders o on o.customer_id = c.id`. The short names `c` and `o` stand for the two tables.")
show(grid(pairs, col_names=cols, name="every pair"),
     note="**Step 1.** Each customer is put next to each order: 3 times 3 is 9 rows. Most of them are nonsense, such as Asha next to Chen's order.",
     ask=("How many of these nine pairs have o.customer_id equal to c.id?", ["3", "9", "2"]))
good = [i for i, p in enumerate(pairs) if p[0] == p[3]]
bad = [i for i in range(len(pairs)) if i not in good]
cells = lambda rows: [(r, k) for r in rows for k in range(5)]
show(grid(pairs, col_names=cols, ok=cells(good), dim=cells(bad), name="on o.customer_id = c.id"),
     note="**Step 2.** `on` is tried on every pair, one at a time. It's true for three of them. An inner join is now finished: Asha twice, Chen once, no Ben.")
@end

A table name before a column, as in `o.amount`, says which table you mean. Writing `orders o` gives the table a short alias for this query. The list of every pair from two tables is their **cross product**.

@code sql Who wrote what
Show the `title` of each book published before 1990, next to its author's `name`. Sort by title.
== seed
create table authors(id integer primary key, name text);
create table books(id integer primary key, title text, author_id integer, year integer);
insert into authors values (1,'Iyer'),(2,'Naidu'),(3,'Rao');
insert into books values (1,'Tides',2,1984),(2,'Amber',1,1975),(3,'Quarry',1,2001),(4,'Lamp',null,1960);
== seed2
create table authors(id integer primary key, name text);
create table books(id integer primary key, title text, author_id integer, year integer);
insert into authors values (7,'Das'),(8,'Sen');
insert into books values (7,'Zinc',7,1989),(8,'Moss',8,1990),(9,'Fern',8,1950);
== starter
select title, name
from books, authors;
== solution
select b.title, a.name
from books b
join authors a on a.id = b.author_id
where b.year < 1990
order by b.title;
== ordered
== wrong
select b.title, a.name from books b join authors a on a.id = b.id where b.year < 1990 order by b.title;
== wrong
select b.title, a.name from books b left join authors a on a.id = b.author_id where b.year < 1990 order by b.title;
== hint
The starter lists two tables with a comma, which gives every pair and nothing else. You want `join ... on`.
== hint
Which column of `books` points at `authors`? Compare it with the author's `id` in `on`.
== why
`Lamp` has a NULL `author_id`. `NULL = 1` is never true, so it pairs with nobody and an inner join leaves it out. A NULL key never matches, not even another NULL.
@end

## left join keeps every left row

An inner join, written `join`, drops a left row that has no match. A `left join` doesn't.

@rule What a join gives, in order
1. **Every pair** of a left row and a right row.
2. **Keep the pairs where `on` is true.** False and NULL both throw a pair away. A plain `join` stops here.
3. **Only for `left join`:** add each left row that's in **no** pair, once, with NULL in every right column.

After that, `where` filters the joined rows, and the rest of the query runs as usual.
@end

@viz Ben comes back
The same two tables, joined with `left join`.
== draw
customers = [(1, "Asha"), (2, "Ben"), (3, "Chen")]
orders = [(101, 1, 500), (102, 1, 80), (103, 3, 250)]
cols = ["c.id", "c.name", "o.id", "o.customer_id", "o.amount"]
kept = [[*c, *o] for c in customers for o in orders if o[1] == c[0]]
show(grid(kept, col_names=cols, name="pairs where on is true"), note="This is the inner join: Asha twice, Chen once. Ben is in no pair.", ask=("What does left join add?", ["one row for Ben, with NULLs", "three rows for Ben", "nothing"]))
kept.append([2, "Ben", "NULL", "NULL", "NULL"])
show(grid(kept, col_names=cols, hi=[(3, k) for k in range(5)], name="result of the left join"), note="Ben is added once, with NULL in all three order columns. There's no such order, and NULL is how the row says so.")
@end

@code sql Everyone and their order count
Show every customer's `name` and number of orders, including those with none. Sort by name.
== seed
create table customers(id integer primary key, name text);
create table orders(id integer primary key, customer_id integer, amount integer);
insert into customers values (1,'Asha'),(2,'Ben'),(3,'Chen');
insert into orders values (10,1,5),(11,1,7),(12,3,1);
== seed2
create table customers(id integer primary key, name text);
create table orders(id integer primary key, customer_id integer, amount integer);
insert into customers values (1,'Q'),(2,'P'),(3,'Q');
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
== wrong
select c.name, count(o.id) as orders from customers c left join orders o on o.customer_id = c.id group by c.name order by c.name;
== hint
Ben is missing. Which join keeps rows that have no match?
== hint
If Ben now shows 1 instead of 0: `count(*)` counts his NULL-filled row, because it is a row. Which count skips NULL?
== hint
`count(o.id)` counts only rows where an order really exists. Group by `c.id`, since two people can share a name.
== why
`count(*)` counts rows. `count(o.id)` counts values that aren't NULL, and an order's primary key is NULL only in a row added by the left join. `left join` with `count` of the right table's key is one of the most used pairs in SQL.
@end

## A condition in on, or in where

That added row decides many answers. The next two queries differ only in **where the amount test sits**.

@pic The same test in two places
<svg viewBox="0 0 460 150">
  <text class="soft" x="70" y="20">tested</text>
  <text class="code" x="70" y="54">in on</text>
  <rect class="mark" x="148" y="32" width="94" height="34" rx="7"/><text x="195" y="54">pairs</text>
  <rect class="box" x="250" y="32" width="94" height="34" rx="7"/><text x="297" y="54">add</text>
  <rect class="box" x="352" y="32" width="94" height="34" rx="7"/><text x="399" y="54">result</text>
  <text class="code" x="70" y="116">in where</text>
  <rect class="box" x="148" y="94" width="94" height="34" rx="7"/><text x="195" y="116">pairs</text>
  <rect class="box" x="250" y="94" width="94" height="34" rx="7"/><text x="297" y="116">add</text>
  <rect class="mark" x="352" y="94" width="94" height="34" rx="7"/><text x="399" y="116">test</text>
  <text class="soft" x="246" y="145">the marked step is where amount > 100 runs</text>
</svg>
== alt
In on, the amount test runs while pairs are chosen, before unmatched rows are added. In where, it runs after they are added.
@end

@predict sql Which names come out of each query?
create table customers(id integer primary key, name text);
create table orders(id integer primary key, customer_id integer, amount integer);
insert into customers values (1,'Asha'),(2,'Ben'),(3,'Chen');
insert into orders values (101,1,500),(102,1,80),(103,3,90);

select c.name, o.amount from customers c
left join orders o on o.customer_id = c.id and o.amount > 100
order by c.id;

select c.name, o.amount from customers c
left join orders o on o.customer_id = c.id
where o.amount > 100
order by c.id;
== options
Asha | 500\nBen | NULL\nChen | NULL\nAsha | 500
Asha | 500\nAsha | 500
Asha | 500\nBen | NULL\nChen | NULL\nAsha | 500\nBen | NULL\nChen | NULL
== output
Asha | 500
Ben | NULL
Chen | NULL
Asha | 500
== why
A condition in `on` decides which pairs match, and step 3 still gives every customer a row. A condition in `where` runs after step 3 and throws rows away, filled ones included.
== step 7
| row After on: Asha+500
| row After adding: Asha+500 | Ben+NULL | Chen+NULL
**First query.** `on` needs both parts to be true, so only one pair survives. Ben and Chen are in no surviving pair, so step 3 adds them. Chen's order of 90 failed the test, which leaves Chen "without a match" just like Ben.
== step 11
| row After on: Asha+500 | Asha+80 | Chen+90
| row After adding: Asha+500 | Asha+80 | Chen+90 | Ben+NULL
**Second query.** `on` only compares the two keys, so three pairs match, and Ben is added with NULL.
== step 12
| row After where: Asha+500
`where o.amount > 100` is tried on each of the four rows. 80 and 90 fail. For Ben it's `NULL > 100`, which is NULL, not true, so he goes too.
@end

So a `left join` keeps every left row **through the join**. What `where` does afterwards is another matter.

@spot sql This report should list every member, with their loans from 2026. Members with no loans in 2026 vanish. Which line does it?
== code
select m.name, l.book
from members m  ~~ members is on the left, which is right: every member must stay
left join loans l  ~~ a left join is what keeps members without loans
  on l.member_id = m.id  ~~ this pairs each loan with its own member
where l.lent_on >= '2026-01-01'  --!!
order by m.name;  ~~ sorting never removes rows
== why
For a member with no loans, `l.lent_on` is NULL after the join, and `NULL >= '2026-01-01'` isn't true. A member whose loans are all older is removed as well. Move the condition into `on`, after `and`.
@end

## One row, many matches

A row appears once per match. A customer with 4 orders becomes 4 rows, with every column of the customer repeated.

@pic One customer, several rows
<svg viewBox="0 0 460 150">
  <text class="soft" x="52" y="64">name</text><text class="soft" x="132" y="64">city</text><rect class="box" x="12" y="70" width="76" height="26" rx="5"/><text x="50" y="88.5">Asha</text><rect class="box" x="92" y="70" width="76" height="26" rx="5"/><text x="130" y="88.5">Pune</text>
  <path d="M182 83L236.0 83.0"/><path class="solid" d="M244 83L234.0 77.0L234.0 89.0z"/>
  <text class="soft" x="291" y="34">name</text><text class="soft" x="361" y="34">city</text><text class="soft" x="426" y="34">o.id</text><rect class="box" x="256" y="40" width="66" height="26" rx="5"/><text x="289" y="58.5">Asha</text><rect class="mark" x="326" y="40" width="66" height="26" rx="5"/><text x="359" y="58.5">Pune</text><rect class="box" x="396" y="40" width="56" height="26" rx="5"/><text x="424" y="58.5">10</text><rect class="box" x="256" y="70" width="66" height="26" rx="5"/><text x="289" y="88.5">Asha</text><rect class="mark" x="326" y="70" width="66" height="26" rx="5"/><text x="359" y="88.5">Pune</text><rect class="box" x="396" y="70" width="56" height="26" rx="5"/><text x="424" y="88.5">11</text><rect class="box" x="256" y="100" width="66" height="26" rx="5"/><text x="289" y="118.5">Asha</text><rect class="mark" x="326" y="100" width="66" height="26" rx="5"/><text x="359" y="118.5">Pune</text><rect class="box" x="396" y="100" width="56" height="26" rx="5"/><text x="424" y="118.5">12</text>
</svg>
== alt
One customer from Pune with three orders becomes three rows, and each row carries Pune.
@end

After a join, ask first: **what does one row stand for?** Here it's one order, not one customer.

@quiz A customer row holds `credit = 100`. The customer has 3 orders. You join customers to orders and take `sum(c.credit)`. What do you get?
- 100, because there's only one customer | The join made three rows, and each of them carries its own copy of `credit`.
+ 300, because the credit is repeated on three rows | Right. `sum` sees three rows, each with 100. Nothing remembers that they came from one stored value.
- An error, because `credit` belongs to the other table | Columns from both tables are part of each joined row, so this is allowed.
@end

### Three tables

Joins run from left to right. `a join b` makes a table of rows, and `join c` pairs **that result** with `c`, by the same steps.

@code sql Every class, even the empty ones
A gym wants one line per class: the `title` and the number of **gold** members who **attended** it (`status = 'attended'`). A class with none shows 0. Sort by title.
== seed
create table members(id integer primary key, plan text);
create table classes(id integer primary key, title text);
create table bookings(id integer primary key, class_id integer, member_id integer, status text);
insert into members values (1,'gold'),(2,'basic'),(3,'gold');
insert into classes values (1,'Yoga'),(2,'Spin'),(3,'Boxing'),(4,'Swim');
insert into bookings values (1,1,1,'attended'),(2,1,3,'attended'),(3,1,2,'attended'),(4,2,2,'attended'),(5,3,1,'cancelled');
== seed2
create table members(id integer primary key, plan text);
create table classes(id integer primary key, title text);
create table bookings(id integer primary key, class_id integer, member_id integer, status text);
insert into members values (1,'basic'),(2,'gold');
insert into classes values (1,'Row'),(2,'Lift'),(3,'Run');
insert into bookings values (1,1,1,'attended'),(2,2,2,'attended'),(3,2,2,'cancelled'),(4,1,2,'booked');
== starter
select c.title, count(*) as gold_attended
from classes c
join bookings b on b.class_id = c.id
join members m on m.id = b.member_id
where b.status = 'attended' and m.plan = 'gold'
group by c.id
order by c.title;
== solution
select c.title, count(m.id) as gold_attended
from classes c
left join bookings b on b.class_id = c.id and b.status = 'attended'
left join members m on m.id = b.member_id and m.plan = 'gold'
group by c.id
order by c.title;
== ordered
== wrong
select c.title, count(b.id) from classes c left join bookings b on b.class_id = c.id and b.status = 'attended' left join members m on m.id = b.member_id and m.plan = 'gold' group by c.id order by c.title;
== wrong
select c.title, count(m.id) from classes c left join bookings b on b.class_id = c.id left join members m on m.id = b.member_id where b.status = 'attended' and m.plan = 'gold' group by c.id order by c.title;
== wrong
select c.title, count(m.id) from classes c left join bookings b on b.class_id = c.id and b.status = 'attended' join members m on m.id = b.member_id and m.plan = 'gold' group by c.id order by c.title;
== hint
Start from the table whose rows must all survive, and keep it on the left of every join.
== hint
Both conditions remove rows if they're in `where`. Which join does each condition belong to?
== hint
Use two left joins: `status` in the first `on`, `plan` in the second. Then count the column that is NULL whenever the person isn't a gold member.
== why
After both joins there's a row for each attended booking, plus one NULL-filled row for each class without any. A basic member's booking survives the second join with NULL in the member columns, so `count(b.id)` would count it and `count(m.id)` doesn't. An inner join in the second place would throw those classes away again.
@end

@deep Does the database really build every pair?
The three steps tell you **what** the answer is. A real engine finds the same answer with far less work. With a sorted lookup list on `orders.customer_id`, called an **index**, it can take one customer and jump to their orders, without looking at any other order. Two tables of a million rows would otherwise mean a million million pairs.

The lessons on indexes and query plans show how to see which way it chose. Until then, use the pair model to predict results, and you'll be right.
@end

@ask
? Why not keep the customer's name inside each order?
A customer with 300 orders would have their city written 300 times, and missing one when they move leaves two different answers. So each fact is stored once, and rows are put together when you ask.
? Does the order of the two tables matter?
For an inner join the same pairs survive either way. For a left join it matters completely: the left table is the one whose rows are all kept.
? Is `from a, b where ...` the same as a join?
A comma gives every pair and `where` filters, so it matches an inner join. Write `join ... on` anyway: forget the condition with a comma and you silently get every pair.
? How do I know which columns to compare?
Look for the foreign key. If you compare two columns that only have the same type, such as both `id` columns, the query runs and gives confident nonsense.
? Is there a shorter way to write on?
When both tables use the same column name, `using (member_id)` means the two must be equal, and `select *` then shows that column once.
@end

@card What are the three steps of a left join? :: Every pair, keep the pairs where <code>on</code> is true, then add each unmatched left row once with NULLs on the right.
@card A condition on the right table of a left join: <code>on</code> or <code>where</code>? :: In <code>on</code>, left rows are all kept. In <code>where</code>, the rows filled with NULL fail the test and are removed.
@card After a left join, why <code>count(o.id)</code> and not <code>count(*)</code>? :: <code>count(*)</code> counts the added row too, so an empty group would show 1.
