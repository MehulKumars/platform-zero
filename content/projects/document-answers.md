---
kind: capstone
title: Answers from company documents
pitch: A question answering tool over an HR folder that shows its sources, says when it does not know, and proves which version is better.
line: ai
kit: py
level: 2
hours: 6
skills: chunking, BM25, vector search, citations, refusal, evaluation
needs: ai/embeddings, ai/retrieval, ai/evals
stretch: Run the same evaluation with a real embedding model on your own machine; Let a language model write the answer from the retrieved passages, and score whether every sentence is supported; Grow the evaluation set from questions people really asked
---
Meera is the only HR person at a 200 person design firm. "I get the same questions all week. How much leave do I have, what can I claim for a taxi, when is the laptop replaced. It's all written down. Nobody reads it."

She has a folder of documents. "Oh, and the old travel policy is still in there. It says it's superseded at the top. Please don't quote it at anyone."

What she needs: an answer in the documents' own words, with where it came from. When the folder doesn't say, the tool must admit it. "A made up answer about somebody's salary would end this project."

There's no model to call here. Retrieval, citations, refusal and evaluation are yours to build, and they're most of a real system. Where a language model or a real embedding model would change things, the milestones say so.

@start
== starter
DOCS = {
    "leave.md": """# Leave
## Annual leave
Full time staff get 18 days of paid annual leave each calendar year. Leave builds up at one and a half days a month. You can carry up to 6 unused days into the next year, and they expire on 31 March.

## Sick leave
You get 10 days of paid sick leave a year. A doctor's note is needed only for an absence longer than 2 days in a row. Unused sick leave does not carry over.

## Parental leave
The parent who gives birth gets 26 weeks of paid parental leave. Other parents get 4 weeks, to be taken within six months of the birth or adoption.
""",
    "travel.md": """# Travel and expenses
## Flights and trains
Book economy class. Flights longer than 6 hours may be booked in premium economy with a manager's approval.

## Meals and taxis
While travelling you can claim meals up to Rs 1200 a day. Taxi fares are reimbursed with a receipt. Alcohol is never reimbursed.

## Claiming
Submit expense claims within 30 days, with receipts. Approved claims are paid with the next salary.
""",
    "travel-2023.md": """SUPERSEDED by travel.md. Kept for audit.
## Meals and taxis
While travelling you can claim meals up to Rs 700 a day. Taxi fares are reimbursed up to Rs 500.
""",
    "equipment.md": """# Equipment
## Laptops
Laptops are replaced every 4 years, or sooner if a repair would cost more than the laptop is worth. Report a lost or stolen laptop to IT within 24 hours.

## Home office
New staff can claim up to Rs 15000 once for a chair, desk or monitor for working at home.
""",
}

# Filler words that say nothing about what a question is after.
STOP = set("a an and are as at be by can do does for from get how i if in is it may me much my of on or our per than the their them there this to up was we what when where which who will with you your many long am have has".split())

def chunks(docs, size=60):
    """[{"id": "leave.md#1", "doc": "leave.md", "heading": "Annual leave", "text": "..."}, ...]"""
    out = []
    return out
@end

@milestone Cut the documents into chunks
Search works on passages, so cut each document into **chunks**. Write `chunks(docs, size=60)`, returning a list of `{"id", "doc", "heading", "text"}`.

- A line starting with `#` is a heading. A chunk never crosses one. A heading with no text under it makes no chunk.
- Join paragraphs under one heading while the chunk stays within `size` words. Cut a longer paragraph between sentences.
- Ids are `name#1`, `name#2` and so on, per document.
- Skip a document whose first line says `SUPERSEDED`.
== tests
cs = chunks(DOCS)
check("one chunk per section", [c["heading"] for c in cs if c["doc"] == "leave.md"], ["Annual leave", "Sick leave", "Parental leave"])
check("ids count from 1 inside each document", [c["id"] for c in cs if c["doc"] == "equipment.md"], ["equipment.md#1", "equipment.md#2"])
check("the old policy is left out", any(c["doc"] == "travel-2023.md" for c in cs), False)
long = {"x.md": "## Rules\n" + " ".join(f"Rule {i} has five words." for i in range(30))}
parts = chunks(long, size=20)
check("a long section is cut into several", len(parts) >= 8, True)
check("none is longer than the size", max(len(p["text"].split()) for p in parts) <= 20, True)
check("cuts fall between sentences", all(p["text"].startswith("Rule") and p["text"].endswith(".") for p in parts), True)
check("nothing is lost, and each part keeps its heading", (" ".join(p["text"] for p in parts) == long["x.md"].split("\n")[1], {p["heading"] for p in parts}), (True, {"Rules"}))
check("short paragraphs under one heading stay together", len(chunks({"y.md": "## A\nOne.\n\nTwo."})), 1)
== hint
Do one document at a time, and keep a "current chunk" that you write out when a heading comes or it would grow too big.
== hint
Split the body at blank lines. A block that starts with `#` gives you the new heading, and may have text under it on the next lines.
== hint
`re.split(r"(?<=[.!?]) +", paragraph)` cuts after a full stop and keeps the stop.
== hint
Write out the last chunk when a document ends. It is the one that usually goes missing.
== solution
import re

DOCS = {
    "leave.md": """# Leave
## Annual leave
Full time staff get 18 days of paid annual leave each calendar year. Leave builds up at one and a half days a month. You can carry up to 6 unused days into the next year, and they expire on 31 March.

## Sick leave
You get 10 days of paid sick leave a year. A doctor's note is needed only for an absence longer than 2 days in a row. Unused sick leave does not carry over.

## Parental leave
The parent who gives birth gets 26 weeks of paid parental leave. Other parents get 4 weeks, to be taken within six months of the birth or adoption.
""",
    "travel.md": """# Travel and expenses
## Flights and trains
Book economy class. Flights longer than 6 hours may be booked in premium economy with a manager's approval.

## Meals and taxis
While travelling you can claim meals up to Rs 1200 a day. Taxi fares are reimbursed with a receipt. Alcohol is never reimbursed.

## Claiming
Submit expense claims within 30 days, with receipts. Approved claims are paid with the next salary.
""",
    "travel-2023.md": """SUPERSEDED by travel.md. Kept for audit.
## Meals and taxis
While travelling you can claim meals up to Rs 700 a day. Taxi fares are reimbursed up to Rs 500.
""",
    "equipment.md": """# Equipment
## Laptops
Laptops are replaced every 4 years, or sooner if a repair would cost more than the laptop is worth. Report a lost or stolen laptop to IT within 24 hours.

## Home office
New staff can claim up to Rs 15000 once for a chair, desk or monitor for working at home.
""",
}

# Filler words that say nothing about what a question is after.
STOP = set("a an and are as at be by can do does for from get how i if in is it may me much my of on or our per than the their them there this to up was we what when where which who will with you your many long am have has".split())

def pieces(paragraph, size):
    """A long paragraph, cut between sentences."""
    part = []
    for sentence in re.split(r"(?<=[.!?]) +", paragraph):
        if part and len(" ".join(part + [sentence]).split()) > size:
            yield " ".join(part)
            part = []
        part.append(sentence)
    if part:
        yield " ".join(part)

def chunks(docs, size=60):
    """[{"id": "leave.md#1", "doc": "leave.md", "heading": "Annual leave", "text": "..."}, ...]"""
    out = []
    for name, body in docs.items():
        if "SUPERSEDED" in body.strip().split("\n")[0].upper():
            continue
        heading, count, current = "", 0, []

        def flush():
            nonlocal count, current
            if current:
                count += 1
                out.append({"id": f"{name}#{count}", "doc": name, "heading": heading, "text": " ".join(current)})
                current = []

        for block in re.split(r"\n\s*\n|\n(?=#)", body):
            block = block.strip()
            while block.startswith("#"):
                flush()
                first, _, block = block.partition("\n")
                heading = first.lstrip("#").strip()
                block = block.strip()
            for piece in pieces(" ".join(block.split()), size):
                if not piece:
                    continue
                if current and len(" ".join(current + [piece]).split()) > size:
                    flush()
                current.append(piece)
        flush()
    return out
== why
Chunk size is a trade-off. Small chunks point precisely and lose context: "Other parents get 4 weeks" means little without its heading. Large chunks keep context and drag in unrelated facts. Headings are the cheapest good cut, because a person already decided what belongs together.
@end

@milestone Search by keywords
Write `tokens(text)` and a class `Index(chunks)`.

- `tokens` returns the lowercase words and numbers, leaving out those in `STOP` (given at the top), and with plurals folded: `taxis` to `taxi`, `policies` to `policy`.
- `index.idf(word)`: `log(1 + (N - df + 0.5) / (df + 0.5))`, where `N` is the number of chunks and `df` the number containing the word.
- `index.keyword(question, k=3)` returns `[(score, id)]`, best first, only scores above 0. Score with **BM25** (k1 = 1.5, b = 0.75) over heading plus text. `index.chunks` maps ids to chunks.
== tests
ix = Index(chunks(DOCS))
check("words are lowercased, plurals folded, filler dropped", tokens("How many Taxis can the policies cover?"), ["taxi", "policy", "cover"])
check("the right section comes first", ix.keyword("How many days of sick leave?")[0][1], "leave.md#2")
check("a rare word beats a common one", ix.keyword("days for a laptop")[0][1], "equipment.md#1")
check("no shared words, no results", ix.keyword("Is there a gym membership?"), [])
check("at most k", len(ix.keyword("leave days", k=2)), 2)
check("scores go down the list", [s for s, _ in ix.keyword("paid leave")] == sorted([s for s, _ in ix.keyword("paid leave")], reverse=True), True)
check("rarer words weigh more", ix.idf("laptop") > ix.idf("day"), True)
== hint
BM25 adds, for every question word found in the chunk: `idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * length / average))`.
== hint
`Counter` gives you the counts per chunk, and another one over the sets of words gives `df`.
== hint
Sort by `(-score, id)`, so that equal scores always come out in the same order.
== solution
import math
import re
from collections import Counter

DOCS = {
    "leave.md": """# Leave
## Annual leave
Full time staff get 18 days of paid annual leave each calendar year. Leave builds up at one and a half days a month. You can carry up to 6 unused days into the next year, and they expire on 31 March.

## Sick leave
You get 10 days of paid sick leave a year. A doctor's note is needed only for an absence longer than 2 days in a row. Unused sick leave does not carry over.

## Parental leave
The parent who gives birth gets 26 weeks of paid parental leave. Other parents get 4 weeks, to be taken within six months of the birth or adoption.
""",
    "travel.md": """# Travel and expenses
## Flights and trains
Book economy class. Flights longer than 6 hours may be booked in premium economy with a manager's approval.

## Meals and taxis
While travelling you can claim meals up to Rs 1200 a day. Taxi fares are reimbursed with a receipt. Alcohol is never reimbursed.

## Claiming
Submit expense claims within 30 days, with receipts. Approved claims are paid with the next salary.
""",
    "travel-2023.md": """SUPERSEDED by travel.md. Kept for audit.
## Meals and taxis
While travelling you can claim meals up to Rs 700 a day. Taxi fares are reimbursed up to Rs 500.
""",
    "equipment.md": """# Equipment
## Laptops
Laptops are replaced every 4 years, or sooner if a repair would cost more than the laptop is worth. Report a lost or stolen laptop to IT within 24 hours.

## Home office
New staff can claim up to Rs 15000 once for a chair, desk or monitor for working at home.
""",
}

# Filler words that say nothing about what a question is after.
STOP = set("a an and are as at be by can do does for from get how i if in is it may me much my of on or our per than the their them there this to up was we what when where which who will with you your many long am have has".split())

def pieces(paragraph, size):
    """A long paragraph, cut between sentences."""
    part = []
    for sentence in re.split(r"(?<=[.!?]) +", paragraph):
        if part and len(" ".join(part + [sentence]).split()) > size:
            yield " ".join(part)
            part = []
        part.append(sentence)
    if part:
        yield " ".join(part)

def chunks(docs, size=60):
    """[{"id": "leave.md#1", "doc": "leave.md", "heading": "Annual leave", "text": "..."}, ...]"""
    out = []
    for name, body in docs.items():
        if "SUPERSEDED" in body.strip().split("\n")[0].upper():
            continue
        heading, count, current = "", 0, []

        def flush():
            nonlocal count, current
            if current:
                count += 1
                out.append({"id": f"{name}#{count}", "doc": name, "heading": heading, "text": " ".join(current)})
                current = []

        for block in re.split(r"\n\s*\n|\n(?=#)", body):
            block = block.strip()
            while block.startswith("#"):
                flush()
                first, _, block = block.partition("\n")
                heading = first.lstrip("#").strip()
                block = block.strip()
            for piece in pieces(" ".join(block.split()), size):
                if not piece:
                    continue
                if current and len(" ".join(current + [piece]).split()) > size:
                    flush()
                current.append(piece)
        flush()
    return out


def stem(word):
    if len(word) > 3 and word.endswith("ies"):
        return word[:-3] + "y"
    if len(word) > 3 and word.endswith("s") and not word.endswith("ss"):
        return word[:-1]
    return word

def tokens(text):
    return [stem(w) for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOP]

class Index:
    def __init__(self, chunks):
        self.chunks = {c["id"]: c for c in chunks}
        self.words = {c["id"]: tokens(c["heading"] + " " + c["text"]) for c in chunks}
        self.average = sum(map(len, self.words.values())) / max(1, len(self.words))
        self.df = Counter(w for ws in self.words.values() for w in set(ws))

    def idf(self, word):
        """Rare words weigh more."""
        n, df = len(self.words), self.df.get(word, 0)
        return math.log(1 + (n - df + 0.5) / (df + 0.5))

    def keyword(self, question, k=3):
        """[(score, chunk id)], best first, BM25."""
        scored = []
        for cid, ws in self.words.items():
            counts = Counter(ws)
            score = 0
            for w in set(tokens(question)):
                tf = counts[w]
                if tf:
                    score += self.idf(w) * tf * 2.5 / (tf + 1.5 * (0.25 + 0.75 * len(ws) / self.average))
            if score > 0:
                scored.append((round(score, 6), cid))
        return sorted(scored, key=lambda x: (-x[0], x[1]))[:k]
== why
Keyword search is old, fast and explainable: you can say exactly why a passage matched. It still often wins for names, codes and numbers. Its blind spot is wording: a question about "holiday" finds nothing in a document that says "annual leave".
@end

@milestone Vectors and hybrid search
Real systems also turn text into vectors with an embedding model. You can't call one here, so build a stand-in.

- `embed(text, dim=512)`: for every token, wrap it as `^word$`, take each run of three characters, hash it with `md5` into one of `dim` slots (use at least four bytes of the hash) and add 1. Scale the vector to length 1.
- `cosine(a, b)`.
- The index embeds the same heading plus text that keywords search.
- `index.vector(question, k=3, floor=0.15)`: `[(similarity, id)]` at or above `floor`.
- `index.search(question, k=3, mode="hybrid")` returns ids. `"keyword"` and `"vector"` use one ranking. `"hybrid"` takes the top 10 of both and adds `1 / (60 + place)` for each appearance.
== tests
ix = Index(chunks(DOCS))
check("an embedding has length 1", round(sum(v * v for v in embed("annual leave")), 6), 1.0)
check("the same text gives the same vector", embed("laptop") == embed("Laptops"), True)
check("word forms look alike", cosine(embed("reimbursement"), embed("reimbursed")) > 0.6, True)
q = "reimbursing"
check("keywords alone miss this word form", ix.search(q, mode="keyword"), [])
check("pieces of words find it", ix.search(q, mode="vector")[0], "travel.md#2")
check("hybrid finds it too", ix.search(q)[0], "travel.md#2")
check("hybrid keeps what keywords get right", ix.search("How many days of sick leave?")[0], "leave.md#2")
check("nothing alike, nothing returned", ix.search("zzz qqq"), [])
check("at most k", len(ix.search("leave", k=2)), 2)
== hint
Python's `hash()` changes between runs. `int.from_bytes(hashlib.md5(s.encode()).digest()[:4], "big")` doesn't.
== hint
When both vectors have length 1, the cosine is the sum of the products.
== hint
Merging by **place** avoids comparing BM25 scores with similarities, which are on different scales.
== solution
import hashlib
import math
import re
from collections import Counter

DOCS = {
    "leave.md": """# Leave
## Annual leave
Full time staff get 18 days of paid annual leave each calendar year. Leave builds up at one and a half days a month. You can carry up to 6 unused days into the next year, and they expire on 31 March.

## Sick leave
You get 10 days of paid sick leave a year. A doctor's note is needed only for an absence longer than 2 days in a row. Unused sick leave does not carry over.

## Parental leave
The parent who gives birth gets 26 weeks of paid parental leave. Other parents get 4 weeks, to be taken within six months of the birth or adoption.
""",
    "travel.md": """# Travel and expenses
## Flights and trains
Book economy class. Flights longer than 6 hours may be booked in premium economy with a manager's approval.

## Meals and taxis
While travelling you can claim meals up to Rs 1200 a day. Taxi fares are reimbursed with a receipt. Alcohol is never reimbursed.

## Claiming
Submit expense claims within 30 days, with receipts. Approved claims are paid with the next salary.
""",
    "travel-2023.md": """SUPERSEDED by travel.md. Kept for audit.
## Meals and taxis
While travelling you can claim meals up to Rs 700 a day. Taxi fares are reimbursed up to Rs 500.
""",
    "equipment.md": """# Equipment
## Laptops
Laptops are replaced every 4 years, or sooner if a repair would cost more than the laptop is worth. Report a lost or stolen laptop to IT within 24 hours.

## Home office
New staff can claim up to Rs 15000 once for a chair, desk or monitor for working at home.
""",
}

# Filler words that say nothing about what a question is after.
STOP = set("a an and are as at be by can do does for from get how i if in is it may me much my of on or our per than the their them there this to up was we what when where which who will with you your many long am have has".split())

def pieces(paragraph, size):
    """A long paragraph, cut between sentences."""
    part = []
    for sentence in re.split(r"(?<=[.!?]) +", paragraph):
        if part and len(" ".join(part + [sentence]).split()) > size:
            yield " ".join(part)
            part = []
        part.append(sentence)
    if part:
        yield " ".join(part)

def chunks(docs, size=60):
    """[{"id": "leave.md#1", "doc": "leave.md", "heading": "Annual leave", "text": "..."}, ...]"""
    out = []
    for name, body in docs.items():
        if "SUPERSEDED" in body.strip().split("\n")[0].upper():
            continue
        heading, count, current = "", 0, []

        def flush():
            nonlocal count, current
            if current:
                count += 1
                out.append({"id": f"{name}#{count}", "doc": name, "heading": heading, "text": " ".join(current)})
                current = []

        for block in re.split(r"\n\s*\n|\n(?=#)", body):
            block = block.strip()
            while block.startswith("#"):
                flush()
                first, _, block = block.partition("\n")
                heading = first.lstrip("#").strip()
                block = block.strip()
            for piece in pieces(" ".join(block.split()), size):
                if not piece:
                    continue
                if current and len(" ".join(current + [piece]).split()) > size:
                    flush()
                current.append(piece)
        flush()
    return out


def stem(word):
    if len(word) > 3 and word.endswith("ies"):
        return word[:-3] + "y"
    if len(word) > 3 and word.endswith("s") and not word.endswith("ss"):
        return word[:-1]
    return word

def tokens(text):
    return [stem(w) for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOP]

def embed(text, dim=512):
    """A stand-in for an embedding: pieces of words, hashed into a fixed number of slots."""
    vec = [0.0] * dim
    for word in tokens(text):
        padded = f"^{word}$"
        for i in range(len(padded) - 2):
            slot = int.from_bytes(hashlib.md5(padded[i:i + 3].encode()).digest()[:4], "big")
            vec[slot % dim] += 1.0
    norm = math.sqrt(sum(v * v for v in vec))
    return [v / norm for v in vec] if norm else vec

def cosine(a, b):
    return sum(x * y for x, y in zip(a, b) if x)

class Index:
    def __init__(self, chunks):
        self.chunks = {c["id"]: c for c in chunks}
        self.words = {c["id"]: tokens(c["heading"] + " " + c["text"]) for c in chunks}
        self.average = sum(map(len, self.words.values())) / max(1, len(self.words))
        self.df = Counter(w for ws in self.words.values() for w in set(ws))
        self.vectors = {c["id"]: embed(c["heading"] + " " + c["text"]) for c in chunks}

    def idf(self, word):
        """Rare words weigh more."""
        n, df = len(self.words), self.df.get(word, 0)
        return math.log(1 + (n - df + 0.5) / (df + 0.5))

    def keyword(self, question, k=3):
        """[(score, chunk id)], best first, BM25."""
        scored = []
        for cid, ws in self.words.items():
            counts = Counter(ws)
            score = 0
            for w in set(tokens(question)):
                tf = counts[w]
                if tf:
                    score += self.idf(w) * tf * 2.5 / (tf + 1.5 * (0.25 + 0.75 * len(ws) / self.average))
            if score > 0:
                scored.append((round(score, 6), cid))
        return sorted(scored, key=lambda x: (-x[0], x[1]))[:k]

    def vector(self, question, k=3, floor=0.15):
        """[(similarity, chunk id)] for chunks that are at least somewhat alike."""
        q = embed(question)
        scored = [(round(cosine(q, v), 6), cid) for cid, v in self.vectors.items()]
        return sorted([x for x in scored if x[0] >= floor], key=lambda x: (-x[0], x[1]))[:k]

    def search(self, question, k=3, mode="hybrid"):
        """Chunk ids. "hybrid" merges the two rankings by their positions."""
        if mode == "keyword":
            return [cid for _, cid in self.keyword(question, k)]
        if mode == "vector":
            return [cid for _, cid in self.vector(question, k)]
        points = Counter()
        for ranking in (self.keyword(question, 10), self.vector(question, 10)):
            for place, (_, cid) in enumerate(ranking, 1):
                points[cid] += 1 / (60 + place)
        return sorted(points, key=lambda cid: (-points[cid], cid))[:k]
== why
Be clear about what this stand-in is. It sees **spelling**, so "reimbursing" lands near "reimbursed". It does not see meaning: "holiday" and "annual leave" share no letters, and a real embedding model would connect them. The interface is the same, so swapping one in changes `embed` and little else. Then rerun your evaluation, because the thresholds will be wrong.
@end

@milestone Answer, with the source
Write `answer(index, question, mode="hybrid")`, returning `{"answer": sentence, "sources": [chunk id]}`. The answer is one sentence **copied** from one of the top 3 chunks: the one that covers most of the question, rarer words counting more, with some credit for words in the chunk's heading. With no chunks, return `None` and an empty list.
== tests
ix = Index(chunks(DOCS))
a = answer(ix, "How many days of annual leave do I get?")
check("the sentence that says it", "18 days" in a["answer"], True)
check("with its source", a["sources"], ["leave.md#1"])
check("an answer is copied, never written", all(answer(ix, q)["answer"] in ix.chunks[answer(ix, q)["sources"][0]]["text"] for q in ["When are laptops replaced?", "What can I claim for meals?"]), True)
check("the current meal limit, not the old one", "1200" in answer(ix, "How much can I claim for meals a day?")["answer"], True)
check("the heading helps choose the sentence", "4 years" in answer(ix, "When is a laptop replaced?")["answer"], True)
check("nothing found, nothing claimed", answer(ix, "zzz qqq"), {"answer": None, "sources": []})
== hint
Measure coverage: of the idf weight of all question words, how much is found in this text?
== hint
Count a word as found if it is there, or if the vectors of the two words are very alike (above 0.65). Remember those comparisons with `functools.lru_cache`, or an evaluation run will crawl.
== hint
Score a sentence as its own coverage plus half the coverage of heading and sentence together. Take a little off for lower ranked chunks to settle ties.
== solution
import functools
import hashlib
import math
import re
from collections import Counter

DOCS = {
    "leave.md": """# Leave
## Annual leave
Full time staff get 18 days of paid annual leave each calendar year. Leave builds up at one and a half days a month. You can carry up to 6 unused days into the next year, and they expire on 31 March.

## Sick leave
You get 10 days of paid sick leave a year. A doctor's note is needed only for an absence longer than 2 days in a row. Unused sick leave does not carry over.

## Parental leave
The parent who gives birth gets 26 weeks of paid parental leave. Other parents get 4 weeks, to be taken within six months of the birth or adoption.
""",
    "travel.md": """# Travel and expenses
## Flights and trains
Book economy class. Flights longer than 6 hours may be booked in premium economy with a manager's approval.

## Meals and taxis
While travelling you can claim meals up to Rs 1200 a day. Taxi fares are reimbursed with a receipt. Alcohol is never reimbursed.

## Claiming
Submit expense claims within 30 days, with receipts. Approved claims are paid with the next salary.
""",
    "travel-2023.md": """SUPERSEDED by travel.md. Kept for audit.
## Meals and taxis
While travelling you can claim meals up to Rs 700 a day. Taxi fares are reimbursed up to Rs 500.
""",
    "equipment.md": """# Equipment
## Laptops
Laptops are replaced every 4 years, or sooner if a repair would cost more than the laptop is worth. Report a lost or stolen laptop to IT within 24 hours.

## Home office
New staff can claim up to Rs 15000 once for a chair, desk or monitor for working at home.
""",
}

# Filler words that say nothing about what a question is after.
STOP = set("a an and are as at be by can do does for from get how i if in is it may me much my of on or our per than the their them there this to up was we what when where which who will with you your many long am have has".split())

def pieces(paragraph, size):
    """A long paragraph, cut between sentences."""
    part = []
    for sentence in re.split(r"(?<=[.!?]) +", paragraph):
        if part and len(" ".join(part + [sentence]).split()) > size:
            yield " ".join(part)
            part = []
        part.append(sentence)
    if part:
        yield " ".join(part)

def chunks(docs, size=60):
    """[{"id": "leave.md#1", "doc": "leave.md", "heading": "Annual leave", "text": "..."}, ...]"""
    out = []
    for name, body in docs.items():
        if "SUPERSEDED" in body.strip().split("\n")[0].upper():
            continue
        heading, count, current = "", 0, []

        def flush():
            nonlocal count, current
            if current:
                count += 1
                out.append({"id": f"{name}#{count}", "doc": name, "heading": heading, "text": " ".join(current)})
                current = []

        for block in re.split(r"\n\s*\n|\n(?=#)", body):
            block = block.strip()
            while block.startswith("#"):
                flush()
                first, _, block = block.partition("\n")
                heading = first.lstrip("#").strip()
                block = block.strip()
            for piece in pieces(" ".join(block.split()), size):
                if not piece:
                    continue
                if current and len(" ".join(current + [piece]).split()) > size:
                    flush()
                current.append(piece)
        flush()
    return out


def stem(word):
    if len(word) > 3 and word.endswith("ies"):
        return word[:-3] + "y"
    if len(word) > 3 and word.endswith("s") and not word.endswith("ss"):
        return word[:-1]
    return word

def tokens(text):
    return [stem(w) for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOP]

def embed(text, dim=512):
    """A stand-in for an embedding: pieces of words, hashed into a fixed number of slots."""
    vec = [0.0] * dim
    for word in tokens(text):
        padded = f"^{word}$"
        for i in range(len(padded) - 2):
            slot = int.from_bytes(hashlib.md5(padded[i:i + 3].encode()).digest()[:4], "big")
            vec[slot % dim] += 1.0
    norm = math.sqrt(sum(v * v for v in vec))
    return [v / norm for v in vec] if norm else vec

def cosine(a, b):
    return sum(x * y for x, y in zip(a, b) if x)

class Index:
    def __init__(self, chunks):
        self.chunks = {c["id"]: c for c in chunks}
        self.words = {c["id"]: tokens(c["heading"] + " " + c["text"]) for c in chunks}
        self.average = sum(map(len, self.words.values())) / max(1, len(self.words))
        self.df = Counter(w for ws in self.words.values() for w in set(ws))
        self.vectors = {c["id"]: embed(c["heading"] + " " + c["text"]) for c in chunks}

    def idf(self, word):
        """Rare words weigh more."""
        n, df = len(self.words), self.df.get(word, 0)
        return math.log(1 + (n - df + 0.5) / (df + 0.5))

    def keyword(self, question, k=3):
        """[(score, chunk id)], best first, BM25."""
        scored = []
        for cid, ws in self.words.items():
            counts = Counter(ws)
            score = 0
            for w in set(tokens(question)):
                tf = counts[w]
                if tf:
                    score += self.idf(w) * tf * 2.5 / (tf + 1.5 * (0.25 + 0.75 * len(ws) / self.average))
            if score > 0:
                scored.append((round(score, 6), cid))
        return sorted(scored, key=lambda x: (-x[0], x[1]))[:k]

    def vector(self, question, k=3, floor=0.15):
        """[(similarity, chunk id)] for chunks that are at least somewhat alike."""
        q = embed(question)
        scored = [(round(cosine(q, v), 6), cid) for cid, v in self.vectors.items()]
        return sorted([x for x in scored if x[0] >= floor], key=lambda x: (-x[0], x[1]))[:k]

    def search(self, question, k=3, mode="hybrid"):
        """Chunk ids. "hybrid" merges the two rankings by their positions."""
        if mode == "keyword":
            return [cid for _, cid in self.keyword(question, k)]
        if mode == "vector":
            return [cid for _, cid in self.vector(question, k)]
        points = Counter()
        for ranking in (self.keyword(question, 10), self.vector(question, 10)):
            for place, (_, cid) in enumerate(ranking, 1):
                points[cid] += 1 / (60 + place)
        return sorted(points, key=lambda cid: (-points[cid], cid))[:k]

def sentences(text):
    return [s for s in re.split(r"(?<=[.!?]) +", text) if s]

@functools.lru_cache(maxsize=None)
def alike(a, b):
    """Two words with nearly the same spelling. Remembered, because the same pairs come up again and again."""
    return cosine(embed(a), embed(b)) > 0.65

def matched(index, question, text):
    """How much of the question this text covers, from 0 to 1, rare words counting more."""
    asked = set(tokens(question))
    total = sum(index.idf(w) for w in asked)
    have = set(tokens(text))
    hit = sum(index.idf(w) for w in asked if w in have or any(alike(w, h) for h in have))
    return hit / total if total else 0.0

def answer(index, question, mode="hybrid"):
    """{"answer": one sentence copied from a document, "sources": [chunk id]}"""
    best = None
    for place, cid in enumerate(index.search(question, 3, mode)):
        chunk = index.chunks[cid]
        for sentence in sentences(chunk["text"]):
            own = matched(index, question, sentence)
            score = own + 0.5 * matched(index, question, chunk["heading"] + " " + sentence) - 0.01 * place
            if best is None or score > best[0]:
                best = (score, sentence, cid)
    if best is None:
        return {"answer": None, "sources": []}
    return {"answer": best[1], "sources": [best[2]]}
== why
Copying a sentence can't invent a fact, and the source lets Meera check it. The price is stiff answers that can't combine two passages or do sums. A language model would write a much better reply from the same chunks. It could also write a fluent wrong one, so you would still keep the sources, and check each sentence against them.
@end

@milestone Know when to say nothing
Search will often find **something**, even when the folder doesn't answer the question. Give `answer` a `need=0.6`: if none of the top chunks (heading and text) covers at least that share of the question, return `{"answer": None, "sources": []}`.
== tests
ix = Index(chunks(DOCS))
NONE = {"answer": None, "sources": []}
check("not in the folder: gym", answer(ix, "Is there a gym membership?"), NONE)
check("close but not there: pet insurance", answer(ix, "Does the company pay for pet insurance?"), NONE)
check("one shared word isn't enough", answer(ix, "Can I take my laptop to Canada for a month?"), NONE)
check("real questions are still answered", all(answer(ix, q)["answer"] for q in ["How many days of sick leave do I get?", "When are laptops replaced?", "How much can I claim for meals a day?"]), True)
check("you can set how strict it is", answer(ix, "Can I take my laptop to Canada for a month?", need=0.0)["answer"] is not None, True)
check("strict enough refuses everything", answer(ix, "Is alcohol reimbursed on work trips to Canada?", need=1.01), NONE)
== hint
You already have the function that measures coverage.
== hint
Take the best coverage over the chunks you looked at, and compare it with `need` at the end.
== solution
import functools
import hashlib
import math
import re
from collections import Counter

DOCS = {
    "leave.md": """# Leave
## Annual leave
Full time staff get 18 days of paid annual leave each calendar year. Leave builds up at one and a half days a month. You can carry up to 6 unused days into the next year, and they expire on 31 March.

## Sick leave
You get 10 days of paid sick leave a year. A doctor's note is needed only for an absence longer than 2 days in a row. Unused sick leave does not carry over.

## Parental leave
The parent who gives birth gets 26 weeks of paid parental leave. Other parents get 4 weeks, to be taken within six months of the birth or adoption.
""",
    "travel.md": """# Travel and expenses
## Flights and trains
Book economy class. Flights longer than 6 hours may be booked in premium economy with a manager's approval.

## Meals and taxis
While travelling you can claim meals up to Rs 1200 a day. Taxi fares are reimbursed with a receipt. Alcohol is never reimbursed.

## Claiming
Submit expense claims within 30 days, with receipts. Approved claims are paid with the next salary.
""",
    "travel-2023.md": """SUPERSEDED by travel.md. Kept for audit.
## Meals and taxis
While travelling you can claim meals up to Rs 700 a day. Taxi fares are reimbursed up to Rs 500.
""",
    "equipment.md": """# Equipment
## Laptops
Laptops are replaced every 4 years, or sooner if a repair would cost more than the laptop is worth. Report a lost or stolen laptop to IT within 24 hours.

## Home office
New staff can claim up to Rs 15000 once for a chair, desk or monitor for working at home.
""",
}

# Filler words that say nothing about what a question is after.
STOP = set("a an and are as at be by can do does for from get how i if in is it may me much my of on or our per than the their them there this to up was we what when where which who will with you your many long am have has".split())

def pieces(paragraph, size):
    """A long paragraph, cut between sentences."""
    part = []
    for sentence in re.split(r"(?<=[.!?]) +", paragraph):
        if part and len(" ".join(part + [sentence]).split()) > size:
            yield " ".join(part)
            part = []
        part.append(sentence)
    if part:
        yield " ".join(part)

def chunks(docs, size=60):
    """[{"id": "leave.md#1", "doc": "leave.md", "heading": "Annual leave", "text": "..."}, ...]"""
    out = []
    for name, body in docs.items():
        if "SUPERSEDED" in body.strip().split("\n")[0].upper():
            continue
        heading, count, current = "", 0, []

        def flush():
            nonlocal count, current
            if current:
                count += 1
                out.append({"id": f"{name}#{count}", "doc": name, "heading": heading, "text": " ".join(current)})
                current = []

        for block in re.split(r"\n\s*\n|\n(?=#)", body):
            block = block.strip()
            while block.startswith("#"):
                flush()
                first, _, block = block.partition("\n")
                heading = first.lstrip("#").strip()
                block = block.strip()
            for piece in pieces(" ".join(block.split()), size):
                if not piece:
                    continue
                if current and len(" ".join(current + [piece]).split()) > size:
                    flush()
                current.append(piece)
        flush()
    return out


def stem(word):
    if len(word) > 3 and word.endswith("ies"):
        return word[:-3] + "y"
    if len(word) > 3 and word.endswith("s") and not word.endswith("ss"):
        return word[:-1]
    return word

def tokens(text):
    return [stem(w) for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOP]

def embed(text, dim=512):
    """A stand-in for an embedding: pieces of words, hashed into a fixed number of slots."""
    vec = [0.0] * dim
    for word in tokens(text):
        padded = f"^{word}$"
        for i in range(len(padded) - 2):
            slot = int.from_bytes(hashlib.md5(padded[i:i + 3].encode()).digest()[:4], "big")
            vec[slot % dim] += 1.0
    norm = math.sqrt(sum(v * v for v in vec))
    return [v / norm for v in vec] if norm else vec

def cosine(a, b):
    return sum(x * y for x, y in zip(a, b) if x)

class Index:
    def __init__(self, chunks):
        self.chunks = {c["id"]: c for c in chunks}
        self.words = {c["id"]: tokens(c["heading"] + " " + c["text"]) for c in chunks}
        self.average = sum(map(len, self.words.values())) / max(1, len(self.words))
        self.df = Counter(w for ws in self.words.values() for w in set(ws))
        self.vectors = {c["id"]: embed(c["heading"] + " " + c["text"]) for c in chunks}

    def idf(self, word):
        """Rare words weigh more."""
        n, df = len(self.words), self.df.get(word, 0)
        return math.log(1 + (n - df + 0.5) / (df + 0.5))

    def keyword(self, question, k=3):
        """[(score, chunk id)], best first, BM25."""
        scored = []
        for cid, ws in self.words.items():
            counts = Counter(ws)
            score = 0
            for w in set(tokens(question)):
                tf = counts[w]
                if tf:
                    score += self.idf(w) * tf * 2.5 / (tf + 1.5 * (0.25 + 0.75 * len(ws) / self.average))
            if score > 0:
                scored.append((round(score, 6), cid))
        return sorted(scored, key=lambda x: (-x[0], x[1]))[:k]

    def vector(self, question, k=3, floor=0.15):
        """[(similarity, chunk id)] for chunks that are at least somewhat alike."""
        q = embed(question)
        scored = [(round(cosine(q, v), 6), cid) for cid, v in self.vectors.items()]
        return sorted([x for x in scored if x[0] >= floor], key=lambda x: (-x[0], x[1]))[:k]

    def search(self, question, k=3, mode="hybrid"):
        """Chunk ids. "hybrid" merges the two rankings by their positions."""
        if mode == "keyword":
            return [cid for _, cid in self.keyword(question, k)]
        if mode == "vector":
            return [cid for _, cid in self.vector(question, k)]
        points = Counter()
        for ranking in (self.keyword(question, 10), self.vector(question, 10)):
            for place, (_, cid) in enumerate(ranking, 1):
                points[cid] += 1 / (60 + place)
        return sorted(points, key=lambda cid: (-points[cid], cid))[:k]

def sentences(text):
    return [s for s in re.split(r"(?<=[.!?]) +", text) if s]

@functools.lru_cache(maxsize=None)
def alike(a, b):
    """Two words with nearly the same spelling. Remembered, because the same pairs come up again and again."""
    return cosine(embed(a), embed(b)) > 0.65

def matched(index, question, text):
    """How much of the question this text covers, from 0 to 1, rare words counting more."""
    asked = set(tokens(question))
    total = sum(index.idf(w) for w in asked)
    have = set(tokens(text))
    hit = sum(index.idf(w) for w in asked if w in have or any(alike(w, h) for h in have))
    return hit / total if total else 0.0

def answer(index, question, mode="hybrid", need=0.6):
    """{"answer": one sentence copied from a document, "sources": [chunk id]}"""
    best, covered = None, 0.0
    for place, cid in enumerate(index.search(question, 3, mode)):
        chunk = index.chunks[cid]
        covered = max(covered, matched(index, question, chunk["heading"] + " " + chunk["text"]))
        for sentence in sentences(chunk["text"]):
            own = matched(index, question, sentence)
            score = own + 0.5 * matched(index, question, chunk["heading"] + " " + sentence) - 0.01 * place
            if best is None or score > best[0]:
                best = (score, sentence, cid)
    if best is None or covered < need:
        return {"answer": None, "sources": []}
    return {"answer": best[1], "sources": [best[2]]}
== why
The threshold trades two mistakes against each other. Too low, and pet insurance gets an answer about laptops. Too high, and real questions are turned away. This check is crude: a question can share all its words with a passage that answers something else. A language model told to answer only from the passages catches more of those, and misses some too.
@end

@milestone Choose with numbers
Two versions, one decision. Write `evaluate(index, cases, **settings)`, where each case is `{"q", "source", "must"}` and `source` is `None` when the right reply is a refusal. `settings` go to `answer`. Return `{"right", "total", "made_up", "missed", "wrong"}`: the last three are lists of questions.

- `made_up`: should have refused and didn't
- `missed`: refused a question it should answer
- `wrong`: answered from the wrong document, or without `must` in the answer

Then `choose(index, cases, current, candidate)` returns `"candidate"` only if it has fewer `made_up` plus `wrong`, or as few and more `right`. Otherwise `"current"`.
== tests
ix = Index(chunks(DOCS))
CASES = [
    {"q": "How many days of annual leave do I get?", "source": "leave.md", "must": "18"},
    {"q": "How many sick days are there?", "source": "leave.md", "must": "10"},
    {"q": "When are laptops replaced?", "source": "equipment.md", "must": "4 years"},
    {"q": "How much can I claim for meals a day?", "source": "travel.md", "must": "1200"},
    {"q": "Is there a gym membership?", "source": None, "must": ""},
    {"q": "Can I take my laptop to Canada for a month?", "source": None, "must": ""},
]
r = evaluate(ix, CASES)
check("the report adds up", r["right"] + len(r["made_up"]) + len(r["missed"]) + len(r["wrong"]), 6)
loose = evaluate(ix, CASES, need=0.0)
check("never refusing means making things up", "Can I take my laptop to Canada for a month?" in loose["made_up"], True)
check("refusing everything gets only the refusals right", (evaluate(ix, CASES, need=1.01)["right"], len(evaluate(ix, CASES, need=1.01)["missed"])), (2, 4))
check("a wrong fact is caught", evaluate(ix, [{"q": "When are laptops replaced?", "source": "equipment.md", "must": "3 years"}])["wrong"], ["When are laptops replaced?"])
check("the stricter version wins over the one that makes things up", choose(ix, CASES, {"need": 0.0}, {"need": 0.6}), "candidate")
check("but refusing everything does not win", choose(ix, CASES, {"need": 0.6}, {"need": 1.01}), "current")
check("a tie keeps what is running", choose(ix, CASES, {"need": 0.6}, {"need": 0.6}), "current")
== hint
`got["sources"][0].startswith(case["source"])` checks the document.
== hint
Compare tuples: `(harm, -right)`. Smaller is better, and equal means keep what runs now.
== solution
import functools
import hashlib
import math
import re
from collections import Counter

DOCS = {
    "leave.md": """# Leave
## Annual leave
Full time staff get 18 days of paid annual leave each calendar year. Leave builds up at one and a half days a month. You can carry up to 6 unused days into the next year, and they expire on 31 March.

## Sick leave
You get 10 days of paid sick leave a year. A doctor's note is needed only for an absence longer than 2 days in a row. Unused sick leave does not carry over.

## Parental leave
The parent who gives birth gets 26 weeks of paid parental leave. Other parents get 4 weeks, to be taken within six months of the birth or adoption.
""",
    "travel.md": """# Travel and expenses
## Flights and trains
Book economy class. Flights longer than 6 hours may be booked in premium economy with a manager's approval.

## Meals and taxis
While travelling you can claim meals up to Rs 1200 a day. Taxi fares are reimbursed with a receipt. Alcohol is never reimbursed.

## Claiming
Submit expense claims within 30 days, with receipts. Approved claims are paid with the next salary.
""",
    "travel-2023.md": """SUPERSEDED by travel.md. Kept for audit.
## Meals and taxis
While travelling you can claim meals up to Rs 700 a day. Taxi fares are reimbursed up to Rs 500.
""",
    "equipment.md": """# Equipment
## Laptops
Laptops are replaced every 4 years, or sooner if a repair would cost more than the laptop is worth. Report a lost or stolen laptop to IT within 24 hours.

## Home office
New staff can claim up to Rs 15000 once for a chair, desk or monitor for working at home.
""",
}

# Filler words that say nothing about what a question is after.
STOP = set("a an and are as at be by can do does for from get how i if in is it may me much my of on or our per than the their them there this to up was we what when where which who will with you your many long am have has".split())

def pieces(paragraph, size):
    """A long paragraph, cut between sentences."""
    part = []
    for sentence in re.split(r"(?<=[.!?]) +", paragraph):
        if part and len(" ".join(part + [sentence]).split()) > size:
            yield " ".join(part)
            part = []
        part.append(sentence)
    if part:
        yield " ".join(part)

def chunks(docs, size=60):
    """[{"id": "leave.md#1", "doc": "leave.md", "heading": "Annual leave", "text": "..."}, ...]"""
    out = []
    for name, body in docs.items():
        if "SUPERSEDED" in body.strip().split("\n")[0].upper():
            continue
        heading, count, current = "", 0, []

        def flush():
            nonlocal count, current
            if current:
                count += 1
                out.append({"id": f"{name}#{count}", "doc": name, "heading": heading, "text": " ".join(current)})
                current = []

        for block in re.split(r"\n\s*\n|\n(?=#)", body):
            block = block.strip()
            while block.startswith("#"):
                flush()
                first, _, block = block.partition("\n")
                heading = first.lstrip("#").strip()
                block = block.strip()
            for piece in pieces(" ".join(block.split()), size):
                if not piece:
                    continue
                if current and len(" ".join(current + [piece]).split()) > size:
                    flush()
                current.append(piece)
        flush()
    return out


def stem(word):
    if len(word) > 3 and word.endswith("ies"):
        return word[:-3] + "y"
    if len(word) > 3 and word.endswith("s") and not word.endswith("ss"):
        return word[:-1]
    return word

def tokens(text):
    return [stem(w) for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOP]

def embed(text, dim=512):
    """A stand-in for an embedding: pieces of words, hashed into a fixed number of slots."""
    vec = [0.0] * dim
    for word in tokens(text):
        padded = f"^{word}$"
        for i in range(len(padded) - 2):
            slot = int.from_bytes(hashlib.md5(padded[i:i + 3].encode()).digest()[:4], "big")
            vec[slot % dim] += 1.0
    norm = math.sqrt(sum(v * v for v in vec))
    return [v / norm for v in vec] if norm else vec

def cosine(a, b):
    return sum(x * y for x, y in zip(a, b) if x)

class Index:
    def __init__(self, chunks):
        self.chunks = {c["id"]: c for c in chunks}
        self.words = {c["id"]: tokens(c["heading"] + " " + c["text"]) for c in chunks}
        self.average = sum(map(len, self.words.values())) / max(1, len(self.words))
        self.df = Counter(w for ws in self.words.values() for w in set(ws))
        self.vectors = {c["id"]: embed(c["heading"] + " " + c["text"]) for c in chunks}

    def idf(self, word):
        """Rare words weigh more."""
        n, df = len(self.words), self.df.get(word, 0)
        return math.log(1 + (n - df + 0.5) / (df + 0.5))

    def keyword(self, question, k=3):
        """[(score, chunk id)], best first, BM25."""
        scored = []
        for cid, ws in self.words.items():
            counts = Counter(ws)
            score = 0
            for w in set(tokens(question)):
                tf = counts[w]
                if tf:
                    score += self.idf(w) * tf * 2.5 / (tf + 1.5 * (0.25 + 0.75 * len(ws) / self.average))
            if score > 0:
                scored.append((round(score, 6), cid))
        return sorted(scored, key=lambda x: (-x[0], x[1]))[:k]

    def vector(self, question, k=3, floor=0.15):
        """[(similarity, chunk id)] for chunks that are at least somewhat alike."""
        q = embed(question)
        scored = [(round(cosine(q, v), 6), cid) for cid, v in self.vectors.items()]
        return sorted([x for x in scored if x[0] >= floor], key=lambda x: (-x[0], x[1]))[:k]

    def search(self, question, k=3, mode="hybrid"):
        """Chunk ids. "hybrid" merges the two rankings by their positions."""
        if mode == "keyword":
            return [cid for _, cid in self.keyword(question, k)]
        if mode == "vector":
            return [cid for _, cid in self.vector(question, k)]
        points = Counter()
        for ranking in (self.keyword(question, 10), self.vector(question, 10)):
            for place, (_, cid) in enumerate(ranking, 1):
                points[cid] += 1 / (60 + place)
        return sorted(points, key=lambda cid: (-points[cid], cid))[:k]

def sentences(text):
    return [s for s in re.split(r"(?<=[.!?]) +", text) if s]

@functools.lru_cache(maxsize=None)
def alike(a, b):
    """Two words with nearly the same spelling. Remembered, because the same pairs come up again and again."""
    return cosine(embed(a), embed(b)) > 0.65

def matched(index, question, text):
    """How much of the question this text covers, from 0 to 1, rare words counting more."""
    asked = set(tokens(question))
    total = sum(index.idf(w) for w in asked)
    have = set(tokens(text))
    hit = sum(index.idf(w) for w in asked if w in have or any(alike(w, h) for h in have))
    return hit / total if total else 0.0

def answer(index, question, mode="hybrid", need=0.6):
    """{"answer": one sentence copied from a document, "sources": [chunk id]}"""
    best, covered = None, 0.0
    for place, cid in enumerate(index.search(question, 3, mode)):
        chunk = index.chunks[cid]
        covered = max(covered, matched(index, question, chunk["heading"] + " " + chunk["text"]))
        for sentence in sentences(chunk["text"]):
            own = matched(index, question, sentence)
            score = own + 0.5 * matched(index, question, chunk["heading"] + " " + sentence) - 0.01 * place
            if best is None or score > best[0]:
                best = (score, sentence, cid)
    if best is None or covered < need:
        return {"answer": None, "sources": []}
    return {"answer": best[1], "sources": [best[2]]}

def evaluate(index, cases, **settings):
    """Each case is {"q", "source", "must"}. "source" is None when the right reply is to refuse."""
    report = {"right": 0, "total": len(cases), "made_up": [], "missed": [], "wrong": []}
    for case in cases:
        got = answer(index, case["q"], **settings)
        if case["source"] is None:
            if got["answer"] is None:
                report["right"] += 1
            else:
                report["made_up"].append(case["q"])
        elif got["answer"] is None:
            report["missed"].append(case["q"])
        elif got["sources"][0].startswith(case["source"]) and case["must"] in got["answer"]:
            report["right"] += 1
        else:
            report["wrong"].append(case["q"])
    return report

def choose(index, cases, current, candidate):
    """ "candidate" only if it is better: fewer made up or wrong answers, or as few and more right."""
    old, new = evaluate(index, cases, **current), evaluate(index, cases, **candidate)
    harm = lambda r: len(r["made_up"]) + len(r["wrong"])
    if (harm(new), -new["right"]) < (harm(old), -old["right"]):
        return "candidate"
    return "current"
== why
Made up and wrong answers are counted before right ones, because of what Meera said. That is a decision about the product, written as code, and someone can disagree with it in a review. It has a cost: a version that answers much more and makes one new mistake is turned down. Refusing everything scores zero harm, and loses only when the other version has zero harm too and more right answers, so look at both numbers. Six cases are far too few to trust. Fifty real questions would be a start, with some kept aside that you never tune `need` against, so the final number isn't flattering.
@end
