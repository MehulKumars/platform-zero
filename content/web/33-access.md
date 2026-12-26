---
title: A page everybody can use
goal: Repair a page so it works by keyboard, by ear and with tired eyes.
min: 20
v: 2
---
Eastgate Tool Share lends drills and ladders, and has a page where people renew their loans. Ravi broke his wrist and can't hold a mouse for six weeks. Meera has weak eyes. Tomás is blind and listens to web pages. All three have tools due back on Friday.

@see html The loans page, as it is now
<div class="button">Renew all loans</div>
<button>♡</button>
<p class="note">Fines start on Saturday.</p>
== style
body { font-family: system-ui, sans-serif; line-height: 1.5; }
.button { display: inline-block; border: 1px solid #52606d; border-radius: 6px; padding: 6px 12px; margin-right: 8px; }
.note { color: #9aa5b1; }
@end

It looks fine at a glance. It fails all three of them. Making a page that everybody can use is called **accessibility**, and in this lesson you repair these faults one at a time.

@word accessibility :: Making a page work for everybody, including people who use only a keyboard, listen to it, or see poorly.

@quiz Meera can see the page, but not well. Which part is hardest for her?
+ The pale grey line about fines | Right. Pale grey on white all but disappears, and it's the line that costs money.
- The box that says Renew all loans | Its words are dark, so she can read them.
- The heart | It's small, but it's dark. Its trouble is another one, which you'll meet.

@end

## Use it with the keyboard

Put your mouse aside and press Tab. The browser moves from one thing you can use to the next. The one you're on has the **focus**.

@pic What the keys do
<svg viewBox="0 0 440 200">
  <rect class="main" x="10" y="20" width="110" height="44" rx="8"/>
  <text x="65" y="47">Tab</text>
  <text class="start" x="140" y="47">to the next one</text>
  <rect class="box" x="10" y="78" width="110" height="44" rx="8"/>
  <text x="65" y="105">Shift + Tab</text>
  <text class="start" x="140" y="105">back one</text>
  <rect class="box" x="10" y="136" width="110" height="44" rx="8"/>
  <text x="65" y="163">Enter</text>
  <text class="start" x="140" y="163">follow a link, press a button</text>
</svg>
== alt
Tab goes to the next control, Shift with Tab goes back, and Enter follows a link or presses a button. Space presses a button too.
@end

Space presses a button as well. Links, buttons and form fields can all take the focus. Headings and paragraphs can't, because there's nothing to do with them.

@word ~focus :: The one link, button or field that the keyboard is working on right now.

### The ring around it

The browser draws a ring around whatever has focus. Some style sheets switch it off because a designer didn't like it. Then Ravi presses Tab and nothing seems to happen.

@spot css Ravi can't see where he is on the page. Which line did it?
== code
a { color: #1d4e89; }  ~~ A link colour. It doesn't touch the focus ring.
button { border-radius: 6px; }  ~~ Rounds the corners, nothing else.
a:focus-visible, button:focus-visible { outline: none; }  /*!!*/
== why
`outline: none` removes the ring. You may change how the ring looks, but put a clear one in its place, such as `outline: 3px solid #1d4e89`.
@end

## Use a real button

The tool share's "Renew all loans" is a `div` dressed up to look like a button. CSS can fake the look. It can't fake what a button does.

@pic Two boxes that look the same
<svg viewBox="0 0 460 190">
  <text class="code" x="115" y="26">div</text>
  <rect class="box" x="40" y="40" width="150" height="44" rx="8"/>
  <text x="115" y="67">Renew</text>
  <text class="soft" x="115" y="118">Tab passes by</text>
  <text class="soft" x="115" y="144">Enter does nothing</text>
  <text class="soft" x="115" y="170">read as plain text</text>
  <text class="code" x="345" y="26">button</text>
  <rect class="main" x="270" y="40" width="150" height="44" rx="8"/>
  <text x="345" y="67">Renew</text>
  <text x="345" y="118">Tab stops on it</text>
  <text x="345" y="144">Enter presses it</text>
  <text x="345" y="170">read as a button</text>
</svg>
== alt
A div and a button that look alike. The div is skipped by Tab, ignores Enter and is read as text. The button does all three.
@end

You may see a `div` with `role="button"` in other people's code. The `role` attribute only **tells** a screen reader that it's a button. Tab still passes it by and Enter still does nothing.

@quiz Which is the best way to make "Renew all loans"?
- `<div role="button">` | It's announced as a button that the keyboard can't reach or press.
+ `<button>` | Right. Focus, Enter, Space and the right announcement all come with it.
- `<div class="button">` with more CSS | No amount of CSS gives a box the behaviour of a button.

@end

@web html Make it a button
1. Turn the "Renew all loans" `div` into a `button`.
2. In the style sheet, replace the rule that hides the ring with one that draws `3px solid #1d4e89` around a focused button.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Eastgate Tool Share</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Your loans</h1>
    <div class="button">Renew all loans</div>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 16px; }
.button { display: inline-block; border: 1px solid #52606d; border-radius: 6px; padding: 8px 14px; background-color: white; font-size: 1rem; }
button:focus-visible { outline: none; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Eastgate Tool Share</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Your loans</h1>
    <button class="button">Renew all loans</button>
  </body>
</html>
== solve style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 16px; }
.button { display: inline-block; border: 1px solid #52606d; border-radius: 6px; padding: 8px 14px; background-color: white; font-size: 1rem; }
button:focus-visible { outline: 3px solid #1d4e89; }
== wrong style.css | a real button now, but its ring is still switched off
body { font-family: system-ui, sans-serif; }
.button { border: 1px solid #52606d; padding: 8px 14px; }
button:focus-visible { outline: none; }
== tests
test('Renew all loans is a real button', () => {
  expect($$('button'), 'Change the div into a button, with its closing tag too').toHaveLength(1);
  expect($('button')).toHaveTextContent('Renew all loans');
});
test('Tab reaches it', async () => {
  await user.tab();
  expect(document.activeElement.tagName).toBe('BUTTON');
});
test('a ring shows where the focus is', async () => {
  await user.tab();
  expect(css(document.activeElement, 'outlineStyle'), 'Nothing shows which thing has focus').not.toBe('none');
});
== hint
Change both tags: `<button class="button">` and `</button>`.
== hint
The rule becomes `button:focus-visible { outline: 3px solid #1d4e89; }`
== why
Two small edits, and Ravi can renew his loans. A keyboard user can see where they are, and a screen reader says "Renew all loans, button".
@end

## Give small buttons a name

Tomás uses a **screen reader**. When it reaches a button, it says the words inside. The heart button has no words, only a sign, so he hears something like "heart suit, button".

`aria-label` gives an element a name to be read out in place of its content.

@anatomy html A button that's a sign for the eye and words for the ear
<button aria-label="Borrow this again">♡</button>
== part aria-label :: Attribute | The name a screen reader says.
== part Borrow this again :: The name | Say what pressing it does.
== part ♡ :: What's seen | Sighted people still see the heart.
@end

@pic One button, two ways to meet it
<svg viewBox="0 0 460 130">
  <rect class="main" x="190" y="36" width="80" height="58" rx="10"/>
  <text class="big" x="230" y="71">♡</text>
  <path d="M180 65h-30M280 65h30"/>
  <text class="end" x="140" y="60">The eye</text>
  <text class="soft end" x="140" y="84">sees a heart</text>
  <text class="start" x="320" y="60">The ear hears</text>
  <text class="soft start" x="320" y="84">Borrow this again</text>
</svg>
== alt
The same button is seen as a heart and heard as the words Borrow this again.
@end

Use `aria-label` when there are no words to see. When a button already says "Renew", leave it alone: the words on screen are its name.

@web html Name the two signs
Give each button a name. The first marks the tool to borrow again, the second closes the message. Each name should be words, such as "Close this message".
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Eastgate Tool Share</title>
  </head>
  <body>
    <p>Hammer drill, due Friday. <button>♡</button></p>
    <p>We close early on Monday. <button>✕</button></p>
  </body>
</html>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Eastgate Tool Share</title>
  </head>
  <body>
    <p>Hammer drill, due Friday. <button aria-label="Borrow this again">♡</button></p>
    <p>We close early on Monday. <button aria-label="Close this message">✕</button></p>
  </body>
</html>
== wrong index.html | only the first one has a name
<p>Hammer drill <button aria-label="Borrow this again">♡</button></p>
<p>We close early <button>✕</button></p>
== wrong index.html | the names are on the paragraphs, where they don't name the buttons
<p aria-label="Borrow this again">Hammer drill <button>♡</button></p>
<p aria-label="Close this message">We close early <button>✕</button></p>
== tests
const buttons = () => screen.getAllByRole('button');
test('the heart has a name in words', () => {
  expect(buttons()[0]).toHaveAccessibleName(/[a-z]{4}/i);
});
test('the cross has a name in words', () => {
  expect(buttons()[1]).toHaveAccessibleName(/[a-z]{4}/i);
});
test('both signs are still there to see', () => {
  expect(buttons()[0]).toHaveTextContent('♡');
  expect(buttons()[1]).toHaveTextContent('✕');
});
== hint
The attribute goes in the opening tag of the `button` itself.
== hint
`<button aria-label="Borrow this again">♡</button>`
== why
Sighted people notice nothing. Tomás now knows what each button does before he presses it.
@end

## Headings and a way past the menu

A screen reader can list a page's headings, and Tomás jumps from one to another, as you'd skim with your eyes. That works only if the numbers make an outline.

@pic Headings as an outline
<svg viewBox="0 0 440 220">
  <text class="start code" x="20" y="34">h1</text>
  <text class="start" x="70" y="34">Your account</text>
  <path d="M30 46v104M30 70h30M30 150h30"/>
  <text class="start code" x="70" y="76">h2</text>
  <text class="start" x="120" y="76">Tools on loan</text>
  <path d="M82 88v22M82 110h30"/>
  <text class="start code" x="120" y="116">h3</text>
  <text class="start" x="170" y="116">Due this week</text>
  <text class="start code" x="70" y="156">h2</text>
  <text class="start" x="120" y="156">Fines</text>
  <text class="soft start" x="20" y="200">No level is skipped on the way down.</text>
</svg>
== alt
An h1, under it two h2 headings, and under the first h2 an h3.
@end

Use one `h1`, then `h2` for its sections and `h3` inside those. Pick the level by where the heading sits, and set its size with CSS.

### The skip link

Ravi has another problem. Every page starts with a menu of eight links, so he presses Tab eight times before he reaches his loans. A **skip link** is the very first link, and it jumps straight to the content.

@anatomy html A link to a place on the same page
<a href="#loans">Skip to your loans</a>
<main id="loans">
== part href="#loans" :: Where to | A `#` and an `id` means: the element on this page with that id.
== part id="loans" :: The target | The link lands here.
@end

@word skip link, skip links :: The first link on a page, which jumps past the menu to the main content.

@web html Fix the outline and add a skip link
1. The page jumps from `<h1>` to `<h4>`. Change the two section titles to `h2`.
2. Make the very first thing in `body` a link that says "Skip to content" and goes to `main`.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Eastgate Tool Share</title>
  </head>
  <body>
    <nav><a href="search.html">Search</a> <a href="events.html">Events</a> <a href="hours.html">Hours</a></nav>
    <main>
      <h1>Your account</h1>
      <h4>Tools on loan</h4>
      <p>Hammer drill, due Friday.</p>
      <h4>Fines</h4>
      <p>Nothing to pay.</p>
    </main>
  </body>
</html>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Eastgate Tool Share</title>
  </head>
  <body>
    <a href="#content">Skip to content</a>
    <nav><a href="search.html">Search</a> <a href="events.html">Events</a> <a href="hours.html">Hours</a></nav>
    <main id="content">
      <h1>Your account</h1>
      <h2>Tools on loan</h2>
      <p>Hammer drill, due Friday.</p>
      <h2>Fines</h2>
      <p>Nothing to pay.</p>
    </main>
  </body>
</html>
== wrong index.html | the link has nowhere to land, because main has no id
<a href="#content">Skip to content</a>
<nav><a href="search.html">Search</a></nav>
<main><h1>Your account</h1><h2>Tools on loan</h2><h2>Fines</h2></main>
== wrong index.html | the skip link sits after the menu, too late to skip it
<nav><a href="search.html">Search</a></nav>
<a href="#content">Skip to content</a>
<main id="content"><h1>Your account</h1><h2>Tools on loan</h2><h2>Fines</h2></main>
== tests
test('the headings go h1, h2, h2', () => {
  expect($$('h1, h2, h3, h4').map((h) => h.tagName)).toEqual(['H1', 'H2', 'H2']);
});
test('the first press of Tab lands on the skip link', async () => {
  await user.tab();
  expect(document.activeElement).toHaveTextContent(/skip/i);
});
test('the skip link points at main', () => {
  const link = $('a');
  const id = link.getAttribute('href').slice(1);
  expect(link.getAttribute('href').startsWith('#') && id.length > 0, 'The href should be a # and the id of main').toBe(true);
  expect($('main').id).toBe(id);
});
== hint
Give `main` an `id`, such as `id="content"`.
== hint
`<a href="#content">Skip to content</a>` goes right after `<body>`.
== why
One press of Tab and one of Enter, and Ravi is at his loans. Many sites hide the skip link until it has focus. A visible one works too.
@end

## Words strong enough to read

How well words stand out from what's behind them is called **contrast**. It's a number, from 1 to 1 (the same colour, unreadable) up to 21 to 1 (black on white).

@see html Four greys on white, with their numbers
<p class="a">Fines start on Saturday. 2.5 to 1</p>
<p class="b">Fines start on Saturday. 3.1 to 1</p>
<p class="c">Fines start on Saturday. 4.5 to 1</p>
<p class="d">Fines start on Saturday. 6.5 to 1</p>
== style
body { font-family: system-ui, sans-serif; background-color: white; }
p { margin: 6px 0; }
.a { color: #9aa5b1; }
.b { color: #8a949e; }
.c { color: #767676; }
.d { color: #52606d; }
@end

@word ~contrast :: How strongly text stands out from its background, written as a ratio such as 4.5 to 1.

### The number to remember

The web's accessibility standard, WCAG, asks for at least **4.5 to 1** for ordinary text. Large text, about 24 pixels or more, may go down to 3 to 1.

You don't work it out by hand. In Chrome's developer tools, click the colour square beside `color` and it shows the ratio.

@quiz A heading is 32px and its contrast is 3.6 to 1. A note is 14px and also 3.6 to 1. Which passes?
+ Only the heading | Right. Large text needs 3 to 1, and small text needs 4.5 to 1.
- Both | 3.6 is under the 4.5 that small text needs.
- Neither | A 32px heading counts as large, and large text passes at 3 to 1.

@end

@web html Repair the whole page
This is the page for reserving a study room. Repair all four faults:

1. The note is too pale.
2. "Reserve" must be a real button.
3. The sign button needs a name.
4. The focus ring has been switched off.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Study rooms</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Study room 2</h1>
    <p class="note">Rooms are held for 15 minutes.</p>
    <div class="button">Reserve</div>
    <button>?</button>
  </body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 16px; background-color: white; color: #1f2933; }
.note { color: #9aa5b1; }
.button, button { display: inline-block; border: 1px solid #52606d; border-radius: 6px; padding: 8px 14px; background-color: white; font-size: 1rem; }
a:focus-visible, button:focus-visible { outline: none; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Study rooms</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Study room 2</h1>
    <p class="note">Rooms are held for 15 minutes.</p>
    <button class="button">Reserve</button>
    <button aria-label="Help with reserving">?</button>
  </body>
</html>
== solve style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; padding: 16px; background-color: white; color: #1f2933; }
.note { color: #52606d; }
.button, button { display: inline-block; border: 1px solid #52606d; border-radius: 6px; padding: 8px 14px; background-color: white; font-size: 1rem; }
a:focus-visible, button:focus-visible { outline: 3px solid #1d4e89; }
== wrong style.css | a grey that's still under 4.5 to 1
body { background-color: white; }
.note { color: #8a949e; }
button:focus-visible { outline: 3px solid #1d4e89; }
== wrong index.html | a div with a role, which the keyboard still can't reach
<h1>Study room 2</h1>
<p class="note">Rooms are held for 15 minutes.</p>
<div class="button" role="button">Reserve</div>
<button aria-label="Help with reserving">?</button>
== tests
const light = (colour) => { const [r, g, b] = colour.match(/\d+/g).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
test('the note has a contrast of at least 4.5 to 1', () => {
  expect(1.05 / (light(css('.note', 'color')) + 0.05)).toBeGreaterThanOrEqual(4.5);
});
test('Reserve is a button that Tab reaches', async () => {
  expect(screen.getByRole('button', { name: 'Reserve' }).tagName).toBe('BUTTON');
  await user.tab();
  expect(document.activeElement).toHaveTextContent('Reserve');
});
test('the sign button has a name in words', () => {
  expect($$('button').at(-1)).toHaveAccessibleName(/[a-z]{4}/i);
});
test('the focus ring shows', async () => {
  await user.tab();
  expect(css(document.activeElement, 'outlineStyle')).not.toBe('none');
});
== hint
Take the faults one at a time and use the list above as your order.
== hint
For the note, `#52606d` is dark enough. For the ring, draw `outline: 3px solid #1d4e89`.
== why
You've done what a good team does before a page goes out: looked at the colours, gone through it with Tab, and checked that every control is real and has a name.
@end

@ask
? Is this only for a few people?
More than you'd think. A broken arm, a phone in bright sun, a train with no headphones and simply getting older all put you among them. In many countries it's also the law for some sites.
? Is there a tool that checks all this?
Tools such as Lighthouse, built into Chrome, find some faults. They can't tell whether your words make sense. Try the page with the Tab key yourself, and with the screen reader on your phone.
@end

@card Why use a <code>button</code> and not a <code>div</code> that looks like one? :: A button takes focus, works with Enter and Space, and is announced as a button. A div does none of it.
@card What contrast does ordinary text need? :: At least 4.5 to 1. Large text needs 3 to 1.
@card A button shows only a sign, such as a heart. What does it need? :: A name in words, with <code>aria-label</code>.
@card What is a skip link for? :: It lets keyboard users jump past the menu to the main content.
