---
title: Working out new values
goal: Compute, convert and label values, and know what each step gives.
min: 25
v: 2
checkpoint: yes
---
A café's order list stores a price and a quantity. The bill needs the total of each line, which isn't stored anywhere.

@viz A column that isn't in the table
The new column is worked out again for every row.
== code
select item, price * qty as total
from lines;
== draw
rows = [["tea", 40, 2], ["rice", 90, 3], ["cake", 120, 1]]
def g(r, cols, **m): return grid(r, col_names=cols, **m)
show(2, g(rows, ["item", "price", "qty"]), note="The stored table has no total. It has the two numbers a total is made of.")
show(1, g([[a, b, c, b * c] for a, b, c in rows], ["item", "price", "qty", "total"], hi=[(0, 3)]), note="For the first row, `price * qty` is 40 times 2, which is 80.", ask=("What will the rice row's total be?", ["270", "93", "180"]))
show(1, g([[a, b * c] for a, b, c in rows], ["item", "total"]), note="The same sum runs once for each row, and the result has one total beside each item. Nothing was saved in the table.")
@end

Anything that works out to a value is an **expression**: a column, `price * qty`, `upper(item)`. It can go in the select list, in `where` and in `order by`.

@word ~expression, expressions :: Anything that works out to a value, such as `price * qty`.

The next question also uses `%`, which gives what's left over after a division.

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

## Arithmetic on numbers

The surprise above is the one to remember: an integer divided by an integer gives an integer.

@pic 7 shared by 2
<svg viewBox="0 0 460 150">
  <circle class="solid" cx="40" cy="44" r="14"/>
  <circle class="solid" cx="84" cy="44" r="14"/>
  <circle class="solid" cx="128" cy="44" r="14"/>
  <circle class="solid" cx="172" cy="44" r="14"/>
  <circle class="solid" cx="216" cy="44" r="14"/>
  <circle class="solid" cx="260" cy="44" r="14"/>
  <circle class="open" cx="304" cy="44" r="14"/>
  
  <path d="M18 68v8h84v-8M106 68v8h84v-8M194 68v8h84v-8"/>
  <text x="60" y="100">2</text>
  <text x="148" y="100">2</text>
  <text x="236" y="100">2</text>
  <text class="soft" x="304" y="100">left over</text>
  <text class="code" x="148" y="136">7 / 2 is 3</text>
  <text class="code" x="330" y="136">7 % 2 is 1</text>
</svg>
== alt
Seven dots. Three groups of two fit, so 7 divided by 2 is 3 as integers. One dot is left over, which is the remainder.
@end

@rule Arithmetic
1. `+`, `-` and `*` work as in school. `*`, `/` and `%` go before `+` and `-`.
2. Integer divided by integer gives an integer, cut towards zero. If either side is `real`, the result is `real`.
3. `%` gives the remainder, with the sign of the left side: `-7 % 2` is `-1`.
4. Dividing by zero gives `NULL` in SQLite. PostgreSQL stops with an error.
5. Any arithmetic with `NULL` gives `NULL`.
@end

### Getting the fraction back

Make one side `real` **before** the division: `100.0 * done / total`. In `done / total * 100.0` the fraction is already gone.

`done / nullif(total, 0)` gives `NULL` when there's nothing to divide by. `round(x, 2)` rounds to 2 decimal places.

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

`real` values are approximate, so don't test them with `=`. Keep money as whole paise, and divide only to show it: `rate_paise / 100.0`.

## Working with text

`||` joins two pieces of text: `'Ira' || ' ' || 'Rao'` gives `'Ira Rao'`. If any part is `NULL`, the result is `NULL`.

| Function | Gives | Example |
|---|---|---|
| `length(s)` | number of characters | `length('tea')` is 3 |
| `upper(s)`, `lower(s)` | capitals, small letters | `upper('ab')` is `'AB'` |
| `trim(s)` | no spaces at the ends | `trim('  hi ')` is `'hi'` |
| `replace(s, a, b)` | every `a` changed to `b` | `replace('1-2', '-', '')` is `'12'` |
| `substr(s, start, n)` | `n` characters from `start` | `substr('garden', 2, 3)` is `'ard'` |
| `instr(s, part)` | where `part` starts, or 0 | `instr('a@b.in', '@')` is 2 |

@pic substr('garden', 2, 3)
<svg viewBox="0 0 460 116">
  <rect class="box" x="62" y="40" width="52" height="44" rx="6"/><text class="code" x="88" y="68">g</text><text class="soft" x="88" y="28">1</text>
  <rect class="mark" x="120" y="40" width="52" height="44" rx="6"/><text class="code" x="146" y="68">a</text><text class="soft" x="146" y="28">2</text>
  <rect class="mark" x="178" y="40" width="52" height="44" rx="6"/><text class="code" x="204" y="68">r</text><text class="soft" x="204" y="28">3</text>
  <rect class="mark" x="236" y="40" width="52" height="44" rx="6"/><text class="code" x="262" y="68">d</text><text class="soft" x="262" y="28">4</text>
  <rect class="box" x="294" y="40" width="52" height="44" rx="6"/><text class="code" x="320" y="68">e</text><text class="soft" x="320" y="28">5</text>
  <rect class="box" x="352" y="40" width="52" height="44" rx="6"/><text class="code" x="378" y="68">n</text><text class="soft" x="378" y="28">6</text>
  <text class="soft" x="230" y="108">start at position 2, take 3 characters</text>
</svg>
== alt
The six letters of garden numbered 1 to 6. Positions 2, 3 and 4, the letters a, r and d, are marked.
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

### When the types don't match

`cast(value as type)` changes a type on purpose: `cast('42' as integer)`. SQLite also converts by itself when `+` or `||` needs it.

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

PostgreSQL turns `'5' + 3` into 8 too, but refuses `'abc' + 1`. SQLite gives no warning, which can hide bad data for a long time.

## Labels and dates

`case` picks a value by testing conditions **in order, top to bottom**. The first true one decides, and the rest aren't looked at.

@pic The first true test wins
<svg viewBox="0 0 460 168">
  <rect class="box" x="20" y="8" width="180" height="34" rx="7"/>
  <text class="code" x="110" y="30">score >= 90</text>
  <path d="M208 25L292.0 25.0"/><path class="solid" d="M300 25L290.0 19.0L290.0 31.0z"/>
  <text class="soft" x="254" y="17">true</text>
  <rect class="mark" x="312" y="8" width="128" height="34" rx="7"/>
  <text class="code" x="376" y="30">'gold'</text>
  <path d="M110 46L110.0 58.0"/><path class="solid" d="M110 66L116.0 56.0L104.0 56.0z"/>
  <rect class="box" x="20" y="70" width="180" height="34" rx="7"/>
  <text class="code" x="110" y="92">score >= 50</text>
  <path d="M208 87L292.0 87.0"/><path class="solid" d="M300 87L290.0 81.0L290.0 93.0z"/>
  <text class="soft" x="254" y="79">true</text>
  <rect class="box" x="312" y="70" width="128" height="34" rx="7"/>
  <text class="code" x="376" y="92">'silver'</text>
  <path d="M110 108L110.0 120.0"/><path class="solid" d="M110 128L116.0 118.0L104.0 118.0z"/>
  <rect class="dash" x="20" y="132" width="180" height="30" rx="7"/>
  <text class="code" x="110" y="152">else 'none'</text>
</svg>
== alt
The first test is tried first. If it is true the answer is gold and nothing else is looked at. If not, the next test is tried, and at the end comes else.
@end

With no `else`, a row that passes nothing gets `NULL`.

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

### Dates

SQLite keeps dates as text, and has functions that understand it.

| Expression | Gives |
|---|---|
| `date('2026-03-09', '+10 days')` | `'2026-03-19'` |
| `strftime('%Y-%m', '2026-03-09')` | `'2026-03'` |
| `julianday('2026-03-09') - julianday('2026-03-01')` | 8 days |

`julianday` turns a date into a count of days. In `strftime`, `%Y` is the year, `%m` the month and `%d` the day.

Months differ in length. For 31 January plus a month, SQLite makes 31 February and carries the spare days into March. PostgreSQL stops at the end of February.

@pic Adding one month to 31 January
<svg viewBox="0 0 460 150">
  <rect class="main" x="10" y="54" width="160" height="36" rx="7"/><text class="code" x="90" y="77">2026-01-31</text>
  <path d="M176 66L274.4 34.4"/><path class="solid" d="M282 32L270.6 29.3L274.3 40.8z"/>
  <path d="M176 80L274.4 113.4"/><path class="solid" d="M282 116L274.5 107.1L270.6 118.5z"/>
  <rect class="mark" x="290" y="12" width="160" height="36" rx="7"/><text class="code" x="370" y="35">2026-03-03</text>
  <rect class="box" x="290" y="98" width="160" height="36" rx="7"/><text class="code" x="370" y="121">2026-02-28</text>
  <text class="soft" x="370" y="66">SQLite</text>
  <text class="soft" x="370" y="146">PostgreSQL</text>
</svg>
== alt
Adding a month to 31 January 2026 gives 3 March in SQLite and 28 February in PostgreSQL.
@end

@code sql Overdue books
`loans(book, lent_on, returned_on)` records the loans of a school's book shelf. A book is due **14 days** after it was lent. For every loan that is still out and overdue on `2026-03-20`, show `book`, the due date, and how many days late it is. Most days late first. A book due on the 20th isn't late yet.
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

## The delivery sheet

This unit covered one table: choosing columns, filtering, `NULL` and working out values. A real job uses all four. Work in the logical order: rows first, then values, then sorting.

@pic The order to build a report in
<svg viewBox="0 0 460 84">
  <rect class="main" x="8" y="10" width="120" height="62" rx="9"/>
  <text class="code" x="68" y="36">where</text>
  <text class="soft" x="68" y="59">which rows</text>
  <rect class="main" x="170" y="10" width="120" height="62" rx="9"/>
  <text class="code" x="230" y="36">select</text>
  <text class="soft" x="230" y="59">which values</text>
  <rect class="main" x="332" y="10" width="120" height="62" rx="9"/>
  <text class="code" x="392" y="36">order by</text>
  <text class="soft" x="392" y="59">what order</text>
  <path d="M130 41L158.0 41.0"/><path class="solid" d="M166 41L156.0 35.0L156.0 47.0z"/>
  <path d="M292 41L320.0 41.0"/><path class="solid" d="M328 41L318.0 35.0L318.0 47.0z"/>
</svg>
== alt
First where chooses the rows, then select works out the values, then order by sorts them.
@end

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

@deep Small differences between databases
`substr` without a length runs to the end, and in SQLite a negative start counts from the end. PostgreSQL calls `instr` `strpos`, and uses `right(s, 3)` for the last three characters.

In SQLite, `upper` and `lower` change English letters only. `date('now')` is today in universal time (**UTC**), which may not be your date yet. Date functions differ a lot, so look them up when you move.
@end

@ask
? Why does SQL have both + and ||?
Some programming languages use `+` for both, and then what a line does depends on what happens to be in a value. With two, the one you wrote says what you meant. PostgreSQL uses `||` for joining too.
? Do I have to remember all these functions?
No. Know that text, number, date and `NULL` tools exist and how to read a nested call from the inside out. Look up names and what goes in the brackets.
? Should the database format values, or my program?
Filtering and arithmetic belong in the query. Money symbols and date styles for people are usually added by the program that shows them, because they depend on the reader's country.
? Why did my percentage come out as 0?
Both sides of the division were integers. Put `100.0 *` in front of the top.
@end

@card What is <code>7 / 2</code> in SQL, and how do you get 3.5? :: 3, because both are integers. Make one side real: <code>7 / 2.0</code>.
@card Which branch of <code>case</code> wins? :: The first true one from the top. With none and no <code>else</code>, the result is NULL.
@card What does <code>||</code> give if one part is NULL? :: NULL. Wrap optional parts in <code>coalesce</code>.
