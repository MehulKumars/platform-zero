---
title: Data that gets read as code
goal: Keep what people type apart from your queries and commands.
min: 28
needs: sec/threat-model, sql/select, api/express
---
Toolshed, a neighbourhood tool library, has a box where staff look up a member by name. The server builds the query by gluing text together:

```js
const sql = "select name from members where name = '" + typed + "'";
```

Someone types `x' or '1'='1` into the box. Here is the query that reaches the database.

@predict sql Which rows come back?
create table members(name text, staff integer);
insert into members values ('Asha', 0), ('Ben', 0), ('Carla', 1);

select name from members where name = 'x' or '1'='1' order by name;
== options
Asha\nBen\nCarla
x' or '1'='1
(no rows)
== output
Asha
Ben
Carla
== why
The database never saw "a name that somebody typed". It saw a condition with two halves. `name = 'x'` is false for everyone, but `'1'='1'` is true for everyone, and `or` needs only one of them. The quote mark in the typed text closed your string early, and everything after it was read as SQL.
@end

This is **injection**. An **interpreter** is a program that reads text and does what it says: a database reading SQL, a shell reading a command line, a browser reading HTML. You build that text by joining your code to somebody else's data. The interpreter gets one string, and it has no way to tell which characters you wrote.

Test these things only on programs you own, or have written permission to test. Everything here runs against your own preview.

## Keeping the two apart

A database library can take the query and the values separately. You write `?` where a value goes, and hand the value over on its own. The `?` is called a **placeholder**, and filling it is called **binding** a value. A query built this way is **parameterised**.

@walk js The same search with O'Brien, glued and then bound
== code
const typed = "O'Brien";
const glued = "select name from members where name = '" + typed + "'";
const bound = db.prepare('select name from members where name = ?');
bound.all(typed);
== step 1
| typed = O'Brien
An ordinary surname. It happens to hold a quote mark, which is also how SQL starts and ends a string.
== step 2
| glued = select name from members where name = 'O'Brien'
| ask: Where does the database think the string ends? :: after the O | after Brien | at the end of the line
The string starts at the first quote and ends at the next one, so it is `'O'`. What follows, `Brien'`, isn't valid SQL, and the query fails. This input is innocent, and the query still breaks.
== step 3
| bound = select name from members where name = ?
The database reads and plans this query first. It now knows there is one comparison with one value still to come. Nothing that arrives later can add a condition.
== step 4
| value 1 = O'Brien
The value travels separately. It's compared with `name` character by character, quote and all. It is never read as SQL.
@end

@why Why parameters work and cleaning up text doesn't
An interpreter's ordinary input is one string, so the only thing separating your code from the data is punctuation inside that string. Every rule for quoting it has to match the interpreter's own rules exactly, in every version and setting.

Parameters give the database two channels instead, one for the query and one for values. The query's shape is fixed before any value is looked at. The cost is small: a placeholder can only stand where a value can stand, so some parts of a query need another method.
@end

So handle input in two separate steps. When it arrives, **validate** it: check the type, the length and, where you can, that it is one of the allowed values. When you use it, **parameterise** it, or encode it for the place it's going. Validation narrows what you accept. It doesn't stop injection, because `O'Brien` is a valid name with a quote in it.

@rule Keeping data out of your SQL
1. Every **value** goes in a placeholder.
2. A table name, a column name, `asc` and `desc` can't be placeholders. Pick them from a list **you** wrote, and use your word, never the caller's text.
3. In a `like` pattern, `%` means "any text" and `_` means "any one character", even inside a bound value. If the typed text should be matched as written, put `\` before each `%`, `_` and `\` in it, and add `escape '\'` after the pattern.
4. A value you read back from your own database is still data. Bind it again.
5. Give the program's database account only the rights it needs, so a mistake can reach less.
@end

@web api Search and sort the tool list
`GET /tools` searches tools by name and sorts them. Make it safe and correct:

- `q` is the search text. It must be a single string of at most 50 characters, otherwise answer `400`. `%` and `_` in it are ordinary characters.
- `sort` is `name` (the default) or `deposit`. `dir` is `asc` (the default) or `desc`. Anything else uses the default.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/tools', (req, res) => {
  const q = req.query.q ?? '';
  const sort = req.query.sort ?? 'name';
  const dir = req.query.dir ?? 'asc';

  const sql = `select id, name, deposit from tools
    where name like '%${q}%' order by ${sort} ${dir}`;
  res.json(db.prepare(sql).all());
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table tools (id integer primary key, name text not null, deposit integer not null);
  insert into tools values
    (1, 'Hammer drill', 40),
    (2, 'Carpenter''s saw', 10),
    (3, 'Ladder', 25),
    (4, '100% cotton dust sheet', 5);
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();
const SORTS = { name: 'name', deposit: 'deposit' };
const DIRS = { asc: 'asc', desc: 'desc' };

app.get('/tools', (req, res) => {
  const q = req.query.q ?? '';
  if (typeof q !== 'string' || q.length > 50) return res.status(400).json({ error: 'Bad search' });
  const sort = Object.hasOwn(SORTS, req.query.sort) ? SORTS[req.query.sort] : 'name';
  const dir = Object.hasOwn(DIRS, req.query.dir) ? DIRS[req.query.dir] : 'asc';

  const literal = q.replace(/[\\%_]/g, '\\$&');
  const sql = `select id, name, deposit from tools
    where name like ? escape '\\' order by ${sort} ${dir}`;
  res.json(db.prepare(sql).all(`%${literal}%`));
});

app.listen(3000);
== wrong server.js | binding the search text and leaving the sort words open
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/tools', (req, res) => {
  const q = req.query.q ?? '';
  if (typeof q !== 'string' || q.length > 50) return res.status(400).json({ error: 'Bad search' });
  const sort = req.query.sort ?? 'name';
  const dir = req.query.dir ?? 'asc';
  const literal = q.replace(/[\\%_]/g, '\\$&');
  res.json(db.prepare(`select id, name, deposit from tools where name like ? escape '\\' order by ${sort} ${dir}`).all(`%${literal}%`));
});

app.listen(3000);
== wrong server.js | binding the value but forgetting that % and _ are wildcards
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/tools', (req, res) => {
  const q = req.query.q ?? '';
  if (typeof q !== 'string' || q.length > 50) return res.status(400).json({ error: 'Bad search' });
  const sort = req.query.sort === 'deposit' ? 'deposit' : 'name';
  const dir = req.query.dir === 'desc' ? 'desc' : 'asc';
  res.json(db.prepare(`select id, name, deposit from tools where name like ? order by ${sort} ${dir}`).all(`%${q}%`));
});

app.listen(3000);
== tests
const get = (params) => api.get('/tools?' + new URLSearchParams(params));
const ids = async (params) => (await get(params)).data.map((t) => t.id);

test('searching by part of a name works', async () => {
  expect(await ids({ q: 'ladd' })).toEqual([3]);
});
test('an apostrophe is ordinary text', async () => {
  const r = await get({ q: "Carpenter's" });
  expect(r.status).toBe(200);
  expect(r.data.map((t) => t.id)).toEqual([2]);
});
test('text that looks like SQL matches nothing', async () => {
  expect(await ids({ q: "x' or '1'='1" })).toEqual([]);
});
test('% and _ are searched for as written', async () => {
  expect(await ids({ q: '%' })).toEqual([4]);
  expect(await ids({ q: '_' })).toEqual([]);
});
test('sorting by deposit works in both directions', async () => {
  expect(await ids({ sort: 'deposit' })).toEqual([4, 2, 3, 1]);
  expect(await ids({ sort: 'deposit', dir: 'desc' })).toEqual([1, 3, 2, 4]);
});
test('other sort words fall back to the defaults', async () => {
  for (const params of [{ sort: 'id' }, { sort: 'constructor' }, { dir: 'sideways' }]) {
    expect(await ids(params)).toEqual([4, 2, 1, 3]);
  }
});
test('a search that is too long or sent twice gets 400', async () => {
  expect((await get({ q: 'a'.repeat(51) })).status).toBe(400);
  expect((await api.get('/tools?q=a&q=b')).status).toBe(400);
});
== hint
The search value goes in a `?`. The sort column and direction can't, so choose each from words written in your code.
== hint
`req.query.sort === 'deposit' ? 'deposit' : 'name'` can only ever produce one of your two words.
== hint
`q.replace(/[\\%_]/g, '\\$&')` puts a backslash before the three special characters. In a JavaScript string, write the SQL part as `escape '\\'` so the database receives one backslash.
== why
Three different tools for three kinds of thing: a placeholder for the value, your own words for the parts of the query, and escaping only for the wildcards, which are a rule of `like` and not of SQL strings. The length and type check is validation. It's worth having, and it isn't what stops injection.
@end

## Data that waited in your database

Saving a value safely doesn't make it safe for later. Binding stores `O'Brien` exactly as typed, quote included. If some other code glues that stored name into a query next week, the same thing happens, only now the person who typed it is long gone. This is called **second-order injection**.

Query helpers can reopen the hole too. Many libraries that hide SQL also offer a "raw" call for when you need your own. In Prisma, for example, `$queryRaw` with a template literal binds the values, and `$queryRawUnsafe` with a glued string doesn't.

@web api The history page
Members choose their own display name. The history page reads an old loans ledger that stores borrowers by name. Fix the query so every name, however odd, shows only its own loans.
== file server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/members', (req, res) => {
  const name = String(req.body?.name ?? '').slice(0, 40);
  const r = db.prepare('insert into members (name) values (?)').run(name);
  res.status(201).json({ id: Number(r.lastInsertRowid), name });
});

app.get('/members/:id/history', (req, res) => {
  const member = db.prepare('select name from members where id = ?').get(req.params.id);
  if (!member) return res.status(404).json({ error: 'No such member' });

  // The name is from our own database.
  const loans = db.prepare(`select tool from ledger where borrower = '${member.name}' order by tool`).all();
  res.json(loans.map((l) => l.tool));
});

app.listen(3000);
== lock db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table members (id integer primary key, name text not null);
  create table ledger (borrower text not null, tool text not null);
  insert into members values (1, 'Asha'), (2, 'Sean O''Neil');
  insert into ledger values ('Asha', 'Ladder'), ('Sean O''Neil', 'Hedge trimmer'), ('Sean O''Neil', 'Wheelbarrow');
`);
== solve server.js
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/members', (req, res) => {
  const name = String(req.body?.name ?? '').slice(0, 40);
  const r = db.prepare('insert into members (name) values (?)').run(name);
  res.status(201).json({ id: Number(r.lastInsertRowid), name });
});

app.get('/members/:id/history', (req, res) => {
  const member = db.prepare('select name from members where id = ?').get(req.params.id);
  if (!member) return res.status(404).json({ error: 'No such member' });

  const loans = db.prepare('select tool from ledger where borrower = ? order by tool').all(member.name);
  res.json(loans.map((l) => l.tool));
});

app.listen(3000);
== wrong server.js | stripping quotes from new names, which leaves old rows broken and renames people
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/members', (req, res) => {
  const name = String(req.body?.name ?? '').replaceAll("'", '').slice(0, 40);
  const r = db.prepare('insert into members (name) values (?)').run(name);
  res.status(201).json({ id: Number(r.lastInsertRowid), name });
});

app.get('/members/:id/history', (req, res) => {
  const member = db.prepare('select name from members where id = ?').get(req.params.id);
  if (!member) return res.status(404).json({ error: 'No such member' });
  const loans = db.prepare(`select tool from ledger where borrower = '${member.name}' order by tool`).all();
  res.json(loans.map((l) => l.tool));
});

app.listen(3000);
== tests
const loansOf = (id) => api.get(`/members/${id}/history`);

test('an ordinary history still works', async () => {
  expect((await loansOf(1)).data).toEqual(['Ladder']);
});
test('a name with an apostrophe works', async () => {
  const r = await loansOf(2);
  expect(r.status).toBe(200);
  expect(r.data).toEqual(['Hedge trimmer', 'Wheelbarrow']);
});
test('a name that looks like SQL shows only its own loans, which are none', async () => {
  const made = await api.post('/members', { name: "Bo' or '1'='1" });
  expect(made.data.name).toBe("Bo' or '1'='1");
  expect((await loansOf(made.data.id)).data).toEqual([]);
});
== hint
The insert is already safe. Look at the query that uses what was inserted.
== hint
`where borrower = ?`, with `member.name` passed to `.all(...)`.
== why
"It came from my database" says where a value was last, not who wrote it. The reliable rule needs no history: whenever any value goes into a query, bind it.
@end

@quiz A developer removes every quote mark from input, then runs `` `select * from loans where id = ${id}` ``. Is that safe?
- Yes, without quotes nobody can end a string | There's no string here to end. A number position needs no quote, so added words are read as SQL straight away.
- Yes, as long as the database account is read only | A read only account stops changes. It can still read other people's loans.
+ No, the value sits where SQL is read directly, so bind it | Right. Checking that `id` is a whole number is good too, and the placeholder is what protects the query.
@end

## Commands are another interpreter

Toolshed shrinks tool photos with a command line program called `resize`. There are two ways to start a program from Node. `exec` takes one string and gives it to a **shell**, the program that reads command lines. `execFile` takes the program's name and an array of **arguments**, and starts the program with no shell in between.

@walk js A file name in a command line, then in an array
== code
const file = 'saw.jpg; echo hello';
exec(`resize --width 200 ${file}`);
execFile('resize', ['--width', '200', '--', file]);
== step 1
| file = saw.jpg; echo hello
Somebody chose this as the name of their upload.
== step 2
| shell sees = resize --width 200 saw.jpg; echo hello
| ask: How many commands will the shell run? :: two | one | none, the space causes an error
To a shell, `;` ends one command and starts the next. It runs `resize`, then runs `echo hello`, which is whatever the uploader wanted to put there.
== step 3
| resize receives = --width | 200 | -- | saw.jpg; echo hello
No shell reads this. Each array item arrives as one argument, spaces and semicolon included. `resize` looks for a file with that odd name and doesn't find it.
@end

The best choice is often to run no program at all and call a library that does the job. When you must run one, use `execFile` with an array. Allow only the values you expect, written down as a list or a pattern called an **allowlist**. And remember that an argument starting with `-` is usually read as an **option**, a setting that changes what the program does. Many programs treat `--` as "no more options after this".

Don't try to escape shell text by hand. Shells differ, and the array removes the need. On Windows, `.bat` and `.cmd` files need a shell to run, so check what you're really starting.

@web api Resize without a shell
The preview can't start real programs, so `shell.js` only records what you ask for. Change `/thumbnails` to call `execFile` so that `resize` receives `--width`, the width, `--` and `photos/` plus the file name. Allow widths `200` and `800`. A file name is letters, digits, `_` or `-`, then `.jpg` or `.png`, and doesn't start with `-`. Refuse everything else with `400`.
== file server.js
import express from 'express';
import { exec, execFile } from './shell.js';

const app = express();
app.use(express.json());

app.post('/thumbnails', (req, res) => {
  const { file, width } = req.body ?? {};
  exec(`resize --width ${width} photos/${file}`);
  res.status(202).json({ queued: file });
});

app.listen(3000);
== lock shell.js
// A pretend child_process. Nothing runs. Each request is written down.
export const calls = [];

export function exec(command) {
  calls.push({ how: 'exec', command });
}

export function execFile(program, args = []) {
  calls.push({ how: 'execFile', program, args });
}
== solve server.js
import express from 'express';
import { execFile } from './shell.js';

const app = express();
app.use(express.json());

const WIDTHS = [200, 800];
const PHOTO = /^\w[\w-]*\.(jpg|png)$/;

app.post('/thumbnails', (req, res) => {
  const { file, width } = req.body ?? {};
  if (typeof file !== 'string' || !PHOTO.test(file) || !WIDTHS.includes(Number(width))) {
    return res.status(400).json({ error: 'Bad file or width' });
  }
  execFile('resize', ['--width', String(Number(width)), '--', `photos/${file}`]);
  res.status(202).json({ queued: file });
});

app.listen(3000);
== wrong server.js | using an argument array but accepting any value
import express from 'express';
import { execFile } from './shell.js';

const app = express();
app.use(express.json());

app.post('/thumbnails', (req, res) => {
  const { file, width } = req.body ?? {};
  execFile('resize', ['--width', String(width), '--', `photos/${file}`]);
  res.status(202).json({ queued: file });
});

app.listen(3000);
== wrong server.js | checking the values but still building a command string
import express from 'express';
import { exec } from './shell.js';

const app = express();
app.use(express.json());

app.post('/thumbnails', (req, res) => {
  const { file, width } = req.body ?? {};
  if (typeof file !== 'string' || !/^\w[\w-]*\.(jpg|png)$/.test(file) || ![200, 800].includes(Number(width))) return res.status(400).end();
  exec(`resize --width ${width} -- photos/${file}`);
  res.status(202).json({ queued: file });
});

app.listen(3000);
== tests
const send = (file, width = 200) => api.post('/thumbnails', { file, width });
const calls = () => load('shell.js').calls;

test('a normal photo is queued with execFile and separate arguments', async () => {
  expect((await send('hammer-drill.jpg')).status).toBe(202);
  expect(calls()).toEqual([{ how: 'execFile', program: 'resize', args: ['--width', '200', '--', 'photos/hammer-drill.jpg'] }]);
});
test('names with shell characters or spaces are refused', async () => {
  for (const name of ['saw.jpg; echo hello', 'my saw.jpg', '$(echo hi).png']) {
    expect((await send(name)).status, name).toBe(400);
  }
  expect(calls()).toEqual([]);
});
test('a name that starts with - is refused', async () => {
  expect((await send('--help.jpg')).status).toBe(400);
  expect(calls()).toEqual([]);
});
test('other widths are refused', async () => {
  expect((await send('saw.png', '200 -x')).status).toBe(400);
  expect((await send('saw.png', 5000)).status).toBe(400);
  expect(calls()).toEqual([]);
});
== hint
`execFile('resize', [ ... ])` takes each word as its own array item.
== hint
`/^\w[\w-]*\.(jpg|png)$/` starts with `\w`, so the first character can't be `-`.
== why
The array keeps the shell out, and the allowlist limits what reaches the program: without it, a value could still be an option, or a path you never meant. `--` is a third layer, for programs that support it.
@end

@spot js Staff search the loan log. No shell is involved. Which line still hands the visitor some control of the program?
== code
app.get('/staff/log', requireStaff, (req, res) => {  ~~ Only staff reach this route.
  const term = String(req.query.term ?? '').slice(0, 60);  ~~ A type and length check, which is fine as far as it goes.
  const file = 'logs/loans.log';  ~~ A fixed path written by the developer.
  execFile('grep', [term, file], (err, out) => res.type('text').send(out));  //!!
});
== why
`grep` is a program that prints the lines of a file that match a pattern. With no shell, `;` is harmless, but a `term` starting with `-` is read by `grep` as an option instead of the text to look for. Write `['--', term, file]`, so whatever follows `--` is treated as the pattern and the file.
@end

@sort What keeps each of these values out of the code?
== buckets
Placeholder
Pick from your own list
Item in an argument array
== items
1 The deposit limit typed into a filter | It's a value, so it can be bound.
2 The column the visitor clicked to sort by | A column name can't be a placeholder.
3 The photo name handed to a resizing program | Passed on its own, after `--`, and checked first.
1 A member's saved postcode, used in a report query | Stored values are bound like any other.
2 "Newest first" or "oldest first" | `asc` and `desc` are SQL words. Map the choice to yours.
3 The label text handed to a label printing program | One array item, never part of a command string.
== why
The question is always where the value is going. The same text needs a different treatment for SQL than for a program.
@end

The hard version of rule 2 is a filter screen, where the visitor picks the columns and comparisons themselves.

@code py A filter built from the visitor's choices
Write `build_filter(filters)`. Each filter is a tuple `(field, op, value)`. Return `(where, params)`.

- Fields: `name`, `branch`, `deposit`, written in SQL as `tools.name`, `tools.branch`, `tools.deposit`.
- Ops: `is` gives `tools.branch = ?`, `under` gives `tools.deposit < ?`, `contains` gives `tools.name like ? escape '\'`, with the value wrapped in `%` and any `%`, `_` or `\` in it preceded by `\`.
- Join the parts with `" and "`. No filters gives `"1 = 1"`.
- An unknown field or op raises `ValueError`.
== starter
def build_filter(filters):
    parts = []
    for field, op, value in filters:
        parts.append(f"{field} {op} '{value}'")
    return " and ".join(parts), []
== solution
FIELDS = {"name": "tools.name", "branch": "tools.branch", "deposit": "tools.deposit"}
OPS = {"is": "= ?", "under": "< ?", "contains": "like ? escape '\\'"}

def literal(text):
    for ch in ("\\", "%", "_"):
        text = text.replace(ch, "\\" + ch)
    return text

def build_filter(filters):
    parts = []
    params = []
    for field, op, value in filters:
        if field not in FIELDS or op not in OPS:
            raise ValueError("unknown filter")
        parts.append(f"{FIELDS[field]} {OPS[op]}")
        if op == "contains":
            value = f"%{literal(value)}%"
        params.append(value)
    return " and ".join(parts) or "1 = 1", params
== tests
def refused(filters):
    try:
        build_filter(filters)
    except ValueError:
        return True
    return False

check("no filters", build_filter([]), ("1 = 1", []))
check("one value is bound", build_filter([("branch", "is", "Eastside")]), ("tools.branch = ?", ["Eastside"]))
check("two filters", build_filter([("branch", "is", "O'Hare"), ("deposit", "under", 30)]), ("tools.branch = ? and tools.deposit < ?", ["O'Hare", 30]))
check("wildcards are escaped", build_filter([("name", "contains", "50%_a")]), ("tools.name like ? escape '\\'", ["%50\\%\\_a%"]))
check("a backslash is escaped once", build_filter([("name", "contains", "a\\b")])[1], ["%a\\\\b%"])
check("an unknown field is refused", refused([("1=1 --", "is", "x")]), True)
check("an unknown op is refused", refused([("name", "or", "x")]), True)
== wrong
FIELDS = ["name", "branch", "deposit"]
OPS = {"is": "= ?", "under": "< ?", "contains": "like ? escape '\\'"}

def build_filter(filters):
    parts = []
    params = []
    for field, op, value in filters:
        parts.append(f"tools.{field} {OPS[op]}")
        params.append(f"%{value}%" if op == "contains" else value)
    return " and ".join(parts) or "1 = 1", params
== hint
Two dictionaries, one from field to column and one from op to SQL, mean the returned text is made only of your own words.
== hint
Escape the backslash first. If you do it last, you also double the backslashes you added for `%` and `_`.
== why
The visitor's words are only used to look things up. Every character of the SQL comes from your two dictionaries, and every value goes in `params`. That stays true however many filters they add.
@end

@ask
? Do I still need validation if I use parameters everywhere?
Yes, for other reasons. A negative deposit or a ten megabyte name is bad data even when it can't become code. Validation protects meaning, parameters protect the query.
? Is injection still common?
It's fifth in the OWASP Top 10 for 2025, a list of the most serious kinds of weakness in web apps. That category also counts cross-site scripting, which is the next lesson.
? What about databases that don't use SQL?
The same mistake exists. If a visitor can send an object where you expected a string, and your query library treats object keys as operators, they've changed the query. Check types before you pass values on.
@end

@card Why does a placeholder stop SQL injection? :: The query and the values travel separately, so a value is never read as SQL.
@card How do you let a visitor choose a sort column? :: Look their choice up in your own list and use your word. A column name can't be a parameter.
@card What is second-order injection? :: A stored value is later glued into a query or command. Bind values wherever they come from.
@card How should you run a program with a visitor's value? :: No shell: <code>execFile</code> with an argument array, an allowlisted value, and <code>--</code> where the program supports it.
