---
title: Other people's data
goal: Trace personal data through a feature, cut what isn't needed, and delete every copy.
min: 30
needs: ai/retrieval, ai/memory, ai/guardrails
---
A clinic's receptionist pastes a patient's message into your assistant: name, phone number, date of birth, and two lines about a rash. She wants a polite reply drafted.

@quiz Your provider's terms say API data isn't used for training. What does that tell you about where this message is now?
- Nowhere, since it isn't used for anything | "Not used for training" is about one use. It says nothing about how long a copy is kept.
+ Very little, because it may still be stored by the provider and by your own system | Right. Training, storage and access are three separate questions. Ask each one.
- Only in the model's weights, for a short time | Sending a request doesn't write it into the weights.
@end

**Personal data** means anything about a person who can be identified, directly or by putting pieces together. It belongs to someone who usually never sees your system, and you're the one looking after it.

## Where it ends up

@walk text One support message, six places
"Hi, I'm Aiko Tan, aiko@mail.example. My order to 4 Fern Road never came."
== step
| row copies: provider
1. The **model provider** receives it inside the request, and keeps it for as long as its terms say.
== step
| row copies: provider | app log
2. A developer logged the request body while chasing a bug. Your **logs** now hold her address, readable by everyone with log access.
== step
| row copies: provider | app log | trace
3. Your tracing tool records each model call for debugging. The **trace** is a second full copy, perhaps at another company.
== step
| row copies: provider | app log | trace | search index
4. Resolved tickets are cut into chunks and embedded so the assistant can find similar cases. The **search index** holds her message as text and as a vector.
== step
| row copies: provider | app log | trace | search index | memory
5. The assistant saves "Aiko Tan's parcel went missing" to **memory**, and may cache the answer.
== step
| ask: Weeks later, which copy is the team likely to have made by hand? :: an eval case built from her ticket | a second account for her | a copy in the model's weights
| row copies: provider | app log | trace | search index | memory | eval set
6. Her ticket was a good failure example, so someone added it to the **eval set**, a file in version control that never expires.
@end

One sentence became six copies, each with its own readers and its own lifetime. You can't protect or delete copies you haven't listed, so the first job on any feature is to draw this list.

## Send and keep less

Data you never collect or never send can't leak from where you didn't put it. This is called **data minimisation**, and it's the cheapest protection you have.

@sort The assistant drafts replies about late parcels. What goes into the model request?
== buckets
Send it
Send a placeholder
Leave it out
== items
1 The complaint: "it's nine days late and I leave on Friday" | The reply can't be written without it.
1 The parcel's tracking status | It's the fact the answer rests on.
2 The customer's name, for the greeting | The model only needs a slot to write into. Your code can fill in the real name afterwards.
3 Their date of birth, which is in the customer record | It has nothing to do with a late parcel. Don't load the whole record.
3 The last four digits of their card | No part of the reply uses them.
2 The phone number that the reply should confirm | A placeholder lets the draft mention it without the provider seeing it.
== why
Ask of each field: does the task fail without this exact value?
@end

Placeholders work like this: before sending, your code swaps each value for a tag such as `<EMAIL_1>` and remembers the pairs. When the reply comes back, it swaps them in again. The table of pairs never leaves your system.

@code py Mask before sending, restore after
`mask(text, table)` replaces email addresses with `<EMAIL_1>`, `<EMAIL_2>` and so on, and phone numbers with `<PHONE_1>` and so on. `table` maps tag to value. One table serves a whole conversation: the same value always gets the same tag, and a tag is never reused for another value. `restore(text, table)` puts the values back.

For this exercise a phone number starts with `+`. Both patterns are given.
== starter
import re

EMAIL = r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+"
PHONE = r"\+\d[\d ]{7,}\d"

def mask(text, table):
    text = re.sub(EMAIL, "<EMAIL_1>", text)
    text = re.sub(PHONE, "<PHONE_1>", text)
    return text

def restore(text, table):
    return text
== solution
import re

EMAIL = r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+"
PHONE = r"\+\d[\d ]{7,}\d"

def mask(text, table):
    for kind, pattern in (("EMAIL", EMAIL), ("PHONE", PHONE)):
        def tag(match, kind=kind):
            value = match[0]
            for name, known in table.items():
                if known == value:
                    return name
            number = sum(name.startswith(f"<{kind}_") for name in table) + 1
            name = f"<{kind}_{number}>"
            table[name] = value
            return name
        text = re.sub(pattern, tag, text)
    return text

def restore(text, table):
    for name, value in table.items():
        text = text.replace(name, value)
    return text
== tests
t = {}
first = mask("Write to bo@x.example or call +44 20 7946 0000.", t)
check("both are masked", first, "Write to <EMAIL_1> or call <PHONE_1>.")
second = mask("Copy cy@y.example and bo@x.example.", t)
check("tags carry across messages", second, "Copy <EMAIL_2> and <EMAIL_1>.")
check("the table holds the real values", t, {"<EMAIL_1>": "bo@x.example", "<PHONE_1>": "+44 20 7946 0000", "<EMAIL_2>": "cy@y.example"})
check("restoring a reply", restore("I've written to <EMAIL_2>. We'll ring <PHONE_1>.", t), "I've written to cy@y.example. We'll ring +44 20 7946 0000.")
check("an order number stays", mask("Order 1128 is late.", {}), "Order 1128 is late.")
== wrong
import re
EMAIL = r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+"
PHONE = r"\+\d[\d ]{7,}\d"
def mask(text, table):
    for kind, pattern in (("EMAIL", EMAIL), ("PHONE", PHONE)):
        for i, value in enumerate(re.findall(pattern, text), 1):
            table[f"<{kind}_{i}>"] = value
            text = text.replace(value, f"<{kind}_{i}>")
    return text
def restore(text, table):
    for name, value in table.items():
        text = text.replace(name, value)
    return text
== hint
`re.sub` accepts a function: it's called for each match and returns the replacement.
== hint
Look for the value in the table first. If it's new, count the tags of that kind to get the next number.
== why
Numbering from 1 in every message would point `<EMAIL_1>` at a different person on turn two, and a reply could be sent to the wrong one.
@end

@predict py The same idea on a fuller message. What gets printed?
import re
text = "I'm Aiko Tan, the only dentist on Fern Road. Mail aiko@mail.example"
print(re.sub(r"\S+@\S+", "<EMAIL>", text))
== options
I'm <NAME>, the only <JOB> on <STREET>. Mail <EMAIL>
I'm Aiko Tan, the only dentist on Fern Road. Mail <EMAIL>
<EMAIL>
== output
I'm Aiko Tan, the only dentist on Fern Road. Mail <EMAIL>
== why
A pattern finds what has a fixed shape. Names don't have one, and "the only dentist on Fern Road" identifies her with no name at all. Masking reduces what you send. It doesn't make the text **anonymous**, which would mean nobody could work out who it's about.
@end

## Who else can reach it

Data also leaks sideways, from one customer to another. The retrieval lesson's rule still holds: filter by what **this user** may see before the search results reach the model. The same applies to every shared store, caches included.

@predict py Two companies use your product. Company A asks first.
cache = {}

def answer(company, question, docs):
    if question not in cache:
        cache[question] = docs[company]
    return cache[question]

docs = {"A": "A pays 40 per seat", "B": "B pays 55 per seat"}
print(answer("A", "What do we pay?", docs))
print(answer("B", "What do we pay?", docs))
== options
A pays 40 per seat\nB pays 55 per seat
A pays 40 per seat\nA pays 40 per seat
B pays 55 per seat\nB pays 55 per seat
== output
A pays 40 per seat
A pays 40 per seat
== why
The key is the question alone, so company B gets company A's contract. The key has to hold everything that decides the answer, starting with `(company, question)`. Each customer organisation sharing your system is called a **tenant**, and tenants must be kept apart in indexes, caches and memory alike.
@end

@spot py One line writes something to the logs that must never be there. Which?
== code
headers = {"x-api-key": API_KEY, "content-type": "application/json"}  ~~ the key has to be sent with the request
body = {"model": MODEL, "messages": messages}  ~~ building the request is fine
reply = post(URL, headers=headers, json=body)  ~~ this is the call itself
log.info("call status=%s model=%s", reply.status_code, MODEL)  ~~ a status and a model name identify nobody
log.debug("sent headers=%s body=%s", headers, body)  #!!
== why
That line stores the secret key and the whole conversation. "It's only at debug level" stops nothing on the day someone turns debug on in production. Log sizes, ids, timings and outcomes, and keep content in a store with tighter access and a short lifetime, if you need it at all.
@end

## The provider's terms

Terms differ by company, by product and even by feature, so read them for the exact one you call. As an example, in December 2026 Anthropic says its API inputs and outputs are deleted within 30 days by default and aren't used for training without express permission. Batch jobs are kept for 29 days, uploaded files stay until you delete them, and content flagged for breaking the usage rules can be kept for up to 2 years.

Some organisations arrange **zero data retention**, where the provider doesn't store requests once it has answered. It has exceptions too, and several features aren't covered by it. A consumer chat app from the same company has different terms from its API.

## Deleting means every copy

Sooner or later someone asks you to delete their data, and in many places the law gives them that right. Deleting the original row leaves the derived copies.

A vector is one of them. It looks like meaningless numbers, but in a 2023 study, researchers rebuilt 92% of short texts (32 tokens) exactly from their embeddings, using two models they trained for the job. Treat embeddings and summaries with the same care as the text they came from.

@code py Delete a person from every store
`delete_user(user, db)` removes everything tied to `user`:

- `documents`: id to `{"owner", "text"}`.
- `chunks`: a list of `{"doc", "vector"}`. A chunk belongs to whoever owns its document.
- `cache`: key to `{"sources": [document ids], "answer"}`. An answer built from any of their documents must go.
- `memory`: a list of `{"user", "note"}`.
- `evals`: a list of `{"user", "input"}`.

Change `db` in place and return the number of items removed.
== starter
def delete_user(user, db):
    removed = 0
    for doc_id in list(db["documents"]):
        if db["documents"][doc_id]["owner"] == user:
            del db["documents"][doc_id]
            removed += 1
    return removed
== solution
def delete_user(user, db):
    theirs = {i for i, d in db["documents"].items() if d["owner"] == user}
    before = sum(len(store) for store in db.values())
    db["documents"] = {i: d for i, d in db["documents"].items() if i not in theirs}
    db["chunks"] = [c for c in db["chunks"] if c["doc"] not in theirs]
    db["cache"] = {k: v for k, v in db["cache"].items() if not theirs.intersection(v["sources"])}
    db["memory"] = [m for m in db["memory"] if m["user"] != user]
    db["evals"] = [e for e in db["evals"] if e["user"] != user]
    return before - sum(len(store) for store in db.values())
== tests
def fresh():
    return {
        "documents": {1: {"owner": "aiko", "text": "a"}, 2: {"owner": "ben", "text": "b"}, 3: {"owner": "aiko", "text": "c"}},
        "chunks": [{"doc": 1, "vector": [1]}, {"doc": 2, "vector": [2]}, {"doc": 3, "vector": [3]}, {"doc": 1, "vector": [4]}],
        "cache": {"q1": {"sources": [2], "answer": "x"}, "q2": {"sources": [2, 3], "answer": "y"}},
        "memory": [{"user": "aiko", "note": "n"}, {"user": "ben", "note": "m"}],
        "evals": [{"user": "aiko", "input": "i"}],
    }
db = fresh()
n = delete_user("aiko", db)
check("documents", sorted(db["documents"]), [2])
check("their vectors", [c["doc"] for c in db["chunks"]], [2])
check("answers built from their text", sorted(db["cache"]), ["q1"])
check("memory and eval cases", ([m["user"] for m in db["memory"]], db["evals"]), (["ben"], []))
check("the count", n, 8)
check("asking twice removes nothing more", delete_user("aiko", db), 0)
== wrong
def delete_user(user, db):
    before = sum(len(s) for s in db.values())
    db["documents"] = {i: d for i, d in db["documents"].items() if d["owner"] != user}
    theirs = {i for i, d in db["documents"].items() if d["owner"] == user}
    db["chunks"] = [c for c in db["chunks"] if c["doc"] not in theirs]
    db["cache"] = {k: v for k, v in db["cache"].items() if not theirs.intersection(v["sources"])}
    db["memory"] = [m for m in db["memory"] if m["user"] != user]
    db["evals"] = [e for e in db["evals"] if e["user"] != user]
    return before - sum(len(s) for s in db.values())
== hint
The chunks don't say who they belong to. Where can you find that out?
== hint
Collect the ids of their documents **before** you delete the documents.
== why
This works because every derived copy kept a link back to its source. Build that link when you create the copy. Adding it after a deletion request arrives means guessing.
@end

@open A former customer writes: "Delete everything you have about me." Your product has an assistant with search over old tickets, memory, traces and an eval set, and uses an outside model provider. Draft your reply and list what you'd do.
== model
First I'd check that the request really comes from that person. Then I'd work from our list of copies: the account records, their tickets, the chunks and vectors made from them, cached answers built from them, memory notes, traces and logs that hold their text, and eval cases, which I'd remove or rewrite with invented details. Backups expire on a schedule, so I'd say when. For the provider I'd check our agreement and report its retention period truthfully. Anything the law requires us to keep, such as invoices, I'd name and explain, after asking whoever handles legal questions. The reply: "We've deleted your tickets, the assistant's notes and search entries about you, and the related logs. Backups are overwritten within N days. Invoices are kept for the legally required period. Our model provider deletes requests within its stated period."
== rubric
- Confirms who is asking
- Names derived copies: index, cache, memory, traces, eval cases
- Is honest about backups and the provider instead of claiming everything vanished at once
- Says what's kept and why, and asks about the legal duty rather than guessing
- Confirms to the person in plain words
@end

@why Why this is settled before you build
Once text has spread into logs, indexes and eval files without labels, nobody can find it again. Deciding what to collect, how long to keep it and what it links to costs an afternoon at the start. Whether you may use the data at all, for this purpose, and what the person agreed to, depends on the law where you and they are. Ask someone who knows, early.
@end

@ask
? Can I use real conversations for evals?
Only if your terms and the law allow that purpose. Remove or invent the personal details, record where each case came from, and give the file an owner who deletes on request.
? Is a model running on my own machines the answer?
It removes the outside provider from the list. Your logs, traces, index, memory and access rules are still there.
? Is a phone number masked with a tag still personal data?
To you, yes, since you hold the table that turns it back. Treat the masked text with care too, since the rest of it may identify the person.
@end

@card Does "not used for training" mean not stored? :: No. Training, storage and access are separate. Check each for the exact product and feature.
@card Is masking with patterns anonymisation? :: No. Names and describing details get through.
@card Are embeddings safe to leak? :: No. Much of the original text can be rebuilt, so protect them like the text.
@card What makes deletion of every copy possible? :: A list of all the places data goes, and a link from each derived copy back to its source.
