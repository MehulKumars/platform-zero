---
title: Writing well at work
goal: Write messages, bug reports and updates that people act on.
min: 20
v: 2
---
It's 5 in the afternoon and a developer sends this to a busy teammate:

> "Hey, so I was looking at the export thing from yesterday, and I tried a couple of things, and it's still weird. I think it might be the date stuff? Anyway the client call is tomorrow. Let me know what you think."

@quiz What does the writer want the reader to do?
- Join the client call | It's mentioned, but nothing asks the reader to be there.
- Fix the export tonight | Perhaps that's the hope. The message never says so.
+ There's no way to tell | Right. There's no request, no error, and no way to find "the export thing" without asking.
@end

Across a table, the other person would stop you: "Which export?" A reader can't. Every question they can't ask costs a round of messages, or gets a guess.

@flow What a vague message costs
== between You | Teammate
== steps
1 > 2 the export thing is still weird
2 > 1 which export?
1 > 2 the March one, it's empty
2 > 1 what do you need from me?
== note
Two rounds before anyone has started helping.
@end

## Put the point first

Before you send, ask who reads this and what they already know. Then put what you want from them at the top.

@pic The shape of a message that gets acted on
<svg viewBox="0 0 460 220">
<rect class="main" x="10" y="14" width="440" height="50" rx="8"/><text x="230" y="44">What you want them to do</text>
<rect class="box" x="10" y="78" width="440" height="50" rx="8"/><text x="230" y="108">Why now</text>
<rect class="box" x="10" y="142" width="440" height="68" rx="8"/><text x="230" y="170">What they need to do it</text>
<text class="soft" x="230" y="194">exact error, links, numbers, deadline</text>
</svg>
== alt
At the top what you want them to do, then why now, then what they need to do it.
@end

### Write for someone who wasn't there

- Say who does what: "Ravi restarted the server", not "the server was restarted".
- Use one word for one thing. Don't call it "export", then "report", then "download".
- Point "this" at a noun: "this timeout", not "this".

Once you know something, it's hard to imagine not knowing it. That's the **curse of knowledge**, and it's why you skip steps and use names only you use.

@walk text Rewriting the export message
The first draft, one sentence to a line. Watch each find its place.
== code
I was looking at the export thing from yesterday.
I tried a couple of things and it's still weird.
I think it might be the date stuff?
The client call is tomorrow.
Let me know what you think.
== step 5
| row Order: request
**Pass 1, order.** Find the request and move it to the top. "Let me know what you think" asks for nothing, so decide what you need: "Can you look at the date handling with me by 11 tomorrow?"
== step 4
| row Order: request | why now
The deadline explains the hurry, so it comes second: "I demo the export to the client at 2."
== step 1 2
| row Order: request | why now | problem
**Pass 2, facts.** Replace "the thing" and "weird" with what happens: "The CSV export of March orders is empty. April works."
== step 2
| row Order: request | why now | problem | tried
"A couple of things" becomes a list, so the reader doesn't repeat them: "I cleared the cache and tried two browsers. Same result."
== step 3
| ask: What should happen to the guess about dates? :: Keep it, marked as a guess, with the reason | Delete it, since guesses waste time | State it as fact so they act on it
| row Order: request | why now | problem | tried | guess
A guess helps if the reader can tell it's one: "My guess is the dates: March is when the clocks changed. I haven't checked."
@end

The result:

> Can you look at date handling with me by 11 tomorrow? I demo the order export to the client at 2.
>
> The CSV export of March orders comes out empty, with no error. April works. I've cleared the cache and tried two browsers. My guess is dates, since the clocks changed in March, but I haven't checked.

It's longer than the draft and faster to act on. Include what the reader needs and nothing else.

@quiz Which subject line or first line works best?
- "Question" | It could be about anything, so it waits.
- "URGENT!!! please read" | It shouts and still says nothing about what or by when.
+ "Need a yes or no by Thursday: move Friday's release to Monday?" | Right. The reader knows what's asked and how soon before opening it.
- "Some thoughts on the release, following our chat and the planning meeting" | A topic, not a request. The reader has to dig for it.

@end

## Bug reports

Whoever gets a bug report has to make the problem happen again. Give a title that says what fails where, then these four.

@anatomy text A report someone can use
Steps: open Profile, type a number, press Save
Expected: the number stays. Actual: empty field
== part Steps :: Numbered actions | With the values you typed.
== part Expected :: What should happen | So the difference is plain.
== part Actual :: What did happen | With the exact error.
@end

Add the **environment**: app version, browser or system, account type. Copy error messages as text, so people can search for them.

@word ~environment :: In a bug report, where it happened: app version, browser or system, account type.

@inspect What would slow down the person fixing this?
Click the parts of this bug report you'd change.
== html
<h3 class="title">Bug!! Broken again</h3>
<p class="steps">Steps: I was doing the checkout like normal.</p>
<p class="expected">Expected: it should work.</p>
<p class="actual">Actual: red error something about payment.</p>
<p class="env">Seen on: Firefox on Ubuntu, app version 4.2.0</p>
<p class="extra">Whoever changed payments last week really should test their stuff.</p>
== css
:host { display: block; font: 15px/1.6 system-ui, sans-serif; color: #1f2933; background: #fff; padding: 12px; }
h3 { margin: 0 0 8px; }
p { margin: 6px 0; }
== issues
.title :: The title names nothing | Say what fails and where: "Checkout: paying by card shows an error". People find and sort reports by title.
.steps :: These steps can't be repeated | "Like normal" differs between people. Number each action, with the values typed.
.expected :: "Should work" | Say what you'd see if it did: "the order page with a receipt number".
.actual :: The error is paraphrased | Copy the exact text. It usually points straight at the cause.
.extra :: Blame | It helps nobody find the bug, and makes the person who could help defensive. A link to last week's change would be useful.
== why
The environment line was fine as it stood: browser, system and app version.
@end

## Updates and records

A status update answers four things. "Still working on search" answers none of them.

@pic A status update
<svg viewBox="0 0 460 180">
<rect class="good" x="10" y="14" width="210" height="70" rx="8"/><text x="115" y="44">Done</text><text class="soft" x="115" y="68">what's finished</text>
<rect class="box" x="240" y="14" width="210" height="70" rx="8"/><text x="345" y="44">Next</text><text class="soft" x="345" y="68">what, and when</text>
<rect class="bad" x="10" y="98" width="210" height="70" rx="8"/><text x="115" y="128">Blocked</text><text class="soft" x="115" y="152">by what, or who</text>
<rect class="mark" x="240" y="98" width="210" height="70" rx="8"/><text x="345" y="128">Ask</text><text class="soft" x="345" y="152">what you need</text>
</svg>
== alt
Four boxes: done, next, blocked and ask.
@end

### For readers months later

A commit message or a pull request description answers "why?". The diff already shows what changed. Write the reason: "Retry payment once, because the bank often times out on the first call."

A **README** says what a project is and how to run it. A **decision note** records a choice, the options you turned down and why, so the team doesn't argue it again from nothing.

@open Rewrite this standup message: *"Yesterday was mostly search again, lots of stuff going on with it, had some meetings too, will carry on today."* Invent the missing facts.
== model
"Done: search now finds product names with accents (merged). Next: search by category, ready for review Wednesday. Blocked: I need the category list from Omar. Ask: Omar, can you send it today?"
== rubric
- Says what is finished, in terms a teammate can check
- Says what's next, with a time if there is one
- Names the blocker and the person who can remove it
- Drops what nobody needs to act on
@end

## Get someone unstuck

A new teammate's message is often short on facts. Ask for exact text, explain any word she may not know, give steps in order and say what to report back.

@pic A reply that moves things on
<svg viewBox="0 0 460 190">
<rect class="box" x="10" y="14" width="240" height="44" rx="10"/><text x="130" y="42">setup doesn't work</text>
<rect class="main" x="130" y="74" width="320" height="100" rx="10"/>
<text x="290" y="102">Which step fails?</text>
<text x="290" y="130">Paste the command and</text>
<text x="290" y="156">the whole error as text.</text>
</svg>
== alt
A vague message, and a reply asking which step fails and for the exact command and error.
@end

@chat Get a teammate unstuck
Nia is new. Her message arrives while you're busy: "setup doesn't work :(". Write replies that get her moving.
== goal
4
== script
[a] Nia: setup doesn't work :(
> Works on my machine. -> wall (-2) It may be true. She still can't work.
> Which step fails? Can you paste the command and the whole error as text? -> paste (2) Two specific requests she can do in a minute.
> Did you read the README? -> readme (0) Maybe she did. This asks her to prove it instead of showing you the problem.
[readme] Nia: yes... still broken
> Then paste me the command you ran and the whole error. -> paste (1) You got there, one round later.
> Weird. Try again? -> wall (-2) The same input gives the same result.
[paste] Nia: npm start says: Error: Missing DATABASE_URL
> That's the database address, an environment variable. 1) Copy .env.example to .env 2) Run npm start again. Tell me what you see. -> fix (2) You explain the unfamiliar term, give numbered steps and ask for the result.
> Oh just set the env. -> vague (0) "The env" is clear to you and to nobody new.
[vague] Nia: the what?
> Copy .env.example to .env, then run npm start again. -> fix (1) Now she can act.
> The env! The dot env! -> wall (-2) Saying it louder adds no information.
[fix] Nia: it starts!! thank you
> Great. Could you add that step to the README while it's fresh? -> done (1) The next new person won't need to ask.
> np -> done (0) Fine. The next new person will hit the same wall.
[wall] Nia: ok... I'll keep trying
END She loses the afternoon.
[done] Nia: will do
END Nia is working, and you spent five minutes.
== debrief
Ask for exact text, explain any word the reader may not know, give steps in order and say what to report back. Then fix the document so the question doesn't return.
@end

## Tell them it's late

Bad news has a shape too. The reader wants to know what changes for them, before they know why.

@pic A delay, in order
<svg viewBox="0 0 460 200">
<rect class="main" x="10" y="14" width="440" height="44" rx="8"/><text class="start" x="28" y="42">1. The new date</text>
<rect class="box" x="10" y="68" width="440" height="44" rx="8"/><text class="start" x="28" y="96">2. The reason, in their words</text>
<rect class="box" x="10" y="122" width="440" height="44" rx="8"/><text class="start" x="28" y="150">3. What they still get, or can choose</text>
<text class="soft" x="230" y="190">no long apology, no blaming</text>
</svg>
== alt
The new date first, then the reason, then what they still get or can choose.
@end

@open A client expects a feature on Friday. It will be ready next Wednesday, because the payment company's test system was down for two days. Write them the message.
== model
"Hi Sam, online payments will be ready on Wednesday 18th, not this Friday. Our payment company's test system was down for two days, so we couldn't check that money moves correctly, and I won't release that unchecked. On Friday you'll still get the new cart and order emails to try. If Friday matters for an announcement, tell me today and we can talk about launching with cash on delivery first."
== rubric
- The new date is in the first sentence
- Gives the reason briefly, in words a client understands
- Says what they still get, or what they can choose
- No long apology, no blaming, no promise you can't keep
@end

@ask
? Won't short sentences sound rude?
A request can be short and polite: "Can you check this by 3? Thanks." What reads as rude is a demand with no reason. Give the reason.
? Should I use AI to write my messages?
It can tidy wording. It doesn't know what your reader knows or what you need from them, which decides whether the message works.
? Call or write?
Write when the reader needs to come back to it or isn't free. Talk when you're going round in circles or someone is upset, then write down what was agreed.
@end

@card What goes first in a work message? :: What you want the reader to do or know.
@card What are the parts of a bug report? :: A clear title, steps, expected result, actual result with the exact error, and the environment.
@card What should a commit message add that the diff can't show? :: Why the change was made.
