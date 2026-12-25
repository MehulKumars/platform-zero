# System design

**For:** someone who has built a small web app with a database. They should know HTTP, SQL basics and how to read short Python (needs: `work/http`, `sql/select`, `sql/joins`).
**By the end:** turn a one-line request into requirements and numbers; size a system and name what breaks first; choose caching, indexing, replication and partitioning with their costs; say exactly what a system promises when a network or machine fails; design retries, queues and payments that survive duplicates; present and defend a full design.
**What was wrong:** about 160 words a lesson. `databases` covers indexes, replicas, shards and five kinds of store in one go. CAP is one loose sentence in an `@ask` of `databases`; consistency, consensus, transactions, observability, security and cost are missing. `estimation` gives no latency numbers and no worked method. `reliability` has no SLO or retry budget. `realtime-search` crams three topics. There are no worked designs except one food order review.
**Compared with:** [System Design Primer](https://github.com/donnemartin/system-design-primer) (DNS, L4/L7 load balancing, cache update patterns, latency table, back pressure). [ByteByteGo's interview course](https://bytebytego.com/courses/system-design-interview/scale-from-zero-to-millions-of-users) (estimation, rate limiter, ID generator, web crawler, autocomplete, object storage, payments, metrics). [Hello Interview](https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction) (contention, multi-step processes, large blobs, long tasks, about 35 problems). [MIT 6.5840](https://pdos.csail.mit.edu/6.824/schedule.html) (Raft, linearizability, transactions, Spanner, memcache). [Google SRE book](https://sre.google/sre-book/table-of-contents/) (overload, cascades, SLOs).

## Notes for writers
- Versions checked 25 December 2026: PostgreSQL 19, Kafka 4.4, OWASP Top 10:2025.
- Besides docs/authoring.md, the parser also has `@walk` (step through working), `@viz` (Python drawing with `scripts/draw.py`: `graph` with fixed positions, `grid`, `plot`, `spans`, `queue`), `@rule`, `@why` and `@deep`. Use them for the visuals.
- Design missions (`src/sims/design.ts`): `first-crowd` in `scaling`, `sensor-flood` in `sharding`, `ticket-rush` in `queues`, `short-links` in `design-links`, `never-down` in `design-payments`. Say in the lesson that the simulator's capacities are teaching assumptions: app server 500 req/s, replica 3,000 reads/s, shard 1,000 writes/s, worker 400 jobs/s.
- `@sim ring` goes in `consistent-hashing`, `@sim bucket` in `rate-limiting`.

## Units
1. Think in numbers | how to work a design, and what things cost | method, estimation, one-server
2. Serving reads | spread load and keep copies close | scaling, caching, cache-failures, storage-cdn
3. Keeping data | find it, copy it, split it | databases, replication, sharding, consistent-hashing
4. What is promised | consistency, agreement, transactions | consistency, consensus, transactions
5. Work that waits | queues, repeats and limits | queues, delivery, rate-limiting
6. Staying up and safe | failure, signals, attackers | reliability, observability, security
7. Two building blocks | search and live updates | search, realtime-search
8. Full designs | the method on real problems | design-links, design-chat, design-feed, design-files, design-rides, design-payments, design-metrics, design-scheduler, design-review

## Lessons

### 01 method (new) From a sentence to a design
- **Goal:** Run a design from a vague request to stated trade-offs.
- **Needs:** nothing from this course.
- **Teach:** The order: (1) functional requirements, pick 2 or 3; (2) quality requirements with numbers: latency percentile, availability, how stale, what must never be lost; (3) estimate; (4) API: operations with inputs, outputs, errors; (5) data: entities, who reads by what key; (6) simplest design that meets (1); (7) walk one request through it; (8) find the first thing that breaks at the numbers, change that one thing; (9) say what each change costs. Every box must answer to a requirement. Interview: agree scope aloud, leave time for depth. Real work: write a short design doc with non-goals, options rejected and why, rollout and failure cases.
- **Why it's like this:** Requirements decide which trade-offs are acceptable, so choosing tools first hides the decision. The same feature designed for "may lose one" and "never lose" differs completely.
- **Walk through:** "Let users share notes": questions, answers, API of three calls, first diagram.
- **People get wrong:** naming products before requirements; designing for huge scale nobody asked for; silent assumptions; listing boxes without walking a request.
- **Practise:** `@quiz` first question to ask; `@sort` functional or quality requirement; `@open` write requirements and non-goals for a "typing" indicator (keep the current one); `@spot` in an API the call that can't page or can't be retried; `@chat` interviewer changes a requirement mid-way and the learner says what changes.
- **Sources:** https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction https://bytebytego.com/courses/system-design-interview/scale-from-zero-to-millions-of-users

### 02 estimation (rewrite) Estimating, number by number
- **Goal:** Estimate traffic, storage, bandwidth, memory and money from stated assumptions.
- **Needs:** method.
- **Teach:** A day is 86,400 s (round to 100,000 in your head, which gives answers about 14% low). Average rate = actions per day / 86,400. Peak = average times a stated factor (assume 2 to 5, or concentrate the day's traffic into its busy hours). Read:write ratio. Storage = items/day x bytes x days x copies, plus indexes. Bandwidth = rate x size, bytes to bits x8. Cache memory = hot items x size. Little's law: items in flight = arrival rate x time each spends (2,000 req/s x 0.2 s = 400 concurrent). Units: KB, MB, GB, TB, PB by thousands. Money: see napkin-math prices (vCPU about $25 a month, blob storage about $0.02 per GB a month, internet egress about $0.10 per GB); label them as approximate, late 2026.
- **Why it's like this:** The aim is to tell designs apart, so a factor of 2 rarely matters and a factor of 100 always does.
- **Walk through:** 10M daily users, 50 views and 0.2 uploads of 2 MB: about 5,800 views/s average, 17,400 at 3x, 23 uploads/s average, 1,460 TB a year before copies. Then egress cost of those views at 200 KB each.
- **People get wrong:** sizing storage by peak; bits for bytes; forgetting replicas; false precision.
- **Practise:** `@fill py` requests per day to per second; `@code py` the current envelope function; `@code py` cache size from a hot set; `@code py` Little's law to size a connection pool; `@quiz` which conclusion follows; `@open` estimate a chat app with assumptions written out.
- **Sources:** https://github.com/sirupsen/napkin-math

### 03 one-server (new) One machine and its limits
- **Goal:** Predict which resource a single server runs out of first, and what waiting does to latency.
- **Needs:** estimation.
- **Teach:** Resources: CPU, memory, disk, network, plus limited handles (connections, threads, file descriptors). Latency ladder (order of magnitude): memory read 100 ns; same-zone round trip 0.1 ms; SSD random read 0.1 ms; cross-zone 0.5 ms; database query about 0.5 ms; blob store read 50 to 100 ms; disk seek 10 ms; cross-continent round trip 100 to 180 ms. Latency and throughput differ. Percentiles: p50, p99; averages hide tails. A page making 50 calls hits at least one p99-slow call with probability 1 - 0.99^50, about 39%. In a single queue with random arrivals (M/M/1), response time = service time / (1 - utilisation): 2x at 50%, 10x at 90%, 20x at 95%. Order of moves: measure, remove work, make work cheaper, bigger machine, more machines.
- **Why it's like this:** Queues form because arrivals bunch; near full use there is no spare time to drain them. Distance has a physical floor, set by signal speed.
- **Walk through:** A request doing 3 sequential queries against 3 parallel ones. `@viz` plot of response time against load.
- **People get wrong:** 95% utilisation is efficient; mean latency is enough; a bigger machine fixes availability.
- **Practise:** `@quiz` rank five operations; `@predict py` p50 and p99 of a list; `@code py` simulate a queue at rising load and print waits; `@code py` chance a fan-out hits a slow call; `@open` a server at 30% CPU is slow: name three other limits.
- **Sources:** https://github.com/sirupsen/napkin-math https://github.com/donnemartin/system-design-primer https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf

### 04 scaling (rewrite) Load balancers and stateless servers
- **Goal:** Spread requests over replaceable servers and survive losing one.
- **Needs:** one-server.
- **Teach:** Scale up and scale out. DNS points to the balancer. Layer 4 forwards connections by address and port; layer 7 reads HTTP, routes by path, ends TLS. Algorithms: round robin, weighted, least connections, hash of a key, "pick two at random, take the less loaded". Health checks: passive and active; a deep check that tests a shared database can remove every server at once. Connection draining on deploy. Stateless: any request can go to any server, so sessions go to a shared store or a signed token (hard to revoke), uploads to object storage, scheduled jobs out of the web process. Sticky sessions and their cost. The balancer itself runs as active-passive or active-active. Keep N+1 capacity: after losing one server the rest stay under the target load. Autoscaling lags, so keep headroom.
- **Why it's like this:** Keeping state out of servers makes them interchangeable, which is what allows adding, removing and replacing them without coordination.
- **Walk through:** 3 servers, one dies, what the others now carry.
- **People get wrong:** balancer makes slow code fast; stateless means no database; health check 200 means healthy; 3 servers at 80% survive one loss.
- **Practise:** `@quiz` random logouts; `@code py` round robin with down servers (keep); `@code py` least connections; `@spot py` the line keeping state in process memory; `@code py` servers needed to lose one and stay under 70%; `@design first-crowd`.
- **Sources:** https://github.com/donnemartin/system-design-primer

### 05 caching (rewrite) Caching patterns and freshness
- **Goal:** Choose a cache pattern, expiry and eviction for a given read, and say how stale it can be.
- **Needs:** scaling.
- **Teach:** Layers: browser, CDN, app memory, shared cache, database buffers. Hit ratio and effect: database load = reads x (1 - hit), so 90% to 99% cuts it tenfold. Patterns: cache-aside (app reads cache, on miss loads and stores), read-through, write-through, write-behind (fast, can lose writes), refresh-ahead. On write: update database, then delete the key. The remaining race: a slow reader stores an old value after the delete; fixes are TTL as a backstop, versions, or leases. Eviction: LRU, LFU, random, TTL-based; Redis policies `noeviction`, `allkeys-lru`, `volatile-ttl` and others; its LRU is approximate, by sampling. Expiry and eviction are different things. Never cache private data in a shared cache without the owner in the key.
- **Why it's like this:** Deletes are chosen over updates because repeating a delete is harmless and order between two deletes doesn't matter (Facebook's memcache paper).
- **Walk through:** `@walk py` the stale-set race, two clients, line by line.
- **People get wrong:** delete then write database is the same; TTL makes data correct; bigger cache always helps.
- **Practise:** `@predict py` hits for a sequence with LRU size 2; `@code py` cache-aside with TTL and negative results (keep); `@code py` LRU with `OrderedDict`; `@fill py` database load for a hit ratio; `@quiz` name the pattern; `@order py` the write path; `@code py` reject a stale set using a lease token.
- **Sources:** https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf https://redis.io/docs/latest/develop/reference/eviction/

### 06 cache-failures (new) Stampedes, hot keys and cold caches
- **Goal:** Keep the database alive when the cache stops helping.
- **Needs:** caching.
- **Teach:** Stampede: a popular key expires and every request reloads it. Fixes: one loader per key (request coalescing or a lease), serve stale while one refreshes, refresh early with rising probability, jitter TTLs so keys don't expire together. Penetration: lookups for things that don't exist, fixed by caching "none" briefly or a Bloom filter (no false negatives, some false positives). Hot key: one key exceeds one cache node; keep a small in-process copy or split reads over key copies. Cold start after restart: warm up, ramp traffic, keep spare pool (memcache "gutter"). If the database can't carry the load without the cache, the cache is now required for availability and must be designed as such.
- **Why it's like this:** A cache removes load until the moment it is empty, so its failure arrives as a sudden multiplication of traffic. In Facebook's test, leases cut peak database queries for a hot key from 17K/s to 1.3K/s.
- **Walk through:** `@viz` plot of database queries around an expiry, with and without coalescing.
- **People get wrong:** longer TTL fixes stampedes; adding cache nodes fixes a hot key.
- **Practise:** `@quiz` identify which failure; `@code py` add TTL jitter; `@code py` single-flight loader with threads or a simulated clock; `@code py` a small Bloom filter; `@predict py` database hits after a flush; `@open` plan a cache restart at peak.
- **Sources:** https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf

### 07 storage-cdn (new) Files, object storage and CDNs
- **Goal:** Serve large files cheaply and safely.
- **Needs:** caching.
- **Teach:** Block, file and object storage; object stores hold whole objects by key over HTTP, very durable, higher latency. Keep the bytes there and the metadata in the database. Uploads go straight to storage with a short-lived signed URL; large files in parts, resumable; verify size and type after. CDN: edge caches near users; pull (fetch on first request) against push. `Cache-Control`: `max-age`, `s-maxage` (shared caches), `private`, `no-cache` (store but revalidate), `no-store`, `stale-while-revalidate`, `immutable`. Put a content hash in asset names and cache for a year. Purging is slower and less reliable than a new name. Durability and availability are different. Egress is often the big bill.
- **Why it's like this:** Distance and bandwidth are best fixed by copying data near readers; files that never change under one name need no invalidation.
- **Walk through:** upload of a photo, then its first and second view from another continent.
- **People get wrong:** `no-cache` means don't store; photos in the database; making the bucket public for convenience.
- **Practise:** `@quiz` which header for a logged-in page; `@sort` database, object store or CDN; `@web api` issue and check an HMAC signed upload URL with expiry; `@spot http` the header that leaks one user's page to another; `@code py` monthly egress with a given hit ratio.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control https://github.com/sirupsen/napkin-math https://github.com/donnemartin/system-design-primer

### 08 databases (rewrite) Choosing a store, and indexes
- **Goal:** Pick a database for the access pattern and index it.
- **Needs:** estimation, `sql/indexes` if taken.
- **Teach:** Start relational unless a named need says otherwise. Key-value, document, wide-column, graph, columnar, search: the query each is built for. An index is a sorted structure (usually a B-tree): finds by equality and range in logarithmic steps, costs space and slower writes. A composite index on (a, b) serves a, and a with b, not b alone; put equality columns before range columns. A covering index avoids the table visit. A function on the column or a leading wildcard stops the index being used. B-tree against LSM tree: LSM buffers writes and merges sorted files, cheaper writes, reads may check several files. Order of moves when the database is slow: fix queries and indexes, cache, bigger machine, replicas, shards.
- **Why it's like this:** Every structure that speeds a read must be updated on writes.
- **Walk through:** finding one row in a million by scan and by B-tree.
- **People get wrong:** index every column; NoSQL means faster; low-selectivity indexes help much.
- **Practise:** `@quiz` pick a store; `@predict py` binary search steps; `@code sql` write the index for a query; `@spot sql` the condition that defeats it; `@code py` a toy LSM with memtable and sorted runs; `@open` choose stores for a shop and defend each.
- **Sources:** https://use-the-index-luke.com/sql/table-of-contents (open the concatenated keys pages before citing the column order rule)

### 09 replication (new) Copies of the data
- **Goal:** Choose how replicas are written and what readers may see.
- **Needs:** databases.
- **Teach:** Single leader: writes to the leader, followers replay its log. Synchronous (no acknowledged write lost on failover, slower, stalls if follower down) against asynchronous (fast, lag, recent writes can be lost). Lag anomalies and fixes: read your writes (read leader for a while or wait for a log position), monotonic reads (stick to one replica). Failover: detect by timeout, promote, repoint; dangers are two leaders (split brain) and lost writes. Multi-leader: conflicts must be merged. Leaderless (Dynamo): N copies, wait for W on write and R on read; R + W > N makes read and write sets overlap; typical (3,2,2). Sloppy quorum and hinted handoff keep writes going and weaken the overlap. Version vectors tell newer from concurrent; last-write-wins silently drops one. Replicas help reads, not writes, and are not backups.
- **Why it's like this:** Dynamo chose to stay writable for shopping carts and push conflict handling to the application.
- **Walk through:** `@viz` graph of N=3, W=2, R=2 with one node down; two concurrent carts merged.
- **People get wrong:** quorum equals strong consistency; replicas protect against a bad `delete`; failover is instant.
- **Practise:** `@quiz` profile shows old value; `@predict py` which R,W,N overlap; `@code py` read with quorum returning newest version; `@code py` compare two vector clocks (before, after, concurrent); `@code py` merge concurrent carts; `@open` sync or async for a bank transfer and for likes.
- **Sources:** https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf

### 10 sharding (new) Splitting the data
- **Goal:** Pick a partition key that spreads load and keeps common queries on one shard.
- **Needs:** replication.
- **Teach:** Shard when writes or size exceed one machine. By range (good scans, hot spots on increasing keys), by hash (even, no range scans), by directory (flexible, one more thing to keep up). Good key: many values, even traffic (not only even rows), the main query includes it. Costs: cross-shard queries scatter and gather, latency set by the slowest; cross-shard transactions; unique constraints; secondary indexes local or global. Hot key: split with a suffix and merge on read. Rebalancing: many more logical partitions than machines, move whole partitions. IDs across shards: auto-increment per shard collides; use random UUIDs or time-ordered ids (timestamp + machine + sequence).
- **Why it's like this:** Splitting is the only way to divide writes, and it gives up the things that needed all data in one place.
- **Walk through:** chat messages keyed by date, by random, by conversation.
- **People get wrong:** replicas solve write load; hashing fixes a celebrity key; shard early to be safe.
- **Practise:** `@quiz` chat key (keep); `@code py` route by hash and count rows per shard; `@code py` scatter-gather top 10; `@code py` time-ordered id generator with sequence; `@design sensor-flood`; `@open` key for a multi-tenant app with one giant tenant.
- **Sources:** https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf https://github.com/donnemartin/system-design-primer

### 11 consistent-hashing (new) Moving as few keys as possible
- **Goal:** Build a hash ring and say how many keys move when servers change.
- **Needs:** sharding.
- **Teach:** `hash(key) % n`: going from n to n+1 moves about n/(n+1) of keys. Ring: hash servers and keys onto a circle; a key belongs to the first server clockwise. Adding a server takes keys only from its neighbour, about 1/(n+1) on average. Virtual nodes even out ranges and allow weights. Replicas: next distinct physical servers clockwise. Lookup: binary search on sorted positions, wrap at the end. It does not fix a single hot key. Many systems use fixed hash slots instead, a table from slot to node.
- **Why it's like this:** To change the set of machines without reshuffling everything; Dynamo uses it for incremental scaling with virtual nodes for balance.
- **Walk through:** 3 servers, 8 keys on a ring, add one, mark moves (`@viz`).
- **People get wrong:** ring with one point per server is balanced; nothing moves; virtual nodes are extra machines.
- **Practise:** `@predict py` moves with modulo; `@sim ring`; `@fill py` wrap with `bisect`; `@code py` ring with virtual nodes (keep); `@code py` N distinct replicas, skipping repeated physical nodes.
- **Sources:** https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf

### 12 consistency (new) Consistency models, CAP and PACELC
- **Goal:** State exactly what a read may return, and what a system gives up in a partition.
- **Needs:** replication.
- **Teach:** Linearizable: every operation appears to happen at one instant between its call and return, one copy behaviour. Sequential, causal (cause seen before effect), read-your-writes, monotonic reads, eventual (copies converge if writes stop). Linearizable is about single objects in real time; serializable is about multi-object transactions; strict serializable is both. CAP, precisely (Gilbert and Lynch): C means linearizability, A means every request to a non-failing node gets a non-error response, P means messages can be lost or delayed. During a partition a system cannot give both C and A. It is not "pick two": partitions happen to you. A node refusing writes on the minority side is choosing C. PACELC (Abadi): if partition, A or C; else latency or C. Examples from his paper: Dynamo and Cassandra defaults PA/EL, BigTable and HBase PC/EC. Labels depend on configuration; describe behaviour per operation.
- **Why it's like this:** Coordination needs round trips, so stronger promises cost latency all the time and availability during partitions.
- **Walk through:** `@walk` two clients and two replicas; history judged linearizable or not.
- **People get wrong:** CAP's C is ACID's C; "CA" distributed database; eventual means "a few ms".
- **Practise:** `@quiz` is this history linearizable; `@sort` anomaly to the guarantee that forbids it; `@predict py` reads from a lagging replica; `@code py` checker for read-your-writes in a log; `@chat` colleague says "we're CP"; `@open` choose a model for username claim, like counter, comment replies.
- **Sources:** https://jepsen.io/consistency/models https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html https://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf

### 13 consensus (new) Agreeing when machines fail
- **Goal:** Explain how a majority elects a leader and keeps one log.
- **Needs:** consistency.
- **Teach:** Problem: several nodes must agree on values in order despite crashes and lost messages. Majority quorum: 2f+1 nodes survive f failures; two majorities always share a node. Raft: time in terms, one vote per node per term, candidate needs a majority, voters refuse a candidate whose log is older (compare last term, then length). Randomised election timeouts avoid split votes. Leader appends and replicates; an entry from the current term is committed once on a majority; earlier entries commit with it. A minority side cannot commit. Uses: locks, leader election, configuration (etcd, ZooKeeper). Locks with expiry need fencing tokens: an increasing number the storage checks, because a paused holder may wake up after expiry. Raft assumes crashes, not lying nodes. Do not write your own.
- **Why it's like this:** Timeouts can't tell slow from dead, so safety rests on majorities and only progress depends on timing.
- **Walk through:** `@viz` 5 nodes, leader partitioned with one follower; which side commits; what happens on heal.
- **People get wrong:** 4 nodes tolerate more than 3; consensus scales writes; a lock with a TTL is safe.
- **Practise:** `@quiz` failures tolerated by 3, 4, 5; `@predict py` who wins a vote; `@code py` grant-vote rule; `@code py` commit index from followers' positions; `@code py` storage that rejects old fencing tokens; `@open` why can't two sides both elect.
- **Sources:** https://raft.github.io/raft.pdf https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html

### 14 transactions (new) Transactions, in one database and across services
- **Goal:** Stop concurrent updates corrupting data, inside one database and across several.
- **Needs:** consistency.
- **Teach:** Atomicity, isolation, durability. PostgreSQL default Read Committed; Repeatable Read and Serializable can fail with SQLSTATE 40001, retry the whole transaction. Lost update and write skew; fixes: atomic `update ... set n = n - 1 where n > 0`, `select ... for update`, version column (optimistic), unique constraint. Across services there is no shared transaction. Two-phase commit: prepare, then commit; participants block if the coordinator dies. Saga: a chain of local transactions, each with a compensating action (not a rollback: others may already have seen the step), run by choreography or an orchestrator; no isolation, so use "pending" states. Outbox: write the change and the outgoing message in one local transaction; a relay publishes, possibly more than once. Writing database then queue directly loses or invents messages.
- **Why it's like this:** Holding locks across services ties every service's availability together.
- **Walk through:** `@walk sql` two buyers of the last ticket; order saga with a failed payment.
- **People get wrong:** a transaction prevents all races; compensation equals undo; dual write is fine.
- **Practise:** `@predict py` lost update interleaving; `@spot sql` check-then-act; `@web api` conditional update for stock in `node:sqlite`; `@code py` saga runner that compensates in reverse; `@web api` outbox table and relay; `@open` 2PC or saga for hotel plus flight.
- **Sources:** https://www.postgresql.org/docs/current/transaction-iso.html https://microservices.io/patterns/data/saga.html

### 15 queues (rewrite) Queues and streams
- **Goal:** Move slow work off the request and choose between a queue and a log.
- **Needs:** databases.
- **Teach:** Producer, broker, consumer. A queue absorbs spikes and decouples availability; results come later and need a way to report (status, job id, `202 Accepted`). Queue: each message to one worker, gone once acknowledged; visibility timeout makes it reappear. Log/stream: append-only partitions, consumers keep offsets and can replay; order only within a partition; consumer group gives each partition to one member, so partitions cap parallelism (Kafka 4.4 also has share groups with per-record acknowledgement). Choose the partition key for ordering. Watch age of oldest message. Backlog drains at (consume rate - produce rate). Full queues need back pressure: reject, shed, slow producers. Dead letter queue after N attempts, with an alert and a replay plan.
- **Why it's like this:** A log keeps history so new readers can be added without touching producers.
- **Walk through:** spike of 5,000/s for a minute with 2,000/s workers: backlog and drain time.
- **People get wrong:** queue adds capacity; global order; unbounded queue is safe.
- **Practise:** `@quiz` what a queue buys; `@code py` backlog over time; `@code py` visibility timeout redelivery; `@code py` partitioned log with two groups and offsets; `@quiz` poison message; `@design ticket-rush`.
- **Sources:** https://kafka.apache.org/44/design/design/

### 16 delivery (new) Delivery guarantees and idempotency
- **Goal:** Make repeated requests and messages harmless.
- **Needs:** queues, transactions.
- **Teach:** A lost reply looks like a lost request. At most once, at least once, exactly once. Across a network you get at-least-once delivery plus idempotent processing, which gives exactly-once effect; Kafka's idempotent producer and transactions give it within Kafka, not for an outside email or card charge. Naturally idempotent: set a value, delete; not: add, send, charge. HTTP: GET, PUT, DELETE idempotent by definition, POST not. Idempotency key: client makes it once per intention; server records key with a unique constraint in the same transaction as the effect, returns the stored result on repeat, rejects the same key with different parameters, handles a repeat that arrives while the first runs, expires keys (Stripe: at least 24 hours, returns the first status and body, including 500s). Order: check-then-act races; insert first. External calls: pass the key on.
- **Why it's like this:** No protocol can tell the sender whether an unanswered request was done.
- **Walk through:** `@walk py` crash at each point of charge-and-record.
- **People get wrong:** new key per retry; dedupe in memory; "exactly once" from the broker covers side effects.
- **Practise:** `@sort` idempotent or not; `@code py` charge once (keep); `@spot py` record-before-charge bug; `@web api` idempotency key with `node:sqlite`; `@code py` ignore out-of-order events with versions; `@open` where to store keys and for how long.
- **Sources:** https://docs.stripe.com/api/idempotent_requests https://kafka.apache.org/44/design/design/ https://www.rfc-editor.org/rfc/rfc9110.html

### 17 rate-limiting (new) Rate limiting
- **Goal:** Choose and build a limiter and place it.
- **Needs:** caching, scaling.
- **Teach:** Why: abuse, fairness, protection, cost. Fixed window (simple, allows twice the limit across a boundary), sliding log (exact, memory per request), sliding window counter (previous count x remaining overlap + current), token bucket (burst = capacity, average = refill rate), leaky bucket (smooth output). Key by user, key or IP (many people share an IP). Distributed: shared counter with atomic increment and expiry; local limits are approximate. Fail open or closed, decide. Reply 429 with `Retry-After`.
- **Why it's like this:** Accuracy costs memory and coordination. Cloudflare's two-counter approximation wrongly decided 0.003% of 400 million requests in their test.
- **Walk through:** 50/min, 42 last minute, 18 now, 15 s in: 42x0.75+18 = 49.5.
- **People get wrong:** fixed window is exact; limit per server equals global limit; read then write is atomic.
- **Practise:** `@sim bucket`; `@predict py` boundary burst; `@fill py` refill line; `@code py` token bucket with injected clock; `@code py` sliding window counter; `@web api` middleware returning 429; `@open` limits for a login endpoint.
- **Sources:** https://blog.cloudflare.com/counting-things-a-lot-of-different-things/

### 18 reliability (rewrite) Timeouts, retries and breakers
- **Goal:** Stop one slow dependency taking everything down.
- **Needs:** delivery, one-server.
- **Teach:** Slow is worse than down: callers hold resources. Timeout on every remote call, set from the dependency's latency percentile; pass a remaining deadline down. Retry only transient errors on idempotent calls, few times, exponential backoff with jitter (`sleep = random(0, min(cap, base*2^n))`), at one layer only (3 tries at 5 layers = 243x), within a retry budget (per request 3 attempts, per client retries under 10% of requests). Circuit breaker: closed, open, half-open. Bulkheads: separate pools. Load shedding and priority: reject early, drop stale queued work. Graceful degradation. Health checks must not spread failure. Availability: series dependencies multiply (0.999^3 = 99.7%); redundant copies 1-(1-a)^n only if failures are independent, which shared zones and deploys break. Redundancy across zones; test failover.
- **Why it's like this:** Retries add load exactly when a system has least to spare.
- **Walk through:** `@viz` load on a recovering service with and without jitter.
- **People get wrong:** more retries, more reliable; no timeout needed; two copies always multiply nines.
- **Practise:** `@quiz` first defence; `@code py` backoff with jitter; `@code py` circuit breaker (keep); `@spot py` retry of a non-idempotent call; `@fill py` composite availability; `@code py` retry budget; `@open` degrade a product page.
- **Sources:** https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter https://sre.google/sre-book/addressing-cascading-failures/ https://sre.google/sre-book/handling-overload/

### 19 observability (new) SLOs and seeing inside
- **Goal:** Set targets and design signals that show when and why they're missed.
- **Needs:** reliability.
- **Teach:** SLI (measured ratio or percentile), SLO (target over a window), SLA (contract with consequences). Error budget = 1 - SLO: 99.9% over 30 days is 43 minutes, or 1 in 1,000 requests. Metrics, logs, traces and a request id passed through every hop. Four golden signals: latency (successes and failures apart), traffic, errors, saturation. Percentiles can't be averaged across servers; merge histograms. Label cardinality costs money. Alert on symptoms. Burn rate = how fast the budget is used; page at 14.4 over 1 h and 5 min (2% of a 30 day budget), and 6 over 6 h and 30 min; ticket at 1 over 3 days and 6 h.
- **Why it's like this:** 100% is not a useful target; the budget turns reliability against speed into a number both sides can read. Two windows make alerts fire fast and stop soon after recovery.
- **Walk through:** 14.4 x 1 h / 720 h = 2%.
- **People get wrong:** alert on CPU; average of p99s; SLO equals SLA.
- **Practise:** `@fill py` minutes of budget; `@code py` p99 from samples; `@code py` burn rate with two windows; `@sort` metric, log or trace; `@spot yaml` alert that will wake people for nothing; `@open` SLIs for checkout.
- **Sources:** https://sre.google/sre-book/service-level-objectives/ https://sre.google/sre-book/monitoring-distributed-systems/ https://sre.google/workbook/alerting-on-slos/

### 20 security (new) Security in the design
- **Goal:** Find the trust boundaries in a design and protect what crosses them.
- **Needs:** method, storage-cdn.
- **Teach:** Threat model: assets, actors, entry points, what can go wrong (spoofing, tampering, repudiation, disclosure, denial of service, gaining rights). Every input from outside a boundary is untrusted, including other services' and users' URLs (server-side request forgery). Authentication against authorization, checked on the server for each object. Least privilege per service; secrets in a manager, rotated. TLS in transit, encryption at rest and what it doesn't protect against. Passwords with a slow salted hash. Tenant isolation in keys and queries. Audit logs. Limit blast radius. Denial of wallet. OWASP Top 10:2025 starts with broken access control; supply chain is third.
- **Why it's like this:** A design that assumes the inside network is safe gives an attacker everything after one foothold.
- **Walk through:** threat model of a photo upload.
- **People get wrong:** HTTPS means secure; hidden id means authorised; gateway check is enough.
- **Practise:** `@inspect` diagram with three holes; `@sort` threat type; `@spot py` missing ownership check; `@web api` tenant-scoped query; `@code py` reject internal addresses in a fetch-URL feature; `@open` threat model a password reset.
- **Sources:** https://owasp.org/Top10/2025/0x00_2025-Introduction/

### 21 search (new) Search
- **Goal:** Build an inverted index, rank results and keep the index in step.
- **Needs:** databases, queues.
- **Teach:** Why `like '%x%'` scans. Tokenise, lowercase, stem, stop words; term to sorted posting list; AND by merging lists. Ranking: rarer words weigh more, repeats help with diminishing returns, long documents are discounted (BM25). Sharding by document (query all shards, merge) against by term. Index is a derived copy: feed it from an outbox or change stream; updates lag; be able to rebuild. Autocomplete: prefix index or trie with top results stored per prefix.
- **Why it's like this:** Turning documents into word lists moves work from query time to write time.
- **Walk through:** three short documents indexed by hand.
- **People get wrong:** search engine is the source of truth; ranking is matching count.
- **Practise:** `@predict py` posting lists; `@code py` index and AND search (keep); `@code py` merge two sorted lists; `@code py` TF-IDF ranking; `@code py` autocomplete top 3; `@open` keep the index in step after deletes.
- **Sources:** https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction (open an inverted index or BM25 reference before stating the formula)

### 22 realtime-search (rewrite) Live updates
- **Goal:** Choose how the server tells the client, and deliver to the right connection among many servers.
- **Needs:** scaling, queues.
- **Teach:** Polling, long polling, server-sent events (one direction, auto reconnect, `id` sets last event id; 6 connections per domain without HTTP/2), WebSocket (both directions). Open connections are state: a registry of user to server, or publish/subscribe channels. Store first, then push; on reconnect the client asks for everything after its last id. Heartbeats to find dead connections. Presence with expiry. Reconnect storms need jitter. Slow consumers: bounded buffers.
- **Why it's like this:** HTTP was request and response, so each method is a way round that, trading simplicity for delay and cost.
- **Walk through:** message from server 3 to a user on server 17, then with that user offline.
- **People get wrong:** WebSocket guarantees delivery; polling is always wrong; sticky sessions solve fan-out.
- **Practise:** `@sort` which transport; `@code py` requests per second caused by polling; `@web api` SSE stream with `id`; `@web fullstack` resume after disconnect without gaps; `@code py` pub/sub router; `@open` typing indicator design.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events

### 23 design-links (new) Design: URL shortener
- **Goal:** Design create and redirect end to end.
- **Needs:** method, caching, databases, sharding.
- **Teach:** API: create (with optional alias, expiry), redirect. Estimate: e.g. 100M new a month is about 40/s; reads 100x. Code generation: base62 of a counter (short, guessable; hand out ranges to servers), random with a uniqueness retry, or hash truncation with collisions; 62^7 is about 3.5 x 10^12. Store code to URL in a key-value shape. 301 is cached by browsers (less load, fewer click counts, hard to change) against 302. Click counting through a queue. Abuse: malicious targets, rate limit creation. Failure: cache empty.
- **Why it's like this:** Read-heavy, immutable mapping, so it caches well.
- **Walk through:** one redirect, hit and miss.
- **People get wrong:** hashing means no collisions; counting clicks synchronously.
- **Practise:** `@fill py` keyspace; `@code py` base62; `@quiz` 301 or 302; `@web api` create and redirect with collisions handled; `@design short-links`; `@open` add custom aliases and expiry.
- **Sources:** https://bytebytego.com/courses/system-design-interview/scale-from-zero-to-millions-of-users https://www.rfc-editor.org/rfc/rfc9110.html

### 24 design-chat (new) Design: chat
- **Goal:** Design one-to-one and group chat with offline delivery.
- **Needs:** realtime-search, sharding, delivery.
- **Teach:** Requirements and limits on group size. Send path: client message id, store, assign per-conversation sequence, acknowledge, push. Order by server sequence, not client clocks. Dedupe on client id. Delivered and read as per-user high-water marks. Partition messages by conversation. History paged by sequence cursor. Offline: sync from last sequence plus push notification. Big groups: fan out on read. Attachments go to object storage. Note that end-to-end encryption changes search and moderation.
- **Why it's like this:** Ordering is only needed inside a conversation, which is why it can scale.
- **Walk through:** Asha sends while Ben is offline.
- **People get wrong:** timestamps order messages; one global sequence; read receipt per message per member.
- **Practise:** `@quiz` key; `@code py` sequence and dedupe; `@web fullstack` send with retry showing no duplicates (WebSocket); `@code py` unread counts from high-water marks; `@open` full design with numbers; `@chat` defend ordering.
- **Sources:** https://bytebytego.com/courses/system-design-interview/scale-from-zero-to-millions-of-users https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events

### 25 design-feed (new) Design: news feed
- **Goal:** Choose fan-out on write, on read or both.
- **Needs:** caching, queues, sharding.
- **Teach:** Fan-out on write: push post ids into followers' feed lists; cheap reads, cost = followers per post. On read: merge followees' recent posts; cheap writes. Hybrid: write for most, read for very large accounts. Store ids, hydrate from caches. Cap list length; skip inactive users. Cursor pagination, not page numbers. Deletes and blocks filtered at read. Ranking is a separate stage: candidates, score, order.
- **Why it's like this:** Reads far outnumber posts, but follower counts are very skewed.
- **Walk through:** 300 followees, one with 50M followers.
- **People get wrong:** store full posts in every feed; offset pagination is stable.
- **Practise:** `@fill py` writes per second of fan-out; `@code py` merge k sorted timelines with `heapq` (keep); `@code py` fan-out on write with cap; `@code py` hybrid read; `@code py` cursor pagination; `@open` what changes with ranking.
- **Sources:** https://bytebytego.com/courses/system-design-interview/scale-from-zero-to-millions-of-users

### 26 design-files (new) Design: file storage and sync
- **Goal:** Design upload, sync and sharing across devices.
- **Needs:** storage-cdn, transactions, realtime-search.
- **Teach:** Split files into chunks named by content hash: resume, send only changed chunks, store identical chunks once (deduplication across users leaks whether a file exists). Metadata database: files, versions, chunk lists, permissions. Upload chunks first, commit the version last. Sync: each device keeps a cursor into a change log; notify, then pull. Conflicts: version check on commit, keep both copies. Garbage collect unreferenced chunks after a delay. Permissions checked when issuing signed URLs.
- **Why it's like this:** Separating bytes from metadata lets each scale and makes the commit a small transaction.
- **Walk through:** editing 1 byte near the start with fixed-size chunks, and an insert that shifts them all.
- **People get wrong:** upload through app servers; last writer wins is fine.
- **Practise:** `@code py` chunk and hash; `@code py` which chunks to upload; `@code py` commit with expected version; `@code py` garbage collection; `@open` sharing by link; `@quiz` conflict case.
- **Sources:** https://bytebytego.com/courses/system-design-interview/scale-from-zero-to-millions-of-users

### 27 design-rides (new) Design: ride matching
- **Goal:** Find nearby drivers from fast-moving locations and assign each ride once.
- **Needs:** sharding, transactions, queues.
- **Teach:** Estimate location writes (drivers / report interval). Keep only the latest position in memory with expiry; history goes to a log. Spatial index: grid cells or geohash (prefix shares area; neighbours may differ in prefix, so check adjacent cells), quadtree for uneven density. Query cells, then filter by true distance, rank by travel time. Matching: offer with timeout; reserve a driver atomically so two rides can't take one. Trip as a state machine with allowed transitions. Partition by region; borders.
- **Why it's like this:** A normal index on latitude and longitude separately can't narrow both at once.
- **Walk through:** `@viz` grid with rider and drivers.
- **People get wrong:** store every ping in the main database; same cell means nearest.
- **Practise:** `@code py` cell of a point; `@code py` search neighbouring cells; `@code py` atomic reserve; `@code py` state machine; `@fill py` write rate; `@open` airport hot spot.
- **Sources:** https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction https://bytebytego.com/courses/system-design-interview/scale-from-zero-to-millions-of-users (open a geohash reference before detailing it)

### 28 design-payments (new) Design: payments
- **Goal:** Design charging so money is never lost or taken twice.
- **Needs:** delivery, transactions, reliability.
- **Teach:** Integer minor units and currency. Payment state machine: created, pending, succeeded, failed, unknown (a timeout is unknown, not failed). Idempotency key from client to provider. Double-entry ledger, append only; entries of a transaction sum to zero; corrections are new entries. Webhooks: verify signature, expect repeats and disorder. Reconciliation against the provider's report finds what code missed. Don't handle raw card data: use the provider's fields. Audit trail. Favour consistency: refuse rather than guess.
- **Why it's like this:** An append-only ledger can be checked and explained; a mutable balance cannot.
- **Walk through:** charge times out, then webhook arrives.
- **People get wrong:** floats; retry with a new key; balance column as truth.
- **Practise:** `@predict py` float sum; `@code py` ledger that balances; `@code py` state transitions; `@web api` signed webhook handled once; `@code py` reconcile two lists; `@design never-down`; `@chat` "payment timed out" review.
- **Sources:** https://docs.stripe.com/api/idempotent_requests https://bytebytego.com/courses/system-design-interview/scale-from-zero-to-millions-of-users

### 29 design-metrics (new) Design: metrics and alerting
- **Goal:** Design ingest, storage, query and alerts for time series.
- **Needs:** queues, sharding, observability.
- **Teach:** Series = name plus labels; point = time, value. Pull against push. Buffer in a log. Time-ordered, column-like storage compresses timestamps and values (delta encoding). Downsample and expire by age. Partition by series; cardinality explosion. Counters only rise; rate handles resets. Alert evaluator with "for" duration. Monitoring must not share fate with what it watches. Estimate points per second and bytes.
- **Why it's like this:** Writes are huge and append only, reads recent and aggregated.
- **Walk through:** 10,000 servers x 100 series every 10 s = 100,000 points/s.
- **People get wrong:** user id as a label; keeping full resolution for ever; averaging percentiles.
- **Practise:** `@fill py` points per day; `@code py` delta encode; `@code py` downsample keeping max and count; `@code py` rate with reset; `@code py` alert with a hold period; `@open` full design.
- **Sources:** https://sre.google/sre-book/monitoring-distributed-systems/ https://bytebytego.com/courses/system-design-interview/scale-from-zero-to-millions-of-users

### 30 design-scheduler (new) Design: job scheduler
- **Goal:** Run jobs at set times, once in effect, despite crashes.
- **Needs:** consensus, delivery, queues.
- **Teach:** Job table with next run time; scheduler claims due rows atomically (`for update skip locked` in PostgreSQL) or a leader chosen by consensus. Lease with heartbeat; expiry hands the job on, so jobs must tolerate running twice; fencing. Decide skip or double launch per job. Missed runs after downtime. Name each run by job and scheduled time to dedupe. Spread midnight jobs. Retries, dead letters, time zones and daylight saving.
- **Why it's like this:** Google's cron prefers skipping to double launching, because a skipped newsletter can be recovered and a double one can't.
- **Walk through:** leader dies between launch and recording.
- **People get wrong:** cron on one box is reliable; lock guarantees once.
- **Practise:** `@code py` due jobs with heap; `@code py` claim with lease and clock; `@code py` catch-up policy; `@web api` idempotent run keyed by time; `@quiz` skip or double; `@open` full design.
- **Sources:** https://sre.google/sre-book/distributed-periodic-scheduling/

### 31 design-review (deepen, capstone) Terminus: the design review
- **Goal:** Present a complete design, defend trade-offs and name its weakest point.
- **Needs:** all earlier units.
- **Teach:** Keep the food ordering task and chat. Add: a requirements and non-goals step, storage and cost estimate, SLO per journey, a failure table (component, what the user sees, mitigation), consistency choice per data item, rollout plan.
- **Why it's like this:** A review checks reasoning, so admitted weaknesses with plans score higher than claimed perfection.
- **Walk through:** none, this is the test.
- **People get wrong:** one consistency level for everything; no plan for unknown payment state.
- **Practise:** `@code py` peak load and storage; `@open` design (model answer extended); `@sort` what may be stale; `@open` failure table; `@chat` Neha's review with two new branches (region loss, cost).
- **Sources:** earlier lessons.
