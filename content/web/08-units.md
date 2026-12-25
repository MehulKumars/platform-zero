---
title: Units, colours and text
goal: Choose a unit and work out what it becomes in pixels.
min: 30
needs: web/cascade
---
A style sheet says `font-size: 1.5em`. How many pixels is that? The honest answer is "of what?", and every unit in CSS has its own answer to that question.

The browser works each one out into pixels, the computed value you met with inheritance. This lesson is about doing the same sum yourself.

@quiz The page's font size is 16px. A `section` has `font-size: 20px`, and a `p` inside it has `font-size: 1.5em`. How big is the paragraph's text?
- 24px | That's 1.5 times the page's size. `em` looks at a nearer element.
+ 30px | Right. In `font-size`, `em` means the parent's size: 1.5 times 20.
- 21.5px | The number multiplies the size. It isn't added to it.

@end

## px, rem and em

`px` sounds like one dot on the screen, and it isn't. It's a **reference pixel**, a unit of size that stays about the same to the eye. A phone held close may use three of its real dots to draw one `px`, and a laptop screen one or two. You write `16px` and it looks reasonably alike on both.

`em` and `rem` are both multiples of a font size. The difference is whose.

@rule What rem and em measure
- `rem`: the font size of the **root** element, `html`. It's 16px unless the reader has chosen another default in their browser, or your style sheet changes it.
- `em`, in any property except `font-size`: the font size of **this element**.
- `em`, inside `font-size` itself: the font size of the **parent**, because the element's own size is the thing being worked out.
@end

So `padding: 1em` grows with the text of the box it's on. And `font-size: 0.8em` multiplies again at every level of nesting, which is called **compounding**.

@walk css A list in a list in a list
The page's font size is 16px, and each list sits inside the one before.
== code
ul { font-size: 0.8em; padding-left: 2em; }
== step 1
| parent = 16px
The same rule matches all three lists. Start with the outer one, whose parent is the page.
== step 1
| outer size = 12.8px
| outer padding = 25.6px
`font-size` comes first: `0.8em` of the parent, 0.8 × 16 = 12.8. Then `padding-left` uses the list's **own** new size: 2 × 12.8 = 25.6.
== step 1
| middle size = 10.24px
| middle padding = 20.48px
| ask: How big is the text in the third list? :: 8.192px | 10.24px | 12.8px
The middle list's parent is 12.8px, so it gets 0.8 × 12.8.
== step 1
| inner size = 8.192px
| inner padding = 16.384px
Three levels down the text is half its old size and hard to read. With `0.8rem` all three lists would be 12.8px.
@end

@demo html Watch em compound
Change `em` to `rem` in the `font-size` line and compare the deepest item.
== file index.html
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Nesting</title><link rel="stylesheet" href="style.css"></head>
  <body>
    <ul>
      <li>Kitchen
        <ul>
          <li>Drawers
            <ul>
              <li id="deep">Spoons</li>
            </ul>
          </li>
        </ul>
      </li>
    </ul>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; margin: 1.5rem; }
ul { font-size: 0.8em; padding-left: 2em; }
== tests
test('em compounds and rem does not', () => {
  expect(parseFloat(css('#deep', 'fontSize'))).toBeCloseTo(8.192, 1);
  document.querySelector('style').sheet.cssRules[1].style.fontSize = '0.8rem';
  expect(parseFloat(css('#deep', 'fontSize'))).toBeCloseTo(12.8, 1);
});
== why
Padding still uses `em`, and that's fine: it follows the list's own text size and feeds nothing into the next level.
@end

## A percentage of what?

`%` has no single meaning. Each property says what its percentage is taken from. A few words first: the **containing block** of an ordinary box is the content area of the block around it, usually its parent's inside, without padding.

@rule What % is a share of
| Property | 100% is |
|---|---|
| `width` | the containing block's **width** |
| `margin` and `padding`, **all four sides** | the containing block's **width** |
| `height` | the containing block's height, but only if that height is **definite** |
| `font-size` | the parent's font size |
| `line-height` | this element's own font size |

A height is definite when it's known without looking at what's inside: you set it as a length, or as a percentage of another definite height. If it isn't, a percentage `height` is treated as `auto`, which means "as tall as the content".
@end

The height line explains the old complaint that `height: 100%` "does nothing". A normal block is as tall as its content. "100% of the parent" would mean the child's height depends on the parent's, which depends on the child's. The browser breaks the circle by ignoring the percentage.

@quiz A `div` has no height set. Inside it, `.panel { height: 100%; }`. The panel holds one line of text. How tall is the panel?
- As tall as the window | Nothing here mentions the window. Viewport units would do that.
+ As tall as its one line of text | Right. The parent's height depends on its content, so the percentage is treated as `auto`.
- Zero | The declaration isn't turned into 0. It's treated as `auto`.

@end

The padding line is stranger. Top padding measured against a **width**? Widths are known before the content is laid out, and heights aren't, so one rule for all four sides never goes in a circle.

@quiz A box 400px wide and 200px tall holds a child with `padding-top: 10%`. How big is the padding?
- 20px | That takes 10% of the height. Padding percentages never look at the height.
+ 40px | Right. All four sides use the containing block's width, 400px.
- It's ignored, like a percentage height | This one works whether or not the parent has a set height, because it only needs the width.

@end

## line-height inherits in two ways

`line-height` is the distance from one line of text to the next. It takes a plain number, a percentage or a length, and the choice changes what the children receive.

@walk css Why a heading's lines overlap
The page is 16px. The heading wraps onto two lines.
== code
body { line-height: 150%; }
h1 { font-size: 48px; }
== step 1
| body line height = 24px
The percentage is worked out on `body` at once: 150% of 16px is 24px.
== step 2
| h1 text = 48px
| h1 line height = 24px
The `h1` inherits the computed value, the length `24px`. Its letters are 48px tall and its lines are 24px apart, so they print on top of each other.
== step 1
| body line height = 1.5 × own size
Now suppose line 1 says `line-height: 1.5`, with no unit. A plain number is inherited **as the number**.
== step 2
| h1 line height = 72px
The `h1` multiplies 1.5 by its own 48px. Every element gets spacing that fits its own text.
@end

`em` behaves like `%` here: `line-height: 1.5em` is also turned into a length before it's passed down.

@web html Stop the heading colliding with itself
On a narrow screen the heading's two lines overlap. Fix it so that every element's line spacing is 1.5 times its own text size.
== file style.css
body { font-family: system-ui, sans-serif; margin: 1rem; max-width: 18rem; line-height: 150%; }
h1 { font-size: 3rem; }
small { font-size: 0.75rem; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Harbour swim</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Winter harbour swimming</h1>
    <p>Meet at the blue ladder on Sundays. Bring a towel and something warm to drink.</p>
    <p><small>The club takes no bookings.</small></p>
  </body>
</html>
== solve style.css
body { font-family: system-ui, sans-serif; margin: 1rem; max-width: 18rem; line-height: 1.5; }
h1 { font-size: 3rem; }
small { font-size: 0.75rem; }
== wrong style.css | patching only the heading, so other sizes still get the body's fixed length
body { font-family: system-ui, sans-serif; margin: 1rem; max-width: 18rem; line-height: 150%; }
h1 { font-size: 3rem; line-height: 1.5; }
small { font-size: 0.75rem; }
== wrong style.css | using em, which is also passed down as a length
body { font-family: system-ui, sans-serif; margin: 1rem; max-width: 18rem; line-height: 1.5em; }
h1 { font-size: 3rem; }
small { font-size: 0.75rem; }
== tests
test('the heading has room for its own letters', () => {
  expect(parseFloat(css('h1', 'lineHeight'))).toBeCloseTo(72, 0);
});
test('small print gets spacing that fits small print', () => {
  expect(parseFloat(css('small', 'lineHeight'))).toBeCloseTo(18, 0);
});
test('body text is still spaced at 1.5', () => {
  expect(parseFloat(css('p', 'lineHeight'))).toBeCloseTo(24, 0);
});
== hint
The `h1` isn't setting a line height, so it's inheriting one. What exactly does it inherit?
== hint
A value with no unit is inherited as a factor.
== why
Write `line-height` without a unit unless you want one fixed distance for everything inside.
@end

## Screen units and sums

| Unit | 1 of it is |
|---|---|
| `vw`, `vh` | 1% of the viewport's width or height (the **viewport** is the part of the window that shows the page) |
| `svh`, `lvh`, `dvh` | 1% of the viewport height with a phone's toolbars showing (**s**mall), hidden (**l**arge), or as it is right now (**d**ynamic) |
| `ch` | the width of the digit `0` in this element's font |
| `lh` | this element's line height |

You can also let the browser do arithmetic. `calc(100% - 2rem)` mixes units. `min(90vw, 40rem)` takes the smaller, `max(1rem, 2vw)` the larger. `clamp(1rem, 3vw, 2rem)` keeps the middle value between the outer two, and is the same as `max(1rem, min(3vw, 2rem))`. Keep spaces around `+` and `-` inside these, or the browser rejects the value.

@sort Which unit suits each job?
== buckets
rem
em
ch
vh or dvh
== items
1 Body text and heading sizes | They follow the reader's chosen size and don't compound.
2 Padding inside a button that comes in several sizes | It grows and shrinks with that button's own text.
3 The widest a column of reading text should get | Line length is best counted in characters.
4 A welcome panel that fills the screen's height | Only viewport units know how tall the screen is.
2 The gap between an icon and the word beside it | It should match the size of that word.
== why
Ask what the size should follow: the reader's setting, this element's text, the number of characters, or the screen.
@end

Fixed `px` sizes ignore a reader who has asked for bigger text. That's the main reason to prefer `rem` and `em`.

@web html Let the text grow with the reader
Some people set their browser's text size to 24px instead of 16px. This page ignores them. Make the text **and** the button's padding grow with that choice. At the default 16px it should look exactly as it does now.
== file style.css
html { font-size: 16px; }
body { font-family: system-ui, sans-serif; margin: 1rem; font-size: 16px; line-height: 1.5; }
h1 { font-size: 32px; }
button { font: inherit; font-size: 18px; padding: 9px 18px; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Seed library</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Seed library</h1>
    <p>Borrow a packet in spring and return seeds in autumn.</p>
    <button>Join</button>
  </body>
</html>
== solve style.css
body { font-family: system-ui, sans-serif; margin: 1rem; font-size: 1rem; line-height: 1.5; }
h1 { font-size: 2rem; }
button { font: inherit; font-size: 1.125rem; padding: 0.5em 1em; }
== wrong style.css | converting to rem but keeping a fixed size on html, which overrides the reader
html { font-size: 16px; }
body { font-family: system-ui, sans-serif; margin: 1rem; font-size: 1rem; line-height: 1.5; }
h1 { font-size: 2rem; }
button { font: inherit; font-size: 1.125rem; padding: 0.5em 1em; }
== wrong style.css | fixing the text but leaving the button's padding in px
body { font-family: system-ui, sans-serif; margin: 1rem; font-size: 1rem; line-height: 1.5; }
h1 { font-size: 2rem; }
button { font: inherit; font-size: 1.125rem; padding: 9px 18px; }
== tests
const bigger = () => {
  const s = document.createElement('style');
  s.textContent = ':where(html) { font-size: 24px; }';
  document.head.prepend(s);
};
test('at 16px nothing has changed', () => {
  expect(css('p', 'fontSize')).toBe('16px');
  expect(css('h1', 'fontSize')).toBe('32px');
  expect(css('button', 'fontSize')).toBe('18px');
  expect(css('button', 'paddingLeft')).toBe('18px');
  expect(css('button', 'paddingTop')).toBe('9px');
});
test('text follows a 24px setting', () => {
  bigger();
  expect(css('p', 'fontSize')).toBe('24px');
  expect(css('h1', 'fontSize')).toBe('48px');
  expect(css('button', 'fontSize')).toBe('27px');
});
test('the button padding grows too', () => {
  bigger();
  expect(css('button', 'paddingLeft')).toBe('27px');
});
== hint
Divide each size by 16 to get `rem`. Then look at what `html` says.
== hint
A `font-size` in px on `html` replaces the reader's choice. Remove it. For the padding, compare 9 and 18 with the button's own 18px.
== why
`em` padding is a share of the button's text, so it grew without being told the reader's size. Leave `html` alone and `rem` means "the reader's size".
@end

## Colours and type

A colour can be a name (`rebeccapurple`), a hex code (`#1f6f43`, two digits each for red, green and blue), `rgb(31 111 67)`, `hsl()` (hue as an angle, then saturation and lightness) or `oklch()` (lightness, strength and hue, built so that equal lightness numbers look equally light). Add `/ 50%` inside the brackets for **alpha**, how see-through it is: `rgb(0 0 0 / 50%)`.

For text:

- `font-family: Georgia, "Times New Roman", serif;` is a list. The browser uses the first one it has, so end with a **generic** name (`serif`, `sans-serif`, `monospace`) that always exists.
- `font-weight` runs from 1 to 1000. `400` is `normal` and `700` is `bold`.
- `text-align: start` or `center` moves the lines inside a box, not the box.
- Very long lines are tiring, because the eye loses its place. `max-width: 65ch` is a common limit.

Now do the browser's sum for a whole chain of elements.

@code js Work out the pixels
`levels` lists elements from the outermost to the innermost, each one inside the one before. Each may have a `size` (its `font-size`) and a `line` (its `line-height`), written as strings. A missing value is inherited. Return `{ size, line }` in pixels for the **innermost** element. The page starts at `root` pixels with `line-height: 1.2`.

The sizes end in `px`, `rem`, `em` or `%`. A `line` can also be a plain number. `parseFloat("1.5em")` gives the number 1.5, and `"1.5em".endsWith("em")` is true. Note that `"2rem"` ends with `em` too.
== starter
function innermost(levels, root) {
  let size = root;
  let line = 1.2;
  for (const level of levels) {
    // update size, then line
  }
  return { size, line: line * size };
}
== solution
function innermost(levels, root) {
  let size = root;
  let factor = 1.2;
  let length = null;
  const toPx = (text, base) => {
    const n = parseFloat(text);
    if (text.endsWith("rem")) return n * root;
    if (text.endsWith("em")) return n * base;
    if (text.endsWith("%")) return (n * base) / 100;
    return n;
  };
  for (const level of levels) {
    if (level.size !== undefined) size = toPx(level.size, size);
    if (level.line !== undefined) {
      if (String(Number(level.line)) === level.line) {
        factor = Number(level.line);
        length = null;
      } else {
        length = toPx(level.line, size);
      }
    }
  }
  return { size, line: length === null ? factor * size : length };
}
== tests
check("nothing set", innermost([{}], 20), { size: 20, line: 24 });
check("em compounds", innermost([{ size: "1.5em" }, { size: "2em" }], 16), { size: 48, line: 57.599999999999994 });
check("rem ignores the parent", innermost([{ size: "40px" }, { size: "1.5rem" }], 16).size, 24);
check("percent of the parent", innermost([{ size: "20px" }, { size: "150%" }], 16).size, 30);
check("a number stays a factor", innermost([{ line: "1.5" }, { size: "32px" }], 16), { size: 32, line: 48 });
check("a percentage becomes a length", innermost([{ line: "150%" }, { size: "32px" }], 16), { size: 32, line: 24 });
check("em line height uses that level's own size", innermost([{ size: "20px", line: "2em" }, { size: "10px" }], 16), { size: 10, line: 40 });
check("a later number replaces a length", innermost([{ line: "30px" }, { line: "2" }], 16), { size: 16, line: 32 });
== wrong
function innermost(levels, root) {
  let size = root;
  let factor = 1.2;
  const toPx = (text, base) => {
    const n = parseFloat(text);
    if (text.endsWith("rem")) return n * root;
    if (text.endsWith("em")) return n * base;
    if (text.endsWith("%")) return (n * base) / 100;
    return n;
  };
  for (const level of levels) {
    if (level.size !== undefined) size = toPx(level.size, size);
    if (level.line !== undefined) {
      if (level.line.endsWith("%")) factor = parseFloat(level.line) / 100;
      else if (String(Number(level.line)) === level.line) factor = Number(level.line);
      else factor = toPx(level.line, size) / size;
    }
  }
  return { size, line: factor * size };
}
== hint
The size is the shorter half. Check `rem` before `em`, and use the size you had **before** this level as the base.
== hint
Line height needs two memories: a factor, or a finished length. Only one of them is in force at a time.
== hint
`String(Number(text)) === text` is true for `"1.5"` and false for `"150%"` and `"2em"`. For a length, the base is this level's **new** size.
== why
The wrong answer that keeps everything as a factor is what most people believe CSS does. It gives the right result until a child changes the font size.
@end

@deep Why `px` isn't a dot
The specification defines `1px` as 1/96 of an inch on a reference: a screen of 96 dots per inch held at arm's length. Browsers then pick a whole or fractional number of real dots per `px` that keeps things about that size. That number is called the **device pixel ratio**, and it matters later when you choose picture files.

`ch` measures one character, the zero, so `65ch` is not exactly 65 letters. In most fonts it holds somewhat more, since many letters are narrower than a zero.
@end

@ask
? Should I set `html { font-size: 62.5% }` to make `1rem` equal 10px?
It makes the sums rounder, and it still respects the reader, because it's a percentage. It also shrinks every `rem` value in any code you borrow. Most people now keep 16 and let the tools do the dividing.
? Is `px` always wrong?
No. A 1px border or a shadow offset has no reason to grow with text. Use `px` for hairlines and `rem` or `em` for text and the space around it.
? Which colour form should I use?
Whichever your project already uses. Hex is what you'll meet most. `oklch` is handy for building a set of shades, which the lesson on themes does.
@end

@card What does <code>em</code> measure inside <code>font-size</code>, and elsewhere? :: In font-size, the parent's font size. Elsewhere, the element's own.
@card <code>padding-top: 10%</code> is 10% of what? :: The containing block's width. All four sides use the width.
@card Why write <code>line-height</code> without a unit? :: A number is inherited as a factor. A % or em is inherited as a finished length.
@card When does a percentage <code>height</code> do nothing? :: When the containing block's height depends on its content.
