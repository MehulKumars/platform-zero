---
title: Keys and constraints
goal: Design tables that refuse bad data, whoever sends it.
min: 20
v: 2
---
A cinema sells seats from a website, a phone app and a counter. Sooner or later one of the three has a bug. You can check for bad data in all three, or tell the database what bad data looks like, once.

@pic One gate for every program
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="14" width="120" height="36" rx="7"/><text x="70" y="37">website</text>
  <rect class="box" x="10" y="64" width="120" height="36" rx="7"/><text x="70" y="87">phone app</text>
  <rect class="box" x="10" y="114" width="120" height="36" rx="7"/><text x="70" y="137">counter</text>
  <path d="M132 32L228 68M132 82H228M132 132L228 96"/>
  <rect class="mark" x="230" y="50" width="100" height="64" rx="8"/><text x="280" y="87">rules</text>
  <path d="M332 82h12"/><path class="solid" d="M352 82l-10-6v12z"/>
  <rect class="main" x="354" y="50" width="96" height="64" rx="8"/><text x="402" y="87">tables</text>
</svg>
== alt
Three programs write, and every write passes the table's rules before it's stored.
@end

@predict sql The table says price must be more than 0. Which rows get in?
create table tickets(seat text, price integer check (price > 0));
insert or ignore into tickets values ('A1', 200), ('A2', -5), ('A3', null);
select seat from tickets;
== options
A1
A1\nA3
A1\nA2\nA3
== output
A1
A3
== why
`A3` has no price at all, and it got in. `or ignore` skips a row that breaks a rule, and it skipped only `A2`. For a NULL price, `price > 0` is unknown, and a `check` only rejects a row when its condition is false.
@end

## Rules on a column

A rule written into a table is a **constraint**. The database tests it on every insert and update, and a statement that breaks one fails.

@word ~constraint, constraints :: A rule written into a table, such as `price integer check (price >= 0)`, that every write must pass.

@anatomy sql Rules beside the columns
seat text not null,
price integer check (price >= 0),
unique (show_id, seat)
== part not null :: Required | NULL is refused.
== part check (price >= 0) :: Condition | Refused when false.
== part unique (show_id, seat) :: Pair | The two together can't repeat.
@end

@rule What each constraint refuses
| Constraint | Refuses a row when | NULL |
|---|---|---|
| `not null` | the column is NULL | refused |
| `unique` | another row has the same value | allowed, any number of times |
| `primary key` | another row has the same key | see below |
| `check (condition)` | the condition is **false** | passes, because unknown isn't false |
| `references t(id)` | no row of `t` has that `id` | passes |

`default value` refuses nothing. It fills the column when an insert leaves it out.
@end

`unique` lets NULL repeat because two unknown values aren't known to be equal. PostgreSQL does the same by default and also offers `unique nulls not distinct`.

### The key

A **primary key** is the column, or columns, that name a row. It should mean unique and never NULL, and in PostgreSQL it does.

SQLite has an old quirk: a primary key column can hold NULL unless it's `integer primary key`, the table is `strict` or `without rowid`, or you also write `not null`.

@walk sql Seven inserts against one table
The table that gets the rows. Watch which rule answers each time.
== code
create table booking(
  code text not null primary key,
  seat text not null,
  show_id integer not null references shows(id),
  price integer check (price >= 0),
  status text not null default 'held',
  unique (show_id, seat)
);
== step
| row Stored: none
Table `shows` holds one row, with `id` 1.
== step 2 3 5
| row Stored: K1 A1 show 1
`insert` 1: code `K1`, seat `A1`, show 1, price 200. Every rule passes, and `status` takes its default, `held`.
== step 7
| ask: Seat A1 again, this time for show 2, which doesn't exist. Which rule stops it? :: the foreign key | unique (show_id, seat) | none, it's stored
`insert` 2 asks for seat A1 again, for show 2 this time.
== step 4
`insert` 2 fails: `references shows(id)` finds no show 2.
== step 7
`insert` 3: code `K3`, seat `A1`, show 1. The pair (1, A1) is already stored, so `unique (show_id, seat)` refuses it.
== step 2
`insert` 4: code `K1`, seat `A2`. The code repeats, so the primary key refuses it.
== step 5
| row Stored: K1 A1 show 1 | K5 A2 show 1
`insert` 5: code `K5`, seat `A2`, price NULL. The `check` gets unknown and lets it through. If a price is required, the column needs `not null` as well.
== step 5
`insert` 6: price -1. The condition is false, so it's refused.
== step 6
`insert` 7: it writes `status` as NULL on purpose. A default only fills a column that's left out, and an explicit NULL hits `not null`.
@end

`unique (show_id, seat)` on its own line is a **composite** rule. Writing `unique` after `seat` would mean seat A1 could be sold once, ever.

@code sql Guard the bookings
Write `bookings` with `id` (an integer primary key), `seat` (text, required), `show_id` (required, must be a real show), and `price` (required, never negative). One seat can be sold only once **per show**.
== seed
create table shows(id integer primary key);
insert into shows values (1),(2);
== starter
create table bookings(
  id integer primary key,
  seat text,
  show_id integer,
  price integer
);
== solution
create table bookings(
  id integer primary key,
  seat text not null,
  show_id integer not null references shows(id),
  price integer not null check (price >= 0),
  unique (show_id, seat)
);
== tests
insert or ignore into bookings(seat, show_id, price) values ('A1',1,100), ('A1',1,100), ('A1',2,100), (null,1,5), ('A2',null,5), ('A3',1,-1), ('A4',1,null), ('A5',1,0);
select 'row', seat, show_id, price from bookings
union all select 'link', "table", "from", "to" from pragma_foreign_key_list('bookings');
== wrong
create table bookings(id integer primary key, seat text not null unique, show_id integer not null references shows(id), price integer not null check (price >= 0));
== wrong
create table bookings(id integer primary key, seat text not null, show_id integer not null references shows(id), price integer check (price >= 0), unique (show_id, seat));
== wrong
create table bookings(id integer primary key, seat text not null, show_id integer not null, price integer not null check (price >= 0), unique (show_id, seat));
== hint
Four words do most of the work: `not null`, `check`, `references`, `unique`.
== hint
`check` lets NULL through, so `price` needs `not null` too. The two-column rule goes on its own line: `unique (show_id, seat)`.
== why
The checks in your website run first and give friendly messages. The constraints run last and can't be skipped. Two buyers who both see a free seat can pass the website's check together, and only one of the inserts survives `unique`.
@end

## Rows that point at rows

A column declared with `references` is a **foreign key**: its value must match a key in another table, or be NULL.

SQLite checks them only after `pragma foreign_keys = on;` has been run on the connection. This site runs it for you. PostgreSQL always checks.

@pic What happens to these if the show goes?
<svg viewBox="0 0 460 160">
  <rect class="mark" x="20" y="54" width="130" height="44" rx="8"/><text x="85" y="81">show 1</text>
  <rect class="box" x="290" y="12" width="150" height="34" rx="7"/><text x="365" y="34">booking K1</text>
  <rect class="box" x="290" y="60" width="150" height="34" rx="7"/><text x="365" y="82">booking K5</text>
  <rect class="box" x="290" y="108" width="150" height="34" rx="7"/><text x="365" y="130">booking K7</text>
  <path d="M290 29L158 62M290 77H158M290 125L158 90"/>
  <path class="solid" d="M152 64l8.500-7.800 2.800 11.700zM152 77l10-6v12zM152 91.500l11.700-3 -4 11.200z"/>
</svg>
== alt
Three bookings point at one show. Deleting the show would leave them pointing at nothing.
@end

@rule What happens to the pointing rows when the pointed-at row is deleted
| Written after `references shows(id)` | Effect |
|---|---|
| nothing (`on delete no action`) | the delete fails if rows still point there at the end of the statement |
| `on delete restrict` | the delete fails at once, and the check can't be postponed |
| `on delete cascade` | the pointing rows are deleted too |
| `on delete set null` | their foreign key becomes NULL, so the column must allow NULL |
@end

@sort Choose what should happen when the first thing is deleted
== buckets
cascade
set null
refuse the delete
== items
1 A shopping basket, and the lines inside it | A line without its basket means nothing.
3 A customer, and their paid invoices | Accounts must survive. Deleting them silently would be a disaster.
2 A staff member, and the support tickets assigned to them | The ticket still needs doing. It becomes unassigned.
1 A playlist, and its list of which songs are in it | The entries go. The songs themselves stay.
3 A product, and past order lines that sold it | History would have holes. Keep the product and mark it as no longer sold.
2 A folder colour label, and the folders that wear it | The folders stay and lose the label.
== why
Ask what the child row means without its parent. Nothing: cascade. Still something: set null. Something you must not lose the context of: refuse. `cascade` on every key is how one delete empties half a database.
@end

## Which column is the key

A **natural key** is something the world already uses, such as an email address. A **surrogate key** is a number the database makes up, usually `id`.

Natural values change more often than people expect, and every row pointing at them must change too. A common choice is a surrogate primary key, plus `unique` on the natural value.

### Three shapes of link

- **One to many.** A show has many bookings. The "many" side holds the foreign key.
- **Many to many.** A film has many actors and an actor is in many films. You add a **junction table** with one row per pair.
- **One to one.** A user and their passport. Put a foreign key on one side and make it `unique`.

@pic Many to many, through a third table
<svg viewBox="0 0 460 120">
  <rect class="main" x="10" y="30" width="120" height="44" rx="8"/><text x="70" y="57">films</text>
  <path d="M132 52H166"/>
  <rect class="mark" x="166" y="30" width="128" height="44" rx="8"/><text x="230" y="57">roles</text>
  <path d="M294 52H328"/>
  <rect class="main" x="330" y="30" width="120" height="44" rx="8"/><text x="390" y="57">actors</text>
  <text class="soft" x="230" y="104">one row per film and actor</text>
</svg>
== alt
The roles table sits between films and actors, and each of its rows names one film and one actor.
@end

@quiz Each employee may have at most one parking space, and each space belongs to at most one employee. Which design says that?
- `spaces(id, employee_id references employees(id))` | This lets one employee hold many spaces, which is one to many.
+ `spaces(id, employee_id unique references employees(id))` | `unique` stops a second space for the same person, and each space row has room for only one. It can be NULL for a free space.
- A junction table `parking(employee_id, space_id)` keyed by both columns | A key on the pair only stops the same pair twice. That's many to many.

@end

@code sql Recipes and ingredients
`recipes` and `ingredients` exist. Create `lines`, which says how many `grams` of an ingredient a recipe uses, with columns `recipe_id`, `ingredient_id`, `grams`. All three are required, grams is above 0, and a recipe lists each ingredient once. Deleting a recipe deletes its lines. Deleting an ingredient that's in use must fail.
== seed
create table recipes(id integer primary key, name text);
create table ingredients(id integer primary key, name text);
insert into recipes values (1,'Dosa'),(2,'Kheer');
insert into ingredients values (1,'Rice'),(2,'Milk'),(3,'Lentils');
== starter
create table lines(
  recipe_id integer references recipes(id),
  ingredient_id integer references ingredients(id),
  grams integer
);
== solution
create table lines(
  recipe_id integer not null references recipes(id) on delete cascade,
  ingredient_id integer not null references ingredients(id),
  grams integer not null check (grams > 0),
  primary key (recipe_id, ingredient_id)
);
== tests
insert or ignore into lines values (1,1,200), (1,3,100), (2,1,50), (2,2,500), (1,1,999), (null,2,5), (2,null,5), (2,3,null), (2,3,0);
delete from recipes where id = 1;
select 'row', recipe_id, ingredient_id, grams from lines
union all select 'link', "table", case when on_delete in ('NO ACTION','RESTRICT') then 'keep' else on_delete end, "from" from pragma_foreign_key_list('lines');
== wrong
create table lines(recipe_id integer references recipes(id) on delete cascade, ingredient_id integer references ingredients(id), grams integer not null check (grams > 0), primary key (recipe_id, ingredient_id));
== wrong
create table lines(recipe_id integer not null references recipes(id) on delete cascade, ingredient_id integer not null references ingredients(id) on delete cascade, grams integer not null check (grams > 0), primary key (recipe_id, ingredient_id));
== wrong
create table lines(recipe_id integer not null references recipes(id) on delete cascade, ingredient_id integer not null references ingredients(id), grams integer not null check (grams > 0), unique (recipe_id), unique (ingredient_id));
== hint
The key of a junction table is the pair: `primary key (recipe_id, ingredient_id)`.
== hint
Only `recipe_id` gets `on delete cascade`. And in SQLite this kind of primary key doesn't refuse NULL, so write `not null` yourself.
== why
The junction table is an ordinary table, and `grams` shows why it's useful: the amount belongs to the pair, not to the recipe or to the ingredient.
@end

## Changing a table later

`alter table` changes a table that already holds rows: `add column`, `rename column`, `drop column`, `rename to`.

Existing rows must satisfy whatever you add. So `add column phone text` works, and `add column phone text not null` fails, because old rows have nothing to put there.

@pic Tightening in three steps
<svg viewBox="0 0 460 110">
  <rect class="box" x="8" y="20" width="136" height="48" rx="8"/><text x="76" y="49">add column</text>
  <path d="M146 44h8"/><path class="solid" d="M162 44l-9-6v12z"/>
  <rect class="box" x="162" y="20" width="136" height="48" rx="8"/><text x="230" y="49">fill it in</text>
  <path d="M300 44h8"/><path class="solid" d="M316 44l-9-6v12z"/>
  <rect class="mark" x="316" y="20" width="136" height="48" rx="8"/><text x="384" y="49">tighten rule</text>
  <text class="soft" x="230" y="98">or give the new column a default</text>
</svg>
== alt
Add the column without the rule, fill it with update, then add the rule.
@end

PostgreSQL can add and remove constraints freely. SQLite can do much less, and larger changes there mean creating a new table and copying the rows across.

### A design nobody can fool

@code sql A clinic that can't be fooled
`patients` and `doctors` exist. Create `appointments` with these columns: `id` (integer primary key), `patient_id`, `doctor_id`, `slot` (text), `status` (text), `fee` (integer). Everything is required. Every `patient_id` and `doctor_id` must be real. A doctor has one appointment per slot. `status` is `booked`, `done` or `cancelled`, and is `booked` when not given. `fee` is never negative. A patient with appointments can't be deleted. The hidden test tries to sneak bad rows in.
== seed
create table patients(id integer primary key, name text not null);
create table doctors(id integer primary key, name text not null);
insert into patients values (1,'Asha'),(2,'Vikram');
insert into doctors values (1,'Dr Sen'),(2,'Dr Ali');
== starter
create table appointments(
  id integer primary key,
  patient_id integer,
  doctor_id integer,
  slot text unique,
  status text check (status in ('booked', 'done', 'cancelled')),
  fee integer check (fee >= 0)
);
== solution
create table appointments(
  id integer primary key,
  patient_id integer not null references patients(id),
  doctor_id integer not null references doctors(id),
  slot text not null,
  status text not null default 'booked' check (status in ('booked', 'done', 'cancelled')),
  fee integer not null check (fee >= 0),
  unique (doctor_id, slot)
);
== tests
insert or ignore into appointments(id, patient_id, doctor_id, slot, fee) values (1,1,1,'09:00',300), (2,2,2,'09:00',300), (3,2,1,'09:00',300), (4,null,1,'10:00',300), (5,1,null,'10:00',300), (6,1,1,null,300), (7,1,1,'11:00',null), (8,1,1,'12:00',-1), (9,1,1,'13:00',0);
insert or ignore into appointments values (10,1,1,'14:00',null,5), (11,1,1,'15:00','maybe',5), (12,1,1,'16:00','done',5);
select 'row', id, status, fee from appointments
union all select 'link', "table", case when on_delete in ('NO ACTION','RESTRICT') then 'keep' else on_delete end, "from" from pragma_foreign_key_list('appointments');
== wrong
create table appointments(id integer primary key, patient_id integer not null references patients(id), doctor_id integer not null references doctors(id), slot text not null unique, status text not null default 'booked' check (status in ('booked','done','cancelled')), fee integer not null check (fee >= 0));
== wrong
create table appointments(id integer primary key, patient_id integer not null references patients(id), doctor_id integer not null references doctors(id), slot text not null, status text default 'booked' check (status in ('booked','done','cancelled')), fee integer not null check (fee >= 0), unique (doctor_id, slot));
== wrong
create table appointments(id integer primary key, patient_id integer not null references patients(id) on delete cascade, doctor_id integer not null references doctors(id), slot text not null, status text not null default 'booked' check (status in ('booked','done','cancelled')), fee integer not null check (fee >= 0), unique (doctor_id, slot));
== hint
Go through the columns one at a time and ask: can it be NULL, can it be anything, can it repeat?
== hint
`status text not null default 'booked' check (...)`. The `check` alone would let a NULL status in.
== hint
The one-per-slot rule is about two columns: `unique (doctor_id, slot)`.
== why
Notice how often `not null` sits beside another rule. A `check`, a `unique` and a `references` all let NULL through, so "required" is always its own decision.
@end

@deep Rules that look at other rows or tables
A `check` can only look at the row being written. "No two bookings for one room may overlap" needs to compare rows. PostgreSQL has exclusion constraints for that. In SQLite you'd write a trigger, a piece of SQL the database runs on each insert or update, or check in your program, which takes care.

A foreign key column isn't indexed by itself. Deleting a show makes the database search `booking` for rows that point at it, so you usually index `show_id`. Indexes are three lessons on.
@end

@ask
? Why not validate in the app only? The messages are nicer.
Do both. The app explains the problem to a person. The database catches the script someone ran by hand, the second program, and the two buyers who clicked together.
? Numbers or UUIDs for surrogate keys?
Numbers are small and quick, and they show how many rows you have. UUIDs are long random-looking values that any machine can create without asking the database, and they reveal less.
? Can a foreign key point at something that isn't the primary key?
Yes, at any column or set of columns with a unique constraint.
@end

@card What does a <code>check</code> do when its condition is unknown (NULL)? :: It lets the row in. Add <code>not null</code> if the value is required.
@card How is a many-to-many link stored? :: In a junction table with one row per pair, keyed by both foreign keys.
@card <code>unique (show_id, seat)</code> against <code>unique</code> on each column? :: The first refuses a repeated pair. The second refuses any repeated seat or show at all.
