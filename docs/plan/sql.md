# SQL

**For:** anyone. Assumes nothing: not programming, not databases.
**By the end:** design tables that reject bad data; answer any question with joins, grouping, subqueries and windows by working out each stage; change data safely with transactions; say why a query is slow and fix it; solve interview problems from rules.
**What was wrong:**
- `select` opens with a query before saying what a table is, why data lives in tables, or what a type is.
- NULL is one paragraph. No truth table, so `NOT IN`, `CHECK` and outer joins look like magic.
- The logical order in `select` omits joins, grouping, HAVING and DISTINCT. `joins` never builds a result row by row.
- No teaching of subqueries, EXISTS, set operations, writes (INSERT, UPDATE, DELETE), keys or normal forms.
- `ctes`, `windows` and `indexes` give one trick each: no frames, recursion steps, isolation levels or B-tree.

**Compared with:** [SQLBolt](https://sqlbolt.com/) (starts with what a database is; insert, update, delete, alter). [CS50 SQL](https://cs50.harvard.edu/sql/) (relating, designing, writing, viewing, optimising, scaling). [pgexercises](https://pgexercises.com/) (modifying, dates, strings, recursion). [LeetCode SQL 50](https://leetcode.com/studyplan/top-sql-50/) (subqueries, string functions). [Select Star SQL](https://selectstarsql.com/) (one real dataset throughout). [Use The Index, Luke](https://use-the-index-luke.com/sql/table-of-contents) (index anatomy, joins, pagination, write cost).

**Writer notes:** `sql` blocks run sql.js 1.17 (SQLite 3.54.1), foreign keys on, one connection. Tested 25 Dec 2026: RIGHT/FULL JOIN, NULLS LAST, FILTER, windows with ROWS/RANGE/GROUPS, RETURNING, upsert, UPDATE FROM, JSON `->` and `->>`, STRICT, savepoints work. No ANY/ALL, LATERAL, ROLLUP, DISTINCT ON, materialized views, GRANT. The checker compares row values of the last result, not column names; `== ordered` for order; `== seed2` defeats typed answers; `== tests` runs a query afterwards (use it for writes, and for plans with a fixed index name). Plans show as flat lines. Every PostgreSQL difference goes in prose.

## Units
1. One table | from "what is a table" to shaped results | tables, select, where, nulls, expressions
2. Many rows, many tables | summaries and joins | aggregate, joins, more-joins
3. Queries inside queries | steps, trees and windows | subqueries, ctes, recursion, windows, window-frames
4. Changing and designing | writes, rules, structure, concurrency | writes, schema, normal-forms, transactions
5. Speed and proof | indexes, plans, hard problems | indexes, query-plans, problems, retention

## Lessons

### 01 tables (new) Data lives in tables
- **Goal:** describe what a row, column, type and key are, and make a table.
- **Needs:** nothing.
- **Teach:** a database is a program that stores data and answers questions. Table: named columns, rows with one value per column; rows have no order. One row is one thing. Primary key names a row. Why not one spreadsheet or file: repetition, contradictions, two writers. `create table`, `insert`. Storage classes: NULL, INTEGER, REAL, TEXT, BLOB; dates are text `YYYY-MM-DD` in SQLite. Declared type gives affinity, so `'abc'` goes into an integer column unless the table is STRICT; PostgreSQL refuses. SQL is declarative: say what, not how. `;`, quotes for text.
- **Why it's like this:** the relational model (Codd, 1970) separates what you ask from how data is stored, so storage can change without rewriting questions.
- **Walk through:** turn a messy bike rental note into a table.
- **People get wrong:** row order is meaningful; types are always enforced; money as REAL.
- **Practise:** `@quiz` what one row means; `@sort` pick types; `@predict sql` `typeof`; `@code sql` create and insert; final design a table from a paragraph with a key and STRICT.
- **Sources:** https://www.sqlite.org/datatype3.html, https://sqlbolt.com/

### 02 select (rewrite) Asking a table a question
- **Goal:** choose columns, sort, and limit.
- **Needs:** tables.
- **Teach:** `select list from t`, `*`, aliases with `as`, `distinct` applies to the whole row. `order by` one or more keys, each asc or desc; without it order is not promised. `limit n offset m`. Full logical order, introduced once and reused: from and joins, where, group by, having, select (with windows), distinct, order by, limit. It is a model; the engine may work differently with the same answer. Comments, case.
- **Why it's like this:** English word order is written; meaning flows from the source.
- **Walk through:** one query stage by stage with the table after each.
- **People get wrong:** rows come in insert order; `limit` without order gives "top"; distinct acts on one column.
- **Practise:** `@predict sql`; `@fill sql`; `@order sql` clauses; `@code sql` two sort keys; final third page of five with a tie-breaker.
- **Sources:** https://www.sqlite.org/lang_select.html

### 03 where (new) Keeping some rows
- **Goal:** write conditions that keep exactly the right rows.
- **Needs:** select.
- **Teach:** evaluated once per row; kept only if true. `= <> < <= > >=`; `and`, `or`, `not`; precedence not, and, or, so bracket. `between` includes both ends; `in`; `like` with `%` and `_` (ignores ASCII case in SQLite, not in PostgreSQL, which has `ilike`). Text compare is by character: `'10' < '9'` is true; `'a' = 'A'` false. Half-open date ranges. Single quotes for text, double for names.
- **Why it's like this:** filter early, one row at a time, so indexes can help later.
- **Walk through:** `a or b and c` on four rows.
- **People get wrong:** `city = 'Pune' or 'Delhi'`; using a select alias in where (SQLite allows it, PostgreSQL does not; repeat the expression).
- **Practise:** `@predict sql` text compare; `@spot sql` missing brackets; `@code sql` ranges; `@code sql` patterns; final a four-rule eligibility filter checked on seed2 edges.
- **Sources:** https://www.sqlite.org/datatype3.html

### 04 nulls (new) NULL and three truths
- **Goal:** predict any condition that involves unknowns.
- **Needs:** where.
- **Teach:** NULL means no value. Arithmetic and comparison with it give NULL. Truth table: `null and false` = false, `null or true` = true, others with null stay null; `not null` is null. where, join and having keep only true. `is null`, `is not null`, `is distinct from`. `coalesce`, `nullif`. `not in` a list containing NULL never returns true; `x in ()` is false. NULLs group together and are one value for distinct and union, but are distinct in unique constraints. Sort first ascending in SQLite, last in PostgreSQL.
- **Why it's like this:** if two ages are unknown, we cannot know they are equal. Critics call the logic confusing; it is the standard.
- **Walk through:** `3 not in (1, 2, null)` expanded into `and`s.
- **People get wrong:** `= null`; NULL equals empty text or zero; `x <> 'a'` includes NULLs.
- **Practise:** `@predict sql` truth table; `@quiz` missing rows; `@code sql` phones; `@fill sql` coalesce and nullif; final fix a `not in` report.
- **Sources:** https://www.sqlite.org/nulls.html

### 05 expressions (new) Working out new values
- **Goal:** compute, convert and label values.
- **Needs:** nulls.
- **Teach:** integer division truncates toward zero (`-7/2` = -3); `%`; divide by zero is NULL in SQLite, error in PostgreSQL; `round`; `||` joins text; `'5' + 3` is 8, `'abc' + 1` is 1 in SQLite; `cast`; `length`, `substr` (from 1), `trim`, `replace`, `upper`, `instr`; `date`, `strftime`, `julianday`; adding a month to 31 Jan gives 3 Mar in SQLite; `case` checks in order, no else gives NULL. Store money as minor units. Unit checkpoint.
- **Why it's like this:** `+` is only arithmetic and `||` only joining, so the operator says the intent.
- **Walk through:** clean a phone number step by step.
- **People get wrong:** `5/2` is 2.5; `case` picks the best match; float equality.
- **Practise:** `@predict sql`; `@fill sql` case; `@code sql` clean names; `@code sql` ages or durations; final a mixed one-table report (where, null, case, order).
- **Sources:** https://www.sqlite.org/datatype3.html, https://www.sqlite.org/lang_select.html

### 06 aggregate (rewrite) Counting and grouping
- **Goal:** turn rows into one line per group.
- **Needs:** nulls, expressions.
- **Teach:** `count(*)` counts rows, others skip NULL; `count(distinct x)`; over no rows count is 0, `sum/avg/min/max` NULL (`total` gives 0, SQLite). No group by with an aggregate gives exactly one row; group by on an empty table gives none. Grouping step by step; multiple keys; select only keys or aggregates (SQLite picks an arbitrary row for bare columns, special case for one min/max; PostgreSQL refuses unless the key is a primary key). `where` before, `having` after. Conditional aggregation and `filter`.
- **Why it's like this:** a group has many values of other columns, so there is no single one to show.
- **Walk through:** draw the piles for orders by city.
- **People get wrong:** `avg` counts NULL as 0; aggregate in where; missing zero groups.
- **Practise:** keep the predict and two builds; add `@order` clauses; `@spot` bare column; final share per city with `filter`.
- **Sources:** https://www.sqlite.org/lang_select.html

### 07 joins (rewrite) Joins, one pair at a time
- **Goal:** work out any inner or left join by hand.
- **Needs:** aggregate, keys from tables.
- **Teach:** step 1 every pair (cross product); step 2 keep pairs where `on` is true; step 3 for left join add each unmatched left row padded with NULL; then where. So a right-table condition in `on` keeps left rows; in `where` removes them. Aliases, `using`. NULL keys never match. Several joins run left to right. Engines use indexes, not real pairs. One-to-many multiplies rows.
- **Why it's like this:** facts are stored once and reassembled when asked.
- **Walk through:** 3 customers, 3 orders, all nine pairs; then `on` versus `where`.
- **People get wrong:** join looks up one match; left join keeps everything despite where; `count(*)` after left join.
- **Practise:** `@predict sql` row counts; `@code sql` matches; keep order count build; `@spot sql` where kills left join; final three-table report with zero rows.
- **Sources:** https://www.sqlite.org/lang_select.html

### 08 more-joins (new) Self, full, anti and fan-out
- **Goal:** choose the right shape and avoid double counting.
- **Needs:** joins.
- **Teach:** self join (manager, pairs with `a.id < b.id`); right and full; `using` with full uses coalesce; cross join for grids, then left join facts to show empty days; non-equality joins on ranges; semi-join and anti-join (`left join ... is null` on a non-null column); fan-out: aggregate before joining. Algorithms (nested loop, hash, merge) belong to `query-plans`.
- **Why it's like this:** one rule (pairs plus condition) covers all of them.
- **Walk through:** payments times items, row by row.
- **People get wrong:** `distinct` fixes sums; self pairs counted twice.
- **Practise:** keep never-ordered, fan-out quiz and build; add `@code sql` self join; `@code sql` calendar; final reconcile two lists with full join.
- **Sources:** https://www.sqlite.org/lang_select.html

### 09 subqueries (new) Subqueries, EXISTS and sets
- **Goal:** use a query inside a query, and combine results.
- **Needs:** more-joins, nulls.
- **Teach:** scalar (no row gives NULL; more than one errors in PostgreSQL, SQLite takes the first), list with `in`, table in `from`, correlated (conceptually once per outer row). `exists` asks only whether a row appears; `not exists` is NULL-safe. "For all" as `not exists` of a counterexample. `union` removes duplicates, `union all` does not, `intersect`, `except`; same column count; order by at the end. SQLite evaluates set operators left to right; PostgreSQL binds intersect first. No ANY/ALL in SQLite.
- **Why it's like this:** a result is itself a table, so it can go where a table goes.
- **Walk through:** correlated "above own city average" for three rows.
- **People get wrong:** `in` versus `exists` with NULL; `union` for stacking totals loses duplicates.
- **Practise:** `@predict sql`; `@code sql` scalar; `@code sql` not exists; `@code sql` except; final customers who bought every product.
- **Sources:** https://www.sqlite.org/lang_select.html

### 10 ctes (rewrite) Building in steps, and views
- **Goal:** break a question into named steps and say what each row means.
- **Needs:** subqueries.
- **Teach:** `with a as (...), b as (...)`; later steps use earlier; scope is one statement; method: write one row's meaning first; debug by selecting from a step. A view is a saved query, rerun each time; PostgreSQL materialized views store results (not here). CTEs may be merged or materialised by the engine. Latest row per group by max and join back, with ties.
- **Why it's like this:** nested queries read inside out; names read top down.
- **Walk through:** above-average reps in three steps.
- **People get wrong:** a CTE is a stored table; a view is faster.
- **Practise:** keep two builds and view quiz; add `@order sql` steps; `@code sql` create view; final four-step funnel.
- **Sources:** https://www.sqlite.org/lang_with.html

### 11 recursion (new) Recursive queries
- **Goal:** walk a tree or graph.
- **Needs:** ctes.
- **Teach:** algorithm: run the first part into a queue; take one row, add it to the result, run the second part seeing only that row, queue outputs; stop when empty. `union` drops rows already queued, `union all` does not. Depth and path columns; series and calendars; cycles need a visited path or depth limit; `limit`. No aggregates or windows in the recursive part. PostgreSQL needs the word `recursive` and works in whole batches.
- **Why it's like this:** a join reaches a fixed number of levels; trees have any number.
- **Walk through:** queue table for a four person chart.
- **People get wrong:** the recursive part sees the whole result; forgetting a stop.
- **Practise:** `@predict sql`; `@fill sql` series; `@code sql` subtree with depth; `@code sql` breadcrumb path; final shortest route in a graph with cycles.
- **Sources:** https://www.sqlite.org/lang_with.html

### 12 windows (rewrite) Window functions and ranking
- **Goal:** rank and compare without collapsing rows.
- **Needs:** ctes, aggregate.
- **Teach:** `over (partition by ... order by ...)`; computed after where, group by and having, allowed only in select and order by, so filter in an outer step. `row_number`, `rank`, `dense_rank` on ties; make `row_number` deterministic; `ntile`; `lag`, `lead` with default; named `window`; window over an aggregate. Top N per group.
- **Why it's like this:** group by loses the rows; self joins to get them back were slow and long.
- **Walk through:** number six orders in two cities.
- **People get wrong:** window in where; rank for "one row each"; partition is group by.
- **Practise:** keep top two and growth builds; add `@predict sql` three ranks; `@fill sql` partition; final second highest distinct value per group.
- **Sources:** https://www.sqlite.org/windowfunctions.html

### 13 window-frames (new) Frames and running totals
- **Goal:** choose exactly which rows each calculation sees.
- **Needs:** windows.
- **Teach:** default with order by: `range between unbounded preceding and current row`, which includes all peers, so tied rows share a total; without order by the whole partition. `rows` counts rows, `range` uses values, `groups` counts peer groups. `last_value` surprise. Moving average counts rows, not days, so fill gaps first. Unit checkpoint: mixed set.
- **Why it's like this:** tied rows have no order between them, so the default treats them alike.
- **Walk through:** days 1, 1, 2: range gives 15, 15, 16; rows gives 10, 15, 16.
- **People get wrong:** running total on non-unique order; seven rows equals seven days.
- **Practise:** `@predict sql` both frames; `@code sql` running balance; `@code sql` moving average with a calendar; `@fill sql` fix `last_value`; final mixed: top product per month and its share of running revenue.
- **Sources:** https://www.sqlite.org/windowfunctions.html

### 14 writes (new) Insert, update, delete
- **Goal:** change exactly the rows you mean.
- **Needs:** where, subqueries.
- **Teach:** insert with column list, many rows, from select; defaults. Update expressions all see old values; `update from`; delete; no where means every row. Check with select first; `returning`; changes count; upsert `on conflict (key) do update set x = excluded.x` (`where true` needed after insert-select in SQLite). Soft delete and its cost.
- **Why it's like this:** statements act on sets and either fully apply or fail.
- **Walk through:** swap two columns; an upsert hitting and missing.
- **People get wrong:** assignments run in order; delete then insert equals update.
- **Practise:** `@predict sql` swap; `@spot sql` missing where; `@code sql` update with tests; `@code sql` upsert stock; final merge an import file safely.
- **Sources:** https://www.sqlite.org/lang_upsert.html (writer must open)

### 15 schema (rewrite) Keys and constraints
- **Goal:** make bad data impossible.
- **Needs:** writes, joins.
- **Teach:** `not null`, `unique` (several NULLs allowed), `primary key` (SQLite quirk: allows NULL unless INTEGER PRIMARY KEY, STRICT or not null), `check` passes on true or NULL, `default`, composite keys, foreign keys (pragma on in SQLite), actions: no action, restrict, cascade, set null. Natural versus surrogate keys. One-to-many, many-to-many via a junction table, one-to-one. `alter table`.
- **Why it's like this:** every program writing data passes the database; app checks can be skipped or raced.
- **Walk through:** seven inserts against one definition.
- **People get wrong:** check blocks NULL; unique seat alone; cascade everywhere.
- **Practise:** keep bookings build; add `@predict sql` check with NULL; `@sort` delete actions; `@code sql` many-to-many; final schema for a clinic with hidden bad inserts.
- **Sources:** https://www.sqlite.org/lang_createtable.html, https://www.postgresql.org/docs/current/ddl-constraints.html

### 16 normal-forms (new) Splitting tables, and when not to
- **Goal:** find repetition that causes wrong answers and split it.
- **Needs:** schema.
- **Teach:** update, insert, delete anomalies. Functional dependency: knowing A fixes B. 1NF one value per cell; 2NF no column depends on part of a key; 3NF no column depends on a non-key; BCNF: every determinant is a key. Price at sale is a new fact. Denormalise only with a plan. JSON columns: `->` gives JSON, `->>` SQL value, `json_each`; good for loose attributes, bad for things you join or constrain. Unit note: checkpoint design.
- **Why it's like this:** one fact in one place cannot disagree with itself.
- **Walk through:** one order sheet to 3NF.
- **People get wrong:** more tables is slower so avoid; lists as comma text.
- **Practise:** `@spot sql` dependency; `@sort` which form breaks; `@code sql` split with insert-select; `@code sql` `json_each`; final `@open` design review.
- **Sources:** https://cs50.harvard.edu/sql/, https://www.sqlite.org/json1.html

### 17 transactions (new) Transactions and isolation
- **Goal:** say what overlapping transactions can see and break.
- **Needs:** writes, schema.
- **Teach:** ACID in plain words; `begin`, `commit`, `rollback`, savepoints; autocommit. Anomalies with two-column timelines: dirty read, non-repeatable read, phantom, lost update, write skew. PostgreSQL: read uncommitted acts as read committed (default, snapshot per statement); repeatable read (one snapshot, no phantoms there); serializable; errors 40001, retry all. SQLite: one writer, serializable between connections, `begin immediate`, a connection sees its own writes. Deadlock. Guarded single-statement updates.
- **Why it's like this:** running one at a time is correct but slow; levels trade safety for concurrency.
- **Walk through:** two doctors both going off call.
- **People get wrong:** transaction means no interference; rollback undoes sent emails.
- **Practise:** keep rollback predict and ticket quiz; `@order` timeline; `@sort` anomalies; `@code sql` transfer with savepoint; final choose a fix for write skew. Note: one connection here, so timelines are drawn, not run.
- **Sources:** https://www.postgresql.org/docs/current/transaction-iso.html, https://www.sqlite.org/isolation.html

### 18 indexes (rewrite) How an index finds a row
- **Goal:** design an index for a given query.
- **Needs:** where, schema.
- **Teach:** scan cost. B-tree: sorted pages, root to leaf, a few steps for millions; leaves allow ranges. SQLite table is a b-tree by rowid; index holds columns plus rowid, so two searches. Composite: leftmost prefix; equality columns first, then one range or the sort. Covering. Function or leading `%` defeats order; expression and partial indexes. Low selectivity. Write and space cost; unique creates one.
- **Why it's like this:** sorted data allows halving (branching) instead of reading all.
- **Walk through:** search a three level tree for one key, then a range.
- **People get wrong:** index on (a, b) helps b alone (SQLite may sometimes skip-scan after analyze; do not rely); index everything.
- **Practise:** keep the predict, build and quizzes; add `@predict sql` covering versus not; `@order` lookup steps; final two queries served by the fewest indexes.
- **Sources:** https://www.sqlite.org/queryplanner.html, https://use-the-index-luke.com/sql/table-of-contents

### 19 query-plans (new) Reading plans and optimising
- **Goal:** read a plan, change one thing and confirm it.
- **Needs:** indexes, joins, subqueries.
- **Teach:** `explain query plan`: SCAN versus SEARCH, index named, COVERING, TEMP B-TREE for order, group, distinct; join lines are nested loops, outer first; correlated subquery. PostgreSQL: cost units, estimated versus actual rows, loops multiply, Seq, Index, Index Only, Bitmap scans; nested loop, hash, merge; `analyze` runs the statement. Method: measure, read, change one thing. Keyset pagination with row values beats offset. N+1.
- **Why it's like this:** the planner chooses from statistics, so the same SQL can run differently.
- **Walk through:** one join before and after an index.
- **People get wrong:** plan cost is milliseconds; small test tables predict large ones.
- **Practise:** `@predict sql` plans; `@fill sql` sargable rewrite; `@code sql` index checked by plan test; `@code sql` keyset page; final fix a slow report with two problems.
- **Sources:** https://www.sqlite.org/eqp.html, https://www.postgresql.org/docs/current/using-explain.html

### 20 problems (new) Patterns for hard questions
- **Goal:** recognise and solve the standard interview shapes.
- **Needs:** window-frames, recursion.
- **Teach:** method: row meaning, keys, ties, NULLs, empty groups, test edge data. Top N per group; gaps and islands (day number minus row_number after distinct; convert dates with julianday); sessions (lag, flag, running sum); running totals; median; consecutive events; overlapping intervals (`a.start < b.end and b.start < a.end`); pivot with conditional aggregation.
- **Why it's like this:** most hard questions are two or three earlier rules stacked.
- **Walk through:** streaks with duplicate days; sessions with a 30 minute gap.
- **People get wrong:** skipping distinct; ignoring ties.
- **Practise:** keep the streak build (from `windows`); `@code sql` sessions; `@code sql` median; `@code sql` overlapping bookings; final peak concurrent users.
- **Sources:** https://leetcode.com/studyplan/top-sql-50/

### 21 retention (deepen) Terminus: monthly retention
- **Goal:** build a retention table from raw events.
- **Needs:** joins, ctes, window-frames.
- **Teach:** add: months from real timestamps (`strftime`, month arithmetic as year*12+month), time zone choice, cohorts with no activity need a calendar cross join to show 0, incomplete latest month.
- **Why it's like this:** counting people, not events, over equal ages makes cohorts comparable.
- **Walk through:** six events by hand.
- **People get wrong:** dividing by the previous month; missing zero cells.
- **Practise:** keep three steps and the `@open`; add a step with dates and empty cells.
- **Sources:** https://www.sqlite.org/windowfunctions.html
