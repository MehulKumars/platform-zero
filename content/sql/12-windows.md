---
title: Window functions and ranking
goal: Rank and compare rows without collapsing them.
min: 20
v: 2
needs: sql/ctes, sql/aggregate
---
A food app wants every order listed, and next to each one its city's total. `group by city` gives the totals but throws the orders away.

@pic Collapse the rows, or keep them
<svg viewBox="0 0 460 190">
  <text class="code" x="115" y="18">group by city</text><text class="code" x="345" y="18">over (partition by city)</text>
  <rect class="box" x="30" y="34" width="170" height="30" rx="6"/><text x="115" y="54">Pune 130</text>
  <rect class="box" x="30" y="70" width="170" height="30" rx="6"/><text x="115" y="90">Agra 20</text>
  <rect class="main" x="250" y="34" width="190" height="30" rx="6"/><text x="345" y="54">1  Pune  50  |  130</text>
  <rect class="main" x="250" y="70" width="190" height="30" rx="6"/><text x="345" y="90">2  Agra  20  |  20</text>
  <rect class="main" x="250" y="106" width="190" height="30" rx="6"/><text x="345" y="126">3  Pune  80  |  130</text>
  <text class="soft" x="115" y="170">one row per city</text><text class="soft" x="345" y="170">every order stays</text>
</svg>
== alt
Grouping turns three orders into two rows. A window leaves all three rows and writes each city's total beside them.
@end

@predict sql How many rows, and what's in them?
create table orders(id integer primary key, city text, amount integer);
insert into orders values (1,'Pune',50),(2,'Agra',20),(3,'Pune',80);

select id, city, sum(amount) over (partition by city) as city_total
from orders
order by id;
== options
Agra | 20\nPune | 130
1 | Pune | 130\n2 | Agra | 20\n3 | Pune | 130
1 | Pune | 50\n2 | Agra | 20\n3 | Pune | 130
== output
1 | Pune | 130
2 | Agra | 20
3 | Pune | 130
== why
Three rows in, three rows out. For each row, `sum` looks at the rows with the same city, and writes its answer beside that row.
@end

@why Why this exists
`group by` answers a question per group, and loses the rows. To show a row beside its group's figure you had to group in a subquery and join it back, or write a correlated subquery that looked up the group again for every row. Both repeat the grouping rule in two places.

A window function says it in one line, next to the column it belongs to, and leaves the rows alone.
@end

## Numbering rows

A function with `over (...)` after it is a **window function**. The **window** is the set of rows it may look at while working out the value for one row.

@word window function, window functions :: A function followed by `over (...)`, which reads a set of rows and writes its answer beside each one.

@anatomy sql What goes inside over
row_number() over (partition by city order by amount desc, id)
== part row_number() :: Function | Gives 1, 2, 3.
== part partition by city :: Partition | A row sees only its own city.
== part order by amount desc, id :: Order | Biggest first, ties by `id`.
@end

Each group made by `partition by` is called a **partition**. Empty brackets, `over ()`, make one window of every row.

@viz Number six orders in two cities
`row_number() over (partition by city order by amount desc, id)`
== draw
orders = [(1, "Pune", 50), (2, "Agra", 20), (3, "Pune", 80), (4, "Agra", 90), (5, "Pune", 80), (6, "Agra", 40)]
cols = ["id", "city", "amount", "n"]
show(grid([[*o] for o in orders], col_names=cols[:3], name="orders"),
     note="Six rows, stored in no useful order.")
srt = sorted(orders, key=lambda o: (o[1], -o[2], o[0]))
agra = [(r, k) for r in range(3) for k in range(3)]
show(grid([[*o] for o in srt], col_names=cols[:3], hi=agra, name="partitioned, then ordered"),
     note="`partition by city` separates Agra from Pune. `order by amount desc, id` sorts inside each one, biggest first.")
rows, seen = [], {}
for i, o in enumerate(srt):
    seen[o[1]] = seen.get(o[1], 0) + 1
    rows.append([*o, seen[o[1]]])
    ask = ("The next row is the first one in Pune. What number does it get?", ["1", "4", "3"]) if i == 2 else None
    pad = [r + [""] if len(r) == 3 else r for r in [list(x) for x in srt]]
    for k, done in enumerate(rows): pad[k] = done
    tie = " Both 80s tie on amount, so `id` decides: order 3 goes before order 5." if o[0] == 5 else ""
    show(grid(pad, col_names=cols, hi=[(i, 3)], name="numbering"),
         note=f"Order {o[0]} is number {seen[o[1]]} in {o[1]}.{tie}", ask=ask)
@end

Without `id` in that `order by`, the two Pune orders of 80 could be numbered either way round. **Give `row_number` an order with no ties**, usually by ending with the primary key.

The order inside `over` is for the calculation only. Write a final `order by` for the output.

## Ties, three ways

Three functions number rows. They only differ when two rows tie.

@pic Scores 90, 90, 80, 70
<svg viewBox="0 0 460 170">
  <text class="soft" x="70" y="20">score</text>
  <text x="70" y="50">90</text><text x="70" y="80">90</text><text x="70" y="110">80</text><text x="70" y="140">70</text>
  <text class="code" x="180" y="20">row_number</text><text x="180" y="50">1</text><text x="180" y="80">2</text><text x="180" y="110">3</text><text x="180" y="140">4</text>
  <text class="code" x="295" y="20">rank</text><rect class="mark" x="262" y="30" width="66" height="60" rx="7"/><text x="295" y="50">1</text><text x="295" y="80">1</text><text x="295" y="110">3</text><text x="295" y="140">4</text>
  <text class="code" x="400" y="20">dense_rank</text><rect class="mark" x="367" y="30" width="66" height="60" rx="7"/><text x="400" y="50">1</text><text x="400" y="80">1</text><text x="400" y="110">2</text><text x="400" y="140">3</text>
  <text class="soft" x="230" y="166">rank skips a number after a tie</text>
</svg>
== alt
row_number gives 1, 2, 3, 4. rank gives 1, 1, 3, 4. dense_rank gives 1, 1, 2, 3.
@end

@rule Ranking functions, on the values 90, 90, 80, 70
| Function | Gives | Ties |
|---|---|---|
| `row_number()` | 1, 2, 3, 4 | broken, in an arbitrary way unless you break them |
| `rank()` | 1, 1, 3, 4 | share a number, then numbers are skipped |
| `dense_rank()` | 1, 1, 2, 3 | share a number, nothing skipped |

`rank` is 1 plus the number of rows ahead. `dense_rank` is 1 plus the number of different **values** ahead. `ntile(4)` instead deals the ordered rows into 4 buckets of sizes as equal as possible, the first buckets taking any extras.
@end

@predict sql Three ranks for five riders
create table times(rider text, secs integer);
insert into times values ('Ana',61),('Bo',58),('Cy',61),('Di',61),('Ed',70);

select rider,
  rank() over (order by secs) as r,
  dense_rank() over (order by secs) as d,
  ntile(2) over (order by secs, rider) as half
from times
order by secs, rider;
== output
Bo | 1 | 1 | 1
Ana | 2 | 2 | 1
Cy | 2 | 2 | 1
Di | 2 | 2 | 2
Ed | 5 | 3 | 2
== why
Three riders tie at 61, so they all have rank 2. Ed has four riders ahead, so `rank` says 5, and two different times ahead, so `dense_rank` says 3. `ntile(2)` cuts five rows into 3 and 2 by position, even through a tie.
@end

## Filter in the next step

You can't write `where n <= 2` on a window's result. The window hasn't been worked out yet when `where` runs.

@pic Order of work
<svg viewBox="0 0 460 120">
  <rect class="box" x="6" y="30" width="100" height="44" rx="7"/><text class="code" x="56" y="57">where</text>
  <path d="M108 52h10"/><path class="solid" d="M126 52l-9-6v12z"/>
  <rect class="box" x="126" y="30" width="100" height="44" rx="7"/><text class="code" x="176" y="57">group by</text>
  <path d="M228 52h10"/><path class="solid" d="M246 52l-9-6v12z"/>
  <rect class="mark" x="246" y="30" width="100" height="44" rx="7"/><text x="296" y="57">windows</text>
  <path d="M348 52h10"/><path class="solid" d="M366 52l-9-6v12z"/>
  <rect class="box" x="366" y="30" width="88" height="44" rx="7"/><text class="code" x="410" y="57">order by</text>
  <text class="soft" x="230" y="104">where runs too early to see a window's answer</text>
</svg>
== alt
where runs first, then grouping, then window functions, then ordering.
@end

@rule Order of work
`from` and joins, `where`, `group by`, `having`, then **window functions** together with `select`, then `distinct`, `order by`, `limit`.

So a window sees only the rows that survived `where` and grouping. A window function may appear in `select` and in `order by`, and nowhere else. To filter on its result, work it out in a step and filter in the **next** one.
@end

So number the rows in one `with` step, then filter in the query after it.

@quiz Why does `select id, rank() over (order by amount desc) as r from orders where r <= 3` fail?
- `rank` needs a `partition by` | Without one, all rows form a single partition, which is fine.
+ `where` runs before the window function, so `r` doesn't exist yet | Right. Put the ranking in a CTE and filter in the query after it.
- `r` is a reserved word | It's an ordinary name. The problem is timing.
@end

@code sql Top two per city
From `orders(id, city, amount)`, show the two largest orders in each city: `city`, `id`, `amount`. Break ties with the smaller `id`. Sort by city, then largest first.
== seed
create table orders(id integer primary key, city text, amount integer);
insert into orders values (1,'Pune',5),(2,'Pune',9),(3,'Pune',7),(4,'Delhi',3),(5,'Delhi',3),(6,'Delhi',3);
== seed2
create table orders(id integer primary key, city text, amount integer);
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
You can't test a window function in `where`. Number the rows in a `with` step, then filter.
== why
The question asks for two **rows** per city, so it's `row_number`. In Delhi all three rows have rank 1, and `rank() <= 2` returns all of them.
@end

## Neighbours and totals

`lag(amount)` gives the `amount` of the row **before** this one in the window's order, and `lead(amount)` the row **after**.

@pic lag looks one row back
<svg viewBox="0 0 460 150">
  <text class="soft" x="90" y="20">month</text><text class="soft" x="220" y="20">amount</text><text class="code" x="360" y="20">lag(amount)</text>
  <text x="90" y="52">January</text><rect class="mark" x="180" y="34" width="80" height="28" rx="6"/><text x="220" y="53">100</text><text x="360" y="52">NULL</text>
  <text x="90" y="88">February</text><rect class="box" x="180" y="70" width="80" height="28" rx="6"/><text x="220" y="89">130</text><rect class="mark" x="320" y="70" width="80" height="28" rx="6"/><text x="360" y="89">100</text>
  <path d="M262 54L312 80"/><path class="solid" d="M320 84l-12-.5 5.500-10.500z"/>
  <text x="90" y="124">March</text><text x="220" y="124">90</text><text x="360" y="124">130</text>
</svg>
== alt
For February, lag returns January's amount. January has no row before it, so it gets NULL.
@end

Where there's no such row you get NULL, or your own default: `lag(amount, 1, 0)` means "one row back, or 0".

@code sql Growth since last month
From `revenue(month, amount)`, show `month`, `amount`, and the `change` from the previous month. The first month's change is NULL. Sort by month.
== seed
create table revenue(month text, amount integer);
insert into revenue values ('2026-03',90),('2026-01',100),('2026-02',130);
== seed2
create table revenue(month text, amount integer);
insert into revenue values ('2025-12',1),('2026-01',5);
== starter
select month, amount from revenue;
== solution
select month, amount,
  amount - lag(amount) over (order by month) as change
from revenue
order by month;
== ordered
== wrong
select month, amount, lead(amount) over (order by month) - amount from revenue order by month;
== wrong
select month, amount, amount - lag(amount, 1, 0) over (order by month) from revenue order by month;
== hint
`lag(amount) over (order by month)` gives the previous month's amount.
== why
A default of 0 would say the first month grew from nothing. There's no earlier month, so the answer is NULL.
@end

### Windows over groups

Windows run after grouping, so a window can work on **grouped** rows. In a query with `group by city`, `sum(amount)` is each city's total, and `sum(sum(amount)) over ()` adds those totals up.

The inner `sum` is the ordinary aggregate, the outer one is the window function. A window used twice can be named once: `window w as (order by secs)`, then `over w`.

@fill sql Each city's share of all sales
== code
create table orders(city text, amount integer);
insert into orders values ('Pune',60),('Agra',25),('Pune',15);

select city,
  sum(amount) as total,
  sum(amount) * 100 / [[sum(sum(amount))]] [[over ()||over()]] as percent
from orders
group by city
order by city;
== output
Agra | 25 | 25
Pune | 75 | 75
== why
There are two rows after grouping. `over ()` lets each see both, so the divisor is 100 on both lines.
@end

### All of it together

@code sql Second highest pay in each team
From `staff(team, name, pay)`, show each `team` and its second highest **different** pay as `second`. A team with only one pay level shows NULL. Sort by team.
== seed
create table staff(team text, name text, pay integer);
insert into staff values ('ops','A',90),('ops','B',90),('ops','C',70),('ops','D',60),('web','E',50),('app','F',80),('app','G',60),('app','H',60);
== seed2
create table staff(team text, name text, pay integer);
insert into staff values ('x','a',5),('x','b',5),('y','c',9),('y','d',8),('y','e',8),('y','f',7),('z','g',1),('z','h',1),('z','i',0);
== starter
select team, max(pay) as second
from staff
group by team
order by team;
== solution
with ranked as (
  select team, pay,
    dense_rank() over (partition by team order by pay desc) as r
  from staff
)
select team, max(case when r = 2 then pay end) as second
from ranked
group by team
order by team;
== ordered
== wrong
with ranked as (select team, pay, rank() over (partition by team order by pay desc) as r from staff) select team, max(case when r = 2 then pay end) from ranked group by team order by team;
== wrong
with ranked as (select team, pay, row_number() over (partition by team order by pay desc) as r from staff) select team, max(case when r = 2 then pay end) from ranked group by team order by team;
== wrong
with ranked as (select team, pay, dense_rank() over (partition by team order by pay desc) as r from staff) select distinct team, pay from ranked where r = 2 order by team;
== hint
Which of the three ranking functions numbers **different values** 1, 2, 3?
== hint
Filtering with `where r = 2` loses teams that have no second level. Keep every row and pick out the value inside an aggregate.
== why
`dense_rank` 2 is the second value however many people share the first. `max(case when r = 2 then pay end)` looks at all the team's rows and ignores the NULLs from the others, so a team with nothing at rank 2 gets NULL instead of vanishing.
@end

@ask
? Is `partition by` the same as `group by`?
Both sort rows into piles. `group by` returns one row per pile, `partition by` keeps every row and only limits what each can see.
? Can I use `count` or `avg` as window functions?
Yes, any aggregate. With an `order by` inside `over`, an aggregate covers only part of the partition, which the next lesson explains. For a whole-partition figure, leave the `order by` out.
? How do windows treat NULLs in the ordering?
As `order by` does: SQLite puts them first when ascending, PostgreSQL last. Say `nulls last` if it matters.
@end

@card <code>row_number</code>, <code>rank</code>, <code>dense_rank</code> on 90, 90, 80? :: 1, 2, 3 · 1, 1, 3 · 1, 1, 2.
@card Why can't a window function go in <code>where</code>? :: Windows are worked out after <code>where</code> and grouping. Filter in an outer query or a later CTE.
@card <code>partition by</code> versus <code>group by</code>? :: <code>group by</code> gives one row per group. <code>partition by</code> keeps all rows and restarts the calculation per group.
