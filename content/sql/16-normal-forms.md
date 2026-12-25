---
title: Splitting tables, and when not to
goal: Find the repetition that leads to wrong answers, and split it away.
min: 28
---
A bakery sells to cafés and keeps everything in one table, one row per product on an order. It works for a week.

@predict sql Ravi's café gets a new phone number, and someone corrects the latest order
create table sheet(order_no integer, cafe text, phone text, product text, qty integer);
insert into sheet values
  (1, 'Ravi', '555-01', 'bun', 40),
  (1, 'Ravi', '555-01', 'loaf', 5),
  (2, 'Ravi', '555-01', 'bun', 30);
update sheet set phone = '555-99' where order_no = 2;
select distinct cafe, phone from sheet;
== options
Ravi | 555-99
Ravi | 555-01\nRavi | 555-99
Ravi | 555-01
== output
Ravi | 555-01
Ravi | 555-99
== why
The database now holds two phone numbers for one café and no way to tell which is right. Nothing was typed wrongly. The table stores one fact in three places, so the three can disagree.
@end

## Three ways repetition goes wrong

Each has a name.

- **Update anomaly.** One fact is stored on many rows, and an update reaches some of them.
- **Insert anomaly.** A new café signs up and hasn't ordered yet. There's nowhere to put its phone number without inventing an order.
- **Delete anomaly.** A café's only order is cancelled and deleted. Its phone number goes with it.

To fix these you have to say which column depends on which. **B depends on A** means that once you know A, there's only one possible B. It's written `A → B`, and it's called a **functional dependency**. Here `cafe → phone`: tell me the café and there's one phone number. `cafe → order_no` is false, because a café has many orders.

A dependency is a fact about the business, not about today's rows. If every café in the table happens to order buns, that doesn't make `cafe → product` true.

A **key** is a smallest set of columns that determines every other column. In the sheet, neither `order_no` nor `product` is enough alone, and the pair is.

@spot sql A library keeps one row per physical copy of a book. Which column will end up contradicting itself?
== code
create table copies(
  copy_id integer primary key,  ~~ the key itself
  shelf text,  ~~ each copy sits on its own shelf, so this depends on the copy
  isbn text,  ~~ which book this copy is, a fact about the copy
  bought_on text,  ~~ different for each copy
  author_birth_year integer  --!!
);
== why
`author_birth_year` depends on the author, who depends on the `isbn`. Ten copies of one book store the year ten times, and ten more for each other book by that author. It belongs in a table of authors.
@end

## The normal forms

A **normal form** is a named test a table passes. Each one removes one kind of repetition.

@rule The tests, in order. Each assumes the ones above it
| Form | A table passes when | Breaks it |
|---|---|---|
| 1NF | each cell holds one value | `toppings = 'nuts,honey'` |
| 2NF | no non-key column depends on only **part** of a key | key (order, product), with the order date |
| 3NF | no non-key column depends on another non-key column | `cafe → phone` in an orders table |
| BCNF | whatever determines another column is a key, or contains one | `tutor → subject`, where tutor isn't a key |

"Non-key column" means a column that isn't part of any key.
@end

@walk sql The order sheet, split until it passes
Watch the dependencies. Each one that fails a test becomes its own table, with the left side of the arrow as its key.
== step
| row sheet: order_no | day | cafe | phone | product | list_price | qty | price_paid
The key is `(order_no, product)`. Every cell holds one value, so it passes 1NF.
== step
| row Breaks 2NF: order_no → day, cafe | product → list_price
`day` and `cafe` depend on `order_no` alone, which is part of the key. `list_price` depends on `product` alone, the other part.
== step
| row sheet: split into the three below
| row lines: order_no | product | qty | price_paid
| row orders: order_no | day | cafe | phone
| row products: product | list_price
Each dependency moves out, and its left side stays behind in `lines` as the link back. `qty` and `price_paid` need both halves of the key, so they stay.
== step
| ask: Which column in these three tables still depends on a non-key column? :: phone in orders | list_price in products | price_paid in lines
Now test 3NF, table by table.
== step
| row orders: order_no | day | cafe
| row cafes: cafe | phone
In `orders`, `order_no → cafe → phone`. The phone is a fact about the café, so it gets a `cafes` table. All four tables now pass.
== step
| row lines: order_no | product | qty | price_paid
`price_paid` looks like a copy of `list_price`, and it isn't one. The list price is what the bun costs today. The price paid is what this order was charged, and it must not change when the list price does. A price at the time of sale is a different fact.
@end

BCNF differs from 3NF in rare cases where keys overlap. Say each student has one tutor per subject, and each tutor teaches exactly one subject, in a table `(student, subject, tutor)`. The key is `(student, subject)`. `tutor → subject` passes 3NF because `subject` is part of a key, but it repeats the tutor's subject for every student. BCNF splits off `(tutor, subject)`.

@sort Which is the first test each table fails?
== buckets
1NF
2NF
3NF
passes all three
== items
3 staff(id, name, department, department_floor) | `department → department_floor`, and neither is a key.
2 enrolment(student_id, course_id, grade, course_title), key (student_id, course_id) | The title depends on `course_id` alone.
1 contacts(id, name, phones), where phones holds '555-1, 555-2' | Two values in one cell.
4 seat_sale(show_id, seat, price_paid), key (show_id, seat) | The price needs both parts of the key.
2 like(user_id, post_id, username), key (user_id, post_id) | The name depends on `user_id` alone.
3 car(plate, model, maker), where each model has one maker | `plate → model → maker`.
== why
Ask of every non-key column: what do I need to know to fix its value? The answer should be the whole key and nothing else.
@end

@code sql Split the sheet
The four new tables exist and are empty. Fill them from `sheet` with `insert into ... select`. Order matters, because of the foreign keys.
== seed
create table sheet(order_no integer, day text, cafe text, phone text, product text, list_price integer, qty integer, price_paid integer);
insert into sheet values
(1,'2026-03-01','Ravi','555-01','bun',20,40,18),
(1,'2026-03-01','Ravi','555-01','loaf',60,5,60),
(2,'2026-03-02','Mira','555-02','bun',20,10,20),
(3,'2026-03-04','Ravi','555-01','bun',20,30,19);
create table cafes(cafe text primary key, phone text not null);
create table products(product text primary key, list_price integer not null);
create table orders(order_no integer primary key, day text not null, cafe text not null references cafes(cafe));
create table lines(order_no integer not null references orders(order_no), product text not null references products(product), qty integer not null, price_paid integer not null, primary key (order_no, product));
== starter
insert into cafes
select cafe, phone from sheet;
== solution
insert into cafes select distinct cafe, phone from sheet;
insert into products select distinct product, list_price from sheet;
insert into orders select distinct order_no, day, cafe from sheet;
insert into lines select order_no, product, qty, price_paid from sheet;
== tests
select 'cafe', cafe, phone, null, null from cafes
union all select 'product', product, list_price, null, null from products
union all select 'order', order_no, day, cafe, null from orders
union all select 'line', order_no, product, qty, price_paid from lines;
== wrong
insert into cafes select distinct cafe, phone from sheet;
insert into products select distinct product, list_price from sheet;
insert into orders select distinct order_no, day, cafe from sheet;
insert into lines select s.order_no, s.product, s.qty, p.list_price from sheet s join products p on p.product = s.product;
== hint
The starter fails: Ravi appears three times and `cafe` is a primary key. Which word keeps one of each?
== hint
Fill `cafes` and `products` first, then `orders`, then `lines`.
== why
`distinct` collapses the repeats, which is safe only because they agreed. In real data they often don't: you'd get two rows for Ravi with two phones, the primary key would refuse, and you'd have to find out which is true. Joining to `products` for the price paid would rewrite history.
@end

## When to keep a copy anyway

Splitting means more joins when you read. Joins on indexed keys are cheap, so "more tables is slower" is a poor reason to leave a design that can contradict itself. Sometimes a measured, frequent, slow read does justify storing a copy, such as a `comment_count` on each post. That's **denormalisation**, and it needs a plan: which statement keeps the copy right, in which transaction, and how you'd rebuild it if it drifted.

@quiz A teammate wants to keep the café's phone on every order line: "joins are slow, and more tables will make it slower". What's the best reply?
- Agree, since one table is always fastest to read | It saves a join, and brings back the two phone numbers for one café.
+ A join on an indexed key is cheap. Split it, and add a copy only if a measured read turns out too slow | Right. Start with one truth, and denormalise with a plan when there's evidence.
- Refuse any copy under all circumstances | Some copies are worth it, when someone has measured and knows how the copy stays right.

@end

## Lists and loose data as JSON

A column can hold JSON text, the same format web programs send each other. In SQLite:

- `specs -> 'colour'` gives the value **as JSON**, so a string keeps its quotes.
- `specs ->> 'colour'` gives an ordinary SQL value: text without quotes, or a number.
- `json_each(specs, '$.ports')` turns an array into rows, with the item in a column named `value`. `$` means the whole document and `.ports` steps into it.

PostgreSQL has a `jsonb` type with the same two arrows, and `jsonb_array_elements` to unpack arrays.

@predict sql
select '{"colour": "red"}' -> 'colour', '{"colour": "red"}' ->> 'colour';
== options
"red" | red
red | red
red | "red"
== output
"red" | red
== why
One arrow keeps it JSON, which is what you want when you'll dig further into it. Two arrows give a value you can compare: `specs ->> 'colour' = 'red'` is true, while the one-arrow form compares `"red"` with `red` and isn't.
@end

@code sql How many gadgets have each port?
`specs` holds JSON such as `{"ports": ["usb", "hdmi"]}`. Some gadgets have no `ports` entry. Show each `port` and the number of gadgets that have it, sorted by port.
== seed
create table gadgets(id integer primary key, specs text);
insert into gadgets values (1,'{"ports":["usb","hdmi"]}'),(2,'{"ports":["usb"]}'),(3,'{"colour":"red"}'),(4,'{"ports":["audio","usb"]}');
== seed2
create table gadgets(id integer primary key, specs text);
insert into gadgets values (1,'{"ports":["sd"]}'),(2,'{"ports":["sd","hdmi"]}'),(3,'{"ports":[]}');
== starter
select specs ->> 'ports' as port, count(*)
from gadgets
group by port;
== solution
select j.value as port, count(*) as gadgets
from gadgets g, json_each(g.specs, '$.ports') as j
group by j.value
order by j.value;
== ordered
== wrong
select specs ->> '$.ports[0]' as port, count(*) from gadgets where port is not null group by port order by port;
== hint
`from gadgets g, json_each(g.specs, '$.ports') as j` gives one row per gadget per port.
== hint
Group by `j.value`.
== why
A gadget with no ports produces no rows from `json_each`, so it drops out, as in an inner join. Notice what you couldn't do here: nothing stops one gadget saying `usb` and another `USB`. A table `gadget_ports` with a foreign key to a list of ports could. JSON suits loose extras you only show. Anything you join on, filter by or need rules for should be columns and rows.
@end

@open A gym keeps one table: `visits(member_email, member_name, plan_name, plan_price, visited_at, trainer_names)`, where `trainer_names` is comma-separated text. Redesign it, and say which problem each change removes.
== model
Dependencies: `member_email → member_name, plan_name`, and `plan_name → plan_price`. So: `plans(plan_id, name unique, monthly_price)`, `members(member_id, email unique, name, plan_id)`, `visits(visit_id, member_id, visited_at)`, `trainers(trainer_id, name)` and a junction `visit_trainers(visit_id, trainer_id)` for the list. A member can now exist before visiting (insert anomaly), deleting visits keeps the member (delete anomaly), and a price changes in one row (update anomaly). One question to ask the gym: if a member paid a price that later changed, do we need what they paid? If so, that goes on a payments table, as its own fact. I'd also ask whether a member can change plan and whether the history matters.
== rubric
- Separate tables for plans, members and visits, linked by keys
- The trainer list becomes rows in a junction table
- Names at least one anomaly each change removes
- Notices that a price paid at the time is different from the current price
- Asks about something the description doesn't settle
@end

@ask
? Do I have to run these tests on every design?
If you start from "one table per kind of thing, one row per thing", you'll usually pass 3NF without trying. The tests are for finding what's wrong when a design feels off.
? Is a surrogate `id` enough to make a table pass 2NF?
A single-column key has no parts, so 2NF can't fail. The hidden problem doesn't go away: it shows up as a 3NF failure, or the old pair still needs a `unique` rule.
? Are there forms above BCNF?
There are 4NF and 5NF, about independent lists stored in one table. You'll meet them rarely, and a junction table per list avoids them.
@end

@card What does <code>A → B</code> mean? :: Once you know A, there's only one possible B.
@card What do 2NF and 3NF forbid? :: A non-key column that depends on part of a key (2NF), or on another non-key column (3NF).
@card Why is the price on an order line not a duplicate of the product's price? :: It's a different fact: what was charged then, which mustn't change when today's price does.
