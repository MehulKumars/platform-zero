---
title: Asking a table a question
goal: Filter, sort and limit rows, and avoid the NULL trap.
min: 9
---
A database table is a grid: each row is one thing, each column one fact about it. SQL lets you describe the rows you want, and the database works out how to fetch them.

@code sql Orders worth a call
From `orders(id, customer, city, amount, paid)`, show `customer` and `amount` for unpaid orders over 500, largest first.
== seed
create table orders(id integer primary key, customer text, city text, amount integer, paid integer);
insert into orders values (1,'Asha','Pune',900,0),(2,'Ben','Delhi',300,0),(3,'Chen','Pune',1200,1),(4,'Dev','Kochi',650,0),(5,'Esha','Delhi',500,0);
== seed2
create table orders(id integer primary key, customer text, city text, amount integer, paid integer);
insert into orders values (1,'X','A',501,0),(2,'Y','B',9000,1),(3,'Z','C',700,0);
== starter
select * from orders;
== solution
select customer, amount
from orders
where paid = 0 and amount > 500
order by amount desc;
== ordered
== wrong
select customer, amount from orders where paid = 0 and amount >= 500 order by amount desc;
== wrong
select customer, amount from orders where paid = 0 and amount > 500 order by amount;
== hint
Name the columns after `select`, and put your conditions in `where`, joined with `and`.
== hint
`order by amount desc` sorts from high to low.
== why
Your query also runs on a second, hidden table. Typing the expected answer by hand won't pass.
@end

You write a query in one order, and the database thinks in another:

| Step | Clause | Does |
|---|---|---|
| 1 | `from` | picks the table |
| 2 | `where` | drops rows |
| 3 | `select` | picks columns |
| 4 | `order by` | sorts |
| 5 | `limit` | keeps the first few |

That's why you can't use a name you made up in `select` inside `where` in most databases: `where` happens first.

@quiz A table has 10 people. `age > 30` matches 4 and `age <= 30` matches 4. Where are the other two?
- That can't happen | It can, and it catches professionals too.
+ Their age is `NULL`, meaning unknown | Right. Comparing with NULL gives NULL, which counts as "not true", so those rows fail **both** tests.
- They're exactly 30 | Those are covered by `<=`.

@end

`NULL` means "we don't know". Even `NULL = NULL` isn't true. Ask with `is null`, and fill gaps with `coalesce(phone, 'none')`.

@code sql Who has no phone?
From `people(name, phone)`, list the names of everyone without a phone number, alphabetically. Some are `NULL` and some are empty text.
== seed
create table people(name text, phone text);
insert into people values ('Zed',null),('Amy','123'),('Bob',''),('Cat',null);
== seed2
create table people(name text, phone text);
insert into people values ('P',''),('Q','9'),('O',null);
== starter
select name from people where phone = null;
== solution
select name from people where phone is null or phone = '' order by name;
== ordered
== wrong
select name from people where phone is null order by name;
== hint
`= null` is never true. Use `is null`.
== hint
Two different kinds of "missing" need two conditions joined with `or`.
== why
Real data is full of this. Always look for `NULL`, empty text, and creative ones like `'N/A'` and `'-'`.
@end

@predict sql
select 5 / 2, 5 / 2.0, null + 1;
== output
2 | 2.5 | NULL
== why
In SQLite and PostgreSQL, dividing whole numbers drops the remainder (MySQL gives 2.5). Anything combined with NULL becomes NULL: an unknown plus one is still unknown.
@end

@ask
? Do capitals matter?
Not for keywords. `SELECT` and `select` are the same. Text values do matter: `'Pune'` and `'pune'` differ in most databases.
? Which database is this?
SQLite, running in your browser. What you learn carries over to PostgreSQL and MySQL. I'll point out differences that matter.
? Is `select *` bad?
It's fine for exploring. In an application, name your columns, so a new column doesn't slow you down or break something.
@end

@card Why does <code>where phone = null</code> find nothing? :: Comparing with NULL gives NULL, never true. Use <code>is null</code>.
@card In what order do these run: select, where, from, order by? :: from, where, select, order by.
