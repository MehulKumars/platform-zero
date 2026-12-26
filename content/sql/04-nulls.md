---
title: NULL and three truths
goal: Predict what any condition does when some values are unknown.
min: 20
v: 2
---
A club has 10 members on file, and asks for two lists: those over 30, and those 30 or under. Together they should hold everyone.

@pic Ten members, two lists
<svg viewBox="0 0 460 100">
  <rect class="box" x="12" y="14" width="136" height="70" rx="10"/><text class="big" x="80.0" y="46">4</text><text class="soft" x="80.0" y="70">age > 30</text>
  <rect class="box" x="162" y="14" width="136" height="70" rx="10"/><text class="big" x="230.0" y="46">4</text><text class="soft" x="230.0" y="70">age <= 30</text>
  <rect class="mark" x="312" y="14" width="136" height="70" rx="10"/><text class="big" x="380.0" y="46">2</text><text class="soft" x="380.0" y="70">in neither</text>
</svg>
== alt
Of ten members, four are on the over 30 list, four on the 30 or under list, and two are on neither.
@end

@quiz A table has 10 people. `where age > 30` returns 4 of them and `where age <= 30` returns 4. Where are the other two?
- That can't happen | It can, and it catches people who have written SQL for years.
+ Their age isn't recorded, and they fail both tests | Right. A missing value can't be shown to be over 30, or to be 30 or under.
- They're exactly 30 | Those are covered by `<=`.
@end

## NULL means no value

`NULL` is what a row holds in a column when there's **no value**: the age wasn't given, or a parcel hasn't arrived so it has no arrival date.

@pic Three things that look empty
<svg viewBox="0 0 460 100">
  <rect class="box" x="12" y="14" width="136" height="70" rx="10"/><text class="big" x="80.0" y="46">0</text><text class="soft" x="80.0" y="70">a number</text>
  <rect class="box" x="162" y="14" width="136" height="70" rx="10"/><text class="big" x="230.0" y="46">''</text><text class="soft" x="230.0" y="70">text, no letters</text>
  <rect class="main" x="312" y="14" width="136" height="70" rx="10"/><text class="big" x="380.0" y="46">NULL</text><text class="soft" x="380.0" y="70">no value at all</text>
</svg>
== alt
Three cards: 0 is a number, two quote marks are a text with no letters, and NULL is no value at all.
@end

It isn't the number 0, and it isn't the empty text `''`. A score of 0 is a known score. In a calculation, read `NULL` as **unknown**.

@word ~NULL :: The mark for "no value here". An age nobody typed in is `NULL`, not 0.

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
Suppose Ira's age and Tom's age are both missing. "Are they the same age?" Nobody knows. If `NULL = NULL` were true, a query for people of equal age would pair up every person whose age was never typed in.

The price is a logic with three answers instead of two, which many people find confusing, and it has critics. It is what SQL does, in SQLite and PostgreSQL alike, so it's worth learning exactly.
@end

## The third answer: unknown

A condition can be **true**, **false** or **unknown**, and unknown is written `NULL`.

`where` keeps a row only when its condition is **true**. An unknown condition drops the row, the same as a false one.

@pic Only true gets through where
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="12" width="150" height="34" rx="7"/>
  <text x="85" y="34">true</text>
  <path d="M168 29L258.0 29.0"/><path class="solid" d="M266 29L256.0 23.0L256.0 35.0z"/>
  <rect class="good" x="278" y="12" width="172" height="34" rx="7"/>
  <text x="364" y="34">row kept</text>
  <rect class="box" x="10" y="58" width="150" height="34" rx="7"/>
  <text x="85" y="80">false</text>
  <path d="M168 75L258.0 75.0"/><path class="solid" d="M266 75L256.0 69.0L256.0 81.0z"/>
  <rect class="bad" x="278" y="58" width="172" height="34" rx="7"/>
  <text x="364" y="80">row dropped</text>
  <rect class="box" x="10" y="104" width="150" height="34" rx="7"/>
  <text x="85" y="126">NULL</text>
  <path d="M168 121L258.0 121.0"/><path class="solid" d="M266 121L256.0 115.0L256.0 127.0z"/>
  <rect class="bad" x="278" y="104" width="172" height="34" rx="7"/>
  <text x="364" y="126">row dropped</text>
</svg>
== alt
A row is kept when the condition is true. It is dropped when the condition is false and also when it is NULL.
@end

### and, or, not with an unknown

One idea covers them: if the answer would be the same whatever the unknown turned out to be, you get that answer. Otherwise it stays unknown.

@rule The three-valued logic
| a | b | a and b | a or b |
|---|---|---|---|
| true | NULL | NULL | **true** |
| false | NULL | **false** | NULL |
| NULL | NULL | NULL | NULL |

`not NULL` is `NULL`. With two known values, `and`, `or` and `not` work as before.

`where` keeps a row only when its condition is **true**. A row whose condition is `NULL` is dropped, the same as a false one. The same goes for `having` and `on`, which come later.
@end

Take `false and NULL`. `and` needs both sides true, and one is already false. In `true or NULL`, one true side is already enough.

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

## Testing for NULL

`where phone = null` keeps nothing at all, because the test is unknown for every row. SQL has other words that always answer true or false.

| Written | True when |
|---|---|
| `x is null` | `x` holds no value |
| `x is not null` | `x` holds a value |
| `a is distinct from b` | they differ, counting `NULL` as a value |
| `a is not distinct from b` | they're equal, or both `NULL` |

`<>` leaves `NULL` rows out too.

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

### A stand-in for a missing value

`coalesce(a, b, c)` gives the first of its values that isn't `NULL`. `nullif(a, b)` goes the other way: it gives `NULL` when `a` equals `b`, and otherwise `a`.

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

@pic nullif, then coalesce
<svg viewBox="0 0 460 178">
  <text class="soft" x="55" y="20">phone</text>
  <text class="soft" x="223" y="20">nullif</text>
  <text class="soft" x="398" y="20">coalesce</text>
  <text class="code" x="55" y="54">'123'</text>
  <path d="M108 49L160.0 49.0"/><path class="solid" d="M168 49L158.0 43.0L158.0 55.0z"/>
  <rect class="box" x="178" y="32" width="90" height="34" rx="7"/>
  <text class="code" x="223" y="54">'123'</text>
  <path d="M276 49L328.0 49.0"/><path class="solid" d="M336 49L326.0 43.0L326.0 55.0z"/>
  <rect class="main" x="346" y="32" width="104" height="34" rx="7"/>
  <text class="code" x="398" y="54">'123'</text>
  <text class="code" x="55" y="102">''</text>
  <path d="M108 97L160.0 97.0"/><path class="solid" d="M168 97L158.0 91.0L158.0 103.0z"/>
  <rect class="box" x="178" y="80" width="90" height="34" rx="7"/>
  <text class="code" x="223" y="102">NULL</text>
  <path d="M276 97L328.0 97.0"/><path class="solid" d="M336 97L326.0 91.0L326.0 103.0z"/>
  <rect class="main" x="346" y="80" width="104" height="34" rx="7"/>
  <text class="code" x="398" y="102">'none'</text>
  <text class="code" x="55" y="150">NULL</text>
  <path d="M108 145L160.0 145.0"/><path class="solid" d="M168 145L158.0 139.0L158.0 151.0z"/>
  <rect class="box" x="178" y="128" width="90" height="34" rx="7"/>
  <text class="code" x="223" y="150">NULL</text>
  <path d="M276 145L328.0 145.0"/><path class="solid" d="M336 145L326.0 139.0L326.0 151.0z"/>
  <rect class="main" x="346" y="128" width="104" height="34" rx="7"/>
  <text class="code" x="398" y="150">'none'</text>
</svg>
== alt
The value 123 passes through both. Empty text becomes NULL through nullif and then none through coalesce. NULL becomes none.
@end

## Where NULL hides whole results

`x in (1, 2)` is short for `x = 1 or x = 2`. So `x not in (1, 2)` means `x <> 1 and x <> 2`. Put a `NULL` in the list and follow the logic.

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

So if the list holds a `NULL`, `not in` **can never be true**. A value in the list gives false, and any other gives `NULL`. `in` still finds matches, since `or` needs only one true side.

### A list made by a query

The list is often produced by another query written in brackets, and that's how a `NULL` gets in without anyone typing it. If that query returns no rows, `x in (...)` is false and `x not in (...)` is true.

@code sql Fix the empty report
A book club wants the `name` of every member who has **no book out**. A loan is out while `returned_on` is `NULL`. Some loans are for walk-in readers, so their `member_id` is `NULL`. The report below is always empty. Make it right. (The query inside the brackets produces the `member_id` of each book that is out.)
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

## Everything together

Some steps have to put rows in piles or in order, and they can't answer "unknown". They make their own rule.

- `distinct` treats all NULLs as the same, and keeps one.
- `order by` puts NULLs **first** going up in SQLite and **last** in PostgreSQL. `nulls first` or `nulls last` lets you choose.

@see sql One NULL is kept, and it comes first here
create table t (x integer);
insert into t values (2), (null), (1), (null), (2);
select distinct x from t order by x;
== output
NULL
1
2
@end

@pic Where NULLs land, smallest first
<svg viewBox="0 0 460 120">
  <text class="soft" x="70" y="36">SQLite</text>
  <text class="soft" x="70" y="92">PostgreSQL</text>
  <rect class="mark" x="160" y="14" width="70" height="34" rx="7"/><text x="195" y="36">NULL</text>
  <rect class="box" x="240" y="14" width="70" height="34" rx="7"/><text x="275" y="36">1</text>
  <rect class="box" x="320" y="14" width="70" height="34" rx="7"/><text x="355" y="36">2</text>
  <rect class="box" x="160" y="70" width="70" height="34" rx="7"/><text x="195" y="92">1</text>
  <rect class="box" x="240" y="70" width="70" height="34" rx="7"/><text x="275" y="92">2</text>
  <rect class="mark" x="320" y="70" width="70" height="34" rx="7"/><text x="355" y="92">NULL</text>
</svg>
== alt
Sorted from smallest, SQLite puts NULL before 1 and 2, and PostgreSQL puts it after them.
@end

The last job uses the whole lesson: two columns with gaps, and each gap means something different.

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

@deep NULL in groups and unique columns
Grouping and `union`, both later, treat all NULLs as one value, as `distinct` does. A **unique** column, one that refuses repeated values, treats them as different, so it accepts many of them. The lesson on keys covers that.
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
