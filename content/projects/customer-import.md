---
kind: capstone
title: The customer import
pitch: Three exports that disagree with each other, one clean member list, every rejected row accounted for, and an import you can safely run twice.
line: fde
kit: py
level: 2
hours: 5
skills: data mapping, cleaning, entity matching, reconciliation, idempotent imports
needs: fde/messy-data, fde/integrations
stretch: Suggest likely typos in email domains, for a person to confirm; Let someone answer the review list, and remember the answers for the next run; Write the rejected rows back out as a CSV the customer can fix and send again
---
Nisha manages a small chain of physiotherapy clinics that is moving to your product. "Our members are in three places: the booking system, the sheet at the front desk, and billing. We want one list."

She sends one export from each. They use different column names, different separators and different date formats. "We all write the day first, by the way. And plenty of parents book their children under their own phone number."

She needs to see what went in, what didn't and why. You should also assume what always happens: in two weeks she'll send the files again, with fixes, and ask you to run it once more.

@start
== starter
FILES = {
    "booking.csv": """\ufeffFull Name,Email Address,Mobile,Member Since
Priya Sharma,priya.sharma@example.com,98200 11223,05/03/2024
"Khan, Imran",IMRAN@EXAMPLE.COM,+91-98111-22334,17/11/2023
Anita Rao,anita.rao@example.com,9876500001,01/02/2024
Rohan Rao,,9876500001,01/02/2024
,walkin@example.com,,02/02/2024
Vikram Singh,vikram(at)example.com,12345,31/02/2024
""",
    "desk.csv": """name;phone;e-mail;joined;notes
  sharma,  priya ;098200 11223;;5 Mar 2024;prefers mornings
IMRAN KHAN;9811122334;;17 Nov 2023;
Meera Nair;98450 98765;meera.nair@example.com;12 Jan 2024;
Anita Rao;;anita.rao@example.com;;
""",
    "billing.txt": """customer|contact_email|contact_phone|start_date
Meera Nair|meera.nair@example.com|+91 98450 98765|2024-01-10
P. Sharma|priya.sharma@example.com||2024-03-05
Deepa Iyer|deepa@example.com|9988776655|2024-04-01
Deepa Iyer|deepa@example.com|9988776655|2024-04-01
""",
}

def read_all(files):
    """One record per data row: {"source", "row", "name", "email", "phone", "joined"}."""
    records = []
    return records
@end

@milestone Read all three
Write `read_all(files)`, where `files` maps a file name to its text. Return one record per data row: `{"source", "row", "name", "email", "phone", "joined"}`, with strings trimmed and missing columns as `""`. `row` counts lines in the file, the header being 1.

Column titles differ between exports, so keep a table of the names that mean the same thing. Work out each file's separator. A file without a name column, or with neither email nor phone, raises `ValueError`. Skip blank rows.
== tests
rs = read_all(FILES)
check("every data row, none of the headers", len(rs), 14)
check("columns mapped to the same four names", rs[0], {"source": "booking.csv", "row": 2, "name": "Priya Sharma", "email": "priya.sharma@example.com", "phone": "98200 11223", "joined": "05/03/2024"})
check("a comma inside quotes stays in the name", rs[1]["name"], "Khan, Imran")
check("semicolons and pipes are recognised", [(r["name"], r["phone"]) for r in rs if r["source"] == "billing.txt"][0], ("Meera Nair", "+91 98450 98765"))
check("an empty cell is an empty string", [r for r in rs if r["name"] == "Rohan Rao"][0]["email"], "")
check("a file we don't understand is refused", raises(ValueError, read_all, {"x.csv": "a,b\n1,2"}), True)
check("a missing column is left empty", read_all({"y.csv": "name,phone\nAsha,9000000000"})[0]["email"], "")
check("blank lines are not records", len(read_all({"y.csv": "name,phone\n\nAsha,9000000000\n,\n"})), 1)
== hint
Use the `csv` module. Splitting at commas by hand breaks `"Khan, Imran"`.
== hint
The separator is whichever of `,;|` appears most in the header line.
== hint
One export begins with an invisible mark (`\ufeff`). Strip it, or your first column has a title nobody can match.
== hint
Build a dictionary from our field name to the column number, then read each row through it.
== solution
import csv
import io

FILES = {
    "booking.csv": """\ufeffFull Name,Email Address,Mobile,Member Since
Priya Sharma,priya.sharma@example.com,98200 11223,05/03/2024
"Khan, Imran",IMRAN@EXAMPLE.COM,+91-98111-22334,17/11/2023
Anita Rao,anita.rao@example.com,9876500001,01/02/2024
Rohan Rao,,9876500001,01/02/2024
,walkin@example.com,,02/02/2024
Vikram Singh,vikram(at)example.com,12345,31/02/2024
""",
    "desk.csv": """name;phone;e-mail;joined;notes
  sharma,  priya ;098200 11223;;5 Mar 2024;prefers mornings
IMRAN KHAN;9811122334;;17 Nov 2023;
Meera Nair;98450 98765;meera.nair@example.com;12 Jan 2024;
Anita Rao;;anita.rao@example.com;;
""",
    "billing.txt": """customer|contact_email|contact_phone|start_date
Meera Nair|meera.nair@example.com|+91 98450 98765|2024-01-10
P. Sharma|priya.sharma@example.com||2024-03-05
Deepa Iyer|deepa@example.com|9988776655|2024-04-01
Deepa Iyer|deepa@example.com|9988776655|2024-04-01
""",
}

COLUMNS = {
    "name": {"full name", "name", "customer"},
    "email": {"email address", "e-mail", "email", "contact_email"},
    "phone": {"mobile", "phone", "contact_phone"},
    "joined": {"member since", "joined", "start_date"},
}

def read_all(files):
    """One record per data row: {"source", "row", "name", "email", "phone", "joined"}."""
    records = []
    for source, text in files.items():
        text = text.lstrip("\ufeff")
        header_line = text.split("\n", 1)[0]
        delimiter = max(",;|", key=header_line.count)
        rows = csv.reader(io.StringIO(text), delimiter=delimiter)
        header = [h.strip().lower() for h in next(rows, [])]
        where = {}
        for field, aliases in COLUMNS.items():
            for i, title in enumerate(header):
                if title in aliases:
                    where[field] = i
        if "name" not in where or not ("email" in where or "phone" in where):
            raise ValueError(f"{source}: can't find the columns in {header}")
        for number, row in enumerate(rows, 2):
            if not any(cell.strip() for cell in row):
                continue
            record = {"source": source, "row": number}
            for field in COLUMNS:
                i = where.get(field)
                record[field] = row[i].strip() if i is not None and i < len(row) else ""
            records.append(record)
    return records
== why
Keep this first step dumb: map and trim, change nothing else. When the customer asks why a value looks odd, you can show what arrived before any of your rules touched it.
@end

@milestone Clean the values
Write `clean(record)`. It returns a **copy** with tidied values and a `"problems"` list.

- name: `Surname, First` becomes `First Surname`, single spaces. Fix the capitals only if the whole name is upper or lower case.
- email: lower case. If it isn't `something@something.something`, blank it.
- phone: an Indian mobile as `+91` and 10 digits starting 6 to 9. A leading `0` or `91` may be there. Otherwise blank.
- joined: `2024-03-05`, from `05/03/2024`, `5 Mar 2024` or ISO. The day comes first.

For every value you blank, add a line like `bad phone: 12345`.
== tests
def c(**f):
    return clean({"source": "s", "row": 2, "name": "A", "email": "", "phone": "", "joined": "", **f})
check("surname first is turned round", c(name="  sharma,  priya ")["name"], "Priya Sharma")
check("SHOUTING and whispering are fixed", (c(name="IMRAN KHAN")["name"], c(name="meera nair")["name"]), ("Imran Khan", "Meera Nair"))
check("mixed case is left as typed", c(name="Ronan McDonald")["name"], "Ronan McDonald")
check("emails in lower case", c(email=" IMRAN@Example.COM ")["email"], "imran@example.com")
check("four ways to write one phone number", {c(phone=p)["phone"] for p in ["98200 11223", "+91-98200-11223", "098200 11223", "919820011223"]}, {"+919820011223"})
check("three date formats, one result", {c(joined=d)["joined"] for d in ["05/03/2024", "5 Mar 2024", "2024-03-05"]}, {"2024-03-05"})
check("a date that doesn't exist is not invented", c(joined="31/02/2024")["joined"], "")
bad = c(email="vikram(at)example.com", phone="12345", joined="31/02/2024")
check("bad values are blanked, and noted", (bad["email"], bad["phone"], len(bad["problems"])), ("", "", 3))
check("an empty value is not a problem", c()["problems"], [])
raw = {"source": "s", "row": 2, "name": "A B", "email": "X@Y.IN", "phone": "", "joined": ""}
clean(raw)
check("the original record is untouched", raw["email"], "X@Y.IN")
== hint
`re.sub(r"\D", "", raw)` leaves the digits.
== hint
Try `datetime.strptime` with `%d/%m/%Y`, `%Y-%m-%d` and `%d %b %Y`, one after another.
== hint
`"McDonald".title()` gives `Mcdonald`. So only call `title()` when `isupper()` or `islower()`.
== solution
import csv
import io
import re
from datetime import datetime

FILES = {
    "booking.csv": """\ufeffFull Name,Email Address,Mobile,Member Since
Priya Sharma,priya.sharma@example.com,98200 11223,05/03/2024
"Khan, Imran",IMRAN@EXAMPLE.COM,+91-98111-22334,17/11/2023
Anita Rao,anita.rao@example.com,9876500001,01/02/2024
Rohan Rao,,9876500001,01/02/2024
,walkin@example.com,,02/02/2024
Vikram Singh,vikram(at)example.com,12345,31/02/2024
""",
    "desk.csv": """name;phone;e-mail;joined;notes
  sharma,  priya ;098200 11223;;5 Mar 2024;prefers mornings
IMRAN KHAN;9811122334;;17 Nov 2023;
Meera Nair;98450 98765;meera.nair@example.com;12 Jan 2024;
Anita Rao;;anita.rao@example.com;;
""",
    "billing.txt": """customer|contact_email|contact_phone|start_date
Meera Nair|meera.nair@example.com|+91 98450 98765|2024-01-10
P. Sharma|priya.sharma@example.com||2024-03-05
Deepa Iyer|deepa@example.com|9988776655|2024-04-01
Deepa Iyer|deepa@example.com|9988776655|2024-04-01
""",
}

COLUMNS = {
    "name": {"full name", "name", "customer"},
    "email": {"email address", "e-mail", "email", "contact_email"},
    "phone": {"mobile", "phone", "contact_phone"},
    "joined": {"member since", "joined", "start_date"},
}

def read_all(files):
    """One record per data row: {"source", "row", "name", "email", "phone", "joined"}."""
    records = []
    for source, text in files.items():
        text = text.lstrip("\ufeff")
        header_line = text.split("\n", 1)[0]
        delimiter = max(",;|", key=header_line.count)
        rows = csv.reader(io.StringIO(text), delimiter=delimiter)
        header = [h.strip().lower() for h in next(rows, [])]
        where = {}
        for field, aliases in COLUMNS.items():
            for i, title in enumerate(header):
                if title in aliases:
                    where[field] = i
        if "name" not in where or not ("email" in where or "phone" in where):
            raise ValueError(f"{source}: can't find the columns in {header}")
        for number, row in enumerate(rows, 2):
            if not any(cell.strip() for cell in row):
                continue
            record = {"source": source, "row": number}
            for field in COLUMNS:
                i = where.get(field)
                record[field] = row[i].strip() if i is not None and i < len(row) else ""
            records.append(record)
    return records

def clean_name(raw):
    if raw.count(",") == 1:
        last, first = raw.split(",")
        raw = f"{first} {last}"
    name = " ".join(raw.split())
    return name.title() if name.islower() or name.isupper() else name

def clean_phone(raw):
    digits = re.sub(r"\D", "", raw)
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    if len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    return "+91" + digits if len(digits) == 10 and digits[0] in "6789" else ""

def clean_date(raw):
    for form in ("%d/%m/%Y", "%Y-%m-%d", "%d %b %Y"):
        try:
            return datetime.strptime(raw, form).date().isoformat()
        except ValueError:
            pass
    return ""

def clean(record):
    """A tidied copy, with a list of what had to be thrown away in "problems"."""
    out = dict(record, problems=[])
    out["name"] = clean_name(record["name"])
    email = record["email"].strip().lower()
    out["email"] = email if re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email) else ""
    out["phone"] = clean_phone(record["phone"])
    out["joined"] = clean_date(record["joined"])
    for field in ("email", "phone", "joined"):
        if record[field] and not out[field]:
            out["problems"].append(f"bad {field}: {record[field]}")
    return out
== why
`05/03/2024` is 5 March or 3 May, and no code can tell. Nisha said they write the day first, so that is a recorded answer and not a guess. If she hadn't, the right move was to ask before importing a single row.
@end

@milestone Reject, and say why
Write `prepare(records)`, returning `(good, rejected)`. Clean every record. Reject it if it has no name (`"no name"`), or neither a usable email nor phone (`"no way to contact"`). A rejection is `{"source", "row", "reason"}`.
== tests
good, rejected = prepare(read_all(FILES))
check("the walk-in with no name is rejected", {"source": "booking.csv", "row": 6, "reason": "no name"} in rejected, True)
check("nobody we can't reach gets in", {"source": "booking.csv", "row": 7, "reason": "no way to contact"} in rejected, True)
check("only those two", (len(good), len(rejected)), (12, 2))
g, r = prepare(read_all({"a.csv": "name,email,phone\nAsha,asha(at)x,9000000000"}))
check("one bad value doesn't lose the person", (len(g), r, g[0]["email"], g[0]["phone"]), (1, [], "", "+919000000000"))
check("good records are the cleaned ones", any(x["name"] == "Priya Sharma" and x["source"] == "desk.csv" for x in good), True)
== hint
Clean first, then judge: an unusable phone number is the same as none.
== hint
Check for the name first, so each row gets one reason.
== solution
import csv
import io
import re
from datetime import datetime

FILES = {
    "booking.csv": """\ufeffFull Name,Email Address,Mobile,Member Since
Priya Sharma,priya.sharma@example.com,98200 11223,05/03/2024
"Khan, Imran",IMRAN@EXAMPLE.COM,+91-98111-22334,17/11/2023
Anita Rao,anita.rao@example.com,9876500001,01/02/2024
Rohan Rao,,9876500001,01/02/2024
,walkin@example.com,,02/02/2024
Vikram Singh,vikram(at)example.com,12345,31/02/2024
""",
    "desk.csv": """name;phone;e-mail;joined;notes
  sharma,  priya ;098200 11223;;5 Mar 2024;prefers mornings
IMRAN KHAN;9811122334;;17 Nov 2023;
Meera Nair;98450 98765;meera.nair@example.com;12 Jan 2024;
Anita Rao;;anita.rao@example.com;;
""",
    "billing.txt": """customer|contact_email|contact_phone|start_date
Meera Nair|meera.nair@example.com|+91 98450 98765|2024-01-10
P. Sharma|priya.sharma@example.com||2024-03-05
Deepa Iyer|deepa@example.com|9988776655|2024-04-01
Deepa Iyer|deepa@example.com|9988776655|2024-04-01
""",
}

COLUMNS = {
    "name": {"full name", "name", "customer"},
    "email": {"email address", "e-mail", "email", "contact_email"},
    "phone": {"mobile", "phone", "contact_phone"},
    "joined": {"member since", "joined", "start_date"},
}

def read_all(files):
    """One record per data row: {"source", "row", "name", "email", "phone", "joined"}."""
    records = []
    for source, text in files.items():
        text = text.lstrip("\ufeff")
        header_line = text.split("\n", 1)[0]
        delimiter = max(",;|", key=header_line.count)
        rows = csv.reader(io.StringIO(text), delimiter=delimiter)
        header = [h.strip().lower() for h in next(rows, [])]
        where = {}
        for field, aliases in COLUMNS.items():
            for i, title in enumerate(header):
                if title in aliases:
                    where[field] = i
        if "name" not in where or not ("email" in where or "phone" in where):
            raise ValueError(f"{source}: can't find the columns in {header}")
        for number, row in enumerate(rows, 2):
            if not any(cell.strip() for cell in row):
                continue
            record = {"source": source, "row": number}
            for field in COLUMNS:
                i = where.get(field)
                record[field] = row[i].strip() if i is not None and i < len(row) else ""
            records.append(record)
    return records

def clean_name(raw):
    if raw.count(",") == 1:
        last, first = raw.split(",")
        raw = f"{first} {last}"
    name = " ".join(raw.split())
    return name.title() if name.islower() or name.isupper() else name

def clean_phone(raw):
    digits = re.sub(r"\D", "", raw)
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    if len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    return "+91" + digits if len(digits) == 10 and digits[0] in "6789" else ""

def clean_date(raw):
    for form in ("%d/%m/%Y", "%Y-%m-%d", "%d %b %Y"):
        try:
            return datetime.strptime(raw, form).date().isoformat()
        except ValueError:
            pass
    return ""

def clean(record):
    """A tidied copy, with a list of what had to be thrown away in "problems"."""
    out = dict(record, problems=[])
    out["name"] = clean_name(record["name"])
    email = record["email"].strip().lower()
    out["email"] = email if re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email) else ""
    out["phone"] = clean_phone(record["phone"])
    out["joined"] = clean_date(record["joined"])
    for field in ("email", "phone", "joined"):
        if record[field] and not out[field]:
            out["problems"].append(f"bad {field}: {record[field]}")
    return out

def prepare(records):
    """(good, rejected). Good records are cleaned. Rejected ones say where they were and why."""
    good, rejected = [], []
    for record in map(clean, records):
        reason = None
        if not record["name"]:
            reason = "no name"
        elif not record["email"] and not record["phone"]:
            reason = "no way to contact"
        if reason:
            rejected.append({"source": record["source"], "row": record["row"], "reason": reason})
        else:
            good.append(record)
    return good, rejected
== why
Rejecting a whole row for one bad date would be tidy and would lose a paying member. The line drawn here is: without a name or a contact the record can't be used at all. Everything else gets in, with the gap written down.
@end

@milestone Find the same person twice
Write `dedupe(good)`, returning `(people, review)`.

Two records are one person if the **names match** (same words, any order, any case) **and** they share an email or a phone. This chains: if A matches B and B matches C, all three are one.

A person is `{"name", "email", "phone", "joined", "sources"}`. Take each value from the first non-empty record in the order billing, booking, desk, and the earliest `joined`. `sources` lists `(file, row)`.

`review` lists pairs of people who share a contact and stayed apart: `{"reason": "same phone", "names": [..two names, sorted..]}`, sorted by reason, then names.
== tests
good, rejected = prepare(read_all(FILES))
people, review = dedupe(good)
by = {p["name"]: p for p in people}
check("six real people, one of them still listed twice until someone says so", sorted(by), ["Anita Rao", "Deepa Iyer", "Imran Khan", "Meera Nair", "P. Sharma", "Priya Sharma", "Rohan Rao"])
check("a mother and child on one phone stay two people", "Rohan Rao" in by and "Anita Rao" in by, True)
check("shared contacts are listed for a person to decide", review, [{"reason": "same email", "names": ["P. Sharma", "Priya Sharma"]}, {"reason": "same phone", "names": ["Anita Rao", "Rohan Rao"]}])
check("billing wins when exports disagree", by["Meera Nair"]["phone"], "+919845098765")
check("the earliest joining date is kept", by["Meera Nair"]["joined"], "2024-01-10")
check("empty values are filled from another export", (by["Anita Rao"]["phone"], by["Anita Rao"]["email"]), ("+919876500001", "anita.rao@example.com"))
check("every person says which rows they came from", sorted(by["Deepa Iyer"]["sources"]), [("billing.txt", 4), ("billing.txt", 5)])
chain = [{"source": "a", "row": i, "name": "Sam Roy", "email": e, "phone": p, "joined": ""} for i, (e, p) in enumerate([("s@x.in", ""), ("", "+919000000001"), ("s@x.in", "+919000000001")])]
check("a record with both contacts links two others", len(dedupe(chain)[0]), 1)
== hint
A name key: the words, lower cased and sorted, joined again.
== hint
Union-find suits "A with B, B with C". Or keep merging groups until nothing changes.
== hint
Build the review list from the finished people, not from the records.
== solution
import csv
import io
import re
from datetime import datetime

FILES = {
    "booking.csv": """\ufeffFull Name,Email Address,Mobile,Member Since
Priya Sharma,priya.sharma@example.com,98200 11223,05/03/2024
"Khan, Imran",IMRAN@EXAMPLE.COM,+91-98111-22334,17/11/2023
Anita Rao,anita.rao@example.com,9876500001,01/02/2024
Rohan Rao,,9876500001,01/02/2024
,walkin@example.com,,02/02/2024
Vikram Singh,vikram(at)example.com,12345,31/02/2024
""",
    "desk.csv": """name;phone;e-mail;joined;notes
  sharma,  priya ;098200 11223;;5 Mar 2024;prefers mornings
IMRAN KHAN;9811122334;;17 Nov 2023;
Meera Nair;98450 98765;meera.nair@example.com;12 Jan 2024;
Anita Rao;;anita.rao@example.com;;
""",
    "billing.txt": """customer|contact_email|contact_phone|start_date
Meera Nair|meera.nair@example.com|+91 98450 98765|2024-01-10
P. Sharma|priya.sharma@example.com||2024-03-05
Deepa Iyer|deepa@example.com|9988776655|2024-04-01
Deepa Iyer|deepa@example.com|9988776655|2024-04-01
""",
}

COLUMNS = {
    "name": {"full name", "name", "customer"},
    "email": {"email address", "e-mail", "email", "contact_email"},
    "phone": {"mobile", "phone", "contact_phone"},
    "joined": {"member since", "joined", "start_date"},
}

def read_all(files):
    """One record per data row: {"source", "row", "name", "email", "phone", "joined"}."""
    records = []
    for source, text in files.items():
        text = text.lstrip("\ufeff")
        header_line = text.split("\n", 1)[0]
        delimiter = max(",;|", key=header_line.count)
        rows = csv.reader(io.StringIO(text), delimiter=delimiter)
        header = [h.strip().lower() for h in next(rows, [])]
        where = {}
        for field, aliases in COLUMNS.items():
            for i, title in enumerate(header):
                if title in aliases:
                    where[field] = i
        if "name" not in where or not ("email" in where or "phone" in where):
            raise ValueError(f"{source}: can't find the columns in {header}")
        for number, row in enumerate(rows, 2):
            if not any(cell.strip() for cell in row):
                continue
            record = {"source": source, "row": number}
            for field in COLUMNS:
                i = where.get(field)
                record[field] = row[i].strip() if i is not None and i < len(row) else ""
            records.append(record)
    return records

def clean_name(raw):
    if raw.count(",") == 1:
        last, first = raw.split(",")
        raw = f"{first} {last}"
    name = " ".join(raw.split())
    return name.title() if name.islower() or name.isupper() else name

def clean_phone(raw):
    digits = re.sub(r"\D", "", raw)
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    if len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    return "+91" + digits if len(digits) == 10 and digits[0] in "6789" else ""

def clean_date(raw):
    for form in ("%d/%m/%Y", "%Y-%m-%d", "%d %b %Y"):
        try:
            return datetime.strptime(raw, form).date().isoformat()
        except ValueError:
            pass
    return ""

def clean(record):
    """A tidied copy, with a list of what had to be thrown away in "problems"."""
    out = dict(record, problems=[])
    out["name"] = clean_name(record["name"])
    email = record["email"].strip().lower()
    out["email"] = email if re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email) else ""
    out["phone"] = clean_phone(record["phone"])
    out["joined"] = clean_date(record["joined"])
    for field in ("email", "phone", "joined"):
        if record[field] and not out[field]:
            out["problems"].append(f"bad {field}: {record[field]}")
    return out

def prepare(records):
    """(good, rejected). Good records are cleaned. Rejected ones say where they were and why."""
    good, rejected = [], []
    for record in map(clean, records):
        reason = None
        if not record["name"]:
            reason = "no name"
        elif not record["email"] and not record["phone"]:
            reason = "no way to contact"
        if reason:
            rejected.append({"source": record["source"], "row": record["row"], "reason": reason})
        else:
            good.append(record)
    return good, rejected

PRIORITY = ("billing.txt", "booking.csv", "desk.csv")

def name_key(name):
    return " ".join(sorted(re.findall(r"\w+", name.lower())))

def same_person(a, b):
    if name_key(a["name"]) != name_key(b["name"]):
        return False
    return bool(a["email"] and a["email"] == b["email"]) or bool(a["phone"] and a["phone"] == b["phone"])

def merge(group):
    rank = {s: i for i, s in enumerate(PRIORITY)}
    ordered = sorted(group, key=lambda r: (rank.get(r["source"], len(rank)), r["source"], r["row"]))
    person = {f: next((r[f] for r in ordered if r[f]), "") for f in ("name", "email", "phone")}
    person["joined"] = min((r["joined"] for r in group if r["joined"]), default="")
    person["sources"] = [(r["source"], r["row"]) for r in group]
    return person

def dedupe(good):
    """(people, review). Same name and same contact is one person. A shared contact alone is a question."""
    parent = list(range(len(good)))

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for i in range(len(good)):
        for j in range(i):
            if same_person(good[i], good[j]):
                parent[find(i)] = find(j)
    groups = {}
    for i, record in enumerate(good):
        groups.setdefault(find(i), []).append(record)
    people = [merge(group) for group in groups.values()]

    review = []
    for i, a in enumerate(people):
        for b in people[:i]:
            for field in ("email", "phone"):
                if a[field] and a[field] == b[field]:
                    review.append({"reason": f"same {field}", "names": sorted([a["name"], b["name"]])})
    return people, sorted(review, key=lambda x: (x["reason"], x["names"]))
== why
A missed duplicate is an annoyance somebody fixes later. A wrong merge puts a child's treatment notes in a parent's file, and is very hard to undo. So the rule leans towards two records and a question. "P. Sharma" is almost certainly Priya, and Nisha can say so in five seconds.
@end

@milestone A report that adds up
Write `report(records, rejected, people, review)`, returning `{"rows", "rejected", "people", "reasons", "balanced", "lines"}`.

`balanced` is true only if every input row appears exactly once, either rejected or in one person's `sources`. `lines` holds, in words:
- `booking.csv row 6: rejected, no name`
- `booking.csv row 7: bad phone: 12345` for each blanked value
- `please check: Anita Rao and Rohan Rao have the same phone`
== tests
records = read_all(FILES)
good, rejected = prepare(records)
people, review = dedupe(good)
rep = report(records, rejected, people, review)
check("the totals", (rep["rows"], rep["rejected"], rep["people"]), (14, 2, 7))
check("reasons are counted", rep["reasons"], {"no name": 1, "no way to contact": 1})
check("every row is accounted for, once", rep["balanced"], True)
check("a lost row shows up", report(records, rejected, people[1:], review)["balanced"], False)
check("a row counted twice shows up too", report(records, rejected, people + people[:1], review)["balanced"], False)
check("each rejection can be found in the file", "booking.csv row 6: rejected, no name" in rep["lines"], True)
check("thrown away values are reported", any("31/02/2024" in line for line in rep["lines"]), True)
check("open questions are in plain words", "please check: Anita Rao and Rohan Rao have the same phone" in rep["lines"], True)
== hint
Make one list of every `(source, row)` from the rejections and from all people, and compare it, sorted, with the list from the records.
== hint
`clean(record)["problems"]` gives you the blanked values again.
== solution
import csv
import io
import re
from datetime import datetime

FILES = {
    "booking.csv": """\ufeffFull Name,Email Address,Mobile,Member Since
Priya Sharma,priya.sharma@example.com,98200 11223,05/03/2024
"Khan, Imran",IMRAN@EXAMPLE.COM,+91-98111-22334,17/11/2023
Anita Rao,anita.rao@example.com,9876500001,01/02/2024
Rohan Rao,,9876500001,01/02/2024
,walkin@example.com,,02/02/2024
Vikram Singh,vikram(at)example.com,12345,31/02/2024
""",
    "desk.csv": """name;phone;e-mail;joined;notes
  sharma,  priya ;098200 11223;;5 Mar 2024;prefers mornings
IMRAN KHAN;9811122334;;17 Nov 2023;
Meera Nair;98450 98765;meera.nair@example.com;12 Jan 2024;
Anita Rao;;anita.rao@example.com;;
""",
    "billing.txt": """customer|contact_email|contact_phone|start_date
Meera Nair|meera.nair@example.com|+91 98450 98765|2024-01-10
P. Sharma|priya.sharma@example.com||2024-03-05
Deepa Iyer|deepa@example.com|9988776655|2024-04-01
Deepa Iyer|deepa@example.com|9988776655|2024-04-01
""",
}

COLUMNS = {
    "name": {"full name", "name", "customer"},
    "email": {"email address", "e-mail", "email", "contact_email"},
    "phone": {"mobile", "phone", "contact_phone"},
    "joined": {"member since", "joined", "start_date"},
}

def read_all(files):
    """One record per data row: {"source", "row", "name", "email", "phone", "joined"}."""
    records = []
    for source, text in files.items():
        text = text.lstrip("\ufeff")
        header_line = text.split("\n", 1)[0]
        delimiter = max(",;|", key=header_line.count)
        rows = csv.reader(io.StringIO(text), delimiter=delimiter)
        header = [h.strip().lower() for h in next(rows, [])]
        where = {}
        for field, aliases in COLUMNS.items():
            for i, title in enumerate(header):
                if title in aliases:
                    where[field] = i
        if "name" not in where or not ("email" in where or "phone" in where):
            raise ValueError(f"{source}: can't find the columns in {header}")
        for number, row in enumerate(rows, 2):
            if not any(cell.strip() for cell in row):
                continue
            record = {"source": source, "row": number}
            for field in COLUMNS:
                i = where.get(field)
                record[field] = row[i].strip() if i is not None and i < len(row) else ""
            records.append(record)
    return records

def clean_name(raw):
    if raw.count(",") == 1:
        last, first = raw.split(",")
        raw = f"{first} {last}"
    name = " ".join(raw.split())
    return name.title() if name.islower() or name.isupper() else name

def clean_phone(raw):
    digits = re.sub(r"\D", "", raw)
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    if len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    return "+91" + digits if len(digits) == 10 and digits[0] in "6789" else ""

def clean_date(raw):
    for form in ("%d/%m/%Y", "%Y-%m-%d", "%d %b %Y"):
        try:
            return datetime.strptime(raw, form).date().isoformat()
        except ValueError:
            pass
    return ""

def clean(record):
    """A tidied copy, with a list of what had to be thrown away in "problems"."""
    out = dict(record, problems=[])
    out["name"] = clean_name(record["name"])
    email = record["email"].strip().lower()
    out["email"] = email if re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email) else ""
    out["phone"] = clean_phone(record["phone"])
    out["joined"] = clean_date(record["joined"])
    for field in ("email", "phone", "joined"):
        if record[field] and not out[field]:
            out["problems"].append(f"bad {field}: {record[field]}")
    return out

def prepare(records):
    """(good, rejected). Good records are cleaned. Rejected ones say where they were and why."""
    good, rejected = [], []
    for record in map(clean, records):
        reason = None
        if not record["name"]:
            reason = "no name"
        elif not record["email"] and not record["phone"]:
            reason = "no way to contact"
        if reason:
            rejected.append({"source": record["source"], "row": record["row"], "reason": reason})
        else:
            good.append(record)
    return good, rejected

PRIORITY = ("billing.txt", "booking.csv", "desk.csv")

def name_key(name):
    return " ".join(sorted(re.findall(r"\w+", name.lower())))

def same_person(a, b):
    if name_key(a["name"]) != name_key(b["name"]):
        return False
    return bool(a["email"] and a["email"] == b["email"]) or bool(a["phone"] and a["phone"] == b["phone"])

def merge(group):
    rank = {s: i for i, s in enumerate(PRIORITY)}
    ordered = sorted(group, key=lambda r: (rank.get(r["source"], len(rank)), r["source"], r["row"]))
    person = {f: next((r[f] for r in ordered if r[f]), "") for f in ("name", "email", "phone")}
    person["joined"] = min((r["joined"] for r in group if r["joined"]), default="")
    person["sources"] = [(r["source"], r["row"]) for r in group]
    return person

def dedupe(good):
    """(people, review). Same name and same contact is one person. A shared contact alone is a question."""
    parent = list(range(len(good)))

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for i in range(len(good)):
        for j in range(i):
            if same_person(good[i], good[j]):
                parent[find(i)] = find(j)
    groups = {}
    for i, record in enumerate(good):
        groups.setdefault(find(i), []).append(record)
    people = [merge(group) for group in groups.values()]

    review = []
    for i, a in enumerate(people):
        for b in people[:i]:
            for field in ("email", "phone"):
                if a[field] and a[field] == b[field]:
                    review.append({"reason": f"same {field}", "names": sorted([a["name"], b["name"]])})
    return people, sorted(review, key=lambda x: (x["reason"], x["names"]))

def report(records, rejected, people, review):
    """Numbers that add up, and the lines to send back."""
    reasons = {}
    for r in rejected:
        reasons[r["reason"]] = reasons.get(r["reason"], 0) + 1
    seen = [(r["source"], r["row"]) for r in rejected] + [s for p in people for s in p["sources"]]
    lines = [f"{r['source']} row {r['row']}: rejected, {r['reason']}" for r in rejected]
    for record in map(clean, records):
        lines += [f"{record['source']} row {record['row']}: {problem}" for problem in record["problems"]]
    lines += [f"please check: {a} and {b} have the {x['reason']}" for x in review for a, b in [x["names"]]]
    return {
        "rows": len(records),
        "rejected": len(rejected),
        "people": len(people),
        "reasons": reasons,
        "balanced": sorted(seen) == sorted((r["source"], r["row"]) for r in records),
        "lines": lines,
    }
== why
Checking that the rows add up is called **reconciliation**. It costs a few lines and catches the worst kind of bug in an import: the record that vanished without anyone noticing. Run it every time, not only while testing.
@end

@milestone Safe to run twice
Write `load(db, people, dry_run=False)`. `db` maps ids (`M0001`, `M0002`, ...) to `{"data": {...}, "imported": {...}}`, holding name, email, phone and joined. `imported` remembers what the customer's files said last time.

Find an existing member with the same rule as `dedupe`, against `data` or `imported`. For each field with a new value from the files:
- unchanged since last time: leave it
- changed there, and ours still equals the old import: take theirs
- changed on both sides, to different values: keep ours, and add `(id, field, ours, theirs)` to `kept`

Return `{"added", "updated", "unchanged", "kept"}`, where the first three are counts of members and `kept` is a list. With `dry_run`, change nothing.
== tests
def people_from(files):
    return dedupe(prepare(read_all(files))[0])[0]
db = {}
first = load(db, people_from(FILES))
check("the first run adds everyone", (first["added"], first["updated"], len(db)), (7, 0, 7))
again = load(db, people_from(FILES))
check("the second run changes nothing", (again["added"], again["updated"], again["unchanged"], len(db)), (0, 0, 7, 7))
check("nor does a run with the files in another order", load(db, people_from(dict(reversed(list(FILES.items())))))["added"], 0)
anita = next(m for m in db if db[m]["data"]["name"] == "Anita Rao")
db[anita]["data"]["phone"] = "+919000000009"
later = load(db, people_from(FILES))
check("a number corrected at the desk is not undone", (db[anita]["data"]["phone"], later["added"]), ("+919000000009", 0))
new = {"a.csv": "name,email,phone,joined\nAnita Rao,anita.rao@example.com,9111111111,\n"}
r = load(db, people_from(new))
check("when both sides changed it, ours stays and you are told", (db[anita]["data"]["phone"], r["kept"]), ("+919000000009", [(anita, "phone", "+919000000009", "+919111111111")]))
check("an empty cell never erases a date", db[anita]["data"]["joined"], "2024-02-01")
r = load(db, people_from({"a.csv": "name,email,phone,joined\nDeepa Iyer,deepa.iyer@example.com,9988776655,"}))
check("a real change to an untouched field arrives", (r["updated"], sum(m["data"]["email"] == "deepa.iyer@example.com" for m in db.values())), (1, 1))
empty = {}
check("a dry run counts and writes nothing", (load(empty, people_from(FILES), dry_run=True)["added"], empty), (7, {}))
== hint
Without `imported` you can't tell "they changed it" from "we changed it". All you see is that the two differ.
== hint
An empty incoming value is never a change.
== hint
`copy.deepcopy(db)` at the start makes a dry run one line.
== hint
Update `imported` after you have compared, so the same disagreement is reported once.
== solution
import copy
import csv
import io
import re
from datetime import datetime

FILES = {
    "booking.csv": """\ufeffFull Name,Email Address,Mobile,Member Since
Priya Sharma,priya.sharma@example.com,98200 11223,05/03/2024
"Khan, Imran",IMRAN@EXAMPLE.COM,+91-98111-22334,17/11/2023
Anita Rao,anita.rao@example.com,9876500001,01/02/2024
Rohan Rao,,9876500001,01/02/2024
,walkin@example.com,,02/02/2024
Vikram Singh,vikram(at)example.com,12345,31/02/2024
""",
    "desk.csv": """name;phone;e-mail;joined;notes
  sharma,  priya ;098200 11223;;5 Mar 2024;prefers mornings
IMRAN KHAN;9811122334;;17 Nov 2023;
Meera Nair;98450 98765;meera.nair@example.com;12 Jan 2024;
Anita Rao;;anita.rao@example.com;;
""",
    "billing.txt": """customer|contact_email|contact_phone|start_date
Meera Nair|meera.nair@example.com|+91 98450 98765|2024-01-10
P. Sharma|priya.sharma@example.com||2024-03-05
Deepa Iyer|deepa@example.com|9988776655|2024-04-01
Deepa Iyer|deepa@example.com|9988776655|2024-04-01
""",
}

COLUMNS = {
    "name": {"full name", "name", "customer"},
    "email": {"email address", "e-mail", "email", "contact_email"},
    "phone": {"mobile", "phone", "contact_phone"},
    "joined": {"member since", "joined", "start_date"},
}

def read_all(files):
    """One record per data row: {"source", "row", "name", "email", "phone", "joined"}."""
    records = []
    for source, text in files.items():
        text = text.lstrip("\ufeff")
        header_line = text.split("\n", 1)[0]
        delimiter = max(",;|", key=header_line.count)
        rows = csv.reader(io.StringIO(text), delimiter=delimiter)
        header = [h.strip().lower() for h in next(rows, [])]
        where = {}
        for field, aliases in COLUMNS.items():
            for i, title in enumerate(header):
                if title in aliases:
                    where[field] = i
        if "name" not in where or not ("email" in where or "phone" in where):
            raise ValueError(f"{source}: can't find the columns in {header}")
        for number, row in enumerate(rows, 2):
            if not any(cell.strip() for cell in row):
                continue
            record = {"source": source, "row": number}
            for field in COLUMNS:
                i = where.get(field)
                record[field] = row[i].strip() if i is not None and i < len(row) else ""
            records.append(record)
    return records

def clean_name(raw):
    if raw.count(",") == 1:
        last, first = raw.split(",")
        raw = f"{first} {last}"
    name = " ".join(raw.split())
    return name.title() if name.islower() or name.isupper() else name

def clean_phone(raw):
    digits = re.sub(r"\D", "", raw)
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    if len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    return "+91" + digits if len(digits) == 10 and digits[0] in "6789" else ""

def clean_date(raw):
    for form in ("%d/%m/%Y", "%Y-%m-%d", "%d %b %Y"):
        try:
            return datetime.strptime(raw, form).date().isoformat()
        except ValueError:
            pass
    return ""

def clean(record):
    """A tidied copy, with a list of what had to be thrown away in "problems"."""
    out = dict(record, problems=[])
    out["name"] = clean_name(record["name"])
    email = record["email"].strip().lower()
    out["email"] = email if re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email) else ""
    out["phone"] = clean_phone(record["phone"])
    out["joined"] = clean_date(record["joined"])
    for field in ("email", "phone", "joined"):
        if record[field] and not out[field]:
            out["problems"].append(f"bad {field}: {record[field]}")
    return out

def prepare(records):
    """(good, rejected). Good records are cleaned. Rejected ones say where they were and why."""
    good, rejected = [], []
    for record in map(clean, records):
        reason = None
        if not record["name"]:
            reason = "no name"
        elif not record["email"] and not record["phone"]:
            reason = "no way to contact"
        if reason:
            rejected.append({"source": record["source"], "row": record["row"], "reason": reason})
        else:
            good.append(record)
    return good, rejected

PRIORITY = ("billing.txt", "booking.csv", "desk.csv")

def name_key(name):
    return " ".join(sorted(re.findall(r"\w+", name.lower())))

def same_person(a, b):
    if name_key(a["name"]) != name_key(b["name"]):
        return False
    return bool(a["email"] and a["email"] == b["email"]) or bool(a["phone"] and a["phone"] == b["phone"])

def merge(group):
    rank = {s: i for i, s in enumerate(PRIORITY)}
    ordered = sorted(group, key=lambda r: (rank.get(r["source"], len(rank)), r["source"], r["row"]))
    person = {f: next((r[f] for r in ordered if r[f]), "") for f in ("name", "email", "phone")}
    person["joined"] = min((r["joined"] for r in group if r["joined"]), default="")
    person["sources"] = [(r["source"], r["row"]) for r in group]
    return person

def dedupe(good):
    """(people, review). Same name and same contact is one person. A shared contact alone is a question."""
    parent = list(range(len(good)))

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for i in range(len(good)):
        for j in range(i):
            if same_person(good[i], good[j]):
                parent[find(i)] = find(j)
    groups = {}
    for i, record in enumerate(good):
        groups.setdefault(find(i), []).append(record)
    people = [merge(group) for group in groups.values()]

    review = []
    for i, a in enumerate(people):
        for b in people[:i]:
            for field in ("email", "phone"):
                if a[field] and a[field] == b[field]:
                    review.append({"reason": f"same {field}", "names": sorted([a["name"], b["name"]])})
    return people, sorted(review, key=lambda x: (x["reason"], x["names"]))

def report(records, rejected, people, review):
    """Numbers that add up, and the lines to send back."""
    reasons = {}
    for r in rejected:
        reasons[r["reason"]] = reasons.get(r["reason"], 0) + 1
    seen = [(r["source"], r["row"]) for r in rejected] + [s for p in people for s in p["sources"]]
    lines = [f"{r['source']} row {r['row']}: rejected, {r['reason']}" for r in rejected]
    for record in map(clean, records):
        lines += [f"{record['source']} row {record['row']}: {problem}" for problem in record["problems"]]
    lines += [f"please check: {a} and {b} have the {x['reason']}" for x in review for a, b in [x["names"]]]
    return {
        "rows": len(records),
        "rejected": len(rejected),
        "people": len(people),
        "reasons": reasons,
        "balanced": sorted(seen) == sorted((r["source"], r["row"]) for r in records),
        "lines": lines,
    }

FIELDS = ("name", "email", "phone", "joined")

def find_member(db, person):
    for mid, member in db.items():
        for version in (member["data"], member["imported"]):
            if same_person(version, person):
                return mid
    return None

def load(db, people, dry_run=False):
    """Adds and updates members. db is {id: {"data": {...}, "imported": {...}}}."""
    if dry_run:
        db = copy.deepcopy(db)
    result = {"added": 0, "updated": 0, "unchanged": 0, "kept": []}
    for person in people:
        incoming = {f: person[f] for f in FIELDS}
        mid = find_member(db, incoming)
        if mid is None:
            db[f"M{len(db) + 1:04d}"] = {"data": dict(incoming), "imported": dict(incoming)}
            result["added"] += 1
            continue
        data, before = db[mid]["data"], db[mid]["imported"]
        changed = False
        for f in FIELDS:
            new = incoming[f]
            if not new or new == before[f]:
                continue          # they have nothing new to say
            if data[f] == before[f]:
                changed = changed or data[f] != new
                data[f] = new
            elif data[f] != new:
                result["kept"].append((mid, f, data[f], new))
            before[f] = new
        result["updated" if changed else "unchanged"] += 1
    return result
== why
Comparing three versions, what they sent before, what they send now and what we hold, is how version control merges files. It is more work than overwriting. Overwriting means that the second import undoes two weeks of corrections at the front desk, and that is usually the day a customer stops trusting you. A limit remains: someone who changes name **and** both contacts looks new.
@end
