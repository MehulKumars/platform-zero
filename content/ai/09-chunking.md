---
title: Cutting documents up
goal: Split documents into pieces that still make sense alone, and keep them current.
min: 28
needs: ai/embeddings, ai/context
---
You've been asked to make a model answer questions from a company's documents. The obvious plan is to build a search over them. First ask whether you need one.

@quiz A sports club has 40 pages of rules, about 25,000 tokens. They change twice a year, and members ask questions all day. What do you build?
- A search over embedded pieces of the rules | It works, but it can fetch the wrong pieces. All that machinery is for text that wouldn't fit, and this fits many times over.
+ Put all 40 pages in every request, with prompt caching | Right. The model sees every rule, so there's no search to fail. Caching lets the provider reuse the unchanged start of a prompt at a lower price.
- Fine-tune a model on the rules | Training is a poor way to store exact facts, and you'd repeat it at every change.
@end

Anthropic's published advice is that a collection under about 200,000 tokens, roughly 500 pages, can often go into the prompt whole. Sending it costs money on every request, so compare the cost with your budget. When the collection is too big, changes all the time, or differs from user to user, you search it, and you send the model only what the search found.

What the search returns is a **chunk**: a piece of a document that was stored and embedded on its own. Whoever reads the chunk sees nothing else.

## A piece has to carry its subject

@walk text One sentence, with and without its surroundings
== step
| row Document: Annual report 2025 | Ferry services | It rose by 3%.
A sentence sits under two headings.
== step
| chunk = "It rose by 3%."
Cut at sentences, and this is what gets stored.
== step
| question = "Did ferry passenger numbers grow in 2025?"
| ask: What in the chunk matches this question? :: hardly anything | the word "ferry" | the year
No ferry, no passengers, no year. Its embedding is about something rising, so the search is unlikely to return it. If it does, the model can't tell what rose.
== step
| chunk = "Annual report 2025 > Ferry services. Passenger numbers: It rose by 3%."
Put the **title path**, the headings that lead to the text, in front of it, along with a few words saying what "it" is. Now both the search and the model know the subject.
@end

The headings cost nothing: your program can copy them. The words "Passenger numbers" need someone to understand the whole document. Anthropic's method, called **contextual retrieval**, has a model write a short line of context for each chunk, with the whole document in view, and adds it to the chunk before indexing.

@rule Turning a document into chunks
1. **Extract the text**, then look at it. Tables, columns, headers and footnotes often come out scrambled.
2. **Split by structure first**: at headings, then paragraphs, then sentences.
3. **Split by size** only what's still too long, and let neighbouring pieces **overlap** a little.
4. **Add context**: the title path at least, and a line naming the subject where the text doesn't.
5. **Keep metadata** with each chunk: source, date, version, and who may read it.
@end

Step 1 is where many systems fail before any model is involved.

@predict py This table came out of a PDF column by column. What does the chunk say?
extracted = "Plan\nBasic\nPlus\nMonthly price\n9\n19"
print(" ".join(extracted.split("\n")))
== options
Plan Basic Plus Monthly price 9 19
Basic 9 Plus 19
Plan Monthly price Basic 9 Plus 19
== output
Plan Basic Plus Monthly price 9 19
== why
Which price belongs to which plan is now a guess from the order. Before indexing, print some extracted text and read it beside the original. For tables, extract row by row and repeat the column names, as in "Plan: Basic, monthly price: 9".
@end

## Size and overlap

A cut can fall in the middle of a thought. With overlap, each piece starts by repeating the end of the one before, so a sentence near a cut is whole in at least one of them, as long as it's shorter than the overlap.

@predict py
words = "boats leave at nine except on winter sundays".split()
size, overlap = 4, 2

for start in range(0, len(words), size - overlap):
    print(" ".join(words[start:start + size]))
    if start + size >= len(words):
        break
== output
boats leave at nine
at nine except on
except on winter sundays
== why
Each piece starts `size - overlap` = 2 words after the last one. The `break` stops once a piece reaches the end, so there's no extra piece holding only "winter sundays". Look at the first chunk alone: it says boats leave at nine and drops the exception.
== step 1 2
| size = 4
| overlap = 2
Eight words, so the positions run from 0 to 7.
== step 4 5
| start = 0
| out: boats leave at nine
Words 0 to 3.
== step 4 5
| start = 2
| out: at nine except on
Words 2 to 5. Two of them are repeated from the first piece.
== step 4 5
| start = 4
| out: except on winter sundays
Words 4 to 7.
== step 6 7
4 + 4 reaches the end of the list, so the loop stops.
@end

@code py Cut with overlap
Return chunks of `size` words, each starting `size - overlap` after the last. Don't produce a chunk that lies entirely inside the one before. `overlap` is smaller than `size`.
== starter
def chunks(words, size, overlap):
    return [words[i:i + size] for i in range(0, len(words), size)]
== solution
def chunks(words, size, overlap):
    out = []
    for i in range(0, len(words), size - overlap):
        out.append(words[i:i + size])
        if i + size >= len(words):
            break
    return out
== tests
w = list("abcdefg")
check("overlapping", chunks(w, 4, 2), [list("abcd"), list("cdef"), list("efg")])
check("fits exactly", chunks(list("abcd"), 4, 2), [list("abcd")])
check("no overlap", chunks(list("abcde"), 2, 0), [["a", "b"], ["c", "d"], ["e"]])
check("short text", chunks(["a"], 4, 1), [["a"]])
check("empty", chunks([], 4, 1), [])
== wrong
def chunks(words, size, overlap):
    return [words[i:i + size] for i in range(0, len(words), size - overlap)]
== hint
The step between starts is `size - overlap`. When should you stop?
== hint
Stop after adding a chunk whose end, `i + size`, is at or past the last word.
== why
A one-line version that steps by `size - overlap` can make a last chunk that repeats words already stored, which then competes with the full one in search results.
@end

What size is right? A very small chunk loses what it was about. A very large one mixes topics, so its single vector matches none of them sharply, and it spends more tokens per result. No number is right for every collection. Write down real questions with the passage that answers each, try a few sizes, and keep the one that retrieves those passages most often.

@code py Split at headings and keep the path
Input lines look like Markdown: `# Title`, `## Section`, or body text. Return one `(path, text)` for each stretch of body text. `path` is the headings above it joined with ` > `, and `text` is its lines joined with a space. A new heading closes the headings at its level and deeper. Ignore empty lines, and make nothing for a heading with no text.
== starter
def sections(lines):
    result = []
    for line in lines:
        if line and not line.startswith("#"):
            result.append(("", line))
    return result
== solution
def sections(lines):
    result, path, body = [], [], []

    def close():
        if body:
            names = " > ".join(name for _, name in path)
            result.append((names, " ".join(body)))
            body.clear()

    for line in lines:
        if line.startswith("#"):
            close()
            marks, name = line.split(" ", 1)
            level = len(marks)
            while path and path[-1][0] >= level:
                path.pop()
            path.append((level, name))
        elif line:
            body.append(line)
    close()
    return result
== tests
doc = ["# Handbook", "## Leave", "You get 25 days.", "Ask a month ahead.", "", "## Travel", "### Trains", "Book second class.", "### Flights", "Ask first.", "## Kit", "Laptops last three years."]
got = sections(doc)
check("joins the lines of a section", got[0], ("Handbook > Leave", "You get 25 days. Ask a month ahead."))
check("goes a level deeper", got[1], ("Handbook > Travel > Trains", "Book second class."))
check("a sibling replaces a sibling", got[2], ("Handbook > Travel > Flights", "Ask first."))
check("going up closes the deeper ones", got[3], ("Handbook > Kit", "Laptops last three years."))
check("no chunk for a bare heading", len(got), 4)
check("text before any heading", sections(["Hello."]), [("", "Hello.")])
check("a level can be skipped", sections(["# A", "### C", "x", "## B", "y"]), [("A > C", "x"), ("A > B", "y")])
== wrong
def sections(lines):
    result, path = [], []
    for line in lines:
        if line.startswith("#"):
            path.append(line.lstrip("# "))
        elif line:
            result.append((" > ".join(path), line))
    return result
== hint
Keep a list of `(level, name)` for the headings you're inside, and a list of body lines you've collected.
== hint
On a heading: first save the collected body under the old path, then remove every heading whose level is the same or deeper, then add the new one.
== hint
Don't forget the body still waiting when the lines run out.
== why
The list behaves as a stack: the deepest open heading is on top and leaves first. A real splitter would go on to cut any section that's still too long, giving each piece the same path.
@end

@spot text Three chunks from a lettings company's index. Which one will mislead a reader?
== code
[Tenant guide > Deposits] The deposit is five weeks' rent and is held in a protection scheme.  ~~ it names its subject, and the path says where it's from
This does not apply to them. They pay one week's rent instead.  #!!
[Tenant guide > Repairs] Report a broken boiler by phone, at any hour.  ~~ complete on its own
== why
Who are "them", and what doesn't apply? The paragraph that said "students in shared houses" was cut into a different piece. A model handed this chunk may apply the one-week deposit to anyone. It needs its title path and a line saying who it's about.
@end

## Keeping the index true

An index is a copy of your documents, and copies go stale. If last year's price list stays beside this year's, search returns both, and the model may quote the old one with confidence. When a document changes, replace its chunks. When it's deleted or replaced by a new version, delete its chunks.

Embedding everything each night wastes money. Store a **hash** of each chunk, a short fingerprint computed from its text. The same text always gives the same hash, and a changed text gives a different one, so you can see what's new without comparing whole texts.

@code py Re-index only what changed
`index` maps a chunk id to `(hash, vector)`. `docs` maps each chunk id that should exist **now** to its text. Update `index` in place: embed new and changed chunks, leave unchanged ones alone, and delete ids that are gone. Return `(embedded, deleted)`, two sorted lists of ids.
== starter
import hashlib

def fingerprint(text):
    return hashlib.sha256(text.encode()).hexdigest()

def reindex(index, docs, embed):
    for chunk_id, text in docs.items():
        index[chunk_id] = (fingerprint(text), embed(text))
    return sorted(docs), []
== solution
import hashlib

def fingerprint(text):
    return hashlib.sha256(text.encode()).hexdigest()

def reindex(index, docs, embed):
    embedded = []
    for chunk_id, text in docs.items():
        mark = fingerprint(text)
        if chunk_id not in index or index[chunk_id][0] != mark:
            index[chunk_id] = (mark, embed(text))
            embedded.append(chunk_id)
    deleted = [chunk_id for chunk_id in index if chunk_id not in docs]
    for chunk_id in deleted:
        del index[chunk_id]
    return sorted(embedded), sorted(deleted)
== tests
calls = []
def embed(text):
    calls.append(text)
    return [len(text)]
index = {}
check("first run embeds all", reindex(index, {"a": "one", "b": "three"}, embed), (["a", "b"], []))
calls.clear()
check("nothing changed", reindex(index, {"a": "one", "b": "three"}, embed), ([], []))
check("and nothing was embedded", calls, [])
check("a change, an addition and a removal", reindex(index, {"a": "uno", "c": "two"}, embed), (["a", "c"], ["b"]))
check("only the two were sent", calls, ["uno", "two"])
check("the removed chunk is gone", sorted(index), ["a", "c"])
check("the new vector is stored", index["a"][1], [3])
== wrong
import hashlib
def fingerprint(text):
    return hashlib.sha256(text.encode()).hexdigest()
def reindex(index, docs, embed):
    embedded = []
    for chunk_id, text in docs.items():
        if chunk_id not in index or index[chunk_id][0] != fingerprint(text):
            index[chunk_id] = (fingerprint(text), embed(text))
            embedded.append(chunk_id)
    return sorted(embedded), []
== hint
An id needs embedding if it isn't in `index`, or its stored hash differs from the hash of the new text.
== hint
Deleted ids are in `index` and not in `docs`. Collect them in a list first: you can't delete from a dictionary while looping over it.
== why
Skipping the deletion is the common mistake, and nothing complains: answers slowly fill with text that no longer exists. If you also change the embedding model, the hashes match but every vector is obsolete, so store the model's name too.
@end

@why Why each piece must stand alone
Search compares your question with each chunk separately, and returns the best ones without the rest of their documents. Whatever the neighbouring paragraphs or the page heading made clear to a human reader is absent, both when the chunk is ranked and when the model reads it. Cutting by structure, carrying the headings along and naming the subject put back the part of the surroundings that matters, for a few extra tokens per chunk.
@end

@deep Small to find, large to read
You needn't send the model the same piece that you searched. Some systems embed small chunks, because they match sharply, and then give the model the whole section that the best chunk came from. It costs more tokens per answer. Try it against plain chunks on your own questions.
@end

@ask
? Should I split by characters, words or tokens?
The limits of embedding and chat models are counted in tokens, so measure size in tokens with the model's counter when it matters. Words are fine for learning the idea, as here.
? Isn't a model-written context line expensive for thousands of chunks?
It's one call per chunk, once, and again when the text changes. Caching the document while you process its chunks cuts the price. Check that it improves your retrieval before paying.
? What about a scanned PDF?
It holds pictures of text, so it needs OCR (software that reads letters from an image) or a model that reads images. Check names and numbers, which is where reading errors do harm.
@end

@card When can you skip retrieval? :: When the whole collection fits in the prompt and the cost is acceptable: send it all, with caching.
@card Why put the title path on a chunk? :: A search returns the chunk without its surroundings, so it has to carry its own subject.
@card A document is replaced. What happens to its old chunks? :: They're deleted, or search keeps returning outdated text.
