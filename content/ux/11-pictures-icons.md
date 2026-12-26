---
title: Pictures, icons and depth
goal: Choose pictures and icons that do a job, keep words on them readable, and use shadow to show what's on top.
min: 26
needs: ux/colour, ux/hierarchy
---
Three cafés on the same street have a website. One shows a stock photo of a smiling woman with a laptop. One shows its own counter at eight in the morning, with steam and a queue. One has no picture, only an icon of a cup.

@quiz Which picture helps someone decide where to have breakfast?
- The smiling woman | She's in no café at all, and you've seen her on a bank's website. People learn to skip such pictures.
+ The real counter | It answers questions: how big it is, how busy, what's on the plates, whether you'd feel at home.
- The cup icon | It says "coffee". The word "café" had already said it.
@end

## A picture needs a job

@rule Every picture does at least one of these
1. **Show the thing**: the actual room, the actual shoe, the actual screen.
2. **Explain** something that words do badly: how it folds, where the entrance is.
3. **Set the mood** so the visitor knows at once what sort of place this is.

If you remove a picture and nothing is lost, leave it out. An empty, well spaced page looks calmer than one filled with decoration, and it loads faster.
@end

A real photo taken on a phone in good daylight beats a perfect one of somewhere else. Three things make such photos usable: stand so the light comes from the side, wipe the lens, and take one wide, one middle and one close picture of everything.

@walk text Choosing the top picture for a boat hire page
== step
| row Job: show what a day here is like
A visitor asks "is this for us?" before "what does it cost?". So the job is mood, and showing the thing.
== step
| row Shots: the logo on a boat | an empty lake at sunset | two people getting into a red boat, seen from the jetty
Three candidates. All of them are true.
== step
| row Shots: two people getting into a red boat, seen from the jetty
| ask: Why does this one win over the sunset? :: It shows the boats and what you'd do there | Sunsets are out of fashion | People must be in every picture
The sunset could be any lake. This one has the boat, the size of it, the jetty, and somebody doing what the visitor would do.
== step
| row Crop: wide screen keeps the boat right of centre | phone keeps the boat and loses the shore
Pictures get cut to fit. You decide what must survive the cut. Otherwise the middle survives, and here the middle is water.
== step
| row Words on it: "Boats from 9:00, no booking needed" | on the calm water, left | darkened a little behind the words
There's quiet space for the words, away from the faces. The next exercise is about that darkening.
@end

## Words on a picture

Text needs a contrast of 4.5 to 1 with whatever is behind it. Behind it, on a photo, is a bright cloud here and a dark hill there, and tomorrow somebody changes the photo. So don't put words straight on a picture. Put something between: a **scrim**, which is a see-through dark layer, strongest where the words are.

@web html Make the words readable and keep the hut
The picture `hill.svg` has a small red hut near its right edge. On a phone the hut is cut away and the title is hard to read. Three changes in `style.css`:

1. `.hero img` fills the box without being stretched: `object-fit: cover`.
2. The hut survives the cut: `object-position` says which part to keep. `50% 50%` is the middle, `100% 50%` the right edge.
3. `.shade` lies over the picture and under the words. Give it a dark gradient, stronger at the bottom, where the words are. The darkest end needs an alpha of at least `0.6`.
== file style.css
* { box-sizing: border-box; }
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; }

.hero {
  position: relative;
  height: 380px;
  overflow: hidden;
}
.hero img {
  width: 100%;
  height: 100%;
}
.shade {
  position: absolute;
  inset: 0;
}
.words {
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 20px;
  color: white;
}
h1 { margin: 0; font-size: 32px; line-height: 1.1; }
p { margin: 8px 0 0; }
== lock index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="hero">
    <img src="hill.svg" alt="A red mountain hut on a pale green hillside">
    <div class="shade"></div>
    <div class="words">
      <h1>Sleep at 1,900 metres</h1>
      <p>The hut is open from June to September.</p>
    </div>
  </header>
</body>
</html>
== lock hill.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 500" width="1200" height="500" preserveAspectRatio="xMidYMid slice">
  <rect width="1200" height="500" fill="#dbeaf3"/>
  <path d="M0 260 L220 120 L420 250 L640 90 L900 260 L1200 130 V500 H0Z" fill="#b9cfd9"/>
  <path d="M0 360 Q300 270 620 340 T1200 270 V500 H0Z" fill="#cfe0b8"/>
  <path d="M0 440 Q400 370 760 420 T1200 370 V500 H0Z" fill="#e3ecc9"/>
  <g transform="translate(1010 232)">
    <rect x="0" y="34" width="86" height="54" fill="#b5342b"/>
    <path d="M-10 36 L43 0 L96 36Z" fill="#5c2320"/>
    <rect x="34" y="56" width="18" height="32" fill="#f6e3c5"/>
  </g>
</svg>
== solve style.css
* { box-sizing: border-box; }
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; }

.hero {
  position: relative;
  height: 380px;
  overflow: hidden;
}
.hero img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 92% 50%;
}
.shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent 25%, rgb(10 20 25 / 0.82) 85%);
}
.words {
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 20px;
  color: white;
}
h1 { margin: 0; font-size: 32px; line-height: 1.1; }
p { margin: 8px 0 0; }
== wrong style.css | covering the whole picture evenly and keeping the middle, so the hut is lost
* { box-sizing: border-box; }
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; }
.hero { position: relative; height: 380px; overflow: hidden; }
.hero img { width: 100%; height: 100%; object-fit: cover; }
.shade { position: absolute; inset: 0; background: linear-gradient(transparent, rgb(10 20 25 / 0.8)); }
.words { position: absolute; left: 20px; right: 20px; bottom: 20px; color: white; }
h1 { margin: 0; font-size: 32px; line-height: 1.1; }
p { margin: 8px 0 0; }
== goal
== tests
test('the picture is cropped, not stretched', () => {
  expect(css('.hero img', 'objectFit')).toBe('cover');
});
test('the hut stays in view on a phone', async () => {
  await viewport(360);
  const box = rect('.hero img'), scale = Math.max(box.width / 1200, box.height / 500);
  const at = parseFloat(css('.hero img', 'objectPosition')) / 100;
  const left = (box.width - 1200 * scale) * at;
  expect(left + 1000 * scale, 'The left side of the hut is cut off').toBeGreaterThanOrEqual(0);
  expect(left + 1106 * scale, 'The right side of the hut is cut off').toBeLessThanOrEqual(box.width + 1);
});
test('a dark layer sits behind the words and leaves the top clear', () => {
  const back = css('.shade', 'backgroundImage');
  expect(back).toContain('gradient');
  const alphas = [...back.matchAll(/rgba?\(([^)]+)\)/g)].map((m) => { const p = m[1].split(/[\s,\/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; });
  expect(Math.max(...alphas), 'The darkest part is too pale for white text').toBeGreaterThanOrEqual(0.6);
  expect(Math.min(...alphas), 'The picture is dark everywhere').toBeLessThan(0.4);
});
== hint
`object-position` only does something together with `object-fit: cover`. The hut is near the right edge, so the first number should be close to 100%.
== hint
`background: linear-gradient(transparent 25%, rgb(10 20 25 / 0.8) 85%)` goes from nothing at the top to dark near the bottom.
== why
`cover` fills the box and cuts what doesn't fit. `object-position` decides what gets cut. The scrim makes the words readable whatever picture comes next, which a lucky dark spot in this one photo wouldn't.
@end

Always give the picture its shape in advance, with `width` and `height` or `aspect-ratio`. Without them the page doesn't know how much room to leave, and everything jumps when the picture arrives, often just as someone presses a button.

## Icons

Very few icons mean the same thing to everybody. Nielsen Norman Group names a house for home, a printer and a magnifying glass for search. A heart is "like" here, "save" there and "health" somewhere else.

@rule Icons
1. **Put a word beside it.** An icon with a label is faster to find next time and can't be misread the first time.
2. **Alone only** when it's one of the few that everybody knows, and space really is short. Even then the button needs a name that screen readers can say.
3. **One family.** The same line thickness, corner style and drawing size in the whole product.
4. **Same box, optical centre.** Draw every icon in the same square, usually 24 by 24, and move it a little if it looks off. A play triangle centred by numbers looks too far left.
5. **The icon supports the words.** Same colour as the label or softer, and close to it.
@end

@sort Can this icon stand alone?
== buckets
Yes, with a hidden name
It needs a word next to it
== items
1 A magnifying glass at the end of a search field | The field and the glass explain each other.
1 A cross in the corner of a dialog | Place and shape both follow a habit people already have.
2 A star in a list of recipes | Favourite, rating, or "new"? Three good guesses.
2 Three wavy lines in a heating app | Heat, wind or humidity. The person is cold and has to experiment.
2 A tag in a photo app | Price, label or category. Write the word.
2 A folder with an arrow | Move, export, open and share have all been drawn this way.
== why
You know what your icons mean because you chose them. Show one to somebody without the screen around it and ask what would happen if they pressed it.
@end

@inspect Five icons, five families
An app for plant care. Click what's inconsistent or can't be understood.
== html
<main>
  <h3>Fern</h3>
  <ul>
    <li class="a"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" fill="none" stroke="#25523b" stroke-width="2"/></svg> Water on Friday</li>
    <li class="b"><svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="10" fill="#f2a40c"/></svg> Half shade</li>
    <li class="c"><svg viewBox="0 0 24 24" width="38" height="38"><path d="M5 20h14l-2-9H7z" fill="none" stroke="#25523b" stroke-width="2"/></svg> Repot in spring</li>
    <li class="d"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M4 12h16M12 4v16M6 6l12 12M18 6 6 18" stroke="#25523b" stroke-width=".7"/></svg> Mist weekly</li>
  </ul>
  <button class="e"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M5 5h14v10H9l-4 4z" fill="none" stroke="#25523b" stroke-width="2"/></svg></button>
</main>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1d3327; }
main { padding: 18px; max-width: 18rem; }
h3 { margin: 0 0 8px; }
ul { list-style: none; margin: 0 0 12px; padding: 0; display: grid; gap: 10px; }
li { display: flex; align-items: center; gap: 10px; }
button { border: 1px solid #b9cbbf; border-radius: 10px; background: white; padding: 8px; }
== issues
.b :: Filled and bright | The others are dark outlines. This one shouts, and it's the least important line.
.c :: A different size | At 38 pixels it pushes its label out of line with the others.
.d :: Thinner lines | 0.7 next to 2 looks like it came from another set, because it did.
.e :: No words at all | A speech bubble could be a comment, a chat with support or a note. Write what it does.
== why
The water drop is right: two pixel outline, 24 pixel box, a label that says when. Pick one icon set for a product and stay in it. Lucide, Phosphor and Material Symbols are free, and each is large enough.
@end

## What's on top

A **shadow** tells people which thing is nearer. The habit comes from the world: light falls from above, so the shadow lies below, and the higher something floats, the larger and softer its shadow is.

@demo html Three heights
Drag the slider. Watch how the card seems to lift, and which three numbers change.
== file index.html
<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"></head>
<body>
  <label>Height <input id="height" type="range" min="0" max="3" value="1"></label>
  <article id="card">
    <h2>Rowing boat</h2>
    <p>Four seats, life jackets included.</p>
  </article>
  <code id="css"></code>
  <script src="app.js"></script>
</body>
</html>
== file app.js
const heights = [
  ['none', 'Part of the page'],
  ['0 1px 2px rgb(16 30 45 / 0.16), 0 1px 1px rgb(16 30 45 / 0.08)', 'A card you can press'],
  ['0 6px 16px rgb(16 30 45 / 0.14), 0 2px 4px rgb(16 30 45 / 0.10)', 'A menu that opened'],
  ['0 24px 56px rgb(16 30 45 / 0.22), 0 6px 14px rgb(16 30 45 / 0.12)', 'A dialog in front of everything'],
];
const slider = document.getElementById('height');
function draw() {
  const [shadow, use] = heights[slider.value];
  document.getElementById('card').style.boxShadow = shadow;
  document.getElementById('css').textContent = `${use}: ${shadow}`;
}
slider.addEventListener('input', draw);
draw();
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 0; padding: 24px; background: #eef2f5; color: #17212b; }
article { background: white; border-radius: 14px; padding: 20px; max-width: 17rem; margin: 40px 0; transition: box-shadow 0.25s; }
h2 { font-size: 20px; margin: 0; }
p { margin: 4px 0 0; color: #52606d; }
code { display: block; font-size: 13px; }
== tests
test('higher means a larger, lower shadow', () => {
  const size = () => Math.max(...[...css('#card', 'boxShadow').matchAll(/0px (\d+)px (\d+)px/g)].map((m) => +m[2]), 0);
  const seen = [0, 1, 2, 3].map((v) => { const s = $('#height'); s.value = v; s.dispatchEvent(new Event('input')); $('#card').style.transition = 'none'; return size(); });
  expect(seen[0]).toBe(0);
  expect(seen[1]).toBeLessThan(seen[2]);
  expect(seen[2]).toBeLessThan(seen[3]);
});
== why
Two shadows look more natural than one: a tight dark one where the card touches, and a wide pale one around it. Choose three or four heights for the whole product and give each a meaning. If everything floats, nothing is on top.
@end

@why Why dark themes need another trick
On a dark background a dark shadow can hardly be seen. So dark themes show height with **lightness**: the nearer a surface is, the lighter its grey. The page might be the darkest, a card a step lighter and a dialog lighter still. It's the same message, sent with the one signal that still works.
@end

@open Go to a website you like and find its three strongest pictures. For each one, say which job it does and what would be lost without it.
== model
**A bakery's top photo, hands folding dough:** sets the mood and shows the thing. Without it I'd think it was a chain.
**A small map with the entrance marked:** explains. The address alone sends people to the front, and the door is in the yard.
**A row of smiling customers:** no job. They're cut from white backgrounds, so they aren't in the bakery. I'd delete it.
== rubric
- Names one of the three jobs for each picture
- Says what a visitor would miss without it
- Is ready to call a picture useless
@end

@ask
? Where do I get pictures I'm allowed to use?
Take your own first. Unsplash and Pexels offer free photos under their own licences, which you should read once. A picture found through a search engine belongs to somebody, even when no name is shown.
? Can I use pictures made by AI?
For mood or an abstract shape, usually, if the client agrees. Never for something people will rely on as real: the room they're booking, the dish, a customer, a team member. That's a false claim, whoever made it.
? Which file type should I export?
Photos as WebP or AVIF, at twice the size they're shown. Icons, logos and simple drawings as SVG, which stay sharp at any size.
? How do I write the alternative text?
Say what the picture tells people here. "A red mountain hut on a pale green hillside" for the photo above. If it's decoration, leave the text empty, with `alt=""`, and screen readers skip it.
@end

@card What are the three jobs a picture can do? :: Show the thing, explain something, or set the mood.
@card What is a scrim? :: A see-through layer between a picture and the words on it, so the words stay readable with any picture.
@card How do dark themes show that something is on top? :: With a lighter surface, because shadows can hardly be seen on dark backgrounds.
