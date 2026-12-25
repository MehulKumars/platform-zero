---
title: Test it with people
goal: Run a small usability test, rate what you find and know what each number can tell you.
min: 16
needs: ux/people, ux/from-idea-to-prototype
---
A **usability test** is watching someone try to do a real job with your design. You're testing the design, never the person, and you say so before they start.

@quiz You're testing a library's room booking page. Which is the best thing to ask a participant to do?
- "Do you find the booking page clear?" | An opinion, and most people will say yes.
- "Click the Reserve button and book Room 2." | It tells them which button to press, so you learn nothing about finding it.
+ "You and three classmates need somewhere quiet on Thursday afternoon. Sort that out." | Right. A goal in their words, with no hint about where to click.
- "Explore the page and tell us what you think." | Without a goal, people describe colours and layout.
== why
Give **tasks**, not questions, and keep your page's own labels out of the wording.
@end

While they work, ask them to **think aloud**: to say what they're looking for and what they expect. Then stay quiet. The hard part is not helping.

@chat Sit beside a participant
Sam is trying to book the study room. You're moderating. Keep him talking without steering him.
== goal
5
== script
[a] Sam: I'm looking for something that says "book"... I only see "Reservations". Is that it?
> Yes, click Reservations. -> helped (-2) You've removed the problem you came to find.
> What would you expect to be under "Reservations"? -> think (2) You turn his question back into his expectation.
> Good question. -> think (1) Neutral enough, though it gives him nothing to talk about.
[helped] Sam: Oh, OK. Then this is fine, I suppose.
> Before you go on: what made you hesitate there? -> think (2) You recovered and got the reason.
> Great, next screen. -> blind (-1) The hesitation is lost.
[think] Sam: I wasn't sure. "Reservations" sounds like books you've put on hold. Anyway, here are the rooms. Huh. Now it says the slot is "unavailable". Am I doing it wrong?
> No, you're doing fine. That one's taken, try 3 o'clock. -> rescue (-1) Kind, but now you're doing the task with him.
> You're not doing anything wrong. What do you think "unavailable" means here? -> learn (3) You reassure him about himself and stay quiet about the screen.
> Most people get that. -> rescue (-1) It tells him how he's meant to feel and ends the thought.
[blind] Sam: Done, I think. Did it work?
END You watched someone finish a task and learned that they finished it.
[rescue] Sam: Right. Booked. No trouble.
END It looks like a success. Without you, would he have thought to try 3 o'clock?
[learn] Sam: Booked by someone else? Or closed? It doesn't say. I'd give up and message the group.
END That's a finding in his own words: the screen says "unavailable" without why, and people give up.
== debrief
Answer a question with "What would you expect?", reassure the person and not the design, and write down where they hesitate. If they're truly stuck, note it as a failure, then help them move on.
@end

## How many people

Jakob Nielsen found that one person runs into about 31% of a design's problems on average, so five people should find about 85%. The formula is `1 - (1 - p) ** n`, where `p` is the chance one person hits a problem.

@predict js Run the formula for a common problem and for a rarer one.
const found = (p, n) => Math.round((1 - (1 - p) ** n) * 100);

console.log(found(0.31, 5));
console.log(found(0.1, 5));
== options
84\n41
84\n84
31\n10
99\n50
== output
84
41
== why
Five people are good at catching common problems and poor at rare ones. It's an average, too: in a 2003 study by Laura Faulkner, some groups of five found as little as 55%. Test with five, fix, then test again, and use more people or separate groups when the stakes or the variety are high.
@end

## Review without users

A **heuristic review** is checking a design against known rules of thumb before anyone tests it. Nielsen's ten include: show what's happening, use the user's words, let people back out, be consistent, prevent mistakes, and don't make people remember things.

@inspect Review a booking screen
Find where this breaks those rules.
== html
<main>
  <h3>Book a study room</h3>
  <p class="step">Details</p>
  <label class="a">Date<input value="next thurs?"></label>
  <label class="b">Enter the room code from the floor plan<input></label>
  <p class="c">ERR_SLOT_409</p>
  <p>You can <b>reserve</b> up to 2 hours.</p>
  <div class="row"><button class="d">Hold room</button></div>
</main>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; }
main { padding: 18px; max-width: 22rem; display: grid; gap: 10px; }
h3 { margin: 0; }
p { margin: 0; }
.step { color: #556070; }
label { display: grid; gap: 4px; }
input { font: inherit; padding: 8px; border: 1px solid #7b8794; border-radius: 6px; }
.c { color: #ac312c; font-weight: 700; }
button { font: inherit; padding: 10px 18px; border: 0; border-radius: 8px; background: #1f5fbf; color: white; }
== issues
.step :: No sign of how far you are | Which step is this and how many are left? Show "Step 2 of 3".
.a :: Free text where a mistake is certain | Use a date picker or offer the next seven days, so "next thurs?" can't happen.
.b :: People must remember another screen | Show the rooms as a list to choose from.
.c :: The system's language, not the user's | Say "Someone has just taken 2 o'clock. 3 o'clock is free."
.d, main b :: One action, three names | The page says book, reserve and hold. Pick one. And there's no way back or cancel.
== why
A review is quick and catches the known faults, so your test sessions are spent on what you couldn't predict. It doesn't replace watching people.
@end

**Severity** is how much a problem matters. Nielsen's scale runs from 0 (not a problem) to 4 (catastrophe), judged by how often it happens, how hard it is to get past and whether it keeps happening.

@sort Rate these findings from the room booking test.
== buckets
Catastrophe: fix before release
Major: fix soon
Cosmetic: when there's time
== items
1 4 of 5 people thought they'd booked, but had only held the room | They'd turn up to a taken room. Common and costly.
2 3 of 5 hunted for bookings under "Reservations" before finding rooms | They got there, but slowly and unsure.
3 The calendar's corners don't match the buttons' corners | Nobody noticed or was slowed.
1 A keyboard user couldn't choose a time at all | One whole group can't finish. Frequency in your sample doesn't lower this.
2 2 of 5 didn't see the two hour limit until after an error | An obstacle they recovered from.
== why
Ratings from one person wobble. If you can, have about three people rate on their own and take the average.
@end

## Numbers and experiments

Count what matches your question: how many finished the task unaided, how long it took, how many errors. A questionnaire such as the **SUS** gives a score out of 100. It isn't a percentage, and about 68 is often quoted as average.

@quiz An A/B test shows two versions to different visitors. After two days, B is ahead and the tool says "95% significant". The plan was two weeks. What now?
- Ship B, since 95% is the standard | That figure assumes you look once, at the end you planned.
+ Keep running to the planned size, then decide | Right. Stopping the first time it looks good finds "winners" that aren't there.
- Stop and start again with a bigger difference | Nothing is wrong with the test. It isn't finished.
- Ask five users which they prefer | Preference isn't what the test measures, and five can't settle it.
== why
This is called **peeking**. In a worked example by Evan Miller, where the change did nothing and someone checked after every visitor, up to 150 of them, stopping at the first "significant" result gave a false winner 26% of the time, not 5%. Decide the size before you start. A/B tests also need a lot of traffic, and they tell you which was better, never why.
@end

@ask
? Do I need a lab or recording software?
No. A quiet table, the design, a participant and a second person taking notes is enough. Ask permission before recording anything.
? Can I test with friends or colleagues?
They're useful for catching the glaring faults. They know too much to stand in for real users.
? What if everyone fails the task?
That's a cheap discovery. Stop after two or three, change the design and test the new one.
@end

@card What makes a good test task? :: A realistic goal in the user's words, with no hint about where to click.
@card What can five test users do well, and what not? :: Find the common problems. They can miss rare ones and can't measure percentages.
@card Why is stopping an A/B test early risky? :: Repeatedly checking for significance produces far more false winners than the stated 5%.
