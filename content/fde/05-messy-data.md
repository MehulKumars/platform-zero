---
title: Messy data
goal: Import real data with every row accounted for.
min: 30
needs: fde/prototypes, py/errors, py/dicts, sql/joins
---
The customer promised a clean export. You get `final_v3 (2).csv`, with dates written three ways, "Asha Rao" and "RAO, ASHA", prices with commas in them and a column called `misc`. This is normal. The data was typed in by busy people, to get their own work done, with workarounds for whatever the old system wouldn't allow.

A **CSV** file is a text table: one row per line, with commas between the values. It looks simple enough to cut up by hand.

@predict py How many fields does each way find?
import csv

line = 'R17,"Rao, Asha","1,200.50",paid'
print(len(line.split(",")))
print(len(next(csv.reader([line]))))
== options
6\n4
4\n4
6\n6
== output
6
4
== why
`split(",")` cuts at every comma, including the ones inside the name and the amount. The `csv` module knows that a comma between double quotes is part of the value. A quoted value can even contain a line break, so splitting the file into lines goes wrong too.
@end

Use a CSV library. When you open a file for it, pass `newline=""`, so that line breaks inside quotes reach the library untouched.

## Look before you clean

Keep the file you were sent exactly as it is. Every change you make is a step in **code** that reads the original and writes a new result. When the customer sends `final_v4` or asks "why does this say 300?", you run the code again and read the step.

Then **profile** the data, which means measuring what's in each column before you trust it.

@rule Profile every column
1. How many rows, and how many empty values?
2. How many different values? A "status" column with 41 of them is free text.
3. Smallest and largest. A delivery dated 1900 or 2099 is a mistake or a code for "unknown".
4. Which formats appear?
5. Which values repeat where they shouldn't, such as an order number?
@end

`""`, `"N/A"`, `0` and a missing column are four different things. `0` is a measurement. An empty cell may mean "none", "not asked" or "not yet". Ask what each means before you turn them into one.

@code py Profile a column
`values` is a list of strings from one column. Return a dictionary: `rows`; `empty` (nothing but spaces); `missing_words` (`n/a`, `null` or `-`, in any capitals); `distinct` (different real values, after trimming spaces); `repeated` (the real values that appear more than once, sorted).
== starter
def profile(values):
    return {
        "rows": len(values),
        "empty": values.count(""),
        "missing_words": 0,
        "distinct": len(set(values)),
        "repeated": [],
    }
== solution
def profile(values):
    empty = 0
    words = 0
    counts = {}
    for value in values:
        v = value.strip()
        if v == "":
            empty += 1
        elif v.lower() in ("n/a", "null", "-"):
            words += 1
        else:
            counts[v] = counts.get(v, 0) + 1
    return {
        "rows": len(values),
        "empty": empty,
        "missing_words": words,
        "distinct": len(counts),
        "repeated": sorted(v for v in counts if counts[v] > 1),
    }
== tests
V = ["A7", " A7", "", "  ", "N/A", "null", "-", "B2", "0", "0042", "42"]
check("a mixed column", profile(V), {"rows": 11, "empty": 2, "missing_words": 3, "distinct": 5, "repeated": ["A7"]})
check("zero is a value", profile(["0", "0"]), {"rows": 2, "empty": 0, "missing_words": 0, "distinct": 1, "repeated": ["0"]})
check("nothing", profile([]), {"rows": 0, "empty": 0, "missing_words": 0, "distinct": 0, "repeated": []})
== hint
Trim each value first, then decide which of three groups it belongs to: empty, a missing word, or a real value.
== hint
A dictionary from value to count gives you both `distinct` and `repeated`.
== why
`"0042"` and `"42"` stay different, and they should. An identifier is **text**, even when it's all digits. Turn a postcode or an account number into a number and the leading zeros are gone for good.
@end

## Bytes, numbers, dates and money

A file is bytes. An **encoding** is the table that turns bytes into characters. **UTF-8** is the usual one today. Older Windows programs often wrote a **code page** such as `cp1252`, where `é` or `₹` may be stored differently or not at all. Some programs, Excel among them, put three invisible bytes called a **BOM** (byte order mark) at the start of a UTF-8 file.

@predict py Why does the column "id" go missing?
data = b"\xef\xbb\xbfid,name\n7,Asha\n"

print(data.decode("utf-8").split(",")[0] == "id")
print(data.decode("utf-8-sig").split(",")[0] == "id")
== options
True\nTrue
False\nTrue
False\nFalse
== output
False
True
== why
Decoded as plain `utf-8`, the BOM survives as an invisible character in front of `id`, so the header isn't equal to `"id"` although it prints the same. `utf-8-sig` removes it. If decoding raises `UnicodeDecodeError`, don't add `errors="ignore"`, which throws characters away. Ask which program made the file and use its encoding.
@end

@rule Reading values safely
1. **Identifiers** stay text.
2. **Dates**: find out the order. `04/03/2026` is 4 March in India and Britain, and April 3 in the United States. A two-digit year needs a rule for the century.
3. **Moments** in time are stored in **UTC** (the world's reference clock), and you keep the local time zone's name next to them for showing and for grouping by day.
4. **Money** is a whole number of the smallest unit (paise, cents) or a `Decimal`, never a `float`, and it carries its currency.
@end

The time zone rule matters at midnight. A delivery at 00:30 on 5 March in India is 19:00 on 4 March in UTC. Count "deliveries per day" on the UTC date and it lands on the wrong day.

@code py Import with a report
Each row is a dictionary with `name`, `date` and `amount` (such as `"1,200.50"` or `"₹300"`). Return `(good, bad)`. A good row has the name with single spaces in Title Case, the date as `YYYY-MM-DD`, and `amount` as whole **paise**. Dates arrive as `2026-03-04`, `04/03/2026` (day first) or `4 Mar 2026`. A bad entry is `(row number from 1, reason)`, where the reason is the first wrong field: `"name"`, `"date"` or `"amount"`. Negative amounts are wrong. A repeat of a good row is `"duplicate"`.
== starter
from datetime import datetime
from decimal import Decimal, InvalidOperation

def load(rows):
    good, bad = [], []
    for row in rows:
        try:
            good.append({
                "name": row["name"],
                "date": row["date"],
                "amount": int(float(row["amount"]) * 100),
            })
        except Exception:
            pass
    return good, bad
== solution
from datetime import datetime
from decimal import Decimal, InvalidOperation

def to_date(text):
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d %b %Y"):
        try:
            return datetime.strptime(text.strip(), fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    return None

def to_paise(text):
    try:
        value = Decimal(text.replace("₹", "").replace(",", "").strip())
    except InvalidOperation:
        return None
    if not value.is_finite() or value < 0:
        return None
    return int(value * 100)

def load(rows):
    good, bad, seen = [], [], set()
    for i, row in enumerate(rows, start=1):
        name = " ".join((row.get("name") or "").split()).title()
        date = to_date(row.get("date") or "")
        amount = to_paise(row.get("amount") or "")
        if not name:
            bad.append((i, "name"))
        elif date is None:
            bad.append((i, "date"))
        elif amount is None:
            bad.append((i, "amount"))
        elif (name, date, amount) in seen:
            bad.append((i, "duplicate"))
        else:
            seen.add((name, date, amount))
            good.append({"name": name, "date": date, "amount": amount})
    return good, bad
== tests
R = lambda n, d, a: {"name": n, "date": d, "amount": a}
g, b = load([R(" asha  RAO", "04/03/2026", "1,200.50"), R("Ben", "soon", "5"), R("Ben", "1 Jan 2026", "₹300"), R("Asha Rao", "2026-03-04", "1200.50"), R("", "2026-01-01", "1"), R("Cy", "2026-01-01", "-4"), R("Cy", "2026-01-01", None)])
check("good rows", g, [{"name": "Asha Rao", "date": "2026-03-04", "amount": 120050}, {"name": "Ben", "date": "2026-01-01", "amount": 30000}])
check("bad rows with reasons", b, [(2, "date"), (4, "duplicate"), (5, "name"), (6, "amount"), (7, "amount")])
check("every row accounted for", len(g) + len(b), 7)
check("no rounding errors", load([R("A", "2026-01-01", "0.29")])[0][0]["amount"], 29)
check("a date that doesn't exist", load([R("A", "31/02/2026", "1")])[1], [(1, "date")])
check("not a number", load([R("A", "2026-01-01", "NaN")])[1], [(1, "amount")])
== hint
Write one small function for dates and one for money, each returning `None` when it can't read the value.
== hint
`datetime.strptime(text, fmt)` raises `ValueError` for a wrong format or a date like 31 February. Try each format in turn.
== hint
`int(float("0.29") * 100)` is 28. Use `Decimal`. Keep a set of the good rows you've seen to spot repeats.
== why
The duplicate check comes after cleaning, because `" asha  RAO"` and `"Asha Rao"` are only equal once tidied. The rule to hold on to is `len(good) + len(bad) == len(rows)`.
@end

## Every row accounted for

Rows you can't read go into **quarantine**: a separate list, each with its reason. Good plus bad equals input, every time.

@quiz You load 10,000 rows and 412 can't be read. What do you do?
- Skip them and log a count | Three months later someone finds deliveries missing, and nobody trusts the totals again.
- Stop the import at the first bad row | Now 9,588 good rows are missing too.
+ Load the good ones, set the 412 aside with reasons, and show the customer the list grouped by reason | Right. Often one habit causes most of them, and only they can explain it.
@end

It's tempting to fix the bad values in the customer's system. Don't edit their source on your own. Other reports and programs may depend on it in ways you can't see. Send them the list and let the owner decide.

@walk text Six rows, five faults
== step
| row 1 = 0042, Asha Rao, 04/03/2026, "1,200.50"
| faults = none: leading zeros kept, quoted comma read correctly
This row is fine, if the code treats the id as text and uses a CSV reader.
== step
| row 2 = 0043, Ben, 13/13/2026, 80
| fault 1 = no such date
Quarantine it. Guessing which 13 is wrong would invent data.
== step
| row 3 = 0044, (empty), 05/03/2026, 75
| fault 2 = no name
The amount and date are usable, the customer isn't known. Set it aside and ask, since an order without a name can't be delivered or billed.
== step
| row 4 = 0042, "RAO, ASHA", 2026-03-04, 1200.50
| fault 3 = probably row 1 again
Same id, date and amount, with the name turned round. The id is the **key**, the value that says which thing a row is about. Without it you'd compare tidied names, score how alike they are, and let a person decide the close ones.
== step
| row 5 = 0045, Meera, 06/03/2026, N/A
| fault 4 = amount not known
`N/A` is not zero. A 0 would quietly lower the total.
== step
| row 6 = 0046, Dev, 07/03/26, 90
| fault 5 = two-digit year
`26` could mean 2026 or 1926 to a parser. A person can often tell which, but a program needs a rule that someone agreed to.
== step
| ask: 6 rows went in. 1 is good. What must the report show for the rest? :: 5 rows set aside, each with its reason | only the good total | nothing, if the program didn't crash
| good = 1
| quarantined = 5
| check = 1 + 5 = 6
For row 6 you'd ask which century rule their system uses, add it to the code and run again. The import is **re-runnable**: run it twice and you get the same result, not twice the rows.
@end

When there's no shared key, compare after tidying: lower case, no punctuation, words sorted, so "RAO, ASHA" and "Asha Rao" both become `asha rao`. Python's `difflib.SequenceMatcher` gives a likeness score from 0 to 1 for near misses. Accept very high scores, reject low ones, and have a person review the middle.

## Joins that multiply

Combining two tables can quietly copy rows. If a customer appears twice in the customer table, each of their orders matches both copies.

@walk text The revenue that doubled
== step
| orders = (1, C7, 500), (2, C7, 300)
| true revenue = 800
Two orders by the same customer, 500 and 300. The right total is 800.
== step
| customers = (C7, "City Hospital"), (C7, "City Hosp.")
Someone entered the hospital twice.
== step
| ask: After joining orders to customers on the customer code, what is the sum of amounts? :: 1600 | 800 | 1300
| joined rows = 4
| sum = 1600
Each of the 2 orders pairs with each of the 2 customer rows. Nothing raises an error.
== step
| check = row count before the join: 2, after: 4
Compare row counts and totals before and after every join.
@end

@code sql Find the codes that multiply rows
List each `code` that appears more than once in `customers`, with `copies` (how often) and `extra` (how much the revenue of a plain join over-counts for that code: the extra copies times the code's order total). Sort by code.
== seed
create table customers(code text, name text);
create table orders(id integer primary key, code text, amount integer);
insert into customers values ('C1','Asha'),('C7','City Hospital'),('C7','City Hosp.'),('C9','Lake'),('C9','Lake'),('C9','LAKE CLINIC');
insert into orders values (1,'C1',100),(2,'C7',500),(3,'C7',300),(4,'C9',50);
== seed2
create table customers(code text, name text);
create table orders(id integer primary key, code text, amount integer);
insert into customers values ('A','x'),('B','y'),('B','z'),('D','q'),('D','r');
insert into orders values (1,'A',5),(2,'B',7);
== starter
select c.code, count(*) as copies, sum(o.amount) as extra
from customers c
join orders o on o.code = c.code
group by c.code;
== solution
with dup as (
  select code, count(*) as copies
  from customers
  group by code
  having count(*) > 1
)
select d.code, d.copies, (d.copies - 1) * coalesce(sum(o.amount), 0) as extra
from dup d
left join orders o on o.code = d.code
group by d.code, d.copies
order by d.code;
== ordered
== wrong
select c.code, count(*) as copies, (count(*) - 1) * sum(o.amount) as extra from customers c join orders o on o.code = c.code group by c.code having count(*) > 1 order by c.code;
== wrong
with dup as (select code, count(*) as copies from customers group by code having count(*) > 1) select d.code, d.copies, (d.copies - 1) * sum(o.amount) as extra from dup d join orders o on o.code = d.code group by d.code order by d.code;
== hint
Count the copies in `customers` alone first. Joining before counting multiplies the very thing you're counting.
== hint
Put that count in a `with` query, then join it to `orders`. A duplicated code with no orders should still appear, with `extra` 0.
== why
Count and group each side **before** joining. A `left join` with `coalesce` keeps the duplicates that haven't caused damage yet.
@end

## Reconcile before you present

**Reconciling** means comparing your totals with a figure the customer already trusts, such as last month's report from their finance team: row count, sum, and a few individual cases. If you're ₹4,000 apart, find the rows that explain it before anyone sees a chart.

@quiz After the import, 3 hospitals make up 60% of all deliveries. What now?
- Present it as your first insight | If it's a mistake in the import, you've lost their trust in week one.
+ Check it against their own figures, and ask: "Is it right that City Hospital is about a third?" | Right. They know roughly what the answer should be.
- Remove those three as outliers | You don't know that they're wrong. They may be the most important customers.
@end

@ask
? Can't a model clean the data for me?
It can suggest categories or spot likely duplicates. Its output is a guess per row, so keep the original, mark what it changed and check a sample.
? How clean does it need to be?
Clean enough for the decision it feeds. A wrong delivery amount matters on an invoice and may not matter for counting stops. Say which fields you checked.
? What about Excel files?
Cells carry types, and the program may already have turned a long code into a number or a text into a date. Ask for the export from the source system if you can.
@end

@card What must be true of every import? :: Good rows plus quarantined rows equals input rows, and each quarantined row has a reason.
@card What happens to leading zeros if you read an identifier as a number? :: They're lost. Identifiers are text.
@card How can a join double your revenue? :: A key that appears twice on one side pairs with every matching row, so rows are copied.
