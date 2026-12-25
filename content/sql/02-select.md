---
title: Asking a table a question
goal: Choose columns, sort the rows and keep only as many as you want.
min: 22
---
Here is a table of songs that the examples in this lesson use.

| id | title | artist | plays |
|---|---|---|---|
| 1 | Harbour | Nila | 40 |
| 2 | Paper Boats | Oskar | 75 |
| 3 | Low Tide | Nila | 75 |
| 4 | Signal | Meru | 12 |
| 5 | Lantern | Oskar | 58 |

A **query** is a question you put to the database, and it always answers with a table: some columns and some rows. The table you asked about stays as it was.

@predict sql Which two titles come back, and in what order?
create table songs (id integer primary key, title text, artist text, plays integer);
insert into songs values (1,'Harbour','Nila',40),(2,'Paper Boats','Oskar',75),(3,'Low Tide','Nila',75),(4,'Signal','Meru',12),(5,'Lantern','Oskar',58);
select title from songs order by plays limit 2;
== options
Signal\nHarbour
Paper Boats\nLow Tide
Harbour\nPaper Boats
== output
Signal
Harbour
== why
`order by plays` puts the **smallest** number first unless you say otherwise, and `limit 2` keeps the first two rows of that sorted result.
== step 3
| row sorted by plays: Signal 12 | Harbour 40 | Lantern 58 | Paper Boats 75 | Low Tide 75
All five songs are sorted from the fewest plays to the most.
== step 3
| row kept: Signal | Harbour
`limit 2` cuts the list after two rows, and `select title` means only the titles are shown.
@end

## Choosing columns

The part after `select` is the **select list**. It names the columns you want, in the order you want them, separated by commas. `*` stands for all of them.

```sql
select artist, title from songs;
select title as song, plays * 3 as minutes from songs;
```

`as` gives a column a new name in the result, called an **alias**. In the second query, `plays * 3` is worked out once for each row, and `minutes` is the heading above the answers. `from` says which table the rows come from.

## Sorting

`order by` sorts the result. You list one or more **sort keys**, and each can be followed by `asc` (ascending, smallest first, which is the default) or `desc` (descending, largest first).

```sql
select title, plays from songs order by plays desc, title;
```

The second key only matters when two rows are equal on the first. Paper Boats and Low Tide both have 75 plays, so `title` decides between them, and Low Tide comes first. Each key has its own direction: `desc` here applies to `plays` alone.

Without `order by`, **no order is promised**. On a small table you'll often see the rows come back as they were inserted. That is a habit of the current plan the database chose, and more data, or a new lookup structure called an index, can change it.

## Removing repeats, and taking a slice

`select distinct` removes result rows that are exact copies of each other. It compares the **whole row** of the result, every column in your select list.

`limit n` keeps at most `n` rows. `limit n offset m` first skips `m` rows and then keeps `n`. It's how a website shows page 3 of a list.

@predict sql How many rows?
create table visits (person text, city text);
insert into visits values ('Ira','Pune'),('Ira','Pune'),('Ira','Goa'),('Tom','Goa');
select distinct person, city from visits order by person, city;
== options
Ira | Goa\nIra | Pune\nTom | Goa
Ira | Goa\nTom | Goa
Ira | Goa\nIra | Pune\nIra | Pune\nTom | Goa
== output
Ira | Goa
Ira | Pune
Tom | Goa
== why
`distinct` isn't attached to `person`, the column it stands next to. It compares whole rows. The two `Ira, Pune` rows are the same in every column, so one goes. `Ira, Goa` differs in `city`, so Ira appears twice.
@end

## The order a query is worked out in

You write `select` first, but the database can't pick columns before it knows which table they come from. This is the order in which a query's meaning is built, and you'll use it for the rest of the course.

@rule The logical order of a query
Each step takes the table left by the step before it.

| Step | Clause | What it does | Where you learn it |
|---|---|---|---|
| 1 | `from`, `join` | gathers the starting rows | here, and in joins |
| 2 | `where` | keeps the rows that pass a test | next lesson |
| 3 | `group by` | puts rows into groups | counting and grouping |
| 4 | `having` | keeps the groups that pass a test | counting and grouping |
| 5 | `select` | works out the result columns (window functions too) | here |
| 6 | `distinct` | removes repeated result rows | here |
| 7 | `order by` | sorts | here |
| 8 | `limit`, `offset` | skips and cuts | here |

This is a **model** for working out the answer. The database is free to do the work another way, for example by stopping early once it has enough rows, as long as the answer is the same.
@end

@viz Which two artists come first in the alphabet?
Watch the table change after each clause. The highlighted line is the clause being applied.
== code
select distinct artist
from songs
order by artist
limit 2;
== draw
import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("create table songs (id integer primary key, title text, artist text, plays integer); insert into songs values (1,'Harbour','Nila',40),(2,'Paper Boats','Oskar',75),(3,'Low Tide','Nila',75),(4,'Signal','Meru',12),(5,'Lantern','Oskar',58);")
def view(q, name, **marks):
    c = db.execute(q)
    return grid([list(r) for r in c], col_names=[d[0] for d in c.description], name=name, **marks)
show(2, view("select * from songs", "after from"), note="Step 1, `from songs`. The starting point is the whole table: five rows and all four columns.")
show(1, view("select artist from songs order by id", "after select"), note="Step 5, `select artist`. There's no `where` or grouping, so those steps change nothing. The select list keeps one column and every row.", ask=("How many rows will `distinct` leave?", ["3", "5", "2"]))
show(1, view("select artist from songs group by artist order by min(id)", "after distinct"), note="Step 6, `distinct`. Rows that match in every result column are merged. The second Nila and the second Oskar go.")
show(3, view("select distinct artist from songs order by artist", "after order by"), note="Step 7, `order by artist`. Text sorts alphabetically: Meru, Nila, Oskar.")
show(4, view("select distinct artist from songs order by artist limit 2", "result"), note="Step 8, `limit 2`. The first two rows of the sorted result are kept.")
@end

@order sql Build a query for the second and third most played songs
== lines
create table songs (title text, plays integer);
insert into songs values ('Harbour',40),('Paper Boats',80),('Low Tide',75),('Signal',12);
select title
from songs
order by plays desc
limit 2
offset 1;
== extra
order by plays asc
offset 2;
== output
Low Tide
Harbour
== why
The written order is fixed: `select`, `from`, `order by`, `limit`, `offset`. Sorted from most played, the list is Paper Boats, Low Tide, Harbour, Signal. `offset 1` skips the first and `limit 2` keeps the next two. You write `offset` after `limit`, although the skipping happens first.
@end

@why Why the written order differs from the working order
A query reads like an English request: "select the titles from the songs, ordered by plays". What you want is said first, which is pleasant to read and to write.

The work has to run the other way round, from the source of the rows towards the result. The price of the friendly wording is that you have to remember two orders. It explains several errors you'd otherwise find strange, such as why a name you make up in `select` doesn't exist yet in an earlier step.
@end

Two more things about writing SQL. Keywords can be in capitals or small letters, and line breaks don't matter, so people put one clause on each line. A **comment** is a note for readers that the database ignores: `--` comments out the rest of a line, and `/* ... */` comments out everything between the marks.

@fill sql Give the list of cities a friendly heading, with no city twice
== code
create table members (name text, city text);
insert into members values ('Ira','Pune'),('Tom','Goa'),('Lin','Pune'),('Ari','Agra');
select [[distinct]] city [[as]] town
from members
order by city [[desc||DESC]];
== output
Pune
Goa
Agra
== why
`distinct` leaves one Pune, `as town` renames the column, and `desc` runs the alphabet backwards.
@end

@quiz A page shows "our three best sellers" with `select name from products limit 3`. What's wrong?
- Nothing, the best sellers are stored first | A table has no order of its own, and nothing keeps it sorted by sales.
+ It asks for any three rows | Right. "Best" has to be written down: `order by sold desc limit 3`. `limit` only cuts, it never ranks.
- `limit` has to come before `from` | `limit` is written last, which this query does correctly.
@end

@code sql Sort the results board
The table `runs(runner, race, seconds)` holds finishing times. Show `race`, `runner` and `seconds`, with the races in alphabetical order, and inside each race the fastest runner first.
== seed
create table runs (runner text, race text, seconds integer);
insert into runs values ('Mo','5k',1520),('Ana','10k',3100),('Raj','5k',1410),('Bea','10k',2950);
== seed2
create table runs (runner text, race text, seconds integer);
insert into runs values ('P','relay',99),('Q','dash',12),('R','relay',80),('S','dash',11),('T','mile',300);
== starter
select * from runs;
== solution
select race, runner, seconds
from runs
order by race, seconds;
== ordered
== wrong
select race, runner, seconds from runs order by seconds, race;
== wrong
select race, runner, seconds from runs order by race, seconds desc;
== hint
Two sort keys, separated by a comma. Which one is the main one?
== hint
The race comes first. A fast runner has a **small** number of seconds.
== hint
`order by race, seconds`
== why
The first key groups each race together, and the second only breaks ties within a race. Swap them and the two races are shuffled into each other.
@end

@code sql Page three
A game shows its leaderboard five players to a page. From `players(id, name, score)`, show `name` and `score` for **page 3**: highest score first, and players with equal scores in alphabetical order.
== seed
create table players (id integer primary key, name text, score integer);
insert into players (name, score) values ('Yan',990),('Vik',970),('Uma',950),('Tao',930),('Sol',910),('Rex',890),('Quin',870),('Pia',850),('Oma',830),('Nor',800),('Kim',700),('Jo',700),('Mia',650),('Ada',640),('Lou',700),('Ben',600),('Gus',590);
== seed2
create table players (id integer primary key, name text, score integer);
insert into players (name, score) values ('z',50),('y',50),('x',50),('w',50),('v',50),('u',50),('t',50),('s',50),('r',50),('q',50),('p',50),('o',50),('n',50);
== starter
select name, score
from players;
== solution
select name, score
from players
order by score desc, name
limit 5 offset 10;
== ordered
== wrong
select name, score from players order by score desc limit 5 offset 10;
== wrong
select name, score from players order by score desc, name limit 5 offset 15;
== wrong
select name, score from players order by score desc, name limit 5 offset 3;
== hint
How many players are on pages 1 and 2 together? Those are the ones to skip.
== hint
`limit 5 offset 10` keeps the 11th to 15th rows of the sorted list.
== hint
Three players share 700 points. Add `name` as a second sort key so their order is settled.
== why
Skip two pages of five, so `offset 10`, then keep five. The tie-breaker matters more than it looks: with equal scores and no second key, the database may order them differently from one request to the next, and a player could show up on two pages or none. End paged sorts with something that's different in every row.
@end

@ask
? Is `select *` bad?
It's fine while you look around. In a program, name your columns: the result then stays the same when somebody adds a column to the table, and you don't fetch data you never use.
? Can I sort by a column I didn't select?
Yes: `select title from songs order by plays` works, as you saw above. With `distinct` it stops making sense, because one result row may stand for several plays values, and PostgreSQL refuses it.
? Can `order by` use the alias?
Yes. `order by` runs after `select`, so the new name exists by then: `select plays * 3 as minutes from songs order by minutes`.
@end

@card In what order is a query worked out? :: from and joins, where, group by, having, select, distinct, order by, limit and offset.
@card What order do rows come in without <code>order by</code>? :: No order is promised, even if it looked stable so far.
@card What does <code>distinct</code> compare? :: The whole result row, every column in the select list.
