---
title: Did it work?
goal: Choose a number that shows whether a design helped, read it without fooling yourself, and decide what to do next.
min: 28
needs: ux/testing, ux/flows
---
The cooking school's new booking page has been online for a month. Rosa writes: "Visits are up 40%! The redesign is a triumph!"

@quiz What do you know now?
- The redesign works. | More people came to the page. Whether more of them booked, nobody has said.
+ More people came, for some reason. | Right. It might have been a newspaper article, or December. And visitors were never the problem. They came before, and gave up halfway.
- The redesign failed. | You don't know that either. The number she sent answers a different question.
@end

## From a goal to a number

@rule Goal, signal, number
1. **Goal**: what should be better for the person? "Someone who wants a class can book it."
2. **Signal**: what would you see people do if that came true? They start a booking and finish it.
3. **Number**: how do you count that? Finished bookings divided by started ones, each week.
4. **Counterweight**: what could get worse at the same time? People who cancel, or phone for help.

Go in this order. If you start with the number, you take whichever one the tool happens to show.
@end

Researchers at Google suggested five kinds of goal, so that nobody forgets one: **happiness**, **engagement**, **adoption** (new people start using it), **retention** (they come back) and **task success**. The first letters spell HEART. You don't need all five. For one screen, task success is usually the one.

@sort Which would you put in front of Rosa?
== buckets
Shows whether it helps
Looks good, says little
== items
1 Of 100 people who start a booking, 61 finish it | The thing you set out to improve.
2 The page was viewed 9,000 times | Views go up when an advert runs, and also when people get lost and reload.
2 People spend 4 minutes on the page, twice as long as before | Interested, or confused? Without watching, you can't tell.
1 Phone calls about bookings fell from 14 a week to 5 | A problem people had, counted.
2 12,000 people have an account | A total only ever grows. It says nothing about this month.
1 7 in 10 people who came in September booked again by December | They came back, so it was worth it to them.
== why
Ask about every number: **what would I do differently if it doubled?** If you can't answer, leave it out.
@end

## Where do they leave?

A **funnel** counts how many people reach each step of a flow. Draw it from the flow you made, one number for each screen.

@predict js Between which two steps do most people leave?
const steps = [
  ["class", 200],
  ["account", 190],
  ["email", 80],
  ["menu", 78],
  ["paid", 74],
];

for (let i = 1; i < steps.length; i++) {
  const [name, now] = steps[i];
  const before = steps[i - 1][1];
  console.log(name + ": " + Math.round((now / before) * 100) + "%");
}
== options
account: 95%\nemail: 42%\nmenu: 98%\npaid: 95%
account: 95%\nemail: 40%\nmenu: 39%\npaid: 37%
account: 10%\nemail: 110%\nmenu: 2%\npaid: 4%
== output
account: 95%
email: 42%
menu: 98%
paid: 95%
== why
Each percentage compares a step with **the one before it**, because that shows what this one step does. Compared with the start, everything after the email would look bad, though menu and payment work well. The second list makes that mistake.
@end

The funnel says **where**. It never says **why**. For that you go back to watching people. Numbers show you where to look, and people show you what's wrong.

## Small numbers

@walk text Four of five
== step
| row Before: 2 of 5 people booked without help
| row After: 4 of 5 people booked without help
You tested the old page with five people and the new one with five others. That's good news. How good?
== step
| row Tempting: "The redesign doubled our success rate!"
| ask: What's wrong with this sentence? :: Two people more is little, and might be luck | The sum is wrong | You can't test with five people
The sum is right. But if one single person had been in a better mood, it would say something else. Five people are good for finding problems, and too few for measuring how common they are.
== step
| row Honest: "4 of 5 booked unaided, before it was 2 of 5"
Give the counts. Whoever reads them can judge for themselves how much they weigh.
== step
| row Also honest: "3 easily | 1 after a detour | 1 gave up"
Four words tell more than one number: easily, with a detour, with help, gave up. Report how many people were in each group. Don't turn the groups into marks and take an average, because nobody knows whether a detour is worth 0.7 or 0.3.
@end

@why Why designers get this wrong so often
You want it to have worked. So does your boss, and so does the person who paid. When everybody in the room hopes for the same answer, a number that says it won't be checked by anyone. That's why you write down the number and the target **before** the design exists, and why it helps to also write down what would convince you that you were wrong.
@end

## Two versions at once

Numbers go up and down for many reasons: the weather, the holidays, an advert. To see what **your change** did, show the old page to half of the visitors and the new one to the other half, in the same weeks, chosen by chance. That's an **A/B test**. Whatever else happens, happens to both.

@quiz Rosa's site has 200 visitors a month. She'd like to A/B test the colour of the button. What do you tell her?
- Good idea. We'll have an answer within a week. | With 50 visitors, 25 on each side, one family that books together decides the result.
+ With so few visitors it would take years to see a difference that small. Let's watch five people instead. | Right. A/B tests need thousands of visitors, and the smaller the difference, the more. With few visitors, watching teaches you far more.
- A/B tests are only for big companies. | They're for pages with many visitors, whoever owns them. The number of visitors is what matters.
@end

@web html A report that doesn't show off
Rosa's monthly report says true things in a misleading way. Repair `report.js` so that a tired person understands it correctly:

1. The headline number should be the one that answers the goal: finished out of started, as counts, such as `61 of 100`.
2. The bar chart starts at 45, so that a small rise looks huge. Its scale has to start at 0.
3. `note` should say what's **not** known, instead of cheering. Mention that a holiday course was advertised in the same month.
== file report.js
const report = {
  goal: 'People who start a booking should be able to finish it.',
  headline: '9,000 page views!',
  chart: {
    startsAt: 45,
    endsAt: 65,
    bars: [
      { label: 'October', value: 50 },
      { label: 'November', value: 61 },
    ],
  },
  note: 'The redesign is a triumph.',
};
== lock data.txt
Started a booking in November:   100
Finished:                         61
Started in October (old page):   100
Finished:                         50
Page views in November:        9,000
Also in November: a holiday course was advertised in the local paper.
== lock index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <p id="goal"></p>
    <p id="headline"></p>
    <div id="chart"></div>
    <p id="note"></p>
  </main>
  <script src="report.js"></script>
  <script src="app.js"></script>
</body>
</html>
== lock app.js
document.getElementById('goal').textContent = report.goal;
document.getElementById('headline').textContent = report.headline;
document.getElementById('note').textContent = report.note;
const { startsAt, endsAt, bars } = report.chart;
for (const bar of bars) {
  const row = document.createElement('div'), label = document.createElement('span'), line = document.createElement('i'), value = document.createElement('b');
  label.textContent = bar.label;
  value.textContent = bar.value;
  line.style.width = `${Math.max(0, ((bar.value - startsAt) / (endsAt - startsAt)) * 60)}%`;
  row.append(label, line, value);
  document.getElementById('chart').append(row);
}
== lock style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1c2733; margin: 0; padding: 20px; }
p { margin: 0; }
#goal { color: #55616e; }
#headline { font-size: 34px; font-weight: 700; line-height: 1.15; letter-spacing: -0.02em; margin: 6px 0 18px; }
#chart div { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
#chart span { width: 90px; }
#chart i { height: 26px; background: #8a4b1f; border-radius: 0 5px 5px 0; }
#note { margin-top: 18px; max-width: 34rem; }
== solve report.js
const report = {
  goal: 'People who start a booking should be able to finish it.',
  headline: '61 of 100 finished their booking. In October it was 50.',
  chart: {
    startsAt: 0,
    endsAt: 100,
    bars: [
      { label: 'October', value: 50 },
      { label: 'November', value: 61 },
    ],
  },
  note: "We don't know yet how much of this comes from the new page. A holiday course was advertised in the paper in the same month. December will tell us more.",
};
== wrong report.js | starting the scale at zero and still celebrating
const report = {
  goal: 'People who start a booking should be able to finish it.',
  headline: 'Bookings up 22%!',
  chart: { startsAt: 0, endsAt: 100, bars: [{ label: 'October', value: 50 }, { label: 'November', value: 61 }] },
  note: 'The redesign is a triumph.',
};
== tests
test('the headline answers the goal, with counts', () => {
  expect(report.headline).toMatch(/61\s*(of|out of)\s*(the\s*)?100/i);
  expect(report.headline).not.toMatch(/view/i);
});
test('the bars start at zero', () => {
  expect(report.chart.startsAt).toBe(0);
  expect(report.chart.endsAt).toBeGreaterThanOrEqual(61);
  expect(report.chart.bars.map((b) => b.value)).toEqual([50, 61]);
});
test("the note mentions the advert and what isn't certain", () => {
  expect(report.note).toMatch(/advert|paper|course|campaign/i);
  expect(report.note).toMatch(/don't know|do not know|not (yet )?(clear|known|certain|sure)|can't (tell|say)|unclear|unknown|may|might|could/i);
  expect(report.note).not.toMatch(/triumph/i);
});
== hint
The counts are in `data.txt`: 100 started, 61 finished.
== hint
Set `startsAt` to 0 and `endsAt` to 100, so that a bar half as long means half as many.
== why
61 of 100 is 11 people more than before, and "up 22%" is the same fact with louder music. A bar shows its value through its length, so cutting off the start makes a lie out of a true number.
@end

@chat The number that has to go up
You work on a news app. Your manager, Dana, wants people to spend more time in it.
== goal
5
== script
[a] Dana: Time in the app has to go up 10% by March. Ideas?
> We could hide the "mark all as read" button. -> trick (-2) Time goes up because people have to work harder.
> What should be better for readers when that number goes up? -> goal (3) You're asking for the goal behind the number.
> Time is a bad metric. -> argue (-1) Perhaps, but now Dana is defending it.
[trick] Dana: Clever. Will they notice?
> Yes, and it would annoy them. What do we want them to get out of it? -> goal (2) You pulled back before it was built.
> Not at first. -> end_trick (-3) You've designed a small daily annoyance for a million people.
[argue] Dana: It's the one the board looks at.
> Then let's keep it, and put a second one next to it. What's it supposed to show? -> goal (2) A bridge instead of a wall.
> The board is wrong. -> end_argue (-2) You may be right, and nothing will change.
[goal] Dana: That they find something worth reading. If they do, they stay.
> Then let's count articles read to the end, and check that fewer people switch notifications off. -> end_good (3) A number for the goal, and a counterweight for the harm.
> Then longer articles. -> end_trick (-1) Longer isn't the same as worth reading.
[end_trick] Dana: Great, build it.
END Time goes up 12%. In May the reviews say "exhausting", and people start to leave.
[end_argue] Dana: Let's talk another time.
END The target stays, and somebody else hides the button.
[end_good] Dana: The board will understand that. Show me both every week.
END You have a number that only rises when readers are better off, and one that warns you when they aren't.
== debrief
A target makes people creative in the wrong direction. Ask what should be better for the person, count that, and place a second number beside it that would show the damage.
@end

@open Take a design you've made in this course. Write its goal, signal, number and counterweight, and what would convince you that it failed.
== model
**Design:** the message that tells you your wash is done.
**Goal:** people waiting nearby know when to come back.
**Signal:** they arrive soon after the machine stops, and don't phone.
**Number:** calls asking "is it done?", in two days. Before: 8. Target: fewer than 2.
**Counterweight:** machines that stand full for more than 20 minutes.
**I'd call it failed if** calls stay above 5 after two weeks, or if people without a phone wait longer than before.
== rubric
- The goal is about a person, not about the product
- The number can really be counted
- The counterweight could show damage
- Says what failure would look like
@end

@ask
? What if I have no access to any numbers?
Count by hand. Watch ten people, ask the person at the desk how many calls came, or look at ten old emails. A small honest count beats a large borrowed percentage.
? What numbers do I put in my portfolio?
Only ones you counted, with how many people they come from. "4 of 5, before it was 2 of 5" is something interviewers believe.
? Do surveys count?
They tell you what people think and remember. That's useful for happiness, and weak for what they did. If the two disagree, believe what they did.
@end

@card In which order do you find a metric? :: Goal, signal, number. Then a counterweight that would show damage.
@card What does a funnel tell you, and what not? :: It tells you where people leave. It can't tell you why. For that you watch people.
@card Why report "4 of 5" and not "80%"? :: The count shows how few people it comes from, and a percentage hides that.
