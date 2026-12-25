---
title: Frames and running totals
goal: Choose exactly which rows each calculation sees.
min: 30
needs: sql/windows, sql/recursion
---
A till records takings. Day 1 has two entries, day 2 has one. You ask for a running total, the sum so far, by adding `order by day` to the window.

@predict sql What is the running total on each row?
create table takings(day integer, amount integer);
insert into takings values (1,10),(1,5),(2,1);

select day, amount,
  sum(amount) over (order by day) as running
from takings
order by day, amount desc;
== options
1 | 10 | 10\n1 | 5 | 15\n2 | 1 | 16
1 | 10 | 15\n1 | 5 | 15\n2 | 1 | 16
1 | 10 | 16\n1 | 5 | 16\n2 | 1 | 16
== output
1 | 10 | 15
1 | 5 | 15
2 | 1 | 16
== why
Both day 1 rows say 15. The window's order is by day only, so neither of them comes "before" the other, and each one's total includes both.
@end

The part of a partition that a function reads for one particular row is that row's **frame**. It moves as the current row moves. Rows that are equal in the window's `order by` are called **peers**, and the two day 1 rows are peers.

@rule The frame you get without asking
| Inside `over` | Frame for each row |
|---|---|
| no `order by` | the whole partition |
| `order by` | `range between unbounded preceding and current row` |

`unbounded preceding` means from the first row of the partition. In a `range` frame, `current row` means **up to the last peer** of the current row.

You can write your own: `rows between A and B`, `range between A and B` or `groups between A and B`, where each end is `unbounded preceding`, `n preceding`, `current row`, `n following` or `unbounded following`.
@end

@why Why ties share a total
Tied rows have no order between them. If the default counted them one at a time, the database would have to pick an order, and the same query could put 10 on one row today and 5 on it tomorrow. Treating peers alike gives one answer however the rows are read.

The price is that a running total doesn't grow row by row when the ordering has ties. When you want that, say `rows`, and give an order that has no ties.
@end

## Rows, range and groups

- `rows` counts **rows**: "this one and the 2 before it".
- `range` goes by **values** of the ordering column: "every row whose value is within 2 of mine".
- `groups` counts **peer groups**: "my group of ties and the 2 groups before it".

@viz The same data, two frames
Days 1, 1, 2 with amounts 10, 5, 1. The highlighted cells are the frame of the current row.
== draw
data = [(1, 10), (1, 5), (2, 1)]
for kind in ("range", "rows"):
    totals = ["", "", ""]
    for i, (day, amt) in enumerate(data):
        frame = [j for j, (d, _) in enumerate(data) if d <= day] if kind == "range" else list(range(i + 1))
        totals[i] = sum(data[j][1] for j in frame)
        if kind == "range" and i == 0:
            note = "**range**, the default. The current row is the first day 1 row. Its peer is the other day 1 row, so the frame reaches to the peer: 10 + 5."
        elif kind == "range" and i == 1:
            note = "The second day 1 row has the same frame, so the same total."
        elif kind == "range":
            note = "Day 2 has no peers. The frame is all three rows."
        elif i == 0:
            note = "**rows** `between unbounded preceding and current row`. Now the frame stops at this row itself, whatever its peers are."
        else:
            note = f"One row further, one more amount: {totals[i]}."
        ask = ("With rows, what does the first row get?", ["10", "15", "16"]) if kind == "rows" and i == 0 else None
        if ask:
            show(grid([[d, a, ""] for d, a in data], col_names=["day", "amount", "total"], name="rows"),
                 note="Now the same rows with a `rows` frame.", ask=ask)
        show(grid([[d, a, totals[k]] for k, (d, a) in enumerate(data)], col_names=["day", "amount", "total"],
                  hi=[(j, 1) for j in frame], ok=[(i, 2)], name=kind), note=note)
@end

With `rows` and only `order by day`, which of the two day 1 rows is counted first is **not decided**. The totals might be 10 then 15, or 5 then 15. Add a column that breaks the tie, such as an id.

@predict sql Two frames that look alike
create table t(d integer, x integer);
insert into t values (1,1),(2,2),(2,3),(5,4);

select d, x,
  sum(x) over (order by d range between 1 preceding and current row) as by_value,
  sum(x) over (order by d groups between 1 preceding and current row) as by_group
from t
order by d, x;
== output
1 | 1 | 1 | 1
2 | 2 | 6 | 6
2 | 3 | 6 | 6
5 | 4 | 4 | 9
== why
They differ on the last row. `range` asks for days from 4 to 5, and only the row itself is in there. `groups` asks for the previous group of ties, which is day 2, however far back it is: 2 + 3 + 4.
@end

@code sql A running balance
`moves(id, account, day, amount)` holds deposits and withdrawals (negative). Several can fall on one day, and they happened in `id` order. Show `account`, `id`, `amount` and `balance`, the balance right after that move. Sort by account, then day, then id.
== seed
create table moves(id integer primary key, account text, day text, amount integer);
insert into moves values (1,'A','2026-01-02',100),(2,'A','2026-01-05',-30),(3,'A','2026-01-05',-20),(4,'B','2026-01-03',50),(5,'A','2026-01-09',10);
== seed2
create table moves(id integer primary key, account text, day text, amount integer);
insert into moves values (3,'Z','2026-02-01',5),(1,'Z','2026-02-01',7),(2,'Y','2026-01-01',9),(4,'Z','2026-01-15',100);
== starter
select account, id, amount,
  sum(amount) over (order by day) as balance
from moves;
== solution
select account, id, amount,
  sum(amount) over (
    partition by account
    order by day, id
  ) as balance
from moves
order by account, day, id;
== ordered
== wrong
select account, id, amount, sum(amount) over (partition by account order by day) from moves order by account, day, id;
== wrong
select account, id, amount, sum(amount) over (order by day, id) from moves order by account, day, id;
== hint
Each account has its own balance.
== hint
The window needs an order with no ties. What tells two moves on one day apart?
== why
With `order by day, id` there are no peers, so the default frame grows one row at a time. Without `id`, both moves on 5 January would show the balance at the end of that day.
@end

## The last value that isn't last

`first_value(x)` reads the first row of the frame, and `last_value(x)` reads the last row of the **frame**, which by default ends at the current row's last peer.

@fill sql Show each runner's best and worst lap on every row
== code
create table laps(runner text, secs integer);
insert into laps values ('Ana',70),('Ana',62),('Ana',66);

select secs,
  first_value(secs) over w as best,
  last_value(secs) over w as worst
from laps
window w as (
  partition by runner order by secs
  rows between unbounded preceding and [[unbounded following]]
)
order by secs;
== output
62 | 62 | 70
66 | 62 | 70
70 | 62 | 70
== why
With the default frame, `worst` would equal `secs` on every row: the last row seen so far is the current one. Stretching the frame to the end of the partition fixes it.
@end

## A moving average counts rows, not days

`rows between 2 preceding and current row` means three **rows**. If a day with no sales has no row, those three rows cover more than three days, and the average is too high.

@quiz A table has one row for each day that had a sale. You average `rows between 6 preceding and current row` and call it the weekly average. When is that wrong?
- Never, seven rows are a week | Only if every day has exactly one row.
+ Whenever a day in that week has no row | Right. Seven rows then reach back further than seven days. Fill the gaps with a calendar first.
- Only in the first week | The first week is short too, since fewer rows exist, but gaps break later weeks as well.
@end

The fix is the calendar from the recursion lesson: make one row per day, `left join` the sales on, turn the missing amounts into 0 with `coalesce`, and only then use the window.

@code sql Three-day moving average
`sales(day, amount)` has at most one row per day, and days without sales are missing. For **every** day from the first to the last in the table, show `day` and `avg3`: the average daily amount over that day and the two before it, counting missing days as 0. The first two days average what exists. Round to 1 decimal, and sort by day.
== seed
create table sales(day text primary key, amount integer);
insert into sales values ('2026-03-01',30),('2026-03-02',60),('2026-03-05',90),('2026-03-06',30);
== seed2
create table sales(day text primary key, amount integer);
insert into sales values ('2026-04-29',9),('2026-05-03',12),('2026-05-04',3);
== starter
select day,
  round(avg(amount) over (order by day rows between 2 preceding and current row), 1) as avg3
from sales
order by day;
== solution
with recursive days(day) as (
  select min(day) from sales
  union all
  select date(day, '+1 day') from days
  where day < (select max(day) from sales)
),
daily as (
  select d.day, coalesce(s.amount, 0) as amount
  from days d
  left join sales s on s.day = d.day
)
select day,
  round(avg(amount) over (order by day rows between 2 preceding and current row), 1) as avg3
from daily
order by day;
== ordered
== wrong
with recursive days(day) as (select min(day) from sales union all select date(day, '+1 day') from days where day < (select max(day) from sales)) select d.day, round(avg(s.amount) over (order by d.day rows between 2 preceding and current row), 1) from days d left join sales s on s.day = d.day order by d.day;
== wrong
with recursive days(day) as (select min(day) from sales union all select date(day, '+1 day') from days where day < (select max(day) from sales)) select d.day, round(avg(coalesce(s.amount, 0)) over (order by d.day rows between 3 preceding and current row), 1) from days d left join sales s on s.day = d.day order by d.day;
== hint
First build a step with one row per day. Start at `min(day)` and add a day until `max(day)`.
== hint
Left join `sales` to the calendar, and `coalesce` the amount to 0.
== hint
Three days are the current row and 2 before it.
== why
`avg` skips NULL, so without `coalesce` a quiet day doesn't count in the average at all, which is the same mistake as having no row.
@end

## Put it together

No new rules from here. Three reminders for choosing: whole-partition figure, leave `order by` out of `over`. Step-by-step running figure, order by something unique. A span of values or time, `range`, or fill the gaps and use `rows`.

@sort Which window does each question need?
== buckets
partition by, no order by
ordered, running total
ranking function
== items
1 Each sale next to its shop's total | The whole partition for every row, so no order.
2 The bank balance after each payment | It grows with each row in time order.
3 The three fastest laps of each runner | Number the rows, then filter.
1 Each mark as a percentage of the class total | The divisor is the same for the whole class.
2 How many users had signed up by each date | A count that accumulates over dates.
3 Each student's position in the exam | Tied students share a position with `rank`.
== why
Say what one row should see: all of its group, everything up to itself, or its place among the others.
@end

@code sql Each month's top product and its running share
`sales(month, product, amount)` can have many rows per product and month. For each month, find the product with the highest total **that month** (ties: the name first in the alphabet). Show `month`, `product`, and `share`: the product's sales **from the first month up to this one**, as a percentage of **all** sales up to this month, rounded to a whole number. Sort by month.
== seed
create table sales(month text, product text, amount integer);
insert into sales values ('2026-01','tea',60),('2026-01','jam',40),('2026-02','jam',50),('2026-02','jam',50),('2026-02','tea',20),('2026-03','tea',30),('2026-03','oil',30),('2026-03','jam',10);
== seed2
create table sales(month text, product text, amount integer);
insert into sales values ('2025-11','a',5),('2025-11','b',5),('2025-12','c',80),('2026-01','b',20),('2026-01','a',10);
== starter
select month, product, sum(amount)
from sales
group by month, product;
== solution
with monthly as (
  select month, product, sum(amount) as total
  from sales
  group by month, product
),
running as (
  select month, product, total,
    sum(total) over (partition by product order by month) as product_so_far,
    sum(total) over (order by month) as all_so_far,
    row_number() over (partition by month order by total desc, product) as n
  from monthly
)
select month, product,
  cast(round(product_so_far * 100.0 / all_so_far) as integer) as share
from running
where n = 1
order by month;
== ordered
== wrong
with monthly as (select month, product, sum(amount) as total from sales group by month, product), ranked as (select month, product, total, row_number() over (partition by month order by total desc, product) as n from monthly), top as (select month, product, total from ranked where n = 1) select month, product, round(sum(total) over (partition by product order by month) * 100.0 / sum(total) over (order by month)) from top order by month;
== wrong
with monthly as (select month, product, sum(amount) as total from sales group by month, product), running as (select month, product, total, sum(total) over (partition by month) as month_all, row_number() over (partition by month order by total desc, product) as n from monthly) select month, product, round(total * 100.0 / month_all) from running where n = 1 order by month;
== hint
Start with one row per month and product.
== hint
On those rows work out three windows: the product's running total, everyone's running total (order by month, so all of a month's rows are peers), and the rank within the month.
== hint
Filter to rank 1 in the **next** step. If you filter first, the running totals only see the winners.
== why
`sum(total) over (order by month)` uses the default frame on purpose: every product in a month is a peer, so each row sees the whole of that month and all before it. The first wrong answer filters before adding up, so the losing products' sales disappear from both totals.
@end

@deep Leaving rows out of a frame
A frame can end with `exclude current row`, `exclude group` or `exclude ties`, for figures such as "the average of the **other** rows". And `range` works with dates when you order by a number of days: `order by julianday(day) range between 6 preceding and current row` covers seven calendar days even with gaps. A sum is then right. An average still needs dividing by 7, because `avg` divides by the rows it finds.
@end

@ask
? Do ranking functions and `lag` use the frame?
No. `row_number`, `rank`, `dense_rank`, `ntile`, `lag` and `lead` work on the whole partition. Frames matter for aggregates and for `first_value`, `last_value` and `nth_value`.
? What's the short form `rows 2 preceding`?
It means `rows between 2 preceding and current row`. The long form is easier to read.
? Does PostgreSQL behave the same way?
The defaults and `rows`, `range` and `groups` work as described here. For `range` over real dates it takes an interval, such as `interval '6 days' preceding`.
@end

@card What is the default frame when a window has <code>order by</code>? :: From the start of the partition to the current row's last peer, so tied rows share a value.
@card <code>rows</code> or <code>range</code>? :: <code>rows</code> counts rows. <code>range</code> goes by the ordering column's value, so ties go together.
@card Why fill date gaps before a moving average? :: A <code>rows</code> frame counts rows, so a missing day makes it reach too far back.
