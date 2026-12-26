---
title: Rebuild a great screen
goal: Copy a good screen closely enough to find out why each part is the way it is, then use what you learned on your own.
min: 32
needs: ux/type, ux/colour, ux/space
---
Musicians learn by playing other people's songs. Designers can do the same: take a screen you admire, rebuild it exactly, and compare. You'll be surprised how much you had never noticed.

@quiz You look at a beautiful ticket app for a minute, then draw it from memory. What will most likely be wrong?
- The colours | You'd be off by a shade, and it would hardly matter.
+ The spaces and the sizes | Right. Beginners tend to make the big things too small, the small things too big, and all the gaps the same. The differences between them are what you admired.
- The pictures | Those are easy to remember, because they're things. Space is what people don't see.
@end

## How to do it

@rule The rebuild, in six steps
1. **Choose one screen** that does its job well. One, not a whole app.
2. **Look first.** Write down what you see first, second and third.
3. **Measure**: the text sizes, the gaps, the edges, the colours. Write them in a table.
4. **Rebuild it** at the same size, next to the original.
5. **Lay one over the other** at half transparency. Every blurred edge is something you saw wrong.
6. **Explain each difference** between two things. Why is this gap 8 and that one 24?

Step 6 is where the learning is. Without it you've only practised copying.
@end

@walk text Measuring a train ticket screen
== step
| row Seen: the time | the platform | the button
You close your eyes, open them, and note the order. The time won by a long way.
== step
| row Text sizes: 44 | 17 | 17 | 13 | 13
| ask: What does this list tell you? :: Three sizes are enough, and the largest is far bigger than the rest | Every text needs its own size | Text should grow in equal steps
The jump from 17 to 44 is what makes the time win. There's no 20 and no 24, which would have looked like a mistake.
== step
| row Gaps: 4 | 4 | 16 | 24 | 24
Label and value are 4 apart. Groups are 24 apart. The space tells you what belongs together, so there are no lines at all.
== step
| row Colours: ink | soft ink | one green
The green appears twice, on the button and on "on time". Both mean "good, go on". Nothing else is green.
== step
| row Edges: 20 | 20 | 20
Every text starts at the same distance from the left. One edge, all the way down. That's the calm you noticed and couldn't name.
@end

@web html Now you: the night ferry
Press the button above the preview to see the finished ticket beside yours. Rebuild it in `style.css`. You're given the raw material, and which goes where is for you to see:

- text sizes `13px`, `16px`, `44px`
- gaps `4px`, `16px`, `24px`
- colours `--ink`, `--soft`, `--deep`

The tests allow a little slack, as your eye will.
== file style.css
:root { --ink: #11231f; --soft: #566762; --deep: #0d5c4c; }
* { box-sizing: border-box; margin: 0; }
body { font: 16px/1.4 system-ui, sans-serif; color: var(--ink); background: #e6ecea; padding: 20px; }

.ticket {
  max-width: 350px;
  margin: 0 auto;
  background: white;
}
.top {
}
.route {
}
.time {
  display: block;
}
.length {
}
dl {
}
button {
  font: inherit;
}
== lock index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <article class="ticket">
    <header class="top"><b>MS Halden</b><span class="day">Fri 14 August</span></header>
    <div class="route">
      <p><span class="time">21:40</span><span class="port">Kirkwall</span></p>
      <p class="length">8 h 5 min</p>
      <p><span class="time">05:45</span><span class="port">Aberdeen</span></p>
    </div>
    <dl>
      <div><dt>Cabin</dt><dd>412</dd></div>
      <div><dt>Bed</dt><dd>Lower</dd></div>
      <div><dt>Boards from</dt><dd>20:30</dd></div>
    </dl>
    <button>Show boarding code</button>
  </article>
</body>
</html>
== solve style.css
:root { --ink: #11231f; --soft: #566762; --deep: #0d5c4c; }
* { box-sizing: border-box; margin: 0; }
body { font: 16px/1.4 system-ui, sans-serif; color: var(--ink); background: #e6ecea; padding: 20px; }

.ticket {
  max-width: 350px;
  margin: 0 auto;
  background: white;
  border-radius: 22px;
  padding: 24px;
  display: grid;
  gap: 24px;
}
.top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.day, .length, dt {
  font-size: 13px;
  color: var(--soft);
}
.route {
  display: grid;
  gap: 16px;
}
.time {
  display: block;
  font-size: 44px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}
.port {
  display: block;
  margin-top: 4px;
}
.length {
  padding-left: 16px;
  border-left: 2px solid var(--deep);
}
dl {
  display: flex;
  justify-content: space-between;
  gap: 16px;
}
dd {
  font-weight: 650;
}
dt {
  margin-bottom: 4px;
}
button {
  font: inherit;
  font-weight: 650;
  width: 100%;
  padding: 14px 16px;
  border: 0;
  border-radius: 12px;
  background: var(--deep);
  color: white;
}
== wrong style.css | making the labels as strong as the values, so nothing leads
:root { --ink: #11231f; --soft: #566762; --deep: #0d5c4c; }
* { box-sizing: border-box; margin: 0; }
body { font: 16px/1.4 system-ui, sans-serif; color: var(--ink); background: #e6ecea; padding: 20px; }
.ticket { max-width: 350px; margin: 0 auto; background: white; border-radius: 22px; padding: 24px; display: grid; gap: 24px; }
.top { display: flex; justify-content: space-between; align-items: baseline; }
.route { display: grid; gap: 16px; }
.time { display: block; font-size: 24px; font-weight: 700; line-height: 1; }
.port { display: block; margin-top: 4px; }
dl { display: flex; justify-content: space-between; gap: 16px; }
button { font: inherit; font-weight: 650; width: 100%; padding: 14px 16px; border: 0; border-radius: 12px; background: var(--deep); color: white; }
== goal
== tests
const px = (el, what) => parseFloat(css(el, what));
test('the two times lead by a wide margin', () => {
  for (const time of $$('.time')) expect(px(time, 'fontSize')).toBeGreaterThanOrEqual(38);
});
test('labels are small and soft, values are not', () => {
  const soft = 'rgb(86, 103, 98)';
  for (const label of ['.day', '.length', 'dt']) {
    expect(px(label, 'fontSize'), `${label} is too large`).toBeLessThanOrEqual(14);
    expect(css(label, 'color'), `${label} is too strong`).toBe(soft);
  }
  expect(css('dd', 'color')).not.toBe(soft);
  expect(px('dd', 'fontSize')).toBeGreaterThanOrEqual(15);
});
test('small gaps inside a group, large ones between groups', () => {
  const inside = rect('.port').top - rect('.time').bottom;
  const between = rect('dl').top - rect('.route').bottom;
  expect(inside, 'Time and port are too far apart').toBeLessThanOrEqual(10);
  expect(between, 'The groups are too close').toBeGreaterThanOrEqual(18);
});
test('name and day share a line, and the three details stand side by side', () => {
  expect(rect('.day').left).toBeGreaterThan(rect('.top b').right + 20);
  const [a, b, c] = $$('dl > div').map(rect);
  expect(Math.abs(a.top - b.top)).toBeLessThan(3);
  expect(c.left).toBeGreaterThan(b.right);
});
test('one left edge, and the button runs from edge to edge', () => {
  const left = rect('.time').left;
  for (const x of ['.top', 'dl', 'button']) expect(Math.abs(rect(x).left - left)).toBeLessThan(2);
  expect(rect('.ticket').right - rect('button').right).toBeCloseTo(left - rect('.ticket').left, 0);
  expect(css('button', 'backgroundColor')).toBe('rgb(13, 92, 76)');
});
== hint
Start with the ticket: `padding: 24px; display: grid; gap: 24px;`. That sets the edge and all the gaps between groups at once.
== hint
Sizes: 44 for the times only, 16 for everything a person reads, 13 for the labels, which also get `var(--soft)`.
== hint
`.top` and `dl` are rows: `display: flex; justify-content: space-between;`. The thin green line beside the travel time is a `border-left` on `.length`.
== why
You had three sizes, three gaps and three colours, and a wrong use of them passes nothing. That's worth remembering: a screen looks designed because a few values are used on purpose, over and over.
@end

## Say why

@inspect What did the designer decide?
Here's the finished ticket. Click the four decisions, and read what each one buys.
== html
<article>
  <header><b>MS Halden</b><span class="day">Fri 14 August</span></header>
  <p class="time">21:40</p>
  <p>Kirkwall</p>
  <p class="length">8 h 5 min</p>
  <p class="later">05:45</p>
  <p>Aberdeen</p>
  <button>Show boarding code</button>
</article>
== css
:host { font: 16px/1.4 system-ui, sans-serif; color: #11231f; }
article { max-width: 17rem; margin: 0 auto; padding: 22px; background: white; border: 1px solid #d5dedb; border-radius: 20px; }
header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 20px; }
p { margin: 0; }
.day { font-size: 13px; color: #566762; }
.time, .later { font-size: 42px; font-weight: 700; line-height: 1; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.length { font-size: 13px; color: #566762; border-left: 2px solid #0d5c4c; padding-left: 14px; margin: 14px 0; }
button { font: inherit; font-weight: 650; width: 100%; margin-top: 22px; padding: 13px; border: 0; border-radius: 12px; background: #0d5c4c; color: white; }
== issues
.time :: The departure is huge | At the harbour people check one thing, again and again. They can read it at arm's length, in the dark.
.length :: The journey is a line | The green line joins the two ends, so you read it as one trip and not as two facts.
.day :: The day is small | It matters when you book. On the night itself you know what day it is.
button :: One colour, one place | The only solid colour is on the only thing you can do. Your thumb finds it without reading.
== why
None of these is a matter of taste. Each follows from who's holding the ticket and where they're standing. If you can say that about every part of a screen, you've understood it.
@end

@why Why it has to be exact
"Something like this" lets you skip what you didn't see. The exact copy doesn't. When you lay yours over the original and the heading is 6 pixels too low, you learn that you add too much space under headings, and you'll know it for good. You can't find that out by looking at screens and liking them.
@end

## Practice stays practice

@sort What may you do with it?
== buckets
Fine
Say clearly what it is
Don't
== items
1 Rebuild a bank's transfer screen in a private file | It's how you learn. Nobody is misled.
2 Post your rebuild online | Write "Rebuilt for practice, original by" and the name. Leave that out and people take it for your work.
3 Put a rebuild in your portfolio as a project | It shows that you can copy. It also makes people wonder about the rest.
1 Use the same spacing steps in your own project | Nobody owns 8, 16 and 24. This is what you came for.
3 Use their layout, pictures and wording for a client | That's their work, with your name on it.
2 Redesign a famous app without being asked | Call it a concept, and say that you had no access to its users or numbers.
@end

@web html Same lessons, another subject
The ferry's values are in `style.css`. The page is now a **parking ticket** a driver looks at to see when the time runs out. The first thing seen should be what the driver needs. Change the classes in `index.html` so that the right text leads. Use `lead` once, `label` for labels and `value` for the other facts.
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <article>
    <p id="zone-label" class="value">Zone</p>
    <p id="zone" class="lead">Mill Lane 4</p>
    <p id="until-label" class="value">Parked until</p>
    <p id="until" class="value">16:25</p>
    <p id="paid-label" class="value">Paid</p>
    <p id="paid" class="value">€3.20</p>
    <button>Add more time</button>
  </article>
</body>
</html>
== lock style.css
:root { --ink: #11231f; --soft: #566762; --deep: #0d5c4c; }
* { box-sizing: border-box; margin: 0; }
body { font: 16px/1.4 system-ui, sans-serif; color: var(--ink); background: #e6ecea; padding: 20px; }
article { max-width: 350px; margin: 0 auto; background: white; border-radius: 22px; padding: 24px; }
.lead { font-size: 44px; font-weight: 700; line-height: 1; letter-spacing: -0.03em; margin-bottom: 24px; }
.label { font-size: 13px; color: var(--soft); margin-bottom: 4px; }
.value { font-weight: 650; margin-bottom: 24px; }
button { font: inherit; font-weight: 650; width: 100%; padding: 14px; border: 0; border-radius: 12px; background: var(--deep); color: white; }
== solve index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <article>
    <p id="until-label" class="label">Parked until</p>
    <p id="until" class="lead">16:25</p>
    <p id="zone-label" class="label">Zone</p>
    <p id="zone" class="value">Mill Lane 4</p>
    <p id="paid-label" class="label">Paid</p>
    <p id="paid" class="value">€3.20</p>
    <button>Add more time</button>
  </article>
</body>
</html>
== wrong index.html | styling the labels and leaving the place in the lead
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <article>
    <p id="zone-label" class="label">Zone</p>
    <p id="zone" class="lead">Mill Lane 4</p>
    <p id="until-label" class="label">Parked until</p>
    <p id="until" class="value">16:25</p>
    <p id="paid-label" class="label">Paid</p>
    <p id="paid" class="value">€3.20</p>
    <button>Add more time</button>
  </article>
</body>
</html>
== tests
test('the end of the parking time leads', () => {
  expect($$('.lead')).toHaveLength(1);
  expect($('#until')).toHaveClass('lead');
});
test('labels are quiet and the other facts are values', () => {
  for (const id of ['zone-label', 'until-label', 'paid-label']) expect($(`#${id}`)).toHaveClass('label');
  for (const id of ['zone', 'paid']) expect($(`#${id}`)).toHaveClass('value');
});
test('every label still stands right above its fact', () => {
  for (const id of ['zone', 'until', 'paid']) expect($(`#${id}`).previousElementSibling.id).toBe(`${id}-label`);
});
== hint
The driver knows where the car is. What changes while they're having coffee?
== hint
Only one line may be `lead`. If you like, move "Parked until" and its time to the top together.
== why
You took the ferry's sizes and gaps, and the decision about who leads came from the driver. Copy how a screen thinks and it fits a new subject. Copy how it looks and it doesn't.
@end

@open Rebuild one real screen in Figma this week, and write down what you learned. Choose something small, such as a weather screen or a ticket.
== model
**Screen:** the departure view of my bus app.
**Seen first, second, third:** minutes until the bus, the line number, the destination.
**Sizes:** 34, 17, 13. **Gaps:** 2, 12, 20.
**What I got wrong:** I made the line number as large as the minutes. In the original it's smaller and stands in a coloured box, so colour does the work and size stays free for the time.
**What I'll use:** if two things both want to lead, let one lead with size and the other with colour.
== rubric
- Lists real sizes and gaps
- Names at least one thing you had seen wrongly
- Gives a reason tied to the person using the screen
- Says what you'll reuse
@end

@ask
? Which screens should I choose?
Ones you use when you're in a hurry. They've been improved for years by people watching other people. Showpieces that win prizes are often made to be looked at once.
? How do I find the exact sizes?
Take a screenshot, put it in Figma at the size of the phone and draw boxes over it. On a website, right-click and choose **Inspect**: the browser shows every font size and gap.
? How often should I do this?
One small screen a week is plenty. Ten of them, with notes, will change your eye more than a hundred saved pictures.
@end

@card What do beginners usually get wrong when they redraw a screen? :: Sizes and spaces. They make them too similar, so nothing leads and nothing groups.
@card What's the most important step of a rebuild? :: Explaining why each size, gap and colour is the way it is for the person using the screen.
@card May a rebuild go into your portfolio? :: Not as your project. If you show it anywhere, label it as practice and name the original.
