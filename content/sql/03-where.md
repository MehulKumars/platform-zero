---
title: Keeping some rows
goal: Write conditions that keep exactly the rows you mean, and no others.
min: 25
---
A shop stores the version of the app each till is running, as text.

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

## A test for each row

The `where` clause holds a **condition**, something that is true or false. The database takes the rows from `from` one at a time, works out the condition with that row's values, and keeps the row only if the condition is **true**.

```sql
select name from players where score >= 900;
```

For a row with score 930, the test is `930 >= 900`, which is true, so the row stays. For 890 it's false, so the row is dropped. The test looks at that one row only. It can't see the rows before or after it.

@rule Comparing two values
| Written | True when |
|---|---|
| `a = b` | equal |
| `a <> b` or `a != b` | not equal |
| `a < b`, `a <= b` | less than, less than or equal |
| `a > b`, `a >= b` | greater than, greater than or equal |

Two numbers are compared by size. In SQLite, two pieces of text are compared character by character from the left, by each character's code, so all capitals `A` to `Z` come before all small letters. If one text runs out first, it's the smaller: `'car'` is less than `'cart'`. Digits inside text are characters like any other.
@end

Text goes in single quotes. **Double quotes** mean a name, such as a column called `"order"` that would otherwise be read as a keyword. SQLite has a forgiving habit: if `"Pune"` matches no column, it treats it as text. PostgreSQL gives an error, so write `'Pune'`.

## Joining conditions

`and` is true when both sides are true. `or` is true when at least one side is. `not` turns true into false and false into true.

When they're mixed, they aren't worked out from left to right.

@rule Which goes first
1. Comparisons such as `=` and `>` are worked out first.
2. Then `not`.
3. Then `and`.
4. Then `or`.

Brackets come before all of these. Whenever `and` and `or` appear in the same condition, write the brackets, even where you don't need them.
@end

Here is a request: "tickets from Pune or Delhi that cost more than 500". Watch what the query without brackets does with it.

@viz a or b and c, on four tickets
Each new column is one part of the condition, worked out for each row. 1 is true and 0 is false.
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

@spot sql This should list unpaid bills over 1000 from either branch. A paid bill keeps showing up. Which line is to blame?
== code
select id, amount
from bills  ~~ the right table
where paid = 0  ~~ correct on its own, but look at what it gets grouped with
  and amount > 1000  ~~ grouped with paid = 0, which is what you want
  and branch = 'north' or branch = 'south';  --!!
== why
`and` goes first, so the condition reads as `(paid = 0 and amount > 1000 and branch = 'north') or branch = 'south'`. Every southern bill passes, paid or not. It needs `and (branch = 'north' or branch = 'south')`.
@end

## Both sides of or must be conditions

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

For "one of these values" there is `in`, which takes a list:

```sql
where city in ('Pune', 'Delhi')
```

## Ranges and patterns

`price between 100 and 500` means `price >= 100 and price <= 500`. **Both ends are included.**

`like` compares text with a **pattern**. In the pattern, `%` stands for any run of characters, including none, and `_` stands for exactly one character. Everything else stands for itself.

| Pattern | Matches | Doesn't match |
|---|---|---|
| `'Ma%'` | `Ma`, `Mango`, `matrix` | `Emma` |
| `'%ing'` | `ring`, `Packing` | `rings` |
| `'A_1'` | `AB1`, `A-1` | `A1`, `AB21` |

`matrix` matches `'Ma%'` because SQLite's `like` ignores the difference between capital and small letters, for the English letters only. PostgreSQL's `like` doesn't ignore it, and has a second word, `ilike`, for that. Each of `between`, `in` and `like` can be reversed with `not`, as in `not in`.

Dates stored as `'YYYY-MM-DD'` text sort correctly, so you can compare them. A date with a time, such as `'2026-03-31 18:30'`, is **greater** than `'2026-03-31'`, because it's the same text with more after it.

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

The habit that avoids this is a **half-open range**: include the start, exclude the first moment after the end.

```sql
where placed >= '2026-03-01' and placed < '2026-04-01'
```

It works whether the values carry a time or not, and you never have to know how many days the month has.

@code sql Orders worth a call
From `orders(id, customer, amount, paid)`, show `customer` and `amount` for orders that are unpaid (`paid` is 0) and over 500. Largest amount first.
== seed
create table orders(id integer primary key, customer text, amount integer, paid integer);
insert into orders values (1,'Asha',900,0),(2,'Ben',300,0),(3,'Chen',1200,1),(4,'Dev',650,0),(5,'Esha',500,0);
== seed2
create table orders(id integer primary key, customer text, amount integer, paid integer);
insert into orders values (1,'X',501,0),(2,'Y',9000,1),(3,'Z',700,0);
== starter
select * from orders;
== solution
select customer, amount
from orders
where paid = 0 and amount > 500
order by amount desc;
== ordered
== wrong
select customer, amount from orders where paid = 0 and amount >= 500 order by amount desc;
== wrong
select customer, amount from orders where paid = 0 or amount > 500 order by amount desc;
== hint
Two tests that must both hold. Which word joins them?
== hint
`where` goes after `from` and before `order by`. "Over 500" doesn't include 500.
== why
The order of work is `from`, `where`, `select`, `order by`: the rows are filtered before they're sorted, so only the unpaid ones are ever put in order.
@end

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

## Aliases don't exist yet

`where` runs before `select`, so a name you make up in the select list hasn't been made when the rows are filtered:

```sql
select price * qty as total from lines where total > 100;
```

SQLite lets this through as a favour. PostgreSQL answers `column "total" does not exist`. Write the expression again in `where`: `where price * qty > 100`.

@why Why rows are filtered first and one at a time
A condition that needs only one row's values can be checked the moment that row is read. Nothing has to be collected or sorted first, and rows that fail are never carried into the later steps.

It also lets the database skip reading rows altogether. With a sorted lookup structure called an **index**, which has its own lesson, `price > 500` can jump to the first matching price. The cost is the one you just met: `where` can't use anything that's worked out later.
@end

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
? Can I compare text ignoring capitals with `=`?
Lower both sides first: `lower(city) = 'pune'`. `lower` returns the text in small letters. You'll meet more functions like it soon.
? Why did my `not in` or `<>` leave out some rows that should be there?
Those rows probably hold `NULL` in that column. That's the whole of the next lesson.
@end

@card Which goes first, <code>and</code> or <code>or</code>? :: <code>and</code>. Bracket any condition that mixes them.
@card Does <code>between</code> include its ends? :: Yes, both.
@card How do you select everything in March when values may carry a time? :: <code>x &gt;= '2026-03-01' and x &lt; '2026-04-01'</code>: include the start, exclude the next start.
