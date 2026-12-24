---
title: Feeds, live updates and search
goal: Know the three classic designs behind most apps, and when each breaks.
min: 13
needs: sys/databases
---
**The feed.** You open an app and see posts from the 300 people you follow. Two ways to build it:

- **On read:** when you open the app, fetch recent posts from all 300 and merge them. Posting is cheap, opening is expensive.
- **On write:** when someone posts, put it into every follower's ready-made feed. Opening is instant, posting is expensive.

@quiz Someone with 50 million followers posts. What goes wrong with "on write"?
- Nothing | One post becomes 50 million writes.
+ It takes minutes and slows everything else | Right. So big apps **mix**: on write for ordinary people, and on read for the few celebrities, merged when you open the app.
- The post is lost | It would arrive, just slowly.

@end

@code py Merge on read
Each person's posts are sorted, newest first, as `(time, text)`. Return the `n` newest over all of them, without sorting everything.
== starter
import heapq

def feed(posts_by_person, n):
    everything = [p for posts in posts_by_person for p in posts]
    return sorted(everything, reverse=True)[:n]
== solution
import heapq
from itertools import islice

def feed(posts_by_person, n):
    return list(islice(heapq.merge(*posts_by_person, reverse=True), n))
== tests
a = [(9, "a9"), (4, "a4")]; b = [(7, "b7"), (6, "b6"), (1, "b1")]
check("newest first", feed([a, b], 3), [(9, "a9"), (7, "b7"), (6, "b6")])
check("fewer than asked for", feed([a], 10), a)
check("nobody followed", feed([], 5), [])
class Lazy:
    def __init__(self, k): self.k, self.read = k, 0
    def __iter__(self):
        for i in range(10000, 0, -1): self.read += 1; yield (i * 10 + self.k, "x")
many = [Lazy(k) for k in range(5)]
feed(many, 10)
check("reads only what it needs", sum(m.read for m in many) < 100, True)
== hint
`heapq.merge` takes several sorted inputs and gives you the next one each time. Use `reverse=True` for newest first.
== hint
Take only the first n from it with `itertools.islice`.
== why
That's the "merge k sorted lists" pattern from the Patterns line, doing a real job.
@end

**Live updates.** How does a browser learn that something new has happened?

| Way | Fits | Cost |
|---|---|---|
| Ask every few seconds | rare changes, simple | many pointless requests |
| Server-sent events | news in one direction: prices, progress | one open connection |
| WebSocket | both directions: chat, games | open connections that remember who you are |

@quiz A chat app has 1 million open connections on 20 servers. Asha is on server 3, and Ben on server 17. How does her message reach him?
- Both must be on the same server | You can't arrange that for groups.
+ Server 3 publishes it, and server 17, which has subscribed for Ben, delivers it | Right. You need a shared directory or a publish/subscribe system between the servers. And save the message first, in case Ben is offline.
- Through the database, which each server checks every second | It works for a small app, but it's slow and heavy at this size.

@end

**Search.** `where text like '%tea%'` reads every row. Search engines turn it round: for each **word**, they store the list of documents containing it. That's an **inverted index**.

@code py A tiny search engine
Build an inverted index. `search` returns the ids of documents that contain **all** the words, sorted, ignoring capitals.
== starter
class Search:
    def __init__(self):
        self.index = {}   # word -> set of document ids

    def add(self, doc_id, text):
        pass

    def search(self, query):
        return []
== solution
import re

class Search:
    def __init__(self):
        self.index = {}

    def add(self, doc_id, text):
        for word in re.findall(r"\w+", text.lower()):
            self.index.setdefault(word, set()).add(doc_id)

    def search(self, query):
        words = re.findall(r"\w+", query.lower())
        if not words:
            return []
        sets = [self.index.get(w, set()) for w in words]
        return sorted(set.intersection(*sets))
== tests
s = Search()
s.add(1, "Green tea, hot."); s.add(2, "Black tea"); s.add(3, "Hot coffee")
check("one word", s.search("tea"), [1, 2])
check("all words", s.search("hot TEA"), [1])
check("punctuation doesn't matter", s.search("tea,"), [1, 2])
check("unknown word", s.search("tea milk"), [])
check("empty question", s.search(""), [])
== hint
`re.findall(r"\w+", text.lower())` gives you clean words.
== hint
Look up the set for each word, and take what they have in common.
== why
Real engines also **rank** the results. You'll build that ranking (BM25) on the AI line, where search is half of the job.
@end

@ask
? How do I page through a feed that keeps changing?
Not with "page 3", because new posts shift everything along. Say "the next 20 older than post 8812". That's cursor pagination.
? How do I keep the search index in step with the database?
Send each change through a queue to the index. It'll be a second or so behind, which is nearly always fine.
@end

@card Feed on read or on write? :: On write makes opening instant, but is expensive for people with many followers. Big apps mix the two.
@card What is an inverted index? :: For each word, the list of documents that contain it. It's what makes text search fast.
