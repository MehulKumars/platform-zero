---
title: Terminus: monthly retention
goal: Answer the question every product team asks, from raw events.
min: 22
capstone: yes
needs: sql/joins, sql/ctes, sql/windows
---
"Of the people who joined in January, how many came back in February?" That's **retention**, and it takes everything on this line. The table is `events(user_id, month)`, where `month` counts 1, 2, 3 and so on. A user can have many events in a month.

@quiz Before writing anything: what should one row of the final answer mean?
- One user | Too fine. We want groups.
- One month | Which month, joining or returning? We need both.
+ One group of people who joined together, seen a certain number of months later | Right. The group is called a **cohort**.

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
Each step can be checked by eye on a small table. A 40-line query written in one go can only be believed.
? How do real products use months?
They truncate timestamps: `date_trunc('month', created_at)` in PostgreSQL. Agree on a time zone first.
@end

@card What is a cohort? :: A group of users who started in the same period, followed over time to see how many stay.
