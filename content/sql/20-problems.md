---
title: Patterns for hard questions
goal: Recognise the standard hard shapes and build each from rules you know.
min: 40
---
"For each user, find the longest run of days in a row." You know every piece you need for this. The hard part is seeing which pieces, so this lesson is about that.

@rule Before writing any hard query
1. Say what **one row of the answer** means. "One row per user."
2. Find the keys of the input. Can the same user and day appear twice?
3. Decide about ties. Two rows share the top value: show both, or pick one by what?
4. Decide about NULLs, and about groups with nothing in them. Should they show a 0?
5. Make a tiny table holding the awkward cases, and check the answer by hand.
@end

Most hard questions are two or three of these shapes stacked.

| The question says | Shape | Tools |
|---|---|---|
| "the 3 largest in each" | top N per group | rank in a step, filter outside |
| "in a row", "streak" | gaps and islands | `row_number`, then group |
| "a visit ends after 30 quiet minutes" | sessions | `lag`, a flag, a running sum |
| "the middle value" | median | `row_number` and a count |
| "at the same time" | overlapping intervals | a join on two comparisons |
| "one column per month" | pivot | `sum(case ...)` |

@sort Which shape does each question have?
== buckets
top N per group
gaps and islands
sessions
overlapping intervals
== items
2 The longest stretch of months in which a shop had at least one sale every month. | A run with no holes. Months are numbered, and the run is an island.
1 The two most recent orders of every customer. | A rank inside each customer, then keep ranks 1 and 2.
4 Which staff shifts clash with a fire drill from 2 pm to 3 pm? | Each shift and the drill are stretches of time.
3 How long does a typical sitting in a reading app last, if 10 quiet minutes end it? | The sittings aren't stored. A gap rule creates them.
1 The best-selling book in each genre, ties included. | N is 1, and the tie rule says which ranking function.
== why
Look for what creates the groups. A column already there: group or rank by it. An unbroken run or a quiet gap: you have to build the group label first.
@end

## Runs of consecutive days

Number a user's days in order. While the days are consecutive, the day and the number both go up by 1, so **day minus number stays the same**. When days are skipped, the difference jumps. Each different difference is one unbroken run, called an island.

@walk text Streaks, with a day that appears twice
One user's visits: days 4, 5, 5, 6, 9, 10.
== step
| row Visits: 4 | 5 | 5 | 6 | 9 | 10
| row Number: 1 | 2 | 3 | 4 | 5 | 6
Number the rows as they are.
== step
| row Difference: 3 | 3 | 2 | 2 | 4 | 4
The repeated 5 broke a real run of three days into two pieces.
== step
| row Visits: 4 | 5 | 6 | 9 | 10
| row Number: 1 | 2 | 3 | 4 | 5
| row Difference:
So the first step is `distinct`: one row per day.
== step
| ask: What are the five differences now? :: 3, 3, 3, 5, 5 | 3, 3, 3, 3, 3 | 3, 2, 2, 4, 4
Each row is one day now, with its own number.
== step
| row Difference: 3 | 3 | 3 | 5 | 5
Two differences, so two islands.
== step
| row Run lengths: 3 | 2
Group by the difference and count. The longest streak is the largest count, 3.
@end

With real dates, subtract from `julianday(day)`, which turns a date into a day number. The difference ends in `.5` and that doesn't matter: equal stays equal.

@code sql Longest streak
`visits(user, day)` can hold the same date more than once. Show each `user` and their longest run of consecutive dates as `streak`, sorted by user.
== seed
create table visits(user text, day text);
insert into visits values ('A','2026-01-30'),('A','2026-01-31'),('A','2026-01-31'),('A','2026-02-01'),('A','2026-02-05'),('A','2026-02-06'),('B','2026-03-01');
== seed2
create table visits(user text, day text);
insert into visits values ('Z','2026-01-01'),('Z','2026-01-03'),('Z','2026-01-04'),('Y','2025-12-31'),('Y','2026-01-01'),('Y','2026-01-02'),('Y','2026-01-02');
== starter
select user, day,
  row_number() over (partition by user order by day) as n
from visits;
== solution
with days as (
  select distinct user, day from visits
), marked as (
  select user, julianday(day) - row_number() over (partition by user order by day) as island
  from days
), runs as (
  select user, count(*) as length from marked group by user, island
)
select user, max(length) as streak
from runs
group by user
order by user;
== ordered
== wrong
with marked as (select user, julianday(day) - row_number() over (partition by user order by day) as island from visits),
runs as (select user, count(*) as length from marked group by user, island)
select user, max(length) as streak from runs group by user order by user;
== wrong
select user, count(distinct day) as streak from visits group by user order by user;
== hint
Four steps: distinct days, the difference, one row per island with its length, then the longest per user.
== hint
In the second step: `julianday(day) - row_number() over (partition by user order by day) as island`.
== why
`day - 1` in SQLite would not give the day before for a date stored as text. It reads the leading year as a number. `julianday` is what makes dates countable.
@end

## Sessions

A site log has one row per click. Clicks close together are one **session**, and a gap of more than 30 minutes starts a new one. No column says which session a click belongs to, so you build it.

@walk text Building session numbers
One user's clicks, with a 30 minute limit.
== step
| row Time: 9:00 | 9:10 | 9:40 | 11:00 | 11:05
The clicks in order.
== step
| row Minutes since previous: NULL | 10 | 30 | 80 | 5
`lag` fetches the previous time. The first click has none.
== step
| ask: The limit is "more than 30 minutes". Which clicks start a session? :: 9:00 and 11:00 | 9:00, 9:40 and 11:00 | only 11:00
Now decide which clicks are the first of a session.
== step
| row Starts a session: 1 | 0 | 0 | 1 | 0
Flag a 1 where there's no previous click or the gap is over 30. A gap of exactly 30 isn't over.
== step
| row Session number: 1 | 1 | 1 | 2 | 2
A running sum of the flags. It goes up by one at every start and stays level between them, which gives each session its number.
@end

`unixepoch(at)` turns a timestamp into seconds, so subtracting two of them gives the gap. In PostgreSQL you subtract the timestamps and compare with `interval '30 minutes'`.

@code sql Count each user's sessions
From `clicks(user, at)`, show each `user` and their number of `sessions`, sorted by user. A new session starts after more than 30 minutes of quiet.
== seed
create table clicks(user text, at text);
insert into clicks values ('A','2026-01-01 09:00:00'),('A','2026-01-01 09:10:00'),('A','2026-01-01 09:40:00'),('A','2026-01-01 11:00:00'),('B','2026-01-01 23:50:00'),('B','2026-01-02 00:10:00');
== seed2
create table clicks(user text, at text);
insert into clicks values ('C','2026-01-01 09:00:00'),('C','2026-01-01 09:30:01'),('C','2026-01-01 10:00:01'),('C','2026-01-02 09:00:00'),('D','2026-01-02 09:10:00');
== starter
select user, count(distinct date(at)) as sessions
from clicks
group by user
order by user;
== solution
with gaps as (
  select user, unixepoch(at) - unixepoch(lag(at) over (partition by user order by at)) as gap
  from clicks
)
select user, sum(case when gap is null or gap > 1800 then 1 else 0 end) as sessions
from gaps
group by user
order by user;
== ordered
== wrong
with gaps as (select user, unixepoch(at) - unixepoch(lag(at) over (partition by user order by at)) as gap from clicks)
select user, count(*) as sessions from gaps where gap > 1800 group by user order by user;
== wrong
with gaps as (select user, unixepoch(at) - unixepoch(lag(at) over (order by user, at)) as gap from clicks)
select user, sum(case when gap is null or gap > 1800 then 1 else 0 end) as sessions from gaps group by user order by user;
== hint
You only need to count the starts, so the running sum can become a plain sum per user.
== hint
In a first step, take `lag(at)` with `partition by user order by at`.
== why
Each session has exactly one first click, so counting flags counts sessions. If you needed to know which click is in which session, you'd use the running sum.
@end

## The middle value

SQLite has no `median`. Sort, number the rows, and count them. With 5 rows the middle is row 3. With 6 it's the average of rows 3 and 4. With integer division, rows `(n+1)/2` and `(n+2)/2` give both cases: 3 and 3 when n is 5, and 3 and 4 when n is 6.

@code sql Median pay per team
From `pay(team, person, amount)`, show each `team` and the `median` amount, sorted by team.
== seed
create table pay(team text, person text, amount integer);
insert into pay values ('red','a',10),('red','b',90),('red','c',20),('blue','d',10),('blue','e',20),('blue','f',40),('blue','g',1000);
== seed2
create table pay(team text, person text, amount integer);
insert into pay values ('x','a',5),('y','b',1),('y','c',2),('y','d',2),('y','e',2),('y','f',9),('y','g',9);
== starter
select team, avg(amount) as median
from pay
group by team
order by team;
== solution
with numbered as (
  select team, amount,
    row_number() over (partition by team order by amount) as n,
    count(*) over (partition by team) as size
  from pay
)
select team, avg(amount) as median
from numbered
where n in ((size + 1) / 2, (size + 2) / 2)
group by team
order by team;
== ordered
== wrong
with numbered as (select team, amount, row_number() over (partition by team order by amount) as n, count(*) over (partition by team) as size from pay)
select team, amount as median from numbered where n = (size + 1) / 2 order by team;
== hint
You need two window values on every row: its position in the team and the team's size.
== hint
Keep rows where `n in ((size + 1) / 2, (size + 2) / 2)`, then average per team.
== why
The average of blue is 267.5 and the median is 30. One large salary moves the first and hardly touches the second.
@end

## Things that overlap

A room is booked from 10 to 12. Does a booking from 11 to 13 clash? Listing the ways two stretches can overlap gets long. Listing the ways they **don't** is short: one ends before the other starts. Turn that around and you get the whole test.

@rule Two half-open stretches overlap when
`a.start < b.end and b.start < a.end`

"Half-open" means the start is included and the end isn't, so 10 to 12 and 12 to 13 don't clash.
@end

@predict sql Which bookings clash with 10 to 12?
with b(who, s, e) as (values ('before', 8, 10), ('inside', 10, 11), ('around', 9, 13), ('after', 12, 13))
select who from b where s < 12 and 10 < e order by s;
== output
around
inside
== why
`before` ends exactly at 10: `10 < 10` is false. `after` starts exactly at 12: `12 < 12` is false. `around` and `inside` pass both.
@end

@code sql Double bookings
`bookings(id, room, start_hour, end_hour)`. List each clashing pair **once**, as `first_id` and `second_id`, with the smaller id first.
== seed
create table bookings(id integer primary key, room text, start_hour integer, end_hour integer);
insert into bookings values (1,'A',10,12),(2,'A',11,13),(3,'A',13,14),(4,'B',11,12),(5,'A',9,15);
== seed2
create table bookings(id integer primary key, room text, start_hour integer, end_hour integer);
insert into bookings values (1,'C',9,10),(2,'C',10,11),(3,'C',8,20);
== starter
select a.id as first_id, b.id as second_id
from bookings a
join bookings b on a.room = b.room and b.start_hour between a.start_hour and a.end_hour;
== solution
select a.id as first_id, b.id as second_id
from bookings a
join bookings b
  on a.room = b.room and a.id < b.id
  and a.start_hour < b.end_hour and b.start_hour < a.end_hour;
== wrong
select a.id, b.id from bookings a join bookings b on a.room = b.room and a.id <> b.id and a.start_hour < b.end_hour and b.start_hour < a.end_hour;
== wrong
select a.id, b.id from bookings a join bookings b on a.room = b.room and a.id < b.id and a.start_hour <= b.end_hour and b.start_hour <= a.end_hour;
== hint
It's a self join: same room, `a.id < b.id`, and the two comparisons.
== why
`a.id < b.id` drops each row's match with itself and keeps one of the two orders of every pair.
@end

## Stacking shapes

For **three failures in a row**, look at each row with the two before it: `lag(status, 1)` and `lag(status, 2)`. For **one column per month**, group by the thing and write one `sum(case when month = '01' then total else 0 end)` per column.

The last shape turns intervals into events. To count how many things are open at once, make every start a row with +1 and every end a row with -1, sort by time, and keep a running sum.

@code sql Peak viewers
`sessions(user, joined, left_at)` holds minutes on a stream, with `left_at` not included: someone who leaves at 20 is gone when another joins at 20. Show one number, `peak`, the most people watching at once.
== seed
create table sessions(user text, joined integer, left_at integer);
insert into sessions values ('a',0,20),('b',5,10),('c',10,15),('d',20,30),('e',25,40),('f',30,50);
== seed2
create table sessions(user text, joined integer, left_at integer);
insert into sessions values ('a',0,100),('b',1,100),('c',2,100),('d',100,101),('e',100,101);
== starter
select count(*) as peak from sessions;
== solution
with events as (
  select joined as t, 1 as change from sessions
  union all
  select left_at, -1 from sessions
), watching as (
  select sum(change) over (order by t, change rows unbounded preceding) as now
  from events
)
select max(now) as peak from watching;
== wrong
with events as (select joined as t, 1 as change from sessions union all select left_at, -1 from sessions), watching as (select sum(change) over (order by t, change desc rows unbounded preceding) as now from events)
select max(now) from watching;
== wrong
select max(c) from (select count(*) as c from sessions a join sessions b on a.joined < b.left_at and b.joined < a.left_at group by a.rowid);
== hint
Make one list of moments: `select joined as t, 1 ... union all select left_at, -1 ...`.
== hint
Run `sum(change) over (order by t, change)`. At the same minute, which should be counted first, a leave or a join?
== why
Sorting `change` ascending puts -1 before +1 at the same minute, which is what "not included" means. The other tempting idea, counting how many sessions overlap each one, is wrong: `a` overlaps both `b` and `c`, who were never there together.
@end

@ask
? Do I have to remember these?
Remember the question each one answers and the one idea in it: day minus row number, flag and running sum, ends as -1. The SQL around the idea is ordinary.
? How do I practise?
Take each shape and change the data until your query breaks: duplicates, ties, one row, no rows, a run across the new year.
? Is there a shorter way for median?
PostgreSQL has `percentile_cont(0.5) within group (order by amount)`.
@end

@card How do you label runs of consecutive days? :: Take distinct days and subtract each row's <code>row_number</code> from its day number. A run shares one difference.
@card How do you build session numbers? :: <code>lag</code> to find the gap, flag 1 where a new session starts, then take a running sum of the flags.
@card When do two half-open intervals overlap? :: <code>a.start &lt; b.end and b.start &lt; a.end</code>
@card How do you find the peak number open at once? :: Turn starts into +1 and ends into -1, and take the maximum of a running sum in time order.
