---
title: What belongs together
goal: Group with space, likeness, regions and lines, using as few boxes as possible.
min: 30
needs: ux/hierarchy
---
@quiz How many things do you see?

```
●●    ●●    ●●    ●●
```

- Eight dots | There are eight, but that probably isn't what you saw first.
+ Four pairs | Right. Nobody told you they were pairs. Closeness did.
- One row | It is a row, and most eyes split it up before noticing that.
@end

Eyes group things before anyone reads them. Early in the 20th century, the **Gestalt** psychologists (Max Wertheimer among them) described how the visual system arranges parts into wholes, and later researchers added to the list.

@rule The habits that group things
| Habit | What people see | On a screen |
|---|---|---|
| **Proximity** | close things belong together | a price next to its product |
| **Similarity** | things that look alike are the same kind | all links in one style |
| **Common region** | things inside one border or background are a set | a tinted address panel |
| **Uniform connectedness** | things joined by a line or shape are related | steps on a progress line |
| **Continuity** | the eye follows a line or curve | items along one edge read as a column |
| **Closure** | gaps in a shape are filled in | a row cut off at the screen edge reads as "there's more" |
| **Figure and ground** | one thing is in front, the rest behind | a dialog over a dimmed page |
| **Prägnanz** | we see the simplest form that fits | eight dots in pairs read as four things, not eight |
@end

@why Why eyes do this before reading
A scene reaches the eye as thousands of patches of light. Before anything can be named, the system has to decide which patches belong to the same thing. Closeness, likeness and a shared outline are good clues in the physical world, so the brain uses them without asking. A screen gets judged by the same clues, whether you meant them or not.
@end

@sort Which habit is each screen relying on?
== buckets
Proximity
Similarity
Common region
Continuity
== items
1 A price printed right under its product name, far from the next product | Distance alone pairs them.
2 Every clickable word in the same underlined blue | You learn one look and recognise it everywhere.
3 A tinted panel holding the delivery address and its "Edit" link | The background fences them in.
4 Order progress drawn as dots along a line: paid, packed, sent | Your eye follows the line from step to step.
2 All "Delete" buttons drawn the same red way | Same look, same kind of action.
== why
Similarity works against you too. If a heading is blue like your links, people will try to click it.
@end

## When two habits disagree

Spacing says one thing and a box says another. Try it.

@demo html Closeness against boxes and lines
The dots are spaced in pairs. Tick one box at a time and notice which grouping your eye picks now.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <p><label><input type="checkbox" id="boxes"> Boxes across the pairs</label><br>
  <label><input type="checkbox" id="lines"> Lines across the pairs</label><br>
  <label><input type="checkbox" id="alike"> Colour across the pairs</label></p>
  <svg viewBox="0 0 320 60" width="320" height="60" role="img" aria-label="Eight dots spaced in pairs">
    <g class="boxes" fill="none" stroke="#1f2933">
      <rect x="32" y="16" width="80" height="28" rx="6"/><rect x="112" y="16" width="80" height="28" rx="6"/><rect x="192" y="16" width="80" height="28" rx="6"/>
    </g>
    <g class="lines" stroke="#1f2933" stroke-width="4">
      <line x1="44" y1="30" x2="100" y2="30"/><line x1="124" y1="30" x2="180" y2="30"/><line x1="204" y1="30" x2="260" y2="30"/>
    </g>
    <g fill="#556070">
      <circle cx="20" cy="30" r="8"/><circle class="a" cx="44" cy="30" r="8"/><circle class="a" cx="100" cy="30" r="8"/><circle class="b" cx="124" cy="30" r="8"/>
      <circle class="b" cx="180" cy="30" r="8"/><circle class="a" cx="204" cy="30" r="8"/><circle class="a" cx="260" cy="30" r="8"/><circle cx="284" cy="30" r="8"/>
    </g>
  </svg>
</body>
</html>
== file style.css
body { font: 14px/1.8 system-ui, sans-serif; color: #1f2933; padding: 16px; }
.boxes, .lines { display: none; }
body:has(#boxes:checked) .boxes { display: inline; }
body:has(#lines:checked) .lines { display: inline; }
body:has(#alike:checked) .a { fill: #d32f2f; }
body:has(#alike:checked) .b { fill: #1f5fbf; }
== tests
test('each box adds its own cue', async () => {
  expect(css('.boxes', 'display')).toBe('none');
  await user.click(screen.getByLabelText('Boxes across the pairs'));
  expect(css('.boxes', 'display')).not.toBe('none');
  await user.click(screen.getByLabelText('Lines across the pairs'));
  expect(css('.lines', 'display')).not.toBe('none');
  await user.click(screen.getByLabelText('Colour across the pairs'));
  expect(css('.a', 'fill')).toBe('rgb(211, 47, 47)');
});
== why
A shared box or a joining line usually beats distance. So a box or line in the wrong place does real damage, because your careful spacing loses to it.
@end

## Use the lightest tool that works

Each extra border or background is one more thing to look at. Box every field and every row, and the lines compete with the words. Reach for these in order, and stop as soon as the groups are clear:

1. **Space**: closer inside a group, further between groups.
2. **Alignment**: a shared left edge ties a column together.
3. **A background tint**, for a group that needs to stand apart.
4. **A line**, for long rows that are hard to follow.
5. **A card**, a box with its own edge, for something self-contained.

A card earns its box when it stands on its own, repeats (products, rooms, posts) and often can be tapped as a whole. Avoid cards inside cards, since each new edge asks the reader to work out which level they're on.

@walk text A settings page, regrouped
== step
| row Page: [card: Name] [card: Email] [card: Password] [card: Email alerts] [card: Text alerts] [card: Delete account]
Six cards, all alike. Similarity says they're six equal things, and nothing says which belong together.
== step
| row Kinds: account (name, email, password) | alerts (email, text) | danger (delete)
Name the real groups before drawing anything.
== step
| row Page: Name Email Password ··· Email alerts Text alerts ··· Delete account
| ask: Which tool comes first to show the three groups? :: space | a card around each group | a line under every field
Remove the cards. Put small gaps inside each group and large gaps between groups.
== step
| row Page: ACCOUNT Name Email Password ··· ALERTS Email Text ··· Delete account
Give the groups headings. Now "Email" under Alerts can't be mistaken for your email address.
== step
| row Page: ACCOUNT ... ··· ALERTS ... ··· [tint: Delete account]
The one group that must stand apart gets a tint. One tinted area on a calm page is noticed.
@end

@studio Group these settings without boxes
A salon's staff choose which alerts they get. Each tick box sits in its own card. Replace the cards and the line with **two named groups**, one for email and one for text messages, with shorter labels inside.
== start
main width=form gap=2 padding=5
  heading "Alerts" level=1
  article
    choice "Email: new bookings"
  article
    choice "Email: cancellations"
  divider
  article
    choice "Text: new bookings"
  article
    choice "Text: cancellations"
  button "Save"
== solution
main width=form gap=6 padding=5
  heading "Alerts" level=1
  section gap=2
    heading "Email" level=2 size=3
    choice "New bookings"
    choice "Cancellations"
  section gap=2
    heading "Text message" level=2 size=3
    choice "New bookings"
    choice "Cancellations"
  button "Save"
== tests
test('there are no cards or dividing lines', () => {
  expect($$('article, hr')).toHaveLength(0);
});
test('two headed groups hold two tick boxes each', () => {
  const heads = $$('h2');
  expect(heads).toHaveLength(2);
  for (const h of heads) expect(h.parentElement.querySelectorAll('input[type="checkbox"]')).toHaveLength(2);
});
test('the groups are further apart than the boxes inside them', () => {
  const [a, b] = $$('h2').map((h) => h.parentElement);
  const rows = a.querySelectorAll('label');
  const inside = rect(rows[1]).top - rect(rows[0]).bottom;
  expect(inside).toBeLessThanOrEqual(12);
  expect(rect(b).top - rect(a).bottom).toBeGreaterThanOrEqual(Math.max(24, inside * 2));
});
== hint
Add two **Sections**, each with a level 2 heading. Drag the tick boxes into them, then delete the empty cards and the divider.
== hint
Give each section a small gap, such as 8, and Main a large one, such as 32.
== why
"Email" and "Text message" are now said once each instead of on every line. The space between the groups does the divider's job.
@end

## Depth means "above"

A shadow says that something floats over the page: a menu, a dialog, a toast (a brief message that pops up and leaves). Content that's part of the page needs no shadow. If every card has one, a real menu has no way to look different.

@quiz A dashboard gives every panel a large drop shadow "for a modern look". Then a drop-down menu opens and people lose it among the panels. What's the cause?
- The menu needs a brighter colour | Colour could help, but the real clash is that the menu and the panels both claim to float.
+ Shadows were spent on decoration, so they no longer signal that something is above the page | Right. Keep shadows for things that overlap the page, and group panels with space or a tint.
- The panels are too close together | Spacing affects which panels group, and doesn't decide whether a menu looks like it's on top.
@end

## Put the box where it means something

@web html Unbox a patient summary
A clinic's summary has a border around everything, so nothing stands out. Change `style.css`: no borders, groups shown by space, and a **tinted background only behind the allergy**.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
main { max-width: 26rem; }
h1 { font-size: 25px; margin: 0; }
h2 { font-size: 16px; margin: 0; padding: 8px; border-bottom: 1px solid #98a2b3; }
p { margin: 0; padding: 8px; border-bottom: 1px solid #98a2b3; }
section { border: 1px solid #98a2b3; margin-top: 8px; padding: 8px; }
.allergy { }
== lock index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <main>
    <h1>Tariq Aziz</h1>
    <section>
      <h2>Contact</h2>
      <p>07700 900482</p>
      <p>tariq@example.com</p>
    </section>
    <section>
      <h2>Next visit</h2>
      <p>Wednesday 13 January, 09:20</p>
      <p>Dr Mensah, room 4</p>
    </section>
    <section class="allergy">
      <h2>Allergy</h2>
      <p>Penicillin</p>
    </section>
  </main>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
main { max-width: 26rem; }
h1 { font-size: 25px; margin: 0; }
h2 { font-size: 16px; margin: 0 0 4px; }
p { margin: 0; }
section { margin-top: 32px; }
.allergy { background: #fce9e6; padding: 12px 16px; border-radius: 8px; }
== wrong style.css | removing the borders without opening up space between the groups
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
main { max-width: 26rem; }
h1 { font-size: 25px; margin: 0; }
h2 { font-size: 16px; margin: 0; padding: 4px 0; }
p { margin: 0; padding: 4px 0; }
section { margin-top: 0; }
.allergy { background: #fce9e6; }
== goal
== tests
const widths = (el) => ['Top', 'Right', 'Bottom', 'Left'].map((s) => (css(el, 'border' + s + 'Style') === 'none' ? 0 : parseFloat(css(el, 'border' + s + 'Width'))));
const clear = 'rgba(0, 0, 0, 0)';
test('no borders are left', () => {
  for (const el of $$('section, h2, p')) expect(widths(el)).toEqual([0, 0, 0, 0]);
});
test('groups are at least twice as far apart as their lines', () => {
  const [a, b] = $$('section');
  const lines = a.querySelectorAll('p');
  const inside = Math.max(4, rect(lines[1]).top - rect(lines[0]).bottom);
  const between = rect(b.querySelector('h2')).top - rect(lines[1]).bottom;
  expect(between).toBeGreaterThanOrEqual(Math.max(24, inside * 2));
});
test('only the allergy has a tinted background', () => {
  const [a, b, c] = $$('section');
  expect(css(c, 'backgroundColor')).not.toBe(clear);
  expect(css(c, 'backgroundColor')).not.toBe('rgb(255, 255, 255)');
  expect(css(a, 'backgroundColor')).toBe(clear);
  expect(css(b, 'backgroundColor')).toBe(clear);
});
test('the text does not touch the edge of the tint', () => {
  expect(rect('.allergy h2').left - rect('.allergy').left).toBeGreaterThanOrEqual(8);
});
== hint
Delete every `border` line. Then give `section` a top margin of about 32px and take the padding off the lines.
== hint
`.allergy` needs a pale `background` and some `padding`.
== why
One tinted area on a calm page is noticed at once. When everything had a box, the allergy was one box among many.
@end

@inspect Who does this label belong to?
A ferry booking form. Its grouping sends people to the wrong box. Click three problems.
== html
<main>
  <h3>Who is travelling?</h3>
  <p class="l l1">Full name</p>
  <input class="i i1">
  <p class="l l2">Phone</p>
  <input class="i i2">
  <p class="note">We only call if a sailing is cancelled.</p>
  <h3 class="h2">Vehicle</h3>
  <p class="l l3">Registration</p>
  <input class="i i3">
  <p class="row"><button class="go">Continue</button><button class="del">Delete booking</button></p>
</main>
== css
:host { font: 15px/1.4 system-ui, sans-serif; color: #1f2933; }
main { padding: 18px; max-width: 20rem; }
h3 { margin: 0 0 8px; font-size: 17px; }
.l { margin: 0; }
.i { display: block; width: 100%; box-sizing: border-box; height: 38px; border: 1px solid #868d97; border-radius: 6px; }
.l1 { margin-bottom: 4px; }
.l2 { margin: 2px 0 20px; }
.note { margin: 24px 0 6px; font-size: 13px; color: #556070; }
.h2 { margin-top: 0; }
.l3 { margin-bottom: 4px; }
.row { display: flex; gap: 4px; margin: 20px 0 0; }
button { font: inherit; font-weight: 600; padding: 10px 16px; border-radius: 8px; border: 0; background: #233147; color: white; }
== issues
.l2 :: A label that sits with the wrong field | "Phone" is 2px under the name box and 20px above its own. Put 4px between a label and its field, and more between fields.
.note :: A note that drifted to the next group | It explains the phone number but sits closer to "Vehicle". Move it up under its field.
.del :: A destructive button that looks like its neighbour | Same colour, same shape and 4px away from "Continue". Make it quiet and move it well apart.
== why
No word is wrong here. Distance and likeness said things the designer didn't mean.
@end

@quiz A list of 12 help topics must be in an order. The two used most are "Reset password" and "Cancel order". Where should they go?
+ One first and one last | Right. People tend to remember the first and last items in a list best, which is called the **serial position effect**.
- Both in the middle, where the eye rests | The middle is what people recall least.
- In alphabetical order, so no item gets a special place | Alphabetical helps when people know the exact name. Here they may not, and the two common ones would be buried.
@end

## Put it together

This task uses the last four lessons: real parts, one main action, a clear order and groups made with space.

@web html Redo a cluttered event page
Fix both files. Keep **one** `<h1>` for the event, make the other group titles `<h2>`, and put each of the three groups (When, Where, Bring) in its own `<section>`. Remove every `border`. Make the space between groups at least twice the space between lines inside a group, using `margin`. Only the ticket button is filled (`background`). The other two buttons get a white background.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <main>
    <div class="box"><h1>Harbour night market</h1></div>
    <div class="box"><h1>When</h1><p>Friday 15 January</p><p>18:00 to 23:00</p></div>
    <div class="box"><h1>Where</h1><p>Pier 4, by the old crane</p><p>Bus 7 to Harbour Gate</p></div>
    <div class="box"><h1>Bring</h1><p>A bag for shopping</p><p>Some cash</p></div>
    <div class="box"><button>Get a free ticket</button> <button>Share</button> <button>Print</button></div>
  </main>
</body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
main { max-width: 24rem; }
h1 { font-size: 20px; margin: 0; }
p { margin: 0; }
.box { border: 1px solid #98a2b3; padding: 8px; margin-bottom: 8px; }
button { font: inherit; padding: 10px 16px; border: 1px solid #1f5fbf; border-radius: 8px; background: #1f5fbf; color: white; }
== solve index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <main>
    <h1>Harbour night market</h1>
    <section><h2>When</h2><p>Friday 15 January</p><p>18:00 to 23:00</p></section>
    <section><h2>Where</h2><p>Pier 4, by the old crane</p><p>Bus 7 to Harbour Gate</p></section>
    <section><h2>Bring</h2><p>A bag for shopping</p><p>Some cash</p></section>
    <div class="actions"><button>Get a free ticket</button> <button class="second">Share</button> <button class="second">Print</button></div>
  </main>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
main { max-width: 24rem; }
h1 { font-size: 31px; line-height: 1.2; margin: 0; }
h2 { font-size: 16px; margin: 0; }
p { margin: 0; }
section { margin-top: 32px; }
.actions { margin-top: 32px; }
button { font: inherit; padding: 10px 16px; border: 1px solid #1f5fbf; border-radius: 8px; background: #1f5fbf; color: white; }
.second { background: white; color: #1f5fbf; border: 0; }
== wrong style.css | fixing the headings and buttons but leaving the groups as close as their lines
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
main { max-width: 24rem; }
h1 { font-size: 31px; line-height: 1.2; margin: 0; }
h2 { font-size: 16px; margin: 0; }
p { margin: 0; }
section { margin-top: 0; }
.actions { margin-top: 32px; }
button { font: inherit; padding: 10px 16px; border: 1px solid #1f5fbf; border-radius: 8px; background: #1f5fbf; color: white; }
.second { background: white; color: #1f5fbf; border: 0; }
== wrong style.css | leaving all three buttons filled
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 24px; }
main { max-width: 24rem; }
h1 { font-size: 31px; line-height: 1.2; margin: 0; }
h2 { font-size: 16px; margin: 0; }
p { margin: 0; }
section { margin-top: 32px; }
.actions { margin-top: 32px; }
button { font: inherit; padding: 10px 16px; border: 0; border-radius: 8px; background: #1f5fbf; color: white; }
== tests
const filled = (el) => {
  const [r, g, b, a = 1] = css(el, 'backgroundColor').match(/[\d.]+/g).map(Number);
  return a > 0 && (r + g + b) / 3 < 200;
};
test('one h1, and it is the largest heading', () => {
  expect($$('h1')).toHaveLength(1);
  const top = parseFloat(css('h1', 'fontSize'));
  for (const h of $$('h2')) expect(top).toBeGreaterThan(parseFloat(css(h, 'fontSize')));
});
test('three sections, each with its own h2', () => {
  expect($$('section')).toHaveLength(3);
  for (const s of $$('section')) expect(s.querySelectorAll('h2')).toHaveLength(1);
});
test('no borders around the groups', () => {
  for (const el of $$('main section, main div, main h1, main h2, main p')) {
    for (const side of ['Top', 'Bottom', 'Left', 'Right']) {
      const width = css(el, 'border' + side + 'Style') === 'none' ? 0 : parseFloat(css(el, 'border' + side + 'Width'));
      expect(width).toBe(0);
    }
  }
});
test('groups are at least twice as far apart as the lines inside them', () => {
  const [a, b] = $$('section');
  const lines = a.querySelectorAll('p');
  const inside = Math.max(4, rect(lines[1]).top - rect(lines[0]).bottom);
  const between = rect(b.querySelector('h2')).top - rect(lines[lines.length - 1]).bottom;
  expect(between).toBeGreaterThanOrEqual(Math.max(24, inside * 2));
});
test('only the ticket button is filled', () => {
  expect(filled(screen.getByRole('button', { name: /ticket/i }))).toBe(true);
  expect(filled(screen.getByRole('button', { name: /share/i }))).toBe(false);
  expect(filled(screen.getByRole('button', { name: /print/i }))).toBe(false);
});
== hint
Change the HTML first: one `h1`, three `section`s with an `h2` each, and no `box` class.
== hint
Give `section` a `margin-top` of about 32px and keep the lines at margin 0. Add a class such as `second` to two buttons.
== why
You did four jobs in order: structure, rank, grouping and action. That order works on most screens, because each step depends on the one before.
@end

@ask
? When is a card the right choice?
When the thing inside stands alone and repeats, such as products or rooms, especially if the whole card can be tapped. A card around a single paragraph rarely adds anything.
? Do I need lines between rows of a list?
Sometimes. Long rows with several columns are easier to follow with thin, pale lines. Short, well spaced items usually aren't.
? Which habit wins when they disagree?
A shared region or a connecting line usually beats distance. There's no fixed table for every pair, so look at it, squint and ask someone what goes with what.
@end

@card Name five grouping habits. :: Proximity, similarity, common region, uniform connectedness and continuity (also closure, figure and ground, Prägnanz).
@card What should you try before adding a border? :: Space, then alignment, then a tint.
@card What does a shadow say? :: That something is above the page, such as a menu or dialog.
