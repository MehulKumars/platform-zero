---
title: From a sentence to a design
goal: Run a design from a vague request to stated trade-offs.
min: 25
---
Your manager stops at your desk: "Can you let users share notes? Tell me on Thursday how you'd build it."

That one sentence is all you've got. A **design** is your answer to it: what the system will do, which parts it has, how they talk to each other, and what you gave up to get there.

@quiz What's the most useful thing to say first?
- "Which database are we using for this?" | A database is a part of the answer. Nobody has said yet what the parts must do.
+ "Who shares with whom, and what can the other person do with the note?" | Right. A public read-only link and two people typing in one note at the same time are very different systems, and both are "sharing notes".
- "How many million users should it survive?" | The size matters, but you can't say how big something is before you know what it is.
- "Give me until Thursday and I'll draw the architecture." | You'd spend three days designing your own guess.

@end

## What it does, and how well

The things a system must **do** are its **functional requirements**: "the owner can share a note with one person", "that person can read it". A requirement is a sentence you could test by using the product.

How **well** it must do them are its **quality requirements** (you'll also hear "non-functional"). They only help when they carry a number:

- **Latency**, the time one request takes: "opening a note takes under 300 ms for 99 requests out of 100".
- **Availability**, the share of time it works: "99.9%", which allows about 43 minutes of failure in a month.
- **Staleness**, how old the data you see may be: "a removed person loses access within 5 seconds".
- **Durability**, what must never be lost: "once we say 'saved', the text survives a crashed machine".

"Fast" and "reliable" can't be checked, so they can't settle an argument. "Under 300 ms" can.

@sort Is each sentence about what the system does, or about how well it does it?
== buckets
Functional: what it does
Quality: how well
== items
1 A reader can open a note that was shared with them | Something a person does with the product.
2 A shared note opens in under 300 ms for 99% of requests | A latency target. The feature is the same if it takes 3 seconds, only worse.
1 The owner can stop sharing with someone | An action that either exists or doesn't.
2 After the owner stops sharing, access is gone within 5 seconds | Here the action is assumed, and the sentence says how quickly it must take effect.
2 A saved edit is never lost, even if a server crashes | A durability promise.
2 The service works 99.9% of each month | An availability target.
== why
The pairs show the difference: "can stop sharing" is a feature, and "within 5 seconds" is a promise about that feature. The second sentence changes the design. With 5 seconds you may keep permissions in memory for a short while. With "immediately", the simple way is to check them on every read.
@end

## The order

Once you know the two kinds of requirement, the rest has an order. Each step uses the answers from the steps before it.

@rule A design, in order
1. **Functional requirements.** Pick the 2 or 3 that matter most. Write down what you're leaving out.
2. **Quality requirements** with numbers: latency, availability, how stale, what must never be lost.
3. **Estimate** how big it is: users, requests per second, bytes stored.
4. **API.** The operations other code can call, each with its inputs, outputs and errors.
5. **Data.** The things you store, and for every read, which **key** finds it (the value you already hold when you ask).
6. **Simplest design** that does step 1.
7. **Walk one request** through it, box by box.
8. **Find what breaks first** at your numbers, and change that one thing. Repeat.
9. **Say what each change costs.**

Every box in the drawing must answer to a requirement. If you can't say which one, remove the box.
@end

@why Why requirements come before tools
A tool is a bundle of trade-offs. A **queue**, for example, is a waiting line for work: it accepts a job now and lets another program do it later, so your caller gets a fast answer and can't see the result yet. Whether that's fine depends on a requirement, so if you pick the queue first, you've decided something without noticing.

The same feature changes completely with one promise. "Like" counts that **may lose one** can sit in memory and be written to disk now and then. Payments that must **never lose one** have to be on disk, on more than one machine, before you answer "done". The second costs more time on every request and more hardware.
@end

## The note-sharing request, all the way through

You asked your questions, and here's what your manager said: share with named people, they can only read, you must be able to take access away, at most 50,000 people use the app.

@walk text From one sentence to three calls
== step
| row Does: share with a person | read a shared note | stop sharing
| row Not now: editing by others | public links | comments
**Step 1 of the rule.** Three things. The second list is as useful as the first: these are your **non-goals**, things you decided not to do, so nobody assumes you forgot them.
== step
| open a note = under 300 ms for 99%
| access removed = within 5 s
| saved text = never lost
**Step 2.** Numbers, agreed out loud. If your manager says "removal can take an hour", the design gets cheaper, so it's worth asking.
== step
| users = 50,000 at most
| reads = 50,000 × 20 a day ≈ 12 per second
**Step 3.** Assume each person opens 20 notes a day. A day has 86,400 seconds, so a million reads a day is about 12 a second. One server and one database handle that with a lot of room, and you now know not to build anything exotic.
== step
| row API: POST /notes/{id}/shares | GET /notes/{id} | DELETE /notes/{id}/shares/{userId}
| ask: A person who was removed calls GET. What should the call answer? :: an error saying the note can't be found | 200 with an empty note | 200 with the last text they saw
**Step 4.** One call for each thing in step 1. Each needs its errors: a removed or unknown reader gets `404 Not Found`, which also avoids confirming that the note exists. An empty note with `200` would tell them something false.
== step
| row Tables: notes(id, owner_id, text) | shares(note_id, user_id)
| read by = (note_id, user_id)
**Step 5.** `GET` holds a note id and the caller's user id, and needs to know "is there a share row for this pair?". So the key of `shares` is that pair, and the database can find the row without scanning the table.
== step
| row Boxes: app | server | database
**Step 6.** The simplest thing that does step 1. No cache (a stored copy that makes repeat reads faster) and no queue, because no number from steps 2 and 3 asks for one.
@end

Step 7 is the one people skip. A drawing of boxes looks finished long before anyone has checked that a request can get through it.

@viz Walking one request through the drawing
Follow Lena opening a note that Omar shared with her. Watch which box does the work, and what it has to know.
== draw
at = {"Lena's app": (0, 0), "server": (1.6, 0), "database": (3.2, 0)}
edges = [("Lena's app", "server"), ("server", "database")]
def look(note, hi=None, path=None, extra=None):
    show(graph(edges, at=at, directed=True, hi=hi, path=path), extra, note=note)
look("Three boxes. An arrow means \"sends a request to\".", extra=table({}, name="what we know"))
look("Lena's app sends `GET /notes/42` with her sign-in token, a value that proves who she is.", hi="Lena's app", path=[("Lena's app", "server")], extra=table({"note_id": 42}, name="what we know"))
look("The server checks the token and learns that the caller is user 7. It must get this from the token. A user id typed into the address could be anyone's.", hi="server", extra=table({"note_id": 42, "user_id": 7}, name="what we know"))
show(graph(edges, at=at, directed=True, path=[("server", "database")], hi="database"), table({"note_id": 42, "user_id": 7}, name="what we know"), note="The server asks: is user 7 the owner of note 42, or is there a share row (42, 7)? This is the read by key from step 5.", ask=("The row (42, 7) was deleted a second ago. What happens to this request?", ["no row is found, so the server answers 404", "the text is returned, because Lena had access before"]))
look("The row is there, so the database returns the text.", hi="database", extra=table({"note_id": 42, "user_id": 7, "allowed": "yes"}, name="what we know"))
look("The server answers `200` with the text. Every check happened on this read, so a removal takes effect on the next request, well inside 5 seconds.", hi="Lena's app", extra=table({"note_id": 42, "user_id": 7, "allowed": "yes"}, name="what we know"))
@end

Walking the request turns up questions that boxes hide: where the user id comes from, what happens when the row is missing, and whether the removal promise holds.

## An API has to survive real use

Step 4 deserves a second look, because two problems hide in calls that work in a demo. A list that returns **everything** grows with the data until it's too slow to send. So a list call takes a `limit` and a **cursor**, a marker that says "continue after this item".

And networks lose replies. When a caller hears nothing back, it can't tell whether the work was done, so it tries again, and a good API makes that second try harmless.

@spot http One of these calls will get slower every month until it fails. Which line?
== code
POST /notes                       {"request_id": "c81f", "text": "..."}  ~~ the request_id lets the server recognise a second try and not create a second note
GET /notes/42  ~~ one note, found by its id, so it stays the same size however many notes exist
GET /users/7/shared-with-me  #!!
PUT /notes/42/shares/7  ~~ "make user 7 a reader": sending it twice leaves the same single share
DELETE /notes/42/shares/7  ~~ removing something already removed changes nothing
== why
`shared-with-me` returns every note anyone ever shared with that person. With 5 notes it's instant. With 5,000 it's a huge reply that the server builds, sends, and the phone has to draw. Write it as `GET /users/7/shared-with-me?limit=50&cursor=...`, and have the reply carry the next cursor.
@end

## Break it at your numbers, then pay for the fix

At 12 reads a second nothing breaks, and saying so is a complete answer to step 8. Suppose instead that the company sells the app to schools and reads grow to 5,000 a second, and assume your database manages about 3,000 simple reads a second. Now you know **what** breaks (database reads) and can change that one thing, for example by keeping popular notes in memory. Step 9 then asks for the price: a removed reader might still be served from memory, so you must either delete the stored copy on removal or accept a delay you've written down.

@chat The requirements move
You're presenting your design to an interviewer. Midway, the requirements change, as they do. Say what changes.
== goal
6
== script
[a] Interviewer: Good, three boxes. New requirement: a reader must also be able to edit the note.
> Then I'll add more servers. -> servers (-1) More servers give you more capacity. They don't say what happens when two people change one note.
> Before I change anything: may two people edit at the same moment, and may one person's words overwrite the other's? -> ask (3) You go back to requirements. This answer decides how big the change is.
> I'll switch to a database that's better for collaboration. -> product (-2) A product name, and no requirement it answers to.
[servers] Interviewer: And when Omar and Lena both press save?
> Good point. Is it acceptable for one of them to lose their words? -> ask (1) Late, but you got to the question.
> The last save wins. -> assume (-2) You made a product decision without asking, and it throws away someone's work.
[product] Interviewer: Why that one? What problem does it solve here?
> Let me step back. May one person's edit overwrite the other's? -> ask (1) Recovered.
> It's what large companies use. -> end2 (-1) Their requirements aren't yours.
[assume] Interviewer: Lena just lost twenty minutes of typing.
> Then the requirement is "never lose text silently". I'll design for that. -> version (1) Now it's written down.
[ask] Interviewer: They rarely edit at once. But losing someone's text is not acceptable.
> Each note gets a version number. A save says which version it started from, and the server refuses it if the note has moved on. -> version (3) The smallest change that meets the requirement, with no new box.
> We'll need live co-editing with cursors, like the big editors. -> big (-1) Far more than was asked. "Rarely at once" and "don't lose text" don't need it.
[big] Interviewer: That's months of work for something that rarely happens. Anything smaller?
> Refuse a save that started from an old version of the note, and show both texts. -> version (1) Much better.
> No, it has to be live. -> end2 (-1) You're now designing for your own interest.
[version] Interviewer: What did that cost?
> A second editor sometimes gets "someone changed this" and has to merge by hand. That's fine while clashes are rare, and I'd count them to check. -> end1 (2) The cost, when it's acceptable, and how you'd know if it stopped being.
> Nothing, it's strictly better. -> end2 (-1) Every change costs something. Here a person has to merge.
[end1] Interviewer: That's what I wanted to hear. Let's talk about what happens at ten times the traffic.
END You changed one thing because one requirement changed, and you named the price.
[end2] Interviewer: Hm. Let's move on.
END Go again, and each time ask which requirement your change answers to.
== debrief
When a requirement changes, don't start with boxes. Ask what exactly is now promised, make the smallest change that keeps the promise, and say what it costs.
@end

## In an interview and at work

In an interview, say the scope out loud and get a yes: "I'll cover sharing, reading and removing, and leave editing out." Spend a few minutes there, not twenty, because the depth at steps 7 to 9 is what shows your judgement.

At work, the same steps become a short **design doc**: the requirements and non-goals, the design, the options you **rejected** and why, how you'll roll it out in stages, and what happens when each part fails. The rejected options save the most time later, when someone asks "why didn't you use X?".

@open Your team wants a "typing..." indicator in a chat app: while one person types, the other sees that they are. Write the functional requirements, the quality requirements with numbers, and the non-goals. Then say which answer shapes the design most.
== model
**Does:** while A types in a chat with B, B sees "A is typing". It disappears when A stops or sends.

**How well:** appears within about 500 ms. Disappears at most 5 seconds after A stops. Losing one signal is fine. Nothing is stored.

**Size (assumed):** 100,000 people online, 5,000 typing at once, one signal every 3 seconds each, so about 1,700 signals a second.

**Non-goals:** groups, showing what is being typed, any history.

**What shapes it most:** losing a signal is fine. So there's no database write and no queue that keeps messages: the server passes the signal straight through the open connection, the sender sends at most one every 3 seconds, and the receiver hides the indicator by itself after 5 seconds. That last rule also covers A closing the app without a "stopped" signal.
== rubric
- Separates what it does from how well it does it
- Puts a number on delay and on how long the indicator may linger
- Says whether losing a signal is acceptable, and draws the consequence (nothing stored)
- Lists at least two non-goals
- Handles the case where "stopped typing" never arrives
@end

@ask
? What if the person asking doesn't know the answers?
Propose them: "I'll assume removal may take up to 5 seconds. Is that acceptable?" A stated assumption can be corrected. A silent one is found in production.
? Do I really need all nine steps for a small change?
The thinking, yes, though it can take ten minutes and half a page. For a small change most steps have short answers, such as "one server is plenty".
? Why not design for a million users to be safe?
You'd pay for it now, in money and in code that's harder to change, for a load that may never come. Design for your estimate with some room, and write down what you'd change first if it grows.
@end

@card What comes first in a system design? :: The 2 or 3 things it must do, then how well, with numbers. Tools come after.
@card What is a non-goal, and why write it down? :: Something you decided not to build. Writing it stops people assuming you forgot it, or assuming it's included.
@card Why walk one request through the drawing? :: Boxes look finished before anyone checks the path. Walking it exposes missing checks, data and failure cases.
