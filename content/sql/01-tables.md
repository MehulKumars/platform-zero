---
title: Data lives in tables
goal: Say what a row, column, type and key are, and make a table of your own.
min: 24
---
A bike rental shop keeps its records as notes on a phone:

```
Mon  Asha took bike 3 (red city bike, 80 an hour), 2 hrs, paid. ph 98111
Tue  Ben, bike 5, the blue one, 3h, OWES
Tue  asha again (new no. 98222) bike 3 red, 1hr, paid 80
```

@quiz Which of these questions is hard for a program to answer from the notes? Choose all.
+ What is Asha's phone number? | There are two numbers, and nothing says which one is current. The note keeps a copy of the number on every visit, so the copies can disagree.
+ Who still owes money? | One line says `OWES`, another says `paid`, and tomorrow someone will write `not yet`. A program would have to guess what every spelling means.
+ How many hours was bike 3 out? | The hours are written as `2 hrs`, `3h` and `1hr`, buried in the middle of a sentence.
- None of them, a person can read all three | A person can, for three lines. The trouble starts at three thousand, when a program has to do the reading.
@end

A **database** is a program that stores data and answers questions about it. To answer them, it needs the data in a fixed shape.

## A table is that fixed shape

A **table** has a name and a set of named **columns**. The data goes in **rows**, and each row has exactly one value for each column.

| id | model | colour | rate_paise |
|---|---|---|---|
| 3 | city | red | 8000 |
| 5 | road | blue | 12000 |

This table is called `bikes`. Each row is **one bike**, and each column is one fact about a bike. `rate_paise` is the price of an hour, counted in paise (100 paise make a rupee), for a reason you'll meet below.

The `id` column has a special job. No two bikes share a value in it, so `3` names one bike and no other, even if the shop buys a second red city bike. A column with that job is the table's **primary key**.

Rows have **no order**. The table is a collection of rows, and "the second row" has no fixed meaning. If order matters, for example the order of rentals in time, that time has to be written in a column.

@walk text Turning the notes into tables
== step
| row note: Asha | 98111 | bike 3 | red city | 80 an hour | 2 hrs | paid
Read one line of the note and list the separate facts in it. Seven facts are packed into one sentence.
== step
| row a rental: who took it | which bike | how many hours | paid or not
| row a bike: model | colour | price per hour
| row a person: name | phone
| ask: How many different kinds of thing are in that one line? :: three: a rental, a bike and a person | one: the line is one thing | seven, one for each fact
Sort the facts by what they're **about**. The colour is about the bike, whoever rents it. The phone number is about Asha, whichever bike she takes.
== step
| row bikes: 3, city, red, 8000 | 5, road, blue, 12000
Each kind of thing gets its own table, one row per thing. The bike's colour and price are now written **once**, however many times it goes out.
== step
| row people: 1, Asha, 98222 | 2, Ben, NULL
People get a table too. Asha has one row, so a new phone number replaces the old one and there is nothing left to contradict it. We don't know Ben's number, and `NULL` is how a table says that.
== step
| row rentals: 101, person 1, bike 3, 2 hours, paid | 102, person 2, bike 5, 3 hours, not paid | 103, person 1, bike 3, 1 hour, paid
A rental is one row that points at a person and a bike by their keys. You'll learn to put these tables back together in the lesson on joins.
@end

A single spreadsheet or text file runs into three problems that this design avoids:

- **Repetition.** Asha's number is copied onto every rental.
- **Contradiction.** Change one copy and miss another, and the file holds two answers.
- **Two writers.** If two staff edit the same file and both save, one person's changes can overwrite the other's. A database is built for many people writing at once, and the lesson on transactions shows how.

@quiz In the `rentals` table, what does one row stand for?
- One bike | A bike that went out twice has two rows here. Bikes get one row each in `bikes`.
+ One time somebody took a bike out | Yes. Asha taking bike 3 on Monday and again on Tuesday is two rentals, so two rows.
- One customer | Asha is one customer and has two rows here. Customers get one row each in `people`.
@end

## Making a table

You talk to the database in a language called **SQL**. Here is the whole of the `bikes` table:

```sql
create table bikes (
  id integer primary key,
  model text,
  colour text,
  rate_paise integer
);

insert into bikes (id, model, colour, rate_paise)
values (3, 'city', 'red', 8000),
       (5, 'road', 'blue', 12000);

select * from bikes;
```

@rule Writing SQL
1. `create table name (...)` makes an empty table. Inside the brackets, each column gets a name and a type, separated by commas. `primary key` marks the key.
2. `insert into name (columns) values (...), (...)` adds rows. The values in each pair of brackets line up with the column names, in order.
3. `select * from name` shows every column of every row. The next lesson is about `select`.
4. Each statement ends with `;`.
5. Text goes in **single quotes**: `'red'`. Numbers don't: `8000`. A quote inside text is written twice: `'Asha''s bike'`.
@end

@code sql Add the helmets
The shop also rents helmets. Make a table called `helmets` with three columns: `id` (integer, the primary key), `size` (text) and `rate_paise` (integer). Then add two rows: helmet 1 is size `M` at 2000 paise, and helmet 2 is size `L` at 2500 paise.
== starter
-- write your create table and insert here
== solution
create table helmets (
  id integer primary key,
  size text,
  rate_paise integer
);
insert into helmets (id, size, rate_paise)
values (1, 'M', 2000), (2, 'L', 2500);
== tests
select id, size, rate_paise, typeof(rate_paise) from helmets order by id;
== wrong
create table helmets (id integer primary key, size text, rate_paise integer);
insert into helmets (id, size, rate_paise) values (1, 'M', 20), (2, 'L', 25);
== hint
Copy the shape of the `bikes` example: first `create table`, then `insert into`.
== hint
The column list is `(id integer primary key, size text, rate_paise integer)`. End that statement with `;` before you start the insert.
== hint
`insert into helmets (id, size, rate_paise) values (1, 'M', 2000), (2, 'L', 2500);`
== why
`create table` describes the shape once, and `insert` fills it. If you try to insert a second helmet with `id` 1, the database refuses with `UNIQUE constraint failed`, because a primary key names one row.
@end

## Every value has a type

A **type** is the kind of a value: a whole number, a piece of text and so on. The kind decides what you can do with the value. SQLite, the database running on this page, has five, which it calls storage classes:

| Type | Holds | Example |
|---|---|---|
| `integer` | whole numbers | `8000`, `-3` |
| `real` | numbers with a fraction, stored approximately | `2.5` |
| `text` | characters | `'red'`, `'98222'` |
| `blob` | raw bytes, such as a small image | `x'ff00'` |
| `null` | no value | `null` |

A phone number is `text`, although it's made of digits. You never add two phone numbers, and a leading zero must survive.

SQLite has no type for dates. You store a date as text in the order year, month, day: `'2026-03-09'`. Written that way, with the zeros, sorting the text also sorts the dates.

The function `typeof` tells you the type of a value. `select` can work out values with no table at all.

@predict sql What are these four types?
select typeof(42), typeof('42'), typeof(4.0), typeof('2026-03-09');
== options
integer | text | real | text
integer | integer | integer | date
integer | text | integer | text
== output
integer | text | real | text
== why
The quotes make `'42'` text, whatever is inside them. `4.0` is `real` because it was written with a point. A date in quotes is text too, since there's no date type here.
@end

@sort Which type should each column be?
== buckets
integer
real
text
== items
1 How many seats a bus has | A count is a whole number.
3 A phone number | Digits, but never added up, and a leading 0 matters.
1 A price, counted in paise | Money kept as whole paise stays exact.
2 A temperature reading such as 36.6 | A measurement with a fraction, and nobody needs it to be exact to the last digit.
3 The day a book was borrowed | SQLite keeps dates as `'YYYY-MM-DD'` text.
3 A postcode | It's a label made of digits, not a quantity.
== why
Ask what you'll do with the value. Arithmetic means a number. A name or a code is text.
@end

The reason for counting money in paise: `real` numbers are stored in binary, and most decimal fractions have no exact binary form.

@predict sql Is ten paise plus twenty paise equal to thirty paise, if you store rupees as real?
select 0.1 + 0.2 = 0.3;
== options
0
1
== output
0
== why
`0` means false and `1` means true. The sum of the stored versions of `0.1` and `0.2` is `0.30000000000000004`, a tiny bit more than the stored `0.3`. In whole paise, `10 + 20 = 30` exactly.
@end

## The declared type isn't always enforced

You wrote `rate_paise integer`. What happens if somebody inserts a word there?

@predict sql What ends up in the column?
create table t (n integer);
insert into t (n) values ('42'), ('a lot');
select n, typeof(n) from t;
== options
42 | integer\na lot | text
42 | text\na lot | text
42 | integer
== output
42 | integer
a lot | text
== why
SQLite treats the declared type as a preference, which it calls **type affinity**. If the text spells a number, such as `'42'`, it's converted and stored as an integer. `'a lot'` spells no number, so it's stored as it came, as text, in your integer column.
@end

PostgreSQL, a database you're likely to meet at work, refuses the second value with an error. You can have the same strictness in SQLite by writing `strict` after the closing bracket:

```sql
create table t (n integer) strict;
insert into t (n) values ('a lot');   -- error: cannot store TEXT value in INTEGER column
```

A `strict` table still converts `'42'` to 42, since nothing is lost. It only accepts the column types `integer` (or `int`), `real`, `text`, `blob` and `any`. Use `strict` for your own tables unless you have a reason not to.

@quiz The first row you inserted into a table was Asha, the second was Ben. Which row comes first when you read the table?
- Asha, because she was inserted first | You'll often see that in a small table, but nothing promises it. The database may read the rows along another route.
- Ben, because newer rows come first | There's no rule of that kind either.
+ No order is promised unless the query asks for one | Right. If you care when someone joined, store the date and sort by it, which you'll do in the next lesson.
@end

@why Why you describe what, not how
SQL is **declarative**: you say which rows you want, and the database decides how to find them. The idea comes from the relational model, which Edgar Codd published in 1970. He wanted people who use the data to be protected from how it's laid out inside the machine.

That means the people running a database can reorganise its files or add shortcuts for speed, and your queries keep working unchanged. The price is that you don't directly control the steps, so when a query is slow you have to ask the database what it chose to do.
@end

@code sql Design the library's table
A small library wants a table called `books`, and it has been burned by bad data before. Each row is one copy on the shelf, with these columns in this order:

- `id`, the number on the sticker, which names the copy
- `isbn`, the code printed by the publisher, such as `0306406152` (it can start with 0)
- `title`
- `price_paise`, what the copy cost, exactly
- `bought_on`, the day it was bought

Make the table so that it **refuses** values of the wrong type. Then add copy 1: ISBN `0306406152`, title `Night Trains`, bought on 5 February 2026 for 349 rupees and 50 paise.
== starter
create table books (

);
== solution
create table books (
  id integer primary key,
  isbn text,
  title text,
  price_paise integer,
  bought_on text
) strict;
insert into books values (1, '0306406152', 'Night Trains', 34950, '2026-02-05');
== tests
select c.name, replace(lower(c.type), 'integer', 'int'), c.pk, (select strict from pragma_table_list where name = 'books') from pragma_table_info('books') c
union all
select id, isbn || ' ' || title, price_paise, bought_on from books;
== wrong
create table books (id integer primary key, isbn text, title text, price_paise integer, bought_on text);
insert into books values (1, '0306406152', 'Night Trains', 34950, '2026-02-05');
== wrong
create table books (id integer primary key, isbn integer, title text, price_paise integer, bought_on text) strict;
insert into books values (1, '0306406152', 'Night Trains', 34950, '2026-02-05');
== wrong
create table books (id integer primary key, isbn text, title text, price_paise real, bought_on text) strict;
insert into books values (1, '0306406152', 'Night Trains', 349.50, '2026-02-05');
== hint
Go through the list and decide on one type per column. Which value names the row?
== hint
The ISBN and the date are `text`. The price is a whole number of paise, so 349.50 rupees is 34950.
== hint
The table must end with `) strict;`, and the date is written `'2026-02-05'`.
== why
`id` is the key because two copies of one book share an ISBN and a title, so neither of those can name a copy. `isbn` stays text to keep its leading 0, the price is whole paise, and `strict` turns a wrong type into an error on the day it happens instead of a puzzle months later.
@end

@ask
? Do I have to type the column names in capitals or small letters?
SQLite ignores capitals in keywords and in table and column names, so `SELECT` and `select` do the same. Text inside quotes is data, and there the capitals are kept.
? What if I leave a column out of an insert?
It gets `NULL`, unless the table gives it a default value. One special case in SQLite: leave out an `integer primary key` and it picks an unused number for you.
? Is every database like this?
The ones built on tables, such as PostgreSQL, MySQL and SQLite, share rows, columns, keys and most of SQL. Their lists of types differ, and several are stricter than SQLite. Other kinds of database exist, and this course doesn't cover them.
@end

@card What should you be able to say about one row of any table? :: What single thing it stands for, such as one bike or one rental.
@card What does a primary key do? :: It names a row: no two rows have the same value in it.
@card How do you store money in a table, and why? :: As a whole number of the smallest unit, such as paise or cents, because <code>real</code> can't hold most decimal fractions exactly.
