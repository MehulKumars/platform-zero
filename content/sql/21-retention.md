---
title: Terminus: monthly retention
goal: Build a retention table from raw events, with its empty cells in place.
min: 45
capstone: yes
---
"Of the people who joined in January, how many came back in February?" That question is about **retention**, and answering it well uses nearly everything on this course. The raw material is a log of events, one row each time somebody did something.

@quiz Before writing anything: what should one row of the final answer mean?
- One user | Too fine. We want groups.
- One month | Which month, joining or returning? We need both.
+ One group of people who joined together, seen a certain number of months later | Right. The group is called a **cohort**.

@end

A group of people who started in the same month is a **cohort**. Their **age** is how many months have passed since they started: 0 in the joining month. Retention compares cohorts at equal ages, so that January's people and April's people get a fair comparison. And it counts people, not events, or one keen user clicking 500 times would look like a crowd.

The method is the one from this whole course: say what one row means, build the answer in named steps, and check each step by eye on a table small enough to work out by hand.

@walk text Six events, by hand
Months are numbered 1, 2, 3. Each event is (user, month).
== step
| row Events: A 1 | A 1 | B 1 | A 2 | C 2 | C 3
Six rows, three people.
== step
| row First month: A 1 | B 1 | C 2
Each person's cohort is the smallest month they appear in.
== step
| ask: How many distinct (user, age) pairs are there? :: 5 | 6 | 3
Next, work out how old each person was at each of their events.
== step
| row User and age: A 0 | B 0 | A 1 | C 0 | C 1
Age is the event's month minus the cohort. A's two events in month 1 are one person being active once, so they become one pair.
== step
| row Cohort 1: age 0 has 2 | age 1 has 1
Count the people in each (cohort, age). Cohort 1 is A and B, and only A came back.
== step
| row Cohort 2: age 0 has 1 | age 1 has 1
| row Share: cohort 1: 1.0 then 0.5 | cohort 2: 1.0 then 1.0
Cohort 2 is only C, so its count at each age is 1. Share is the count divided by the cohort's size at age 0.
@end

@code sql Step 1: when did each user join?
Show `user_id` and `cohort`, the first month each user appears.
== seed
create table events(user_id integer, month integer);
insert into events values (1,1),(1,1),(1,2),(2,1),(3,2),(3,3),(1,3);
== seed2
create table events(user_id integer, month integer);
insert into events values (5,4),(5,3),(6,9);
== starter
select user_id, month as cohort from events;
== solution
select user_id, min(month) as cohort from events group by user_id;
== wrong
select distinct user_id, month as cohort from events;
== hint
One row per user, holding their smallest month.
@end

@code sql Step 2: how old was the user each time?
Show each **distinct** `user_id`, `cohort` and `age`, where age is the number of months since joining (0 in the first month).
== seed
create table events(user_id integer, month integer);
insert into events values (1,1),(1,1),(1,2),(2,1),(3,2),(3,3),(1,3);
== seed2
create table events(user_id integer, month integer);
insert into events values (5,4),(5,3),(6,9),(6,9);
== starter
with joined as (
  select user_id, min(month) as cohort from events group by user_id
)
select * from joined;
== solution
with joined as (
  select user_id, min(month) as cohort from events group by user_id
)
select distinct e.user_id, j.cohort, e.month - j.cohort as age
from events e
join joined j on j.user_id = e.user_id;
== wrong
with joined as (select user_id, min(month) as cohort from events group by user_id)
select e.user_id, j.cohort, e.month - j.cohort as age from events e join joined j on j.user_id = e.user_id;
== hint
Join `events` back to `joined`, and subtract.
== hint
User 1 has two events in month 1. `distinct` keeps one.
@end

@code sql Step 3: the retention table
Show `cohort`, `age`, `users` (how many were active) and `share` (users divided by the cohort's size at age 0, rounded to 2 decimals). Sort by cohort, then age.
== seed
create table events(user_id integer, month integer);
insert into events values (1,1),(1,1),(1,2),(2,1),(3,2),(3,3),(1,3),(4,1),(4,3);
== seed2
create table events(user_id integer, month integer);
insert into events values (1,1),(2,1),(3,1),(1,2),(2,3),(9,2),(9,2);
== starter
with joined as (
  select user_id, min(month) as cohort from events group by user_id
), ages as (
  select distinct e.user_id, j.cohort, e.month - j.cohort as age
  from events e join joined j on j.user_id = e.user_id
)
select cohort, age, count(*) as users
from ages
group by cohort, age;
== solution
with joined as (
  select user_id, min(month) as cohort from events group by user_id
), ages as (
  select distinct e.user_id, j.cohort, e.month - j.cohort as age
  from events e join joined j on j.user_id = e.user_id
), counts as (
  select cohort, age, count(*) as users
  from ages
  group by cohort, age
)
select cohort, age, users,
  round(1.0 * users / first_value(users) over (partition by cohort order by age), 2) as share
from counts
order by cohort, age;
== ordered
== wrong
with joined as (select user_id, min(month) as cohort from events group by user_id), ages as (select distinct e.user_id, j.cohort, e.month - j.cohort as age from events e join joined j on j.user_id = e.user_id), counts as (select cohort, age, count(*) as users from ages group by cohort, age)
select cohort, age, users, round(1.0 * users / lag(users, 1, users) over (partition by cohort order by age), 2) as share from counts order by cohort, age;
== hint
Every cohort has a row at age 0, and it's the first one. `first_value(users) over (partition by cohort order by age)` gets it.
== hint
Multiply by `1.0` before dividing, then `round(..., 2)`.
== why
Dividing by the *previous* month is a different number (month-on-month retention). Both are useful, and mixing them up in a meeting is embarrassing, so say which one you mean.
@end

## Real dates

Real logs don't have month numbers. They have timestamps, usually stored in **UTC**, the world's reference time with no zone offset. To get ages you need to subtract months, and `'2026-01' - '2025-12'` isn't a number of months. Turn each date into one instead:

```sql
strftime('%Y', at) * 12 + strftime('%m', at)
```

`strftime` returns text, and the arithmetic turns it into numbers. December 2025 becomes 24312 and January 2026 becomes 24313, one apart, as they should be.

The month also depends on **whose clock you use**. An event at 20:00 UTC on 31 January happened at 01:30 on 1 February in India, which is 330 minutes ahead. Pick the business's time zone once, convert, and then take the month: `strftime('%Y', at, '+330 minutes')`. A fixed offset works for India. Places that change their clocks in summer need a real time zone conversion, which PostgreSQL has (`at time zone 'Europe/London'`) and SQLite doesn't have for named zones.

@code sql Step 4: months from timestamps
`events(user_id, at)` holds UTC timestamps. For a business in India (330 minutes ahead), show each distinct `user_id` and `month`, where `month` is year times 12 plus month number.
== seed
create table events(user_id integer, at text);
insert into events values (1,'2025-12-31 12:00:00'),(1,'2025-12-31 20:00:00'),(2,'2026-01-15 09:00:00'),(2,'2026-01-20 09:00:00');
== seed2
create table events(user_id integer, at text);
insert into events values (7,'2026-02-28 18:29:59'),(7,'2026-02-28 18:30:00');
== starter
select distinct user_id, strftime('%m', at) as month
from events;
== solution
select distinct user_id,
  strftime('%Y', at, '+330 minutes') * 12 + strftime('%m', at, '+330 minutes') as month
from events;
== wrong
select distinct user_id, strftime('%Y', at) * 12 + strftime('%m', at) as month from events;
== hint
`strftime` takes modifiers after the time: `strftime('%m', at, '+330 minutes')`.
== hint
Both the year and the month need the modifier.
== why
User 1's second event is already 1 January in India, so it belongs to a different month from the first. In UTC both look like December.
@end

## The cells that aren't there

If nobody from a cohort came back at age 2, step 3 produces **no row** for that cell. A chart then draws a line from age 1 to age 3 as if nothing happened, and an average over cohorts silently skips the worst one. A zero has to be built: make every cell that *should* exist, then `left join` the activity onto it. It's the calendar trick from the joins lessons, with cohorts crossed by ages.

Which cells should exist? A cohort can only have an age that has already happened. The newest month is usually **incomplete**, and a half month always looks bad, so leave it out until it ends.

@code sql Step 5: the whole report
`events(user_id, at)` holds UTC timestamps, and the business is in India. `today(d)` holds today's date there. Show `cohort`, `age`, `users` and `share` (2 decimals), sorted by cohort then age, with these rules:

- Month numbers are year times 12 plus month, in Indian time.
- Only **finished** months count, meaning months before the month of `today.d`.
- Every cohort from a finished month gets a row for every age up to the last finished month, with `users` 0 where nobody came.
== seed
create table events(user_id integer, at text);
insert into events values (1,'2026-01-05 10:00:00'),(2,'2026-01-09 10:00:00'),(2,'2026-01-10 10:00:00'),(1,'2026-03-02 10:00:00'),(3,'2026-02-11 10:00:00'),(1,'2026-04-02 10:00:00'),(4,'2026-04-03 10:00:00');
create table today(d text);
insert into today values ('2026-04-10');
== seed2
create table events(user_id integer, at text);
insert into events values (1,'2025-11-30 20:00:00'),(2,'2025-11-02 10:00:00'),(2,'2026-01-02 10:00:00');
create table today(d text);
insert into today values ('2026-02-01');
== starter
with seen as (
  select distinct user_id,
    strftime('%Y', at, '+330 minutes') * 12 + strftime('%m', at, '+330 minutes') as month
  from events
), joined as (
  select user_id, min(month) as cohort from seen group by user_id
)
select j.cohort, s.month - j.cohort as age, count(*) as users
from seen s join joined j on j.user_id = s.user_id
group by j.cohort, age
order by j.cohort, age;
== solution
with recursive seen as (
  select distinct user_id,
    strftime('%Y', at, '+330 minutes') * 12 + strftime('%m', at, '+330 minutes') as month
  from events
), joined as (
  select user_id, min(month) as cohort from seen group by user_id
), limits as (
  select strftime('%Y', d) * 12 + strftime('%m', d) - 1 as last_full from today
), sizes as (
  select cohort, count(*) as size from joined group by cohort
), cells(cohort, age, size) as (
  select cohort, 0, size from sizes, limits where cohort <= last_full
  union all
  select cohort, age + 1, size from cells, limits where cohort + age + 1 <= last_full
)
select c.cohort, c.age, count(s.user_id) as users,
  round(1.0 * count(s.user_id) / c.size, 2) as share
from cells c
left join joined j on j.cohort = c.cohort
left join seen s on s.user_id = j.user_id and s.month = c.cohort + c.age
group by c.cohort, c.age, c.size
order by c.cohort, c.age;
== ordered
== wrong
with seen as (select distinct user_id, strftime('%Y', at, '+330 minutes') * 12 + strftime('%m', at, '+330 minutes') as month from events),
joined as (select user_id, min(month) as cohort from seen group by user_id),
counts as (select j.cohort, s.month - j.cohort as age, count(*) as users from seen s join joined j on j.user_id = s.user_id, today where s.month < strftime('%Y', d) * 12 + strftime('%m', d) group by j.cohort, age)
select cohort, age, users, round(1.0 * users / first_value(users) over (partition by cohort order by age), 2) from counts order by cohort, age;
== hint
Build it in this order: distinct (user, month), each user's cohort, the last finished month, each cohort's size, then the list of cells.
== hint
The cells are a recursive step: start each finished cohort at age 0 and add 1 while `cohort + age + 1 <= last_full`.
== hint
From the cells, `left join` the cohort's users, then `left join` their activity in month `cohort + age`. `count(s.user_id)` counts only those who matched.
== why
The counts come from the left joined activity, so a cell with nobody gets 0 instead of vanishing. The size comes from `sizes`, which doesn't depend on any later month.
@end

@open Retention for the newest cohort looks terrible. Before anyone panics, what would you check?
== model
First, whether the newest month has finished: a half-month always looks bad. Then the size of the cohort, because 3 of 12 people isn't a trend. Then whether tracking changed, for example a renamed event or an app version that stopped sending it. After that I'd split by where users came from, since one ad campaign can bring many people who never meant to stay. Only then would I look at product changes made that month.
== rubric
- Asks whether the month is complete
- Asks how many people are in the cohort
- Checks for a tracking or data problem
- Splits by source or another segment before blaming the product
@end

@ask
? Why build it in steps?
Each step can be checked by eye on a small table. A 40 line query written in one go can only be believed.
? Is this the only definition of retention?
No. This one asks who was active **in** each month. Another asks who was active in that month or any later one. Month-on-month retention divides by the previous month. Say which you used, next to the chart.
? How would PostgreSQL get the month?
`date_trunc('month', at at time zone 'Asia/Kolkata')` for a `timestamptz` column, and `generate_series` can make the list of months.
@end

@card What is a cohort? :: A group of users who started in the same period, followed over time to see how many stay.
@card How do you get a 0 for a cohort and age with no activity? :: Generate every cell that should exist, then left join the activity onto it.
@card Why leave the current month out of a retention table? :: It isn't finished, so its numbers look lower than they'll end up.
