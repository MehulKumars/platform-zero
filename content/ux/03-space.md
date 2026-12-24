---
title: Space and alignment
goal: Lay out a screen with a spacing scale, so related things look related and edges line up.
min: 14
needs: ux/hierarchy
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

The rule is short: **less space inside a group than between groups**. A label sits close to its field. A heading sits closer to the text under it than to the text above it.

## Pick from a short list

If every gap is chosen by eye, a page ends up with 13px here, 17px there and 22px below. Nobody can name the difference, but they see that things don't quite agree, and they can't tell whether a bigger gap means something.

So teams use a **spacing scale**, a short list of allowed sizes. A common one, and the one in the page builder:

```
4  8  12  16  24  32  48
```

The exact numbers are a matter of taste. What matters is that the steps are far enough apart to see, and that you only use these.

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

## Give your eyes fewer edges

Every left edge on a screen is a line your eye follows. Three things starting at three slightly different places look careless, even when nobody can say why. Line things up with each other. Centred text is fine for a title or two lines, but a paragraph or a form with a ragged left edge is slower to scan.

For wider screens, a **grid** divides the width into columns and you place things on their edges. In CSS it can be one line:

```css
grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
```

That means "as many columns as fit, each at least 14rem wide".

@inspect Edges and gaps
A bike rental's booking summary. Click the three spacing and alignment problems.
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
button { margin-top: 2px; font: inherit; font-weight: 600; padding: 12px 18px; border: 0; border-radius: 8px; background: #233147; color: white; }
== issues
h2 :: The title has drifted away from what it names | The 36px gap below it is the biggest on the screen, between two things that belong together. Use 8 or 12.
.dates :: One centred line among left-aligned ones | Its left edge agrees with nothing. Align it with the bike's name.
.lock :: A row nudged out of line | 11px of indent suggests the lock is part of the hire. It isn't. Remove it.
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
Five changed numbers, and the card looks as if someone meant it. In a real project the scale lives in variables such as `--space-2: 8px`, so nobody has to remember it.
@end

@quiz A support team works in a ticket list all day. A new designer doubles the space in each row to make it "breathe". The team hates it. Why?
+ They now see half as many tickets and scroll far more | Right. People who use a screen for hours and compare rows usually want it **dense**: compact, but still grouped and aligned.
- White space makes an interface harder to read | Space helps reading. The question is how much suits this job.
- The new gaps are probably off the spacing scale | They might be, but a doubled 8 is 16, which is on it. The complaint is about how much fits.
== why
There's no one right density. A booking page someone sees once a year can be airy. A tool used all day often shouldn't be.
@end

@ask
? Why 4 and 8? Is there maths behind it?
Mostly convenience. They divide well, they stay whole numbers on common screen scalings, and many design tools default to them. A scale built on other numbers can work too, if you stick to it.
? Padding, margin or gap?
`padding` is space inside an element's edge. `margin` is space outside it. `gap` goes between the children of a flex or grid container, and is usually the simplest way to space a list of things evenly.
@end

@card How should space inside a group compare with space between groups? :: Smaller. That difference is what shows where a group starts and ends.
@card Why use a spacing scale? :: A few clearly different sizes look deliberate, and each difference can carry meaning.
