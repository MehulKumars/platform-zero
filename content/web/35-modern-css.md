---
title: Newer CSS worth knowing
goal: Nest rules, style by what's inside or how wide the space is, and open a popover.
min: 20
v: 2
---
Needle & Groove sells second-hand records. The same record card appears in two places on the shop's page: in the wide main column and in the narrow side column. In the wide one there's room for the cover beside the words. In the narrow one there isn't.

@pic One card, two amounts of room
<svg viewBox="0 0 460 180">
  <rect class="dash" x="10" y="10" width="290" height="140" rx="10"/>
  <rect class="main" x="30" y="40" width="80" height="80" rx="8"/>
  <text x="70" y="86">cover</text>
  <text class="start" x="126" y="68">Blue Train</text>
  <text class="start soft" x="126" y="96">Coltrane, 14</text>
  <rect class="dash" x="320" y="10" width="130" height="140" rx="10"/>
  <rect class="main" x="340" y="28" width="90" height="56" rx="8"/>
  <text x="385" y="62">cover</text>
  <text x="385" y="112">Blue Train</text>
  <text class="soft" x="385" y="136">14</text>
  <text class="soft" x="155" y="172">wide column</text>
  <text class="soft" x="385" y="172">side column</text>
</svg>
== alt
In the wide column the cover sits beside the title. In the narrow side column the same card has the cover above the title.
@end

For years this needed two sets of classes, or a script. CSS can now do it by itself, and this lesson shows that and three other newer tools.

@quiz Why can't a media query do this?
+ It asks how wide the screen is, and both cards are on the same screen | Right. The question has to be about the space each card sits in.
- Media queries can only change colours | They can change any property. Their limit is what they can ask about.
- A page can only have one media query | A style sheet can have as many as you like.

@end

## Write rules inside rules

A card's rules often repeat its name: `.record`, `.record h2`, `.record a`. **Nesting** lets you write the inner ones inside the outer one.

@anatomy css A rule with two rules inside
.record { border: 1px solid grey;
  h2 { margin: 0; }
  &:hover { border-color: teal; } }
== part h2 { margin: 0; } :: Nested rule | The same as `.record h2`.
== part &:hover { border-color: teal; } :: With `&` | `&` stands for `.record`, so this is `.record:hover`.
@end

`border-color` changes only the colour of a border.

@word ~nesting, nest, nested rule :: Writing one CSS rule inside another, so the inner one applies within the outer one's elements.

### When you need the `&`

Without `&`, a nested selector means **inside** the outer one. With `&`, it sticks to the outer one. So `:hover` needs it.

@quiz What does the inner rule style?

```css
.record {
  .price { font-weight: bold; }
}
```

+ Elements with class `price` inside a `.record` | Right. It reads as `.record .price`.
- Elements that have both classes | That would be `&.price`, with no space.
- Every element with class `price` | The outer rule limits it to what's inside a record.

@end

## Style a box by what's in it

Until now a selector could reach down, to children, and never up. `:has()` changes that. It picks an element because of what it contains.

@see css Only the card with a sale tag changes
.record:has(.sale) {
  border: 3px solid #b4531a;
}
== html
<div class="record">Kind of Blue</div>
<div class="record">Blue Train <span class="sale">Sale</span></div>
== style
body { font-family: system-ui, sans-serif; }
.record { border: 1px solid #c9d3df; border-radius: 8px; padding: 10px; margin-bottom: 8px; }
.sale { color: #b4531a; font-weight: bold; }
@end

`.record:has(.sale)` reads as "a record that has a sale tag inside". The rule styles the **record**, not the tag.

@web html Mark the sold-out records
A record with a `.sold` tag inside should get `border-style: dashed`, and its `h2` should turn `grey`. Don't change the HTML.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Needle and Groove</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <article class="record one"><h2>Kind of Blue</h2><p>18</p></article>
    <article class="record two"><h2>Blue Train</h2><p class="sold">Sold out</p></article>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 16px; }
.record { border: 2px solid #52606d; border-radius: 10px; padding: 12px; margin-bottom: 12px; }
h2 { margin: 0; color: #1f2933; }
== solve style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 16px; }
.record { border: 2px solid #52606d; border-radius: 10px; padding: 12px; margin-bottom: 12px; }
h2 { margin: 0; color: #1f2933; }
.record:has(.sold) {
  border-style: dashed;
  h2 { color: grey; }
}
== wrong style.css | styling the tag itself, so the card stays as it was
.record { border: 2px solid #52606d; }
.sold { border: 2px dashed grey; color: grey; }
== wrong style.css | every card changes, with or without a tag
.record { border: 2px dashed grey; }
h2 { color: grey; }
== tests
test('the sold record has a dashed border and a grey title', () => {
  expect(css('.two', 'borderTopStyle')).toBe('dashed');
  expect(css('.two h2', 'color')).toBe('rgb(128, 128, 128)');
});
test('the other record is unchanged', () => {
  expect(css('.one', 'borderTopStyle')).toBe('solid');
  expect(css('.one h2', 'color')).toBe('rgb(31, 41, 51)');
});
== hint
The selector starts `.record:has(.sold)`. `border-style: dashed;` changes only the line's style.
== hint
The title needs the selector `.record:has(.sold) h2`, or a nested `h2` rule.
== why
The HTML already says which record is sold, by containing the tag. The CSS can now read that, and nobody has to add a second class to the card.
@end

## Ask how wide the space is

Back to the two cards. A **container query** asks about the width of a box around the element, instead of the screen.

@anatomy css Mark the space, then ask about it
.slot { container-type: inline-size; }
@container (min-width: 24rem) {
  .record { grid-template-columns: 8rem 1fr; } }
== part container-type: inline-size; :: Mark it | This box's width can now be asked about.
== part @container :: Container query | Like `@media`, but about the nearest marked box around the element.
== part (min-width: 24rem) :: Condition | True when that box is at least 24rem wide.
@end

@pic Who asks whom
<svg viewBox="0 0 440 200">
  <rect class="mark" x="20" y="14" width="400" height="170" rx="10"/>
  <text class="code start" x="36" y="42">.slot  (marked)</text>
  <rect class="main" x="70" y="70" width="300" height="90" rx="8"/>
  <text class="code" x="220" y="100">.record</text>
  <text x="220" y="132">"How wide is my slot?"</text>
</svg>
== alt
The record sits inside a marked slot. The record's rules ask how wide the slot is.
@end

@word ~container query, container queries, query, queries :: CSS that applies when a box around the element is a certain width, written with `@container`.

### The box can't ask about itself

A container query looks **upward**, at boxes around the element. So mark the wrapper, not the card. And a marked box takes its width from outside, never from what's inside it, so mark a column or a full-width block.

@web html One card, two places
Each `.record` sits in a `.slot`. When the slot is at least `24rem` wide, put the cover beside the words with two grid columns, `8rem 1fr`.
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Needle and Groove</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <div class="page">
      <div class="slot wide"><article class="record"><div class="cover"></div><h2>Kind of Blue</h2></article></div>
      <div class="slot side"><article class="record"><div class="cover"></div><h2>Blue Train</h2></article></div>
    </div>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 16px; }
.page { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
.record { display: grid; gap: 12px; border: 1px solid #c9d3df; border-radius: 10px; padding: 12px; }
.cover { height: 6rem; border-radius: 8px; background-color: #cfdcee; }
h2 { margin: 0; font-size: 1.1rem; }
== solve style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 16px; }
.page { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
.slot { container-type: inline-size; }
.record { display: grid; gap: 12px; border: 1px solid #c9d3df; border-radius: 10px; padding: 12px; }
.cover { height: 6rem; border-radius: 8px; background-color: #cfdcee; }
h2 { margin: 0; font-size: 1.1rem; }
@container (min-width: 24rem) {
  .record { grid-template-columns: 8rem 1fr; }
}
== wrong style.css | a media query, so the narrow card gets two columns too
.page { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
.record { display: grid; gap: 12px; padding: 12px; }
@media (min-width: 24rem) {
  .record { grid-template-columns: 8rem 1fr; }
}
== wrong style.css | the card is marked, so there's no marked box around it to ask
.page { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
.record { container-type: inline-size; display: grid; gap: 12px; padding: 12px; }
@container (min-width: 24rem) {
  .record { grid-template-columns: 8rem 1fr; }
}
== tests
const size = async (w) => { await viewport(w); await waitFor(() => expect(window.innerWidth).toBe(w)); };
const beside = (slot) => rect(`${slot} h2`).left >= rect(`${slot} .cover`).right;
test('in the wide column the cover sits beside the title', async () => {
  await size(1000);
  expect(beside('.wide')).toBe(true);
});
test('in the side column, on the same screen, it stays above', async () => {
  await size(1000);
  expect(beside('.side')).toBe(false);
});
test('when the wide column gets narrow, it stacks too', async () => {
  await size(400);
  expect(beside('.wide')).toBe(false);
});
== hint
`.slot { container-type: inline-size; }` marks both wrappers.
== hint
Then `@container (min-width: 24rem) { .record { grid-template-columns: 8rem 1fr; } }`
== why
The card is written once and fits wherever you put it. Nobody has to know which column it's in.
@end

## A note that opens on top

The shop wants a "Grading" button that shows what "very good" means. A **popover** is a box that stays hidden until a button opens it, then sits above the rest of the page. It needs no script.

@anatomy html A button and its popover
<button popovertarget="grading">Grading</button>
<div id="grading" popover>Very good: light marks, plays well.</div>
== part popovertarget="grading" :: Which one | The `id` of the popover this button opens and closes.
== part popover :: Popover | Hides the box until it's opened.
@end

The reader can close it with the Escape key, or by clicking somewhere else.

@word popover, popovers :: A box that opens above the page from a button and closes with Escape or a click outside.

@web html Explain the grades
Add a button that says "Grading" and a popover that holds the text "Very good: light marks, plays well."
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Needle and Groove</title>
  </head>
  <body>
    <h1>Kind of Blue</h1>
    <p>Condition: very good.</p>
  </body>
</html>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Needle and Groove</title>
  </head>
  <body>
    <h1>Kind of Blue</h1>
    <p>Condition: very good.</p>
    <button popovertarget="grading">Grading</button>
    <div id="grading" popover>Very good: light marks, plays well.</div>
  </body>
</html>
== wrong index.html | the names don't match, so the button opens nothing
<button popovertarget="grade">Grading</button>
<div id="grading" popover>Very good: light marks, plays well.</div>
== wrong index.html | a plain div that shows all the time
<button popovertarget="grading">Grading</button>
<div id="grading">Very good: light marks, plays well.</div>
== tests
const box = () => [...document.querySelectorAll('[popover]')].find((e) => /light marks/i.test(e.textContent));
test('the explanation is hidden at first', () => {
  expect(box(), 'The box with the text needs the popover attribute').toBeTruthy();
  expect(box()).not.toBeVisible();
});
test('the Grading button opens it', async () => {
  await user.click(screen.getByRole('button', { name: /grading/i }));
  expect(box()).toBeVisible();
});
test('Escape closes it again', async () => {
  await user.click(screen.getByRole('button', { name: /grading/i }));
  await user.keyboard('{Escape}');
  expect(box()).not.toBeVisible();
});
== hint
Two elements: a `button` with `popovertarget`, and a `div` with `id` and `popover`.
== hint
The two names must be the same: `popovertarget="grading"` and `id="grading"`.
== why
The browser does the opening, the closing, the Escape key and the layering. Each of those used to be code somebody had to write and test.
@end

## Can your visitors use it?

New features reach browsers one at a time. Before you rely on one, look up its page on MDN, the web's handbook. Near the top is a label called **Baseline**.

@pic What the Baseline label tells you
<svg viewBox="0 0 460 170">
  <rect class="bad" x="10" y="30" width="136" height="60" rx="10"/>
  <text x="78" y="56">Limited</text>
  <text x="78" y="78">availability</text>
  <rect class="mark" x="162" y="30" width="136" height="60" rx="10"/>
  <text x="230" y="56">Newly</text>
  <text x="230" y="78">available</text>
  <rect class="good" x="314" y="30" width="136" height="60" rx="10"/>
  <text x="382" y="56">Widely</text>
  <text x="382" y="78">available</text>
  <text class="soft" x="78" y="118">some browsers</text>
  <text class="soft" x="230" y="118">all the main</text>
  <text class="soft" x="230" y="142">browsers</text>
  <text class="soft" x="382" y="118">all, for</text>
  <text class="soft" x="382" y="142">30 months</text>
</svg>
== alt
Three stages from left to right. Limited: only some browsers. Newly available: all the main ones. Widely available: all of them for 30 months.
@end

"Widely available" is safe for most sites. With anything newer, check that the page still works where the feature is missing.

@word Baseline :: A label that says how widely a web feature is supported across the main browsers.

One more to look up when you need it: `subgrid`. It lets the rows inside several cards line up with each other, by sharing the outer grid's lines.

@sort What would you do with each feature?
== buckets
Use it freely
Check what happens without it
== items
1 A feature marked Widely available, used for the page's layout | It has worked in the main browsers for years.
2 A feature marked Limited availability, used to hide the menu button | Some visitors would have no menu.
2 A feature marked Newly available, on a site whose visitors keep old phones | Old browsers don't have it, however new the label.
1 A feature marked Widely available, used to add a hover colour | Long supported, and only decoration.
== why
Ask two things: how long it's been supported, and what breaks without it.
@end

@ask
? Should I rewrite old CSS to use these?
No. Use them in new work and when you're already changing a rule. Working CSS that everyone on the team understands is fine.
? Do nested rules change which rule wins?
They follow the usual order of specificity. `.record h2` and a nested `h2` inside `.record` weigh the same.
@end

@card What does <code>.record:has(.sale)</code> select? :: Each element with class record that has something with class sale inside it.
@card What's the difference between a media query and a container query? :: A media query asks about the screen. A container query asks about a marked box around the element.
@card What two attributes make a popover work? :: <code>popovertarget="x"</code> on the button, and <code>popover</code> with <code>id="x"</code> on the box.
@card What does Baseline "Widely available" mean? :: All the main browsers have supported the feature for at least 30 months.
