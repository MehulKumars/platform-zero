---
title: Space and alignment
goal: Space and align a screen from a scale, and say why each gap is what it is.
min: 20
v: 2
needs: ux/grouping
---
This swimming pool's timetable has every word it needs. The two cards differ only in their gaps.

@see css Same words, different gaps
.z ul { gap: 24px; }
.z li { gap: 2px; }
== quiet
yes
== html
<div class="two"><div><small>Before</small><div><ul><li><b>Lane swim</b><span>07:00</span></li><li><b>Aqua fitness</b><span>09:30</span></li><li><b>Family splash</b><span>11:00</span></li></ul></div></div><div class="z"><small>After</small><div><ul><li><b>Lane swim</b><span>07:00</span></li><li><b>Aqua fitness</b><span>09:30</span></li><li><b>Family splash</b><span>11:00</span></li></ul></div></div></div>
== style
body { font: 14px/1.4 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.two { display: flex; flex-wrap: wrap; gap: 12px; }
.two > div { flex: 1 1 9rem; }
small { color: #556070; }
ul { list-style: none; padding: 12px; margin: 4px 0 0; border: 1px solid #ccd4dd; border-radius: 8px; display: grid; gap: 16px; }
li { display: grid; gap: 16px; }
span { color: #556070; }
== note
`gap` is the space between things in a list. Before, it's 16px everywhere.
@end

@quiz In the "before" card, which class does 09:30 belong to?
+ You can't tell from the space alone: it sits halfway between two names | Right. You need a habit or a guess. In the "after" card the question disappears.
- Lane swim, clearly | It's as close to Aqua fitness as to Lane swim.
- Aqua fitness, clearly | It is, but nothing in the spacing says so.

@end

## Inside is smaller than between

### One rule, at every level

You met this as closeness. Space lets you measure it: **the gap inside a group is smaller than the gap between groups**.

@pic A form, with its gaps named
<svg viewBox="0 0 460 260">
  <rect class="box" x="10" y="10" width="300" height="240" rx="10"/>
  <text class="start big" x="30" y="44">Contact</text>
  <text class="start" x="30" y="76">Name</text>
  <rect class="open" x="30" y="84" width="260" height="30" rx="5"/>
  <text class="start" x="30" y="146">Phone</text>
  <rect class="open" x="30" y="154" width="260" height="30" rx="5"/>
  <text class="start big" x="30" y="226">Payment</text>
  <path d="M320 77h12v7h-12M320 114h12v16h-12M320 184h12v26h-12"/>
  <text class="start" x="340" y="86">label: small</text>
  <text class="start" x="340" y="127">fields: more</text>
  <text class="start" x="340" y="202">groups: most</text>
</svg>
== alt
A form with a Contact heading, two labelled fields and a Payment heading. The gap from a label to its field is small, between fields larger, and before the next group largest.
@end

- A label is closer to its own box than to the box before it.
- A heading is closer to the text it introduces than to the text above.
- Two gaps that mean different things should look clearly different, about twice or more.

This page has 16px everywhere, so its headings float. Fix that with two settings.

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

## Pick from a short list

### A spacing scale

If every gap is chosen by eye, a page ends up with 13px here and 17px there. So teams use a **spacing scale**, a short list of allowed sizes. A common one:

@pic Eight allowed sizes
<svg viewBox="0 0 460 190">
  <rect class="main" x="20" y="142" width="40" height="8" rx="3"/>
  <text x="40" y="176">4</text>
  <rect class="main" x="74" y="134" width="40" height="16" rx="3"/>
  <text x="94" y="176">8</text>
  <rect class="main" x="128" y="126" width="40" height="24" rx="3"/>
  <text x="148" y="176">12</text>
  <rect class="main" x="182" y="118" width="40" height="32" rx="3"/>
  <text x="202" y="176">16</text>
  <rect class="main" x="236" y="102" width="40" height="48" rx="3"/>
  <text x="256" y="176">24</text>
  <rect class="main" x="290" y="86" width="40" height="64" rx="3"/>
  <text x="310" y="176">32</text>
  <rect class="main" x="344" y="54" width="40" height="96" rx="3"/>
  <text x="364" y="176">48</text>
  <rect class="main" x="398" y="22" width="40" height="128" rx="3"/>
  <text x="418" y="176">64</text>
</svg>
== alt
Eight bars for 4, 8, 12, 16, 24, 32, 48 and 64 pixels. The steps between them get bigger as the sizes grow.
== note
Small steps at the bottom, bigger jumps at the top.
@end

### Why the jumps grow

@pic The same 4px added twice
<svg viewBox="0 0 460 170">
  <text class="start" x="10" y="24">4 then 8: twice as big</text>
  <rect class="main" x="10" y="36" width="32" height="22" rx="3"/>
  <rect class="main" x="60" y="36" width="64" height="22" rx="3"/>
  <text class="start" x="10" y="102">48 then 52: 8% more</text>
  <rect class="main" x="10" y="114" width="192" height="22" rx="3"/>
  <rect class="main" x="220" y="114" width="208" height="22" rx="3"/>
</svg>
== alt
A short bar next to one twice as long. Below, two long bars that look almost the same length.
@end

A difference is judged **relative to the size** it's added to. So a useful scale jumps further as it gets bigger.

@quiz Which pair of gaps is hardest to tell apart on a screen?
- 4px and 8px | The second is twice the first. That's plain to see.
- 16px and 24px | Half as big again, and clearly different.
+ 48px and 52px | Right. It's 4px on top of a big number, so 52 doesn't earn a place on the scale.

@end

@why Why 4 and 8
It's a convention. Multiples of 4 and 8 divide evenly, usually stay whole numbers on common screen scalings, and are the default in many design tools. No research says 8 is right and 10 is wrong. What the scale buys you is a few clearly different sizes that you apply the same way every time.
@end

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

## Three places space lives

### Inside, outside and between

@pic Padding, margin and gap
<svg viewBox="0 0 460 230">
  <rect class="box dash" x="10" y="10" width="440" height="210" rx="10"/>
  <rect class="main" x="40" y="44" width="380" height="140" rx="10"/>
  <rect class="box" x="60" y="66" width="150" height="96" rx="6"/>
  <rect class="box" x="250" y="66" width="150" height="96" rx="6"/>
  <text x="135" y="120">item</text>
  <text x="325" y="120">item</text>
  <path d="M212 114h36M212 106v16M248 106v16"/>
  <text class="code" x="230" y="34">margin</text>
  <text class="code" x="135" y="58">padding</text>
  <text class="code" x="230" y="150">gap</text>
  <path d="M135 62v4"/>
  <text class="soft" x="230" y="207">outside the card's edge: margin</text>
</svg>
== alt
A coloured card inside a dashed area. Margin is the space around the card, padding the space between the card's edge and its items, and gap the space between the two items.
@end

**Padding** is inside an element's edge, so its background stretches around it. **Margin** is outside the edge. **Gap** goes between the items of a list or row laid out with `display: flex` or `display: grid`, and is often the neatest way to space them evenly.

### A card, one gap at a time

Start at zero, so every gap you add is one you chose.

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

@quiz The text in a tinted panel touches its coloured edge. Someone adds `margin: 16px` to the panel. What happens?
- The text moves 16px in from the tint | That's `padding`, which is inside the edge.
+ The whole panel moves away from its neighbours, and the text still touches the tint | Right. Margin is outside. The background stops at the edge, so the fix is `padding`.
- The tint grows by 16px on each side | Margin is never painted with the element's background.
@end

### Two margins that don't add up

@pic A paragraph above a heading
<svg viewBox="0 0 460 200">
  <rect class="box" x="60" y="10" width="340" height="44" rx="6"/>
  <text x="230" y="38">paragraph, margin below 24px</text>
  <rect class="box" x="60" y="128" width="340" height="44" rx="6"/>
  <text x="230" y="156">heading, margin above 32px</text>
  <path d="M230 58v66M220 58h20M220 124h20"/>
  <text class="big start" x="250" y="98">32px, not 56</text>
</svg>
== alt
Two boxes with a single 32 pixel gap between them, though one asks for 24 and the other for 32.
@end

Vertical margins between blocks **collapse** into one gap, the size of the larger. It doesn't happen between the items of a `flex` or `grid` layout, where `gap` and margins add up.

## Edges your eye follows

### Line things up

Every left edge on a screen is a line your eye follows. Text aligns left (in left to right languages), because each new line starts in the same place. Centred text suits a title, not a paragraph or a form.

@see css Numbers align on the right
.z td { text-align: right; font-variant-numeric: tabular-nums; }
== quiet
yes
== html
<div class="two"><div><small>Left</small><table><tr><td>€18.00</td></tr><tr><td>€112.50</td></tr><tr><td>€9.00</td></tr></table></div><div class="z"><small>Right</small><table><tr><td>€18.00</td></tr><tr><td>€112.50</td></tr><tr><td>€9.00</td></tr></table></div></div>
== style
body { font: 16px/1.6 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 12px; }
.two { display: flex; gap: 24px; }
small { color: #556070; display: block; }
table { width: 7rem; border-collapse: collapse; }
td { border-bottom: 1px solid #d9dce2; }
== note
`text-align: right` puts units under units. `font-variant-numeric: tabular-nums` gives every digit the same width.
@end

Round shapes and icons, such as a play triangle, can look off-centre when measured centre. Nudge them until they look right. That's **optical alignment**.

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
Design tools can lay guide lines over a screen for this: they make a 2px or 11px slip visible before a customer sees it.
@end

## Space a real card

### From the scale

@web html Put a card on the scale
This repair evening's card was spaced by eye. In `style.css`, make every `margin` and `padding` come from the scale, line the three texts and the button up on one left edge, and keep the title close to its date.
== file style.css
article { padding: 19px; }
h1 { margin: 0 0 21px; }
.date { margin: 0 0 3px 6px; }
.about { margin: 0 0 11px; }
button { margin-left: 9px; }
== lock index.html
<link rel="stylesheet" href="base.css">
<link rel="stylesheet" href="style.css">
  <article>
    <h1>Repair café</h1>
    <p class="date">Saturday 16 January, 10:00</p>
    <p class="about">Bring a broken lamp, toaster or jacket. Volunteers will help you fix it.</p>
    <button>Save a place</button>
  </article>
== lock base.css
body { font-family: system-ui, sans-serif; line-height: 1.5; color: #1f2933; margin: 0; padding: 24px; }
article { max-width: 20rem; border: 1px solid #d9dce2; border-radius: 10px; }
h1 { font-size: 22px; line-height: 1.3; }
.date { color: #556070; }
button { font: inherit; padding: 10px 16px; border: 0; border-radius: 8px; background: #233147; color: white; }
== solve style.css
article { padding: 24px; }
h1 { margin: 0 0 4px; }
.date { margin: 0 0 12px; }
.about { margin: 0 0 16px; }
button { margin: 0; }
== wrong style.css | using values from the scale but leaving the title far from its date
article { padding: 24px; }
h1 { margin: 0 0 32px; }
.date { margin: 0 0 8px; }
.about { margin: 0 0 16px; }
button { margin: 0; }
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
`margin-left` is the space on the left only. In `margin: 0 0 3px 6px` the four numbers are top, right, bottom, left. The 6 and the 9 break the left edge. Set them to 0, then give the title a `4px` gap below.
== why
Six changed numbers, one of them a stray `margin-left`, and the card looks as if someone meant it. In a real project the scale lives under names, so nobody has to remember it.
@end

### How much is too much?

A habit that helps: start with more space than you think you need, then take some away. That doesn't mean more is always better.

@quiz A support team works in a ticket list all day. A new designer doubles the space in each row to make it "breathe". The team hates it. Why?
+ They now see far fewer tickets at once and scroll more | Right. People who use a screen for hours and compare rows usually want it **dense**: compact, but still grouped and aligned.
- White space makes an interface harder to read | Space helps reading. The question is how much suits this job.
- The new gaps are probably off the spacing scale | Doubling often lands on the scale, as 8 to 16 does. The complaint is about how much fits.
== why
There's no one right density. A booking page someone sees once a year can be airy. A tool used all day often shouldn't be.
@end

@ask
? Padding, margin or gap?
`gap` for spacing items in a `flex` or `grid` layout. `padding` to keep content away from the element's own edge. `margin` to push one element away from another when `gap` can't do it.
? Does the scale have to be in `px`?
No. Many teams write it in `rem`, so spacing grows with the reader's text size. 16px is 1rem at the default setting.
? An interviewer asks how you choose spacing. What do I say?
From a short scale, with inner gaps smaller than outer ones at every level, and density to suit how the screen is used. Say it's a convention that helps consistency, not a law.
@end

@card How should space inside a group compare with space between groups? :: Smaller. That difference is what shows where a group starts and ends.
@card Why do scale steps grow as they get bigger? :: A difference is judged relative to size: 4 to 8 is obvious, 48 to 52 isn't.
@card What happens to two vertical margins between blocks? :: They collapse into one, the size of the larger.
