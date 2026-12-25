---
title: Recursive queries
goal: Walk a tree or a graph of any depth, and know why the query stops.
min: 28
needs: sql/ctes
---
`staff(id, name, manager_id)` says who reports to whom. You want everyone below Meera. One self join finds her direct reports. A second finds their reports. A third goes one level further, and you still don't know how deep the company goes.

@why Why joins alone aren't enough
Each join written in a query reaches exactly one level further. The number of joins is fixed when you write the query, but the number of levels lives in the data, and it changes when somebody hires an assistant.

So SQL lets a CTE refer to **itself**. You write the step from one level to the next once, and the database repeats it for as long as it keeps finding rows. The price is that a mistake can make it repeat forever.
@end

@predict sql Guess the output
with recursive n(x) as (
  select 1
  union all
  select x * 2 from n where x < 20
)
select x from n;
== options
1\n2\n4\n8\n16
1\n2\n4\n8\n16\n32
2\n4\n8\n16
== output
1
2
4
8
16
32
== why
16 is below 20, so it produces 32. Then 32 is tested, fails, and produces nothing, but it's already part of the result. The `where` limits which rows may produce **more** rows.
@end

## The two parts and the queue

`n(x)` names the table `n` and its column `x`. Inside the brackets are two queries joined by `union all`. The first, the **starting part**, doesn't mention `n`. The second, the **recursive part**, does.

@rule How a recursive CTE runs in SQLite
1. Run the starting part, and put its rows in a **queue**.
2. Take **one** row out of the queue and add it to the result.
3. Run the recursive part, where the CTE's name means **only that one row**.
4. Put whatever it returns into the queue.
5. Go back to 2. Stop when the queue is empty.

With `union` instead of `union all`, a row identical to one that was ever queued before is not queued again.
@end

A **queue** hands rows out from one end and takes new ones in at the other, like a line at a counter. Watch it walk a company of four.

@viz The queue, round by round
The recursive part is `select s.id, s.name from staff s join team t on s.manager_id = t.id`, where `team` is the CTE.
== draw
staff = [(1, "Meera", None), (2, "Omar", 1), (3, "Lena", 1), (4, "Tariq", 2)]
base = grid([[i, n, m if m else "NULL"] for i, n, m in staff], col_names=["id", "name", "manager_id"], name="staff")
line = [s for s in staff if s[2] is None]
done = []
names = lambda rows: [r[1] for r in rows]
show(base, queue(names(line)), queue(names(done), name="result"),
     note="The starting part is `select id, name from staff where manager_id is null`. It finds Meera and puts her in the queue.")
asked = False
while line:
    row = line.pop(0)
    done.append(row)
    new = [s for s in staff if s[2] == row[0]]
    line += new
    found = " and ".join(names(new)) if new else "nobody"
    ask = None
    if row[1] == "Omar" and not asked:
        asked = True
        ask = ("Omar is taken out next. Which rows can the recursive part see in team?", ["Only Omar", "Meera and Omar", "Everyone found so far"])
    hi = [(staff.index(s), k) for s in new for k in range(3)]
    show(grid([[i, n, m if m else "NULL"] for i, n, m in staff], col_names=["id", "name", "manager_id"], name="staff", hi=hi),
         queue(names(line)), queue(names(done), name="result"),
         note=f"Take **{row[1]}** out and add it to the result. `team` now holds that row alone, so the join finds the people whose manager is {row[0]}: {found}. They join the back of the queue.", ask=ask)
show(queue(names(line)), queue(names(done), name="result"), note="The queue is empty, so the query is finished. Nobody had to say how many levels there were.")
@end

The part people get wrong is step 3. The recursive part does **not** see the result so far. It sees one row, and from it works out the next ones.

## Carrying information along

Each row can carry columns that describe how it was reached. Start a counter at 0 and add 1 in the recursive part, and you get the **depth**.

```sql
with recursive team(id, name, depth) as (
  select id, name, 0 from staff where manager_id is null
  union all
  select s.id, s.name, t.depth + 1
  from staff s
  join team t on s.manager_id = t.id
)
select * from team;
```

`t.depth + 1` reads the depth of the one row taken from the queue, so every child gets its parent's number plus one.

The same trick builds a **path**: start with the name, and at each step glue on `' / ' || s.name`.

@code sql Everyone under one manager
Show `name` and `depth` for Omar and everyone below him, at any level. Omar has depth 0. Sort by depth, then name.
== seed
create table staff(id integer primary key, name text, manager_id integer);
insert into staff values (1,'Meera',null),(2,'Omar',1),(3,'Lena',1),(4,'Tariq',2),(5,'Uma',4),(6,'Vik',2),(7,'Wen',3);
== seed2
create table staff(id integer primary key, name text, manager_id integer);
insert into staff values (10,'Boss',null),(11,'Omar',10),(12,'A',11),(13,'B',12),(14,'C',13),(15,'D',14),(16,'E',10);
== starter
select s.name, 1 as depth
from staff s
join staff m on m.id = s.manager_id
where m.name = 'Omar';
== solution
with recursive team(id, name, depth) as (
  select id, name, 0 from staff where name = 'Omar'
  union all
  select s.id, s.name, t.depth + 1
  from staff s
  join team t on s.manager_id = t.id
)
select name, depth from team
order by depth, name;
== ordered
== wrong
with recursive team(id, name, depth) as (select id, name, 0 from staff where manager_id is null union all select s.id, s.name, t.depth + 1 from staff s join team t on s.manager_id = t.id) select name, depth from team order by depth, name;
== wrong
with recursive team(id, name, depth) as (select id, name, 0 from staff where name = 'Omar' union all select s.id, s.name, t.depth + 1 from staff s join team t on s.id = t.id and s.name <> t.name) select name, depth from team order by depth, name;
== hint
The starting part decides where the walk begins. It doesn't have to be the top.
== hint
In the recursive part, join `staff` to the CTE: a child's `manager_id` equals a found row's `id`.
== why
Changing only the starting part moves the walk to any branch of the tree. Comparing `s.id = t.manager_id` instead would walk **upward**, from a person to the top.
@end

## Making rows from nothing

No table is needed. Starting from one date and adding a day each time gives a calendar, which you can `left join` facts onto.

@fill sql Every day from 27 February to 2 March
== code
with recursive days(d) as (
  select '2026-02-27'
  [[union all||union]]
  select [[date(d, '+1 day')]] from days
  where d < [['2026-03-02']]
)
select d from days;
== output
2026-02-27
2026-02-28
2026-03-01
2026-03-02
== why
The test is on the row taken from the queue. When `d` is 1 March it passes and makes 2 March. 2 March fails and makes nothing, so it's the last day.
@end

@code sql Breadcrumb paths
`folders(id, name, parent_id)` holds a folder tree. Show every folder's full `path` from its top folder, such as `home / photos / 2026`. Sort by path.
== seed
create table folders(id integer primary key, name text, parent_id integer);
insert into folders values (1,'home',null),(2,'photos',1),(3,'trips',2),(4,'work',1),(5,'archive',null),(6,'2024',5);
== seed2
create table folders(id integer primary key, name text, parent_id integer);
insert into folders values (1,'root',null),(2,'a',1),(3,'b',2),(4,'c',3),(5,'d',4),(6,'z',null);
== starter
select f.name as path
from folders f;
== solution
with recursive tree(id, path) as (
  select id, name from folders where parent_id is null
  union all
  select f.id, t.path || ' / ' || f.name
  from folders f
  join tree t on f.parent_id = t.id
)
select path from tree
order by path;
== ordered
== wrong
select case when p.id is null then f.name else p.name || ' / ' || f.name end as path from folders f left join folders p on p.id = f.parent_id order by path;
== wrong
with recursive tree(id, path) as (select id, name from folders where parent_id is null union all select f.id, f.name || ' / ' || t.path from folders f join tree t on f.parent_id = t.id) select path from tree order by path;
== hint
Start with the folders that have no parent. Their path is their name.
== hint
A child's path is the parent's path, then `' / '`, then the child's name.
== why
There can be several starting rows. They all go into the same queue, and each grows its own branch.
@end

## Loops in the data

A tree can't lead you back to where you were. A **graph**, such as roads between places, can: from a to b to c and to a again. Then the queue never empties.

@predict sql These links form a circle. Does it stop?
create table links(src text, dst text);
insert into links values ('a','b'),('b','c'),('c','a');

with recursive reach(node) as (
  select 'a'
  union
  select l.dst from reach r join links l on l.src = r.node
)
select node from reach order by node;
== options
a\nb\nc
a\nb\nc\na
a\nb
== output
a
b
c
== why
Going from c gives `'a'`, which was queued before, so `union` drops it and the queue empties. With `union all` this would never end. This only works while the rows are **exactly** equal: add a depth column, and `('a', 3)` differs from `('a', 0)`, so the loop is back.
@end

When rows carry a depth or a path, stop loops yourself. Keep the path, and refuse to step onto a node that's already in it. `instr(text, part)` gives 0 when `part` isn't found. Put the separator around both, so that `Gate` isn't found inside `Gate 2`.

```sql
where instr(' > ' || r.path || ' > ', ' > ' || l.dst || ' > ') = 0
```

A depth limit such as `where depth < 20` also stops, but it silently misses longer routes. While trying a query out, a `limit 100` after the recursive part is a cheap safety net.

@code sql The quickest way to the museum
`links(src, dst, minutes)` are one-way links, and some form circles. Find the route from `Depot` to `Museum` with the **fewest total minutes**. Show one row: `path`, written like `Depot > Gate > Museum`, and `minutes`.
== seed
create table links(src text, dst text, minutes integer);
insert into links values ('Depot','Museum',60),('Depot','Gate',10),('Gate','Depot',10),('Gate','Park',15),('Park','Gate',15),('Park','Museum',12),('Gate','Museum',40),('Park','Depot',5);
== seed2
create table links(src text, dst text, minutes integer);
insert into links values ('Depot','A',1),('A','B',1),('B','A',1),('B','C',1),('C','D',1),('D','Museum',1),('A','Museum',50),('Depot','Museum',90),('C','Depot',1);
== starter
select src || ' > ' || dst as path, minutes
from links
where src = 'Depot' and dst = 'Museum';
== solution
with recursive route(node, path, minutes) as (
  select 'Depot', 'Depot', 0
  union all
  select l.dst, r.path || ' > ' || l.dst, r.minutes + l.minutes
  from route r
  join links l on l.src = r.node
  where instr(' > ' || r.path || ' > ', ' > ' || l.dst || ' > ') = 0
)
select path, minutes from route
where node = 'Museum'
order by minutes
limit 1;
== wrong
with recursive route(node, path, minutes, stops) as (select 'Depot', 'Depot', 0, 0 union all select l.dst, r.path || ' > ' || l.dst, r.minutes + l.minutes, r.stops + 1 from route r join links l on l.src = r.node where instr(' > ' || r.path || ' > ', ' > ' || l.dst || ' > ') = 0) select path, minutes from route where node = 'Museum' order by stops, minutes limit 1;
== wrong
with recursive route(node, path, minutes, stops) as (select 'Depot', 'Depot', 0, 0 union all select l.dst, r.path || ' > ' || l.dst, r.minutes + l.minutes, r.stops + 1 from route r join links l on l.src = r.node where r.stops < 3) select path, minutes from route where node = 'Museum' order by minutes limit 1;
== hint
A row of the CTE is one route: where it ends, the path so far, and the minutes so far.
== hint
Start with a single row for standing at the depot, with 0 minutes.
== hint
Add the no-revisit test to the recursive part. Pick the winner **after** the CTE: filter on the end node, sort by minutes, take one.
== why
The CTE lists every route without a repeated place, and the final query chooses. You can't keep only the best route as you go, because the recursive part may not use `min()`. That's fine on small graphs, but the number of routes grows very fast with size, and large road maps need a dedicated algorithm.
@end

@deep Differences in PostgreSQL, and what's not allowed
PostgreSQL requires the word `recursive`. SQLite accepts it or not, so write it.

PostgreSQL works in **batches**: each round, the recursive part sees all the rows made by the previous round, not one of them. For walks like these the rows are the same. It doesn't accept `limit` inside the recursive query, so put a condition in `where`.

Neither allows aggregates such as `count` or `max` in the recursive part, and SQLite refuses window functions there too, which you meet next. In the queue model the part never has a whole group in front of it, only one row.
@end

@ask
? In what order do the rows come out?
With a queue, nearest first. SQLite's documentation doesn't promise that, so if order matters, carry a depth and use `order by`.
? Can the recursive part join more tables?
Yes. It's an ordinary select. It needs to mention the CTE in `from`, once in each recursive select, and not inside a subquery.
? How do I find my way up instead of down?
Start at the person and join `s.id = t.manager_id`. Each round then finds the parent of the row you took.
@end

@card In a recursive CTE, what does the CTE's name mean inside the recursive part? :: In SQLite, the single row just taken from the queue, not the whole result.
@card <code>union</code> or <code>union all</code> in a recursive CTE? :: <code>union</code> skips rows already queued, which can stop a loop. <code>union all</code> keeps everything.
@card How do you stop a walk going round in circles? :: Carry the path and refuse to step onto a node already in it.
