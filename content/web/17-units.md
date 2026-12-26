---
title: Sizes that adapt
goal: Choose a unit so that sizes follow the reader and the screen.
min: 15
v: 2
---
You've been writing sizes in `px`. A `px` size stays where you put it. But some people can't read small text, and they make the text size bigger in their browser's settings. Text you set in `px` ignores them.

`rem` is a unit that listens. Here are two lines from a walking club's page.

@see css One fixed, one that follows the reader
.fixed {
  font-size: 16px;
}
.follows {
  font-size: 1rem;
}
== html
<p class="fixed">Meet at the station at nine.</p>
<p class="follows">Meet at the station at nine.</p>
@end

@quiz Why do the two lines look the same here?
+ Nobody has changed the text size, and then `1rem` is `16px` | Right. They differ only for someone who has asked for bigger or smaller text.
- `rem` is another name for `px` | A `px` size stays put. A `rem` size moves with the reader's setting.
- The second rule is being skipped | It's read and used. It happens to work out to the same size.

@end

## rem follows the reader

`1rem` is the page's base text size. In most browsers that starts at 16px. A reader who sets it to 24px makes every `rem` on your page grow with it.

@pic 1rem for two readers
<svg viewBox="0 0 460 140">
  <text class="start" x="10" y="44">usual</text>
  <rect class="main" x="180" y="18" width="160" height="42" rx="8"/>
  <text class="code" x="260" y="44">1rem = 16px</text>
  <text class="start" x="10" y="104">reader on 24px</text>
  <rect class="mark" x="180" y="78" width="240" height="42" rx="8"/>
  <text class="code" x="300" y="104">1rem = 24px</text>
</svg>
== alt
Two bars. At the usual setting 1rem is 16 pixels wide. For a reader on 24 pixels, 1rem is half as wide again.
@end

@word rem :: A unit of size. `1rem` is the page's base text size, 16px unless the reader has changed it.

### Working it out

You multiply.

| You write | At the usual setting | With the reader on 24px |
|---|---|---|
| `1rem` | 16px | 24px |
| `1.5rem` | 24px | 36px |
| `2rem` | 32px | 48px |

@web html Let the text grow
Change both sizes to `rem`, so that nothing looks different at the usual setting. Divide each `px` number by 16.
== lock index.html
<link rel="stylesheet" href="style.css">
<h1>Ridge Path</h1>
<p>Nine kilometres, two stiles and one very good view.</p>
== file style.css
h1 {
  font-size: 40px;
}
p {
  font-size: 20px;
}
== solve style.css
h1 {
  font-size: 2.5rem;
}
p {
  font-size: 1.25rem;
}
== wrong style.css | swapping the letters px for rem and keeping the numbers
h1 {
  font-size: 40rem;
}
p {
  font-size: 20rem;
}
== wrong style.css | changing the paragraph and leaving the heading fixed
h1 {
  font-size: 40px;
}
p {
  font-size: 1.25rem;
}
== tests
const bigger = () => {
  const s = document.createElement('style');
  s.textContent = ':where(html) { font-size: 24px; }';
  document.head.prepend(s);
};
test('at the usual setting nothing has changed', () => {
  expect(css('h1', 'fontSize')).toBe('40px');
  expect(css('p', 'fontSize')).toBe('20px');
});
test('both sizes grow with the reader', () => {
  bigger();
  expect(css('h1', 'fontSize'), 'The heading still has a fixed size').toBe('60px');
  expect(css('p', 'fontSize'), 'The paragraph still has a fixed size').toBe('30px');
});
== hint
40 divided by 16 is 2.5.
== hint
The values are `2.5rem` and `1.25rem`.
== why
The page looks as it did, and now it grows for the people who need it to.
@end

## em follows the element

`em` also multiplies a text size, the one of the element you're styling. That's handy for space inside a box. With `padding: 0.5em`, a small label gets a little space and a large one gets more.

@see css One padding, two sizes of text
span {
  border: 2px solid teal;
  padding: 0.5em;
}
.big {
  font-size: 2rem;
}
== html
<p><span>Easy walk</span> <span class="big">Hard walk</span></p>
@end

@word ~em :: A unit that multiplies a text size. On `font-size` it uses the parent's size, elsewhere the element's own.

### The surprise on font-size

On `font-size` itself, `em` uses the **parent's** text size. So boxes inside boxes multiply again at every level.

@pic Half of half of half
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="10" width="440" height="180" rx="8"/>
  <text class="start" x="26" y="36">page, 16px</text>
  <rect class="main" x="60" y="50" width="380" height="128" rx="8"/>
  <text class="start" x="76" y="76">list, 8px</text>
  <rect class="mark" x="110" y="90" width="320" height="76" rx="8"/>
  <text class="start" x="126" y="116">list, 4px</text>
  <rect class="bad" x="160" y="126" width="260" height="30" rx="8"/>
  <text x="290" y="147">list, 2px</text>
</svg>
== alt
Three lists nested in the page. The text size halves at each level, from 16 pixels down to 2.
@end

@walk css A list inside a list inside a list
Each list sits inside the one before. The page's text is 16px.
== code
ul { font-size: 0.5em; }
== step
| outer list = 8px
The outer list asks for half of its parent's size. Half of 16 is 8.
== step
| middle list = 4px
| ask: The third list sits inside this one. How big is its text? :: 2px | 4px | 8px
The same rule matches the middle list. Its parent is 8px now, so it gets 4px.
== step
| inner list = 2px
Half again, and nobody can read it. With `0.5rem`, all three lists would be 8px.
@end

So use `rem` for text sizes, and `em` for space that should match the text beside it.

## Shares of a box or the window

A `%` width is a share of the box around the element. `width: 50%` is half of the parent's width.

### Measuring the window

Two units measure the **viewport**, the part of the window that shows your page. `1vw` is 1% of its width and `1vh` is 1% of its height. On phones, where the address bar slides in and out, `dvh` follows the height as it changes.

@pic A share of what?
<svg viewBox="0 0 460 205">
  <text x="230" y="22">the window, 100vw wide</text>
  <rect class="box" x="10" y="34" width="440" height="160" rx="8"/>
  <rect class="main" x="30" y="50" width="240" height="78" rx="8"/>
  <text class="start" x="46" y="74">parent box</text>
  <rect class="mark" x="30" y="84" width="120" height="34" rx="8"/>
  <text class="code" x="90" y="107">50%</text>
  <rect class="mark" x="10" y="144" width="220" height="36" rx="8"/>
  <text class="code" x="120" y="168">50vw</text>
</svg>
== alt
Inside the window is a parent box. A 50% box is half as wide as the parent. A 50vw box is half as wide as the window.
@end

@see css Half the card, and half the window
.card {
  width: 300px;
  border: 2px solid grey;
}
.half {
  width: 50%;
  background-color: gold;
}
.wide {
  width: 50vw;
  background-color: thistle;
}
== html
<div class="card">
  <p class="half">50%</p>
</div>
<p class="wide">50vw</p>
@end

@word ~viewport :: The part of the browser window that shows the page.

@quiz A box with `width: 25%` sits inside a box that's 400px wide. How wide is it?
+ 100px | Right. A percentage width is taken from the parent, and a quarter of 400 is 100.
- 25px | `%` isn't a count of pixels. It's a share.
- A quarter of the window | That would be `25vw`. `%` looks at the parent box.

@end

## Set limits with min, max and clamp

One size seldom suits both a phone and a laptop. CSS can choose between sizes for you.

| You write | You get |
|---|---|
| `width: min(100%, 30rem)` | the **smaller** of the two, so never wider than the space or 30rem |
| `padding: max(1rem, 5vw)` | the **larger** of the two, so never under 1rem |
| `font-size: clamp(1.5rem, 5vw, 3rem)` | the middle value, held between the first and the last |

`clamp` takes three values: the smallest you'll accept, the one you'd like, and the largest.

### clamp on three screens

@pic The title size as the window grows
<svg viewBox="0 0 460 195">
  <path d="M70 16V156H446"/>
  <path class="mark open" d="M70 130H160L330 50H440"/>
  <text class="end" x="62" y="55">48px</text>
  <text class="end" x="62" y="135">24px</text>
  <text class="start soft" x="82" y="16">title size</text>
  <text class="soft" x="260" y="184">wider window</text>
  <path d="M326 179h30"/>
  <path class="solid" d="M356 172l14 7-14 7z"/>
</svg>
== alt
A line graph. The title stays at 24 pixels on narrow windows, then grows with the window, then stays at 48 pixels on wide ones.
== note
Flat, rising, flat. That shape is `clamp`.
@end

@walk css A title on three screens
At the usual setting, so `1.5rem` is 24px and `3rem` is 48px.
== code
h1 { font-size: clamp(1.5rem, 5vw, 3rem); }
== step
| window = 320px
| wanted = 16px
| size = 24px
5% of 320 is 16. That's under the smallest allowed, so you get 24px.
== step
| window = 600px
| wanted = 30px
| size = 30px
30 is between 24 and 48, so the wanted size is used.
== step
| window = 1400px
| wanted = 70px
| ask: What size is the title now? :: 48px | 70px | 24px
| size = 48px
70 is over the largest allowed. The title stops at 48px.
@end

### Which unit for what

| For | Use |
|---|---|
| Text sizes | `rem`, or `clamp` with `rem` ends |
| Space that matches its text | `em` |
| Share of the parent's width | `%` |
| Something sized by the screen | `vw`, `dvh` |
| Thin borders | `px` |

@web html A banner for every screen
Style the walking club's banner:

1. `.banner` is as wide as the space, but never wider than `30rem`. Use `width` with `min`.
2. The title is `5vw`, never under `1.5rem` and never over `3rem`.
3. The banner's `padding` is `1em`.
== lock index.html
<link rel="stylesheet" href="style.css">
<div class="banner">
  <h1>Walk with us</h1>
  <p>Every Sunday, all year.</p>
</div>
== file style.css
.banner {
  background-color: honeydew;
}
== solve style.css
.banner {
  background-color: honeydew;
  width: min(100%, 30rem);
  padding: 1em;
  box-sizing: border-box;
}
h1 {
  font-size: clamp(1.5rem, 5vw, 3rem);
}
== wrong style.css | a fixed width, which sticks out on a phone
.banner {
  background-color: honeydew;
  width: 30rem;
  padding: 1em;
}
h1 {
  font-size: clamp(1.5rem, 5vw, 3rem);
}
== wrong style.css | a title sized by the window alone, with no limits
.banner {
  background-color: honeydew;
  width: min(100%, 30rem);
  padding: 1em;
  box-sizing: border-box;
}
h1 {
  font-size: 5vw;
}
== tests
test('on a wide screen the banner stops at 30rem', async () => {
  await viewport(1200);
  expect(rect('.banner').width).toBeCloseTo(480, 0);
  expect(css('h1', 'fontSize')).toBe('48px');
});
test('on a phone nothing sticks out', async () => {
  await viewport(360);
  expect(rect('.banner').right, 'The banner is wider than the screen. box-sizing: border-box keeps padding inside the width').toBeLessThanOrEqual(360);
  expect(css('h1', 'fontSize')).toBe('24px');
});
test('in between, the title follows the window', async () => {
  await viewport(700);
  expect(parseFloat(css('h1', 'fontSize'))).toBeCloseTo(35, 0);
});
test('the padding is 1em', () => {
  expect(css('.banner', 'paddingLeft')).toBe(css('.banner', 'fontSize'));
  expect(css('.banner', 'paddingTop')).toBe(css('.banner', 'fontSize'));
});
== hint
The width is `min(100%, 30rem)`. The title goes in a rule for `h1` with `clamp`.
== hint
If the banner sticks out on a phone, its padding is being added to the width. Add `box-sizing: border-box`.
== why
Three lines, and no size in it was chosen for one particular screen. Widen and narrow the preview and watch.
@end

@ask
? Is `px` wrong, then?
No. A 1px border has no reason to grow. Use `px` for hairlines and `rem` for text.
? Why not size all text in `vw`?
It would ignore the reader's text setting, and on a phone it gets tiny. Inside `clamp` with `rem` ends it's safe.
? Do I need to do the division by 16 every time?
At first, yes. Soon you'll know the common ones: 8px is `0.5rem`, 24px is `1.5rem`.
@end

@card Why set text sizes in <code>rem</code>? :: They follow the text size the reader chose in their browser. <code>px</code> sizes don't.
@card What does <code>em</code> use on <code>font-size</code>? :: The parent's text size, so nested boxes multiply at every level.
@card What does <code>clamp(1.5rem, 5vw, 3rem)</code> do? :: Uses 5vw, but never less than 1.5rem or more than 3rem.
