---
title: Data lives in tables
goal: Say what a row, column, type and key are, and make a table of your own.
min: 18
v: 2
---
A bike rental shop keeps its records as notes on a phone:

```
Mon  Asha took bike 3 (red city bike, 80 an hour), 2 hrs, paid. ph 98111
Tue  Ben, bike 5, the blue one, 3h, OWES
Tue  asha again (new no. 98222) bike 3 red, 1hr, paid 80
```

A person can follow this. A program asked "who still owes money?" would have a hard time.

@pic One sentence against named places
<svg viewBox="0 0 460 194">
  <rect class="box" x="10" y="12" width="440" height="42" rx="8"/>
  <text class="code" x="230" y="39">Ben, bike 5, the blue one, 3h, OWES</text>
  <path d="M230 60L230.0 88.0"/><path class="solid" d="M230 96L236.0 86.0L224.0 86.0z"/>
  <text class="soft" x="73" y="122">who</text><text class="soft" x="179" y="122">bike</text><text class="soft" x="285" y="122">hours</text><text class="soft" x="391" y="122">paid</text><rect class="main" x="20" y="128" width="102" height="26" rx="5"/><text x="71" y="146.5">Ben</text><rect class="main" x="126" y="128" width="102" height="26" rx="5"/><text x="177" y="146.5">5</text><rect class="main" x="232" y="128" width="102" height="26" rx="5"/><text x="283" y="146.5">3</text><rect class="main" x="338" y="128" width="102" height="26" rx="5"/><text x="389" y="146.5">no</text>
  <text class="soft" x="230" y="182">one place for each fact</text>
</svg>
== alt
The note about Ben is one sentence. Below it the same facts sit in four named places: who, bike, hours and paid.
@end

@quiz Which question is hard to answer from these notes? Choose all.
+ What is Asha's phone number? | There are two numbers, and nothing says which one is current. The number is copied onto every visit, so the copies can disagree.
+ Who still owes money? | One line says `OWES`, another says `paid`, and tomorrow someone may write `not yet`. A program would have to guess what each one means.
+ How many hours was bike 3 out? | The hours are written as `2 hrs`, `3h` and `1hr`, buried inside a sentence.
- None, a person can read all three lines | A person can, for three lines. The trouble starts at three thousand, when a program has to do the reading.
@end

A **database** is a program that stores data and answers questions about it. To do that, it needs the data in a fixed shape. That shape is what you'll learn here.

@word database, databases :: A program that stores data and answers questions about it. A bike shop's database can tell you who still owes money.

## A table is that fixed shape

A **table** has a name and a set of named **columns**, running down. The data goes in **rows**, running across. Every row has exactly one value for each column.

@pic The table bikes
<svg viewBox="0 0 460 178">
  <text class="soft" x="75" y="34">id</text><text class="soft" x="155" y="34">model</text><text class="soft" x="245" y="34">colour</text><text class="soft" x="355" y="34">rate_paise</text><rect class="main" x="40" y="40" width="66" height="26" rx="5"/><text x="73" y="58.5">3</text><rect class="box" x="110" y="40" width="86" height="26" rx="5"/><text x="153" y="58.5">city</text><rect class="box" x="200" y="40" width="86" height="26" rx="5"/><text x="243" y="58.5">red</text><rect class="box" x="290" y="40" width="126" height="26" rx="5"/><text x="353" y="58.5">8000</text><rect class="main" x="40" y="70" width="66" height="26" rx="5"/><text x="73" y="88.5">5</text><rect class="mark" x="110" y="70" width="86" height="26" rx="5"/><text x="153" y="88.5">road</text><rect class="mark" x="200" y="70" width="86" height="26" rx="5"/><text x="243" y="88.5">blue</text><rect class="mark" x="290" y="70" width="126" height="26" rx="5"/><text x="353" y="88.5">12000</text><rect class="main" x="40" y="100" width="66" height="26" rx="5"/><text x="73" y="118.5">6</text><rect class="box" x="110" y="100" width="86" height="26" rx="5"/><text x="153" y="118.5">city</text><rect class="box" x="200" y="100" width="86" height="26" rx="5"/><text x="243" y="118.5">red</text><rect class="box" x="290" y="100" width="126" height="26" rx="5"/><text x="353" y="118.5">8000</text>
  <text x="75" y="152">key</text>
  <text class="soft" x="230" y="152">the marked line is one row</text>
  <text class="soft" x="230" y="171">each heading names a column</text>
</svg>
== alt
A table with the columns id, model, colour and rate_paise, and three rows. The id column is the key. Bikes 3 and 6 are alike in everything except the id.
@end

@word ~table, tables :: A named set of rows that all have the same columns, such as the table of bikes.
@word ~row, rows :: One line of a table. It stands for one thing, such as one bike.
@word ~column, columns :: One named fact that every row has a value for, such as `colour`.

`rate_paise` is the price of an hour, counted in paise (100 paise make a rupee). You'll see why further down.

### One column names the row

No two bikes share a value in `id` (short for **identifier**). So `3` names one bike and no other, even if the shop buys a second red city bike. A column with that job is the table's **primary key**.

@word primary key, primary keys :: The column that names each row. No two rows have the same value in it.

### Rows have no order

A table is a collection of rows. "The second row" has no fixed meaning. If order matters, say the order in which rentals happened, the time has to be written in a column.

@quiz Asha was the first row you added to a table, and Ben the second. Which comes first when you read the table?
- Asha, because she was added first | You'll often see that in a small table, but nothing guarantees it.
- Ben, because newer rows come first | There's no rule of that kind either.
+ Neither is guaranteed unless you ask for an order | Right. If you care who joined first, store the date and sort by it. The next lesson shows how.
@end

## One table for each kind of thing

The notes were hard to search because one line mixes several things. Sort the facts by what they're about, and each kind of thing gets its own table.

@walk text Turning the notes into tables
== step
| row note: Asha | 98111 | bike 3 | red city | 80 an hour | 2 hrs | paid
One line of the note holds seven separate facts.
== step
| row a rental: who took it | which bike | how many hours | paid or not
| row a bike: model | colour | price per hour
| row a person: name | phone
| ask: How many kinds of thing are in that one line? :: three: a rental, a bike and a person | one, because it is one line | seven, one for each fact
The colour is about the bike, whoever rents it. The phone number is about Asha, whichever bike she takes.
== step
| row bikes: 3, city, red, 8000 | 5, road, blue, 12000
Each bike is one row. Its colour and price are written **once**, however often it goes out.
== step
| row people: 1, Asha, 98222 | 2, Ben, NULL
Asha has one row, so a new number replaces the old one. We don't know Ben's number, and `NULL` is how a table says that.
== step
| row rentals: 101, person 1, bike 3, 2 hours, paid | 102, person 2, bike 5, 3 hours, not paid | 103, person 1, bike 3, 1 hour, paid
A rental is one row that points at a person and a bike by their `id`. A later lesson puts them back together.
@end

@pic A rental points at the other two
<svg viewBox="0 0 460 212">
  <text class="code" x="95" y="24">people</text><text class="soft" x="50" y="44">id</text><text class="soft" x="125" y="44">name</text><rect class="main" x="20" y="50" width="56" height="26" rx="5"/><text x="48" y="68.5">1</text><rect class="box" x="80" y="50" width="86" height="26" rx="5"/><text x="123" y="68.5">Asha</text><rect class="box" x="20" y="80" width="56" height="26" rx="5"/><text x="48" y="98.5">2</text><rect class="box" x="80" y="80" width="86" height="26" rx="5"/><text x="123" y="98.5">Ben</text>
  <text class="code" x="365" y="24">bikes</text><text class="soft" x="320" y="44">id</text><text class="soft" x="395" y="44">model</text><rect class="mark" x="290" y="50" width="56" height="26" rx="5"/><text x="318" y="68.5">3</text><rect class="box" x="350" y="50" width="86" height="26" rx="5"/><text x="393" y="68.5">city</text><rect class="box" x="290" y="80" width="56" height="26" rx="5"/><text x="318" y="98.5">5</text><rect class="box" x="350" y="80" width="86" height="26" rx="5"/><text x="393" y="98.5">road</text>
  <text class="soft" x="153" y="156">person</text><text class="soft" x="233" y="156">bike</text><text class="soft" x="313" y="156">hours</text><rect class="main" x="113" y="162" width="76" height="26" rx="5"/><text x="151" y="180.5">1</text><rect class="mark" x="193" y="162" width="76" height="26" rx="5"/><text x="231" y="180.5">3</text><rect class="box" x="273" y="162" width="76" height="26" rx="5"/><text x="311" y="180.5">2</text>
  <path d="M150 138L67.6 110.5"/><path class="solid" d="M60 108L67.6 116.9L71.4 105.5z"/>
  <path d="M234 138L304.5 110.9"/><path class="solid" d="M312 108L300.5 106.0L304.8 117.2z"/>
  <text class="soft" x="230" y="204">one row of rentals</text>
</svg>
== alt
One row of the rentals table holds person 1 and bike 3. The 1 points at Asha's row in people, and the 3 points at the city bike's row in bikes.
@end

### Why not one big spreadsheet

- **Repetition.** Asha's number is copied onto every rental.
- **Contradiction.** Change one copy, miss another, and there are two answers.
- **Two writers.** If two staff save the same file, one can overwrite the other's changes. A database is built for many people writing at once.

## Making a table

You talk to a database in a language called **SQL**. Each instruction is a **statement**. A statement that asks a question is called a **query**.

@word SQL :: The language used to make tables, fill them and ask them questions.
@word query, queries :: A question you write in SQL for the database to answer.

### First the empty table

@anatomy sql A table with four columns
create table bikes (
  id integer primary key,
  model text,
  rate_paise integer
);
== part create table :: The instruction | Make a new, empty table.
== part bikes :: Its name | What you'll call the table afterwards.
== part id :: A column name | One per column, separated by commas.
== part integer primary key :: Its type and job | Whole numbers, and this column names the row.
== part text :: A type | This column holds text.
@end

### Then the rows

@see sql Add two bikes, then look
create table bikes (
  id integer primary key,
  model text,
  rate_paise integer
);
insert into bikes (id, model, rate_paise)
values (3, 'city', 8000),
       (5, 'road', 12000);
select * from bikes;
== output
3 | city | 8000
5 | road | 12000
== note
`insert into` adds rows. The values in each pair of brackets line up with the column names, in order. `select * from bikes` shows every column of every row.
@end

Text goes in **single quotes**, such as `'city'`. Numbers don't. Every statement ends with `;`.

@code sql Add the helmets
The shop also rents helmets. Make a table `helmets` with the columns `id` (integer, the primary key), `size` (text) and `rate_paise` (integer). Then add helmet 1, size `M`, at 2000 paise, and helmet 2, size `L`, at 2500.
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
The column list is `(id integer primary key, size text, rate_paise integer)`. End that statement with `;` before the insert.
== hint
`insert into helmets (id, size, rate_paise) values (1, 'M', 2000), (2, 'L', 2500);`
== why
`create table` describes the shape once, and `insert` fills it. A second helmet with `id` 1 would be refused with `UNIQUE constraint failed`, because a primary key names one row.
@end

## Every value has a type

A **type** is the kind of a value, and it decides what you can do with it. SQLite, the database running on this page, has five.

@word ~type, types :: The kind of a value, such as a whole number or a piece of text.

| Type | Holds | Example |
|---|---|---|
| `integer` | whole numbers | `8000`, `-3` |
| `real` | numbers with a fraction, stored approximately | `2.5` |
| `text` | characters | `'red'`, `'98222'` |
| `blob` | raw bytes, such as a small image | `x'ff00'` |
| `null` | no value | `null` |

A phone number is `text`, although it's made of digits. You never add two of them, and a leading zero must survive.

There's no type for dates. Store a date as text, year first: `'2026-03-09'`. Written with the zeros, sorting the text also sorts the dates.

@sort Which type should each column be?
== buckets
integer
real
text
== items
1 How many seats a bus has | A count is a whole number.
3 A phone number | Digits, but never added up, and a leading 0 matters.
1 A price, counted in paise | Money kept as whole paise stays exact.
2 A temperature such as 36.6 | A measurement with a fraction, and it needn't be exact to the last digit.
3 The day a book was borrowed | SQLite keeps dates as `'YYYY-MM-DD'` text.
3 A postcode | A label made of digits, not a quantity.
== why
Ask what you'll do with the value. Arithmetic means a number. A name or a code is text.
@end

### Why money is counted in paise

`real` numbers are stored in binary, and most decimal fractions have no exact binary form. In the next question, `1` means yes, equal, and `0` means no.

@predict sql Is 0.1 rupees plus 0.2 rupees equal to 0.3 rupees?
select 0.1 + 0.2 = 0.3;
== options
0
1
== output
0
== why
The stored versions of `0.1` and `0.2` add up to `0.30000000000000004`, a tiny bit more than the stored `0.3`. In whole paise, `10 + 20 = 30` exactly.
@end

## The type isn't always enforced

You wrote `rate_paise integer`. What if someone puts a word there? A **function** is a named tool that takes a value and gives one back. The function `typeof` gives a value's type.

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
SQLite treats the declared type as a preference. If the text spells a number, as `'42'` does, it's converted. `'a lot'` spells none, so it's stored as text, in your integer column.
@end

@pic What SQLite does with text in an integer column
<svg viewBox="0 0 460 150">
  <rect class="box" x="20" y="20" width="110" height="40" rx="8"/>
  <text class="code" x="75" y="46">'42'</text>
  <path d="M140 40L242.0 40.0"/><path class="solid" d="M250 40L240.0 34.0L240.0 46.0z"/>
  <text class="soft" x="195" y="30">a number</text>
  <rect class="good" x="262" y="20" width="178" height="40" rx="8"/>
  <text x="351" y="46">42, integer</text>
  <rect class="box" x="20" y="90" width="110" height="40" rx="8"/>
  <text class="code" x="75" y="116">'a lot'</text>
  <path d="M140 110L242.0 110.0"/><path class="solid" d="M250 110L240.0 104.0L240.0 116.0z"/>
  <text class="soft" x="195" y="100">no number</text>
  <rect class="bad" x="262" y="90" width="178" height="40" rx="8"/>
  <text x="351" y="116">'a lot', text</text>
</svg>
== alt
The text 42 spells a number, so it is stored as the integer 42. The text a lot spells no number, so it is stored as text.
@end

### Ask for strictness

Write `strict` after the closing bracket, and the wrong type is refused.

```sql
create table t (n integer) strict;
insert into t (n) values ('a lot');
-- error: cannot store TEXT value in INTEGER column
```

A `strict` table still turns `'42'` into 42, since nothing is lost. Use `strict` for your own tables unless you have a reason not to. PostgreSQL, a database you may meet at work, always refuses the word.

@code sql Design the reading room's table
A school's reading room wants a table called `books`, and it has had bad data before. Each row is one copy on the shelf, with these columns in this order:

- `id`, the number on the sticker, which names the copy
- `isbn`, the publisher's code, such as `0306406152` (it can start with 0)
- `title`
- `price_paise`, what the copy cost, exactly
- `bought_on`, the day it was bought

The table must **refuse** values of the wrong type. Then add copy 1: ISBN `0306406152`, title `Night Trains`, bought on 5 February 2026 for 349 rupees and 50 paise.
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
Decide on one type for each column. Which value names the row?
== hint
The ISBN and the date are `text`. The price is a whole number of paise, so 349.50 rupees is 34950.
== hint
The table ends with `) strict;`, and the date is written `'2026-02-05'`.
== why
`id` is the key because two copies of one book share an ISBN and a title. `isbn` stays text to keep its leading 0, the price is whole paise, and `strict` turns a wrong type into an error on the day it happens.
@end

@deep Why you say what you want, not how to get it
SQL is **declarative**: you say which rows you want, and the database decides how to find them. The idea comes from the relational model, which Edgar Codd published in 1970. He wanted people who use the data to be protected from how it's laid out inside the machine.

So a database can reorganise its files or add shortcuts for speed, and your queries keep working. The price is that you don't control the steps.
@end

@ask
? Do capitals matter in SQL?
SQLite ignores capitals in keywords and in table and column names, so `SELECT` and `select` do the same. Text inside quotes is data, and there the capitals are kept.
? What if I leave a column out of an insert?
It gets `NULL`, unless the table gives it a default value. One special case in SQLite: leave out an `integer primary key` and it picks an unused number for you.
? Is every database like this?
The ones built on tables, such as PostgreSQL, MySQL and SQLite, share rows, columns, keys and most of SQL. Their types differ. Other kinds of database exist, and this course doesn't cover them.
@end

@card What should you be able to say about one row of any table? :: What single thing it stands for, such as one bike or one rental.
@card What does a primary key do? :: It names a row: no two rows have the same value in it.
@card How do you store money in a table, and why? :: As a whole number of the smallest unit, such as paise or cents, because <code>real</code> can't hold most decimal fractions exactly.
