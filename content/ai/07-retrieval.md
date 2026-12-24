---
title: Retrieval (RAG)
goal: Give a model the right pages to answer from, and notice when it's looking at the wrong ones.
min: 18
needs: ai/embeddings, ai/prompting
---
The model doesn't know your company's holiday policy. So look up the relevant passages first and put them in the prompt. That's **retrieval-augmented generation**. The name is grand, but it's a search engine plus a prompt.

@quiz You have 80 pages of documentation in total. What do you build?
- A vector database with reranking | Not wrong, but a lot of machinery for 80 pages.
+ Nothing: put it all in the prompt, and use prompt caching | Right. Anthropic's published advice is that below about 200,000 tokens (some 500 pages), you may not need retrieval at all. Start there.

@end

When it's more than that: cut the documents into pieces (**chunks**), find the best ones, and answer from them.

@code py Cut with overlap
Cut a list of words into chunks of `size`, each starting `size - overlap` after the last. Don't produce a chunk that lies entirely inside the one before.
== starter
def chunks(words, size, overlap):
    return [words[i:i + size] for i in range(0, len(words), size)]
== solution
def chunks(words, size, overlap):
    out = []
    step = size - overlap
    for i in range(0, len(words), step):
        out.append(words[i:i + size])
        if i + size >= len(words):
            break
    return out
== tests
w = list("abcdefg")
check("overlapping", chunks(w, 4, 2), [list("abcd"), list("cdef"), list("efg")])
check("fits exactly", chunks(list("abcd"), 4, 2), [list("abcd")])
check("short text", chunks(["a"], 4, 1), [["a"]])
check("empty", chunks([], 4, 1), [])
== wrong
def chunks(words, size, overlap):
    return [words[i:i + size] for i in range(0, len(words), size - overlap)]
== hint
The step is `size - overlap`. When do you stop?
== why
The overlap saves sentences that lie on a cut. Better still, cut at headings and paragraphs, and add to each chunk where it's from. "It rose by 3%" is worthless without knowing *what* rose.
@end

Embeddings find meaning. For exact words, names and codes you want **BM25**, the classic ranking behind search engines. The idea: a word counts for more if it's **rare** overall, and for less with every repetition.

@code py BM25
Score each document for a query. For each query word: `idf × tf × (k+1) / (tf + k × (1 - b + b × len/avg))`, where tf is how often it's in the document, and `idf = ln(1 + (N - n + 0.5) / (n + 0.5))` with n = number of documents containing it. Use k = 1.5 and b = 0.75. Return the document positions, best first, leaving out those with score 0.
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
For each word: count the documents with it, work out idf, then add to each document's score.
== hint
Translate the formula piece by piece. `tf` is `d.count(word)`.
== why
From the 1990s, and still hard to beat for exact terms.
@end

Now combine both rankings. Their scores aren't comparable, but their **positions** are.

@code py Combine two rankings
**Reciprocal rank fusion**: an item gets `1 / (60 + position)` from each list it's in (positions start at 1). Return the items by their total, highest first. Break ties alphabetically.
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
== hint
A dictionary from item to total. Go through all the lists.
== why
In Anthropic's published tests, adding context to each chunk and combining embeddings with BM25 cut failed retrievals by 49%, and by 67% with a reranker on top. Measure whether that's true for **your** data.
@end

@quiz The answer is wrong. What do you check first?
- The model: try a larger one | If the right passage wasn't there, no model can answer.
+ Whether the right passage was among the ones retrieved | Right. Always measure the search **separately** from the answer. Most "the AI is wrong" cases are search errors.
- The prompt | That comes second.

@end

@ask
? How large should a chunk be?
Often a few hundred tokens. The right size is the one that wins your tests. Too small lacks context, and too large blurs the topic.
? What does a reranker do?
Search quickly finds 100 candidates. The reranker, a slower model, reads the question and each candidate **together** and picks the best few.
? What about access rights?
Filter **before** searching, by what this user may see. A model that has read a secret document can't be trusted to keep quiet about it.
@end

@card The RAG answer is wrong. First check? :: Whether the right passage was retrieved at all. Measure search and answer separately.
@card Why combine BM25 with embeddings? :: BM25 finds exact terms and codes, embeddings find meaning in other words.
