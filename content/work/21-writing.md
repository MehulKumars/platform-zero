---
title: Writing well at work
goal: Write messages, bug reports and updates that people act on.
min: 26
---
Here's a message a developer sent to a busy teammate at 5 in the afternoon:

> "Hey, so I was looking at the export thing from yesterday, and I tried a couple of things, and it's still weird. I think it might be the date stuff? Anyway the client call is tomorrow. Let me know what you think."

@quiz What does the writer want the reader to do?
- Join the client call | It's mentioned, but nothing asks the reader to be there.
- Fix the export tonight | Perhaps that's the hope. The message never says so.
+ There's no way to tell | Right. There's no request, no error, and no way to find "the export thing" without asking.
- Check the date settings | "Might be the date stuff?" is a guess, not a request.

@end

When you explain something across a table, the other person stops you: "Which export?" A reader can't. Every question they can't ask either costs a round of messages or gets answered by a guess.

@rule Before you send
1. **Who** reads this, and what do they already know?
2. **What** should they do or know when they finish? Put that first.
3. Give what they need to do it: exact error text, links, names, numbers, a deadline.
4. Short sentences that say who does what. "Ravi restarted the server", not "the server was restarted".
5. One word for one thing. Don't call it "export", "report" and "download" in turn.
6. Point "this" and "it" at a noun: "this timeout", not "this".
7. One topic per paragraph. Numbered lists for steps in order, bullets for items with no order.
@end

The hardest part is rule 1. Once you know something, it's hard to imagine not knowing it, so you skip steps and use names only you use. This is called the **curse of knowledge**. Read your draft as the reader: someone on another task, on a phone, who wasn't there yesterday.

## One message, two passes

@walk text Rewriting the export message
Each line of the first draft is one sentence, so you can see where each one goes.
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

It's longer than the first draft, and faster to act on. The aim is to include what the reader needs and nothing else. A long message with the history of your afternoon is as hard to use as a vague one.

@quiz Which subject line or first line works best?
- "Question" | It could be about anything, so it waits.
- "URGENT!!! please read" | It shouts and still says nothing about what or by when.
+ "Need a yes or no by Thursday: move Friday's release to Monday?" | Right. The reader knows what's asked and how soon before opening it.
- "Some thoughts on the release, following our chat and the planning meeting" | A topic, not a request. The reader has to dig for it.

@end

## Bug reports

A bug report is used by someone who has to make the problem happen again. It needs a title that says what fails where, then:

1. **Steps** to reproduce, numbered.
2. **Expected** result.
3. **Actual** result, with the exact error copied as text.
4. **Environment:** app version, browser or system, account type.

"It doesn't work" gives none of these. Screenshots help you show a layout, but copy error messages as text, so people can search for them.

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
The environment line was fine as it stood: exact browser, system and version.
@end

@order js A bug report as a program. Choose the lines that belong, in the order a reader needs them
== lines
console.log("Title: Saving a profile loses the phone number");
console.log("Steps: 1. Open Profile 2. Type a phone number 3. Press Save 4. Reload");
console.log("Expected: the number is still there");
console.log("Actual: the field is empty, no error");
console.log("Environment: web app 4.2.0, Firefox");
== extra
console.log("Title: Profile problem");
console.log("Actual: it's broken");
console.log("I think the database is bad");
== output
Title: Saving a profile loses the phone number
Steps: 1. Open Profile 2. Type a phone number 3. Press Save 4. Reload
Expected: the number is still there
Actual: the field is empty, no error
Environment: web app 4.2.0, Firefox
== why
The title says what's lost and when. Expected sits before actual so the difference is plain. A theory about the database can go in a comment, marked as a theory.
@end

## Updates, changes and notes

A status update answers four things: what's **done**, what's **next**, what's **blocked**, and what you **ask** of the reader. "Still working on search" answers none of them.

Commit messages and pull request descriptions are for someone asking "why?" months later. The diff already shows what changed. Write the reason: "Retry payment once, because the bank often times out on the first call."

A **README** says what a project is and how to run it. A **decision note** records a choice, the options you turned down and why, so the team doesn't argue it again from nothing.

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

@open Rewrite this standup message: *"Yesterday was mostly search again, lots of stuff going on with it, had some meetings too, will carry on today."* Invent the missing facts.
== model
"Done: search now finds product names with accents (merged). Next: search by category, ready for review Wednesday. Blocked: I need the category list from Omar. Ask: Omar, can you send it today?"
== rubric
- Says what is finished, in terms a teammate can check
- Says what's next, with a time if there is one
- Names the blocker and the person who can remove it
- Drops what nobody needs to act on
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
It can tidy wording. It doesn't know what your reader knows or what you need from them, which is the part that decides whether the message works.
? Call or write?
Write when the reader needs to come back to it or isn't free. Talk when you're going round in circles or someone is upset, then write down what was agreed.
@end

@card What goes first in a work message? :: What you want the reader to do or know.
@card What are the parts of a bug report? :: A clear title, steps to reproduce, expected result, actual result with the exact error, and the environment.
@card What should a commit message add that the diff can't show? :: Why the change was made.
