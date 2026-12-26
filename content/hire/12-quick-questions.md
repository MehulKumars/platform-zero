---
title: Short questions
goal: Answer a short technical question with depth, then stop.
min: 20
v: 2
needs: js/event-loop, js/this, react/effects, react/server-data, sec/sessions-tokens
---
Twenty minutes into a video call, the interviewer, Farid, stops looking at your code. "Quick one. What's a closure?"

You've used closures for a year. So have Ana and Ben, who are asked the same thing. They answer like this.

@pic Two answers to the same question
<svg viewBox="0 0 460 214">
  <rect class="box" x="10" y="10" width="215" height="194" rx="10"/>
  <text class="big" x="117" y="38">Ana</text>
  <text x="117" y="78">"It's a function</text>
  <text x="117" y="102">inside a function."</text>
  <rect class="main" x="235" y="10" width="215" height="194" rx="10"/>
  <text class="big" x="342" y="38">Ben</text>
  <text x="342" y="78">"A function keeps</text>
  <text x="342" y="102">the variables around</text>
  <text x="342" y="126">where it was written.</text>
  <text x="342" y="150">I used that for a</text>
  <text x="342" y="174">debounced search."</text>
</svg>
== alt
Ana says a closure is a function inside a function. Ben says a function keeps the variables around where it was written, and that he used this for a debounced search.
@end

@quiz What does Ben's answer give Farid that Ana's doesn't?
+ Something true to ask about next, and a sign that Ben has used it | Right. Farid can now ask about debouncing, which Ben chose because he knows it.
- More technical words, which is what scores | Ben used fewer hard words than you might expect. The difference is that his sentence says what happens.
- A longer answer, and longer is safer | Ben's answer takes about ten seconds. Length isn't what helps.
- The exact definition from the specification | Neither gives it, and Farid didn't ask for it.
@end

A short question is a door. Your answer decides what's behind it, because the next question is usually about something you said.

## Four moves, then stop

Use the same order every time, so you don't have to invent one while nervous.

@pic A short answer, top to bottom
<svg viewBox="0 0 460 290">
  <rect class="main" x="60" y="10" width="340" height="48" rx="8"/>
  <text x="230" y="40">1. What it is, in one sentence</text>
  <rect class="box" x="60" y="68" width="340" height="48" rx="8"/>
  <text x="230" y="98">2. How it works</text>
  <rect class="box" x="60" y="126" width="340" height="48" rx="8"/>
  <text x="230" y="156">3. When it matters</text>
  <rect class="box" x="60" y="184" width="340" height="48" rx="8"/>
  <text x="230" y="214">4. A case from your work</text>
  <rect class="good" x="160" y="242" width="140" height="40" rx="20"/>
  <text x="230" y="268">stop</text>
</svg>
== alt
Four boxes in order: what it is, how it works, when it matters, a case from your work. Then a button saying stop.
@end

"When it matters" means the moment it causes a bug or saves one. The case from your work can be small: a search box, a form that sent twice.

Aim for about half a minute. Then stop talking and let them choose where to go. A short silence often means they're writing.

@sort Ben's answer about keys, one sentence at a time. Which move is each?
== buckets
What it is
How it works
When it matters
His own case
== items
3 "You notice when a list is sorted or filtered and each row holds its own state." | It names the moment the thing causes trouble.
1 "A key is the name React uses to tell the items of a list apart." | One sentence, no detail yet.
4 "On a seating plan I built, the typed names stayed put when the guests moved, until I keyed by guest id." | Short, specific, and his.
2 "Between two renders, React matches items by key, and keeps the state with the match." | The mechanism, which is what separates using it from reciting it.
== why
If you have no case of your own, say so and give a small made situation: "Picture a list of guests with a text box in each row." Never invent a job you didn't do.
@end

## Show the mechanism

"How it works" is the move people skip, because a definition feels finished. A good way to practise it is to predict a program and say each step aloud.

@predict js Say the order out loud before you pick. What does this print?
async function takePayment() {
  console.log('card read');
  await null;
  console.log('paid');
}

Promise.resolve().then(() => console.log('receipt'));
takePayment();
console.log('next customer');
== options
card read\nnext customer\nreceipt\npaid
card read\npaid\nreceipt\nnext customer
receipt\ncard read\nnext customer\npaid
== output
card read
next customer
receipt
paid
== why
The running code finishes first, including `takePayment` up to its `await`. Then the waiting **microtasks** run, in the order they were queued: the `then` callback, then the rest of `takePayment`.
== step 7
`then` doesn't run its function now. It puts `receipt` in the microtask queue, because the promise is already resolved.
== step 8 2
| out: card read
A call to an `async` function runs straight away, up to the first `await`.
== step 3
`await` pauses `takePayment` and queues the rest of it behind `receipt`.
== step 9
| out: next customer
The code that was running carries on to its end.
== step 7
| out: receipt
Now the first microtask runs.
== step 4
| out: paid
Then the second. A timer would have to wait until both are done.
@end

Now you have an answer with a mechanism in it. The same question without code is "What's the event loop?". The lesson is [the event loop](#/learn/js/event-loop).

@open Farid asks: "What's the event loop?" Write your answer with the four moves, in under 90 words. Then read it aloud and time it.
== model
It's how JavaScript, running one piece of code at a time, still handles timers, clicks and replies.

The running code finishes first. Then all waiting promise callbacks run. Then the loop takes the next task, such as a timer or a click.

It matters when something long runs: nothing else can happen, so the page freezes. In a stock page I wrote, filtering 20,000 rows on each keypress made typing stutter, and I moved the work off each keypress.
== rubric
- First sentence says what it's for, without "it's a loop that loops"
- Gets the order right: current code, then microtasks, then the next task
- Names a moment it matters, such as a frozen page
- Under 90 words, and it ends
@end

## The follow-up is the real question

A first answer can be learned by heart. The follow-up can't, and interview guides for front-end jobs warn against memorising for that reason. Expect one, and treat it as a good sign: they're finding out how far you go.

@pic Each follow-up goes one level down
<svg viewBox="0 0 460 222">
  <rect class="box" x="10" y="10" width="440" height="42" rx="8"/>
  <text x="230" y="37">What is a key?</text>
  <rect class="box" x="50" y="62" width="360" height="42" rx="8"/>
  <text x="230" y="89">What goes wrong without one?</text>
  <rect class="box" x="90" y="114" width="280" height="42" rx="8"/>
  <text x="230" y="141">When is position fine?</text>
  <rect class="mark" x="130" y="166" width="200" height="46" rx="8"/>
  <text x="230" y="195">your edge</text>
</svg>
== alt
Four boxes, each narrower than the one above: the first question, what goes wrong, when the rule changes, and at the bottom the edge of your knowledge.
@end

### When you don't know

You'll reach the edge. Say where it is, then reason from what you do know: "I haven't used that. I'd expect it to do this, because... and I'd check by..." A guess that's labelled as a guess is useful to hear. A guess stated as fact costs you the trust in your other answers.

@chat The follow-up
Farid has asked about keys and you've given your four moves. Now he digs.
== goal
6
== script
[a] Farid: So why not use the position in the list as the key? It's unique.
> It's bad practice. -> why (-1) He knows it's advised against. He asked why.
> It's unique, but it names the place and not the item. Remove the first row and every item below takes its neighbour's key, and its state. -> when (3) You gave the mechanism and what the user would see.
> Actually it's always fine. -> why (-2) It's fine for some lists, and "always" invites the case that breaks it.
[why] Farid: Why, though? What goes wrong?
> If rows move, React keeps each row's state with its key, so with positions as keys, typed text ends up beside the wrong item. -> when (2) Recovered. This is the answer.
> I don't remember the details. -> end2 (-1) You did know a piece of this. Start from what a key is for and reason forward.
[when] Farid: Is there ever a case where the position is fine?
> Yes: a list that never reorders, filters or removes, with rows that hold no state of their own. I'd still use an id if I had one. -> deep (3) The condition, and what you'd do.
> No. Never. -> deep (-1) A fixed list of weekday names is fine. Rules with no conditions sound memorised.
[deep] Farid: How does React handle keys internally, in the reconciler's code?
> I haven't read that code. From the outside: it matches the old and new items by key and type, then keeps, moves or removes them. -> end1 (2) Honest about the edge, and still useful.
> It keeps a hash map of fibers and runs a two-pass diff with an optimal move algorithm. -> end3 (-2) Said with confidence, and half invented. His next question is about that algorithm.
[end1] Farid: Good answer. Let's do one about CSS.
END You went three levels down and said where your knowledge stops.
[end2] Farid: No problem. Let's move on.
END Go again. "I don't remember" can be followed by "but I can work it out".
[end3] Farid: Which algorithm, exactly?
END Go again, and stop at the edge of what you know.
== debrief
Three things carried it: the mechanism, the condition under which the rule changes, and an honest "I haven't read that".
@end

## Ten that come back

These are ten common ones in web interviews. For each, the table has the sentence your answer must not miss, and where this site teaches it.

@pic Ten questions, four families
<svg viewBox="0 0 460 222">
  <rect class="main" x="10" y="10" width="215" height="96" rx="10"/>
  <text class="big" x="117" y="40">JavaScript</text>
  <text x="117" y="68">closure, this,</text>
  <text x="117" y="92">event loop</text>
  <rect class="box" x="235" y="10" width="215" height="96" rx="10"/>
  <text class="big" x="342" y="40">The page</text>
  <text x="342" y="68">cascade, box model,</text>
  <text x="342" y="92">opening a page</text>
  <rect class="box" x="10" y="116" width="215" height="96" rx="10"/>
  <text class="big" x="117" y="146">React</text>
  <text x="117" y="180">useEffect, keys</text>
  <rect class="box" x="235" y="116" width="215" height="96" rx="10"/>
  <text class="big" x="342" y="146">Between machines</text>
  <text x="342" y="174">CORS,</text>
  <text x="342" y="198">cookies or tokens</text>
</svg>
== alt
The ten questions in four groups: JavaScript, the page, React, and between machines.
@end

| Question | Don't miss | Lesson |
|---|---|---|
| Closure | A function keeps the variables where it was written | [Closures](#/learn/js/closures) |
| `this` | Set by how the function is called. Arrows use the one around them | [this](#/learn/js/this) |
| Event loop | Microtasks run before the next task | [Event loop](#/learn/js/event-loop) |
| Cascade | Importance and layers, then specificity, then order | [Cascade](#/learn/web/cascade) |
| Box model | By default `width` leaves out padding and border | [Box model](#/learn/web/box-model) |
| Opening a page | Find the computer, connect, ask, then build the page from the reply | [How the web works](#/learn/web/how-the-web) |
| `useEffect` | Keeps something outside React in step, with cleanup | [Effects](#/learn/react/effects) |
| Keys | State follows the key | [Lists](#/learn/react/lists) |
| CORS | The server says which other origins may read the reply | [Origins](#/learn/sec/origins) |
| Cookies or tokens | Where it's kept, who can read it, how to end it early | [Sessions](#/learn/sec/sessions-tokens) |

@spot http CORS is where confident answers go wrong. Which of Ana's sentences is false?
== code
Ana: "A page on one origin asks another origin for data."  ~~ an origin is the scheme, host and port
Ana: "The browser blocks the page from reading the reply, unless a header allows it."  ~~ the header is Access-Control-Allow-Origin
Ana: "So CORS stops other programs from calling my server." #!!
Ana: "For some requests the browser asks permission first."  ~~ that first question is called a preflight
== why
CORS is enforced by browsers. A script on another computer isn't bound by it and can call your server all day. The server still has to check who is asking.
@end

@open Pick the question from the table that you'd least like to get. Write your four moves for it, then open its lesson and check yourself.
== model
Here is "cookies or tokens?" as an example.

The question mixes two things: a token is what proves who you are, and a cookie is one place to keep it and send it from.

The browser sends a cookie by itself, and with `HttpOnly` scripts can't read it. A token kept in `localStorage` is sent by your code, and any script on the page can read it.

It matters when a page gets a hostile script, or another site tries to use your cookie, which `SameSite` helps with.

For a web app with one server I'd use a session cookie, because I can end a session at once.
== rubric
- Starts with one sentence that says what the thing is
- Explains how it works, not only its name
- Says when it matters or what would change your choice
- Ends by itself, in about half a minute aloud
@end

@ask
? Should I memorise answers to these?
Learn the thing and practise saying it. A recited answer breaks at the first follow-up, and interviewers ask them.
? What if the question has two meanings?
Ask. "Do you mean the box model in CSS, or how the browser lays out the page?" takes three seconds and saves a wrong minute.
? My mind goes blank. Now what?
Say the first true thing: what you've used it for. The mechanism often comes back once you're describing a real case.
@end

@card What are the four moves of a short answer? :: What it is, how it works, when it matters, a case from your work. Then stop.
@card What do you say at the edge of your knowledge? :: Where the edge is, then what you'd expect and how you'd check.
@card Does CORS protect a server from other programs? :: No. It limits what a page in a browser may read. The server must still check who is asking.
