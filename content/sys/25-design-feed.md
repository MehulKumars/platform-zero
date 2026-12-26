---
title: "Design: news feed"
goal: Choose when a feed is built, for ordinary accounts and very large ones.
min: 22
v: 2
needs: sys/method, sys/caching, sys/queues, sys/sharding
---
"Show each person the posts of the people they follow, newest first." One sentence, and you have to design it.

@pic What a feed is
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="10" width="130" height="50" rx="8"/>
  <text x="75" y="41">Bo posts</text>
  <rect class="box" x="10" y="75" width="130" height="50" rx="8"/>
  <text x="75" y="106">Cy posts</text>
  <rect class="box" x="10" y="140" width="130" height="50" rx="8"/>
  <text x="75" y="171">Dee posts</text>
  <path d="M140 35L268 90M140 100h116M140 165L268 110"/>
  <path class="solid" d="M256 92l12 8-12 8z"/>
  <rect class="main" x="280" y="30" width="170" height="140" rx="12"/>
  <text x="365" y="62">Ina's feed</text>
  <text class="soft" x="365" y="100">newest</text>
  <text class="soft" x="365" y="126">next</text>
  <text class="soft" x="365" y="152">older</text>
</svg>
== alt
Posts from the three people Ina follows end up in one list, her feed, newest first.
@end

@quiz You may ask one question before designing. Which answer would change the design most?
+ How many followers can one account have? | Yes. A post seen by 200 people and a post seen by 50 million are different jobs.
- How long can a post be? | It changes storage a little. The shape of the system stays.
- Can people edit their posts? | Worth knowing. If feeds point at posts and don't copy them, it costs little.
- Which colour is the like button? | A product question with no effect on the system.
@end

### The scope you agree on

People follow others, post, and open a feed of recent posts. Opening takes under 300 ms for 99 in 100, a new post may take a few seconds to reach followers, and a post is never lost. Likes, comments and ranking are left out for now.

## Work out the size

Assume 100 million daily users. Each posts once every two days, opens the feed 10 times a day, and follows 200 accounts, so the average account has 200 followers too.

There are two places to do the work. **Fan-out on write**, or push: when someone posts, copy the post into a ready-made list for every follower. **Fan-out on read**, or pull: when someone opens the feed, collect recent posts from everyone they follow and merge them.

@word fan-out :: One event turning into many pieces of work, such as one post being copied to 200 feeds.

@fill js Price both ways
== code
const users = 100_000_000;
const postsPerSecond = (users * [[0.5]]) / 86_400;
const readsPerSecond = (users * [[10]]) / 86_400;

const pushInserts = postsPerSecond * [[200]]; // on write
const pullLookups = readsPerSecond * [[200]]; // on read

console.log(Math.round(postsPerSecond), "posts a second");
console.log(Math.round(readsPerSecond), "feed reads a second");
console.log(Math.round(pushInserts), "inserts a second if you push");
console.log(Math.round(pullLookups), "lookups a second if you pull");
== output
579 posts a second
11574 feed reads a second
115741 inserts a second if you push
2314815 lookups a second if you pull
== why
Each follow links a poster and a reader. Push pays for that link once per post, pull once per feed opening. There are 20 openings for every post, so pull does 20 times the work, and it does it while the person waits.
@end

@viz Work each second, both ways
The bars are in thousands of operations a second.
== draw
show(plot(bars=[("push", 116, "hi")], box=(0, 2, 0, 2400), y="thousands a second"), note="**Push** costs about 116 thousand inserts a second, all of them in the background.")
show(plot(bars=[("push", 116, "hi"), ("pull", 2315, "bad")], box=(0, 2, 0, 2400), y="thousands a second"), note="**Pull** costs about 2.3 million lookups a second, **20 times** as much, because people open the feed far more often than they post.")
@end

## The calls and the data

| Call | What it does |
|---|---|
| `POST /posts` | saves a post |
| `PUT`, `DELETE` `/follows/{id}` | follow, unfollow |
| `GET /feed?cursor=...` | one page of the feed |

@pic Two things stored, found in two ways each
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="10" width="215" height="130" rx="10"/>
  <text x="117" y="42">posts</text>
  <text class="soft" x="117" y="80">found by id</text>
  <text class="soft" x="117" y="110">and by author</text>
  <rect class="box" x="235" y="10" width="215" height="130" rx="10"/>
  <text x="342" y="42">follows</text>
  <text class="soft" x="342" y="80">whom I follow</text>
  <text class="soft" x="342" y="110">who follows me</text>
</svg>
== alt
Posts are found by id and by author. Follows are found from both ends: whom I follow and who follows me.
@end

@quiz A push design needs, at the moment of a post, which lookup?
+ Who follows this author | Right. That list is who gets the post. It's why follows must be found from both ends.
- Whom this author follows | That's needed to build the author's own feed, not to deliver their post.
- Every post by this author | The new post is the one being delivered. Older ones are already where they need to be.
@end

## Push into ready-made lists

For ordinary accounts, push wins. A feed read becomes one lookup of one ready list, and the copying happens in the background.

@flow One post, pushed
== between Author | Server | Queue | Worker
== steps
1 > 2 `POST /posts`
2 . saves the post
2 > 3 "copy post 912"
2 > 1 done
3 > 4 the job
4 . adds 912 to each follower's list
@end

### What goes in a list

@quiz Each person's ready-made feed is kept in a cache. What should an entry hold?
+ The post's id | Right. The text is stored once. At read time you fetch the 20 posts you're showing, which is called **hydrating** them.
- A full copy of the post | 200 followers means 200 copies, and an edit or deletion means finding all of them.
- The author's id | Then you'd still have to search that author's posts for the right one, which is most of the work of pulling.
@end

The list is also **capped**, say at 800 ids. Few people scroll further, and 100 million lists of 800 ids of 8 bytes come to 640 GB, which a cache cluster can hold. Past the end, a slower read pulls. People away for a month get no list until they return.

@code js Push, with a cap
Finish `post`. It puts the post id at the **front** of the feed of every follower who is active, and keeps each feed at no more than `cap` ids. It returns how many feeds it wrote.

`unshift` adds to the front of an array, and setting `length` cuts one short.
== starter
class Feeds {
  followers = new Map(); // author -> Set of users
  feeds = new Map(); // user -> ids, newest first
  active = new Set();
  constructor(cap) {
    this.cap = cap;
  }
  follow(user, author) {
    if (!this.followers.has(author)) this.followers.set(author, new Set());
    this.followers.get(author).add(user);
  }
  post(author, postId) {
    return 0;
  }
}
== solution
class Feeds {
  followers = new Map(); // author -> Set of users
  feeds = new Map(); // user -> ids, newest first
  active = new Set();
  constructor(cap) {
    this.cap = cap;
  }
  follow(user, author) {
    if (!this.followers.has(author)) this.followers.set(author, new Set());
    this.followers.get(author).add(user);
  }
  post(author, postId) {
    let written = 0;
    for (const user of this.followers.get(author) ?? []) {
      if (!this.active.has(user)) continue;
      const feed = this.feeds.get(user) ?? [];
      feed.unshift(postId);
      if (feed.length > this.cap) feed.length = this.cap;
      this.feeds.set(user, feed);
      written += 1;
    }
    return written;
  }
}
== tests
const f = new Feeds(3);
for (const who of ["ana", "bo", "cy"]) f.follow(who, "zed");
f.follow("ana", "yan");
f.active = new Set(["ana", "bo"]);
check("only active followers are written", f.post("zed", 1), 2);
check("the inactive one has no list", f.feeds.has("cy"), false);
f.post("yan", 2);
f.post("zed", 3);
check("newest first", f.feeds.get("ana"), [3, 2, 1]);
f.post("zed", 4);
check("never longer than the cap", f.feeds.get("ana"), [4, 3, 2]);
check("each person has their own list", f.feeds.get("bo"), [4, 3, 1]);
check("no followers, nothing written", f.post("nobody", 5), 0);
== hint
Loop over `this.followers.get(author) ?? []` and skip anyone not in `this.active`.
== hint
A follower may have no list yet. Start with `[]`, and store it back with `this.feeds.set`.
== why
This loop is the whole cost of push: it runs once per follower. The job may run twice after a crash, so a real one also skips an id that's already there.
@end

## The account that breaks it

Averages hide the shape of a follow graph. Most accounts have few followers and a handful have tens of millions. At 100,000 inserts a second, one post for 50 million followers takes 500 seconds, and every other post waits behind it.

@pic One post, 50 million followers
<svg viewBox="0 0 460 160">
  <rect class="box" x="10" y="55" width="110" height="50" rx="8"/>
  <text x="65" y="86">star posts</text>
  <path d="M120 80L250 25M120 80h130M120 80L250 135"/>
  <rect class="box" x="255" y="10" width="90" height="32" rx="6"/>
  <text x="300" y="31">feed</text>
  <rect class="box" x="255" y="64" width="90" height="32" rx="6"/>
  <text x="300" y="85">feed</text>
  <rect class="box" x="255" y="118" width="90" height="32" rx="6"/>
  <text x="300" y="139">feed</text>
  <text class="start" x="358" y="78">× 50 million</text>
  <text class="start soft" x="358" y="104">500 seconds</text>
</svg>
== alt
One post by a very large account has to be copied into 50 million feeds, which takes 500 seconds at 100,000 inserts a second.
@end

So big designs mix the two. Accounts under a threshold, say 100,000 followers, are pushed. Posts from larger ones are **not copied**. Each reader pulls them at read time and merges them in. A reader follows only a few of those, so the pull is small.

@rule Building one page of a feed
1. Take the ids in the reader's pushed list.
2. For each very large account they follow, take its newest ids, cached once for all followers.
3. Merge the lists, newest first. Each is already sorted.
4. Drop what this reader may not see: deleted posts, blocked or unfollowed authors.
5. Stop at one page, then fetch those posts by id.
@end

Step 4 happens at read time because a deletion or block must work at once, and hunting through millions of feeds would take minutes.

@viz Merging two sorted lists
Each step takes the newer of the two front items. A bigger id is newer.
== draw
pushed, big = [912, 905, 871], [920, 880, 640]
i, j, page = 0, 0, []
def look(note):
    show(array(pushed, name="pushed", i=i if i < len(pushed) else None, dim=range(i)), array(big, name="from the star", j=j if j < len(big) else None, dim=range(j)), array(page + ["·"] * (4 - len(page)), name="page", ok=range(len(page)), index=False), note=note)
look("Both lists are sorted, newest first. Only the two front items can be the newest of all.")
while len(page) < 4:
    if j >= len(big) or (i < len(pushed) and pushed[i] > big[j]):
        page.append(pushed[i]); i += 1; who = "pushed list"
    else:
        page.append(big[j]); j += 1; who = "star's list"
    look(f"Take **{page[-1]}** from the {who}." + (" The page is full, and the rest was never read." if len(page) == 4 else ""))
@end

@code js Merge and filter
`readPage` gets the reader's pushed ids and a list of id lists from large accounts, all sorted newest first. Return the `n` newest ids that aren't in the set `hidden`, without repeats. Don't read whole lists to do it.

Keep one position per list, and each time take the biggest front item.
== starter
function readPage(pushed, bigAccounts, hidden, n) {
  return [...pushed, ...bigAccounts.flat()].sort((a, b) => b - a).slice(0, n);
}
== solution
function readPage(pushed, bigAccounts, hidden, n) {
  const lists = [pushed, ...bigAccounts];
  const at = lists.map(() => 0);
  const page = [];
  let last;
  while (page.length < n) {
    let best = -1;
    for (let k = 0; k < lists.length; k++) {
      if (at[k] >= lists[k].length) continue;
      if (best === -1 || lists[k][at[k]] > lists[best][at[best]]) best = k;
    }
    if (best === -1) break;
    const id = lists[best][at[best]];
    at[best] += 1;
    if (id !== last && !hidden.has(id)) page.push(id);
    last = id;
  }
  return page;
}
== tests
const none = new Set();
check("merged, newest first", readPage([9, 4], [[7, 6, 1]], none, 3), [9, 7, 6]);
check("hidden posts are skipped and the page is still full", readPage([9, 4], [[7, 6, 1]], new Set([9, 6]), 3), [7, 4, 1]);
check("no repeats", readPage([9, 7], [[7, 5]], none, 5), [9, 7, 5]);
check("fewer than a page", readPage([], [[2]], none, 20), [2]);
let reads = 0;
const long = (k) => new Proxy(Array.from({ length: 10000 }, (_, i) => (10000 - i) * 10 + k), {
  get(list, key) {
    if (typeof key === "string" && /^[0-9]+$/.test(key)) reads += 1;
    return list[key];
  },
});
readPage(long(0), [long(1), long(2), long(3), long(4)], none, 10);
check("reads only what it needs", reads < 1000, true);
== hint
`at[k]` is how far you've got in list `k`. A list is used up when that reaches its length.
== hint
Filter before you count. If you cut to `n` first and then remove hidden posts, the page comes out short.
== hint
A post can be both pushed and pulled. The two copies come out one after the other, so compare with the previous id.
== wrong
function readPage(pushed, bigAccounts, hidden, n) {
  const newest = [pushed, ...bigAccounts].flatMap((l) => l.slice(0, n)).sort((a, b) => b - a).slice(0, n);
  return [...new Set(newest)].filter((id) => !hidden.has(id));
}
== why
A merge of sorted lists gives the newest first without sorting anything else. Filtering inside the loop keeps the page full. With hundreds of lists you'd keep the front items in a heap.
@end

## One feed opening, page by page

@walk text Ina follows 300 accounts, one of which has 50 million followers
Her app asks for `GET /feed`.
== step
| row Path: app | feed service
| row Sources:
The feed service has two jobs before it can answer: collect candidate ids, and turn the chosen ids into posts.
== step
| row Path: app | feed service | feed cache
| row Sources: pushed list (299 accounts)
| pushed = 912, 905, 871, ...
One read gets her ready-made list. The posts of 299 accounts were put there as they happened.
== step
| row Sources: pushed list (299 accounts) | star's own list
| star = 920, 880, ...
| ask: The star's newest post is 920. Why isn't it in Ina's pushed list? :: accounts that large aren't copied into feeds | the queue lost it | her list is capped at 800
The 300th account is the large one. Its recent ids come from one cached list that all 50 million followers read.
== step
| page = 920, 912, 905, 880, ..., 640
The two lists are merged by id. Deleted posts and blocked authors are dropped, and the first 20 remain.
== step
| row Path: app | feed service | post cache
The 20 posts and their authors' names are fetched in one batch from a cache, with the database behind it for misses.
== step
| out: 20 posts and a cursor 640
The answer includes where to continue from, which is the last id shown.
@end

### Why an id and not a page number

The reply carries a **cursor**. Watch what page numbers do while people keep posting.

@predict js Someone scrolls while a new post arrives. What do the two pages show?
const feed = ["p5", "p4", "p3", "p2", "p1"]; // newest first

function page(number, size = 2) {
  const start = (number - 1) * size;
  return feed.slice(start, start + size).join(" ");
}

console.log(page(1));
feed.unshift("p6");
console.log(page(2));
== options
p5 p4\np3 p2
p5 p4\np4 p3
p6 p5\np3 p2
== output
p5 p4
p4 p3
== why
The new post pushed every other one down a place, so `p4` shows twice. A deletion does the opposite and hides a post. "The 2 posts older than `p4`" means the same thing however many have arrived.
@end

@code js Cursor pages
`ids` is a feed, newest first. `page(ids, cursor, n)` returns `[items, next]`: the next `n` ids older than the cursor, and the cursor for the page after. A `cursor` of `null` means start at the top. `next` is `null` when nothing older is left. The post the cursor names may have been deleted.
== starter
function page(ids, cursor, n) {
  const start = cursor === null ? 0 : ids.indexOf(cursor) + 1;
  const items = ids.slice(start, start + n);
  return [items, items.at(-1)];
}
== solution
function page(ids, cursor, n) {
  const older = ids.filter((id) => cursor === null || id < cursor);
  const items = older.slice(0, n);
  return [items, older.length > n ? items.at(-1) : null];
}
== tests
const feed = [90, 80, 70, 60, 50];
check("first page", page(feed, null, 2), [[90, 80], 80]);
check("second page", page(feed, 80, 2), [[70, 60], 60]);
check("last page", page(feed, 60, 2), [[50], null]);
check("new posts don't shift it", page([99, 95, ...feed], 80, 2), [[70, 60], 60]);
check("the cursor's post was deleted", page([90, 70, 60, 50], 80, 2), [[70, 60], 60]);
check("ends exactly on a full page", page(feed, 70, 2), [[60, 50], null]);
check("an empty feed", page([], null, 2), [[], null]);
== hint
Don't look up where the cursor is. Keep the ids that are smaller than it.
== hint
There's another page only if more than `n` ids were older than the cursor.
== why
`indexOf` gives -1 for a deleted post, so the starter jumps back to the top. Comparing ids needs no such post. A database does this with `where id < ? order by id desc limit ?`. It works because ids grow with time.
@end

## Say what it costs

@rule What the mixed design costs
| Choice | What you gain | What you pay |
|---|---|---|
| Push for most | one read per opening | work on every post |
| Pull for huge accounts | no write storms | merging on every read |
| Ids, not copies | edits happen once | a second fetch |
| Filter at read | blocks work at once | work on every read |
@end

Reads far outnumber posts, which favours doing the work at write time. Follower counts are very uneven, and for huge accounts that turns one post into millions of writes. The mix costs two code paths and a threshold to tune.

@open The product team now wants a ranked feed: the "best" posts first, not the newest. What changes in your design, and what stays?
== model
Collecting stays much the same: the pushed list and the large accounts give a set of a few hundred recent **candidates**. A new step **scores** each one with features such as how close you are to the author, how old the post is and how others reacted, then sorts by score. Scoring costs far more than merging, so I'd score only the candidates, within a time budget, and fall back to newest first if the scorer is slow or down. Paging changes: scores move, so a cursor on id no longer works. I'd compute the ranked list once when the feed is opened, keep it for a short while, and page through that saved list. Deletes and blocks are still filtered at read. I'd also log what was shown, to avoid repeats and to learn whether ranking helps.
== rubric
- Separates collecting candidates from scoring and ordering them
- Limits what is scored, and has a fallback if scoring fails
- Notices that the id cursor stops working
- Keeps the read-time filters
@end

@ask
? What happens when I follow someone new?
Either merge a handful of their recent ids into your list right then, or let the next rebuild include them. Unfollowing needs no work at write time, because the read filter drops their posts.
? What happens to the followers' feeds if a fan-out worker dies halfway?
The job returns to the queue and runs again. Some followers already have the id, so the insert must skip ids that are there. A few seconds of delay is within what you promised.
? Where does the threshold of 100,000 come from?
It's a number you tune. Raise it and posting costs more, lower it and every read merges more lists. Measure both and move it.
@end

@card Why push for most accounts and pull for huge ones? :: Reads far outnumber posts, so copying at write time is cheaper, but one post by a huge account would mean millions of writes.
@card What should a ready-made feed store? :: Post ids, not copies. Posts are fetched by id at read time, so an edit or deletion happens in one place.
@card Why page a feed by cursor and not by page number? :: New and deleted posts shift positions. "Older than this id" still means the same thing.
