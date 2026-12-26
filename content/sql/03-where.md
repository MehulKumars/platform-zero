---
title: Keeping some rows
goal: Write conditions that keep exactly the rows you mean, and no others.
min: 18
v: 2
---
A game has thousands of players, and the winners' page should show only the ones with 900 points or more. You don't delete anyone. You ask for the rows that pass a test.

@viz Test every row
Follow each player through the test `score >= 900`.
== code
select name, score
from players
where score >= 900;
== draw
rows = [["Yan", 990], ["Rex", 890], ["Vik", 970], ["Oma", 830], ["Uma", 900]]
def g(r, **m): return grid([list(x) for x in r], col_names=["name", "score"], **m)
show(2, g(rows), note="`from players` gives all five rows.")
bad = [i for i, r in enumerate(rows) if r[1] < 900]
good = [i for i in range(len(rows)) if i not in bad]
cells = lambda idx: [(i, k) for i in idx for k in range(2)]
show(3, g(rows, ok=cells(good), dim=cells(bad)), note="`where` tries the test on one row at a time. 990 passes, 890 doesn't. Uma's 900 passes, because `>=` includes 900 itself.", ask=("How many rows will the result have?", ["3", "2", "5"]))
show(1, g([rows[i] for i in good]), note="Only the rows where the test was true go on to `select`.")
@end

## A test for each row

The `where` clause holds a **condition**: something that is true or false. It's worked out with one row's values, and the row is kept only if the answer is **true**. It can't see the other rows.

@word ~condition, conditions :: A test that comes out true or false, such as `score >= 900`.

@rule Comparing two values
| Written | True when |
|---|---|
| `a = b` | equal |
| `a <> b` or `a != b` | not equal |
| `a < b`, `a <= b` | less than, less than or equal |
| `a > b`, `a >= b` | greater than, greater than or equal |
@end

### Text is compared letter by letter

Two numbers are compared by size. Two pieces of text are compared one character at a time, from the left, until they differ.

@predict sql What does this show?
select '10' < '9' as versions, 'pune' = 'Pune' as cities;
== options
1 | 0
0 | 0
0 | 1
== output
1 | 0
== why
`1` means true and `0` means false. `'10'` is less than `'9'` because these are two pieces of **text**, and text is compared one character at a time: `'1'` comes before `'9'`, and the comparison is over. `'pune'` and `'Pune'` differ because a small letter and a capital are different characters.
@end

@pic Why '10' is less than '9' as text
<svg viewBox="0 0 460 140">
  <text class="code" x="110" y="30">'10'</text>
  <rect class="mark" x="160" y="8" width="30" height="34" rx="5"/><text class="code" x="175" y="30">1</text><rect class="box" x="194" y="8" width="30" height="34" rx="5"/><text class="code" x="209" y="30">0</text>
  <text class="code" x="110" y="82">'9'</text>
  <rect class="mark" x="160" y="60" width="30" height="34" rx="5"/><text class="code" x="175" y="82">9</text>
  <text class="soft" x="230" y="124">'1' comes before '9', so it's decided</text>
</svg>
== alt
The texts 10 and 9 compared one character at a time. Their first characters are 1 and 9, and 1 comes first.
@end

In SQLite every capital `A` to `Z` comes before every small letter. If one text runs out first, it's the smaller: `'car'` is less than `'cart'`.

Text goes in single quotes. **Double quotes** mean a name, such as a column's. SQLite treats `"Pune"` as text if no column has that name, but PostgreSQL gives an error.

## and, or and brackets

`and` is true when both sides are true. `or` is true when at least one side is. `not` turns true into false and false into true.

When they're mixed, they are **not** worked out from left to right. `not` goes first, then `and`, then `or`. Brackets go before all of them.

The task: "tickets from Pune or Delhi that cost more than 500". Watch what happens without brackets.

@viz a or b and c, on four tickets
Each new column is one part of the condition, worked out for each row. 1 means true and 0 means false.
== code
select id, city, price
from tickets
where city = 'Pune'
   or city = 'Delhi' and price > 500;
== draw
import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("create table tickets (id integer primary key, city text, price integer); insert into tickets values (1,'Pune',300),(2,'Delhi',300),(3,'Delhi',900),(4,'Kochi',900);")
def view(q, name, **marks):
    c = db.execute(q)
    return grid([list(r) for r in c], col_names=[d[0] for d in c.description], name=name, **marks)
a = "city='Pune'"; b = "city='Delhi'"; c = "price>500"
show(2, view("select * from tickets", "after from"), note="`from tickets` gives all four rows. Now the `where` condition is worked out for each of them.")
show(4, view(f"select id, city, price, {b} as b, {c} as c, {b} and {c} as \"b and c\" from tickets", "the and, first"), note="`and` goes before `or`, so the database pairs up `city = 'Delhi'` and `price > 500`. That part is true only for ticket 3.", ask=("Which tickets will be kept in the end?", ["1 and 3", "only 3", "1, 2 and 3"]))
show([3, 4], view(f"select id, city, price, {a} as a, {b} and {c} as \"b and c\", {a} or {b} and {c} as \"where\" from tickets", "then the or"), note="Now `or`: true if the ticket is from Pune, or if the `and` part was true. Ticket 1 gets in although it costs only 300, because the price test never applied to Pune.")
show([3, 4], view(f"select id, city, price from tickets where {a} or {b} and {c}", "rows kept"), note="Tickets 1 and 3. That isn't what was asked for, since ticket 1 is cheap.")
show(None, view(f"select id, city, price from tickets where ({a} or {b}) and {c}", "with brackets"), note="`where (city = 'Pune' or city = 'Delhi') and price > 500` works out the `or` first, then applies the price test to both cities. Only ticket 3 is left.")
@end

So bracket every condition that mixes `and` with `or`, even where you don't need to.

@spot sql This should list unpaid bills over 1000 from either shop. A paid bill keeps showing up. Which line is to blame?
== code
select id, amount
from bills  ~~ the right table
where paid = 0  ~~ correct on its own, but look at what it gets grouped with
  and amount > 1000  ~~ grouped with paid = 0, which is what you want
  and branch = 'north' or branch = 'south';  --!!
== why
`and` goes first, so the condition reads as `(paid = 0 and amount > 1000 and branch = 'north') or branch = 'south'`. Every southern bill passes, paid or not. It needs `and (branch = 'north' or branch = 'south')`.
@end

### Both sides of or must be conditions

People write `where city = 'Pune' or 'Delhi'`, the way they'd say it.

@predict sql Which names come back?
create table people (name text, city text);
insert into people values ('Ira','Pune'),('Tom','Delhi'),('Lin','Agra');
select name from people where city = 'Pune' or 'Delhi';
== options
Ira
Ira\nTom
Ira\nTom\nLin
== output
Ira
== why
The `or` has two sides: `city = 'Pune'`, and `'Delhi'` all by itself. SQLite reads the text `'Delhi'` as a number to decide whether it's true, finds no number, gets 0, and so the right side is always false. No error, only missing rows. PostgreSQL stops with an error here.
@end

For "one of these values", write `in` with a list:

```sql
where city in ('Pune', 'Delhi')
```

## Ranges and patterns

`price between 100 and 500` means `price >= 100 and price <= 500`. **Both ends are included.**

`like` compares text with a **pattern**. `%` stands for any run of characters, including none. `_` stands for exactly one.

@pic Three patterns
<svg viewBox="0 0 460 178">
  <text class="soft" x="60" y="24">pattern</text>
  <text class="soft" x="226" y="24">matches</text>
  <text class="soft" x="396" y="24">doesn't</text>
  <rect class="main" x="10" y="36" width="100" height="34" rx="7"/>
  <text class="code" x="60" y="58">'Ma%'</text>
  <rect class="good" x="122" y="36" width="208" height="34" rx="7"/>
  <text class="code" x="226" y="58">Mango  matrix</text>
  <rect class="bad" x="342" y="36" width="108" height="34" rx="7"/>
  <text class="code" x="396" y="58">Emma</text>
  <rect class="main" x="10" y="82" width="100" height="34" rx="7"/>
  <text class="code" x="60" y="104">'%ing'</text>
  <rect class="good" x="122" y="82" width="208" height="34" rx="7"/>
  <text class="code" x="226" y="104">ring  Packing</text>
  <rect class="bad" x="342" y="82" width="108" height="34" rx="7"/>
  <text class="code" x="396" y="104">rings</text>
  <rect class="main" x="10" y="128" width="100" height="34" rx="7"/>
  <text class="code" x="60" y="150">'A_1'</text>
  <rect class="good" x="122" y="128" width="208" height="34" rx="7"/>
  <text class="code" x="226" y="150">AB1  A-1</text>
  <rect class="bad" x="342" y="128" width="108" height="34" rx="7"/>
  <text class="code" x="396" y="150">A1</text>
</svg>
== alt
Ma percent matches Mango and matrix but not Emma. Percent ing matches ring and Packing but not rings. A underscore 1 matches AB1 and A-1 but not A1.
@end

@word ~pattern, patterns :: A shape for text to match, where `%` is any run of characters and `_` is one.

SQLite's `like` ignores capitals, for English letters only. PostgreSQL's doesn't, and has `ilike` for that. Put `not` in front to reverse `between`, `in` or `like`.

### A date with a time

Dates stored as `'YYYY-MM-DD'` text sort correctly, so you can compare them. Times make a trap.

@predict sql Which orders count as March?
create table orders (id integer, placed text);
insert into orders values (1,'2026-03-01 09:00'),(2,'2026-03-31 18:30'),(3,'2026-04-01 00:00');
select id from orders where placed between '2026-03-01' and '2026-03-31';
== options
1
1\n2
1\n2\n3
== output
1
== why
The upper end is the text `'2026-03-31'`. Order 2 starts with those same characters and then has more, so it's greater, and it falls outside.
== step 3
| row order 1: '2026-03-01 09:00' is at least '2026-03-01' | and at most '2026-03-31'
Both tests pass.
== step 3
| row order 2: '2026-03-31 18:30' is at least '2026-03-01' | but is NOT at most '2026-03-31'
The longer text is the greater one. The last day of the month is lost.
@end

@pic March as a half-open range
<svg viewBox="0 0 460 140">
  <path d="M20 70h420"/>
  <rect class="main" x="90" y="55" width="260" height="30" rx="6"/>
  <text x="220" y="75">all of March</text>
  <circle class="solid" cx="90" cy="70" r="8"/>
  <circle class="open" cx="350" cy="70" r="8"/>
  <text class="code" x="90" y="36">>= '2026-03-01'</text>
  <text class="code" x="350" y="36">< '2026-04-01'</text>
  <text class="soft" x="90" y="116">included</text>
  <text class="soft" x="350" y="116">left out</text>
</svg>
== alt
A line of time. The range starts at the first of March, which is included, and stops just before the first of April, which is left out.
@end

Include the start and exclude the first moment after the end. This is a **half-open range**. It works with or without times, and you don't need to know how long the month is.

@code sql March sign-ups with a work address
From `signups(email, signed_at)`, show the `email` of everyone who signed up during March 2026 and whose address ends in `@acme.in`. `signed_at` holds a date and a time, such as `'2026-03-05 10:15'`.
== seed
create table signups(email text, signed_at text);
insert into signups values ('ira@acme.in','2026-03-01 00:00'),('tom@acme.in','2026-03-31 23:50'),('lin@gmail.com','2026-03-10 12:00'),('ari@acme.in','2026-04-01 00:00'),('old@acme.in','2026-02-28 23:59'),('x@acme.in.example.com','2026-03-12 08:00');
== seed2
create table signups(email text, signed_at text);
insert into signups values ('a@acme.in','2026-03-15 09:00'),('acme.in@other.org','2026-03-15 09:00'),('b@ACME.in','2026-03-31 12:00'),('c@notacme.in','2026-03-02 00:00'),('d@acme.in','2025-03-02 00:00');
== starter
select email from signups;
== solution
select email
from signups
where signed_at >= '2026-03-01' and signed_at < '2026-04-01'
  and email like '%@acme.in';
== wrong
select email from signups where signed_at between '2026-03-01' and '2026-03-31' and email like '%@acme.in';
== wrong
select email from signups where signed_at >= '2026-03-01' and signed_at < '2026-04-01' and email like '%acme.in%';
== hint
Two jobs: a half-open date range, and a pattern for the end of the address.
== hint
The pattern needs `%` at the front only, so that nothing may follow `.in`. Include the `@`.
== why
`'%@acme.in'` says: anything, then exactly these characters, then the end. Leaving out the `@` would let `c@notacme.in` in, and a `%` at the end would accept `x@acme.in.example.com`.
@end

## Several rules at once

`where` runs before `select`. So a name you make up with `as` doesn't exist yet when rows are filtered.

@see sql Write the calculation again in where
create table lines (item text, price integer, qty integer);
insert into lines values ('tea', 40, 2), ('rice', 90, 3);
select item, price * qty as total
from lines
where price * qty > 100;
== output
rice | 270
== note
SQLite lets `where total > 100` through as a favour. PostgreSQL answers `column "total" does not exist`.
@end

Real filters are several rules together. Give each rule its own brackets, join them with `and`, and check every boundary.

@code sql Who can enter the race
From `applicants(name, age, city, fee_paid, medical_date)`, list the `name` of everyone who may run, in alphabetical order. All four rules must hold:

1. Age from 16 to 60, both included.
2. Lives in Pune or Mumbai, or is under 18 and lives anywhere.
3. The fee is paid (`fee_paid` is 1).
4. The medical certificate (`medical_date`) is dated 1 January 2026 or later.
== seed
create table applicants(name text, age integer, city text, fee_paid integer, medical_date text);
insert into applicants values
('Asha',16,'Delhi',1,'2026-01-01'),
('Ben',17,'Pune',0,'2026-05-01'),
('Chen',18,'Delhi',1,'2026-05-01'),
('Dev',60,'Mumbai',1,'2026-02-11'),
('Esha',61,'Pune',1,'2026-02-11'),
('Farid',30,'Pune',1,'2025-12-31'),
('Gita',15,'Pune',1,'2026-04-04');
== seed2
create table applicants(name text, age integer, city text, fee_paid integer, medical_date text);
insert into applicants values
('P',60,'Pune',1,'2026-01-01'),
('Q',17,'Agra',1,'2025-06-01'),
('R',17,'Agra',0,'2026-06-01'),
('S',61,'Mumbai',1,'2026-06-01'),
('T',16,'Kochi',1,'2026-06-01'),
('U',18,'Kochi',1,'2026-06-01'),
('V',15,'Agra',1,'2026-06-01'),
('W',40,'Mumbai',0,'2026-06-01'),
('A',18,'Mumbai',1,'2026-03-03');
== starter
select name from applicants;
== solution
select name
from applicants
where age between 16 and 60
  and (city in ('Pune', 'Mumbai') or age < 18)
  and fee_paid = 1
  and medical_date >= '2026-01-01'
order by name;
== ordered
== wrong
select name from applicants where age between 16 and 60 and city in ('Pune','Mumbai') or age < 18 and fee_paid = 1 and medical_date >= '2026-01-01' order by name;
== wrong
select name from applicants where age > 16 and age < 60 and (city in ('Pune','Mumbai') or age < 18) and fee_paid = 1 and medical_date >= '2026-01-01' order by name;
== wrong
select name from applicants where age between 16 and 60 and (city in ('Pune','Mumbai') or age <= 18) and fee_paid = 1 and medical_date >= '2026-01-01' order by name;
== wrong
select name from applicants where age between 16 and 60 and (city in ('Pune','Mumbai') or age < 18) and fee_paid = 1 and medical_date > '2026-01-01' order by name;
== hint
Write one condition for each rule, then join the four with `and`.
== hint
Rule 2 is the only one with an `or` inside it. Put brackets around it.
== hint
`(city in ('Pune', 'Mumbai') or age < 18)`. Then check each boundary: 16, 60, 18 and the first of January.
== why
Each rule became one bracketed unit, and `and` joins the units. Rule 2's `or age < 18` can't leak out past its brackets, so an under-18 still has to pay and hold a certificate.
@end

@deep Comparing text with numbers
In SQLite, `select 10 < '9'` is true: when neither side is a column with a type, any number counts as smaller than any text. When one side is a column declared `integer`, the text `'9'` is first converted to a number, and `score < '9'` compares sizes. PostgreSQL converts the quoted value to the column's type, and refuses it if it can't.

The practical rule is short. Store numbers in number columns and compare them with numbers.
@end

@ask
? How do I find text that contains a real `%` sign?
Name an escape character: `like '50!%%' escape '!'` matches text starting with `50%`. The `!` says that the next `%` stands for itself.
? Can I compare text with `=` and ignore capitals?
Make both sides small letters: `lower(city) = 'pune'`. You'll meet `lower` again soon.
? Why did `<>` leave out rows that should be there?
Those rows probably hold `NULL` in that column. That's the whole of the next lesson.
@end

@card Which goes first, <code>and</code> or <code>or</code>? :: <code>and</code>. Bracket any condition that mixes them.
@card Does <code>between</code> include its ends? :: Yes, both.
@card How do you select everything in March when values may carry a time? :: <code>x &gt;= '2026-03-01' and x &lt; '2026-04-01'</code>: include the start, exclude the next start.
