---
title: Messy data
goal: Bring real-world data into shape, without silently losing or inventing anything.
min: 15
needs: py/errors, py/dicts
---
The customer promised "a clean export". You get `final_v3 (2).csv`: three date formats, "Asha Rao" and "RAO, ASHA", prices with commas, and a column called `misc`. That's normal.

@quiz You load 10,000 rows, and 412 can't be read. What do you do?
- Skip them quietly | In three months someone finds that 412 deliveries are missing, and no one trusts the system again.
- Stop at the first bad row | Now 9,588 good rows are missing.
+ Load the good ones, set the bad ones aside **with the reason**, and show the customer the list | Right. Often a single habit is behind most of them, and only they can explain it.

@end

@code py Read the dates
Turn these formats into `YYYY-MM-DD`: `2026-03-04`, `04/03/2026` (day first), `4 Mar 2026`. Ignore spaces around them. Return `None` for anything else, including dates that don't exist.
== starter
from datetime import datetime

def to_date(text):
    return text
== solution
from datetime import datetime

def to_date(text):
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d %b %Y"):
        try:
            return datetime.strptime(text.strip(), fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    return None
== tests
check("standard", to_date("2026-03-04"), "2026-03-04")
check("day first", to_date(" 04/03/2026 "), "2026-03-04")
check("with a month name", to_date("4 Mar 2026"), "2026-03-04")
check("doesn't exist", to_date("31/02/2026"), None)
check("nonsense", to_date("soon"), None)
check("empty", to_date(""), None)
== hint
Try each format in turn with `datetime.strptime`. A wrong one raises `ValueError`.
== why
Is `04/03/2026` in March or April? The data can't tell you. **Ask**, or look for a value above 12 in the first place. Never guess, because half of the dates look fine and are wrong.
@end

@code py Import with a report
Each row is a dictionary with `name`, `date` and `amount` (such as `"1,200.50"` or `"₹300"`). Return `(good, bad)`. In `good`: name with tidy spacing in Title Case, `date` through `to_date`, and `amount` as a whole number of **paise**. In `bad`: `(row number from 1, reason)`, where the reason names the first wrong field: `"name"`, `"date"` or `"amount"`. Negative amounts are wrong. Exact repeats of a good row are dropped and reported as `"duplicate"`.
== starter
from datetime import datetime
from decimal import Decimal, InvalidOperation

def to_date(text):
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d %b %Y"):
        try:
            return datetime.strptime(text.strip(), fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    return None

def load(rows):
    good, bad = [], []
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
    return int(value * 100) if value.is_finite() and value >= 0 else None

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
g, b = load([R(" asha  RAO", "04/03/2026", "1,200.50"), R("Ben", "soon", "5"), R("Ben", "2026-01-01", "₹300"), R("Asha Rao", "2026-03-04", "1200.50"), R("", "2026-01-01", "1"), R("Cy", "2026-01-01", "-4"), R("Cy", "2026-01-01", None)])
check("good rows", g, [{"name": "Asha Rao", "date": "2026-03-04", "amount": 120050}, {"name": "Ben", "date": "2026-01-01", "amount": 30000}])
check("bad rows with reasons", b, [(2, "date"), (4, "duplicate"), (5, "name"), (6, "amount"), (7, "amount")])
check("nothing lost", len(g) + len(b), 7)
check("no rounding errors", load([R("A", "2026-01-01", "0.29")])[0][0]["amount"], 29)
check("not a number", load([R("A", "2026-01-01", "NaN")])[1], [(1, "amount")])
== hint
Clean each field first, then check them in the order name, date, amount, duplicate.
== hint
Use `Decimal` for money. `int(float("0.29") * 100)` gives 28.
== why
`len(good) + len(bad) == len(rows)`: that one check is worth more than any clever cleaning. Nothing disappears without a reason.
@end

@quiz After the import, 3 customers account for 60% of all sales. Your chart shows it clearly. What now?
- Present it as an insight | If it's a mistake, you've lost their trust in the first week.
+ Check it against something the customer already knows: "Is it right that City Hospital makes up about a third?" | Right. Compare totals with their own report before you interpret anything.
- Remove them as outliers | You don't yet know whether they're wrong. They may be the most important customers.

@end

@ask
? Should I clean the data in the source system?
Never on your own. You don't know who else relies on it. Keep the original unchanged, clean a copy, and keep the steps as code, so you can run it again when `final_v4` arrives.
? How do I match names that are spelled differently?
First look for a real key: customer number, tax number, email. If there's none: tidy up, compare by similarity, and let a person decide the unclear cases.
@end

@card What do you do with rows you can't read? :: Set them aside with a reason and show them. Good plus bad must add up to all rows.
@card Which check do you do before showing any number? :: Compare a total with something the customer already knows.
