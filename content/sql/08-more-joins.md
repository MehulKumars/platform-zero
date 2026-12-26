---
title: Self joins, full joins and fan-out
goal: Choose the right shape of join and keep rows from being counted twice.
min: 20
v: 2
needs: sql/joins
---
A walking club wants to list every possible pair of hikers who could share a tent. There's only one table, so both halves of a pair come out of it.

@predict sql How many rows come back?
create table hikers(id integer primary key, name text);
insert into hikers values (1,'Ira'),(2,'Jon'),(3,'Kim');

select count(*)
from hikers a
join hikers b on a.id <> b.id;
== options
3
6
9
== output
6
== why
Six rows: 9 pairs, minus the 3 where a hiker is next to themselves. But Ira with Jon and Jon with Ira are the same tent. Writing `a.id < b.id` instead keeps each pair once, giving 3 rows.
@end

@pic Six pairs, three tents
<svg viewBox="0 0 460 178">
  <rect class="main" x="20" y="24" width="130" height="34" rx="7"/><text x="85" y="46">Ira + Jon</text>
  <rect class="main" x="165" y="24" width="130" height="34" rx="7"/><text x="230" y="46">Ira + Kim</text>
  <rect class="main" x="310" y="24" width="130" height="34" rx="7"/><text x="375" y="46">Jon + Kim</text>
  <rect class="dash" x="20" y="94" width="130" height="34" rx="7"/><text x="85" y="116">Jon + Ira</text>
  <rect class="dash" x="165" y="94" width="130" height="34" rx="7"/><text x="230" y="116">Kim + Ira</text>
  <rect class="dash" x="310" y="94" width="130" height="34" rx="7"/><text x="375" y="116">Kim + Jon</text>
  <text class="soft" x="230" y="160">the lower row is the same three tents again</text>
</svg>
== alt
Three hikers make six ordered pairs, but only three different tents: the lower three are the upper three the other way round.
@end

## A table joined to itself

This is a **self join**. There's still only one stored table. You read it twice under two aliases, and the usual rule applies: every pair of an `a` row and a `b` row, keep those where `on` is true.

@word self join, self joins :: Joining a table to itself, under two aliases, such as each person next to their manager.

The aliases are required, or `name` could mean either copy. The same idea follows a pointer that stays inside one table.

@pic manager_id points within the table
<svg viewBox="0 0 460 178">
  <text class="code" x="175" y="16">staff</text><text class="soft" x="70" y="36">id</text><text class="soft" x="150" y="36">name</text><text class="soft" x="255" y="36">manager_id</text><rect class="main" x="40" y="42" width="56" height="26" rx="5"/><text x="68" y="60.5">1</text><rect class="box" x="100" y="42" width="96" height="26" rx="5"/><text x="148" y="60.5">Meera</text><rect class="box" x="200" y="42" width="106" height="26" rx="5"/><text x="253" y="60.5">NULL</text><rect class="box" x="40" y="72" width="56" height="26" rx="5"/><text x="68" y="90.5">2</text><rect class="box" x="100" y="72" width="96" height="26" rx="5"/><text x="148" y="90.5">Omar</text><rect class="main" x="200" y="72" width="106" height="26" rx="5"/><text x="253" y="90.5">1</text><rect class="box" x="40" y="102" width="56" height="26" rx="5"/><text x="68" y="120.5">3</text><rect class="box" x="100" y="102" width="96" height="26" rx="5"/><text x="148" y="120.5">Lena</text><rect class="main" x="200" y="102" width="106" height="26" rx="5"/><text x="253" y="120.5">1</text><rect class="box" x="40" y="132" width="56" height="26" rx="5"/><text x="68" y="150.5">4</text><rect class="box" x="100" y="132" width="96" height="26" rx="5"/><text x="148" y="150.5">Tariq</text><rect class="box" x="200" y="132" width="106" height="26" rx="5"/><text x="253" y="150.5">2</text>
  <path d="M316 87h40v-30h-34M346 87v30h-30"/>
  <path class="solid" d="M312 57l10-6v12z"/>
  <text class="soft" x="398" y="92">their</text>
  <text class="soft" x="398" y="110">manager</text>
</svg>
== alt
In the staff table, Omar's and Lena's manager_id is 1, which is the id of Meera in the same table. Meera has none.
@end

@code sql Who reports to whom
Show each person's `name` and their manager's name as `manager`. People with no manager show `none`. Sort by the person's name.
== seed
create table staff(id integer primary key, name text, manager_id integer);
insert into staff values (1,'Meera',null),(2,'Omar',1),(3,'Lena',1),(4,'Tariq',2);
== seed2
create table staff(id integer primary key, name text, manager_id integer);
insert into staff values (5,'Zoya',8),(8,'Bo',null),(9,'Ana',5),(10,'Cy',null);
== starter
select name, manager_id as manager
from staff;
== solution
select p.name, coalesce(m.name, 'none') as manager
from staff p
left join staff m on m.id = p.manager_id
order by p.name;
== ordered
== wrong
select p.name, m.name from staff p join staff m on m.id = p.manager_id order by p.name;
== wrong
select p.name, coalesce(m.name, 'none') from staff p left join staff m on m.manager_id = p.id order by p.name;
== hint
You need two copies of `staff`. Give them aliases that say their role, such as `p` and `m`.
== hint
The manager is the row whose `id` equals this person's `manager_id`. The person at the top must not vanish.
== why
`on m.id = p.manager_id` finds the manager. Swapping it to `m.manager_id = p.id` finds the people **below** each person, which is a different question with the same shape.
@end

### on isn't only for =

Any condition works. Here each parcel finds its price band.

@see sql A band for each parcel
create table parcels (id integer, grams integer);
create table bands (min_g integer, max_g integer, price integer);
insert into parcels values (1, 200), (2, 500);
insert into bands values (0, 500, 40), (500, 2000, 90);
select p.id, p.grams, b.price
from parcels p
join bands b on p.grams >= b.min_g and p.grams < b.max_g
order by p.id;
== output
1 | 200 | 40
2 | 500 | 90
== note
`>=` on one end and `<` on the other put a parcel of exactly 500 grams in one band, not two. Bands that overlap would list a parcel twice.
@end

## Keeping the other side, or both

`right join` keeps every row of the **right** table, as `left join` does from the other end. `full join` keeps unmatched rows from **both**.

@pic Which rows each join keeps
<svg viewBox="0 0 460 188">
  <text class="code" x="56" y="32">join</text>
  <rect class="dash" x="120" y="10" width="106" height="34" rx="6"/><text class="soft" x="173" y="32">left only</text>
  <rect class="main" x="232" y="10" width="106" height="34" rx="6"/><text x="285" y="32">matched</text>
  <rect class="dash" x="344" y="10" width="106" height="34" rx="6"/><text class="soft" x="397" y="32">right only</text>
  <text class="code" x="56" y="76">left</text>
  <rect class="main" x="120" y="54" width="106" height="34" rx="6"/><text x="173" y="76">left only</text>
  <rect class="main" x="232" y="54" width="106" height="34" rx="6"/><text x="285" y="76">matched</text>
  <rect class="dash" x="344" y="54" width="106" height="34" rx="6"/><text class="soft" x="397" y="76">right only</text>
  <text class="code" x="56" y="120">right</text>
  <rect class="dash" x="120" y="98" width="106" height="34" rx="6"/><text class="soft" x="173" y="120">left only</text>
  <rect class="main" x="232" y="98" width="106" height="34" rx="6"/><text x="285" y="120">matched</text>
  <rect class="main" x="344" y="98" width="106" height="34" rx="6"/><text x="397" y="120">right only</text>
  <text class="code" x="56" y="164">full</text>
  <rect class="main" x="120" y="142" width="106" height="34" rx="6"/><text x="173" y="164">left only</text>
  <rect class="main" x="232" y="142" width="106" height="34" rx="6"/><text x="285" y="164">matched</text>
  <rect class="main" x="344" y="142" width="106" height="34" rx="6"/><text x="397" y="164">right only</text>
</svg>
== alt
join keeps matched rows only. left join also keeps left only rows, right join also keeps right only rows, and full join keeps all three.
@end

@rule Which rows survive
Each of these starts from the pairs where `on` is true.

| Join | Also keeps |
|---|---|
| `join` | nothing else |
| `left join` | unmatched left rows, NULLs on the right |
| `right join` | unmatched right rows, NULLs on the left |
| `full join` | both of the above |
| `cross join` | has no `on`: every pair is the result |
@end

A full join compares two lists that should agree. A row found on one side only has NULL in all the other side's columns, **including the key**. So write `coalesce(a.ref, b.ref)` to get whichever exists.

@fill sql Make every key show, and mark where each one was found
== code
create table mine(sku text);
create table theirs(sku text);
insert into mine values ('A1'),('B2');
insert into theirs values ('B2'),('C3');

select [[coalesce]](m.sku, t.sku) as sku,
       m.sku is not null as in_mine,
       t.sku is not null as in_theirs
from mine m
[[full||full outer]] join theirs t on t.sku = m.sku
order by 1;
== output
A1 | 1 | 0
B2 | 1 | 1
C3 | 0 | 1
== why
SQLite writes true as 1 and false as 0. `order by 1` sorts by the first column in the select list. A left join would have lost `C3`, which only the other list has.
@end

With `using (ref)`, the one `ref` column that comes out already does that for you.

## Rows for things that didn't happen

A join can only show rows that exist. If no one booked the Blue room on Tuesday, grouping the bookings will never produce a "Blue, Tuesday, 0" line.

So make the lines first. `cross join` gives every room with every day. Then `left join` the bookings onto those lines.

@viz Make every line, then attach the facts
Two rooms, three days, three bookings.
== draw
rooms = ["Blue", "Red"]
days = ["Mon", "Tue", "Wed"]
bookings = [("Blue", "Mon"), ("Blue", "Mon"), ("Red", "Wed")]
show(grid([[r, d] for r, d in bookings], col_names=["room", "day"], name="bookings"),
     note="These are the only facts stored. Nothing here says that Blue was free on Tuesday.")
cells = [[r, d] for r in rooms for d in days]
show(grid(cells, col_names=["room", "day"], name="rooms cross join days"),
     note="`cross join` makes every pair: 2 rooms times 3 days is 6 lines. Each line is a question, \"how many bookings here?\"")
joined = []
for r, d in cells:
    hits = [b for b in bookings if b == (r, d)]
    joined += [[r, d, "found"] for _ in hits] or [[r, d, "NULL"]]
empty = [(i, k) for i, row in enumerate(joined) if row[2] == "NULL" for k in range(3)]
show(grid(joined, col_names=["room", "day", "booking"], hi=empty, name="left join bookings"),
     note="Both conditions go in `on`: same room **and** same day. Blue on Monday matches twice, so it has two rows. The highlighted lines matched nothing and got NULL.",
     ask=("Grouping by room and day, what should the count count?", ["a column from bookings", "every row, with count(*)", "the room column of the full list"]))
show(grid([[r, d, sum(b == (r, d) for b in bookings)] for r, d in cells], col_names=["room", "day", "n"], name="after group by"),
     note="Group by the room and day from the full list, not from the booking, and count something from `bookings`. Those rows count as 0.")
@end

@code sql A calendar with no holes
Show every room and day with its number of bookings as `n`, zeros included. Order by room name, then day.
== seed
create table rooms(id integer primary key, name text);
create table days(day text primary key);
create table bookings(id integer primary key, room_id integer, day text);
insert into rooms values (1,'Blue'),(2,'Red');
insert into days values ('2026-03-02'),('2026-03-03'),('2026-03-04');
insert into bookings values (1,1,'2026-03-02'),(2,1,'2026-03-02'),(3,2,'2026-03-04');
== seed2
create table rooms(id integer primary key, name text);
create table days(day text primary key);
create table bookings(id integer primary key, room_id integer, day text);
insert into rooms values (4,'Oak'),(5,'Elm'),(6,'Fig');
insert into days values ('2026-05-01'),('2026-05-02');
insert into bookings values (1,5,'2026-05-02'),(2,9,'2026-05-01');
== starter
select r.name, b.day, count(*) as n
from rooms r
join bookings b on b.room_id = r.id
group by r.id, b.day
order by r.name, b.day;
== solution
select r.name, d.day, count(b.id) as n
from rooms r
cross join days d
left join bookings b on b.room_id = r.id and b.day = d.day
group by r.id, d.day
order by r.name, d.day;
== ordered
== wrong
select r.name, d.day, count(*) as n from rooms r cross join days d left join bookings b on b.room_id = r.id and b.day = d.day group by r.id, d.day order by r.name, d.day;
== wrong
select r.name, d.day, count(b.id) as n from rooms r cross join days d left join bookings b on b.room_id = r.id group by r.id, d.day order by r.name, d.day;
== hint
Which two tables list all the lines you want? Combine them with `cross join` first.
== hint
The `left join` needs two conditions, joined with `and`: the room and the day.
== why
With only the room in `on`, each booking is attached to every day of its room. The join then "works" and counts the whole week in each cell.
@end

### Has a match, or has none

"Which customers have ordered?" keeps left rows that have a match, each **once**. That's a **semi-join**. A plain join repeats a customer per order, so it needs `distinct`.

"Which customers have never ordered?" keeps left rows with no match: an **anti-join**. Left join, then `where o.id is null`, testing a column that's never NULL in a real row.

@pic Semi-join and anti-join
<svg viewBox="0 0 460 150">
  <text class="soft" x="90" y="26">has orders</text>
  <text class="soft" x="370" y="26">has none</text>
  <rect class="good" x="44" y="40" width="92" height="34" rx="7"/><text x="90" y="62">Asha</text>
  <rect class="good" x="44" y="84" width="92" height="34" rx="7"/><text x="90" y="106">Chen</text>
  <rect class="mark" x="324" y="40" width="92" height="34" rx="7"/><text x="370" y="62">Ben</text>
  <text class="code" x="90" y="140">semi-join</text>
  <text class="code" x="370" y="140">anti-join</text>
  <path class="dash" d="M230 16v126"/>
</svg>
== alt
The customers split into those with orders, Asha and Chen, which a semi-join returns, and those with none, Ben, which an anti-join returns.
@end

@code sql Never ordered
List the `name` of every customer without a single order, sorted by name.
== seed
create table customers(id integer primary key, name text);
create table orders(id integer primary key, customer_id integer, note text);
insert into customers values (1,'Asha'),(2,'Ben'),(3,'Chen');
insert into orders values (10,1,null),(12,3,'gift');
== seed2
create table customers(id integer primary key, name text);
create table orders(id integer primary key, customer_id integer, note text);
insert into customers values (1,'Q'),(2,'P'),(3,'R');
insert into orders values (1,1,null),(2,null,'walk-in');
== starter
select name from customers;
== solution
select c.name
from customers c
left join orders o on o.customer_id = c.id
where o.id is null
order by c.name;
== ordered
== wrong
select c.name from customers c left join orders o on o.customer_id = c.id where o.note is null order by c.name;
== wrong
select name from customers where id not in (select customer_id from orders) order by name;
== hint
After a left join, an unmatched customer has NULL in every order column.
== hint
`note` can be NULL in a real order. Which order column can't be?
== why
`o.note is null` also catches real orders without a note. A plain `not in` falls into the trap from the lesson on NULL: one order with no customer, and the list comes back empty.
@end

## Fan-out

One order can have several payments, and also several items. Join both, and ask what one row stands for.

@walk sql Payments times items
Order 1 was paid in two parts of 50 and has three items.
== code
select o.id, sum(p.amount) as paid, count(i.sku) as items
from orders o
join payments p on p.order_id = o.id
join items i on i.order_id = o.id
group by o.id;
== step 2
| row payments: 50 | 50
| row items: pen | ink | pad
The facts: 100 was paid, and there are 3 items.
== step 3
| row joined rows: 50 | 50
Joining payments gives one row per payment. Two rows.
== step 4
| row joined rows: 50+pen | 50+ink | 50+pad | 50+pen | 50+ink | 50+pad
| ask: What will sum(p.amount) give now? :: 300 | 100 | 150
Each of those two rows matches all three items. 2 times 3 is 6 rows. A row now stands for "one payment next to one item", which means nothing in real life.
== step 1 5
| row result: id 1 | paid 300 | items 6
`sum` adds 50 six times and `count` sees six items. Each side was multiplied by the number of rows on the other side.
@end

This is **fan-out**: two "many" tables hanging off the same row multiply each other. `sum(distinct p.amount)` doesn't repair it: two real payments of 50 would be added once. Shrink each table to one row per order **before** joining. A query in brackets can stand where a table name stands.

@word fan-out :: When joining two "many" tables to one row multiplies them, so sums come out too big.

```sql
join (select order_id, sum(amount) as paid
      from payments
      group by order_id) p on p.order_id = o.id
```

@code sql Avoid the double count
For each order, show `id`, the total paid as `paid` and the number of items as `items`. An order without payments or items shows 0 there. Sort by `id`.
== seed
create table orders(id integer primary key);
create table payments(order_id integer, amount integer);
create table items(order_id integer, sku text);
insert into orders values (1),(2),(3);
insert into payments values (1,50),(1,50),(2,30);
insert into items values (1,'pen'),(1,'ink'),(1,'pad'),(2,'pen'),(3,'ink');
== seed2
create table orders(id integer primary key);
create table payments(order_id integer, amount integer);
create table items(order_id integer, sku text);
insert into orders values (7),(8);
insert into payments values (7,10),(7,5);
insert into items values (7,'a'),(7,'a');
== starter
select o.id, sum(p.amount) as paid, count(i.sku) as items
from orders o
left join payments p on p.order_id = o.id
left join items i on i.order_id = o.id
group by o.id
order by o.id;
== solution
select o.id, coalesce(p.paid, 0) as paid, coalesce(i.items, 0) as items
from orders o
left join (select order_id, sum(amount) as paid from payments group by order_id) p on p.order_id = o.id
left join (select order_id, count(*) as items from items group by order_id) i on i.order_id = o.id
order by o.id;
== ordered
== wrong
select o.id, coalesce(sum(distinct p.amount), 0), count(distinct i.sku) from orders o left join payments p on p.order_id = o.id left join items i on i.order_id = o.id group by o.id order by o.id;
== wrong
select o.id, p.paid, i.items from orders o join (select order_id, sum(amount) as paid from payments group by order_id) p on p.order_id = o.id join (select order_id, count(*) as items from items group by order_id) i on i.order_id = o.id order by o.id;
== hint
Write the two small queries first: paid per order, and items per order.
== hint
Left join both of them to `orders`, then use `coalesce` for the missing ones. No `group by` is needed outside.
== why
Each bracketed query has at most one row per order, so neither join can multiply anything.
@end

### Two books that should agree

The last job stacks three ideas: aggregate first, keep both sides, and treat "missing" as different.

@code sql Reconcile two sets of books
`bank(ref, amount)` can list one reference several times, because a payment may arrive in parts. `ledger(ref, amount)` has one row per reference. Show each reference where they **disagree**: `ref`, the bank's total as `bank` and the ledger's amount as `ledger`, with NULL where a side has nothing. Sort by ref.
== seed
create table bank(ref text, amount integer);
create table ledger(ref text, amount integer);
insert into bank values ('INV1',100),('INV2',40),('INV2',60),('INV3',75),('INV5',20);
insert into ledger values ('INV1',100),('INV2',100),('INV3',70),('INV4',55);
== seed2
create table bank(ref text, amount integer);
create table ledger(ref text, amount integer);
insert into bank values ('A',5),('A',5),('B',9),('C',3),('C',3);
insert into ledger values ('A',5),('B',9),('C',6),('D',1);
== starter
select *
from bank b
join ledger l on l.ref = b.ref
where b.amount <> l.amount;
== solution
select coalesce(b.ref, l.ref) as ref, b.total as bank, l.amount as ledger
from (select ref, sum(amount) as total from bank group by ref) b
full join ledger l on l.ref = b.ref
where b.total is distinct from l.amount
order by 1;
== ordered
== wrong
select coalesce(b.ref, l.ref), b.amount, l.amount from bank b full join ledger l on l.ref = b.ref where b.amount is distinct from l.amount order by 1;
== wrong
select coalesce(b.ref, l.ref), b.total, l.amount from (select ref, sum(amount) as total from bank group by ref) b full join ledger l on l.ref = b.ref where b.total <> l.amount order by 1;
== wrong
select b.ref, b.total, l.amount from (select ref, sum(amount) as total from bank group by ref) b left join ledger l on l.ref = b.ref where b.total is distinct from l.amount order by 1;
== hint
What should one row of `bank` stand for before you compare? One reference, with its total.
== hint
References can be missing from either side, so which join keeps both?
== hint
`x <> NULL` is NULL, so `where` drops it. The lesson on NULL has an operator that treats a missing value as different from a number.
== why
Three ideas stacked: aggregate first so parts don't look like mismatches, full join so neither side is lost, and `is distinct from` so that "missing" counts as a disagreement.
@end

@deep Where full join gets fussy
SQLite accepts any condition in a full join. PostgreSQL accepts a full join only when it has a way to run it by matching equal values, and rejects something like `full join b on a.x < b.y` with an error. In practice full joins compare keys with `=`, so you'll rarely notice.
@end

@ask
? Does anyone use `right join`?
Seldom. You can always swap the two tables and write `left join`, and most people find "keep what I started with" easier to read.
? How do I spot fan-out before it bites?
Say what one row means after each join. If it becomes "one A next to one B" where A and B have nothing to do with each other, stop. Counting rows before and after a join also shows it.
? Is there an anti-join keyword?
No. You write it as `left join ... is null` or as `not exists`, which you'll meet next.
@end

@card In a self join for pairs, why <code>a.id &lt; b.id</code>? :: It removes a row paired with itself, and keeps each pair once instead of in both orders.
@card How do you show days with zero events? :: Make every line first with a <code>cross join</code>, then <code>left join</code> the events and count an event column.
@card What is fan-out, and the fix? :: Two "many" tables joined to one row multiply each other. Aggregate each to one row per key before joining.
