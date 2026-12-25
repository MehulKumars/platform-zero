---
title: Search
goal: Build an inverted index, rank the results and keep the index in step.
min: 30
needs: sys/databases, sys/queues
---
A recipe site has 2 million recipes. Someone types "lemon rice", and the code runs `where body like '%lemon%' and body like '%rice%'`.

@quiz An ordinary index on `body` doesn't help this query. Why?
- The column is too long to index | Length is a nuisance, but it isn't the reason.
+ The index is sorted by the start of the text, and "lemon" can be anywhere | Right. It's like looking for every phone book entry with "son" somewhere in the middle: you read them all.
- `like` can never use an index | `like 'lemon%'` can, because it fixes the start.
@end

So the database reads every recipe. At 2 KB each that's 4 GB of text for one search. The way out is to do the reading **once**, when a recipe is saved, and write down which recipes contain each word.

That table is an **inverted index**: for each word (a **term**), the sorted list of the ids of documents that contain it, its **posting list**. A document is whatever you search: here, a recipe.

@rule From text to terms
1. **Tokenise:** cut the text into words.
2. **Lowercase** them, so "Lemon" and "lemon" are one term.
3. Optionally drop **stop words**, very common ones such as "the" and "with".
4. Optionally **stem**: cut words to a common form, so "baked" and "baking" both become "bake".
5. Add the document's id to each term's posting list, kept sorted.

The query goes through the **same** steps. If documents are stemmed and queries aren't, they miss each other.
@end

@walk text Indexing three recipes by hand
== step
| row Documents: 1: Lemon rice | 2: Rice with peas | 3: Baked lemon cake
Three tiny documents.
== step
| row Doc 1: lemon | rice
| lemon = [1]
| rice = [1]
Tokenise and lowercase document 1, then add its id under each term.
== step
| row Doc 2: rice | peas
| rice = [1, 2]
| peas = [2]
"with" is a stop word here, so it isn't stored.
== step
| ask: Which lists change for "Baked lemon cake", stemmed? :: lemon, and new ones for bake and cake | only lemon | lemon, rice and cake
| row Doc 3: bake | lemon | cake
| lemon = [1, 3]
| bake = [3]
| cake = [3]
"Baked" is stored as "bake".
== step
| row Query: lemon | rice
| out: [1]
To find documents with both words, take the ids that appear in both lists, `[1, 3]` and `[1, 2]`. No document text is read at all.
@end

@why Why do the work at write time?
A recipe is saved once and searched thousands of times. Turning text into word lists when it's saved moves the slow part to where it happens rarely. You pay with disk space for a second copy of the information, and with slower, later writes.
@end

@predict py What ends up in the index?
index = {}
docs = {1: "red red wine", 2: "Red soup"}

for doc_id, text in docs.items():
    for word in set(text.lower().split()):
        index.setdefault(word, []).append(doc_id)

print(sorted(index.items()))
== output
[('red', [1, 2]), ('soup', [2]), ('wine', [1])]
== why
`set` removes the repeated "red", so document 1 is listed once. Lowercasing makes "Red" and "red" one term. Because documents are added in id order, each list comes out sorted.
@end

@code py A tiny search engine
`add(doc_id, text)` indexes a document. `search(query)` returns the sorted ids of documents that contain **all** the words, ignoring capitals and punctuation.
== starter
import re

class Search:
    def __init__(self):
        self.index = {}   # term -> set of document ids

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
Look up the set for each word, and keep what they all share.
== wrong
import re
class Search:
    def __init__(self): self.index = {}
    def add(self, doc_id, text):
        for w in re.findall(r"\w+", text.lower()): self.index.setdefault(w, set()).add(doc_id)
    def search(self, query):
        found = set()
        for w in re.findall(r"\w+", query.lower()): found |= self.index.get(w, set())
        return sorted(found)
== why
Returning documents with **any** of the words is OR, and then the results grow with every word typed.
@end

Why keep posting lists **sorted**? Real lists hold millions of ids and live on disk. Two sorted lists can be intersected by walking down both at once, reading each a single time, without loading either into a set.

@viz AND by walking two sorted lists
`i` and `j` each point into one list. Watch which one moves.
== draw
a, b = [2, 4, 8, 9, 15, 20], [4, 5, 9, 20, 21]
i = j = 0
found = []
while i < len(a) and j < len(b):
    if a[i] == b[j]:
        found.append(a[i]); note = f"Both show **{a[i]}**, so it's in both lists. Keep it and move both pointers."
    elif a[i] < b[j]:
        note = f"{a[i]} is smaller than {b[j]}. Everything later in the second list is bigger still, so {a[i]} can't be there. Move `i`."
    else:
        note = f"{b[j]} is smaller than {a[i]}, so it can't be in the first list. Move `j`."
    show(array(a, name="lemon", i=i), array(b, name="rice", j=j), vars(found=str(found)), note=note)
    if a[i] == b[j]: i, j = i + 1, j + 1
    elif a[i] < b[j]: i += 1
    else: j += 1
show(array(a, name="lemon"), array(b, name="rice"), vars(found=str(found)), note="One list is used up, so nothing more can match.")
@end

@code py Intersect two posting lists
Return the ids in both sorted lists, in order, by walking them together. Don't build sets. The lists here are a special kind that counts how often you read them.
== starter
def both(a, b):
    return []
== solution
def both(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        x, y = a[i], b[j]
        if x == y:
            out.append(x)
            i += 1
            j += 1
        elif x < y:
            i += 1
        else:
            j += 1
    return out
== tests
check("some in common", both([2, 4, 8, 9, 15, 20], [4, 5, 9, 20, 21]), [4, 9, 20])
check("nothing in common", both([1, 3], [2, 4]), [])
check("an empty list", both([], [1]), [])
class Counted(list):
    reads = 0
    def __getitem__(self, i):
        Counted.reads += 1
        return list.__getitem__(self, i)
    def __iter__(self):
        for k in range(len(self)): yield self[k]
    def __contains__(self, x):
        return any(v == x for v in iter(self))
a, b = Counted(range(0, 2000, 2)), Counted(range(0, 3000, 3))
result = both(a, b)
check("right on long lists", result, list(range(0, 2000, 6)))
check("reads each list about once", Counted.reads < 8000, True)
== hint
Keep a position in each list. Compare the two ids at those positions.
== hint
If they differ, only the smaller one's position can move forward.
== wrong
def both(a, b):
    return [x for x in a if x in b]
== why
Searching the whole of `b` for every item of `a` takes up to 1,000 × 1,000 steps on lists of 1,000, instead of at most 2,000. Sorted order is what allows the single pass.
@end

## Which match comes first?

"lemon" may match 40,000 recipes, and the person looks at ten. So each match gets a score.

@rule What makes a document score higher
1. **Rare words weigh more.** A word found in few documents says more about them than a word found in most.
2. **Repeats help, less each time.** The tenth "lemon" adds much less than the second.
3. **Long documents are discounted**, since they contain more words by chance.
@end

The standard formula built on these three is called **BM25**. A simpler ancestor, **TF-IDF**, shows the first idea: multiply how often the word appears in the document (**term frequency**, TF) by how rare it is overall (**inverse document frequency**, IDF). One common IDF is `log(N / n)`, where `N` is the number of documents and `n` the number containing the word.

@walk text Which recipe is more about "saffron rice"?
There are 1,000 recipes. "rice" is in 500 of them, "saffron" in 10. Logarithms are base 10.
== step
| idf_rice = 0.3
| idf_saffron = 2
| expr~: log(1000/500) = 0.3 and log(1000/10) = 2
The rare word is worth far more.
== step
| row Doc A: rice ×6
| row Doc B: rice ×1 | saffron ×1
A says "rice" six times. B says each word once.
== step
| score_A = 1.8
| expr~: 6 × 0.3 = 1.8
Six uses of a common word, each worth 0.3. Saffron isn't in A, so it adds nothing.
== step
| ask: What is B's score? :: 2.3 | 0.6 | 2
| score_B = 2.3
| expr~: 1 × 0.3 + 1 × 2 = 2.3
B wins, although it matches fewer words in total. Counting matches alone would have ranked A first.
@end

@code py Rank by TF-IDF
`rank(docs, query)` gets `docs` as `{id: list of words}`. Score each document: for each query word, (times it appears in the document) × `log10(N / n)`. Return the ids with a score above 0, best first. Equal scores: smaller id first.
== starter
import math

def rank(docs, query):
    scores = {d: sum(words.count(q) for q in query) for d, words in docs.items()}
    return sorted((d for d in scores if scores[d] > 0), key=lambda d: (-scores[d], d))
== solution
import math

def rank(docs, query):
    scores = {d: 0 for d in docs}
    for q in query:
        n = sum(1 for words in docs.values() if q in words)
        if n == 0:
            continue
        weight = math.log10(len(docs) / n)
        for d, words in docs.items():
            scores[d] += words.count(q) * weight
    return sorted((d for d in scores if scores[d] > 0), key=lambda d: (-scores[d], d))
== tests
docs = {1: ["rice"] * 4, 2: ["rice", "saffron"], 3: ["rice", "peas"], 4: ["bread"]}
check("the rare word decides", rank(docs, ["saffron", "rice"]), [2, 1, 3])
check("more of the same word ranks higher", rank(docs, ["rice"]), [1, 2, 3])
check("an unknown word changes nothing", rank(docs, ["kale", "peas"]), [3])
check("a word in every document tells nothing apart", rank({1: ["a"], 2: ["a", "a"]}, ["a"]), [])
== hint
For each query word, first count how many documents contain it: that's `n`.
== hint
Skip words with `n == 0`, or you'd divide by zero.
== why
Your function reads every document, to keep it short. An engine reads only the posting lists of the query words, which also store each document's count.
@end

## More than one machine, and keeping up

A big index is split into shards, and there are two ways to cut it.

| Split by | Each shard holds | A query goes to | Cost |
|---|---|---|---|
| **document** | a full small index of some documents | every shard, then merge the best results | each query uses all shards |
| **term** | the whole posting list of some words | only the shards of the query's words | long lists must be sent between machines, and common words make hot shards |

Splitting by document is the common choice: adding a document touches one shard, and load spreads evenly.

The index is a **copy**, built from your database, which stays the source of truth. Don't write to both from your request handler: one write can fail. Write the recipe and an "index this" message to an outbox table in one transaction, and let a worker apply it, as in the transactions lesson. So search lags by a moment. And keep the ability to **rebuild** the whole index, for when you change the stemming or find a bug.

@quiz A recipe is deleted from the database, but still shows up in search. Which design lets this happen, and keeps happening?
- The index lags a second behind | That explains a moment, not a result that stays.
+ Only saves are sent to the indexer, and deletes aren't | Right. Every kind of change needs a message. Until it's fixed, a rebuild clears the ghosts.
- Search results come from the database | Then a deleted row couldn't appear at all.
@end

## Suggestions while you type

**Autocomplete** must answer on each key press, in a few tens of milliseconds. Ranking at that moment is too slow, so you store the answer: for each **prefix** (the first letters), the most popular few completions. A tree of letters that does this is called a **trie**.

@code py Top three for each prefix
`build(counts)` gets `{phrase: times searched}` and returns a dictionary from every prefix to its top 3 phrases, most searched first, equal counts alphabetically.
== starter
def build(counts):
    return {}
== solution
def build(counts):
    top = {}
    for phrase in sorted(counts, key=lambda p: (-counts[p], p)):
        for end in range(1, len(phrase) + 1):
            best = top.setdefault(phrase[:end], [])
            if len(best) < 3:
                best.append(phrase)
    return top
== tests
t = build({"rice": 90, "risotto": 40, "ribs": 70, "rolls": 80, "raita": 5})
check("one letter", t["r"], ["rice", "rolls", "ribs"])
check("two letters", t["ri"], ["rice", "ribs", "risotto"])
check("a full phrase", t["risotto"], ["risotto"])
check("no such prefix", t.get("x"), None)
check("ties go alphabetically", build({"b": 1, "ab": 1, "aa": 1})["a"], ["aa", "ab"])
== hint
`phrase[:1]`, `phrase[:2]` and so on are its prefixes.
== hint
If you go through the phrases from most to least searched, each prefix's list fills in the right order, and you stop at 3.
== why
A lookup is now one dictionary read. The cost moved to building it, which a job can do every few minutes from the search logs.
@end

@open Recipes are edited and deleted. Describe how the search index stays in step, what a user can notice, and how you'd repair it if messages were lost.
== model
Every create, edit and delete writes the change and an outbox message in one database transaction. A relay publishes messages to a queue, and an indexer applies them. Each message carries the recipe id and a version, so repeats are harmless and an old edit can't replace a newer one, and a delete is remembered so that it isn't undone. Users may see old results for a few seconds; the result page reads each hit from the database and drops those that no longer exist. I watch the age of the oldest message. For repair, a job rebuilds a new index from the database, catches up on changes made meanwhile, and switches search over to it.
== rubric
- The database is the source of truth, and changes reach the index through an outbox or change stream
- Deletes are sent too
- Repeats and disorder are handled, for example with versions
- Says what lag users see
- Can rebuild the index
@end

@deep The BM25 formula
For each query word, BM25 adds `idf × tf × (k1 + 1) / (tf + k1 × (1 - b + b × length / average length))`.

`tf` is the word's count in the document. `k1` (often between 1.2 and 2) sets how fast repeats stop helping: the fraction can never pass `k1 + 1`. `b` (often 0.75) sets how strongly long documents are discounted, from 0 (not at all) to 1 (fully).
@end

@ask
? Should I use my database's full-text search or a search engine?
Start with the database, for example PostgreSQL's full-text search: no second system and nothing to keep in step. Move to an engine such as Elasticsearch or OpenSearch when you need its ranking, language handling or scale.
? What about typos?
Engines match terms within a letter or two ("fuzzy" matching), or compare short runs of letters. It costs more work and returns looser results.
? Is search by meaning the same thing?
No. That compares lists of numbers produced by a model, so "citrus" can find "lemon". It's often used together with the word index, and the AI course builds it.
@end

@card What is an inverted index? :: For each term, a sorted list of the documents that contain it.
@card What makes a word weigh more in ranking? :: Being rare across the documents.
@card Is the search index the source of truth? :: No. It's a copy fed from the database, and it must be possible to rebuild it.
