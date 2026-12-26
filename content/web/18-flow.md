---
title: Where things go by themselves
goal: Say why a box stacks or sits in a line, and centre a column.
min: 15
v: 2
---
You haven't told the browser where to put anything, and still every page has an order. Some things stack and others sit side by side. This default arrangement is called **normal flow**.

Here is a dog from a rescue centre's page. The backgrounds show how much room each element takes.

@see css Two kinds of behaviour
h2, p {
  background-color: #dff0ff;
}
strong, a {
  background-color: gold;
}
== html
<h2>Biscuit</h2>
<p>A <strong>very gentle</strong> dog who likes <a href="walks.html">long walks</a>.</p>
@end

@quiz Which elements take the full width of the page?
+ The heading and the paragraph | Right. Their background runs to the edge, even where there are no words.
- All four | The gold stops where its words stop.
- The `<strong>` and the link | These are the narrow ones. They're only as wide as their words.

@end

## Blocks stack, inline sits in the line

A **block** element starts on a new line and takes all the width there is. Headings, paragraphs, lists, `<div>` and `<header>` behave this way.

An **inline** element sits inside a line of text and is as wide as its contents. `<a>`, `<strong>`, `<em>`, `<span>` and `<img>` are inline.

@pic Stacked, and side by side
<svg viewBox="0 0 460 245">
  <text class="start big" x="10" y="22">block</text>
  <rect class="main" x="10" y="34" width="440" height="34" rx="8"/>
  <text class="code" x="230" y="56">&lt;h2&gt;</text>
  <rect class="main" x="10" y="76" width="440" height="34" rx="8"/>
  <text class="code" x="230" y="98">&lt;p&gt;</text>
  <text class="start big" x="10" y="148">inline</text>
  <rect class="box" x="10" y="160" width="440" height="76" rx="8"/>
  <text class="start" x="30" y="190">Meet</text>
  <rect class="mark" x="80" y="172" width="100" height="28" rx="8"/>
  <text class="code" x="130" y="191">&lt;strong&gt;</text>
  <text class="start" x="194" y="190">our newest dog,</text>
  <rect class="mark" x="30" y="202" width="60" height="28" rx="8"/>
  <text class="code" x="60" y="221">&lt;a&gt;</text>
  <text class="start" x="104" y="221">and say hello.</text>
</svg>
== alt
Block elements sit one under another, each as wide as the page. Inline elements sit in the line of text, between the words, and wrap with them.
@end

@word ~block :: An element that starts on a new line and takes the full width, such as a paragraph.
@word ~inline :: An element that sits within a line of text, only as wide as its contents, such as a link.

@sort Block or inline?
== buckets
Block
Inline
== items
1 h1 | A heading has its own line.
2 a | A link sits among the words around it.
1 ul | A list starts on a new line and takes the width.
2 em | Stressed words stay in their sentence.
1 div | The plain box is a block.
2 span | The plain wrapper for a few words is inline.
== why
`<div>` and `<span>` both mean nothing. What differs is how they sit on the page.
@end

## Change it with display

The `display` property switches this behaviour. It matters because inline elements such as `<span>` and `<a>` ignore `width` and `height`. (`height` sets how tall a box is, as `width` sets how wide.) Write `width: 200px` on a `<span>` and nothing happens.

### The in-between value

`display: inline-block` keeps an element in the line and lets it have a width and height. `display: block` puts it on a line of its own.

@pic Three kinds, same width asked for
<svg viewBox="0 0 460 230">
  <text class="start code" x="10" y="32">inline</text>
  <rect class="mark" x="170" y="12" width="70" height="32" rx="8"/>
  <text x="205" y="33">Dog</text>
  <rect class="mark" x="248" y="12" width="70" height="32" rx="8"/>
  <text x="283" y="33">Cat</text>
  <text class="start code" x="10" y="86">inline-block</text>
  <rect class="main" x="170" y="64" width="110" height="36" rx="8"/>
  <text x="225" y="87">Dog</text>
  <rect class="main" x="290" y="64" width="110" height="36" rx="8"/>
  <text x="345" y="87">Cat</text>
  <text class="start code" x="10" y="146">block</text>
  <rect class="main" x="170" y="124" width="110" height="36" rx="8"/>
  <text x="225" y="147">Dog</text>
  <rect class="main" x="170" y="170" width="110" height="36" rx="8"/>
  <text x="225" y="193">Cat</text>
  <rect class="dash" x="164" y="6" width="286" height="208" rx="8"/>
</svg>
== alt
With display inline the boxes are only as wide as their words. With inline-block they sit side by side and take the width. With block they take the width and stack.
@end

@see css The same width, three ways
span {
  width: 120px;
  border: 2px solid teal;
}
.tile {
  display: inline-block;
}
.row {
  display: block;
}
== html
<p><span>inline</span></p>
<p><span class="tile">inline-block</span></p>
<p><span class="row">block</span></p>
@end

Pictures are the exception. An `<img>` is inline and still accepts a width.

@web html Line up the tags
The three words about Biscuit should be boxes of the same width, side by side. The rule already has a width. Add the one declaration that makes it count.
== lock index.html
<link rel="stylesheet" href="style.css">
<h2>Biscuit</h2>
<p>
  <span class="tag">gentle</span>
  <span class="tag">young</span>
  <span class="tag">playful</span>
</p>
== file style.css
.tag {
  width: 100px;
  text-align: center;
  border: 2px solid teal;
}
== solve style.css
.tag {
  display: inline-block;
  width: 100px;
  text-align: center;
  border: 2px solid teal;
}
== wrong style.css | block, which takes the width but stacks the tags
.tag {
  display: block;
  width: 100px;
  text-align: center;
  border: 2px solid teal;
}
== tests
test('each tag is at least 100px wide', () => {
  for (const tag of $$('.tag')) expect(rect(tag).width, 'The width is still ignored').toBeGreaterThanOrEqual(100);
});
test('the three tags sit side by side', () => {
  expect(new Set($$('.tag').map((t) => Math.round(rect(t).top))).size).toBe(1);
});
== hint
The property is `display`. Which of its values keeps an element in the line?
== hint
`display: inline-block;`
== why
The tags stay in the line, and `width` now applies to them.
@end

## Centre a column

A block is as wide as its parent, and long lines are tiring to read. `max-width` stops it growing. Then it sits at the left, with all the spare room on the right.

`margin: 0 auto` fixes that. The `0` is for top and bottom. `auto` for left and right tells the browser to share the spare room equally.

@pic The leftover room, split in two
<svg viewBox="0 0 460 175">
  <rect class="box" x="10" y="10" width="440" height="110" rx="8"/>
  <rect class="main" x="130" y="30" width="200" height="70" rx="8"/>
  <text class="code" x="230" y="70">max-width: 30rem</text>
  <text class="code" x="70" y="72">auto</text>
  <text class="code" x="390" y="72">auto</text>
  <path d="M10 140H450"/>
  <path d="M10 132v16M450 132v16"/>
  <text class="soft" x="230" y="166">the width of the parent</text>
</svg>
== alt
A box sits in the middle of its parent. The room left over is shared equally between the left and right margins.
@end

@see css A column in the middle
main {
  max-width: 14rem;
  margin: 0 auto;
  border: 2px solid teal;
}
== html
<main>
  <p>Visiting hours are Saturday and Sunday, 11 to 4.</p>
</main>
@end

@web html Centre the adoption story
Keep `<main>` no wider than `30rem` and put it in the middle of the page. On a phone it should still fit.
== lock index.html
<link rel="stylesheet" href="style.css">
<main>
  <h1>Biscuit found a home</h1>
  <p>After four months with us, Biscuit moved in with the Okafor family. He has a garden now and a basket by the stove.</p>
</main>
== file style.css
main {
  background-color: #fff6e5;
}
== solve style.css
main {
  background-color: #fff6e5;
  max-width: 30rem;
  margin: 0 auto;
}
== wrong style.css | centring the words, which leaves the box as wide as before
main {
  background-color: #fff6e5;
  text-align: center;
}
== wrong style.css | a fixed width, which sticks out on a phone
main {
  background-color: #fff6e5;
  width: 30rem;
  margin: 0 auto;
}
== tests
test('on a wide screen the column is 30rem and centred', async () => {
  await viewport(1000);
  const box = rect('main');
  expect(box.width).toBeCloseTo(480, 0);
  expect(Math.abs(box.left - (window.innerWidth - box.right)), 'There should be the same room on both sides').toBeLessThan(20);
});
test('on a phone it fits', async () => {
  await viewport(360);
  expect(rect('main').right).toBeLessThanOrEqual(360);
});
== hint
You need two declarations: `max-width` and `margin`.
== hint
`max-width: 30rem;` and `margin: 0 auto;`
== why
`max-width` lets the box be narrower on a small screen. `width` would not.
@end

## When things are too big

A picture is drawn at its own size. If that's wider than the space, it sticks out, and the page scrolls sideways on a phone.

@pic A picture wider than its card
<svg viewBox="0 0 460 200">
  <text x="110" y="22">without</text>
  <text class="code" x="350" y="22">max-width: 100%</text>
  <rect class="box" x="20" y="40" width="160" height="140" rx="8"/>
  <rect class="bad" x="34" y="58" width="204" height="90" rx="8"/>
  <text x="136" y="108">picture</text>
  <rect class="box" x="270" y="40" width="160" height="140" rx="8"/>
  <rect class="good" x="284" y="58" width="132" height="66" rx="8"/>
  <text x="350" y="96">picture</text>
</svg>
== alt
On the left the picture sticks out past the edge of its card. On the right it has shrunk to fit inside.
@end

`max-width: 100%` on `img` means "never wider than your parent". Many sites have that line in every style sheet. Add `height: auto` so the picture keeps its shape when you've written `height` on the `<img>`.

### Text that doesn't fit its box

This happens when you give a box a fixed `height`. The `overflow` property says what to do with the rest.

@pic Text taller than its box
<svg viewBox="0 0 460 210">
  <text class="code" x="80" y="22">visible</text>
  <text class="code" x="230" y="22">hidden</text>
  <text class="code" x="380" y="22">auto</text>
  <rect class="box" x="20" y="36" width="120" height="100" rx="8"/>
  <rect class="box" x="170" y="36" width="120" height="100" rx="8"/>
  <rect class="box" x="320" y="36" width="120" height="100" rx="8"/>
  <path d="M34 56h90M34 80h90M34 104h90M34 128h90M34 152h90M34 176h90"/>
  <path d="M184 56h90M184 80h90M184 104h90M184 128h90"/>
  <path d="M334 56h80M334 80h80M334 104h80M334 128h80"/>
  <rect class="mark" x="424" y="44" width="8" height="44" rx="8"/>
  <text class="soft" x="80" y="204">spills out</text>
  <text class="soft" x="230" y="204">cut off</text>
  <text class="soft" x="380" y="204">scrolls</text>
</svg>
== alt
Three boxes with too many lines. With visible the lines run out below the box, with hidden the extra lines are gone, with auto there is a scrollbar.
@end

@word ~overflow :: Content that doesn't fit in its box, and the property that says what happens to it.

@see css A short box with a lot to say
.news {
  height: 5rem;
  overflow: auto;
  border: 2px solid teal;
}
== html
<div class="news">
  <p>Monday: two rabbits arrived.</p>
  <p>Tuesday: Pepper went home.</p>
  <p>Friday: we need old towels.</p>
  <p>Sunday: open day in the yard.</p>
</div>
@end

@quiz With `overflow: hidden` on that box, how would a visitor read Sunday's news?
+ They couldn't | Right. What doesn't fit is cut off, and there's no scrollbar. Use `auto` when the content matters.
- By scrolling inside the box | That's what `auto` gives. `hidden` shows no scrollbar.
- The box would grow to show it | The `height` is fixed, so it can't grow.

@end

@web html Fit the photo and the notes
1. The photo never gets wider than the page.
2. The notes box scrolls when its text doesn't fit. Keep its height.
== lock index.html
<link rel="stylesheet" href="style.css">
<h1>Meet Juniper</h1>
<img src="juniper.svg" width="600" height="240" alt="A brown dog sitting on grass">
<div class="notes">
  <p>Juniper is three years old.</p>
  <p>She walks well on a lead.</p>
  <p>She is shy with cats.</p>
  <p>She sleeps through the night.</p>
</div>
== lock juniper.svg
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="240" viewBox="0 0 600 240"><rect width="600" height="240" fill="#cfe4f5"/><rect y="180" width="600" height="60" fill="#6f9a6a"/><ellipse cx="300" cy="160" rx="80" ry="42" fill="#a86b3c"/><circle cx="380" cy="110" r="38" fill="#a86b3c"/><path d="M356 84l-14-34 34 20zm46 0 14-34-34 20z" fill="#7a4a26"/><circle cx="392" cy="104" r="5" fill="#222"/><path d="M250 190v26m40-22v22m40-22v22" stroke="#7a4a26" stroke-width="14"/></svg>
== file style.css
.notes {
  height: 6rem;
  border: 2px solid teal;
}
== solve style.css
img {
  max-width: 100%;
  height: auto;
}
.notes {
  height: 6rem;
  border: 2px solid teal;
  overflow: auto;
}
== wrong style.css | hiding the extra notes, so nobody can read them
img {
  max-width: 100%;
  height: auto;
}
.notes {
  height: 6rem;
  border: 2px solid teal;
  overflow: hidden;
}
== wrong style.css | a fixed picture width, which is still too wide for a small phone
img {
  width: 500px;
  height: auto;
}
.notes {
  height: 6rem;
  border: 2px solid teal;
  overflow: auto;
}
== wrong style.css | shrinking the width only, which squashes the dog
img {
  max-width: 100%;
}
.notes {
  height: 6rem;
  border: 2px solid teal;
  overflow: auto;
}
== tests
test('the photo fits a phone and keeps its shape', async () => {
  await viewport(360);
  await waitFor(() => expect($('img').naturalWidth).toBeGreaterThan(0));
  const box = rect('img');
  expect(box.right, 'The photo still sticks out').toBeLessThanOrEqual(360);
  expect(box.width / box.height, 'The photo is squashed. Let its height follow').toBeCloseTo(2.5, 1);
});
test('the notes scroll and stay 6rem tall', () => {
  expect(css('.notes', 'overflowY'), 'The extra notes need a scrollbar').toMatch(/auto|scroll/);
  expect(css('.notes', 'height')).toBe('96px');
});
== hint
One new rule for `img`, and one new line in `.notes`.
== hint
For the picture: `max-width: 100%;` and `height: auto;`. For the box: `overflow: auto;`.
== why
The picture now follows the screen, and no text is lost.
@end

@deep The thin gap under a picture
Put a picture alone in a box with a background and you'll often see a strip below it. The picture is inline, so it stands on the line that letters stand on, and room is kept underneath for the tails of letters like g and y. `display: block` on the picture removes the strip.
@end

@ask
? Why doesn't `margin: 0 auto` centre a link?
A link is inline, and `auto` margins do nothing on inline elements. Give it `display: block` and a width, or use `text-align: center` on its parent.
? Can it centre something from top to bottom?
Not in normal flow. There's a tool for that in the next lesson.
? Should I make everything inline-block to get rows?
It works for small things such as tags. For rows of bigger boxes there's something better, which is next.
@end

@card What's the difference between a block and an inline element? :: A block starts a new line and takes the full width. An inline one sits in the line, as wide as its contents.
@card Why does <code>width</code> do nothing on a <code>span</code>? :: It's inline. <code>display: inline-block</code> makes the width count.
@card How do you centre a column? :: <code>max-width</code> to limit it, and <code>margin: 0 auto</code> to share the spare room.
