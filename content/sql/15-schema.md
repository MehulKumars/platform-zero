---
title: Tables that protect themselves
goal: Design tables where bad data can't get in, and change several rows as one step.
min: 11
---
@quiz An `orders` table has a `customer_name` and `customer_phone` on every row. A customer changes their phone. What goes wrong?
- Nothing | Which phone is right, when old rows say one thing and new rows another?
+ You must update every row, and missing one leaves two truths | Right. Store each fact once and point to it with an id. That's **normalisation**.

@end

There's an important exception. An order should keep the **price at the time of sale**, even though the product's price is stored elsewhere. That isn't a duplicate. It's a different fact.

@code sql Guard the table
Write a `create table` for `bookings` with an `id`, a `seat` that must be present, a `show_id` that must be present, and a `price` that can't be negative. The same seat can't be booked twice for one show.
== seed
create table shows(id integer primary key);
insert into shows values (1),(2);
== starter
create table bookings(
  id integer primary key,
  seat text,
  show_id integer,
  price integer
);
== solution
create table bookings(
  id integer primary key,
  seat text not null,
  show_id integer not null references shows(id),
  price integer not null check (price >= 0),
  unique (show_id, seat)
);
== tests
insert or ignore into bookings(seat, show_id, price) values ('A1', 1, 100), ('A1', 1, 100), ('A1', 2, 100), (null, 1, 5), ('A2', null, 5), ('A3', 1, -1); select show_id, seat, price from bookings order by 1, 2;
== wrong
create table bookings(id integer primary key, seat text not null unique, show_id integer not null references shows(id), price integer check (price >= 0));
== hint
`not null` requires a value, and `check (price >= 0)` sets a rule.
== hint
The uniqueness rule covers two columns together: `unique (show_id, seat)` on its own line.
== why
Your app may check these things too. But two requests can arrive at the same moment, and only the database sees both. Rules in the database are the last line of defence.
@end

Some changes belong together. Moving money takes two updates, and doing only one is a disaster. A **transaction** makes them all-or-nothing:

```sql
begin;
update accounts set balance = balance - 100 where id = 1;
update accounts set balance = balance + 100 where id = 2;
commit;    -- or rollback, and neither happened
```

@predict sql
create table acc(id integer, bal integer);
insert into acc values (1, 100);
begin;
update acc set bal = 0;
rollback;
select bal from acc;
== output
100
== why
`rollback` undid everything since `begin`.
@end

@quiz Two people buy the last ticket at the same moment. Both requests read `stock = 1`, then both write `stock = 0`. What's the best fix?
- Read the stock twice | The gap between reading and writing is still there.
+ `update tickets set stock = stock - 1 where id = 7 and stock > 0`, then check that one row changed | Right. The check and the change happen in one step, so only one of them can win.
- Make the server faster | The gap gets smaller, and the bug gets harder to find.

@end

@ask
? What does ACID stand for?
Atomic (all or nothing), Consistent (rules hold), Isolated (transactions don't see each other's half-finished work) and Durable (once committed, it survives a crash).
? Should ids be numbers or UUIDs?
Numbers are small and quick to index, but they reveal how many you have. UUIDs can be created anywhere. Newer time-ordered ones (UUIDv7) index well too.
? When should I denormalise?
When you've measured a slow read that matters, and you have a plan for keeping the copies in step.
@end

@card What makes "check then update" unsafe? :: Another request can change the row in between. Put the check in the update's <code>where</code> and look at how many rows changed.
