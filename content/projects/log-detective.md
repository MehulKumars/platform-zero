---
kind: capstone
title: Log detective
pitch: Turn a night of messy server logs into a one-page report that says what broke, and when.
line: py
kit: py
level: 2
hours: 4
skills: parsing, regular expressions, grouping, time, defensive code
needs: py/dicts, py/errors, py/comprehensions
stretch: Read the log from a real file and take its path on the command line; Draw a bar of errors per minute with # characters; Report the second worst incident too
---
Farida runs operations for a ticket booking site. Last night card payments failed for a while, and at 9 she has to tell the owner what happened. All she has is the logs from three servers, pasted into one long piece of text:

```
2026-03-14 02:09:58 INFO  api       GET /events 200 31ms
2026-03-14T02:10:04Z error payments  charge failed for order 4812: gateway timeout
    Traceback: ConnectTimeout after 3000ms
2026-03-14 07:40:05+05:30 WARNING payments retry queue at 90%
2026-03-14 02:10:0
```

"Half of it is junk," she says. "Lines get cut off when a disk fills, errors drag a few indented lines behind them, and I think the new payments server writes its times in India time, with +05:30 on the end. I don't want the junk to crash anything, but I do want to know how much there was."

Done means one function, `report(text)`, whose output her manager can read without knowing what a traceback is. You'll build it in five parts.

@start
== starter
from datetime import datetime, timedelta, timezone
import re

SAMPLE = """\
2026-03-14 02:09:58 INFO  api       GET /events 200 31ms
2026-03-14T02:10:04Z error payments  charge failed for order 4812: gateway timeout
    Traceback: ConnectTimeout after 3000ms
2026-03-14 07:40:05+05:30 WARNING payments retry queue at 90%
2026-03-14 02:10:0
"""

def parse_line(line):
    return None
@end

@milestone Read one line
Write `parse_line(line)`. For a good line, return a dictionary with `time` (a `datetime`), `level`, `service` and `message`. For anything else, return `None`. A good line has all four: a time, a level, a one-word service and a message, with any amount of space between them.

- A time looks like `2026-03-14 02:09:58` or `2026-03-14T02:09:58`, sometimes followed by `Z` or an offset such as `+05:30`. Return it in UTC, without time zone information. No suffix means it's already UTC.
- Levels are `DEBUG`, `INFO`, `WARN` and `ERROR`, in any mix of capitals. `WARNING` means `WARN`.
- A date that doesn't exist, such as 30 February, makes the line bad.
== tests
e = parse_line("2026-03-14 02:09:58 INFO  api       GET /events 200 31ms")
check("reads the four parts", e and (e["level"], e["service"], e["message"]), ("INFO", "api", "GET /events 200 31ms"))
check("the time is a datetime", e and e["time"], datetime(2026, 3, 14, 2, 9, 58))
w = parse_line("2026-03-14T07:40:05+05:30\twarning payments retry queue at 90%")
check("WARNING in any case means WARN", w and w["level"], "WARN")
check("an offset is converted to UTC", w and w["time"], datetime(2026, 3, 14, 2, 10, 5))
z = parse_line("2026-03-14T02:10:04Z error payments charge failed")
check("Z means UTC already", z and z["time"], datetime(2026, 3, 14, 2, 10, 4))
junk = ["", "2026-03-14 02:10:0", "2026-03-14 02:10:04 ERROR payments", "2026-02-30 02:10:04 ERROR api boom",
        "2026-03-14 02:10:04 LOUD api boom", "*** disk full ***"]
check("junk gives None, never a crash", [parse_line(x) for x in junk], [None] * len(junk))
== hint
Do it in two stages: a regular expression checks the shape, then Python checks the values.
== hint
Capture four groups: time, level, service, message. `fullmatch` rejects lines with missing parts.
== hint
`datetime.fromisoformat` understands `Z` and `+05:30`, and raises `ValueError` for 30 February. If the result has `tzinfo`, use `.astimezone(timezone.utc).replace(tzinfo=None)`.
== solution
from datetime import datetime, timedelta, timezone
import re

SAMPLE = """\
2026-03-14 02:09:58 INFO  api       GET /events 200 31ms
2026-03-14T02:10:04Z error payments  charge failed for order 4812: gateway timeout
    Traceback: ConnectTimeout after 3000ms
2026-03-14 07:40:05+05:30 WARNING payments retry queue at 90%
2026-03-14 02:10:0
"""

LINE = re.compile(
    r"(\d{4}-\d\d-\d\d[ T]\d\d:\d\d:\d\d(?:Z|[+-]\d\d:\d\d)?)"
    r"\s+(\w+)\s+(\S+)\s+(.+)"
)
LEVELS = {"DEBUG": "DEBUG", "INFO": "INFO", "WARN": "WARN", "WARNING": "WARN", "ERROR": "ERROR"}

def parse_line(line):
    found = LINE.fullmatch(line.strip())
    if not found:
        return None
    stamp, level, service, message = found.groups()
    level = LEVELS.get(level.upper())
    if level is None:
        return None
    try:
        time = datetime.fromisoformat(stamp)
    except ValueError:
        return None
    if time.tzinfo:
        time = time.astimezone(timezone.utc).replace(tzinfo=None)
    return {"time": time, "level": level, "service": service, "message": message}
== why
Returning `None` makes "this line is junk" an ordinary answer instead of a crash. The regular expression decides whether it looks like a log line, and `datetime` decides whether the date is real. Trying to do both in one pattern gives you an unreadable pattern that still accepts 30 February.
@end

@milestone Read the whole file
Write `parse_log(text)`. Return `(entries, bad)`.

- Blank lines are ignored.
- A line that starts with a space or tab belongs to the entry just above it. Keep those lines, stripped, in the entry's `trace` list. If there's no entry above (or the line above was junk), it's bad.
- `bad` holds `(line_number, line)` pairs, counting from 1.
- `entries` are sorted by time. Three servers wrote them, so the file isn't in order.
== tests
log = """    stray indented line
2026-03-14 02:10:09 ERROR payments second
    at charge()
    at gateway()

2026-03-14 02:10:01 INFO api first
2026-03-14 02:1
    at nowhere()
2026-03-14 07:40:05+05:30 WARN payments middle
"""
entries, bad = parse_log(log)
check("entries come out in time order", [x["message"] for x in entries], ["first", "middle", "second"])
check("indented lines stay with their error", entries[-1]["trace"], ["at charge()", "at gateway()"])
check("other entries have an empty trace", entries[0]["trace"], [])
check("bad lines are kept with their line numbers", [n for n, _ in bad], [1, 7, 8])
check("an empty log is fine", parse_log(""), ([], []))
== hint
Keep a variable holding the last good entry, so an indented line has somewhere to go.
== hint
`enumerate(text.splitlines(), start=1)` gives you the line numbers.
== hint
After a junk line, set that variable to `None`. Otherwise its indented lines get attached to an unrelated entry. Sort with `entries.sort(key=...)` at the end.
== solution
from datetime import datetime, timedelta, timezone
import re

SAMPLE = """\
2026-03-14 02:09:58 INFO  api       GET /events 200 31ms
2026-03-14T02:10:04Z error payments  charge failed for order 4812: gateway timeout
    Traceback: ConnectTimeout after 3000ms
2026-03-14 07:40:05+05:30 WARNING payments retry queue at 90%
2026-03-14 02:10:0
"""

LINE = re.compile(
    r"(\d{4}-\d\d-\d\d[ T]\d\d:\d\d:\d\d(?:Z|[+-]\d\d:\d\d)?)"
    r"\s+(\w+)\s+(\S+)\s+(.+)"
)
LEVELS = {"DEBUG": "DEBUG", "INFO": "INFO", "WARN": "WARN", "WARNING": "WARN", "ERROR": "ERROR"}

def parse_line(line):
    found = LINE.fullmatch(line.strip())
    if not found:
        return None
    stamp, level, service, message = found.groups()
    level = LEVELS.get(level.upper())
    if level is None:
        return None
    try:
        time = datetime.fromisoformat(stamp)
    except ValueError:
        return None
    if time.tzinfo:
        time = time.astimezone(timezone.utc).replace(tzinfo=None)
    return {"time": time, "level": level, "service": service, "message": message}

def parse_log(text):
    entries, bad = [], []
    last = None
    for number, line in enumerate(text.splitlines(), start=1):
        if not line.strip():
            continue
        if line[0] in " \t":
            if last:
                last["trace"].append(line.strip())
            else:
                bad.append((number, line))
            continue
        last = parse_line(line)
        if last:
            last["trace"] = []
            entries.append(last)
        else:
            bad.append((number, line))
    entries.sort(key=lambda e: e["time"])
    return entries, bad
== why
You sort **after** reading, never before. Indented lines only make sense next to the line above them, so attach them while the file is still in its original order.
@end

@milestone Group what repeats
A thousand failed charges are one problem, not a thousand. Write `signature(message)` and `top_errors(entries, limit=3)`.

`signature` replaces each standalone number with `<n>` (a number with no letter right before it, so `3000ms` becomes `<n>ms`, while `s3` and `v2` stay), and each long id of 8 or more characters made of `0-9a-f`, with at least one digit, with `<id>`.

`top_errors` looks only at `ERROR` entries and groups them by service and signature. Each group is a dictionary with `service`, `signature`, `count`, `first` and `last` (times). Biggest first; ties go to whichever started earlier.
== tests
check("numbers are blanked", signature("charge failed for order 4812 after 3000ms"), "charge failed for order <n> after <n>ms")
check("ids are blanked", signature("session 9f3a11c0de77 expired"), "session <id> expired")
check("names with digits survive", signature("upload to s3 failed on api v2"), "upload to s3 failed on api v2")
log = "\n".join([
    "2026-03-14 02:00:01 ERROR api slow query 812ms",
    "2026-03-14 02:00:02 ERROR payments order 1 declined",
    "2026-03-14 02:00:03 INFO payments order 2 declined",
    "2026-03-14 02:00:04 ERROR payments order 3 declined",
    "2026-03-14 02:00:05 ERROR payments order 44 declined",
    "2026-03-14 02:00:06 ERROR api slow query 9ms",
    "2026-03-14 02:00:07 ERROR search index missing",
])
top = top_errors(parse_log(log)[0], 2)
check("biggest group first, errors only", [(g["service"], g["signature"], g["count"]) for g in top],
      [("payments", "order <n> declined", 3), ("api", "slow query <n>ms", 2)])
check("each group knows when it started and stopped", (top[0]["first"].second, top[0]["last"].second) if top else None, (2, 5))
== hint
Blank the long ids first. If you blank numbers first, you'll chew the ids into pieces.
== hint
A number that's part of a name has a letter just before it. A lookbehind, `(?<![A-Za-z\d])`, lets you skip those.
== hint
Use a dictionary keyed by `(service, signature)`. Entries arrive in time order, so set `first` when you create a group and overwrite `last` every time.
== solution
from datetime import datetime, timedelta, timezone
import re

SAMPLE = """\
2026-03-14 02:09:58 INFO  api       GET /events 200 31ms
2026-03-14T02:10:04Z error payments  charge failed for order 4812: gateway timeout
    Traceback: ConnectTimeout after 3000ms
2026-03-14 07:40:05+05:30 WARNING payments retry queue at 90%
2026-03-14 02:10:0
"""

LINE = re.compile(
    r"(\d{4}-\d\d-\d\d[ T]\d\d:\d\d:\d\d(?:Z|[+-]\d\d:\d\d)?)"
    r"\s+(\w+)\s+(\S+)\s+(.+)"
)
LEVELS = {"DEBUG": "DEBUG", "INFO": "INFO", "WARN": "WARN", "WARNING": "WARN", "ERROR": "ERROR"}

def parse_line(line):
    found = LINE.fullmatch(line.strip())
    if not found:
        return None
    stamp, level, service, message = found.groups()
    level = LEVELS.get(level.upper())
    if level is None:
        return None
    try:
        time = datetime.fromisoformat(stamp)
    except ValueError:
        return None
    if time.tzinfo:
        time = time.astimezone(timezone.utc).replace(tzinfo=None)
    return {"time": time, "level": level, "service": service, "message": message}

def parse_log(text):
    entries, bad = [], []
    last = None
    for number, line in enumerate(text.splitlines(), start=1):
        if not line.strip():
            continue
        if line[0] in " \t":
            if last:
                last["trace"].append(line.strip())
            else:
                bad.append((number, line))
            continue
        last = parse_line(line)
        if last:
            last["trace"] = []
            entries.append(last)
        else:
            bad.append((number, line))
    entries.sort(key=lambda e: e["time"])
    return entries, bad

def signature(message):
    message = re.sub(r"\b(?=[0-9a-f]*\d)[0-9a-f]{8,}\b", "<id>", message)
    return re.sub(r"(?<![A-Za-z\d])\d+(?:\.\d+)?", "<n>", message)

def top_errors(entries, limit=3):
    groups = {}
    for e in entries:
        if e["level"] != "ERROR":
            continue
        key = (e["service"], signature(e["message"]))
        if key not in groups:
            groups[key] = {"service": key[0], "signature": key[1], "count": 0,
                           "first": e["time"], "last": e["time"]}
        groups[key]["count"] += 1
        groups[key]["last"] = e["time"]
    ranked = sorted(groups.values(), key=lambda g: (-g["count"], g["first"]))
    return ranked[:limit]
== why
This is the decision that makes or breaks a log tool. Blank too little and every error is its own group. Blank too much and "error 401" and "error 503" merge, though one is a bad password and the other an outage. Here status codes do get blanked. Real tools keep a list of fields worth keeping, and you'd add one the first time this rule misled you.
@end

@milestone Find the incident
Write `find_incident(entries, threshold=3, gap=2)`.

A minute is **bad** when it holds at least `threshold` errors. Bad minutes belong to the same incident when no more than `gap` other minutes separate them. For the incident with the most errors, return a dictionary: `start` and `end` (the first and last bad minute, as datetimes with seconds at zero), `errors` (all errors from the start minute to the end of the end minute) and `service` (the one with most of them). With no bad minute, return `None`.
== tests
def burst(minute, count, service="payments"):
    return [f"2026-03-14 02:{minute:02d}:{s:02d} ERROR {service} gateway timeout" for s in range(count)]

night = parse_log("\n".join(burst(1, 3, "api") + burst(10, 5) + burst(11, 4) + burst(12, 1) + burst(14, 6) + burst(14, 2, "api") + burst(40, 1)))[0]
i = find_incident(night)
check("finds where it starts and ends", i and (i["start"].minute, i["end"].minute), (10, 14))
check("counts every error in that window", i and i["errors"], 18)
check("names the service with most errors", i and i["service"], "payments")
check("with no gap allowed, a calm minute splits it", i and find_incident(night, gap=0)["end"].minute, 11)
check("background noise is not an incident", find_incident(parse_log("\n".join(burst(5, 2) + burst(30, 1)))[0]), None)
== hint
First count errors per minute. `time.replace(second=0, microsecond=0)` gives the minute an entry belongs to.
== hint
Walk through the bad minutes in order. Either stretch the current `[start, end]` or begin a new one.
== hint
Minutes 12 and 14 differ by 2 and have one minute between them. So two bad minutes belong together when they differ by at most `timedelta(minutes=gap + 1)`.
== solution
from datetime import datetime, timedelta, timezone
import re

SAMPLE = """\
2026-03-14 02:09:58 INFO  api       GET /events 200 31ms
2026-03-14T02:10:04Z error payments  charge failed for order 4812: gateway timeout
    Traceback: ConnectTimeout after 3000ms
2026-03-14 07:40:05+05:30 WARNING payments retry queue at 90%
2026-03-14 02:10:0
"""

LINE = re.compile(
    r"(\d{4}-\d\d-\d\d[ T]\d\d:\d\d:\d\d(?:Z|[+-]\d\d:\d\d)?)"
    r"\s+(\w+)\s+(\S+)\s+(.+)"
)
LEVELS = {"DEBUG": "DEBUG", "INFO": "INFO", "WARN": "WARN", "WARNING": "WARN", "ERROR": "ERROR"}

def parse_line(line):
    found = LINE.fullmatch(line.strip())
    if not found:
        return None
    stamp, level, service, message = found.groups()
    level = LEVELS.get(level.upper())
    if level is None:
        return None
    try:
        time = datetime.fromisoformat(stamp)
    except ValueError:
        return None
    if time.tzinfo:
        time = time.astimezone(timezone.utc).replace(tzinfo=None)
    return {"time": time, "level": level, "service": service, "message": message}

def parse_log(text):
    entries, bad = [], []
    last = None
    for number, line in enumerate(text.splitlines(), start=1):
        if not line.strip():
            continue
        if line[0] in " \t":
            if last:
                last["trace"].append(line.strip())
            else:
                bad.append((number, line))
            continue
        last = parse_line(line)
        if last:
            last["trace"] = []
            entries.append(last)
        else:
            bad.append((number, line))
    entries.sort(key=lambda e: e["time"])
    return entries, bad

def signature(message):
    message = re.sub(r"\b(?=[0-9a-f]*\d)[0-9a-f]{8,}\b", "<id>", message)
    return re.sub(r"(?<![A-Za-z\d])\d+(?:\.\d+)?", "<n>", message)

def top_errors(entries, limit=3):
    groups = {}
    for e in entries:
        if e["level"] != "ERROR":
            continue
        key = (e["service"], signature(e["message"]))
        if key not in groups:
            groups[key] = {"service": key[0], "signature": key[1], "count": 0,
                           "first": e["time"], "last": e["time"]}
        groups[key]["count"] += 1
        groups[key]["last"] = e["time"]
    ranked = sorted(groups.values(), key=lambda g: (-g["count"], g["first"]))
    return ranked[:limit]

def find_incident(entries, threshold=3, gap=2):
    errors = [e for e in entries if e["level"] == "ERROR"]
    per_minute = {}
    for e in errors:
        minute = e["time"].replace(second=0, microsecond=0)
        per_minute[minute] = per_minute.get(minute, 0) + 1
    stretches = []
    for minute in sorted(m for m, n in per_minute.items() if n >= threshold):
        if stretches and minute - stretches[-1][1] <= timedelta(minutes=gap + 1):
            stretches[-1][1] = minute
        else:
            stretches.append([minute, minute])
    incidents = []
    for start, end in stretches:
        inside = [e for e in errors if start <= e["time"] < end + timedelta(minutes=1)]
        services = [e["service"] for e in inside]
        incidents.append({"start": start, "end": end, "errors": len(inside),
                          "service": max(services, key=services.count)})
    return max(incidents, key=lambda i: i["errors"], default=None)
== why
`threshold` and `gap` are judgement calls with a cost on each side. A low threshold turns background noise into incidents and people stop reading the report. A high one misses a slow failure. A small gap splits one outage into three, and a large gap glues two unrelated problems together. That's why they're parameters with defaults and not numbers buried in the code.
@end

@milestone Write the report
Write `report(text)`, which returns a short piece of text, 12 lines at most:

- when the incident was (start and end as `HH:MM`, and say UTC)
- how many errors there were, and which service most of them came from
- the most common problems **during the incident**, grouped, each shown as its signature with its count
- the first `WARN` or `ERROR` from that service in the 10 minutes before the start, with its time and message, if there is one
- how many lines couldn't be read, written like `4 lines`

With no incident, say "No incident" and still report the unreadable lines. No tracebacks.
== tests
def night_log():
    rows = ["2026-03-14 02:04:00 WARN payments gateway slow: 2400ms", "2026-03-14 02:0"]
    for m in (10, 11, 12):
        for s in range(4):
            rows.append(f"2026-03-14 07:{m + 30}:{s:02d}+05:30 ERROR payments charge failed for order {m}{s}: gateway timeout")
            rows.append("    Traceback: ConnectTimeout")
    rows.append("2026-03-14 02:12:30 ERROR api upstream 502")
    rows.append("##corrupt##")
    return "\n".join(rows)

text = report(night_log())
check("says when, in UTC", "02:10" in text and "02:12" in text and "UTC" in text, True)
check("says which service and how many errors", "payments" in text and "13" in text, True)
check("groups the errors instead of listing them", "charge failed for order <n>: gateway timeout" in text, True)
check("points at the first warning", "02:04" in text and "gateway slow" in text, True)
check("admits how much it could not read", "2 lines" in text, True)
check("no tracebacks in a manager's report", "Traceback" in text, False)
check("fits on one screen", len(text.splitlines()) <= 12, True)
quiet = report("2026-03-14 02:00:00 INFO api all well")
check("a quiet night says so", "no incident" in quiet.lower(), True)
== hint
You've written every part already. `report` calls them and formats the result.
== hint
For the grouped problems, pass `top_errors` only the entries between the start and the end of the incident.
== hint
`f"{start:%H:%M}"` formats a datetime inside an f-string.
== solution
from datetime import datetime, timedelta, timezone
import re

SAMPLE = """\
2026-03-14 02:09:58 INFO  api       GET /events 200 31ms
2026-03-14T02:10:04Z error payments  charge failed for order 4812: gateway timeout
    Traceback: ConnectTimeout after 3000ms
2026-03-14 07:40:05+05:30 WARNING payments retry queue at 90%
2026-03-14 02:10:0
"""

LINE = re.compile(
    r"(\d{4}-\d\d-\d\d[ T]\d\d:\d\d:\d\d(?:Z|[+-]\d\d:\d\d)?)"
    r"\s+(\w+)\s+(\S+)\s+(.+)"
)
LEVELS = {"DEBUG": "DEBUG", "INFO": "INFO", "WARN": "WARN", "WARNING": "WARN", "ERROR": "ERROR"}

def parse_line(line):
    found = LINE.fullmatch(line.strip())
    if not found:
        return None
    stamp, level, service, message = found.groups()
    level = LEVELS.get(level.upper())
    if level is None:
        return None
    try:
        time = datetime.fromisoformat(stamp)
    except ValueError:
        return None
    if time.tzinfo:
        time = time.astimezone(timezone.utc).replace(tzinfo=None)
    return {"time": time, "level": level, "service": service, "message": message}

def parse_log(text):
    entries, bad = [], []
    last = None
    for number, line in enumerate(text.splitlines(), start=1):
        if not line.strip():
            continue
        if line[0] in " \t":
            if last:
                last["trace"].append(line.strip())
            else:
                bad.append((number, line))
            continue
        last = parse_line(line)
        if last:
            last["trace"] = []
            entries.append(last)
        else:
            bad.append((number, line))
    entries.sort(key=lambda e: e["time"])
    return entries, bad

def signature(message):
    message = re.sub(r"\b(?=[0-9a-f]*\d)[0-9a-f]{8,}\b", "<id>", message)
    return re.sub(r"(?<![A-Za-z\d])\d+(?:\.\d+)?", "<n>", message)

def top_errors(entries, limit=3):
    groups = {}
    for e in entries:
        if e["level"] != "ERROR":
            continue
        key = (e["service"], signature(e["message"]))
        if key not in groups:
            groups[key] = {"service": key[0], "signature": key[1], "count": 0,
                           "first": e["time"], "last": e["time"]}
        groups[key]["count"] += 1
        groups[key]["last"] = e["time"]
    ranked = sorted(groups.values(), key=lambda g: (-g["count"], g["first"]))
    return ranked[:limit]

def find_incident(entries, threshold=3, gap=2):
    errors = [e for e in entries if e["level"] == "ERROR"]
    per_minute = {}
    for e in errors:
        minute = e["time"].replace(second=0, microsecond=0)
        per_minute[minute] = per_minute.get(minute, 0) + 1
    stretches = []
    for minute in sorted(m for m, n in per_minute.items() if n >= threshold):
        if stretches and minute - stretches[-1][1] <= timedelta(minutes=gap + 1):
            stretches[-1][1] = minute
        else:
            stretches.append([minute, minute])
    incidents = []
    for start, end in stretches:
        inside = [e for e in errors if start <= e["time"] < end + timedelta(minutes=1)]
        services = [e["service"] for e in inside]
        incidents.append({"start": start, "end": end, "errors": len(inside),
                          "service": max(services, key=services.count)})
    return max(incidents, key=lambda i: i["errors"], default=None)

def report(text):
    entries, bad = parse_log(text)
    incident = find_incident(entries)
    lines = []
    if incident is None:
        lines.append("No incident found.")
    else:
        start, end = incident["start"], incident["end"]
        minutes = int((end - start).total_seconds() // 60) + 1
        lines.append(f"Incident on {start:%d %b %Y}, {start:%H:%M} to {end:%H:%M} UTC ({minutes} min)")
        lines.append(f"{incident['errors']} errors, most of them from {incident['service']}")
        inside = [e for e in entries if start <= e["time"] < end + timedelta(minutes=1)]
        lines.append("Most common problems:")
        for g in top_errors(inside):
            lines.append(f"  {g['count']} x {g['service']}: {g['signature']}")
        before = [e for e in entries
                  if e["service"] == incident["service"] and e["level"] in ("WARN", "ERROR")
                  and start - timedelta(minutes=10) <= e["time"] < start]
        if before:
            lines.append(f"First warning sign: {before[0]['time']:%H:%M}, {before[0]['message']}")
    lines.append(f"Read {len(entries)} entries. Could not read {len(bad)} lines.")
    return "\n".join(lines)

print(report(SAMPLE))
== why
The report leads with when and what, because that's what gets repeated in the meeting. The count of unreadable lines stays in: if half the log was junk, "13 errors" is a lower bound, and the reader needs to know that.
@end
