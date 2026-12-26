---
title: Asking a table a question
goal: Choose columns, sort the rows and keep only as many as you want.
min: 17
v: 2
---
A music app keeps one row for every song. The screen needs only the titles, most played first, and only the top two.

@pic The songs table
<svg viewBox="0 0 460 188">
  <text class="soft" x="70" y="26">id</text><text class="soft" x="170" y="26">title</text><text class="soft" x="295" y="26">artist</text><text class="soft" x="380" y="26">plays</text><rect class="box" x="45" y="32" width="46" height="26" rx="5"/><text x="68" y="50.5">1</text><rect class="box" x="95" y="32" width="146" height="26" rx="5"/><text x="168" y="50.5">Harbour</text><rect class="box" x="245" y="32" width="96" height="26" rx="5"/><text x="293" y="50.5">Nila</text><rect class="box" x="345" y="32" width="66" height="26" rx="5"/><text x="378" y="50.5">40</text><rect class="box" x="45" y="62" width="46" height="26" rx="5"/><text x="68" y="80.5">2</text><rect class="box" x="95" y="62" width="146" height="26" rx="5"/><text x="168" y="80.5">Paper Boats</text><rect class="box" x="245" y="62" width="96" height="26" rx="5"/><text x="293" y="80.5">Oskar</text><rect class="box" x="345" y="62" width="66" height="26" rx="5"/><text x="378" y="80.5">75</text><rect class="box" x="45" y="92" width="46" height="26" rx="5"/><text x="68" y="110.5">3</text><rect class="box" x="95" y="92" width="146" height="26" rx="5"/><text x="168" y="110.5">Low Tide</text><rect class="box" x="245" y="92" width="96" height="26" rx="5"/><text x="293" y="110.5">Nila</text><rect class="box" x="345" y="92" width="66" height="26" rx="5"/><text x="378" y="110.5">75</text><rect class="box" x="45" y="122" width="46" height="26" rx="5"/><text x="68" y="140.5">4</text><rect class="box" x="95" y="122" width="146" height="26" rx="5"/><text x="168" y="140.5">Signal</text><rect class="box" x="245" y="122" width="96" height="26" rx="5"/><text x="293" y="140.5">Meru</text><rect class="box" x="345" y="122" width="66" height="26" rx="5"/><text x="378" y="140.5">12</text><rect class="box" x="45" y="152" width="46" height="26" rx="5"/><text x="68" y="170.5">5</text><rect class="box" x="95" y="152" width="146" height="26" rx="5"/><text x="168" y="170.5">Lantern</text><rect class="box" x="245" y="152" width="96" height="26" rx="5"/><text x="293" y="170.5">Oskar</text><rect class="box" x="345" y="152" width="66" height="26" rx="5"/><text x="378" y="170.5">58</text>
</svg>
== alt
Five songs with the columns id, title, artist and plays. Harbour 40 plays, Paper Boats 75, Low Tide 75, Signal 12, Lantern 58.
@end

A **query** asks for exactly that. It always answers with a table, some columns and some rows. The stored table stays as it was.

@quiz This query runs on the songs table. What do you get back? `select title from songs;`
+ Five rows with one column, the titles | Right. It names one column and says nothing about which rows, so all five come back.
- One row with the first title | Nothing here cuts the rows down. Every song is answered for.
- The whole table | That would be `select * from songs`. Here only `title` is named.
@end

## Choosing columns

@anatomy sql The two pieces every query here has
select title, plays
from songs;
== part title, plays :: Select list | Which columns you want, in this order. Commas between them.
== part songs :: From | Which table the rows come from.
@end

`*` in the select list means every column.

@pic select title, plays keeps two columns
<svg viewBox="0 0 460 188">
  <text class="soft" x="70" y="26">id</text><text class="soft" x="170" y="26">title</text><text class="soft" x="295" y="26">artist</text><text class="soft" x="380" y="26">plays</text><rect class="dash" x="45" y="32" width="46" height="26" rx="5"/><text class="soft" x="68" y="50.5">1</text><rect class="mark" x="95" y="32" width="146" height="26" rx="5"/><text x="168" y="50.5">Harbour</text><rect class="dash" x="245" y="32" width="96" height="26" rx="5"/><text class="soft" x="293" y="50.5">Nila</text><rect class="mark" x="345" y="32" width="66" height="26" rx="5"/><text x="378" y="50.5">40</text><rect class="dash" x="45" y="62" width="46" height="26" rx="5"/><text class="soft" x="68" y="80.5">2</text><rect class="mark" x="95" y="62" width="146" height="26" rx="5"/><text x="168" y="80.5">Paper Boats</text><rect class="dash" x="245" y="62" width="96" height="26" rx="5"/><text class="soft" x="293" y="80.5">Oskar</text><rect class="mark" x="345" y="62" width="66" height="26" rx="5"/><text x="378" y="80.5">75</text><rect class="dash" x="45" y="92" width="46" height="26" rx="5"/><text class="soft" x="68" y="110.5">3</text><rect class="mark" x="95" y="92" width="146" height="26" rx="5"/><text x="168" y="110.5">Low Tide</text><rect class="dash" x="245" y="92" width="96" height="26" rx="5"/><text class="soft" x="293" y="110.5">Nila</text><rect class="mark" x="345" y="92" width="66" height="26" rx="5"/><text x="378" y="110.5">75</text><rect class="dash" x="45" y="122" width="46" height="26" rx="5"/><text class="soft" x="68" y="140.5">4</text><rect class="mark" x="95" y="122" width="146" height="26" rx="5"/><text x="168" y="140.5">Signal</text><rect class="dash" x="245" y="122" width="96" height="26" rx="5"/><text class="soft" x="293" y="140.5">Meru</text><rect class="mark" x="345" y="122" width="66" height="26" rx="5"/><text x="378" y="140.5">12</text><rect class="dash" x="45" y="152" width="46" height="26" rx="5"/><text class="soft" x="68" y="170.5">5</text><rect class="mark" x="95" y="152" width="146" height="26" rx="5"/><text x="168" y="170.5">Lantern</text><rect class="dash" x="245" y="152" width="96" height="26" rx="5"/><text class="soft" x="293" y="170.5">Oskar</text><rect class="mark" x="345" y="152" width="66" height="26" rx="5"/><text x="378" y="170.5">58</text>
</svg>
== alt
The same table. The title and plays columns are marked, and the id and artist columns are faded. All five rows stay.
@end

### A new name in the answer

`as` gives a column a different name in the result. The new name is called an **alias**. You can also work a value out: `plays * 3` is calculated once for every row.

@word ~alias, aliases :: A new name you give a column or table inside one query, such as `plays * 3 as minutes`.

@fill sql List each artist with their song, under the heading `song`
== code
create table songs (title text, artist text);
insert into songs values ('Harbour','Nila'), ('Signal','Meru');
select artist, title [[as]] song
[[from]] songs
order by title;
== output
Nila | Harbour
Meru | Signal
== why
`as song` renames the column in the result only. `from songs` says where the rows are. The table itself still has a column called `title`.
@end

## Sorting the rows

A table has no order of its own, so ask for one. `order by` sorts the result by one or more **sort keys**.

@viz Most played first
Watch what happens to the two songs that both have 75 plays.
== code
select title, plays
from songs
order by plays desc,
         title;
== draw
rows = [["Harbour", 40], ["Paper Boats", 75], ["Low Tide", 75], ["Signal", 12], ["Lantern", 58]]
def g(r, **m): return grid([list(x) for x in r], col_names=["title", "plays"], **m)
show([1, 2], g(rows), note="`select` and `from` give five rows. Nothing has asked for an order yet.")
one = sorted(rows, key=lambda x: -x[1])
show(3, g(one, hi=[(0, 0), (0, 1), (1, 0), (1, 1)]), note="`plays desc` puts the biggest number first. Two songs are tied on 75, and the first key can't separate them.", ask=("What decides between the two songs with 75 plays?", ["title, the second key", "whichever was added first", "the artist"]))
two = sorted(rows, key=lambda x: (-x[1], x[0]))
show(4, g(two, ok=[(0, 0), (0, 1), (1, 0), (1, 1)]), note="`title` is the second key. It only matters inside a tie, and alphabetically Low Tide comes before Paper Boats.")
@end

`desc` means descending, largest first. `asc` means ascending, smallest first, and is what you get if you write neither. Each key has its own direction, so `desc` above applies to `plays` alone.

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
The first key puts each race together, and the second only breaks ties inside a race. Swap them and the two races are shuffled into each other.
@end

## Removing repeats, and taking a slice

`select distinct` removes result rows that are exact copies of each other. It compares the **whole row** of the result.

@pic distinct compares whole rows
<svg viewBox="0 0 460 170">
  <text class="code" x="90" y="18">before</text><text class="soft" x="50" y="38">person</text><text class="soft" x="120" y="38">city</text><rect class="box" x="20" y="44" width="56" height="26" rx="5"/><text x="48" y="62.5">Ira</text><rect class="box" x="80" y="44" width="76" height="26" rx="5"/><text x="118" y="62.5">Pune</text><rect class="dash" x="20" y="74" width="56" height="26" rx="5"/><text class="soft" x="48" y="92.5">Ira</text><rect class="dash" x="80" y="74" width="76" height="26" rx="5"/><text class="soft" x="118" y="92.5">Pune</text><rect class="box" x="20" y="104" width="56" height="26" rx="5"/><text x="48" y="122.5">Ira</text><rect class="box" x="80" y="104" width="76" height="26" rx="5"/><text x="118" y="122.5">Goa</text><rect class="box" x="20" y="134" width="56" height="26" rx="5"/><text x="48" y="152.5">Tom</text><rect class="box" x="80" y="134" width="76" height="26" rx="5"/><text x="118" y="152.5">Goa</text>
  <path d="M182 100L260.0 100.0"/><path class="solid" d="M268 100L258.0 94.0L258.0 106.0z"/>
  <text class="code" x="360" y="18">after</text><text class="soft" x="320" y="38">person</text><text class="soft" x="390" y="38">city</text><rect class="box" x="290" y="44" width="56" height="26" rx="5"/><text x="318" y="62.5">Ira</text><rect class="box" x="350" y="44" width="76" height="26" rx="5"/><text x="388" y="62.5">Pune</text><rect class="box" x="290" y="74" width="56" height="26" rx="5"/><text x="318" y="92.5">Ira</text><rect class="box" x="350" y="74" width="76" height="26" rx="5"/><text x="388" y="92.5">Goa</text><rect class="box" x="290" y="104" width="56" height="26" rx="5"/><text x="318" y="122.5">Tom</text><rect class="box" x="350" y="104" width="76" height="26" rx="5"/><text x="388" y="122.5">Goa</text>
</svg>
== alt
Before distinct there are four rows, two of them Ira Pune. After distinct there are three: one of the identical rows is gone.
@end

@predict sql How many rows come back?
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
`distinct` isn't attached to `person`, the column it stands next to. The two `Ira, Pune` rows match in every column, so one goes. `Ira, Goa` differs in `city`, so Ira appears twice.
@end

### One page of a long list

`limit 5` keeps at most five rows. `offset 10` skips ten first. A website uses the pair to show page 3.

@pic limit 5 offset 10
<svg viewBox="0 0 460 140">
  <rect class="dash" x="12" y="30" width="136" height="70" rx="10"/><text x="80" y="60">page 1</text><text class="soft" x="80" y="84">rows 1 to 5</text>
  <rect class="dash" x="162" y="30" width="136" height="70" rx="10"/><text x="230" y="60">page 2</text><text class="soft" x="230" y="84">rows 6 to 10</text>
  <rect class="mark" x="312" y="30" width="136" height="70" rx="10"/><text x="380" y="60">page 3</text><text class="soft" x="380" y="84">rows 11 to 15</text>
  <text class="soft" x="155" y="126">offset 10 skips these</text>
  <text class="soft" x="380" y="126">limit 5</text>
</svg>
== alt
Three pages of five rows. offset 10 skips pages 1 and 2, and limit 5 keeps page 3.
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
Skip two pages of five, then keep five. Without a second key, equal scores could come back in a different order next time, and a player could show up on two pages or none. End a paged sort with something that's different in every row.
@end

## The order it's worked out in

You write `select` first. But nobody can pick columns before knowing which table they come from. A query's meaning is built in another order.

@rule The logical order of a query
| Step | Clause | What it does |
|---|---|---|
| 1 | `from`, `join` | gathers the starting rows |
| 2 | `where` | keeps rows that pass a test |
| 3 | `group by` | puts rows into groups |
| 4 | `having` | keeps groups that pass a test |
| 5 | `select` | works out the result columns |
| 6 | `distinct` | removes repeated rows |
| 7 | `order by` | sorts |
| 8 | `limit`, `offset` | skips and cuts |

A **clause** is one of these pieces of a query. Steps 2 to 4 and `join` come in later lessons.
@end

This is a **model** for working out the answer. The database may do the work another way, as long as the answer is the same.

@viz Which two artists come first in the alphabet?
The highlighted line is the clause being applied.
== code
select distinct artist
from songs
order by artist
limit 2;
== draw
def g(r, cols, name): return grid(r, col_names=cols, name=name)
songs = [["Harbour", "Nila"], ["Paper Boats", "Oskar"], ["Low Tide", "Nila"], ["Signal", "Meru"], ["Lantern", "Oskar"]]
a = [[s[1]] for s in songs]
d = list(dict.fromkeys(s[1] for s in songs))
show(2, g(songs, ["title", "artist"], "after from"), note="Step 1, `from songs`. The starting point is the whole table. Two of its columns are shown here.")
show(1, g(a, ["artist"], "after select"), note="Step 5, `select artist`. The select list keeps one column and every row.", ask=("How many rows will distinct leave?", ["3", "5", "2"]))
show(1, g([[x] for x in d], ["artist"], "after distinct"), note="Step 6, `distinct`. The second Nila and the second Oskar go.")
show(3, g([[x] for x in sorted(d)], ["artist"], "after order by"), note="Step 7, `order by artist`. Text sorts alphabetically.")
show(4, g([[x] for x in sorted(d)[:2]], ["artist"], "result"), note="Step 8, `limit 2`. The first two rows of the sorted result are kept.")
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
The written order is `select`, `from`, `order by`, `limit`, `offset`. `offset 1` skips Paper Boats, and `limit 2` keeps the next two. You write `offset` last, although the skipping happens first.
@end

@deep Comments, capitals and line breaks
A **comment** is a note the database ignores. `--` starts one that runs to the end of the line, and `/* ... */` wraps one of any length.

Keywords can be in capitals or small letters, and line breaks don't matter. People usually put one clause on each line.
@end

@ask
? Is `select *` bad?
It's fine while you look around. In a program, name your columns: the result stays the same when somebody adds a column to the table, and you don't fetch data you never use.
? Can I sort by a column I didn't select?
Yes, `select title from songs order by plays` works. With `distinct` it stops making sense, because one result row may stand for several `plays` values, and PostgreSQL refuses it.
? Can `order by` use the alias?
Yes. `order by` runs after `select`, so the new name exists by then: `select plays * 3 as minutes from songs order by minutes`.
@end

@card In what order is a query worked out? :: from and joins, where, group by, having, select, distinct, order by, limit and offset.
@card What order do rows come in without <code>order by</code>? :: No order is promised, even if it looked stable so far.
@card What does <code>distinct</code> compare? :: The whole result row, every column in the select list.
