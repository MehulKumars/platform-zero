---
title: What belongs together
goal: Use closeness, likeness, shared areas and alignment to group things, and remove the boxes you no longer need.
min: 14
needs: ux/space
---
@quiz How many things do you see?

```
●●    ●●    ●●    ●●
```

- Eight dots | There are eight, but that probably isn't what you saw first.
+ Four pairs | Right. Nobody told you they were pairs. Closeness did.
- One row | It is a row, and most eyes split it up before noticing that.
@end

Eyes group things before anyone reads them. Psychologists in the **Gestalt** school described how, about a century ago, and later researchers added to the list. Four of those habits matter in interfaces:

- **Proximity.** Things that are close seem to belong together.
- **Similarity.** Things that look alike seem to be the same kind of thing.
- **Common region.** Things inside one border or background seem to be a set.
- **Continuity.** Things arranged along a line or curve seem connected.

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

## Boxes are the expensive option

Two habits can work together, or fight. A box usually beats distance: two things close together but in different boxes look unrelated. So a box in the wrong place does real damage.

A border groups things, but it's also one more thing to look at. Box every field and every row, and the lines compete with the words. Try space first. Use a box when something really is separate, such as a warning, or a card that can be tapped as a whole.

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

@ask
? When is a card the right choice?
When the thing inside stands alone and repeats, such as products or rooms, especially if the whole card can be tapped. A card around a single paragraph rarely adds anything.
? Do I need lines between rows of a list?
Sometimes. Long rows with several columns are easier to follow with thin, pale lines. Short, well spaced items usually aren't.
@end

@card Name the four grouping habits used in interfaces. :: Proximity, similarity, common region and continuity.
@card What should you try before adding a border? :: Space: closer within the group, further between groups.
@card Why shouldn't a heading share the colour of links? :: Things that look alike are read as the same kind, so people will try to click it.
