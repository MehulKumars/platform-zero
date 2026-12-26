---
title: Front-end design
goal: Design a front end aloud, from requirements to the states nobody asked about.
min: 20
v: 2
needs: react/server-data, react/actions, react/accessibility, api/live, sys/method
---
Lucia shares an empty whiteboard. "A theatre company edits scripts in our web app. Design comments for it. Only the front end, and you have 35 minutes."

There's no right drawing. She's watching how you get from one sentence to parts that fit, and whether you notice what can go wrong.

@pic What she's asking about
<svg viewBox="0 0 460 240">
  <rect class="box" x="10" y="10" width="440" height="220" rx="10"/>
  <text class="soft start" x="30" y="38">Act 2, scene 1</text>
  <text class="start" x="30" y="78">MARA: You kept it?</text>
  <rect class="mark" x="24" y="96" width="220" height="30" rx="4"/>
  <text class="start" x="30" y="117">JONAS: Every page.</text>
  <text class="start" x="30" y="156">MARA: Then read me one.</text>
  <rect class="main" x="264" y="56" width="170" height="90" rx="8"/>
  <text x="349" y="86">Priya: should</text>
  <text x="349" y="110">he hesitate?</text>
  <text class="soft" x="349" y="134">2 replies</text>
  <path class="dash" d="M244 111h20"/>
</svg>
== alt
A script with one line highlighted, and beside it a comment from Priya with two replies.
@end

@quiz What do you say first?
+ "Who comments, on what, and do others need to see it while they're reading?" | Right. Whether comments arrive live changes the API, the state and the errors.
- "I'd use React with a state library." | A tool, before anyone knows what it has to hold.
- "First I'll draw the component tree." | Soon. You can't split a screen into parts before you know what it does.
- "How does the backend store comments?" | She said front end. You'll agree on the reply's shape, which is your part.
@end

Lucia answers: people select a line, leave a comment and reply. A cast of 30 reads the same script in rehearsal, and new comments should show up within a few seconds.

## Requirements, then pieces

Write two short lists: what it does, and how well. Then draw a line under what you'll leave for later, and say why.

@sort What's in the first version?
== buckets
Build now
Say "later"
== items
1 Comment on a selected line | It's the feature itself.
1 Reply to a comment | A note from a director needs an answer.
1 New comments appear without a reload | She asked for it, within seconds.
2 Emoji reactions | Nobody asked, and it changes nothing about the design.
2 Comments on a single word across two lines | A hard case about selection. Name it and move on.
2 Search across all comments | Useful one day, and a separate screen.
== why
Saying "later, because..." shows you saw it. Silently leaving it out looks the same as not thinking of it.
@end

Now split the screen into pieces. Draw the boxes, then say what each one needs to know.

@pic The pieces, and who holds what
<svg viewBox="0 0 460 270">
  <rect class="main" x="130" y="10" width="200" height="60" rx="10"/>
  <text x="230" y="36">ScriptPage</text>
  <text class="soft" x="230" y="58">which thread is open</text>
  <rect class="box" x="10" y="120" width="180" height="60" rx="10"/>
  <text x="100" y="146">ScriptText</text>
  <text class="soft" x="100" y="168">marks lines</text>
  <rect class="box" x="270" y="120" width="180" height="60" rx="10"/>
  <text x="360" y="146">CommentPanel</text>
  <text class="soft" x="360" y="168">lists threads</text>
  <rect class="box" x="270" y="206" width="180" height="54" rx="10"/>
  <text x="360" y="239">Thread, ReplyBox</text>
  <path d="M190 70l-90 50M270 70l90 50M360 180v26"/>
</svg>
== alt
ScriptPage holds which thread is open. Below it are ScriptText, which marks lines, and CommentPanel, which contains threads and a reply box.
@end

The open thread lives in `ScriptPage`, because both sides need it: the text highlights the line, and the panel shows the thread.

## State and the shape of data

Not all state is the same kind. Say which is which, because each is kept in a different place.

@sort Where does each one belong?
== buckets
Server data, cached
Page state
Inside one box
== items
1 The comments on this script | Others change them, so your copy can go out of date.
2 Which thread is open | Two boxes on the page need it.
3 What's typed in a reply so far | Only the reply box cares until it's sent.
1 The names of the cast | It comes from the server and many parts show it.
2 Whether resolved threads are hidden | It changes what both the text and the panel draw.
== why
The mistake to avoid is copying server data into page state and then keeping two copies in step by hand.
@end

Then write the data down. This is where many answers stay vague.

@walk json One thread, field by field
== code
{
  "id": "t81",
  "lineId": "L204",
  "resolved": false,
  "comments": [
    { "id": "c1", "by": "u7", "text": "Should he hesitate?", "at": 1767180000 }
  ]
}
== step 2
| id = which thread
A **thread** is a first comment and its replies. Its id lets you open it from a link.
== step 3
| lineId = which line
| ask: Why point at a line's id and not at line number 204? :: Lines get added and removed, so numbers move | Ids are faster to draw | Numbers can't be sent as JSON
The writer adds two lines above, and a line number now points at someone else's words.
== step 4
| resolved = still open
`resolved` hides the thread without losing it.
== step 6
| by = who
| at = when
`by` is a user's id, so a changed name shows everywhere. `at` is set by the server, because phone clocks disagree.
@end

## How new comments arrive

Now the calls: `GET` the threads of a script, `POST` a thread, `POST` a reply. Then the question Lucia is waiting for: how does Priya's comment reach Jonas?

### Three ways to hear news

**Polling** means asking again every few seconds. With **server-sent events** the page keeps one request open and the server writes into it. A **WebSocket** is an open line both ways. [Live updates](#/learn/api/live) builds all three.

@flow Asking again, or being told
== between Jonas's page | The server
== steps
1 > 2 anything new since c1?
2 > 1 no
1 > 2 anything new since c1?
2 > 1 yes, here is c2
1 . or keeps one request open
2 > 1 c3, the moment it exists
== note
The first four steps are polling. The last two are server-sent events.
@end

@quiz For 30 readers, a few comments a minute, "within a few seconds". What do you pick?
+ Polling every five seconds or so, and say when you'd change | Right. It's the least to build and it meets the promise. A much bigger audience would be a reason to change.
- WebSockets, because it's real time | Comments go up with an ordinary `POST`, so a line both ways buys little here.
- Reload the page when there's something new | The page can't know there's something new without asking, and a reload loses what's typed.
- Poll every 100 milliseconds to be safe | Thirty pages would make 300 requests a second to carry a few comments a minute.
@end

Server-sent events would be a fair choice too. What matters is that you give the number you're meeting and what would make you switch.

## Sending, failing, offline

Priya presses **Send** backstage, where the signal is bad. Show the comment at once, marked "sending". If it fails, keep it on screen with a **Retry** button. Never throw away what someone typed.

@pic A comment's three looks
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="20" width="130" height="56" rx="8"/>
  <text x="75" y="53">sending</text>
  <rect class="good" x="320" y="20" width="130" height="56" rx="8"/>
  <text x="385" y="53">saved</text>
  <rect class="bad" x="165" y="104" width="130" height="56" rx="8"/>
  <text x="230" y="137">not sent</text>
  <path d="M140 48h180M95 76l70 50M165 112l-50-36"/>
  <path class="solid" d="M320 48l-10-6v12zM165 126l-11.6-.9l7-9.8zM115 76l11.6 .9l-7 9.8z"/>
  <text class="soft" x="230" y="36">server says yes</text>
  <text class="soft end" x="122" y="116">no reply</text>
  <text class="soft" x="166" y="86">Retry</text>
</svg>
== alt
A comment starts as sending, becomes saved when the server says yes, or becomes not sent, from which Retry takes it back to sending.
@end

Each comment the page makes gets a `key` of its own, sent along to the server and returned with the saved comment. That's how the page knows its "sending" one has arrived, and how a retry doesn't add it twice.

@code js One list from three sources
`loaded` came with the page, `arrived` from polling, and `pending` is still being sent. Return one list: saved comments once each by `id`, oldest first by `at`, then the pending ones whose `key` hasn't been saved. A later copy of an `id` replaces the earlier one.
== starter
function threadView(loaded, arrived, pending) {
  return [...loaded, ...arrived, ...pending];
}
== solution
function threadView(loaded, arrived, pending) {
  const byId = new Map();
  for (const c of [...loaded, ...arrived]) byId.set(c.id, c);
  const saved = [...byId.values()].sort((a, b) => a.at - b.at);
  const keys = new Set(saved.map((c) => c.key));
  return [...saved, ...pending.filter((c) => !keys.has(c.key))];
}
== tests
const c = (id, at, text, key) => ({ id, at, text, key });
const read = (...lists) => threadView(...lists).map((x) => x.text);
check("an overlapping poll shows nothing twice", read([c("c1", 1, "Hesitate?", "k1")], [c("c1", 1, "Hesitate?", "k1"), c("c2", 2, "Yes", "k2")], []), ["Hesitate?", "Yes"]);
check("an edited comment shows the newer words", read([c("c1", 1, "Hesitate?", "k1")], [c("c1", 1, "Pause here?", "k1")], []), ["Pause here?"]);
check("saved comments are oldest first", read([c("c2", 5, "Later", "k2")], [c("c1", 3, "Earlier", "k1")], []), ["Earlier", "Later"]);
check("a pending comment goes last", read([c("c1", 1, "Hesitate?", "k1")], [], [{ key: "k9", text: "Agreed" }]), ["Hesitate?", "Agreed"]);
check("a pending comment that has been saved isn't shown twice", read([], [c("c3", 4, "Agreed", "k9")], [{ key: "k9", text: "Agreed" }]), ["Agreed"]);
== wrong
function threadView(loaded, arrived, pending) {
  const byId = new Map();
  for (const c of [...loaded, ...arrived]) byId.set(c.id, c);
  return [...[...byId.values()].sort((a, b) => a.at - b.at), ...pending];
}
== hint
A `Map` from `id` to comment keeps one of each, and setting an `id` again replaces it.
== hint
Collect the saved keys in a `Set`, then filter `pending`.
== why
This is the function behind most "why is my comment there twice?" bugs. Sketching it in a design round shows you've thought past the boxes.
@end

## Speed, access and your turn

In the last ten minutes, go over what a demo never shows. Say one concrete thing for each, not the headings.

@rule The last pass
| Topic | Say something like |
|---|---|
| Size | Load threads for the open scene first |
| Keyboard | A line with comments is reachable with Tab and opens with Enter |
| Screen reader | New comments are announced once, without moving focus |
| Safety | Comment text is shown as text, never as HTML |
| Offline | Keep unsent comments and send them when the connection returns |
@end

@open Now your turn, same method: "Design the front end for a shared shopping list that a family edits from their phones in a supermarket." Give yourself 15 minutes. Write requirements, pieces, state, data, calls and two things that go wrong.
== model
**Does:** add, tick and remove items; others see changes within a few seconds. Later: several lists, prices.

**Pieces:** ListPage, holding AddBox, a list of ItemRow, and an offline notice.

**State:** items are server data, cached and also kept on the phone. The typed text stays in AddBox. Changes not yet sent wait in a queue.

**Data:** `{ id, name, done, changedAt }`.

**Calls:** `GET /lists/7/items`, `POST`, `PATCH /items/9`, `DELETE /items/9`. Poll every few seconds while the app is in front.

**Goes wrong:** no signal between the shelves, so changes queue and send later. Two people add "milk", which I'd show twice and let them remove one, since guessing that they're the same could lose "oat milk".
== rubric
- Asked or stated what has to be live and how quickly
- Keeps unsent changes when there's no signal
- Writes the fields of an item
- Picks a way to get updates and gives a reason
- Names two people changing the same thing
@end

@ask
? How is this different from a back-end design round?
The boxes are parts of one screen, and the hard questions are state, what the person sees while waiting, and access. You still agree the calls between the two sides.
? Should I write code?
Little. A data shape and one function, as above, show more than a component typed from memory.
? What if I've never built anything live?
Say so, start from polling, which you can reason about, and say what you'd read before going further.
@end

@card What order do you follow in a front-end design round? :: Requirements, pieces, state, data, calls, then speed, access, errors and offline.
@card What three kinds of state should you keep apart? :: Server data in a cache, page state that several parts need, and state inside one box.
@card How does a page avoid showing its own comment twice? :: It gives each new one a key, which the server returns with the saved copy.
