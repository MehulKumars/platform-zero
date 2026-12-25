---
title: Why is it slow?
goal: Read a query plan and choose an index that helps.
min: 10
---
@quiz A phone book is sorted by surname, then first name. Which search is slow?
- Everyone called Rao | Fast: jump to R and read along.
- Meera Rao | Fast: both parts, in order.
+ Everyone whose first name is Meera | Right. They're scattered through the book, so you'd read every page.

@end

An **index** is a sorted copy of some columns, with a pointer to each full row. The phone book *is* an index on `(surname, first_name)`. Everything follows from that picture:

- An index on `(a, b)` helps with `a`, and with `a` and `b`. It doesn't help with `b` alone.
- Wrapping the column in a function (`where lower(email) = ...`) hides it from the index.
- Each index must be updated on every write, so they aren't free.

@predict sql What does the plan say?
create table users(id integer primary key, email text, city text);
create index by_email on users(email);
explain query plan select id from users where city = 'Pune';
== options
SCAN users
SEARCH users USING INDEX by_email (email=?)
== output
SCAN users
== why
`SCAN` means reading every row. The index on `email` can't answer a question about `city`. `SEARCH ... USING INDEX` is what you want on a big table.
@end

@code sql Make it a search
This table gets queried by customer, newest first. Write one `create index` that lets the database find a customer's orders already sorted, without scanning or sorting.
== seed
create table orders(id integer primary key, customer integer, day text, amount integer);
insert into orders values (1,7,'2026-01-01',5),(2,7,'2026-02-01',6),(3,8,'2026-01-05',9);
== starter
create index idx on orders(day);
== solution
create index idx on orders(customer, day);
== tests
with p as (select detail from pragma_table_info('orders') limit 0) select (select group_concat(name) from pragma_index_info('idx')) as cols;
== wrong
create index idx on orders(day, customer);
== wrong
create index idx on orders(customer);
== hint
The query is `where customer = ? order by day desc`. Which column narrows it down first?
== hint
Put the column you compare with `=` first, then the one you sort by.
== why
**Equality first, then range or sort.** Inside customer 7, the entries are already in day order, so the database just reads them backwards.
@end

@quiz Which filter can use an index on `created_at`?
- `where date(created_at) = '2026-01-01'` | The function hides the column. The index is sorted by `created_at`, not by `date(created_at)`.
+ `where created_at >= '2026-01-01' and created_at < '2026-01-02'` | Right. That's one continuous slice of the index.
- `where created_at like '%2026%'` | A pattern that starts with `%` can't use the sort order.

@end

@quiz A query returns 60% of a table. The database ignores your index. Why?
- The index is broken | Most likely it's fine.
+ Jumping between index and table for most of the rows costs more than reading the whole table once | Right. Indexes pay off when they narrow things down a lot.

@end

@ask
? Should I index every column?
No. Each index slows writes and takes space. Index what slow, frequent queries filter and sort by.
? What's an N+1 query?
Loading 50 orders, then running one query per order to get its customer: 51 round trips. Use a join, or one `where id in (...)`.
? What's `explain analyze`?
In PostgreSQL it runs the query and shows real times and row counts beside the estimates. A big gap between them usually means stale statistics.
@end

@card Index on <code>(a, b)</code>: which filters does it help? :: a alone, or a and b together. Not b alone.
@card Which column goes first in an index? :: The one compared with <code>=</code>. Then the one you sort by or use in a range.
