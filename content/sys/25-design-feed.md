---
title: "Design: news feed"
goal: Choose when a feed is built, for ordinary accounts and very large ones.
min: 30
---
@quiz "Show each person the posts of the people they follow, newest first." You may ask one question before designing. Which answer would change your design the most?
+ How many followers can one account have? | Yes. A post seen by 200 people and a post seen by 50 million are different jobs.
- How long can a post be? | It changes storage a little. The shape of the system stays.
- Can people edit their posts? | Worth knowing. If feeds point at posts and don't copy them, it costs little.
- Which colour is the like button? | It's a product question with no effect on the system.
@end

You agree on this scope. People follow others, post, and open a feed of recent posts. Feed opening should take under 300 ms for 99 in 100, a new post may take a few seconds to appear for followers, and a post must never be lost. Likes, comments and ranking are left out for now.

There are two places to do the work. You can do it when someone **posts**, by putting the post into a ready-made list for every follower. That's called **fan-out on write**, or push. Or you can do it when someone **reads**, by collecting recent posts from everyone they follow and merging them, which is **fan-out on read**, or pull.

The interface is small. `POST /posts` saves a post, `PUT` and `DELETE` on `/follows/{id}` follow and unfollow, and `GET /feed?cursor=...` returns one page. The stored data is posts, found by id and by author, and follows, found from both ends: whom I follow, and who follows me.

## Count the work

Assume 100 million daily users. Each posts once every two days, opens the feed 10 times a day, and follows 200 accounts. That also means an average of 200 followers each.

@fill py Price both ways
== code
users = 100_000_000
posts_per_s = users * [[0.5]] / 86_400
reads_per_s = users * [[10]] / 86_400

push_inserts = posts_per_s * [[200]]   # per second, on write
pull_lookups = reads_per_s * [[200]]   # per second, on read

print(round(posts_per_s), "posts a second")
print(round(reads_per_s), "feed reads a second")
print(round(push_inserts), "inserts a second if you push")
print(round(pull_lookups), "lookups a second if you pull")
== output
579 posts a second
11574 feed reads a second
115741 inserts a second if you push
2314815 lookups a second if you pull
== why
Each follow is one link between a poster and a reader. Push pays for that link once per post, and pull pays for it once per feed opening. There are 20 openings for every post, so pull does 20 times the work, and it does it while the person waits.
@end

For ordinary accounts, push wins. A feed read becomes one lookup of one ready list, and the inserts happen in the background: the post is saved, a job goes on a queue, and workers copy it into feeds.

## What goes in a feed

@quiz Each person's ready-made feed is kept in a cache. What should an entry hold?
+ The post's id | Right. The text is stored once. At read time you fetch the 20 posts you're showing, from a cache, which is called hydrating them.
- A full copy of the post | 200 followers means 200 copies, and an edit or a deletion means finding all of them.
- The author's id | Then you'd still have to search that author's posts for the right one, which is most of the work of pulling.
@end

The list is also **capped**, say at 800 ids. Few people scroll further, and 100 million lists of 800 ids of 8 bytes come to 640 GB before overhead, which a cache cluster can hold. Someone who does scroll past the end gets a slower read built by pulling. People who haven't opened the app for a month get no list at all, and it's built when they come back.

@code py Push, with a cap
Finish `post`. It puts the post id at the **front** of the feed of every follower who is active, and keeps each feed at no more than `cap` ids. It returns how many feeds it wrote.
== starter
class Feeds:
    def __init__(self, cap):
        self.cap = cap
        self.followers = {}    # author -> set of users
        self.feeds = {}        # user -> ids, newest first
        self.active = set()

    def follow(self, user, author):
        self.followers.setdefault(author, set()).add(user)

    def post(self, author, post_id):
        return 0
== solution
class Feeds:
    def __init__(self, cap):
        self.cap = cap
        self.followers = {}    # author -> set of users
        self.feeds = {}        # user -> ids, newest first
        self.active = set()

    def follow(self, user, author):
        self.followers.setdefault(author, set()).add(user)

    def post(self, author, post_id):
        written = 0
        for user in self.followers.get(author, set()):
            if user in self.active:
                feed = self.feeds.setdefault(user, [])
                feed.insert(0, post_id)
                del feed[self.cap:]
                written += 1
        return written
== tests
f = Feeds(cap=3)
for who in ["ana", "bo", "cy"]: f.follow(who, "zed")
f.follow("ana", "yan")
f.active = {"ana", "bo"}
check("only active followers are written", f.post("zed", 1), 2)
check("the inactive one has no list", f.feeds.get("cy"), None)
f.post("yan", 2); f.post("zed", 3)
check("newest first", f.feeds["ana"], [3, 2, 1])
f.post("zed", 4)
check("never longer than the cap", f.feeds["ana"], [4, 3, 2])
check("each person has their own list", f.feeds["bo"], [4, 3, 1])
check("no followers, nothing written", f.post("nobody", 5), 0)
== hint
Loop over `self.followers.get(author, set())` and skip anyone not in `self.active`.
== hint
`feed.insert(0, post_id)` puts it at the front, and `del feed[self.cap:]` cuts off what's past the cap.
== why
This loop is the whole cost of push: it runs once per follower. A real feed cache does the same two steps with a list command that adds and one that trims. The job may run twice after a crash, so it should also skip an id that's already there.
@end

## The account that breaks it

Averages hide the shape of a follow graph. Most accounts have few followers and a handful have tens of millions. At 100,000 inserts a second, one post by an account with 50 million followers needs 500 seconds, and every other post waits behind it.

So big designs mix the two. Accounts below a threshold, say 100,000 followers, are pushed. Posts from larger ones are **not copied**. Each reader pulls them at read time and merges them into the ready list. A reader follows only a few such accounts, so the pull is small.

@rule Building one page of a feed
1. Take the ids in the reader's pushed list.
2. For each very large account the reader follows, take its newest ids. These are cached once and shared by all its followers.
3. Merge the lists, newest first. Every list is already sorted.
4. Drop what this reader may not see: deleted posts, blocked or unfollowed authors, posts that are now private.
5. Stop at one page, then fetch those posts by id.

Step 4 happens at read time because a deletion or a block must work at once, and hunting through millions of feeds would take minutes.
@end

@code py Merge and filter
`read_page` gets the reader's pushed ids and a list of id lists from large accounts, all sorted newest first (a bigger id is newer). Return the `n` newest ids that are not in `hidden`, without repeats. It must not read whole lists to do it.
== starter
import heapq

def read_page(pushed, big_accounts, hidden, n):
    everything = pushed + [i for ids in big_accounts for i in ids]
    return sorted(everything, reverse=True)[:n]
== solution
import heapq

def read_page(pushed, big_accounts, hidden, n):
    page = []
    last = None
    for post_id in heapq.merge(pushed, *big_accounts, reverse=True):
        if post_id != last and post_id not in hidden:
            page.append(post_id)
            if len(page) == n:
                break
        last = post_id
    return page
== tests
check("merged, newest first", read_page([9, 4], [[7, 6, 1]], set(), 3), [9, 7, 6])
check("hidden posts are skipped and the page is still full", read_page([9, 4], [[7, 6, 1]], {9, 6}, 3), [7, 4, 1])
check("no repeats", read_page([9, 7], [[7, 5]], set(), 5), [9, 7, 5])
check("fewer than a page", read_page([], [[2]], set(), 20), [2])
class Lazy:
    def __init__(self, k): self.k, self.read = k, 0
    def __iter__(self):
        for i in range(10000, 0, -1):
            self.read += 1
            yield i * 10 + self.k
many = [Lazy(k) for k in range(5)]
read_page(many[0], many[1:], set(), 10)
check("reads only what it needs", sum(x.read for x in many) < 100, True)
== hint
`heapq.merge(*lists, reverse=True)` hands you one id at a time, the newest first, and reads each list only as far as needed.
== hint
Filter before you count. If you cut to n first and then remove hidden posts, the page comes out short.
== hint
An account that grew past the threshold can have a post both pushed and pulled. The two copies arrive next to each other, so compare with the previous id.
== wrong
import heapq
from itertools import islice

def read_page(pushed, big_accounts, hidden, n):
    newest = islice(heapq.merge(pushed, *big_accounts, reverse=True), n)
    page = []
    for i in newest:
        if i not in hidden and i not in page:
            page.append(i)
    return page
== why
A merge of already sorted lists gives the newest items first without sorting anything else. Filtering inside the loop keeps the page full. Cutting first and filtering later would leave it short.
@end

## One feed opening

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

## Asking for the next page

The reply carries a **cursor**. To see why it's an id and not a page number, watch what numbers do while people keep posting.

@predict py Someone scrolls while a new post arrives. What do the two pages show?
feed = ["p5", "p4", "p3", "p2", "p1"]   # newest first

def page(number, size=2):
    start = (number - 1) * size
    return feed[start:start + size]

print(*page(1))
feed.insert(0, "p6")
print(*page(2))
== options
p5 p4\np3 p2
p5 p4\np4 p3
p6 p5\np3 p2
== output
p5 p4
p4 p3
== why
The new post pushed every other one down a place, so `p4` shows twice. A deletion does the opposite and hides a post. "The 2 posts older than `p4`" means the same thing however many have arrived since.
@end

@code py Cursor pages
`ids` is a feed, newest first. `page(ids, cursor, n)` returns the next `n` ids older than the cursor, together with the cursor for the page after. A `cursor` of `None` means start at the top. Return `None` as the next cursor when nothing older is left. The post the cursor names may have been deleted.
== starter
def page(ids, cursor, n):
    start = 0 if cursor is None else ids.index(cursor) + 1
    items = ids[start:start + n]
    return items, items[-1]
== solution
def page(ids, cursor, n):
    older = [i for i in ids if cursor is None or i < cursor]
    items = older[:n]
    more = len(older) > n
    return items, items[-1] if more else None
== tests
feed = [90, 80, 70, 60, 50]
check("first page", page(feed, None, 2), ([90, 80], 80))
check("second page", page(feed, 80, 2), ([70, 60], 60))
check("last page", page(feed, 60, 2), ([50], None))
check("new posts don't shift it", page([99, 95] + feed, 80, 2), ([70, 60], 60))
check("the cursor's post was deleted", page([90, 70, 60, 50], 80, 2), ([70, 60], 60))
check("ends exactly on a full page", page(feed, 70, 2), ([60, 50], None))
check("an empty feed", page([], None, 2), ([], None))
== hint
Don't look up where the cursor is. Keep the ids that are smaller than it.
== hint
There's another page only if more than `n` ids were older than the cursor.
== why
The starter stops with an error when the cursor's post is gone, and on an empty page. Comparing ids needs no such post to exist. A database does this with `where id < ? order by id desc limit ?`, which an index answers without walking past the earlier pages. It works because ids grow with time.
@end

@why Why a mix and not one rule
Reads far outnumber posts, which favours doing the work once, at write time. Follower counts are very uneven, and for the few huge accounts the same choice turns one post into tens of millions of writes. Each method is bad exactly where the other is good. The mix costs you two code paths and a threshold to tune, and an account that crosses the threshold needs care.
@end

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
