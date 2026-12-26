---
title: What changes when you're senior
goal: Tell a task from a problem from an area, and work one size bigger.
min: 18
v: 2
---
Ines runs the office of a swimming school. On Monday at 9 she writes to the team that built her booking app: "Can you add a button that exports the list of pupils to a spreadsheet? Should be quick."

You're the developer who reads it first.

@quiz What do you do before anything else?
- Build the button, because she asked clearly and it's quick | It may well be the right thing to build. You don't know yet what she'll do with the file, so you can't say which columns or which pupils.
+ Ask her what she'll do with the file once she has it | Right. One question, two minutes, and everything you build afterwards fits the answer.
- Reply that it goes on the list for the next planning meeting | Now she waits a week, and nobody has learned what she needs.

@end

The answer, as it turns out, is a job she does by hand every week.

@flow What the button was for
== between Ines | The booking app | Parents
== steps
1 > 2 copies the pupil list, row by row
1 . looks up in the bank who has paid
1 > 3 writes to each late payer, one by one
== note
This takes her the whole of Monday morning.
@end

## Three developers, one message

The same message can go three ways. Call the developers Ari, Bea and Chidi. All three are good at code.

@pic How far each one looks
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="10" width="440" height="56" rx="10"/>
  <text class="start" x="26" y="34">Ari: the button</text>
  <text class="start soft" x="26" y="54">does what the message says</text>
  <rect class="box" x="10" y="72" width="440" height="56" rx="10"/>
  <text class="start" x="26" y="96">Bea: a button that works on real data</text>
  <text class="start soft" x="26" y="116">empty list, odd names, who may press it</text>
  <rect class="main" x="10" y="134" width="440" height="56" rx="10"/>
  <text class="start" x="26" y="158">Chidi: Ines's Monday morning</text>
  <text class="start soft" x="26" y="178">why she wants a file at all</text>
</svg>
== alt
Three rows. Ari builds the button. Bea builds a button that works on real data. Chidi looks at why Ines wants a file, which is her Monday morning.
@end

@walk text What each of them does with the message
== step
| Ari = builds "Export" in the afternoon
Ari is new to the job. The button exports every pupil who ever signed up. It's what was asked, and Ines has to delete half the rows by hand.
== step
| Bea = asks which pupils and which columns, then builds
Bea has a few years behind her. She asks good questions about the thing requested, covers the odd cases and checks that only office staff can download the file. A solid piece of work.
== step
| Chidi = asks what happens to the file next
Chidi asks Ines to show her last Monday, and watches for ten minutes.
== step
| ask: What should Chidi send first? :: A short plan: the export today, then reminders for late payers | A design for a new payments system | Nothing until the whole solution is built
| Chidi = export today, payment reminders next, both written down
Ines gets something this week. The bigger fix is named, sized and hers to say yes to.
@end

Chidi didn't write harder code. He found out what the message was for, and then chose how much to do about it.

### It isn't always the bigger thing

Sometimes the button is all anyone needs. An accountant asks for the file once a year, and ten minutes of work answers it. Looking further costs time too, so the skill includes stopping.

## Task, problem, area

Those three answers differ in the size of what each person takes on.

- A **task** says what to build: "add an export button".
- A **problem** says what hurts: "chasing late payments eats Monday".
- An **area** is something you look after for months: "everything about money at the school".

@pic Each one sits inside the next
<svg viewBox="0 0 460 210">
  <rect class="box" x="10" y="10" width="440" height="190" rx="12"/>
  <text class="start" x="28" y="36">area: money at the school</text>
  <rect class="mark" x="40" y="52" width="380" height="130" rx="10"/>
  <text class="start" x="58" y="78">problem: late payments eat Monday</text>
  <rect class="main" x="80" y="100" width="300" height="60" rx="8"/>
  <text x="230" y="135">task: an export button</text>
</svg>
== alt
Three boxes inside each other. The task, an export button, sits inside the problem of late payments, which sits inside the area of money at the school.
@end

@word ~task, tasks :: A piece of work where somebody has already decided what to build, such as "add an export button".
@word ~problem, problems :: Something that hurts somebody, with the fix still open, such as "chasing late payments takes all Monday".
@word ~area, areas :: A part of the product or business that one person or team keeps an eye on over months, such as "payments".

The bigger the box, the less anyone tells you what to do. In a task the question is given. In an area you have to notice which questions there are.

@sort Which size is each sentence?
== buckets
Task
Problem
Area
== items
1 "Change the date format on the invoice to day, month, year." | What to build is settled.
2 "Parents keep turning up to lessons that were cancelled." | Something hurts, and there are several ways to fix it.
3 "You're in charge of everything about timetables from now on." | No single fix. You watch it, and pick what matters.
1 "Add a 'phone number' field to the sign-up form." | Somebody already decided on the answer.
2 "Signing up a second child takes so long that people ring instead." | A pain with evidence, and the fix is open.
3 "Look after how we handle pupils' personal data." | It never finishes. You keep it in good shape.
== why
Listen for who has already decided. If the sentence names the thing to build, it's a task. If it names what goes wrong, it's a problem. If it names a subject you keep, it's an area.
@end

## What a team expects at each step

Many companies write down what they expect at each level of the job. The list is often called a **ladder**. Read yours early: they differ.

Many ladders share one idea: **scope**, meaning how big a thing you can be handed. CircleCI's published ladder, for one, describes growth from a task to larger pieces of work, to a team, and further.

@word ~ladder, ladders :: A company's written list of what it expects from developers at each level.
@word ~scope :: How big a thing a person is trusted with, from one task to a whole area.

@rule A rough picture, to check against your own ladder
| | Early | Middle | Senior |
|---|---|---|---|
| Handed | a task | a feature | a problem or area |
| Unknowns | little | some | a lot |
| Looks ahead | days | weeks | months |
| Who gets better | you | you | the people around you |
@end

### Years and languages aren't on it

Ten years of building forms to order gives you a lot of practice at tasks. A fourth language doesn't change the size of what you can be handed. What counts is what you've done, and whether you do it most of the time or once.

### Other people

The last row surprises people. A senior developer leaves the next person better off: a note that explains a choice, a review that teaches something, a junior who now can do the thing.

@quiz Dana has 8 years of experience. She finishes tasks fast and well, and waits for the next one. Emil has 3. He noticed that refunds go wrong every month, asked why, and got it fixed with two colleagues. Who's working at a more senior level?
- Dana, because she has more experience | Years tell you how long she's been there. They don't say what size of thing she takes on.
- Dana, because she ships more | Speed at tasks is valuable. It doesn't show what happens when nobody has written the task.
+ Emil, at least in this story | Right. He found a problem, not only a task, and brought others along. One story isn't a level, though: a ladder asks whether he does it regularly.

@end

## Say it back to Ines

You're Chidi, and the call is about to start. What you say in the next minute decides whether you get a task or the problem.

@chat Ines wants the button by Friday
Find out what she needs, and give her something soon.
== goal
5
== script
[a] Ines: So, the export button. Friday all right?
> Sure, Friday. -> quick (0) Friendly and fast, and you still don't know what the file is for.
> Friday's fine for a file. What do you do with it once you have it? -> why (2) You keep her date and open the question.
> A button is the wrong approach. You need a proper payments module. -> wall (-2) You've told her she's wrong before asking a thing.
[why] Ines: I find who hasn't paid and email them. Takes all morning.
> Could I watch you do it on Monday, ten minutes? -> watch (2) You'll see the steps she'd never think to mention.
> Got it, so you want automatic reminders. -> jump (-1) Possibly. You're guessing at the fix after one sentence.
[watch] Ines: Fine by me. But I still need something this week. Month end.
> This week: the export, with an "unpaid" column. After Monday I'll send you half a page on reminders, with what it costs, and you decide. -> done (3) Something soon, the bigger thing named, and the choice stays hers.
> Then we'll skip the export and do it properly. -> wall (-2) Her month end doesn't move because your plan is better.
[quick] Ines: Great, thanks!
END You ship a list of names on Friday. On Monday she spends the morning on it as before.
[jump] Ines: Automatic? No, some parents have arrangements with me. I can't have a machine chasing them.
END One detail you didn't know has sunk the idea, and now she's wary of it.
[wall] Ines: I asked for a button. Is there someone else I can talk to?
END Right or wrong about the fix, you've lost the chance to find out.
[done] Ines: That works. Nobody's ever asked to watch.
END She has a date for this week and a proposal to judge. You have the problem.
== debrief
Three moves: keep the date the person cares about, ask what happens next, and offer the bigger fix as a choice with a price.
@end

## Show it in an interview

A question like "tell me about a time you led something" is asking for scope. Many answers list what the person built. A stronger one shows the size of what they were handed or took on.

@pic Four things the listener is waiting for
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="10" width="215" height="58" rx="8"/>
  <text x="117" y="35">what was unclear</text>
  <text class="soft" x="117" y="55">"nobody knew why"</text>
  <rect class="box" x="235" y="10" width="215" height="58" rx="8"/>
  <text x="342" y="35">what you chose</text>
  <text class="soft" x="342" y="55">and what you left out</text>
  <rect class="box" x="10" y="80" width="215" height="58" rx="8"/>
  <text x="117" y="105">who else moved</text>
  <text class="soft" x="117" y="125">you weren't alone</text>
  <rect class="box" x="235" y="80" width="215" height="58" rx="8"/>
  <text x="342" y="105">what changed</text>
  <text class="soft" x="342" y="125">for a real person</text>
</svg>
== alt
Four boxes: what was unclear, what you chose and left out, who else was involved, and what changed for a real person.
@end

@open Rewrite this answer to "Tell me about something you led": *"I built the export feature and the reminder emails. The code was clean and I wrote lots of tests."* Invent nothing big. Use the swimming school.
== model
"Our client asked for an export button. I asked what it was for and watched her use it: she was spending Monday mornings chasing late payments by hand. I shipped a small export that week for her month end, then proposed reminders, leaving out parents with their own payment arrangements. A colleague built the email part and I reviewed it. Her Monday job is now about twenty minutes, and the arrangements list is something the whole office can see."
== rubric
- Starts with what was unclear or what hurt, not with the technology
- Says what you decided, including something you left out
- Names somebody else and what they did
- Ends with what changed for a person
@end

@ask
? I'm junior. Am I allowed to ask why?
Yes, if you ask to understand and keep it short. "So I build the right thing, what will you use it for?" Then do the task you were given unless the two of you agree to change it.
? What if my team only ever hands me tasks?
Take one and look one step out: what was it for, and did it work? Bring what you find to whoever hands out the work. If nothing ever comes of that, it's worth knowing when you think about where to work.
? Does senior mean managing people?
Not necessarily. Some companies publish a separate path for managers, and CircleCI is one. A senior developer influences others through plans, reviews and help, without being their boss.
@end

@card What's the difference between a task and a problem? :: A task names what to build. A problem names what hurts and leaves the fix open.
@card What mostly grows from one level to the next? :: The size of what you can be handed: its unknowns, how far ahead you look, and who else gets better.
@card A request arrives with the solution in it. What do you ask? :: What you'll do with it once you have it.
