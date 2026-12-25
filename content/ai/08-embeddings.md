---
title: Meaning as numbers
goal: Search by meaning, and know when it misses.
min: 28
needs: ai/tokens
---
A bank's help page has a search box. A customer who can't get in types what's on their mind.

@predict py Which article does word search like best?
docs = ["reset a forgotten password", "open a new savings account"]
query = "locked out of my account"

for doc in docs:
    shared = set(query.split()) & set(doc.split())
    print(len(shared))
== options
0\n1
1\n0
0\n0
== output
0
1
== why
The right article is the first, and it shares no word with the question. The wrong one shares "account" and wins. Word search matches spelling, and people describe one problem in many different words.
@end

What you want is to compare what the texts **mean**. An **embedding model** does the groundwork: you give it a text, and it gives back a list of numbers, always the same length for that model. A list of numbers used this way is called a **vector**. The model was trained so that texts with similar meanings get vectors that point in similar directions.

@sim embed
Here's a flattened map of some words. Tap three of them and see which words are nearest.
== why
Real vectors have hundreds or thousands of numbers, and this picture has two. No single number stands for something you could name, such as "about drinks". What carries meaning is which texts end up near which. Notice also where "sad" sits: beside "happy", because opposites are used in the same kind of sentence.
@end

No model runs on this page. Where an exercise needs vectors, they're small ones written by hand, and the arithmetic you do on them is the same as on real ones.

## Measuring how close two vectors are

Two measures come up everywhere. The **dot product** multiplies the vectors number by number and adds the results. The **length** of a vector is the square root of the sum of its squares.

@rule Comparing two vectors
| Measure | How | What it looks at |
|---|---|---|
| dot product | `a[0]*b[0] + a[1]*b[1] + ...` | direction **and** length |
| cosine similarity | dot product ÷ (length of a × length of b) | direction only, from -1 to 1 |

1. Cosine 1 means the same direction, 0 means a right angle, -1 means opposite.
2. If both vectors have length 1, the dot product **is** the cosine, since you'd divide by 1.
3. To **normalise** a vector, divide every number by its length. The result has length 1.
4. A vector you've cut short has lost length, so normalise it again.
@end

The two measures can disagree about which document is best.

@walk text Ranking three documents both ways
The query is q = (2, 1, 0). Its length is √5, about 2.24.
== step
| A = (2, 1, 0)
| B = (6, 0, 0)
| C = (1, 2, 2)
Three documents, as three tiny vectors.
== step
| dot A = 5
| dot B = 12
| dot C = 4
Multiply in pairs and add. For B that's 2×6 + 1×0 + 0×0 = 12. By dot product the order is **B, A, C**.
== step
| length A = 2.24
| length B = 6
| length C = 3
B is much longer than the others, and that helped its dot product.
== step
| ask: Which document will come first by cosine? :: A | B | C
| cosine A = 1.00
A points exactly the same way as the query: 5 ÷ (2.24 × 2.24) = 1.
== step
| cosine B = 0.89
| cosine C = 0.60
B gets 12 ÷ (2.24 × 6) and C gets 4 ÷ (2.24 × 3). The order is now **A, B, C**.
@end

@predict py
query = [1, 1]
docs = {"note": [1, 1], "manual": [5, 0]}

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def cosine(a, b):
    return dot(a, b) / (dot(a, a) ** 0.5 * dot(b, b) ** 0.5)

print(max(docs, key=lambda d: dot(query, docs[d])))
print(max(docs, key=lambda d: cosine(query, docs[d])))
== output
manual
note
== why
The dot products are 2 for the note and 5 for the manual, so length wins. The cosines are 1 and about 0.71, so direction wins. Whether your model returns vectors of length 1 is in its documentation, and if it doesn't, use cosine or normalise them yourself.
@end

@code py Cosine similarity and search
Write `cosine(a, b)`, then `nearest(query, items, k)`: the names of the `k` most similar items, best first. `items` maps names to vectors. A vector of zeros is similar to nothing, so give 0.
== starter
import math

def cosine(a, b):
    return sum(x * y for x, y in zip(a, b))

def nearest(query, items, k):
    return []
== solution
import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    size = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
    return dot / size if size else 0.0

def nearest(query, items, k):
    return sorted(items, key=lambda name: cosine(query, items[name]), reverse=True)[:k]
== tests
check("same direction", round(cosine([1, 2], [2, 4]), 6), 1.0)
check("right angle", cosine([1, 0], [0, 5]), 0.0)
check("opposite", round(cosine([1, 1], [-1, -1]), 6), -1.0)
check("zeros", cosine([0, 0], [1, 2]), 0.0)
items = {"tea": [0.9, 0.1], "coffee": [0.8, 0.3], "car": [0.0, 1.0], "truck": [10, 90]}
check("nearest two", nearest([1, 0.1], items, 2), ["tea", "coffee"])
check("asking for more than there are", nearest([0, 1], {"a": [0, 2]}, 5), ["a"])
== wrong
import math
def cosine(a, b): return sum(x * y for x, y in zip(a, b))
def nearest(query, items, k): return sorted(items, key=lambda n: cosine(query, items[n]), reverse=True)[:k]
== hint
Divide the dot product by the length of `a` times the length of `b`.
== hint
Check for a length of 0 before dividing.
== why
Without the division, `truck` beats `tea` for a question about drinks because its numbers are large.
@end

## A score is for ranking

A cosine of 0.8 doesn't mean "80% likely to be relevant". The numbers aren't probabilities, and each model spreads them differently: one might score unrelated texts around 0.1, another around 0.6. Search always returns a nearest item, even when nothing in your collection answers the question.

So if you want to say "nothing found", you need a cut-off score, and you find it from examples. Collect pairs of question and passage, mark by hand which are relevant, and see which cut-off sorts them best.

@code py Choose a threshold from labelled pairs
`pairs` is a list of `(score, relevant)`. A threshold `t` calls a pair relevant when `score >= t`. Return the threshold that gets the **most pairs right**. Try each score in the list, and also `float("inf")`, which lets nothing pass. If two thresholds tie, return the higher one.
== starter
def best_threshold(pairs):
    return 0.8
== solution
def best_threshold(pairs):
    def right(t):
        return sum((score >= t) == relevant for score, relevant in pairs)
    candidates = [score for score, _ in pairs] + [float("inf")]
    return max(candidates, key=lambda t: (right(t), t))
== tests
check("one model's scores", best_threshold([(0.91, True), (0.84, True), (0.79, False), (0.62, False)]), 0.84)
check("another model, another scale", best_threshold([(0.41, True), (0.38, True), (0.22, False), (0.19, False)]), 0.38)
check("one odd pair", best_threshold([(0.9, True), (0.7, False), (0.6, True), (0.5, True), (0.2, False)]), 0.5)
check("a tie takes the higher", best_threshold([(0.9, True), (0.7, False), (0.6, True), (0.3, False)]), 0.9)
check("nothing is relevant", best_threshold([(0.8, False), (0.7, False)]), float("inf"))
== wrong
def best_threshold(pairs):
    found = lambda t: sum(score >= t and relevant for score, relevant in pairs)
    return max([s for s, _ in pairs], key=lambda t: (found(t), t))
== hint
For one threshold, a pair is right when `(score >= t) == relevant`.
== hint
`max` with `key=lambda t: (right(t), t)` handles the tie.
== why
The two models in the tests need thresholds of 0.84 and 0.38, so a number copied from a blog post would be worthless. Counting only the relevant pairs you catch is the common mistake: the lowest threshold always catches them all. Which errors hurt more, a missed passage or a useless one, is your decision, and you can weight them.
@end

## Where it misses

Training on usage teaches a model what a text is **about**. Fine detail can drown in that.

@quiz Which pair is an embedding search most likely to treat as nearly the same?
- "How do I reset my password?" and "best pizza in Pune" | These are far apart in meaning, and the vectors will be too.
+ "The refund was approved" and "The refund was not approved" | Right. Same topic, nearly the same words, opposite meaning. Negation changes little in the vector. Let a model read the passages before you act on them.
- "The car won't start" and "My vehicle doesn't turn on" | These mean the same, so being close is correct.
@end

@quiz And which search do embeddings handle badly?
- "my screen stays black" | This is what they're good at: other words, same meaning.
+ "error E-4012" | Right. A code, a part number or a rare surname has little meaning to be near, and E-4012 and E-4021 look alike. Plain word search finds the exact string, which is why the retrieval lesson uses both.
- "how to get money back" | "Refund" shares no word with this, and embeddings will still find it.
@end

## Vectors belong to one model

Each model invents its own space. Number 17 from one model has nothing to do with number 17 from another, even when both vectors have the same length, so their similarity is noise and no error is raised. Store the model's name with your vectors. When you change model, embed every text again, which also means you must keep the texts.

@code py Guard the index against a model change
Finish `Index`. `search` takes a query vector and the name of the model that made it, and raises `ModelMismatch` if that isn't the index's model. `change_model` embeds every stored text again with the new model. If embedding any text fails, the index must stay **exactly as it was**.
== starter
class ModelMismatch(Exception):
    pass

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

class Index:
    def __init__(self, model, embed):
        self.model = model
        self.embed = embed
        self.texts = {}
        self.vectors = {}

    def add(self, doc_id, text):
        self.texts[doc_id] = text
        self.vectors[doc_id] = self.embed(text)

    def search(self, vector, model, k=1):
        # these vectors have length 1, so dot is the cosine
        return sorted(self.vectors, key=lambda d: -dot(vector, self.vectors[d]))[:k]

    def change_model(self, model, embed):
        self.model = model
        self.embed = embed
        for doc_id, text in self.texts.items():
            self.vectors[doc_id] = embed(text)
== solution
class ModelMismatch(Exception):
    pass

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

class Index:
    def __init__(self, model, embed):
        self.model = model
        self.embed = embed
        self.texts = {}
        self.vectors = {}

    def add(self, doc_id, text):
        self.texts[doc_id] = text
        self.vectors[doc_id] = self.embed(text)

    def search(self, vector, model, k=1):
        if model != self.model:
            raise ModelMismatch(f"index uses {self.model}, query uses {model}")
        return sorted(self.vectors, key=lambda d: -dot(vector, self.vectors[d]))[:k]

    def change_model(self, model, embed):
        vectors = {doc_id: embed(text) for doc_id, text in self.texts.items()}
        self.model, self.embed, self.vectors = model, embed, vectors
== tests
old = {"cats": [1, 0], "tax": [0, 1], "dogs": [0.8, 0.6]}.get
new = {"cats": [0, 1], "tax": [1, 0], "dogs": [0.6, 0.8]}.get
idx = Index("v1", old)
idx.add("a", "cats"); idx.add("b", "tax")
check("searches with its own model", idx.search([1, 0], "v1"), ["a"])
check("refuses another model's vector", raises(ModelMismatch, idx.search, [1, 0], "v2"), True)
def flaky(text):
    if text == "tax":
        raise RuntimeError("service down")
    return [0, 1]
check("a failed change raises", raises(RuntimeError, idx.change_model, "v2", flaky), True)
check("and keeps the old name", idx.model, "v1")
check("and keeps every old vector", idx.vectors, {"a": [1, 0], "b": [0, 1]})
idx.change_model("v2", new)
check("after a change the new model works", idx.search([0, 1], "v2"), ["a"])
check("and the old one is refused", raises(ModelMismatch, idx.search, [1, 0], "v1"), True)
idx.add("c", "dogs")
check("later texts use the new model", idx.vectors["c"], [0.6, 0.8])
== hint
The first fix is one `if` at the top of `search`.
== hint
In `change_model`, which lines change the index before you know that every text can be embedded?
== hint
Build the new vectors in a new dictionary. Assign the three attributes only after it's complete.
== why
The starter renames the index first and then replaces vectors one by one. A failure halfway leaves some from each model under the new name, and searches return nonsense with no error. Build the new one beside the old, then switch. Real systems do the same with a second table or index.
@end

## Searching many vectors

**Exact search** compares the query with every vector. It's correct and, for thousands of texts, fast enough. An **approximate index** skips most of the collection to answer faster. HNSW, a common kind, links each vector to some of its neighbours and walks those links towards the query.

The price is **recall**: the share of the true nearest items that you get back. An approximate index can miss some. It also interacts badly with filters. If the index first picks 40 candidates and your filter (say, "only this customer's files") is applied afterwards, you may be left with three, or none, although thousands of files match. Some databases can keep scanning until there are enough. pgvector, a vector extension for PostgreSQL, calls this iterative index scans.

@quiz You're adding search to an app with 3,000 help articles. What do you build first?
- A vector database, with an approximate index tuned for speed | That solves a speed problem you don't have, and adds a system to run and the chance of missed results.
+ Exact search over the vectors, kept where your data already is, and a set of test questions | Right. Measure whether it finds the right article. Add an index or another system when a measurement asks for one.
- A fine-tuned model that has memorised the articles | It would forget details, and every edit would mean training again.
@end

@why Why vectors, with their blind spots
Matching words fails whenever people and documents use different ones. A model trained on huge amounts of text learns that "locked out" and "forgotten password" turn up in related places, and puts their vectors close. The same habit blurs things that matter to you: two error codes, or a sentence and its negation, also turn up in similar places. You gain matching by meaning and give up exactness, so keep an exact search beside it.
@end

@deep Shorter vectors
Some models are trained so that the first part of a vector works as a smaller vector on its own, and their APIs let you ask for fewer numbers. Smaller vectors take less space and compare faster, and rank somewhat worse. If you cut them yourself, normalise afterwards, and check the model's documentation that cutting is meant to work at all.
@end

@ask
? How much text goes into one embedding?
One vector has to stand for everything in the text, so a whole manual in one vector matches nothing well. Cut documents into pieces first. That's the next lesson.
? Do the question and the documents need the same treatment?
The same model, always. Some models also let you say whether a text is a query or a document, or expect a short prefix saying so. Follow the model's documentation.
? Can I turn a vector back into its text?
There's no button for it, but researchers have recovered much of a text from its embedding. Protect vectors as you protect the texts.
@end

@card What does cosine similarity measure? :: How much two vectors point the same way: the dot product divided by both lengths.
@card What do embeddings capture badly? :: Exact codes, names and numbers, and negation.
@card You change embedding model. What must you do? :: Embed every stored text again: vectors from different models can't be compared.
