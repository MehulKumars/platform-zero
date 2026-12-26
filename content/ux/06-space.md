---
title: Space and alignment
goal: Space and align a screen from a scale, and say why each gap is what it is.
min: 28
needs: ux/grouping
---
This swimming pool's timetable has every word it needs. Is 07:00 the time for the class above it or the class below it? Decide, then tick the box.

@demo html Same words, different space
Watch what happens to the question when only the gaps change.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <input type="checkbox" id="fix"> <label for="fix">Change the gaps</label>
  <ul>
    <li><b>Lane swimming</b><span>07:00</span></li>
    <li><b>Aqua fitness</b><span>09:30</span></li>
    <li><b>Family splash</b><span>11:00</span></li>
  </ul>
</body>
</html>
== file style.css
body { font: 16px/1.4 system-ui, sans-serif; color: #1f2933; padding: 20px; }
ul { list-style: none; padding: 0; display: grid; gap: 16px; }
li { display: grid; gap: 16px; }
span { color: #556070; }
label { font-size: 14px; }
#fix:checked ~ ul { gap: 24px; }
#fix:checked ~ ul li { gap: 2px; }
== tests
test('at first the gaps inside and between are the same', () => {
  const [a, b] = $$('li');
  const inside = rect(a.querySelector('span')).top - rect(a.querySelector('b')).bottom;
  expect(rect(b).top - rect(a).bottom).toBeCloseTo(inside, 0);
});
test('ticking the box pairs each name with its time', async () => {
  await user.click(screen.getByLabelText('Change the gaps'));
  const [a, b] = $$('li');
  const inside = rect(a.querySelector('span')).top - rect(a.querySelector('b')).bottom;
  expect(rect(b).top - rect(a).bottom).toBeGreaterThan(inside * 4);
});
== why
Before, each time sat exactly halfway between two names. After, each pair is one thing. No lines, boxes or new words were needed.
@end

You met this as proximity. Space turns it into something you can measure: **the gap inside a group is smaller than the gap between groups**.

@rule How gaps are ordered
1. Inner gap < gap between groups, at **every** level: an icon to its label < one field to the next < one section to the next.
2. A label is closer to its own field than to the field before it.
3. A heading is closer to the text it introduces than to the text above it.
4. When two gaps mean different things, make them clearly different, at least about twice as big.
@end

## Pick from a short list

If every gap is chosen by eye, a page ends up with 13px here, 17px there and 22px below. So teams use a **spacing scale**, a short list of allowed sizes:

```
4  8  12  16  24  32  48  64
```

Notice that the steps are small at the bottom and large at the top. Work out why before reading on.

@predict js Each pair is printed as a percentage growth. What appears?
const growth = (a, b) => Math.round(((b - a) / a) * 100);
console.log(growth(4, 8));
console.log(growth(16, 24));
console.log(growth(48, 52));
== options
100\n50\n8
4\n8\n4
50\n33\n8
== output
100
50
8
== why
A difference is judged **relative to the size** it's added to. Going from 4px to 8px doubles the gap and is obvious. Going from 48px to 52px adds the same 4px, but it's only 8% more and hardly anyone can see it. So a useful scale jumps further as it gets bigger.
== step 2
| out: 100
4 more on top of 4 is twice as big.
== step 3
| out: 50
8 more on top of 16 is half as big again.
== step 4
| out: 8
4 more on top of 48 barely changes it, so 52 isn't worth a place on the scale.
@end

@why Why 4 and 8
The numbers are a convention. Multiples of 4 and 8 divide evenly, usually stay whole numbers on common screen scalings, and are the default in many design tools. No research says that 8 is right and 10 is wrong. What the scale buys you is a few clearly different sizes, which you can name and apply the same way every time.
@end

Now feel the difference between two gaps.

@demo html Drag the two gaps apart
Move the sliders. Find the smallest "between" gap at which you're sure which time belongs to which name.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <p><label>Inside a pair <input type="range" id="in" min="0" max="7" value="2"></label></p>
  <p><label>Between pairs <input type="range" id="out" min="0" max="7" value="2"></label></p>
  <p role="status" id="say"></p>
  <ul>
    <li><b>Box office</b><span>10:00 to 18:00</span></li>
    <li><b>Café</b><span>09:00 to 16:00</span></li>
    <li><b>Gallery</b><span>11:00 to 17:00</span></li>
  </ul>
  <script src="app.js"></script>
</body>
</html>
== file style.css
body { font: 16px/1.4 system-ui, sans-serif; color: #1f2933; padding: 16px; }
p { margin: 0 0 4px; font-size: 14px; }
ul { list-style: none; padding: 0; display: grid; gap: var(--out, 8px); }
li { display: grid; gap: var(--in, 8px); }
span { color: #556070; }
== file app.js
const scale = [4, 8, 12, 16, 24, 32, 48, 64];
function update() {
  const inside = scale[document.querySelector('#in').value];
  const between = scale[document.querySelector('#out').value];
  document.body.style.setProperty('--in', `${inside}px`);
  document.body.style.setProperty('--out', `${between}px`);
  document.querySelector('#say').textContent = `Inside ${inside}px, between ${between}px: ${(between / inside).toFixed(1)} times`;
}
for (const input of document.querySelectorAll('input')) input.addEventListener('input', update);
update();
== tests
test('the sliders set both gaps from the scale', () => {
  fireEvent.input($('#in'), { target: { value: '0' } });
  fireEvent.input($('#out'), { target: { value: '4' } });
  expect($('#say')).toHaveTextContent('Inside 4px, between 24px: 6.0 times');
  const [a, b] = $$('li');
  expect(rect(b).top - rect(a).bottom).toBeCloseTo(24, 0);
});
== why
Equal gaps give you no way to tell. Once the gap between pairs is about twice the gap inside them, the grouping reads at a glance, and more than that adds calm but little clarity.
@end

## Three places space lives

In CSS every element is a box. **Padding** is space inside its edge, so a background or border stretches around it. **Margin** is space outside its edge. **Gap** goes between the children of a flex or grid container, and is usually the simplest way to space a list of things evenly.

@walk css Spacing a card, starting from nothing
== code
article { padding: 24px; }
h2 { margin: 0 0 4px; }
.date { margin: 0 0 12px; }
.about { margin: 0 0 16px; }
== step
| row Gaps: title ↔ date 0 | date ↔ text 0 | text ↔ button 0 | edge 0
Set everything to zero first, so every gap you add is one you chose.
== step 2
| row Gaps: title ↔ date 4
The title and date are one unit, "which event", so they get the smallest gap.
== step 3
| row Gaps: title ↔ date 4 | date ↔ text 12
| ask: The description is a different block from the title and date. Which gap should follow the date? :: 12, clearly more than 4 | 4, the same as above | 48, as far apart as possible
The description is a new block, so it gets a bigger step. It still belongs to the card, so it isn't huge.
== step 4
| row Gaps: title ↔ date 4 | date ↔ text 12 | text ↔ button 16
The button is the action, set a little further off again.
== step 1
| row Gaps: title ↔ date 4 | date ↔ text 12 | text ↔ button 16 | edge 24
Last, the padding. The space around the content is the biggest, so the content holds together as one thing and doesn't touch its border.
@end

A professional habit helps here: start with more space than you think you need, then take some away. Cramped designs are harder to fix by adding a pixel at a time.

@spot css This card looks slightly off. Which line broke the scale?
== code
.card { padding: 16px; }  ~~ 16 is on the scale.
.card h3 { margin: 0 0 4px; }  ~~ A small gap keeps the title with its text.
.card p { margin: 0 0 13px; } /*!! */
.card button { margin-top: 8px; }  ~~ On the scale, and smaller than the gap between cards.
.list { display: grid; gap: 24px; }  ~~ Cards are separate things, so they get a bigger gap than anything inside them.
== why
13 is neither 12 nor 16. Next to a 16px edge it reads as a mistake. Write `12px`.
@end

@studio Make the sections show themselves
A clinic sends this page before a visit. Every gap is 16px, so headings float between sections. Give it tighter space **inside** each section and much more space **between** sections.
== start
page padding=5
main gap=4
  heading "Your visit on Tuesday" level=1
  section gap=4
    heading "Before you come" level=2 size=3
    text "Don't eat for 8 hours before."
    text "Bring a list of your medicines."
  section gap=4
    heading "Getting here" level=2 size=3
    text "Bus 12 stops outside the door."
    text "Parking is free for one hour."
== solution
page padding=5
main gap=6
  heading "Your visit on Tuesday" level=1
  section gap=2
    heading "Before you come" level=2 size=3
    text "Don't eat for 8 hours before."
    text "Bring a list of your medicines."
  section gap=2
    heading "Getting here" level=2 size=3
    text "Bus 12 stops outside the door."
    text "Parking is free for one hour."
== tests
const gapBetween = (a, b) => rect(b).top - rect(a).bottom;
test('inside a section, lines sit 12px apart or less', () => {
  expect($$('section').length).toBeGreaterThan(1);
  for (const s of $$('section')) {
    const kids = [...s.children];
    kids.slice(1).forEach((k, i) => expect(gapBetween(kids[i], k)).toBeLessThanOrEqual(12));
  }
});
test('sections are at least twice as far apart as their lines', () => {
  const [a, b] = $$('section');
  const inside = gapBetween(a.children[0], a.children[1]);
  expect(gapBetween(a, b)).toBeGreaterThanOrEqual(Math.max(24, inside * 2));
});
== hint
The space between sections is set on **Main**. The space between lines is set on each **Section**.
== hint
Try 8 inside each section and 32 on Main.
== why
Gaps now come in two clearly different sizes, so each one says something: "same topic" or "new topic".
@end

@quiz The text in a tinted panel touches its coloured edge. Someone adds `margin: 16px` to the panel. What happens?
- The text moves 16px in from the tint | That's `padding`, which is inside the edge.
+ The whole panel moves away from its neighbours, and the text still touches the tint | Right. Margin is outside. The background stops at the edge, so the fix is `padding`.
- The tint grows by 16px on each side | Margin is never painted with the element's background.
@end

## Margins that don't add up

Vertical margins between two blocks have a special behaviour that surprises almost everyone.

@walk css A heading under a paragraph
== code
p { margin-bottom: 24px; }
h2 { margin-top: 32px; }
== step 1
| row Below the paragraph: 24
The paragraph asks for 24px below it.
== step 2
| row Below the paragraph: 24
| row Above the heading: 32
| ask: How far apart do the two boxes end up? :: 32px | 56px | 24px
The two margins **collapse** into one gap the size of the larger, 32px. It isn't 56px. This happens to vertical margins between blocks in normal page flow. It doesn't happen between the children of a flex or grid container, where `gap` and margins add up.
@end

## Edges to follow

Every left edge on a screen is a line your eye follows. Line things up with each other. Text aligns on the left (in left to right languages), because each new line starts in the same place. Centred text suits a title or a line or two, not a paragraph or a form.

Numbers in a column align on the **right**, so units sit under units and tens under tens. For lined-up digits, CSS has `font-variant-numeric: tabular-nums`, which gives every digit the same width. Round shapes and icons such as a play triangle may look off-centre when they're centred by measurement. Nudge them until they look right, which is called **optical alignment**.

@inspect Edges and gaps
A bike rental's booking summary. Click the four spacing and alignment problems.
== html
<main>
  <h2>Your booking</h2>
  <p class="bike">City bike, medium frame</p>
  <p class="dates">Sat 9 to Sun 10 January</p>
  <div class="totals">
    <p class="row"><span>Hire, 2 days</span><span>€24.00</span></p>
    <p class="row lock"><span>Lock</span><span>€3.00</span></p>
    <p class="row sum"><span>Total</span><span>€27.00</span></p>
  </div>
  <table class="extras">
    <tr><td>Helmet, optional</td><td>€3.00</td></tr>
    <tr><td>Child seat, optional</td><td>€12.50</td></tr>
  </table>
  <button>Pay €27.00</button>
</main>
== css
:host { font: 15px/1.4 system-ui, sans-serif; color: #1f2933; background: #fbfaf8; }
main { padding: 20px; max-width: 22rem; }
h2 { margin: 0 0 36px; font-size: 22px; }
p { margin: 0; }
.bike { font-weight: 600; }
.dates { color: #556070; text-align: center; }
.totals { margin-top: 16px; border-top: 1px solid #d9dce2; padding-top: 12px; display: grid; gap: 8px; }
.row { display: flex; justify-content: space-between; }
.lock { padding-left: 11px; }
.sum { font-weight: 700; }
.extras { width: 100%; margin-top: 16px; border-collapse: collapse; }
.extras td { padding: 2px 0; text-align: left; }
button { margin-top: 2px; font: inherit; font-weight: 600; padding: 12px 18px; border: 0; border-radius: 8px; background: #233147; color: white; }
== issues
h2 :: The title has drifted away from what it names | The 36px gap below it is the biggest on the screen, between two things that belong together. Use 8 or 12.
.dates :: One centred line among left-aligned ones | Its left edge agrees with nothing. Align it with the bike's name.
.lock :: A row nudged out of line | 11px of indent suggests the lock is part of the hire. It isn't. Remove it.
.extras :: Prices that don't line up | These numbers start at the same left edge, so the decimal points wander and amounts are hard to compare. Right-align numbers.
button :: The button is glued to the total | 2px is less than the gap between price rows, so the button looks like part of the sum. Give it 16 or 24.
== why
Grid overlays in design tools exist for this: they make a 2px or 11px slip visible before a customer sees it.
@end

@web html Put a card on the scale
This library event card was spaced by eye. Change `style.css` so every gap comes from the scale, the three pieces of text and the button share one left edge, and the title stays close to its date.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
article { max-width: 20rem; border: 1px solid #d9dce2; border-radius: 10px; padding: 19px; }

h1 { font-size: 22px; line-height: 1.3; margin: 0 0 21px; }
.date { margin: 0 0 3px 6px; color: #556070; }
.about { margin: 0 0 11px; }
button { margin-left: 9px; font: inherit; padding: 10px 16px; border: 0; border-radius: 8px; background: #233147; color: white; }
== lock index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <article>
    <h1>Repair café</h1>
    <p class="date">Saturday 16 January, 10:00</p>
    <p class="about">Bring a broken lamp, toaster or jacket. Volunteers will help you fix it.</p>
    <button>Save a place</button>
  </article>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
article { max-width: 20rem; border: 1px solid #d9dce2; border-radius: 10px; padding: 24px; }

h1 { font-size: 22px; line-height: 1.3; margin: 0 0 4px; }
.date { margin: 0 0 12px; color: #556070; }
.about { margin: 0 0 16px; }
button { font: inherit; padding: 10px 16px; border: 0; border-radius: 8px; background: #233147; color: white; }
== wrong style.css | using values from the scale but leaving the title far from its date
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
article { max-width: 20rem; border: 1px solid #d9dce2; border-radius: 10px; padding: 24px; }

h1 { font-size: 22px; line-height: 1.3; margin: 0 0 32px; }
.date { margin: 0 0 8px; color: #556070; }
.about { margin: 0 0 16px; }
button { font: inherit; padding: 10px 16px; border: 0; border-radius: 8px; background: #233147; color: white; }
== goal
== tests
const scale = [0, 4, 8, 12, 16, 24, 32, 48];
const left = (s) => {
  const r = document.createRange();
  r.selectNodeContents($(s));
  return r.getBoundingClientRect().left;
};
test('the card and its text use only gaps from the scale', () => {
  for (const s of ['article', 'h1', '.date', '.about', 'button']) {
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      expect(scale, `${s} has a margin that is off the scale`).toContain(parseFloat(css(s, 'margin' + side)) || 0);
    }
  }
  for (const side of ['Top', 'Right', 'Bottom', 'Left']) expect(scale).toContain(parseFloat(css('article', 'padding' + side)));
});
test('title, date, description and button share a left edge', () => {
  for (const s of ['.date', '.about']) expect(left(s)).toBeCloseTo(left('h1'), 0);
  expect(rect('button').left).toBeCloseTo(left('h1'), 0);
});
test('the title is closer to its date than the description is to the button', () => {
  const head = rect('.date').top - rect('h1').bottom;
  expect(head).toBeLessThanOrEqual(8);
  expect(rect('button').top - rect('.about').bottom).toBeGreaterThanOrEqual(12);
  expect(rect('.about').top - rect('.date').bottom).toBeGreaterThan(head);
});
== hint
Look for 19, 21, 3, 6, 11 and 9. None of them is on the scale.
== hint
The two left margins of 6 and 9 are what break the edge. Remove them. Then give the title a 4px gap below.
== why
Six changed numbers, and the card looks as if someone meant it. In a real project the scale lives in variables such as `--space-2: 8px`, so nobody has to remember it.
@end

@quiz A support team works in a ticket list all day. A new designer doubles the space in each row to make it "breathe". The team hates it. Why?
+ They now see far fewer tickets at once and scroll more | Right. People who use a screen for hours and compare rows usually want it **dense**: compact, but still grouped and aligned.
- White space makes an interface harder to read | Space helps reading. The question is how much suits this job.
- The new gaps are probably off the spacing scale | Doubling often lands on the scale, as 8 to 16 does. The complaint is about how much fits.
== why
There's no one right density. A booking page someone sees once a year can be airy. A tool used all day often shouldn't be.
@end

@ask
? Is more white space always better?
No. It helps grouping and calm, but it also pushes content off the screen. A tool people use all day is often better dense, as long as inner gaps stay smaller than outer ones.
? Padding, margin or gap?
`gap` for spacing items in a flex or grid container. `padding` to keep content away from the element's own edge. `margin` to push one element away from another when `gap` can't do it.
? Does the scale have to be in pixels?
No. Many teams write it in `rem`, so spacing grows with the user's text size. 16px is 1rem at the default setting.
@end

@card How should space inside a group compare with space between groups? :: Smaller. That difference is what shows where a group starts and ends.
@card Why do scale steps grow as they get bigger? :: A difference is judged relative to size: 4 to 8 is obvious, 48 to 52 isn't.
@card What happens to two vertical margins between blocks? :: They collapse into one, the size of the larger.
