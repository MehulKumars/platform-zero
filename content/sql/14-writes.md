---
title: Insert, update, delete
goal: Change exactly the rows you mean, and see what changed.
min: 20
v: 2
---
A plant nursery keeps its stock in a table. Today Basil gets dearer, a delivery comes in and one plant is dropped from sale.

| `id` | name | price | stock |
|---|---|---|---|
| 1 | Aloe | 90 | 7 |
| 2 | Basil | 40 | 12 |
| 3 | Cactus | 150 | 0 |

@pic Three ways to change a table
<svg viewBox="0 0 460 120">
  <rect class="good" x="10" y="30" width="140" height="50" rx="8"/><text class="code" x="80" y="60">insert</text><text class="soft" x="80" y="104">adds rows</text>
  <rect class="mark" x="160" y="30" width="140" height="50" rx="8"/><text class="code" x="230" y="60">update</text><text class="soft" x="230" y="104">changes values</text>
  <rect class="bad" x="310" y="30" width="140" height="50" rx="8"/><text class="code" x="380" y="60">delete</text><text class="soft" x="380" y="104">removes rows</text>
</svg>
== alt
insert adds rows, update changes values in rows that exist, and delete removes rows.
@end

@predict sql What is Basil's price afterwards?
create table plants(id integer primary key, name text, price integer);
insert into plants values (1,'Aloe',90),(2,'Basil',40);
update plants set price = price + 5 where id = 2;
select name, price from plants where id = 2;
== options
Basil | 45
Basil | 40
Basil | 5
== output
Basil | 45
== why
`where id = 2` picks Basil's row. The new price is worked out from the old one: 40 plus 5.
@end

## Change rows that exist

@anatomy sql An update, taken apart
update plants set price = price + 20 where id = 3;
== part update plants :: Table | Which table to change.
== part set price = price + 20 :: New values | Which columns, and what they become.
== part where id = 3 :: Rows | Which rows. Leave it out and all change.
@end

Several columns go in one `set`, separated by commas. Every right side reads the row **as it was before the statement**. That has a surprising result.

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

@rule How an update runs
1. `where` picks the rows. It's the same test, row by row, as in `select`. With no `where`, **every row** is picked.
2. For each picked row, every expression to the right of an `=` is worked out from the row **as it was before the statement**.
3. Then all the new values are written into the row together.
4. If any row would break a rule of the table, such as repeating a primary key, the whole statement fails and no row changes.
@end

## Delete rows, after looking

`delete from plants where stock = 0;` removes whole rows. `delete from plants;` with nothing after it empties the table.

The database doesn't ask "are you sure?". The habit that protects you is to **run the condition as a `select` first**.

@pic Look, then change
<svg viewBox="0 0 460 130">
  <rect class="box" x="10" y="20" width="200" height="56" rx="8"/><text class="code" x="110" y="45">select * from</text><text class="code" x="110" y="66">plants where …</text>
  <path d="M212 48h30"/><path class="solid" d="M250 48l-10-6v12z"/>
  <rect class="bad" x="250" y="20" width="200" height="56" rx="8"/><text class="code" x="350" y="45">delete from</text><text class="code" x="350" y="66">plants where …</text>
  <text class="soft" x="230" y="112">read the rows first, then keep the same where</text>
</svg>
== alt
A select with a where shows the rows. A delete with the same where removes exactly those.
@end

@spot sql Hill Farm put its prices up by 10. One line of this script changes rows nobody meant to change. Which?
== code
select name, price from plants where supplier = 'Hill Farm';  ~~ a look before the change, which is the right habit
update plants set price = price + 10;  --!!
delete from plants where stock = 0 and discontinued = 1;  ~~ it has a where with both conditions
select name, price from plants order by name;  ~~ only reads
== why
The check on the first line had a `where`, and the update lost it. Every plant from every supplier is now 10 dearer. Copy the condition from your `select`, don't retype it from memory.
@end

### Keeping what you delete

A **soft delete** adds a column such as `deleted_at` and writes the date into it with `update`, in place of a `delete`. Old orders can still point at the row.

The price is that every query must now say `where deleted_at is null`, and unique rules still count the hidden rows. Delete for real unless you need history or undo, and always when a person asks you to erase their data.

## Add rows

@anatomy sql An insert that names its columns
insert into plants (name, price) values ('Fern', 120), ('Mint', 30);
== part (name, price) :: Columns | Still right after someone adds a column.
== part ('Fern', 120), ('Mint', 30) :: Rows | One or many.
@end

A column you leave out gets the value given by `default` in `create table`, or NULL if none was given. A missing `integer primary key` gets a new number.

Rows can also come from a query: `insert into archive (id, name) select id, name from plants where stock = 0;`

### Seeing what changed

Add `returning` to any of the three statements and it hands back the rows it touched. `insert` and `update` give the new values, and `delete` gives the rows that are now gone. SQLite also has `select changes();` to count them.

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
The new row is a new row. It gets a new `id`, and `stock` takes its default because the insert didn't mention it. An `update` would have changed one value and kept the rest, including the `id` that other tables may point to. Delete and insert is not the same as update.
@end

## Change from another table

A delivery arrives as a second table, and each plant's stock should go up by what came. `update ... from` joins the table being changed to another one.

```sql
update plants set stock = plants.stock + d.qty
from delivery as d
where d.plant_id = plants.id;
```

The `where` does the matching, so forgetting it is as dangerous as ever.

@pic Two boxes, one update
<svg viewBox="0 0 460 150">
  <text class="code" x="90" y="20">delivery</text>
  <rect class="box" x="20" y="32" width="140" height="30" rx="6"/><text x="90" y="52">plant 1: 10</text>
  <rect class="box" x="20" y="70" width="140" height="30" rx="6"/><text x="90" y="90">plant 1: 4</text>
  <path d="M162 47L282 62"/><path class="solid" d="M290 63l-11 4.700 1.500-11.900z"/>
  <path class="dash" d="M162 85L290 70"/>
  <text class="code" x="370" y="20">plants</text>
  <rect class="main" x="292" y="48" width="156" height="34" rx="7"/><text x="370" y="70">plant 1: 5</text>
  <text class="soft" x="230" y="134">only one of the two boxes is used, and you can't pick which</text>
</svg>
== alt
Two delivery rows match one plant. The plant is updated only once, with one of them.
@end

So if a plant can match two rows, add them up first, with `group by` in a subquery.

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

## Insert, or update if it's there

A supplier sends a price list. Some plants are new and some you sell already. Each has a product code, `sku`, that no two rows may share, so a plain `insert` fails on the old ones. An **upsert** says what to do instead.

@word upsert :: An insert that updates the existing row when the new one would repeat its key.

@anatomy sql An upsert
insert into stock (sku, qty) values ('AL-1', 5)
on conflict (sku) do update set qty = qty + excluded.qty;
== part on conflict (sku) :: When | The sku is already there.
== part qty + excluded.qty :: Sum | Stored value plus the one turned away.
@end

`do nothing` in place of `do update ...` leaves the stored row alone. Only a repeated key is caught. A broken `not null` or `check` rule still fails.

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

### From a query

`insert into ... select` can upsert too. SQLite has one quirk: it can't tell whether `on` starts a join or your conflict clause, so give the `select` a `where`, if need be `where true`. PostgreSQL wants `stock.qty` for the stored value.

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

### Both jobs at once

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
Grouping first matters for the same reason as with the delivery: `AL` is on two lines. `not in` is safe here only because `count_sheet.sku` has no NULLs. If it could, use `not exists`. Running these two statements as one unit, so nobody sees the half-done state, comes later in this unit.
@end

@deep Which row counts in "changes"
`changes()` counts rows the last statement inserted, updated or deleted itself. An update that sets a column to the value it already had still counts the row, because the row was picked and written. Rows changed indirectly, for example by a foreign key action, aren't counted.

`returning` comes back in no guaranteed order. If you need sorted output, sort it in your program.
@end

@ask
? Can I undo a delete?
Once the statement has been saved, only from a backup. Holding changes back until you're sure comes later in this unit.
? Does `insert or replace` do the same as an upsert?
No. `or replace` deletes the old row and inserts the new one, so columns you didn't mention go back to their defaults. It's SQLite's own, and the upsert is nearly always what you meant.
? How do I empty a huge table quickly?
`delete from t;` works everywhere. PostgreSQL also has `truncate`, which throws the table's storage away without visiting each row.
@end

@card In <code>update t set a = b, b = a</code>, which values do the right sides read? :: The row as it was before the statement, so the two columns swap.
@card What should you run before an <code>update</code> or <code>delete</code>? :: A <code>select</code> with the same <code>where</code>, and read what it returns.
@card In an upsert, what do <code>qty</code> and <code>excluded.qty</code> mean? :: <code>qty</code> is the stored value. <code>excluded.qty</code> is the value you tried to insert.
