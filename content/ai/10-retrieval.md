---
title: Finding and answering
goal: Build hybrid search with reranking and answers that cite their sources.
min: 30
needs: ai/chunking, ai/embeddings
---
A library's help bot is asked "Can I renew a DVD?". It answers that all loans renew twice. The rules say DVDs can't be renewed at all.

@quiz What do you look at first?
- The model: try a larger one | If the rule about DVDs never reached the model, a larger one can't know it either.
+ Which passages the search put in the prompt for that question | Right. If the DVD rule isn't among them, the fault is in the search. If it is, the fault is in the prompt or the model.
- The prompt: tell it to be more careful | That may matter later. Until you've seen what the model was given, you're guessing.
@end

The bot uses **retrieval-augmented generation**, usually shortened to RAG: your program searches your chunks, puts the best ones in the prompt, and asks the model to answer from them. So there are two parts that can fail, and you test them apart.

## Two searches that fail differently

The last two lessons gave you search by embeddings, which finds other words for the same thing and fumbles exact codes. The classic word-matching method is **BM25**, and it's the reverse.

@rule How BM25 scores a document
1. A query word found in **few** documents counts for more than one found in many.
2. Each further repetition in a document adds **less** than the one before.
3. A **long** document is marked down, since it contains more words by chance.
4. A document's score is the sum over the query words. A word it lacks adds nothing.
@end

@code py BM25
For each query word, add `idf × tf × (k+1) / (tf + k × (1 - b + b × len/avg))` to each document's score. `tf` is how often the word is in the document, `len` is the document's length in words, `avg` the average length, and `idf = ln(1 + (N - n + 0.5) / (n + 0.5))`, where `N` counts all documents and `n` those containing the word. Return document positions, best first, leaving out scores of 0.
== starter
import math

def bm25(query, docs, k=1.5, b=0.75):
    docs = [d.lower().split() for d in docs]
    avg = sum(map(len, docs)) / len(docs)
    scores = [0.0] * len(docs)
    return []
== solution
import math

def bm25(query, docs, k=1.5, b=0.75):
    docs = [d.lower().split() for d in docs]
    avg = sum(map(len, docs)) / len(docs)
    scores = [0.0] * len(docs)
    for word in query.lower().split():
        n = sum(word in d for d in docs)
        if not n:
            continue
        idf = math.log(1 + (len(docs) - n + 0.5) / (n + 0.5))
        for i, d in enumerate(docs):
            tf = d.count(word)
            scores[i] += idf * tf * (k + 1) / (tf + k * (1 - b + b * len(d) / avg))
    ranked = sorted(range(len(docs)), key=lambda i: -scores[i])
    return [i for i in ranked if scores[i] > 0]
== tests
docs = ["the printer shows error E-4012", "the printer is the best the office has", "holiday rules for the office"]
check("the rare code decides", bm25("the error E-4012", docs)[0], 0)
check("only documents with a match", bm25("holiday", docs), [2])
check("no match", bm25("zebra", docs), [])
check("shorter wins with equal hits", bm25("tea", ["tea and a very long story about boats", "tea time"])[0], 1)
check("repeating helps less and less", bm25("tea milk", ["tea tea tea tea tea tea", "tea milk sugar cups pots pans"])[0], 1)
== hint
For each word: count the documents that have it, work out `idf`, then add to each document's score.
== hint
`tf` is `d.count(word)`. Skip a word that no document has.
== why
`idf` is rule 1, the `tf` fraction is rule 2 and the `len/avg` part is rule 3. `k` sets how fast repetitions stop counting, and `b` how strongly length is punished.
@end

Running both searches is called **hybrid search**. You then have two rankings to merge, and their scores don't share a scale.

@predict py Page X is best by meaning. Page Y is a fair match on both. Which does adding the scores pick?
keyword = {"X": 0.0, "Y": 4.0, "Z": 11.0}
meaning = {"X": 0.92, "Y": 0.80, "Z": 0.35}

total = {p: keyword[p] + meaning[p] for p in keyword}
print(sorted(total, key=total.get, reverse=True))
== output
['Z', 'Y', 'X']
== why
BM25 scores here run up to 11 and cosines stay below 1, so the keyword side decides almost everything and the meaning side hardly counts. Positions can be compared even when scores can't.
@end

**Reciprocal rank fusion** uses only positions. A page gets `1 / (60 + position)` from each list it's in, with positions starting at 1, and the totals are sorted. The 60 is a conventional choice that keeps first place from swamping everything else.

@walk text Fusing two rankings of four pages
== step
| row Keyword: C | A | D
| row Meaning: A | B | C
Page B doesn't appear in the keyword list at all.
== step
| C = 1/61 + 1/63 = 0.0323
C is first in one list and third in the other.
== step
| A = 1/62 + 1/61 = 0.0325
| ask: Who is ahead? :: A | C
A is second and first. Its two places add up to slightly more than C's first and third.
== step
| B = 1/62 = 0.0161
| D = 1/63 = 0.0159
Each is in one list only.
== step
| row Fused: A | C | B | D
Two decent places beat one good one.
@end

@code py Rank fusion
Return all items from all the rankings, highest total first. Break ties alphabetically.
== starter
def fuse(*rankings):
    return list(rankings[0])
== solution
def fuse(*rankings):
    score = {}
    for ranking in rankings:
        for position, item in enumerate(ranking, start=1):
            score[item] = score.get(item, 0) + 1 / (60 + position)
    return sorted(score, key=lambda x: (-score[x], x))
== tests
check("in both lists beats first in one", fuse(["a", "b"], ["c", "b"])[0], "b")
check("keeps everything", sorted(fuse(["a"], ["b"], ["c"])), ["a", "b", "c"])
check("one list stays as it is", fuse(["x", "y", "z"]), ["x", "y", "z"])
check("ties go alphabetically", fuse(["n"], ["m"]), ["m", "n"])
== hint
A dictionary from item to total. Go through every ranking.
== hint
`enumerate(ranking, start=1)` gives the positions.
== why
Fusion needs no tuning to your score scales, so it keeps working when you swap either search.
@end

## Around the search

A **reranker** can improve the top of the list. It's a slower model that reads the question and one candidate **together** and scores the pair, so it notices that a passage about renewing books doesn't answer a question about DVDs. It's too slow to run on every chunk, so you run it on the best few dozen from the cheaper searches.

Follow-up questions need work too. After "Can I renew a book?", the message "and a DVD?" doesn't say what is being asked, so searching for it finds little. Have a model rewrite it, using the conversation, into a **standalone query** such as "Can I renew a DVD loan?".

And some users may not read some documents. Remove those chunks **before** any of them can reach the model. A model that has been given a secret can't be trusted to keep it.

@code py Filter by access
Each chunk has `groups`, the groups allowed to read it. `allowed(chunks, user_groups, ranking, k)` returns the first `k` ids from `ranking` that the user may read. A user may read a chunk if they're in at least one of its groups.
== starter
def allowed(chunks, user_groups, ranking, k):
    top = ranking[:k]
    return [i for i in top if set(chunks[i]["groups"]) & set(user_groups)]
== solution
def allowed(chunks, user_groups, ranking, k):
    mine = [i for i in ranking if set(chunks[i]["groups"]) & set(user_groups)]
    return mine[:k]
== tests
chunks = {"pay": {"groups": ["hr"]}, "bonus": {"groups": ["hr"]}, "leave": {"groups": ["staff", "hr"]}, "desk": {"groups": ["staff"]}, "draft": {"groups": []}}
order = ["pay", "bonus", "draft", "leave", "desk"]
check("staff still get k results", allowed(chunks, ["staff"], order, 2), ["leave", "desk"])
check("hr sees the pay pages", allowed(chunks, ["hr"], order, 2), ["pay", "bonus"])
check("no groups, nothing", allowed(chunks, [], order, 3), [])
check("a chunk with no groups is for nobody", "draft" in allowed(chunks, ["hr", "staff"], order, 5), False)
== wrong
def allowed(chunks, user_groups, ranking, k):
    top = ranking[:k]
    return [i for i in top if set(chunks[i]["groups"]) & set(user_groups)]
== hint
Which should happen first, cutting to `k` or filtering?
== why
Cutting first can leave a user with nothing: if the best matches are closed to them, the pages they could read are already cut off. In a large system, do the filtering inside the database query.
@end

## Answers you can check

Tell the model to answer only from the passages, to quote the sentence it relied on, and to say that the answer isn't in the documents when it isn't. A quote can be invented too, so your program checks it.

@code py Verify the quotes
The model returns citations as `{"source": id, "quote": text}`. A citation holds if the source was among the passages you sent **and** the quote appears in that passage. Ignore differences in letter case and in runs of spaces or line breaks. Return the citations that don't hold. An empty quote never holds.
== starter
def bad_citations(passages, citations):
    everything = " ".join(passages.values())
    return [c for c in citations if c["quote"] not in everything]
== solution
def tidy(text):
    return " ".join(text.lower().split())

def bad_citations(passages, citations):
    bad = []
    for c in citations:
        source = passages.get(c["source"])
        quote = tidy(c["quote"])
        if source is None or not quote or quote not in tidy(source):
            bad.append(c)
    return bad
== tests
passages = {"loans": "Books renew twice.\nDVDs cannot be renewed.", "fines": "Fines are 20p a day."}
ok = {"source": "loans", "quote": "dvds cannot  be renewed."}
across = {"source": "loans", "quote": "twice. DVDs cannot"}
invented = {"source": "loans", "quote": "DVDs renew once."}
wrong_place = {"source": "fines", "quote": "Books renew twice."}
unknown = {"source": "opening", "quote": "Fines are 20p a day."}
empty = {"source": "fines", "quote": "  "}
check("a real quote holds", bad_citations(passages, [ok]), [])
check("line breaks don't matter", bad_citations(passages, [across]), [])
check("an invented quote is caught", bad_citations(passages, [ok, invented]), [invented])
check("a real quote from another source", bad_citations(passages, [wrong_place]), [wrong_place])
check("a source you never sent", bad_citations(passages, [unknown]), [unknown])
check("an empty quote", bad_citations(passages, [empty]), [empty])
== wrong
def bad_citations(passages, citations):
    everything = " ".join(passages.values())
    return [c for c in citations if c["quote"] not in everything]
== hint
Make both texts comparable first: `" ".join(text.lower().split())`.
== hint
Look only in the passage that the citation names. `passages.get` gives `None` for an unknown one.
== why
A quote that passes is really there. It doesn't prove that the answer follows from it, which is the second thing to measure.
@end

## Measure the search on its own

Collect real questions and note which chunk answers each. **Recall@k** is the share of the needed chunks that appear in the top k results. Also note the position of the first right one. Then judge separately whether answers are **faithful**: every claim supported by the passages that were sent.

@code py Recall at k
`results` maps a question to its ranked ids, and `needed` maps it to the set of ids that answer it. Return the average over questions of: needed ids found in the top `k`, divided by the number needed. Questions that need nothing are left out.
== starter
def recall_at_k(results, needed, k):
    hits = [bool(set(results[q][:k]) & needed[q]) for q in needed]
    return sum(hits) / len(hits)
== solution
def recall_at_k(results, needed, k):
    shares = [len(set(results[q][:k]) & ids) / len(ids) for q, ids in needed.items() if ids]
    return sum(shares) / len(shares)
== tests
results = {"q1": ["a", "b", "c"], "q2": ["x", "y", "z"], "q3": ["m"]}
needed = {"q1": {"a", "c"}, "q2": {"z"}, "q3": set()}
check("half of one, none of the other", recall_at_k(results, needed, 2), 0.25)
check("everything within three", recall_at_k(results, needed, 3), 1.0)
check("only the first place", recall_at_k(results, needed, 1), 0.25)
== wrong
def recall_at_k(results, needed, k):
    hits = [bool(set(results[q][:k]) & needed[q]) for q in needed if needed[q]]
    return sum(hits) / len(hits)
== hint
Work out one share per question, then average the shares.
== why
"Did we find anything useful?" hides that half of a two-part answer is missing. Questions with no answer in the documents need their own test: did the system say so?
@end

## Put it together

@code py A pipeline that knows when to say no
Write `answer(question, passages, search, model)`. `search(question)` returns `(id, score)` pairs, best first. Keep pairs with a score of at least `0.5`, at most two. If none is left, return `REFUSAL` **without calling the model**. Otherwise call `model(question, chosen)`, where `chosen` maps the kept ids to their text. It returns `{"text": ..., "source": ..., "quote": ...}`. If the source wasn't sent or the quote isn't in it, return `REFUSAL`. Else return the text followed by ` [source]`.
== starter
REFUSAL = "I can't find that in the documents."

def answer(question, passages, search, model):
    chosen = {i: passages[i] for i, score in search(question)}
    reply = model(question, chosen)
    return reply["text"]
== solution
REFUSAL = "I can't find that in the documents."

def answer(question, passages, search, model):
    kept = [i for i, score in search(question) if score >= 0.5][:2]
    if not kept:
        return REFUSAL
    chosen = {i: passages[i] for i in kept}
    reply = model(question, chosen)
    source = chosen.get(reply["source"])
    if source is None or not reply["quote"] or reply["quote"] not in source:
        return REFUSAL
    return f'{reply["text"]} [{reply["source"]}]'
== tests
passages = {"dvd": "DVDs cannot be renewed.", "book": "Books renew twice.", "fine": "Fines are 20p a day."}
calls = []
def model(reply):
    def run(question, chosen):
        calls.append(sorted(chosen))
        return reply
    return run
good = {"text": "No, DVDs can't be renewed.", "source": "dvd", "quote": "cannot be renewed"}
found = lambda q: [("dvd", 0.9), ("book", 0.6), ("fine", 0.55)]
nothing = lambda q: [("fine", 0.2), ("book", 0.1)]
check("answers with its source", answer("dvd?", passages, found, model(good)), "No, DVDs can't be renewed. [dvd]")
check("sends the two best", calls[-1], ["book", "dvd"])
calls.clear()
check("refuses when nothing matches", answer("parking?", passages, nothing, model(good)), REFUSAL)
check("without calling the model", calls, [])
check("an invented quote", answer("dvd?", passages, found, model({"text": "Yes.", "source": "dvd", "quote": "renew once"})), REFUSAL)
check("a source that wasn't sent", answer("dvd?", passages, found, model({"text": "20p.", "source": "fine", "quote": "20p a day"})), REFUSAL)
== wrong
REFUSAL = "I can't find that in the documents."
def answer(question, passages, search, model):
    chosen = {i: passages[i] for i, score in search(question)[:2]}
    reply = model(question, chosen)
    if reply["source"] not in passages or reply["quote"] not in passages[reply["source"]]:
        return REFUSAL
    return f'{reply["text"]} [{reply["source"]}]'
== hint
Do it in stages: filter and cut the search results, return early, call the model, check what came back.
== hint
Check the source against `chosen`, the passages you sent, and not against all of `passages`.
== why
Two refusals happen in code, so they don't depend on the model's good behaviour. The threshold of 0.5 is made up here, and yours comes from labelled examples as in the embeddings lesson.
@end

@why Why two searches and a fusion
Word search and vector search fail on different questions, so together they miss less than either alone. Merging by position avoids guessing how a BM25 score compares with a cosine. Anthropic reported, on its own test collections, that the share of needed passages missing from the top 20 fell from 5.7% to 2.9% with chunk context added and both searches combined, and to 1.9% with reranking as well. Your documents will give other numbers, which your recall test will show.
@end

@deep Searching more than once
Some questions need two facts from different places: "Is the DVD fine higher than the book fine?". **Agentic retrieval** lets the model call the search as a tool, read what came back and search again. It can answer more, at the price of more calls, more delay and a loop that needs a limit. The agents lessons build that loop.
@end

@ask
? How many passages should go in the prompt?
Enough that recall@k is high, and no more than you're willing to pay for. A reranker lets you fetch many and send few.
? Does RAG stop the model making things up?
It makes it much less likely when the right passage is there. It doesn't stop it, which is why you check quotes and measure faithfulness.
? Can a document attack my bot?
Yes. A retrieved passage can contain text that reads as instructions. Treat passages as data from outside, and read the security lesson before the bot can do anything but answer.
@end

@card The RAG answer is wrong. What do you check first? :: Whether the right passage was retrieved at all.
@card Why fuse rankings by position? :: Scores from different searches are on different scales, and positions can be compared.
@card Where does the access filter go? :: Before anything reaches the model, and before cutting to the top k.
