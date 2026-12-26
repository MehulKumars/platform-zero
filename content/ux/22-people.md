---
title: Who it's for
goal: Plan interviews and observation, ask about real events and turn notes into findings.
min: 25
needs: ux/parts-of-a-page
---
A bike rental owner says: "Customers want an app." She may be right. She's also describing a solution, on behalf of people who aren't in the room.

**User research** means finding out from them what they do, what gets in the way and why. You can do a useful amount with a notebook and an afternoon.

The first skill is telling apart what someone did, what they say they did and what they guess.

@sort Which kind of evidence is each one?
== buckets
Watched it happen
Told me what they did
Guess, wish or opinion
== items
1 A man tried the lock code twice, then walked to the shop to ask | You saw it. It's the strongest kind.
2 "On Monday I gave up and took the bus because the booking page logged me out" | A real event, remembered. Good, though memory trims details.
3 "I'd definitely use a loyalty card" | A promise about the future, often made to be kind.
1 Three people in the queue photographed the price board | Behaviour. They want that information later, and it's worth asking why.
3 "Young people want everything on their phone" | About other people, with no event behind it.
2 "I rented last Saturday and paid with cash at the counter" | Something that happened to them.
== why
Behaviour is what people do. **Attitude** is what they think or feel about it. Both are worth knowing, and they often disagree, so don't let one stand in for the other.
@end

@why Why you can't ask people what they'd do
People are poor predictors of themselves. A question about the future gets answered by the person they hope to be, who reads the instructions and goes to the gym. They also want to be polite to someone who's obviously keen on an idea.

Memory has the same trouble on a smaller scale, which is why "what do you usually do?" gets a tidied version. One particular occasion, "the last time", comes with a day, a reason and the awkward bits.
@end

## Pick the method by the question

Some questions ask **why** or **how**. A handful of people in depth can answer them: this is **qualitative** research. Others ask **how many** or **how often**, and need counting across many people: **quantitative** research.

| Method | What it gives you | What it can't tell you |
|---|---|---|
| Interview | reasons, stories, words people use | how common anything is, or what they really do |
| Contextual inquiry (watch them at their task, in their place, and ask as they go) | workarounds they no longer notice | things that happen rarely |
| Diary study (they note events over days) | what happens between visits, over time | anything they didn't bother to write down |
| Survey | how many answer each way | why, or anything you didn't think to ask |
| Analytics (the product's own records) | what was clicked, and where people left | who they were, what they wanted or why they left |

@quiz The owner has a booking page. Records show that 40% of visitors leave at the page asking for a deposit. She wants to know **why**. What do you do next?
- Read the analytics more closely | They can show when people left, and on what kind of device, in finer detail. The reason isn't in the records.
+ Watch a few people try to book, and ask what they're thinking at that page | Right. The number found the place, and watching finds the cause.
- Send a survey asking whether the deposit is fair | It asks your own guess back. People who left may never see it, and "fair" may not be the problem.
- Ask her staff to vote on the likeliest reason | A vote gives you the most popular guess.
== why
Numbers and stories work together. One says where and how much, the other says why.
@end

## Asking without leading

A **leading question** carries its own answer. "Wouldn't it be quicker to book online?" invites a yes.

@rule An interview that gets facts
1. Start with the last time: "Tell me about the last time you rented. Start from when you decided to."
2. Follow with neutral questions: "What happened next?", "What did you do then?", "Why was that?"
3. Wait. A silence of a few seconds often gets the part they nearly left out.
4. Don't offer your idea, finish their sentence or defend the product.
5. Say it back at the end and let them correct you.
@end

Who you ask matters as much as how. Recruit people who actually do the thing, and include someone who **gave up**: a customer who walked away knows something your regulars have learned to live with.

Before you start, say who you are and what it's for. Ask before recording. Collect only the personal details your question needs, say what you'll do with them, and let people stop whenever they like.

@chat Talk to a regular
Noor rents a bike twice a week. The owner is sure she wants an app. Find out what actually gets in her way.
== goal
6
== script
[a] Noor: Sure, I've got five minutes before my bus.
> Would an app make renting easier for you? -> yes (-1) She can only guess, and the polite guess is yes.
> Tell me about the last time you rented a bike. Start from when you decided to. -> story (3) A real event, with a beginning. Now she's remembering, not guessing.
> Do you like our bikes? -> like (0) You'll get "they're fine" and nothing to work with.
[yes] Noor: An app? Yeah, sounds handy, I suppose.
> What happened the last time you rented? -> story (2) You went back to facts. Good recovery.
> Great, what features would you want in it? -> wish (-2) Now she's designing for you, from her imagination.
[like] Noor: They're fine. Good bikes.
> When did you last take one out? Walk me through it. -> story (2) From a verdict to an event.
> Would you pay for a monthly pass? -> pass (-1) She can guess yes for free. Nothing is being charged.
[wish] Noor: Um. A map? Maybe points? I should go soon.
> Before you do: what went wrong on your last ride, if anything? -> story (1) Late, but it's about something real.
> Points, great idea. -> end_guess (-2) You've written down the thing she made up to help you.
[pass] Noor: Maybe, if it wasn't much. I should go soon.
> Before you do: what went wrong on your last ride, if anything? -> story (1) Late, but it's about something real.
> Great, I'll put you down as a yes. -> end_guess (-2) A maybe said on the way to a bus isn't a sale.
[story] Noor: Thursday. Raining. The counter wasn't open yet, it opens at nine and my shift starts at half eight. So I rang, and nobody picked up. I took the bus and was late.
> So early opening would be better, wouldn't it? -> lead (-1) You've put the answer in her mouth.
> What did you do the other times you needed a bike before nine? -> pattern (3) One bad morning, or every week? Now you'll know.
> Why didn't you book the night before? -> blame (-1) It sounds like her fault, and she'll defend herself.
[lead] Noor: I guess so. Sure.
> How often do you need a bike before nine? -> pattern (2) Back on track.
> Lovely, thanks. -> end_guess (0) You've got one story and your own conclusion.
[blame] Noor: Because I didn't know I'd need one. I usually walk, unless it's raining.
> That's useful. How often does that happen? -> pattern (2) You accepted the answer and followed it.
[pattern] Noor: Every early shift, so twice a week. Sometimes I borrow my neighbour's bike. It has no lights, which scares me a bit in winter.
> Thanks. I'd like to get this right: you need a bike before opening, on short notice, about twice a week. Have I got that? -> end_good (2) You check your understanding before you leave.
> Great, so we'll build an app with early booking. -> end_app (-2) An app might not solve it. A key box by the door might.
[end_guess] Noor: No problem. Bye!
END You leave with opinions, mostly your own. Nothing here tells the owner what to change.
[end_good] Noor: Yes, that's it. And I'd happily pick it up from a locker or something.
END A need, how often it happens and what she does instead. The locker is her idea, worth noting and not yet worth building.
[end_app] Noor: OK. Will the app open the shop at eight, though?
END She's spotted it. The problem is getting a bike outside opening hours, and an app is one of several answers.
== debrief
Ask about a specific past event, follow with "what did you do then", find out how often, and say it back. People often offer solutions, as Noor did with the locker. Write them down as a sign of the need, and keep the designing for later.
@end

## From notes to findings

After a few conversations you have pages of notes. **Affinity grouping** sorts them: write one observation per card, then move cards that are about the same thing together, and name each group last. Naming the groups first would only sort the notes into what you already believed.

A **finding** has three parts: what was observed, how much evidence there is, and why it matters.

@walk text Six notes, two findings
Six notes about five people at the rental shop, one observation on each.
== step
| row Notes: A: rang before 9, no answer | B: waited outside at 8:45 | C: typed lock code twice in rain | D: borrowed a bike before opening | E: screenshot the code to enlarge it | F: left at 8:50 without renting
Each note says what one person did. No note says "customers are frustrated", because nobody observed that.
== step
| row Group 1: A | B | D | F
| row Group 2: C | E
| ask: What do A, B, D and F share? :: they needed a bike before opening | they are unhappy | they want an app
Four notes are about needing a bike before nine. Two are about reading the lock code.
== step
| row Finding 1: 4 of 5 people needed a bike before opening | they waited, borrowed or left | a lost rental and a late shift
The count stays as a count. "4 of 5 people we spoke to" is true. "80% of customers" isn't, because five people picked by hand don't stand for everyone.
== step
| row Finding 2: 2 of 5 struggled to read the lock code | they retyped or zoomed | a delay at the bike, worse in rain
Fewer people and a smaller harm, so it comes second.
@end

@sort Group these new notes. Which finding does each belong to?
== buckets
Can't tell when a rental ends
Doesn't know the price in advance
== items
1 A man rang to ask whether locking it outside at 19:00 counted as returned | He doesn't know what finishes the rental.
2 A visitor photographed the price board, then worked out two hours on her phone | She had to calculate what it would cost.
1 A woman waited by the closed shop to hand the key to a person | She didn't trust that leaving it was enough.
2 "I thought it was £8 for the day. It was £8 for four hours." | The cost surprised him.
1 A late fee was disputed: the rider said she'd left the bike on time | What counts as "returned" was unclear.
2 Someone asked at the counter, "What would it be until lunch?" | The board didn't answer their question.
== why
The words in the notes differ: fee, key, photo, lunch. Group by what the person was trying to find out, not by matching words.
@end

@quiz You interviewed five people and four said the lock code was fine. The owner wants to report "80% of customers find the code easy". What's wrong?
+ Five chosen people can't give a percentage of all customers | Right. The sample is too small and wasn't drawn at random.
+ "Said it was fine" isn't the same as using it without trouble | Right. Watching them unlock a bike would tell you more.
- Nothing, 4 out of 5 is 80% | The arithmetic is right about those five people and says little about the rest.
- Interviews can never be counted | You can count what you saw among the people you saw: "4 of 5".
@end

A **job** is what someone is trying to get done, whatever the product: "**When** it's raining before an early shift, **I want** to get a bike without waiting for the shop, **so I can** arrive on time."

A **persona** is a short description of a kind of user. It helps a team remember who they're building for, but only if every line comes from research and changes a decision.

@inspect A persona nobody can use
The team pinned this up. Click what should go.
== html
<article>
  <h3>"Busy Bella"</h3>
  <p class="a">Age 29, lives with a cat called Mango, loves oat lattes</p>
  <p class="b">Tech-savviness: 4 out of 5</p>
  <blockquote>"I want a delightful digital journey."</blockquote>
  <p class="c">Goal: to open our app more often</p>
  <p class="d">Needs a bike before 9:00 on early shifts, about twice a week</p>
  <p class="e">Borrows a neighbour's bike with no lights when she can't get one</p>
  <p class="f">Based on: one team brainstorm</p>
</article>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; }
article { padding: 16px 20px; max-width: 24rem; }
h3 { margin: 0 0 8px; }
p { margin: 0 0 8px; }
blockquote { margin: 0 0 8px; padding: 8px 12px; background: #f1f4f8; }
.f { color: #556070; font-size: 13px; }
== issues
.a :: Invented colour that decides nothing | No design choice changes because of the cat or the coffee, and it invites the team to picture one particular person.
.b :: A score with no meaning | Four out of five at what? Say what she can do: "Pays by phone, has never used a locker code".
blockquote :: A quote nobody said | Real people don't talk like this. Use her words or leave the quote out.
.c :: The company's wish, dressed as hers | Nobody's goal is to open your app. Her goal is to get to work.
.f :: No research behind it | A persona from a brainstorm is a guess with a face. Say who you talked to and when.
== why
The two lines that survive are the ones from the interview. Many teams skip personas and keep a list of jobs, which is harder to fill with decoration.
@end

A **journey map** lays one job out in steps, with what happens and where it hurts at each step. It shows that the trouble is often between screens, or nowhere near one.

@sort Put each observation in the step of Noor's journey where it happens.
== buckets
Get a bike
Unlock it
Ride
Return it
== items
1 The counter opens half an hour after her shift starts | She can't begin.
2 The lock code arrives by text and is hard to read in rain | It's about getting the lock open.
3 There are no lights on the borrowed bike | It hurts while moving.
4 She can't tell whether dropping it after closing time counts | The end of the rental.
1 Nobody answers the phone before nine | Another block at the start.
4 The receipt arrives two days later | It follows the return.
== why
The worst of it is at the first step, where she can't get a bike at all. That's where to spend the next fortnight, whatever the roadmap said about loyalty points.
@end

It's also worth looking at how others do the same job: another rental shop, a library's after-hours return box, a parcel locker. For each, note what to borrow **and why it works there**. This is a **competitive review**. Copying a feature without its reason copies the other firm's guesses too.

@open You have one afternoon and no budget. Write your research plan for the rental shop: who you'll talk to, what you'll watch, and three questions.
== model
"Stand by the door from 8:30 to 10:00 and note who arrives, who leaves without a bike and what they do. Talk to five people: two regulars, two first-timers and someone who walked away. Ask: 1. Tell me about the last time you needed a bike. 2. What did you do when that didn't work? 3. Tell me about the last time you brought one back. Say who I am, ask before writing names down, and keep only what the question needs. Afterwards, one observation per card, group them, and give the owner the two biggest findings with counts."
== rubric
- Includes watching as well as asking
- Questions are about real past events and don't suggest an answer
- Includes someone who gave up, not only happy customers
- Says how people's information is treated
@end

@ask
? How many people do I need to talk to?
For a first look, five or so from each distinct group will usually start repeating themselves. That's a working habit, not a statistic, and it can't tell you what share of customers feel something.
? Can I use a survey instead?
A survey counts answers to questions you already understand. Talk and watch first, so you know which questions and which answer choices make sense.
? I can't reach real users. What now?
Talk to the people closest to them, such as counter or support staff, and read the complaints. Say plainly that it's second hand, and keep trying to get to the source.
@end

@card What makes a question leading? :: It carries its own answer, so people agree to be polite. Ask about the last time it happened instead.
@card What are the three parts of a finding? :: What was observed, how much evidence there is, and why it matters.
@card Write a job in one line. :: When (situation), I want to (action), so I can (outcome).
@card Which persona details belong? :: Ones that come from research and would change a design decision.
