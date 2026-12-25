---
title: Working out new values
goal: Compute, convert and label values, and know what each step gives.
min: 28
checkpoint: yes
---
@predict sql Four divisions. What comes out?
select 7 / 2, -7 / 2, 7 % 2, 7 / 2.0;
== options
3 | -3 | 1 | 3.5
3.5 | -3.5 | 1 | 3.5
3 | -4 | 1 | 3.5
== output
3 | -3 | 1 | 3.5
== why
`7` and `2` are both integers, so `/` gives an integer: the true answer 3.5 with its fraction cut off. Cutting moves towards zero, so -3.5 becomes -3, not -4. `%` gives the remainder, what's left after taking out three 2s. In the last one `2.0` is a `real`, so the division is a `real` one.
@end

An **expression** is anything that works out to a value: a column, `price * qty`, a function call. You can put one in the select list, in `where` and in `order by`, and it's worked out once for each row.

## Numbers

@rule Arithmetic
1. `+`, `-` and `*` work as in school. `*`, `/` and `%` go before `+` and `-`.
2. Integer divided by integer gives an integer, cut towards zero. If either side is `real`, the result is `real`.
3. `%` gives the remainder, with the sign of the left side: `-7 % 2` is `-1`.
4. Dividing by zero gives `NULL` in SQLite. PostgreSQL stops with an error.
5. Any arithmetic with `NULL` gives `NULL`.
@end

To get a fraction from two integers, make one side real: `100.0 * done / total`. The `100.0` must come in before the division happens. In `done / total * 100.0` the integer division has already thrown the fraction away.

To avoid dividing by zero, `done / nullif(total, 0)` gives `NULL` when there's nothing to divide by, in both databases. `round(x, 2)` rounds to 2 decimal places, and `round(x)` to a whole number. The result of `round` is `real`. This page prints a `real` with nothing after the point as `4`, not `4.0`.

@fill sql Show the percentage of seats sold, with one decimal place
== code
create table shows (name text, sold integer, seats integer);
insert into shows values ('Matinee', 2, 3), ('Night', 45, 60), ('Preview', 0, 0);
select name, [[round]]([[100.0||1.0 * 100]] * sold / [[nullif]](seats, 0), 1) as percent
from shows;
== output
Matinee | 66.7
Night | 75
Preview | NULL
== why
`100.0 * sold` is real, so the division keeps its fraction. The preview has no seats, `nullif` turns 0 into `NULL`, and the answer is "unknown" instead of an error.
@end

Because `real` values are approximate, don't test them with `=`. Keep money as whole paise or cents, as in the first lesson, and turn it into rupees only when you show it: `rate_paise / 100.0`.

## Text

`||` joins two pieces of text: `'Ira' || ' ' || 'Rao'` gives `'Ira Rao'`. If any part is `NULL`, the result is `NULL`, so wrap optional parts in `coalesce`.

| Function | Gives | Example |
|---|---|---|
| `length(s)` | number of characters | `length('tea')` is 3 |
| `upper(s)`, `lower(s)` | capitals, small letters (English letters only in SQLite) | `upper('ab')` is `'AB'` |
| `trim(s)` | `s` without spaces at both ends | `trim('  hi ')` is `'hi'` |
| `replace(s, a, b)` | every `a` in `s` changed to `b` | `replace('1-2-3', '-', '')` is `'123'` |
| `substr(s, start, n)` | `n` characters from position `start` | `substr('garden', 2, 3)` is `'ard'` |
| `instr(s, part)` | position where `part` first appears, or 0 | `instr('a@b.in', '@')` is 2 |

Positions count from **1**. Without `n`, `substr` runs to the end, and in SQLite a negative start counts from the end: `substr('garden', -3)` is `'den'`. PostgreSQL calls `instr` `strpos`, and uses `right(s, 3)` for the last three characters.

## Mixing types

`cast(value as type)` changes a value's type on purpose: `cast('42' as integer)`. SQLite also converts by itself when an operator needs it.

@predict sql Which type wins?
select '5' + 3, 'abc' + 1, 5 || 3;
== options
8 | 1 | 53
53 | abc1 | 53
8 | NULL | 8
== output
8 | 1 | 53
== why
`+` only does arithmetic, so both sides become numbers. `'5'` becomes 5, and `'abc'`, which starts with no number, becomes 0. `||` only joins, so both numbers become text.
@end

PostgreSQL turns `'5' + 3` into 8 too, but rejects `'abc' + 1` with an error. SQLite gives 0 with no warning, which can hide bad data for a long time.

@why Why + adds and || joins
Some languages use `+` for both, and then what a line does depends on what happens to be in a value. With two operators, the one you wrote says what you meant, and SQL converts the values to suit it. That matters in a database, where you can't see the thousands of values a column holds. PostgreSQL uses `||` for joining too.
@end

@walk sql Cleaning a phone number
The stored value is ' +91 98765-43210 ' and we want the ten digits.
== step
| expr: trim(' +91 98765-43210 ')
Work from the inside out. First remove the spaces at both ends.
== step
| expr: replace(«'+91 98765-43210'», ' ', '')
Next remove the space in the middle: replace every space with empty text.
== step
| expr: replace(«'+9198765-43210'», '-', '')
Then every dash.
== step
| ask: Which call keeps the last ten characters of '+919876543210'? :: substr(x, -10) | substr(x, 10) | substr(x, 1, 10)
| expr: substr(«'+919876543210'», -10)
A negative start counts from the end, so this keeps the last ten characters, whatever prefix came before them.
== step
| expr: «'9876543210'»
In a query it's one nested expression: `substr(replace(replace(trim(phone), ' ', ''), '-', ''), -10)`.
@end

@code sql Tidy the guest list
`guests(first, last, email)` was typed by hand. Return two columns: the full name, made of `first` and `last` with the spaces at their ends removed and one space between them, and the email in small letters with its end spaces removed. A guest with no `last` name gets the first name alone, with no space after it. Sort by the full name.
== seed
create table guests(first text, last text, email text);
insert into guests values ('  Ira ','Rao ',' Ira.Rao@MAIL.com'),('Tom',null,'TOM@mail.com  '),(' Lin','Das','lin@mail.com');
== seed2
create table guests(first text, last text, email text);
insert into guests values ('Zoya',null,' z@X.in '),(' Abe ','  Kay ','A@x.in');
== starter
select first || ' ' || last, email
from guests;
== solution
select trim(trim(first) || ' ' || coalesce(trim(last), '')) as name,
       lower(trim(email)) as email
from guests
order by name;
== ordered
== wrong
select trim(first) || ' ' || trim(last) as name, lower(trim(email)) from guests order by name;
== wrong
select trim(first) || ' ' || coalesce(trim(last), '') as name, lower(trim(email)) from guests order by name;
== hint
`Tom` comes out as `NULL`. Which function gives a stand-in for a missing value?
== hint
After `coalesce(trim(last), '')`, Tom's name still has a space at the end. What removes end spaces?
== hint
`trim(trim(first) || ' ' || coalesce(trim(last), ''))`
== why
`||` with a `NULL` gives `NULL`, so the missing part needs a stand-in. The outer `trim` then removes the space that was waiting for a last name.
@end

## Choosing with case

`case` picks a value by testing conditions.

```sql
case
  when score >= 90 then 'gold'
  when score >= 50 then 'silver'
  else 'none'
end
```

The conditions are tried **in order, top to bottom**. The first one that's true decides, and the rest aren't looked at. If none is true you get the `else` value, and with no `else`, `NULL`. A condition that comes out unknown doesn't count as true.

@predict sql What label does each score get?
create table s (score integer);
insert into s values (95), (60), (10), (null);
select score, case when score >= 50 then 'pass' when score >= 90 then 'top' end as label from s;
== options
95 | pass\n60 | pass\n10 | NULL\nNULL | NULL
95 | top\n60 | pass\n10 | NULL\nNULL | NULL
95 | pass\n60 | pass\n10 | pass\nNULL | NULL
== output
95 | pass
60 | pass
10 | NULL
NULL | NULL
== why
95 meets `>= 50` first and stops there, so `'top'` can never be chosen. `case` doesn't look for the best match. Put the narrowest condition first. There's no `else`, so 10 and `NULL` get `NULL`.
@end

## Dates

SQLite keeps dates as text and has functions that understand it.

| Expression | Gives |
|---|---|
| `date('2026-03-09', '+10 days')` | `'2026-03-19'` |
| `strftime('%Y-%m', '2026-03-09')` | `'2026-03'` (`%Y` year, `%m` month, `%d` day) |
| `julianday('2026-03-09') - julianday('2026-03-01')` | 8, the days between them |

`julianday` turns a date into a count of days, so subtracting two gives the gap. `date('now')` is today in universal time (UTC), which may not be your date yet.

Months have different lengths. `date('2026-01-31', '+1 month')` gives `'2026-03-03'`: SQLite makes 31 February, then carries the three spare days into March. PostgreSQL's `date '2026-01-31' + interval '1 month'` gives 28 February. Date functions differ a lot between databases, so look them up when you move.

@code sql Overdue books
`loans(book, lent_on, returned_on)` records a library's loans. A book is due **14 days** after it was lent. For every loan that is still out and overdue on `2026-03-20`, show `book`, the due date, and how many days late it is. Most days late first. A book due on the 20th isn't late yet.
== seed
create table loans(book text, lent_on text, returned_on text);
insert into loans values ('Night Trains','2026-02-20',null),('Salt','2026-03-06',null),('Kites','2026-03-05',null),('Atlas','2026-01-02','2026-02-01'),('Moss','2026-03-18',null);
== seed2
create table loans(book text, lent_on text, returned_on text);
insert into loans values ('A','2025-12-25',null),('B','2026-03-01',null),('C','2026-03-07',null),('D','2025-01-01','2025-01-02');
== starter
select book, lent_on from loans;
== solution
select book,
       date(lent_on, '+14 days') as due,
       julianday('2026-03-20') - julianday(date(lent_on, '+14 days')) as days_late
from loans
where returned_on is null
  and date(lent_on, '+14 days') < '2026-03-20'
order by days_late desc;
== ordered
== wrong
select book, date(lent_on, '+14 days') as due, julianday('2026-03-20') - julianday(date(lent_on, '+14 days')) as d from loans where returned_on is null and date(lent_on, '+14 days') <= '2026-03-20' order by d desc;
== wrong
select book, date(lent_on, '+14 days') as due, julianday('2026-03-20') - julianday(lent_on) as d from loans where returned_on is null and date(lent_on, '+14 days') < '2026-03-20' order by d desc;
== hint
The due date is `date(lent_on, '+14 days')`. You'll need it more than once.
== hint
Still out means `returned_on is null`. Overdue means the due date is before the 20th.
== hint
Days late is `julianday('2026-03-20') - julianday(date(lent_on, '+14 days'))`.
== why
The due date is written out again in `where`, because an alias from `select` doesn't exist there yet. Dates in this format compare correctly as text.
@end

## Everything on one table

This unit covered one table: choosing columns, filtering, `NULL`, and working out values. Real questions use all four. Work through them in the logical order: rows first (`from`, `where`), then values (`select`), then order.

@code sql The delivery sheet
`orders(id, customer, city, total_paise, delivered_on, promised_on)` holds a shop's orders. Some have no city. A delivery that hasn't happened has `delivered_on` empty (`NULL`).

Make the sheet for the manager. Include every order that **went wrong**: delivered after the promised date, or not delivered although the promised date is before `2026-03-20`. Columns, in this order:

1. `id`
2. the city in capitals, or `UNKNOWN`
3. the total in rupees
4. a status: `missing` if not delivered, `late` otherwise
5. days overdue: from the promised date to the delivery date, or to 20 March if not delivered

Sort by days overdue, largest first, then by `id`.
== seed
create table orders(id integer primary key, customer text, city text, total_paise integer, delivered_on text, promised_on text);
insert into orders values (1,'Asha','pune',45000,'2026-03-12','2026-03-10'),(2,'Ben',null,12550,null,'2026-03-01'),(3,'Chen','goa',9900,'2026-03-05','2026-03-05'),(4,'Dev','agra',30000,null,'2026-03-25'),(5,'Esha','Goa',7005,null,'2026-03-18'),(6,'Farid',null,100,'2026-03-02','2026-03-09');
== seed2
create table orders(id integer primary key, customer text, city text, total_paise integer, delivered_on text, promised_on text);
insert into orders values (1,'P',null,1,'2026-03-11','2026-03-10'),(2,'Q','x',250,null,'2026-03-20'),(3,'R','y',399,null,'2026-03-19'),(4,'S','z',500,'2026-03-30','2026-03-25'),(5,'T','z',500,'2026-03-10','2026-03-10'),(6,'U','z',500,'2026-03-11','2026-03-10');
== starter
select id, city, total_paise
from orders;
== solution
select id,
       upper(coalesce(city, 'unknown')) as city,
       total_paise / 100.0 as rupees,
       case when delivered_on is null then 'missing' else 'late' end as status,
       julianday(coalesce(delivered_on, '2026-03-20')) - julianday(promised_on) as days_over
from orders
where delivered_on > promised_on
   or (delivered_on is null and promised_on < '2026-03-20')
order by days_over desc, id;
== ordered
== wrong
select id, upper(coalesce(city,'unknown')), total_paise / 100, case when delivered_on is null then 'missing' else 'late' end, julianday(coalesce(delivered_on,'2026-03-20')) - julianday(promised_on) as d from orders where delivered_on > promised_on or (delivered_on is null and promised_on < '2026-03-20') order by d desc, id;
== wrong
select id, upper(coalesce(city,'unknown')), total_paise / 100.0, 'late', julianday(delivered_on) - julianday(promised_on) as d from orders where delivered_on > promised_on order by d desc, id;
== wrong
select id, upper(coalesce(city,'unknown')), total_paise / 100.0, case when delivered_on = null then 'missing' else 'late' end, julianday(coalesce(delivered_on,'2026-03-20')) - julianday(promised_on) as d from orders where delivered_on > promised_on or (delivered_on is null and promised_on < '2026-03-20') order by d desc, id;
== hint
Start with `where` alone and check which ids survive. There are two ways to go wrong, joined with `or`.
== hint
For an undelivered order, `delivered_on > promised_on` is unknown. It needs its own condition with `is null`.
== hint
`coalesce(delivered_on, '2026-03-20')` gives the end date for both kinds, and `total_paise / 100.0` keeps the paise.
== why
Each column is its own small problem: `coalesce` for the gaps, `100.0` so that 12550 paise shows as 125.5, `case` for the label and `julianday` for the gap in days. Undelivered orders need `is null`, since a comparison with `NULL` would drop them.
@end

@ask
? Do I have to remember all these functions?
No. Know that text, number, date and `NULL` tools exist and how to read a nested call from the inside out. Look up names and argument order.
? Should the database format values, or my program?
Filtering and arithmetic belong in the query. Money symbols and date styles for people are usually added by the program that shows them, because they depend on the reader's country.
? Why did my percentage come out as 0?
Both sides of the division were integers. Put `100.0 *` in front of the top.
@end

@card What is <code>7 / 2</code> in SQL, and how do you get 3.5? :: 3, because both are integers. Make one side real: <code>7 / 2.0</code>.
@card Which branch of <code>case</code> wins? :: The first true one from the top. With none and no <code>else</code>, the result is NULL.
@card What does <code>||</code> give if one part is NULL? :: NULL. Wrap optional parts in <code>coalesce</code>.
