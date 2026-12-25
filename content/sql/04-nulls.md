---
title: NULL and three truths
goal: Predict what any condition does when some values are unknown.
min: 25
---
@quiz A table has 10 people. `where age > 30` returns 4 of them and `where age <= 30` returns 4. Where are the other two?
- That can't happen | It can, and it catches people who have written SQL for years.
+ Their age isn't recorded, and they fail both tests | Right. A missing value can't be shown to be over 30, or to be 30 or under.
- They're exactly 30 | Those are covered by `<=`.
@end

## What NULL is

`NULL` is what a row holds in a column when there is **no value**: the age wasn't given, the parcel hasn't arrived so it has no arrival date. It isn't the number 0, and it isn't the empty text `''`. A score of 0 is a known score.

The useful way to read it in a calculation is **unknown**.

@predict sql What do these give?
select null + 5, null = null, '' = null;
== options
NULL | NULL | NULL
5 | 1 | 0
NULL | 1 | NULL
== output
NULL | NULL | NULL
== why
An unknown number plus 5 is unknown. Is one unknown value equal to another? Unknown. Is the empty text equal to it? Also unknown. Arithmetic and comparisons that are given `NULL` give `NULL` back.
@end

@why Why unknown isn't equal to unknown
Suppose Ira's age and Tom's age are both missing. "Are they the same age?" The honest answer is that nobody knows. If `NULL = NULL` were true, a query for people of equal age would pair up every person whose age was never typed in.

The price is a logic with three answers instead of two, which many people find confusing, and it has critics. It is what SQL does, in SQLite and PostgreSQL alike, so it's worth learning exactly.
@end

## Three answers

A condition can therefore be **true**, **false** or **unknown**, and unknown is written `NULL`. `and`, `or` and `not` follow one idea: if the answer would be the same whatever the unknown turned out to be, you get that answer. Otherwise it stays unknown.

@rule The three-valued logic
| a | b | a and b | a or b |
|---|---|---|---|
| true | NULL | NULL | **true** |
| false | NULL | **false** | NULL |
| NULL | NULL | NULL | NULL |

`not NULL` is `NULL`. With two known values, `and`, `or` and `not` work as before.

`where` keeps a row only when its condition is **true**. A row whose condition is `NULL` is dropped, the same as a false one. `having` and the `on` of a join, both in later lessons, follow the same rule.
@end

Take `false and NULL`. Whatever the unknown is, `and` needs both sides true and one is already false, so the answer is false. In `true or NULL`, one side is already true, and that's enough.

@predict sql Fill in the truth table yourself
select null and 0, null or 1, null and 1, not null;
== options
0 | 1 | NULL | NULL
NULL | NULL | NULL | NULL
0 | 1 | 1 | 1
== output
0 | 1 | NULL | NULL
== why
`0` is false and `1` is true. The first two are settled whatever the unknown is. The last two depend on it, so they stay unknown.
== step 1
| expr~: null and 0  →  0
`and` with a false side is false.
== step 1
| expr~: null or 1  →  1
`or` with a true side is true.
== step 1
| expr~: null and 1  →  NULL
If the unknown were true the answer would be true, and if false, false. So it's unknown.
== step 1
| expr~: not null  →  NULL
The opposite of something unknown is unknown.
@end

## Asking about NULL

Since `= NULL` gives `NULL` for every row, `where phone = null` keeps nothing at all. SQL has separate words that always answer true or false.

| Written | True when |
|---|---|
| `x is null` | `x` holds no value |
| `x is not null` | `x` holds a value |
| `a is distinct from b` | they differ, counting `NULL` as a value of its own |
| `a is not distinct from b` | they're equal, or both are `NULL` |

`<>` leaves `NULL` rows out too. `plan <> 'free'` is unknown for someone whose plan is missing.

@viz Who is not on the free plan?
A query worked out clause by clause on rows with a gap.
== code
select name, plan
from users
where plan <> 'free'
order by name;
== draw
import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("create table users (name text, plan text); insert into users values ('Uma','pro'),('Ira','free'),('Tom',null),('Lin','team');")
def view(q, name, **marks):
    c = db.execute(q)
    return grid([["NULL" if v is None else v for v in r] for r in c], col_names=[d[0] for d in c.description], name=name, **marks)
show(2, view("select * from users", "after from"), note="`from users`: four rows. Nobody recorded Tom's plan.")
show(3, view("select name, plan, plan <> 'free' as test from users", "the condition"), note="The condition is worked out for each row. For Tom it's `NULL <> 'free'`, and the answer is `NULL`: an unknown plan may or may not be free.", ask=("Which rows does `where` keep?", ["Uma and Lin", "Uma, Tom and Lin", "Ira and Tom"]))
show(3, view("select name, plan from users where plan <> 'free'", "after where"), note="Only true is kept. Ira's row was false and Tom's was `NULL`, and both are dropped.")
show([1, 4], view("select name, plan from users where plan <> 'free' order by name", "result"), note="`select` picks the columns and `order by` sorts. Tom is in neither `plan = 'free'` nor `plan <> 'free'`.")
show(3, view("select name, plan from users where plan is distinct from 'free' order by name", "with is distinct from"), note="`where plan is distinct from 'free'` treats `NULL` as different from `'free'`, so Tom is included. Whether he should be is for you to decide. The query has to say it.")
@end

@code sql Who has no phone?
From `people(name, phone)`, list the `name` of everyone without a phone number, alphabetically. Some rows hold `NULL` and some hold empty text.
== seed
create table people(name text, phone text);
insert into people values ('Zed',null),('Amy','123'),('Bob',''),('Cat',null);
== seed2
create table people(name text, phone text);
insert into people values ('P',''),('Q','9'),('O',null),('R','0');
== starter
select name from people where phone = null;
== solution
select name from people
where phone is null or phone = ''
order by name;
== ordered
== wrong
select name from people where phone is null order by name;
== wrong
select name from people where phone = '' order by name;
== hint
`= null` is never true. Which words ask whether there is no value?
== hint
There are two different kinds of missing here, so you need two tests joined with `or`.
== why
`NULL` and `''` are different things to the database, though a person means "no phone" by both. Real tables often mix them, so look at your data before you decide what missing looks like.
@end

## Swapping NULL for something else

`coalesce(a, b, c)` returns the first of its values that isn't `NULL`. `coalesce(nickname, name, 'friend')` gives the nickname if there is one, the name if not, and `'friend'` if both are missing.

`nullif(a, b)` goes the other way. It returns `NULL` when `a` equals `b`, and otherwise returns `a`. So `nullif(phone, '')` turns empty text into `NULL` and leaves real numbers alone.

@fill sql Show "none" for both kinds of missing phone
== code
create table people (name text, phone text);
insert into people values ('Amy','123'),('Bob',''),('Cat',null);
select name, [[coalesce]]([[nullif]](phone, ''), 'none') as phone
from people
order by name;
== output
Amy | 123
Bob | none
Cat | none
== why
Work from the inside out. `nullif` turns Bob's `''` into `NULL` and leaves the others as they are. Then `coalesce` replaces every `NULL` with `'none'`.
@end

## Where NULLs count as one value

Comparisons say two NULLs aren't known to be equal. A few operations have to put rows in piles or in an order, and they can't answer "unknown". They make their own rule:

- `distinct` treats all NULLs as the same, and keeps one of them. Grouping and `union`, both later, do the same.
- A **unique** column, one that refuses repeated values (the lesson on keys), treats NULLs as different, so it accepts many of them.
- `order by` puts NULLs **first** in ascending order in SQLite and **last** in PostgreSQL. In both, you can write `nulls first` or `nulls last` to choose.

@predict sql What comes back, in order?
create table t (x integer);
insert into t values (2), (null), (1), (null), (2);
select distinct x from t order by x;
== options
NULL\n1\n2
1\n2
NULL\nNULL\n1\n2
== output
NULL
1
2
== why
`distinct` leaves one `NULL` and one `2`. Then this database, SQLite, sorts `NULL` before every number. PostgreSQL would show it at the end.
@end

## The list with a NULL in it

`x in (1, 2)` is shorthand for `x = 1 or x = 2`. So `x not in (1, 2)` means `x <> 1 and x <> 2`. Put a `NULL` in the list and follow the logic.

@walk sql 3 not in (1, 2, null)
== step
| expr: 3 not in (1, 2, null)
Is 3 missing from the list? There's an unknown value in it.
== step
| expr: «3 <> 1 and 3 <> 2 and 3 <> null»
`not in` means "differs from every item", so it becomes one comparison per item, joined with `and`.
== step
| expr: «true and true» and «null»
The first two comparisons are true. The third compares with `NULL`, so it's unknown.
== step
| ask: What is true and true and NULL? :: NULL | true | false
| expr: «null»
The unknown item might be 3. So nobody can say that 3 is missing from the list, and `where` would drop the row.
@end

This has a strange result: if the list holds a `NULL`, `not in` **can never be true**. A value that's in the list gives false, and any other value gives `NULL`. `in` still works for finding matches: `1 in (1, null)` is true, because `or` needs only one true side.

The list is often produced by another query written in brackets, which is how the `NULL` gets in without anyone typing it. If that query returns no rows at all, `x in (...)` is false and `x not in (...)` is true, even when `x` is `NULL`.

@code sql Fix the empty report
A library wants the `name` of every member who has **no book out**. A loan is out while `returned_on` is `NULL`. Some loans are for walk-in readers, so their `member_id` is `NULL`. The report below is always empty. Make it right. (The query inside the brackets produces the list of member ids for books that are out.)
== seed
create table members(id integer primary key, name text);
create table loans(id integer primary key, member_id integer, returned_on text);
insert into members values (1,'Asha'),(2,'Ben'),(3,'Chen'),(4,'Dev');
insert into loans values (1,1,null),(2,2,'2026-03-02'),(3,null,null),(4,3,null),(5,1,'2026-01-15');
== seed2
create table members(id integer primary key, name text);
create table loans(id integer primary key, member_id integer, returned_on text);
insert into members values (1,'P'),(2,'Q'),(3,'R');
insert into loans values (1,null,null),(2,null,'2026-01-01'),(3,2,null),(4,3,'2026-02-02');
== starter
select name
from members
where id not in (
  select member_id
  from loans
  where returned_on is null
);
== solution
select name
from members
where id not in (
  select member_id
  from loans
  where returned_on is null and member_id is not null
);
== wrong
select name from members where id not in (select member_id from loans where member_id is not null);
== wrong
select name from members where id in (select member_id from loans where returned_on is not null);
== hint
Run the inner query on its own. What's in the list besides 1 and 3?
== hint
The `NULL` has to be kept out of the list. Which extra condition belongs in the inner `where`?
== hint
Add `and member_id is not null` inside the brackets.
== why
The list was `1, NULL, 3`, so for Ben the test was `2 <> 1 and 2 <> null and 2 <> 3`, which is unknown. Filtering the `NULL` out of the list fixes it. The habit: whenever you write `not in` with a query, ask whether that column can be `NULL`. A later lesson shows `not exists`, which doesn't have this trap.
@end

@code sql Renewal letters
From `accounts(name, plan, credit)`, find everyone who should get a letter: their plan is **not** `'free'`, **including people whose plan is unknown**, and their credit is under 100. A missing credit means they have no credit at all, so treat it as 0. Show `name` and that credit figure, sorted by name.
== seed
create table accounts(name text, plan text, credit integer);
insert into accounts values ('Uma','pro',50),('Ira','free',10),('Tom',null,null),('Lin','team',500),('Ari','pro',null);
== seed2
create table accounts(name text, plan text, credit integer);
insert into accounts values ('a',null,99),('b',null,100),('c','free',null),('d','',0),('e','team',100);
== starter
select name, credit
from accounts
where plan <> 'free' and credit < 100;
== solution
select name, coalesce(credit, 0) as credit
from accounts
where plan is distinct from 'free'
  and coalesce(credit, 0) < 100
order by name;
== ordered
== wrong
select name, coalesce(credit, 0) from accounts where plan <> 'free' and coalesce(credit, 0) < 100 order by name;
== wrong
select name, credit from accounts where plan is distinct from 'free' and coalesce(credit, 0) < 100 order by name;
== wrong
select name, coalesce(credit, 0) from accounts where plan is distinct from 'free' and credit < 100 order by name;
== hint
Two columns can be missing, and each needs its own treatment. Which operator counts `NULL` as different from `'free'`?
== hint
The credit needs replacing in **two** places: in the test and in what you show. `where` can't use the result of `select`.
== hint
`where plan is distinct from 'free' and coalesce(credit, 0) < 100`
== why
`where` and `select` each work from the stored value, so the `coalesce` appears in both. Without it in `where`, `NULL < 100` is unknown and the people with no credit, who need the letter most, are left out.
@end

@ask
? Should I avoid NULL altogether?
Use it when a value really is unknown or doesn't apply, and forbid it where a value must exist. The lesson on keys and constraints shows `not null`, which does that.
? Why not store 0 or -1 for "unknown"?
Sums and averages would treat it as a real number. An average age with a few `-1` entries is wrong, and nothing warns you.
? What does `is` do on its own?
In SQLite, `a is b` works like `is not distinct from`. PostgreSQL only allows `is` before words such as `null`, `true` and `distinct`, so the longer form is the one that travels.
@end

@card What does any comparison with NULL give? :: NULL, meaning unknown. <code>where</code> drops the row. Test with <code>is null</code>.
@card What are <code>false and NULL</code> and <code>true or NULL</code>? :: False and true: the known side already settles it.
@card Why can <code>not in</code> return nothing? :: A NULL in the list makes every "differs from all" test false or unknown.
