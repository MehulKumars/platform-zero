---
title: Joins, one pair at a time
goal: Work out the result of any inner or left join by hand.
min: 24
---
A shop keeps two tables. `customers` has one row per person. `orders` has one row per order, and instead of repeating the person's name it holds their id. Guess what comes back when you put them together.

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

An **id** that points at a row in another table is called a **foreign key**. Here `orders.customer_id` points at `customers.id`, the primary key. A **join** follows those pointers and builds wider rows out of two narrower ones.

@why Why not keep the name inside each order?
If every order carried the customer's name and city, a customer with 300 orders would have their city written 300 times. When they move, you'd have to change all 300, and missing one leaves the database saying two different things.

So each fact is stored once, and the rows are put back together at the moment you ask. The price is that almost every real question needs a join. In return you can join the same stored facts in ways nobody planned when the tables were made.
@end

## The three steps

@rule What a join gives, in order
1. **Every pair.** Put each row of the left table next to each row of the right table. 3 rows and 3 rows give 9 pairs. This is the **cross product**.
2. **Keep the pairs where `on` is true.** False and NULL both mean the pair is thrown away. A plain `join` (also written `inner join`) stops here.
3. **Only for `left join`:** take each left row that survived in **no** pair, and add it once, with NULL in every column of the right table.

After the join is finished, `where` filters the rows it produced, and then everything else runs as usual.
@end

The **left** table is the one written before the word `join`. The **right** table is the one written after it.

@viz All nine pairs, then the ones that stay
Three customers and three orders. Watch which rows survive, and what happens to Ben.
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
kept = [list(pairs[i]) for i in good]
for c in customers:
    if not any(p[0] == c[0] for p in kept):
        kept.append([*c, "NULL", "NULL", "NULL"])
show(grid(kept, col_names=cols, hi=cells([len(kept) - 1]), name="result of the left join"),
     note="**Step 3.** Ben is in no surviving pair, so `left join` adds him once, with NULL for all three order columns. There's no such order. NULL is how the row says so.")
@end

A table name written in front of a column, as in `o.amount`, says which table you mean. You need it whenever both tables have a column with that name, such as `id`. Writing `orders o` gives the table a short name, called an **alias**, for this one query.

The new row from step 3 decides many answers. Try the next one carefully: the two queries differ only in **where the amount condition sits**.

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
A condition in `on` decides which pairs match, and step 3 still gives every customer a row. A condition in `where` runs after step 3 and throws rows away, padded ones included.
== step 7
| row After on: Asha+500
| row After padding: Asha+500 | Ben+NULL | Chen+NULL
**First query.** `on` needs both parts to be true, so only one pair survives. Ben and Chen are in no surviving pair, so step 3 adds them. Chen's order of 90 failed the test, which leaves Chen "without a match" just like Ben.
== step 11
| row After on: Asha+500 | Asha+80 | Chen+90
| row After padding: Asha+500 | Asha+80 | Chen+90 | Ben+NULL
**Second query.** `on` only compares ids, so three pairs match, and Ben is padded in.
== step 12
| row After where: Asha+500
`where o.amount > 100` is tried on each of the four rows. 80 and 90 fail. For Ben it's `NULL > 100`, which is NULL, not true, so he goes too.
@end

So a `left join` keeps every left row **through the join**. It promises nothing about what `where` does afterwards.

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

`using (column)` is a shorter `on` for when both tables give the column the **same name**: `join loans using (member_id)` means the two `member_id` columns must be equal, and `select *` then shows that column once.

## Several joins, and many matches

With three tables, the joins run from left to right. `a join b` makes a table of rows, and `join c` pairs **that result** with `c`, by the same three steps.

Each row can match many rows on the other side, and it appears once per match. A customer with 4 orders becomes 4 rows. Any column of the customer is now repeated 4 times, so after a join, ask first: **what does one row stand for?** Here it stands for one order, not one customer.

@quiz A customer row holds `credit = 100`. The customer has 3 orders. You join customers to orders and take `sum(c.credit)`. What do you get?
- 100, because there's only one customer | The join made three rows, and each of them carries its own copy of `credit`.
+ 300, because the credit is repeated on three rows | Right. `sum` sees three rows, each with 100. Nothing remembers that they came from one stored value.
- An error, because `credit` belongs to the other table | Columns from both tables are part of each joined row, so this is allowed.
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
If Ben now shows 1 instead of 0: `count(*)` counts his padded row, because it is a row. Which count skips NULL?
== hint
`count(o.id)` counts only rows where an order really exists. Group by `c.id`, since two people can share a name.
== why
`count(*)` counts rows. `count(o.id)` counts values that aren't NULL, and an order's primary key is NULL only in a padded row. `left join` with `count` of the right table's key is one of the most used pairs in SQL.
@end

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
After both joins there's a row for each attended booking, plus one padded row for each class without any. A basic member's booking survives the second join with NULL in the member columns, so `count(b.id)` would count it and `count(m.id)` doesn't. An inner join in the second place would throw the padded classes away again.
@end

@deep Does the database really build every pair?
The three steps tell you **what** the answer is. A real engine finds the same answer with far less work. With an index on `orders.customer_id`, for example, it can take one customer and jump to their orders, without looking at any other order. Two tables of a million rows would otherwise mean a million million pairs.

The lessons on indexes and query plans show how to see which way it chose. Until then, use the pair model to predict results, and you'll be right.
@end

@ask
? Does the order of the two tables matter?
For an inner join the same pairs survive either way, so the rows are the same. For a left join it matters completely: the left table is the one whose rows are all kept.
? Is `from a, b where ...` the same as a join?
A comma gives every pair, and `where` then filters, so it matches an inner join. Write `join ... on` anyway: if you forget the condition with a comma you silently get every pair, and there's no way to write a left join that way.
? How do I know which columns to compare?
Look for the foreign key: the column in one table that holds ids from the other. If you compare two columns that merely have the same type, such as both `id` columns, the query runs and gives confident nonsense.
@end

@card What are the three steps of a left join? :: Every pair, keep the pairs where <code>on</code> is true, then add each unmatched left row once with NULLs on the right.
@card A condition on the right table of a left join: <code>on</code> or <code>where</code>? :: In <code>on</code>, left rows are all kept. In <code>where</code>, padded rows fail the test and are removed.
@card After a left join, why <code>count(o.id)</code> and not <code>count(*)</code>? :: <code>count(*)</code> counts the padded row too, so an empty group would show 1.
