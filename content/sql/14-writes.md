---
title: Insert, update, delete
goal: Change exactly the rows you mean, and see what changed.
min: 26
---
So far every query has only looked. A shop also has to add a new plant to its list, put a price up and remove a line it no longer sells. Three statements do that, and one missing line in any of them can change every row you have.

@predict sql Columns a and b hold 1 and 2. What do they hold afterwards?
create table pair(a integer, b integer);
insert into pair values (1, 2);
update pair set a = b, b = a;
select a, b from pair;
== options
2 | 1
2 | 2
1 | 1
== output
2 | 1
== why
They swap. If you expected `2 | 2`, you read the two assignments as happening one after the other. They don't: the next walkthrough shows why.
@end

## Changing rows that exist

`update` names a table, says which columns get which new values, and says which rows with `where`.

```sql
update plants set price = price + 20, stock = stock - 1 where id = 3;
```

@rule How an update runs
1. `where` picks the rows. It's the same test, row by row, as in `select`. With no `where`, **every row** is picked.
2. For each picked row, every expression to the right of an `=` is worked out from the row **as it was before the statement**.
3. Then all the new values are written into the row together.
4. If any row would break a rule of the table, such as repeating a primary key, the whole statement fails and no row changes.
@end

@walk sql Swapping two columns
== code
update pair
set a = b,
    b = a;
== step 1
| row Stored row: a = 1 | b = 2
There is no `where`, so every row is picked. Here that's one row.
== step 2
| row Stored row: a = 1 | b = 2
| row New values: a = 2
| ask: Next comes b = a. What will the new b be? :: 1, from the old row | 2, the new value of a
The right side of `a = b` reads `b` from the old row, which holds 2. Nothing has been written yet.
== step 3
| row New values: a = 2 | b = 1
The right side of `b = a` also reads the old row, where `a` is still 1.
== step 1 2 3
| row Stored row: a = 2 | b = 1
| row New values:
Now both new values are written at once. The order you list the assignments in makes no difference.
@end

The same rule makes `set price = price * 2, old_price = price` safe: `old_price` gets the price from before.

## Deleting rows

`delete from plants where stock = 0;` removes whole rows. There are no columns to list, because a row goes or stays. `delete from plants;` with nothing after it empties the table.

Neither SQL nor the database asks "are you sure?". The habit that protects you is to **run the condition as a `select` first**:

```sql
select * from plants where supplier = 'Hill Farm' and stock = 0;   -- read the list
delete from plants where supplier = 'Hill Farm' and stock = 0;     -- same condition
```

@spot sql Hill Farm put its prices up by 10. One line of this script changes rows nobody meant to change. Which?
== code
select name, price from plants where supplier = 'Hill Farm';  ~~ a look before the change, which is the right habit
update plants set price = price + 10;  --!!
delete from plants where stock = 0 and discontinued = 1;  ~~ it has a where with both conditions
select name, price from plants order by name;  ~~ only reads
== why
The check on the first line had a `where`, and the update lost it. Every plant from every supplier is now 10 dearer. Copy the condition from your `select`, don't retype it from memory.
@end

## Adding rows

You've written `insert into ... values` since the first lesson. Three things are worth adding.

- **Name the columns.** `insert into plants (name, price) values ('Fern', 120);` still works after someone adds a column to the table.
- **Columns you leave out get their default.** That's the value given by `default` in `create table`, or NULL if none was given. An `integer primary key` you leave out gets a new number.
- **Rows can come from a query.** `insert into archive (id, name) select id, name from plants where stock = 0;` inserts one row for each row the `select` returns. One statement can also take many rows: `values (...), (...), (...)`.

Add `returning` to any of the three statements and it hands back the rows it touched, so you don't need a second query. `insert` and `update` return the new values, and `delete` returns the rows that are now gone. Without it, the database still counts the changed rows. In SQLite you can ask with `select changes();`, and every database library gives you that number after a write.

@predict sql The nursery fixes a price by deleting the row and inserting it again
create table plants(id integer primary key, name text, price integer, stock integer default 0);
insert into plants(name, price, stock) values ('Aloe', 90, 7), ('Basil', 40, 12);
delete from plants where name = 'Aloe';
insert into plants(name, price) values ('Aloe', 95);
select id, name, price, stock from plants where name = 'Aloe';
== options
1 | Aloe | 95 | 7
3 | Aloe | 95 | 0
3 | Aloe | 95 | 7
== output
3 | Aloe | 95 | 0
== why
The new row is a new row. It gets a new id, and `stock` takes its default because the insert didn't mention it. An `update` would have changed one value and kept the rest, including the id that other tables may point to. Delete and insert is not the same as update.
@end

## Updating from another table

A delivery arrives as a second table, and each plant's stock should go up by the delivered amount. `update ... from` joins the table being changed to another one.

```sql
update plants set stock = plants.stock + d.qty
from delivery as d
where d.plant_id = plants.id;
```

The `where` does the matching here, so leaving out the join condition is as dangerous as leaving out `where`. One catch: if `delivery` has two rows for the same plant, the plant is updated **once**, with one of the two, and you don't get to choose which. Add the rows up first, with `group by` in a subquery.

@code sql Take in a delivery
`delivery` can hold several boxes of the same plant. Add the total delivered to each plant's `stock`. Plants with no delivery stay as they are.
== seed
create table plants(id integer primary key, name text, stock integer not null);
insert into plants values (1,'Aloe',5),(2,'Basil',0),(3,'Cactus',9);
create table delivery(plant_id integer, qty integer);
insert into delivery values (1,10),(1,4),(2,6);
== starter
update plants set stock = plants.stock + d.qty
from delivery as d
where d.plant_id = plants.id;
== solution
update plants set stock = plants.stock + d.qty
from (select plant_id, sum(qty) as qty from delivery group by plant_id) as d
where d.plant_id = plants.id;
== tests
select id, stock from plants order by id;
== wrong
update plants set stock = stock + coalesce((select sum(qty) from delivery), 0);
== wrong
update plants set stock = (select sum(qty) from delivery where plant_id = plants.id);
== hint
Plant 1 has two boxes. Run the starter and see what its stock becomes.
== hint
Make one row per plant before joining: `select plant_id, sum(qty) as qty from delivery group by plant_id`, in brackets, after `from`.
== why
The starter adds only one of plant 1's two boxes. Another idea people try, `set stock = (select sum(qty) ...)` with no `where`, replaces the old stock, and plants that got nothing would be set to NULL, which this `not null` column refuses. Add the boxes up first, then match.
@end

## Insert, or update if it's already there

A supplier sends a price list. Some plants are new and some you already sell. Each plant has a product code, `sku`, which is the table's primary key or is marked `unique`, meaning no two rows may share it. So a plain `insert` fails on the plants you have. An **upsert** says what to do instead.

```sql
insert into stock (sku, qty) values ('AL-1', 5)
on conflict (sku) do update set qty = qty + excluded.qty;
```

@rule How an upsert decides, for each row to be inserted
1. Try the insert.
2. If it would repeat a value in the column named after `on conflict` (which must be a primary key or unique), don't insert. Run the `do update` on the row that's already there.
3. Inside the `do update`, a bare column such as `qty` means the value already **stored**. `excluded.qty` means the value you **tried to insert**.
4. `do nothing` in place of `do update ...` leaves the stored row alone.
5. Other rules a table can have, such as `not null` (a value is required) or `check` (a condition must hold), still fail the statement. An upsert only catches the repeat.
@end

@walk sql One upsert misses, one hits
The table already holds `AL-1` with 7.
== code
insert into stock (sku, qty)
values ('BA-2', 3), ('AL-1', 5)
on conflict (sku)
do update set qty = qty + excluded.qty;
== step 2
| row Table: AL-1 has 7
| row Incoming: BA-2 with 3 | AL-1 with 5
Each incoming row is decided on its own.
== step 3
| row Table: AL-1 has 7 | BA-2 has 3
| row Incoming: AL-1 with 5
No row has the sku `BA-2`, so it's an ordinary insert. The `do update` part is ignored for this row.
== step 3
| ask: AL-1 is already there. What will its qty be? :: 12 | 5 | 7
`AL-1` would repeat a primary key, so the insert is abandoned for this row.
== step 4
| row Table: AL-1 has 12 | BA-2 has 3
| row Incoming:
`qty` is the stored 7 and `excluded.qty` is the 5 that was turned away. 7 plus 5 is 12. Writing `set qty = excluded.qty` would have replaced 7 with 5.
@end

The upsert also works with `insert into ... select`. SQLite has one quirk there: it can't tell whether the word `on` starts a join or your conflict clause, so give the `select` a `where`, if need be `where true`. PostgreSQL has no such problem. It does want `stock.qty` for the stored value where SQLite accepts plain `qty`.

@code sql Apply the price list
`price_list` has each `sku` once. Add the new plants to `plants`. For plants you already sell, take the new price and **keep the stock**.
== seed
create table plants(sku text primary key, price integer not null, stock integer not null default 0);
insert into plants values ('AL',90,7),('BA',40,12);
create table price_list(sku text, price integer);
insert into price_list values ('AL',95),('CA',150),('BA',40);
== seed2
create table plants(sku text primary key, price integer not null, stock integer not null default 0);
insert into plants values ('ZZ',1,3);
create table price_list(sku text, price integer);
insert into price_list values ('ZZ',2),('YY',5);
== starter
insert into plants (sku, price)
select sku, price from price_list;
== solution
insert into plants (sku, price)
select sku, price from price_list where true
on conflict (sku) do update set price = excluded.price;
== tests
select sku, price, stock from plants order by sku;
== wrong
delete from plants where sku in (select sku from price_list);
insert into plants (sku, price) select sku, price from price_list;
== wrong
insert into plants (sku, price) select sku, price from price_list where true on conflict (sku) do nothing;
== hint
The starter fails on the first plant you already sell, and then nothing at all is inserted.
== hint
`on conflict (sku) do update set price = excluded.price`, and remember `where true` before it.
== why
Only the columns named after `set` change, so `stock` survives. Deleting and inserting again gets the prices right and sets every old stock to 0.
@end

## Keeping what you delete

Sometimes a row must disappear from the shop but stay on record, because old orders point to it. A **soft delete** adds a column such as `deleted_at` and writes the date into it with `update`, in place of a `delete`.

The price is that every query now has to say `where deleted_at is null`, and the one that forgets shows dead rows. Unique rules still count those rows too, so a removed email address can't sign up again without extra work. Use soft delete when you have a reason to keep the row, such as history or undo. Delete for real otherwise, and especially when a person has asked you to erase their data.

@code sql Merge the stock count
Staff counted the shelves into `count_sheet`. A plant can appear on several lines, one per shelf. Some counted plants aren't in `stock` yet. Make `stock` match the count: **set** each counted plant's `qty` to its total (don't add), insert the new ones, and set `qty` to 0 for plants nobody counted. Delete nothing.
== seed
create table stock(sku text primary key, qty integer not null check (qty >= 0), shelf_label text);
insert into stock values ('AL',7,'blue'),('BA',12,'red'),('DA',4,'red');
create table count_sheet(sku text, qty integer);
insert into count_sheet values ('AL',3),('CA',5),('AL',2),('BA',12);
== seed2
create table stock(sku text primary key, qty integer not null check (qty >= 0), shelf_label text);
insert into stock values ('X',1,'a'),('Y',2,'b');
create table count_sheet(sku text, qty integer);
insert into count_sheet values ('Z',1),('Z',1),('Z',1);
== starter
insert into stock (sku, qty)
select sku, qty from count_sheet where true
on conflict (sku) do update set qty = excluded.qty;
== solution
update stock set qty = 0
where sku not in (select sku from count_sheet);

insert into stock (sku, qty)
select sku, sum(qty) from count_sheet where true group by sku
on conflict (sku) do update set qty = excluded.qty;
== tests
select sku, qty, shelf_label from stock order by sku;
== wrong
insert into stock (sku, qty) select sku, sum(qty) from count_sheet where true group by sku on conflict (sku) do update set qty = excluded.qty;
== wrong
insert into stock (sku, qty) select sku, qty from count_sheet where true on conflict (sku) do update set qty = qty + excluded.qty; update stock set qty = 0 where sku not in (select sku from count_sheet);
== wrong
delete from stock; insert into stock (sku, qty) select sku, sum(qty) from count_sheet group by sku;
== hint
There are two jobs: plants on the sheet, and plants missing from it. One statement each.
== hint
For the sheet: group by `sku`, then upsert with `set qty = excluded.qty`. For the rest: `update ... where sku not in (select sku from count_sheet)`.
== why
Grouping first matters for the same reason as with the delivery: `AL` is on two lines. `not in` is safe here only because `count_sheet.sku` has no NULLs. If it could, use `not exists`. Running these two statements as one unit, so nobody sees the half-done state, is what transactions are for.
@end

@deep Which row counts in "changes"
`changes()` counts rows the last statement inserted, updated or deleted itself. An update that sets a column to the value it already had still counts the row, because the row was picked and written. Rows changed as a side effect, for example by a foreign key action, aren't counted.

`returning` promises nothing about order. If you need sorted output, sort it in your program.
@end

@ask
? Can I undo a delete?
Only inside a transaction that hasn't been committed yet, which comes later in this unit. After that, you need a backup.
? Does `insert or replace` do the same as an upsert?
No. `or replace` deletes the old row and inserts the new one, so columns you didn't mention go back to their defaults. It's SQLite's own, and the upsert is nearly always what you meant.
? How do I empty a huge table quickly?
`delete from t;` works everywhere. PostgreSQL also has `truncate`, which throws the table's storage away without visiting each row.
@end

@card In <code>update t set a = b, b = a</code>, which values do the right sides read? :: The row as it was before the statement, so the two columns swap.
@card What should you run before an <code>update</code> or <code>delete</code>? :: A <code>select</code> with the same <code>where</code>, and read what it returns.
@card In an upsert, what do <code>qty</code> and <code>excluded.qty</code> mean? :: <code>qty</code> is the stored value. <code>excluded.qty</code> is the value you tried to insert.
