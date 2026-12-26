---
title: "Figma: frames and auto layout"
goal: Build a card in Figma that keeps its shape when the text or the width changes, and read it as CSS.
min: 30
needs: ux/space, ux/layout-grids
---
Open [figma.com](https://www.figma.com) in another tab and make a free account. You'll go back and forth. This page explains and checks, Figma is where you draw.

The free plan is enough for this whole course. In December 2026 it gives you as many **drafts** as you like, plus three design files in a shared folder. What it lacks is mostly for teams: shared libraries and the developer view.

@quiz You draw a button in Figma: a rectangle, and the word "Save" on top. The client changes the word to "Save and send to the kitchen". What happens?
+ The words run out over both ends of the rectangle. | Right. Two loose shapes know nothing about each other. You'd have to widen the rectangle by hand, in every copy.
- The rectangle grows with the words. | It would if you had told Figma that one belongs around the other. That's what this lesson is about.
- Figma makes the text smaller. | It never does that by itself, and you wouldn't want it to. The button would be the only one with tiny letters.
@end

## A frame is a box with rules

A **frame** is a box that holds other things. Press `F`, then draw one, or choose a phone or desktop size on the right. A screen is a frame. A card inside it is a frame too, and so is a button. Frames inside frames work like elements inside elements on a web page.

**Auto layout** gives a frame rules for arranging what's inside. Select something and press `Shift` + `A`. From then on you don't push things to a position. You say how they relate, and Figma works out the positions.

@rule What an auto layout frame decides
1. **Flow**: do the children stand in a row, in a column or in a grid? Rows and columns can also wrap onto a new line.
2. **Gap**: the space between the children, one number for all of them. Set it to **Auto** and they spread out to the ends.
3. **Padding**: the space between the edge and the contents.
4. **Alignment**: where the children sit when there's room left over.
5. **Size**: each frame and each child has a width and a height that is **Hug**, **Fill** or **Fixed**.
@end

The last one is where everybody gets stuck, so take it slowly.

@rule Hug, fill, fixed
- **Hug**: as big as what's inside, plus the padding. Only for auto layout frames and text. A button hugs its label.
- **Fill**: takes all the room the parent has left. Only for children of an auto layout frame. A search field fills the row.
- **Fixed**: stays at the number you typed. An avatar is 48 by 48, whatever happens around it.

A parent can't hug a child that fills. "Be as small as your contents" and "be as big as your parent" would each wait for the other. Figma settles it: the moment a child fills, the parent stops hugging in that direction.
@end

@demo html Try the settings
The dashed box is an auto layout frame with a photo, a text and a button. Turn on the long name first. Then change how the text is sized.
== file index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <div class="stage"><div id="frame"><span id="photo"></span><p id="text"></p><button>Call</button></div></div>
  <form>
    <fieldset><legend>Flow</legend><label><input type="radio" name="flow" value="row" checked> Row</label><label><input type="radio" name="flow" value="column"> Column</label></fieldset>
    <fieldset><legend>Frame width</legend><label><input type="radio" name="frame" value="hug" checked> Hug</label><label><input type="radio" name="frame" value="fixed"> Fixed 300</label></fieldset>
    <fieldset><legend>Text width</legend><label><input type="radio" name="text" value="hug" checked> Hug</label><label><input type="radio" name="text" value="fill"> Fill</label></fieldset>
    <label>Gap <input type="range" id="gap" min="0" max="32" value="12"></label>
    <label>Padding <input type="range" id="pad" min="0" max="32" value="16"></label>
    <label><input type="checkbox" id="long"> Long name</label>
  </form>
  <p id="note" role="status"></p>
  <pre id="css"></pre>
  <script src="app.js"></script>
</body>
</html>
== file app.js
const byId = (id) => document.getElementById(id);
const pick = (name) => document.querySelector(`[name=${name}]:checked`).value;

function draw() {
  const row = pick('flow') === 'row', fill = pick('text') === 'fill';
  let note = '';
  if (fill && pick('frame') === 'hug') {
    document.querySelector('[name=frame][value=fixed]').checked = true;
    note = 'The text fills now, so the frame stopped hugging.';
  }
  const width = pick('frame') === 'hug' ? 'max-content' : '300px';
  const frame = { display: 'flex', flexDirection: pick('flow'), alignItems: row ? 'center' : 'flex-start', gap: `${byId('gap').value}px`, padding: `${byId('pad').value}px`, width };
  Object.assign(byId('frame').style, frame);
  Object.assign(byId('text').style, { flex: row && fill ? '1 1 0' : '0 0 auto', alignSelf: !row && fill ? 'stretch' : 'auto', whiteSpace: fill ? 'normal' : 'nowrap' });
  byId('text').textContent = byId('long').checked ? 'Konstantina Papadopoulou-Whitfield' : 'Ada Moss';
  byId('note').textContent = note;
  byId('css').textContent = `.frame {\n  display: flex;\n  flex-direction: ${pick('flow')};\n  gap: ${frame.gap};\n  padding: ${frame.padding};\n  width: ${width};\n}\n.text { ${fill ? (row ? 'flex: 1' : 'align-self: stretch') : 'flex: none'} }`;
}
document.querySelector('form').addEventListener('input', draw);
draw();
== file style.css
* { box-sizing: border-box; }
body { font: 15px/1.5 system-ui, sans-serif; margin: 0; padding: 16px; color: #1b2430; }
.stage { min-height: 150px; padding: 12px; background: #eef1f5; border-radius: 10px; overflow: hidden; }
#frame { background: white; border: 1.5px dashed #7a63d8; border-radius: 10px; }
#photo { width: 44px; height: 44px; border-radius: 50%; background: #a9bfd8; flex: none; }
#text { margin: 0; font-weight: 600; background: #efeafc; }
button { font: inherit; padding: 6px 14px; border: 0; border-radius: 8px; background: #3f2fa3; color: white; flex: none; }
form { display: flex; flex-wrap: wrap; gap: 8px 20px; margin: 14px 0; align-items: center; }
fieldset { border: 0; padding: 0; margin: 0; display: flex; gap: 10px; }
legend { font-weight: 600; float: left; margin-right: 10px; }
label { display: inline-flex; gap: 6px; align-items: center; }
#note { min-height: 1.5em; margin: 0; }
pre { background: #1b2430; color: #e8edf4; padding: 12px; border-radius: 8px; overflow: auto; margin: 8px 0 0; }
== tests
const choose = async (name, value) => user.click($(`[name=${name}][value=${value}]`));
test('a hugging text runs out of a fixed frame', async () => {
  await user.click($('#long'));
  await choose('frame', 'fixed');
  expect(rect('button').right).toBeGreaterThan(rect('#frame').right);
});
test('a filling text wraps and keeps the button inside', async () => {
  await user.click($('#long'));
  await choose('text', 'fill');
  expect(rect('button').right).toBeLessThanOrEqual(rect('#frame').right);
  expect(rect('#text').height).toBeGreaterThan(30);
});
test('filling ends hugging', async () => {
  await choose('text', 'fill');
  expect($('[name=frame][value=fixed]')).toBeChecked();
});
== why
With **hug** on the text and a fixed frame, the long name pushes the button out through the wall. With **fill**, the text takes what's left and wraps. That's the most useful combination there is: fixed photo, filling text, hugging button.
@end

@sort What should its width be?
== buckets
Hug
Fill
Fixed
== items
1 A button in a toolbar | As wide as its label and padding, so every language fits.
2 The message field in a chat, next to a send button | It takes all the room the button leaves.
3 A profile picture | A face shouldn't get wider because the window did.
2 The cards inside a phone screen | They follow the screen, so one drawing works for narrow and wide phones.
1 A small tag that says "New" | It fits its word.
3 A menu at the side of a desktop app | It stays the same while the page beside it fills the rest.
2 A heading above a list | It should wrap at the edge of the column, so it needs to know where that edge is.
== why
Ask what should happen when the words double. If the box should grow, hug. If the words should wrap, fill. If neither may change it, fixed.
@end

## Build it once, slowly

@walk text A contact card in Figma, step by step
Do each step in Figma before you go to the next one.
== step
| row Layers: Contact card
Press `F` and draw a frame about 340 wide. Name it "Contact card" by double-clicking its name in the list on the left. Names matter: in a week you'll have two hundred layers.
== step
| row Layers: Contact card > Photo | Name | Role | Button
Inside it, draw a circle of 48 (`O`, hold `Shift`). Type two texts (`T`): "Ada Moss" and "Beekeeper". Draw a small frame with the text "Call" in it.
== step
| row Layers: Contact card > Photo | Name | Role | Button
| Button = auto layout, padding 8 and 16, hug and hug
Select the button's frame and press `Shift` + `A`. Set the padding to 16 at the sides and 8 above and below. Change "Call" to "Call the office": the button grows.
== step
| row Layers: Contact card > Photo | Text (Name, Role) | Button
| Text = column, gap 2
| ask: Why put name and role into a frame of their own? :: They belong together and need a smaller gap than the rest | Figma allows only three children | So they can have a background
Select the two texts and press `Shift` + `A`. One gap per frame is the rule, so every different gap needs its own frame. That's also how you'd nest elements in HTML.
== step
| Contact card = row, gap 16, padding 16, width fixed 340
Select the card's frame and press `Shift` + `A` again. The three parts stand in a row, all centred.
== step
| Text = fill
| ask: Where does the button go when the text is set to fill? :: To the right edge | Under the text | It stays where it was
The text takes all the room that's left, so it pushes the button to the end. Now change the name to something very long. It wraps, and nothing else breaks.
== step
| Contact card = height hug
Set the card's height to hug. With a two-line name it grows. Drag its right edge: at 280 and at 500 it still looks right. One drawing, every width.
@end

@why Why it's worth the trouble
Dragging boxes is quicker for one picture. But a design is never one picture. It's the same card with a short name, a long name, a missing role, in German, on a wide screen. With auto layout you change the words and look. Without it, you move forty boxes for each case, so you stop trying the cases, and the first person with a long name finds the problem for you.

It's also the way browsers think. A row, a gap, a padding and "take the rest" exist in CSS under nearly the same names, so what you've drawn can be built the way you drew it.
@end

## Say it in CSS

| In Figma | In CSS |
|---|---|
| Row or column | `display: flex` with `flex-direction: row` or `column` |
| Gap 16 | `gap: 16px` |
| Gap Auto | `justify-content: space-between` |
| Padding 16 | `padding: 16px` |
| Fill | `flex: 1` along the row, `align-self: stretch` across it |
| Hug | `flex: none`, and no width |
| Fixed 48 | `width: 48px` and `flex: none` |

One difference surprises people. In CSS, things in a row **may shrink** when it gets tight, even with a width. `flex: none` forbids it.

@web html Build the card from the drawing
The Figma file says: card is a row, gap 16, padding 16, centred. Photo fixed at 48. Text fills and wraps. Button hugs. Write it in `style.css`. The last card has a very long name, and at 260 pixels the photo has to stay round.
== file style.css
* { box-sizing: border-box; }
body { font: 16px/1.4 system-ui, sans-serif; margin: 0; padding: 16px; background: #eef1f5; color: #1b2430; }
h2, p { margin: 0; }
h2 { font-size: 17px; }
p { color: #55616f; }

.card {
  background: white;
  border-radius: 14px;
  margin-bottom: 12px;
}
.photo {
  height: 48px;
  border-radius: 50%;
  background: #a9bfd8;
}
.text {
}
button {
  font: inherit;
  padding: 8px 16px;
  border: 0;
  border-radius: 9px;
  background: #3f2fa3;
  color: white;
}
== lock index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <article class="card">
    <div class="photo"></div>
    <div class="text"><h2>Ada Moss</h2><p>Beekeeper</p></div>
    <button>Call</button>
  </article>
  <article class="card">
    <div class="photo"></div>
    <div class="text"><h2>Konstantinopoulou-Featherstonehaugh</h2><p>Lock keeper</p></div>
    <button>Call</button>
  </article>
</body>
</html>
== solve style.css
* { box-sizing: border-box; }
body { font: 16px/1.4 system-ui, sans-serif; margin: 0; padding: 16px; background: #eef1f5; color: #1b2430; }
h2, p { margin: 0; }
h2 { font-size: 17px; }
p { color: #55616f; }

.card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: white;
  border-radius: 14px;
  margin-bottom: 12px;
}
.photo {
  flex: none;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #a9bfd8;
}
.text {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
button {
  flex: none;
  font: inherit;
  padding: 8px 16px;
  border: 0;
  border-radius: 9px;
  background: #3f2fa3;
  color: white;
}
== wrong style.css | giving the photo a width and forgetting that a row may shrink it
* { box-sizing: border-box; }
body { font: 16px/1.4 system-ui, sans-serif; margin: 0; padding: 16px; background: #eef1f5; color: #1b2430; }
h2, p { margin: 0; }
h2 { font-size: 17px; }
p { color: #55616f; }
.card { display: flex; align-items: center; gap: 16px; padding: 16px; background: white; border-radius: 14px; margin-bottom: 12px; }
.photo { width: 48px; height: 48px; border-radius: 50%; background: #a9bfd8; }
.text { flex: 1; }
button { font: inherit; padding: 8px 16px; border: 0; border-radius: 9px; background: #3f2fa3; color: white; }
== goal
== tests
test('photo, text and button stand in a row with a gap of 16', () => {
  const [photo, text, button] = ['.photo', '.text', 'button'].map(rect);
  expect(Math.round(text.left - photo.right)).toBe(16);
  expect(Math.round(button.left - text.right)).toBe(16);
  expect(Math.round(photo.left - rect('.card').left)).toBe(16);
});
test('the text fills, so the button sits at the right edge', async () => {
  for (const width of [340, 600]) {
    await viewport(width);
    expect(Math.round(rect('.card').right - rect('button').right)).toBe(16);
  }
});
test('at 260 pixels the photo stays round and nothing sticks out', async () => {
  await viewport(260);
  for (const photo of $$('.photo')) {
    expect(Math.round(rect(photo).width)).toBe(48);
    expect(Math.round(rect(photo).height)).toBe(48);
  }
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(260);
});
== hint
`.card { display: flex; align-items: center; gap: 16px; padding: 16px; }` gives you the row. The photo still needs a `width`.
== hint
The long name is one word. `.text` needs `flex: 1`, permission to become narrower than its longest word (`min-width: 0`), and permission to break it (`overflow-wrap: anywhere`).
== hint
`flex: none` on the photo and the button keeps them from being squeezed.
== why
Fixed, fill and hug, once each. A drawing made with auto layout already contains these decisions, so whoever builds it can read them instead of guessing.
@end

@open Finish the contact card in Figma, then test it like a developer would. Write down what broke.
== model
At 280 wide the button stayed inside and the name wrapped to two lines. With no role, the gap under the name stayed, because I had hidden the text by making it empty. I turned the layer off instead and the card closed up. In German, "Büro anrufen" fitted because the button hugs. The photo squashed at first: I had left its width on fill.
== rubric
- Tried a narrow and a wide card
- Tried a very long name and a missing role
- Tried a longer button label
- Names a thing that broke, and the setting that fixed it
@end

@ask
? Do I have to use Figma?
For your first job, yes: 92% of the adverts we looked at name it. The ideas carry over. Penpot, which is free and open source, has flex and grid layouts too.
? Why is everything called "Frame 47"?
Because nobody renamed it. Name a frame when you make it. People who open your file judge that before they judge the design.
? Can I still place something freely?
Yes. Turn on **Ignore auto layout** for that one thing, for example a red dot on the corner of a photo. If you do it often, the layout is probably wrong.
? I hate learning shortcuts.
Four are enough at first: `F` for frame, `T` for text, `Shift` + `A` for auto layout, and `Ctrl` or `Cmd` + `D` to duplicate.
@end

@card Hug, fill, fixed: what does each mean? :: Hug is as big as the contents, fill takes the room the parent has left, fixed keeps its number.
@card Why can't a frame hug a child that fills? :: Each would get its size from the other. In Figma the parent stops hugging.
@card Which CSS stops a photo in a row from being squashed? :: `flex: none`, together with its width.
