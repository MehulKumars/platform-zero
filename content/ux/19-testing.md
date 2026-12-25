---
title: Test it with people
goal: Plan a usability test, run it without helping, turn what you saw into ranked findings and report numbers honestly.
min: 28
needs: ux/people, ux/from-idea-to-prototype
---
A **usability test** is watching someone try to do a real job with your design, and writing down where it goes wrong. You're testing the design and never the person, and you say so before they start.

You can't do this by looking at your own screen. You know that "Reservations" means rooms because you wrote it. A person arriving cold doesn't, and you have no way to forget what you know and check.

## Decide what the test is for

| Choice | One kind | The other kind |
|---|---|---|
| Purpose | **Formative**: find problems so you can fix them. A few people, rough design, lots of talking. | **Summative**: measure how well it works, to compare or to sign off. More people, same conditions for all. |
| Who runs it | **Moderated**: you're there, in the room or on a call, and can ask follow-ups. | **Unmoderated**: a tool shows the tasks and records the person alone. Cheaper per person, and nobody can ask "why?". |

Most tests a small team runs are formative and moderated. That's the kind described below.

Before anyone arrives, write two things for every task: the words you'll read out, and what counts as **success**. "Success: the room is booked, not held, and the person knows it." If you decide afterwards, you'll find yourself calling a near miss a pass, because you want your design to have worked.

@quiz You're testing a library's room booking page. Which is the best thing to ask a participant to do?
- "Do you find the booking page clear?" | An opinion, and most people will say yes.
- "Click the Reserve button and book Room 2." | It tells them which button to press, so you learn nothing about finding it.
+ "You and three classmates need somewhere quiet on Thursday afternoon. Sort that out." | Right. A goal in their words, with no hint about where to click.
- "Explore the page and tell us what you think." | Without a goal, people describe colours and layout.
== why
A **task** is a goal you hand someone to carry out. Give tasks and watch what they do. Keep your page's own labels out of the wording, or you've told them where to click.
@end

## Run the session

Ask the person to **think aloud**: to say what they're looking for and what they expect as they go. Without it you see a pause and have to guess the reason. With it they tell you.

Then stay quiet. When they ask you something, hand the question back: "What would you expect it to do?" The moment you explain the screen, you're testing your explanation, which won't be there when real people use the page.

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

Call the chance that one person runs into a particular problem \( p \). The chance they miss it is \( 1 - p \). The chance that all \( n \) people miss it is that number multiplied by itself \( n \) times. So the chance that at least one of them hits it is:

```math
1 - (1 - p)^n
```

Jakob Nielsen's studies put the average \( p \) at 0.31, which is where the advice "test with five" comes from.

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
Five people are good at catching a problem that 31 in 100 would hit, and much worse at one that only 10 in 100 would hit. Nielsen rounds the 84 to "85%".
@end

The formula leans on two assumptions. Every person has the same \( p \), and one person's trouble says nothing about another's (they're **independent**). Real people differ. A problem that only screen reader users hit has a \( p \) of zero among five sighted mouse users.

@demo html Run your own tests
Each square is one problem in a design. Filled squares were hit by at least one of your testers. Drag both sliders, then press **New people** a few times with the same settings.
== file index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <label>Chance one person hits a problem: <output id="pv"></output>
    <input id="p" type="range" min="5" max="60" step="1" value="31"></label>
  <label>People tested: <output id="nv"></output>
    <input id="n" type="range" min="1" max="20" step="1" value="5"></label>
  <button id="again">New people</button>
  <div id="board" aria-hidden="true"></div>
  <p id="result" role="status"></p>
  <script src="app.js"></script>
</body>
</html>
== file app.js
let seed = 7;
const p = document.getElementById('p');
const n = document.getElementById('n');
const board = document.getElementById('board');

// The same seed, person and problem always give the same answer,
// so adding a person never loses what earlier people found.
function chance(person, problem) {
  const x = Math.sin(seed * 997 + person * 131 + problem * 17.7) * 43758.5453;
  return x - Math.floor(x);
}

function draw() {
  const rate = p.value / 100;
  const people = Number(n.value);
  let found = 0;
  board.textContent = '';
  for (let problem = 0; problem < 40; problem++) {
    let hit = false;
    for (let person = 0; person < people; person++) {
      if (chance(person, problem) < rate) hit = true;
    }
    if (hit) found++;
    const square = document.createElement('i');
    if (hit) square.className = 'hit';
    board.append(square);
  }
  document.getElementById('pv').textContent = p.value + '%';
  document.getElementById('nv').textContent = people;
  const expected = Math.round((1 - (1 - rate) ** people) * 100);
  document.getElementById('result').textContent =
    'This group found ' + found + ' of 40. The formula expects ' + expected + '% on average.';
}

p.addEventListener('input', draw);
n.addEventListener('input', draw);
document.getElementById('again').addEventListener('click', () => { seed++; draw(); });
draw();
== file style.css
body { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; padding: 16px; margin: 0; }
label { display: block; margin-bottom: 8px; }
input { display: block; width: min(100%, 20rem); }
button { font: inherit; padding: 8px 14px; }
#board { display: grid; grid-template-columns: repeat(10, 22px); gap: 4px; margin: 12px 0; }
#board i { width: 22px; height: 22px; border: 1px solid #7b8794; border-radius: 4px; box-sizing: border-box; }
#board i.hit { background: #1f5fbf; border-color: #1f5fbf; }
== tests
test('the formula value follows the sliders', () => {
  expect($('#result')).toHaveTextContent('expects 84%');
  fireEvent.input($('#p'), { target: { value: '10' } });
  expect($('#result')).toHaveTextContent('expects 41%');
});
test('more people never lose a found problem', () => {
  const hits = () => $$('#board i').map((e) => e.className === 'hit');
  fireEvent.input($('#n'), { target: { value: '3' } });
  const before = hits();
  fireEvent.input($('#n'), { target: { value: '8' } });
  const after = hits();
  expect(before.every((h, i) => !h || after[i])).toBe(true);
});
== why
The formula gives an average, and single groups scatter around it. Laura Faulkner drew many groups of five from a larger study in 2003: on average they found about 85% of the problems, and the unluckiest found about 55%. So test with five, fix, test again. With clearly different kinds of user, recruit a few of each.
@end

## From sessions to findings

Notes aren't findings yet. A **finding** is one problem, what you saw, how many people it happened to and how much it matters. **Severity** is that last part, and Nielsen's scale runs from 0 to 4:

| Rating | Meaning |
|---|---|
| 0 | Not a usability problem |
| 1 | Cosmetic: fix if there's time |
| 2 | Minor: low priority |
| 3 | Major: high priority |
| 4 | Catastrophe: fix before release |

Judge it from three things together: **frequency** (how many hit it), **impact** (how hard it is to get past) and **persistence** (once learned, does it stop bothering them, or does it come back every time).

@walk text Five sessions become a findings table
== step
| row Notes: P1 held a room, thought it booked | P3 the same | P2 looked under Reservations | P4 held, not booked | P5 couldn't find the time limit
Start with one note per thing you saw, with who it happened to. No opinions and no fixes yet.
== step
| row Held not booked: P1 | P3 | P4
| row Looked in the wrong place: P2
| row Missed the time limit: P5
Put notes about the same problem together, and count **people**, not notes. Someone who trips on it twice is still one person.
== step
| Held not booked = 3 of 5 people, task failed, happens every visit
| ask: Which of the three factors makes this a 4 and not a 2? :: Impact and persistence: they fail and don't know it | Frequency alone: three is more than half | None, it's a matter of taste
They believe the job is done, so they can't recover, and nothing teaches them otherwise. Frequency adds to it, but a problem that stops one keyboard user completely can also be a 4.
== step
| Looked in the wrong place = 1 of 5, found it after a few seconds, only the first time
This one costs a moment, once. It's a 1 or a 2.
== step
| row Table: held not booked, 3 of 5, severity 4 | time limit, 1 of 5, severity 2 | wrong place, 1 of 5, severity 1
Sort by severity and write what you saw beside each. Ask two or three colleagues to rate the list on their own and average the ratings, because one person's rating wobbles a lot.
@end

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

@code js Rank the findings
Write `report(sessions, ratings)`. Each session is `{ finished, helped, problems }`, where `problems` is a list of problem names and may repeat a name. `ratings` gives each problem a list of severity ratings from different reviewers.

Return `{ success, findings }`. `success` is text such as `"2 of 3"`: people who finished **without help**. `findings` lists each rated problem as `{ name, severity, people }`, where `severity` is the average rating rounded to one decimal and `people` is how many **sessions** met it. Sort by severity, highest first, and when two are equal, by people, most first.
== starter
function report(sessions, ratings) {
  const success = sessions.filter((s) => s.finished).length;
  const findings = [];
  return { success, findings };
}
== solution
function report(sessions, ratings) {
  const done = sessions.filter((s) => s.finished && !s.helped).length;
  const findings = Object.entries(ratings).map(([name, scores]) => {
    const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    return {
      name,
      severity: Math.round(average * 10) / 10,
      people: sessions.filter((s) => s.problems.includes(name)).length,
    };
  });
  findings.sort((a, b) => b.severity - a.severity || b.people - a.people);
  return { success: `${done} of ${sessions.length}`, findings };
}
== tests
const sessions = [
  { finished: true, helped: false, problems: ['label'] },
  { finished: true, helped: true, problems: ['hold', 'label', 'label'] },
  { finished: false, helped: false, problems: ['hold'] },
  { finished: true, helped: false, problems: ['limit', 'label'] },
];
const ratings = { label: [1, 2, 1], limit: [2, 2, 2], hold: [4, 4, 3] };
const got = report(sessions, ratings);
check("a helped finish is not a success", got.success, "2 of 4");
check("worst first", got.findings.map((f) => f.name), ["hold", "limit", "label"]);
check("averages are rounded to one decimal", got.findings.map((f) => f.severity), [3.7, 2, 1.3]);
check("people are counted once each", got.findings.map((f) => f.people), [2, 1, 3]);
check("equal severity: more people first", report(sessions, { limit: [2], label: [2] }).findings.map((f) => f.name), ["label", "limit"]);
== wrong
function report(sessions, ratings) {
  const done = sessions.filter((s) => s.finished && !s.helped).length;
  const all = sessions.flatMap((s) => s.problems);
  const findings = Object.entries(ratings).map(([name, scores]) => ({
    name,
    severity: Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10,
    people: all.filter((p) => p === name).length,
  }));
  findings.sort((a, b) => b.severity - a.severity || b.people - a.people);
  return { success: `${done} of ${sessions.length}`, findings };
}
== hint
For `people`, ask each session whether its list `includes` the name. That answers yes or no once per person.
== hint
A sort function can return `b.severity - a.severity || b.people - a.people`. The part after `||` is used only when the first difference is 0.
== why
Counting mentions would let one talkative person make a problem look common. And the success count says "2 of 4" because a percentage from four people would suggest far more certainty than you have.
@end

## Review without users

A **heuristic evaluation** is an inspection: a few reviewers check a design against known rules of thumb, each on their own, then merge their lists. Working alone first matters, because people who review together find what the first speaker found.

@rule Nielsen's ten usability heuristics
1. **Visibility of system status.** Say what's happening, soon enough to matter.
2. **Match between the system and the real world.** Use the user's words and order, not the system's.
3. **User control and freedom.** Offer a clear way out and a way to undo.
4. **Consistency and standards.** The same word or look means the same thing, and follow the platform's habits.
5. **Error prevention.** Make the mistake hard to make in the first place.
6. **Recognition rather than recall.** Show the choices so nobody has to remember them.
7. **Flexibility and efficiency of use.** Give frequent users shortcuts that don't get in a beginner's way.
8. **Aesthetic and minimalist design.** Leave out what isn't needed, because it competes with what is.
9. **Help users recognise, diagnose and recover from errors.** Say in plain words what went wrong and how to fix it.
10. **Help and documentation.** When help is needed, make it searchable and about the task.
@end

@sort Each of these breaks one heuristic. Put it in the family that heuristic belongs to. The four families are my grouping, to help you hold ten rules in your head.
== buckets
Knowing what's going on (1, 2, 6)
Staying in control (3, 7)
Errors and help (5, 9, 10)
Less to take in and learn (4, 8)
== items
1 An upload shows nothing for 40 seconds | 1, system status. Nobody can tell whether it's working.
1 A bank labels your savings "DDA-02" | 2, real world. That's the system's name for it.
1 Step 3 asks for the order number shown only on step 1 | 6, recognition. The person has to remember it.
2 A video course has no way to leave the intro | 3, control and freedom. There's no exit.
2 Staff enter 200 parcels a day and every one needs five mouse clicks | 7, flexibility. Experts have no faster path.
3 A form lets you pick a return date before the departure date | 5, error prevention. The calendar could rule it out.
3 "Error 0x80" after a failed payment | 9, recover from errors. No plain words and no next step.
3 The only guide to exporting data is a 90 page file | 10, help. It can't be searched for the task in hand.
4 "Basket" on one page and "Bag" on the next | 4, consistency. Is it the same thing?
4 A login page with three adverts and a news ticker | 8, minimalist design. They compete with two fields.
== why
An inspection is quick and catches known kinds of fault, so your sessions with people are spent on what you couldn't predict. It doesn't replace them: reviewers report some things users never trip on, and miss others.
@end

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

## Numbers, and what they can tell you

Count what matches your question: how many succeeded without help, how long it took, how many errors. From a handful of people, write "3 of 5". Writing "60%" makes it sound like a survey of hundreds, when one more person could move it to 50% or 67%.

The **System Usability Scale**, or SUS, is ten statements, each answered from 1 (strongly disagree) to 5 (strongly agree). The odd ones praise the product and the even ones criticise it. So an odd answer scores the answer minus 1, an even one scores 5 minus the answer, and the total is multiplied by 2.5.

@predict js One person agrees fairly strongly with every good statement and disagrees fairly strongly with every bad one.
const answers = [4, 2, 4, 2, 4, 2, 4, 2, 4, 2];
let total = 0;
answers.forEach((a, i) => {
  total += i % 2 === 0 ? a - 1 : 5 - a;
});
console.log(total * 2.5);
== options
75
30
80
60
== output
75
== why
Each of the ten scores 3, for 30, and 30 times 2.5 is 75. The result runs from 0 to 100 and isn't a percentage of anything. Jeff Sauro's collection of 500 products has an average of 68, so 68 sits in the middle and 75 is above it.
@end

## A/B tests

An **A/B test** shows version A to some visitors and version B to others, and counts which group does the thing more often. Change one thing, choose what you'll count, and fix how many visitors you need **before** you start.

A test tool reports a **p-value**: if the two versions really performed the same, how often chance alone would produce a gap at least this big. Under 0.05 is the usual line for calling it "significant". Watch what that number does when both versions are identical.

@viz Two identical pages, checked every day
Both versions convert 10 in 100. There's nothing to find. Watch the p-value as visitors arrive, 200 a day for each version.
== draw
import random, math
r = random.Random(195)
a = b = n = 0
seen = []
for day in range(1, 15):
    a += sum(r.random() < 0.10 for _ in range(200))
    b += sum(r.random() < 0.10 for _ in range(200))
    n += 200
    pooled = (a + b) / (2 * n)
    se = math.sqrt(pooled * (1 - pooled) * 2 / n)
    p = math.erfc(abs(b - a) / n / se / math.sqrt(2))
    seen.append((day, p))
    if p < 0.05:
        note = f"Day {day}: p is **{p:.3f}**, under the 0.05 line. B has {b} sales and A has {a}. A tool would say B wins, and it's chance."
    else:
        note = f"Day {day}: A has {a} sales, B has {b}. p is {p:.2f}, so no clear difference."
    if day == 14:
        note += " Someone who stopped on day 4 would have shipped a \"winner\" that does nothing."
    show(plot(points=[(d, v) for d, v in seen], lines=[([(1, 0.05), (14, 0.05)], "0.05")], x="day", y="p-value", box=(1, 14, 0, 1)), note=note)
@end

@quiz An A/B test shows two versions to different visitors. After two days, B is ahead and the tool says "95% significant". The plan was two weeks. What now?
- Ship B, since 95% is the standard | That figure assumes you look once, at the end you planned.
+ Keep running to the planned size, then decide | Right. Stopping the first time it looks good finds "winners" that aren't there.
- Stop and start again with a bigger difference | Nothing is wrong with the test. It isn't finished.
- Ask five users which they prefer | Preference isn't what the test measures, and five can't settle it.
== why
This is called **peeking**. In a worked example by Evan Miller, where the change did nothing and someone checked after every visitor, up to 150 of them, stopping at the first "significant" result gave a false winner 26% of the time, not 5%. Decide the size before you start. A/B tests also need a lot of traffic, and they tell you which was better, never why.
@end

An A/B test also needs a lot of traffic to see a small change, and it tells you which version did better, never why. Sessions with five people are the other half.

@open You have one week and a new "return a parcel" screen. Write the plan for a test: who, how many, one task with its success rule, and what you'll report.
== model
**Who:** five people who've returned something bought online in the last year, at least one who uses a phone with large text.
**Kind:** moderated and formative, 30 minutes each, thinking aloud.
**Task:** "The shoes you ordered don't fit. Get your money back." **Success:** they reach the confirmation with a drop-off place chosen, and can say where to take the parcel, without help.
**Report:** successes as "x of 5", each problem with how many people met it and a severity from three raters, and the two changes to make first. Then test those changes.
== rubric
- The task states a goal in everyday words and avoids the screen's labels
- Success is defined before any session
- The participants resemble real users
- The report uses counts and severity, with no percentages from five people
@end

@ask
? Do I need a lab or recording software?
No. A quiet table, the design, a participant and a second person taking notes is enough. Ask permission before recording anything.
? Can I test with friends or colleagues?
They're useful for catching glaring faults. They know too much, about you and your product, to stand in for real users.
? What if everyone fails the task?
That's a cheap discovery. Stop after two or three, change the design and test the new one.
@end

@card What makes a good test task? :: A realistic goal in the user's words, with no hint about where to click, and success decided beforehand.
@card What does \( 1 - (1 - p)^n \) give, and what does it assume? :: The chance a problem shows up at least once in n sessions, if everyone has the same p and people are independent.
@card Which three things decide a problem's severity? :: Frequency, impact and persistence.
@card Why is stopping an A/B test early risky? :: Each extra look is another chance for noise to cross the line, so false winners become far more common than 5%.
