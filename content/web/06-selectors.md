---
title: Selectors and the cascade
goal: Pick the right elements and predict which rule wins when several disagree.
min: 16
needs: web/first-page, web/meaning
---
**CSS** is the language that says how a page looks. A `<link rel="stylesheet" href="style.css">` line in the `head` loads a file of it. A CSS rule is a **selector**, which picks elements, and some **declarations**, which style them.

Trouble starts when two rules pick the same element. The browser's way of settling that is called the **cascade**. Make a guess before reading on.

@quiz A link is written `<a class="special">` inside `<nav id="menu">`. These are the only rules. What colour is it?

```css
#menu a { color: green; }
.special { color: red; }
```

- Red, because the later rule wins | Order only settles a tie, and these two aren't tied.
+ Green, because its selector is more specific | Right. An id outweighs any number of classes, wherever the rule sits.
- Red, because it names the element's own class | Naming it more directly doesn't count. The kind of selector does.

@end

## Ways to pick

`p` picks every paragraph, `.price` every element with that class, and `#menu` the one with that id. `nav a` means links anywhere inside a `nav`, and `nav > a` only its direct children. `li:first-child` picks by position, and `a:focus-visible` styles a link reached by keyboard. A comma shares one rule between several selectors.

@web html Style the menu without touching the HTML
Make every price **green** (`#1f6f43`) and bold. Give the first dish in each list a soft background (`#fff4d6`). Make links in the `nav` dark blue (`#163f80`), but leave the link in the text alone.
== file styles.css
body { font: 16px/1.6 system-ui, sans-serif; color: #1f2933; max-width: 28rem; margin: 0 auto; padding: 1rem; }
nav { display: flex; gap: 1rem; }
ul { list-style: none; padding: 0; }
li { display: flex; justify-content: space-between; padding: 0.5rem 0.75rem; border-radius: 8px; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Café Sol</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <nav><a href="#food">Food</a> <a href="#drinks">Drinks</a></nav>
    <main>
      <h1>Café Sol</h1>
      <p>Everything is baked here. Read about <a class="story" href="about.html">our oven</a>.</p>
      <h2 id="food">Food</h2>
      <ul>
        <li>Cardamom bun <span class="price">3.50</span></li>
        <li>Cheese toast <span class="price">6.00</span></li>
      </ul>
      <h2 id="drinks">Drinks</h2>
      <ul>
        <li>Filter coffee <span class="price">3.00</span></li>
        <li>Mint tea <span class="price">2.80</span></li>
      </ul>
    </main>
  </body>
</html>
== solve styles.css
body { font: 16px/1.6 system-ui, sans-serif; color: #1f2933; max-width: 28rem; margin: 0 auto; padding: 1rem; }
nav { display: flex; gap: 1rem; }
ul { list-style: none; padding: 0; }
li { display: flex; justify-content: space-between; padding: 0.5rem 0.75rem; border-radius: 8px; }

.price { color: #1f6f43; font-weight: 700; }
li:first-child { background: #fff4d6; }
nav a { color: #163f80; }
== wrong styles.css | styling every link, including the one in the text
body { font: 16px/1.6 system-ui, sans-serif; color: #1f2933; max-width: 28rem; margin: 0 auto; padding: 1rem; }
nav { display: flex; gap: 1rem; }
ul { list-style: none; padding: 0; }
li { display: flex; justify-content: space-between; padding: 0.5rem 0.75rem; border-radius: 8px; }

.price { color: #1f6f43; font-weight: 700; }
li:first-child { background: #fff4d6; }
a { color: #163f80; }
== tests
test('every price is green and bold', () => {
  for (const price of $$('.price')) {
    expect(css(price, 'color')).toBe('rgb(31, 111, 67)');
    expect(Number(css(price, 'fontWeight'))).toBeGreaterThanOrEqual(600);
  }
});
test('the first dish of each list stands out, and only that one', () => {
  for (const list of $$('ul')) {
    expect(css(list.children[0], 'backgroundColor')).toBe('rgb(255, 244, 214)');
    expect(css(list.children[1], 'backgroundColor')).not.toBe('rgb(255, 244, 214)');
  }
});
test('nav links are dark blue', () => {
  for (const a of $$('nav a')) expect(css(a, 'color')).toBe('rgb(22, 63, 128)');
});
test('the link in the text keeps its own colour', () => {
  expect(css('.story', 'color')).not.toBe('rgb(22, 63, 128)');
});
== hint
A class is written with a dot: `.price`.
== hint
`li:first-child` is an `li` that comes first inside its parent.
== hint
`nav a` picks only the links inside the `nav`.
== why
Good selectors say what you mean. "The links in the navigation" stays true when you add a third one.
@end

## Some things are inherited

Set `color` or `font-family` on `body` and the text inside picks it up. That's **inheritance**. It's only a fallback: any rule that targets the element itself beats an inherited value.

@sort Which of these pass down to the children?
== buckets
Inherited
Not inherited
== items
1 color | Text takes its parent's colour.
1 font-size | So one setting on a parent reaches the text inside.
1 line-height | Line spacing belongs to the text.
2 border | Imagine every child drawing its own box.
2 padding | Space belongs to the box it was set on.
2 background-color | It isn't passed down. Children look the same because they're see-through.
== why
Roughly, properties about text are inherited and properties about boxes aren't. Buttons and inputs bring their own font from the browser, so many sheets add `font: inherit` to them.
@end

## Who wins

**Specificity** is counted in three columns: ids, then classes (with attributes and pseudo-classes), then element names. Compare left to right. `.a.b` beats `.a`, and one id beats ten classes. If all three match, the later rule wins. A `style` attribute on the element beats any selector.

`:is()` counts as its most specific argument, so `:is(#side, .note) a` weighs as much as an id. `:where()` counts as zero, which makes it good for defaults that other rules should be able to override.

@demo html The same selector, two weights
The first rule is meant as a default. Change `:is` to `:where` and see which colour wins.
== file index.html
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Weights</title><link rel="stylesheet" href="style.css"></head>
  <body>
    <aside id="side">
      <a class="quiet" href="#help">Help centre</a>
    </aside>
  </body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }

:is(#side, .note) a { color: #1f5fbf; }

.quiet { color: #556070; }
== tests
test('with :is the default wins, with :where the class wins', () => {
  expect(css('a', 'color')).toBe('rgb(31, 95, 191)');
  const rule = document.querySelector('style').sheet.cssRules[1];
  rule.selectorText = ':where(#side, .note) a';
  expect(css('a', 'color')).toBe('rgb(85, 96, 112)');
});
== why
`:is()` carried the id's weight even though only `a` and `#side` matched. `:where()` matches the same elements and adds nothing, so a single class can override it.
@end

@quiz Which selector wins against the other two?
- `nav ul li a` | Four element names: (0, 0, 4). Any single class beats it.
+ `.menu a` | Right. (0, 1, 1) has something in the class column.
- `:where(#top .menu) a` | Whatever is inside `:where` counts for nothing, so only `a` is left: (0, 0, 1).

@end

Adding `!important` lifts a declaration above normal ones. The next person then needs `!important` too, plus a stronger selector, and it grows from there. Lower the stronger rule instead.

@web html End the shouting match
The "Cancel order" button should be red, but someone's `!important` keeps every button blue. Make it red **without using `!important` anywhere**. "Track order" stays blue.
== file styles.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }
#order .actions button { background: #1f5fbf !important; color: white; border: 0; border-radius: 8px; padding: 0.6rem 1rem; font: inherit; }
.danger { background: #b3261e; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Your order</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <main id="order">
      <h1>Order 4411</h1>
      <div class="actions">
        <button>Track order</button>
        <button class="danger">Cancel order</button>
      </div>
    </main>
  </body>
</html>
== solve styles.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }
button { background: #1f5fbf; color: white; border: 0; border-radius: 8px; padding: 0.6rem 1rem; font: inherit; }
.danger { background: #b3261e; }
== wrong styles.css | dropping !important but leaving a selector that still outweighs .danger
body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }
#order .actions button { background: #1f5fbf; color: white; border: 0; border-radius: 8px; padding: 0.6rem 1rem; font: inherit; }
.danger { background: #b3261e; }
== wrong styles.css | answering !important with a second !important
body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }
#order .actions button { background: #1f5fbf !important; color: white; border: 0; border-radius: 8px; padding: 0.6rem 1rem; font: inherit; }
#order .actions .danger { background: #b3261e !important; }
== tests
test('Cancel order is red', () => {
  expect(css('.danger', 'backgroundColor')).toBe('rgb(179, 38, 30)');
});
test('Track order is still blue', () => {
  expect(css(screen.getByRole('button', { name: 'Track order' }), 'backgroundColor')).toBe('rgb(31, 95, 191)');
});
test('no !important is left', () => {
  expect(source('styles.css')).not.toMatch(/!\s*important/);
});
== hint
Remove the `!important`. The button is still blue. Compare the two selectors to see why.
== hint
How weak can the first selector be and still reach both buttons?
== why
`button` weighs (0, 0, 1), so any class can adjust it. Low specificity is what keeps a large stylesheet changeable.
@end

## Layers decide before specificity

Styles from a library often use heavy selectors. **Cascade layers** let you rank whole groups. You name the order once, and a later layer beats an earlier one, however specific the earlier selectors are.

```css
@layer library, site;
```

@web html Outrank the library without a fight
The first rule stands for a booking widget you didn't write. Don't change its selector or declarations. Using layers named `library` and `site`, make your green (`#1f6f43`) `.book` rule win.
== file styles.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }

/* the widget's styles */
#widget .btn.btn-primary { background: #6b3fa0; color: white; border: 0; border-radius: 4px; padding: 0.6rem 1rem; }

/* yours */
.book { background: #1f6f43; border-radius: 999px; }
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Tennis courts</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <div id="widget">
      <p>Court 2, Tuesday 18:00</p>
      <button class="btn btn-primary book">Book court</button>
    </div>
  </body>
</html>
== solve styles.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }

@layer library, site;

/* the widget's styles */
@layer library {
  #widget .btn.btn-primary { background: #6b3fa0; color: white; border: 0; border-radius: 4px; padding: 0.6rem 1rem; }
}

/* yours */
@layer site {
  .book { background: #1f6f43; border-radius: 999px; }
}
== wrong styles.css | naming the layers in the wrong order, so the library still wins
body { font: 16px/1.5 system-ui, sans-serif; margin: 1.5rem; }
@layer site, library;
@layer library {
  #widget .btn.btn-primary { background: #6b3fa0; color: white; border: 0; border-radius: 4px; padding: 0.6rem 1rem; }
}
@layer site {
  .book { background: #1f6f43; border-radius: 999px; }
}
== tests
test('your green and round corners win', () => {
  expect(css('.book', 'backgroundColor')).toBe('rgb(31, 111, 67)');
  expect(css('.book', 'borderTopLeftRadius')).toBe('999px');
});
test('the rest of the widget style still applies', () => {
  expect(css('.book', 'color')).toBe('rgb(255, 255, 255)');
  expect(css('.book', 'paddingLeft')).toBe('16px');
});
test('both layers are in use, and no !important', () => {
  expect(source('styles.css')).toMatch(/@layer\s+library/);
  expect(source('styles.css')).toMatch(/@layer\s+site/);
  expect(source('styles.css')).not.toMatch(/!\s*important/);
});
== hint
Start with `@layer library, site;`. The one named last is strongest.
== hint
Wrap the widget's rule in `@layer library { ... }` and yours in `@layer site { ... }`.
== why
Specificity is only compared inside the same layer. Normal styles outside every layer beat all layered ones. With `!important` the order flips, which is one more reason to avoid it. Tailwind CSS is built on layers.
@end

@ask
? Should I style with ids or classes?
Classes. They can be reused, and one class can override another. Keep ids for links that jump to a place and for connecting labels.
? My rule does nothing. How do I find out why?
Inspect the element in the browser's developer tools. Beaten declarations are struck through. If your rule isn't listed at all, the selector doesn't match, or a typo broke the rule.
? Is `!important` ever right?
Sometimes: for a utility that must always apply, or to override inline styles from a script you can't change. Say why in a comment.
@end

@card Which wins: one id selector or three classes? :: The id. Specificity is compared column by column: ids, classes, elements.
@card What does `:where()` add to specificity? :: Nothing, so almost any other rule can override it.
@card How do cascade layers change who wins? :: Layer order is checked before specificity. A later layer beats an earlier one.
@card Does an inherited value beat a rule that targets the element? :: No. Any matching rule beats inheritance, however weak its selector.
