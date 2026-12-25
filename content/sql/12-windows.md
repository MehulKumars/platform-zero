---
title: Window functions
goal: Rank rows, compare with the row before, and keep running totals without losing detail.
min: 12
---
`group by` squashes rows together. A **window function** looks across rows but leaves each one in place.

@predict sql
with s(day, amt) as (values (1, 10), (2, 5), (3, 20))
select day, amt, sum(amt) over (order by day) from s;
== output
1 | 10 | 10
2 | 5 | 15
3 | 20 | 35
== why
Three rows in, three rows out. For each row, the window is "every row up to this day", so it's a running total.
@end

```sql
rank() over (partition by city order by amount desc)
--           restart per city    in this order
```

@code sql Top two per city
From `orders(id, city, amount)`, show the two largest orders in each city: `city`, `id`, `amount`. Break ties with the smaller `id`. Sort by city, then largest first.
== seed
create table orders(id integer, city text, amount integer);
insert into orders values (1,'Pune',5),(2,'Pune',9),(3,'Pune',7),(4,'Delhi',3),(5,'Delhi',3),(6,'Delhi',3);
== seed2
create table orders(id integer, city text, amount integer);
insert into orders values (1,'B',1),(2,'A',4),(3,'A',8),(4,'A',6);
== starter
select city, id, amount,
  row_number() over (order by amount desc) as n
from orders;
== solution
with ranked as (
  select city, id, amount,
    row_number() over (partition by city order by amount desc, id) as n
  from orders
)
select city, id, amount
from ranked
where n <= 2
order by city, n;
== ordered
== wrong
with ranked as (select city, id, amount, rank() over (partition by city order by amount desc) as n from orders)
select city, id, amount from ranked where n <= 2 order by city, amount desc, id;
== hint
`partition by city` restarts the numbering in each city.
== hint
You can't use a window function in `where`, because windows are worked out later. Put it in a `with` step first.
== why
`row_number` never ties, `rank` ties and then skips (1, 1, 3), and `dense_rank` ties without skipping (1, 1, 2). Choosing the wrong one is a classic bug.
@end

@code sql Growth since last month
From `revenue(month, amount)`, show `month`, `amount`, and the change from the previous month. The first month's change is NULL.
== seed
create table revenue(month text, amount integer);
insert into revenue values ('2026-01',100),('2026-02',130),('2026-03',90);
== seed2
create table revenue(month text, amount integer);
insert into revenue values ('2025-12',1),('2026-01',5);
== starter
select month, amount from revenue;
== solution
select month, amount, amount - lag(amount) over (order by month) as change
from revenue
order by month;
== ordered
== wrong
select month, amount, lead(amount) over (order by month) - amount from revenue order by month;
== hint
`lag(amount) over (order by month)` gives the amount from the row before.
== why
`lag` looks back and `lead` looks ahead. Before windows, this took a table joined to itself.
@end

@code sql Finding streaks
From `visits(user, day)`, where `day` is a whole number and there's one row per visit day, find each user's longest run of consecutive days. Show `user` and `streak`, sorted by user.
== seed
create table visits(user text, day integer);
insert into visits values ('A',1),('A',2),('A',3),('A',7),('A',8),('B',5);
== seed2
create table visits(user text, day integer);
insert into visits values ('Z',1),('Z',3),('Z',4),('Y',10),('Y',11),('Y',12),('Y',13);
== starter
select user, day, row_number() over (partition by user order by day) as n
from visits;
== solution
with g as (
  select user, day - row_number() over (partition by user order by day) as grp
  from visits
), runs as (
  select user, count(*) as len from g group by user, grp
)
select user, max(len) as streak
from runs
group by user
order by user;
== ordered
== wrong
select user, count(*) as streak from visits group by user order by user;
== hint
Look at `day` and `n` side by side. While days are consecutive, what happens to `day - n`?
== hint
It stays the same. So `day - n` is a label for each run. Group by it and count.
== why
This trick is called **gaps and islands**. It's a favourite in interviews, and it's useful: sessions, uptime and streaks are all islands.
@end

@ask
? Can one query have several windows?
Yes, each with its own `over (...)`. If you repeat one, name it: `window w as (partition by city)`.
? What does "rows between 6 preceding and current row" do?
It limits the window to 7 rows: a moving average over a week.
@end

@card <code>row_number</code>, <code>rank</code>, <code>dense_rank</code> on a tie for first? :: 1, 2, 3 · 1, 1, 3 · 1, 1, 2.
@card What is the gaps-and-islands trick? :: Subtract a row number from the day. Consecutive days share the same difference, so group by it.
