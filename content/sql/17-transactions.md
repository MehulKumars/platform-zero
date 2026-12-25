---
title: Transactions and isolation
goal: Say what overlapping changes can see and break, and stop them breaking it.
min: 30
---
Asha sends Ben 100. That's one update to take it from Asha and another to give it to Ben. If the server loses power between them, the money is gone.

A **transaction** is a group of statements that counts as one. It starts with `begin` and ends with either `commit`, which keeps everything, or `rollback`, which throws everything away.

```sql
begin;
update accounts set balance = balance - 100 where id = 1;
update accounts set balance = balance + 100 where id = 2;
commit;
```

@predict sql
create table acc(owner text, bal integer);
insert into acc values ('Asha', 500), ('Ben', 100);
begin;
update acc set bal = bal - 100 where owner = 'Asha';
savepoint gift;
update acc set bal = bal + 100 where owner = 'Ben';
rollback to gift;
commit;
select owner, bal from acc;
== options
Asha | 500\nBen | 100
Asha | 400\nBen | 100
Asha | 400\nBen | 200
== output
Asha | 400
Ben | 100
== why
A **savepoint** is a marker inside a transaction. `rollback to gift` undid only what came after the marker, and the transaction stayed open. `commit` then kept the update before it, so 100 has vanished. A transaction keeps what you commit, whether or not it makes sense.
@end

Without `begin`, every statement is its own transaction and commits as soon as it finishes. That's called **autocommit**, and it's why your writes so far have stuck. It also means a single statement is already all or nothing.

@rule The four promises, known as ACID
| Letter | Promise | In plain words |
|---|---|---|
| Atomic | all or nothing | a crash or `rollback` leaves no half of it |
| Consistent | rules hold | constraints are still true after the commit |
| Isolated | transactions don't disturb each other | how strictly depends on a setting, below |
| Durable | committed stays committed | it survives a crash, with safe settings |
@end

After an error inside a transaction, SQLite undoes the failed statement and leaves the transaction open for you to decide. PostgreSQL refuses every further statement until you roll back. And no database can roll back what happened outside it. An email sent before the `rollback` stays sent, so send it after the `commit`.

@code sql Cancel one step, keep the rest
Write one committed transaction. Move 100 from account 1 to account 2 and log it in `moves`. Set a savepoint. Move 500 from account 1 to account 3 and log it, then cancel that second move by rolling back to the savepoint. Finally move 50 from account 1 to account 3, log it, and commit.
== seed
create table accounts(id integer primary key, balance integer not null check (balance >= 0));
insert into accounts values (1,1000),(2,0),(3,0);
create table moves(from_id integer, to_id integer, amount integer);
== starter
begin;
update accounts set balance = balance - 100 where id = 1;
update accounts set balance = balance + 100 where id = 2;
insert into moves values (1,2,100);

update accounts set balance = balance - 500 where id = 1;
update accounts set balance = balance + 500 where id = 3;
insert into moves values (1,3,500);

update accounts set balance = balance - 50 where id = 1;
update accounts set balance = balance + 50 where id = 3;
insert into moves values (1,3,50);
== solution
begin;
update accounts set balance = balance - 100 where id = 1;
update accounts set balance = balance + 100 where id = 2;
insert into moves values (1,2,100);
savepoint second;
update accounts set balance = balance - 500 where id = 1;
update accounts set balance = balance + 500 where id = 3;
insert into moves values (1,3,500);
rollback to second;
update accounts set balance = balance - 50 where id = 1;
update accounts set balance = balance + 50 where id = 3;
insert into moves values (1,3,50);
commit;
== tests
begin;
select 'account', id, balance from accounts
union all select 'move', to_id, amount from moves;
== wrong
begin;
update accounts set balance = balance - 100 where id = 1;
update accounts set balance = balance + 100 where id = 2;
insert into moves values (1,2,100);
savepoint second;
update accounts set balance = balance - 500 where id = 1;
update accounts set balance = balance + 500 where id = 3;
rollback to second;
insert into moves values (1,3,500);
update accounts set balance = balance - 50 where id = 1;
update accounts set balance = balance + 50 where id = 3;
insert into moves values (1,3,50);
commit;
== hint
`savepoint name;` goes right before the move that will be cancelled.
== hint
`rollback to name;` goes right after that move's log line. End with `commit;`.
== why
The balance and the log line of the cancelled move disappear together, because both came after the savepoint. The checker starts a new transaction before looking, which fails if yours is still open.
@end

## What goes wrong when two run at once

One at a time would always be correct, and slow. So databases run transactions side by side, and then these can happen. Read each timeline from the top.

| Name | Transaction A | Transaction B | The damage |
|---|---|---|---|
| Dirty read | | updates price to 120 | |
| | reads 120 | | |
| | | rolls back | A used a price that never existed |
| Non-repeatable read | reads price 100 | | |
| | | updates to 120, commits | |
| | reads 120 | | one row changed under A's feet |
| Phantom | counts 5 bookings | | |
| | | inserts one, commits | |
| | counts 6 | | new rows appeared in A's search |
| Lost update | reads stock 10 | reads stock 10 | |
| | writes 10 - 1 | writes 10 - 3 | one sale is overwritten |

There's a fifth, **write skew**: each transaction reads the same rows, then changes a *different* row, and together they break a rule that each one checked.

@sort Name each accident
== buckets
dirty read
non-repeatable read
phantom
lost update
== items
2 A report reads one account's balance twice and gets two answers, because a payment committed between the reads. | The same row, read twice, changed.
4 Two people add a like. Both read 41 and both write 42. | One write is based on a value that was already stale.
1 A page shows an order that the other transaction then rolls back. | It read uncommitted data.
3 A check for "any booking on Friday?" finds none, then finds one a moment later in the same transaction. | The row didn't exist before. The set of matching rows changed.
4 Two admins open the same profile form, and the second save wipes the first one's edit. | The same shape, with minutes between read and write.
== why
Ask what moved: an uncommitted value, one row between two reads, the set of rows matching a condition, or a write that buried another.
@end

@order sql Arrange the events into a non-repeatable read, with A as the transaction that's hurt
== lines
select 'A: begin';
select 'A: reads price, gets 100';
select 'B: updates price to 120 and commits';
select 'A: reads price, gets 120';
select 'A: commit';
== extra
select 'B: rolls back';
select 'A: updates price to 120';
== output
A: begin
A: reads price, gets 100
B: updates price to 120 and commits
A: reads price, gets 120
A: commit
== why
B must commit between A's two reads. If B rolled back and A had seen its value, that would be a dirty read.
@end

This site has one connection, so you can't run two transactions side by side here. The timelines are reasoning you do on paper, and the same reasoning you'd do at work.

## Isolation levels

An **isolation level** says which of these accidents a transaction is protected from. Stricter levels make more transactions wait or fail.

@rule PostgreSQL's levels
| Level | What a query sees | Still possible |
|---|---|---|
| read committed (the default) | whatever was committed when **that statement** began | non-repeatable read, phantom, lost update, write skew |
| repeatable read | one snapshot for the **whole transaction** | write skew |
| serializable | behaves as if transactions ran one after another | none, but a transaction may be rejected |

`read uncommitted` acts as read committed, so PostgreSQL never does a dirty read.
@end

A **snapshot** is the database as it was at one moment. In the two stricter levels, if PostgreSQL can't keep its promise it stops a transaction with error code `40001`, a serialization failure. Your program must catch that and run the **whole transaction again**, including the reads, because the decisions were made on old data.

SQLite is different. It lets only **one writer** at a time, and its transactions are serializable between connections. A connection does see its own uncommitted changes. A transaction that reads first and writes later can be refused with a "busy" error if someone else wrote in between, so start it with `begin immediate` when you know you'll write.

@walk text Two doctors both go off call
The rule: at least one doctor must be on call. Both transactions run in PostgreSQL at repeatable read.
== step
| row Table: Alice on | Bob on
Both doctors ask to leave at the same moment.
== step
| row Table: Alice on | Bob on
| row Alice's snapshot: 2 on call
| row Bob's snapshot: 2 on call
Each transaction counts who is on call. Both get 2, which is true.
== step
| ask: Each now updates only their own row. Will the database see a clash? :: No, they write different rows | Yes, both changed the on-call table
| row Alice writes: Alice off
| row Bob writes: Bob off
Each decides that 2 is more than 1, so leaving is fine, and updates their own row.
== step
| row Table: Alice off | Bob off
Both commit. No row was written twice, so nothing was flagged, and now nobody is on call. This is write skew.
== step
| row Table: Alice off | Bob on
At serializable, PostgreSQL notices that each transaction read what the other changed. One commits. The other gets error `40001`, runs again, counts 1 and is told to stay.
@end

## Fixes that fit in one statement

The lost update comes from reading into your program, doing sums there and writing back. Let the database do both at once, and put the check in `where`:

```sql
update tickets set stock = stock - 1 where id = 7 and stock > 0;
```

Then look at how many rows changed. One means you got a ticket, zero means there were none. In PostgreSQL, a second update on the same row waits for the first and then tests `where` again on the new value, even at read committed.

@code sql Reserve seats only if there are enough
`request` holds one request: an `event_id` and how many `seats`. Take the seats from `events.seats_left` only if **all** of them are available. Use one `update`, and add `returning id` so the caller knows it worked.
== seed
create table events(id integer primary key, seats_left integer not null);
insert into events values (1,2),(2,8);
create table request(event_id integer, seats integer);
insert into request values (1,3);
== seed2
create table events(id integer primary key, seats_left integer not null);
insert into events values (1,2),(2,8);
create table request(event_id integer, seats integer);
insert into request values (2,8);
== starter
update events set seats_left = seats_left - r.seats
from request as r
where events.id = r.event_id
returning id;
== solution
update events set seats_left = seats_left - r.seats
from request as r
where events.id = r.event_id and events.seats_left >= r.seats
returning id;
== tests
select id, seats_left from events order by id;
== wrong
update events set seats_left = max(seats_left - r.seats, 0) from request as r where events.id = r.event_id returning id;
== wrong
update events set seats_left = seats_left - r.seats from request as r where events.id = r.event_id and events.seats_left > r.seats returning id;
== hint
The condition belongs in the `where` of the update, beside the id match.
== hint
`and events.seats_left >= r.seats`. Equal is enough.
== why
The check and the change can't be separated, so no other request can slip between them.
@end

A guard only protects the rows the statement writes. For the doctors, the rule is about **other** rows. You need serializable with retries, or a lock that both must take. In PostgreSQL `select ... for update` locks the rows you read, so the second transaction waits.

@quiz Two requests run at read committed in PostgreSQL. Each counts the bookings for a meeting room at 3 pm, finds none, and inserts one. Which fix works?
- Put both statements inside `begin` and `commit` | They already may be. At read committed, neither sees the other's uncommitted row, so both count 0.
- Use repeatable read | Each gets a steady snapshot with no booking in it, and they insert different rows. Nothing clashes.
+ A unique constraint on (room, slot), and handle the error | The database itself refuses the second row, whatever the timing. It's the simplest fix when the rule can be written as a constraint.
+ Run both at serializable and retry on `40001` | One of the two is rejected and, on retry, sees the other's booking.
@end

Locks can also tangle. A holds row 1 and wants row 2, while B holds row 2 and wants row 1. That's a **deadlock**. PostgreSQL detects it and aborts one of them with an error, which you retry. Touching rows in the same order everywhere, such as lowest id first, prevents most deadlocks.

@quiz A transaction inserts an order, the program emails "your order is confirmed", and then the `commit` fails. What's true?
- The email is cancelled along with the order | The database knows nothing about your mail server. A sent email stays sent.
+ The customer has a confirmation for an order that doesn't exist | Right. Send it after `commit` succeeds. If it must not be forgotten, write a "to send" row inside the transaction and have another job send it.
- The order is kept, because the email already went out | A failed commit keeps nothing.

@end

@ask
? How long should a transaction be?
As short as you can make it. It holds locks, and in SQLite blocks every other writer. Never wait for a person or a slow network call in the middle of one.
? Should everything just run at serializable?
Many teams could. You must write the retry loop, and busy rows cause more rejections. Constraints and guarded updates cover most cases at the default level.
? Does `commit` fail?
It can, for example with a serialization failure or a lost connection. Treat the work as done only after `commit` returns without an error.
@end

@card What does a transaction guarantee about a crash halfway? :: None of its changes remain. It's all or nothing.
@card What is write skew? :: Two transactions read the same rows, change different ones, and together break a rule each had checked.
@card How do you sell the last ticket safely in one statement? :: <code>update ... set stock = stock - 1 where id = ? and stock &gt; 0</code>, then check that one row changed.
@card What should a program do on error 40001? :: Run the whole transaction again from the start, reads included.
