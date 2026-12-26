---
title: The cascade and inheritance
goal: Predict the winning value of any property and say which step decided it.
min: 30
needs: web/selectors
---
Two rules give the same link two colours. The browser can show only one, and it never picks at random.

@quiz The page has `<a class="special" href="/">Home</a>` inside `<nav id="menu">`. These are the only two rules you wrote. What colour is the link?

```css
#menu a { color: green; }
.special { color: red; }
```

- Red, because the later rule wins | Order is the very last thing the browser looks at. It only counts when everything else is equal, and here it isn't.
+ Green, because `#menu a` weighs more | Right. A selector with an id beats one with only a class, wherever the two rules sit.
- Red, because `.special` names the link itself | Naming the element more directly doesn't count. What counts is the kinds of things in the selector.

@end

The set of rules that settles this is called the **cascade**. It answers one small question at a time: for **this element** and **this property**, which declaration wins?

So two rules never fight as wholes. If one rule sets `color` and `padding` and another sets only `color`, the browser compares the two `color` declarations, and the `padding` applies without any contest.

## The steps, in order

More than one person styles your page. The **browser** has a style sheet of its own, which is why links are blue and headings are big before you write anything. A **reader** can add styles too, for example to force larger text. You, the person who made the page, are the **author**. The cascade calls these three **origins**.

@rule Which declaration wins
Compare all the declarations that match, in this order. Stop at the first step where they differ.

1. **Origin and importance.** `!important` after a value marks it as important. Strongest first:
   1. a value in the middle of a transition (a later lesson)
   2. browser, `!important`
   3. reader, `!important`
   4. author, `!important`
   5. a value set by an animation (a later lesson)
   6. author, normal
   7. reader, normal
   8. browser, normal
2. **The `style` attribute** beats rules from style sheets of the same importance.
3. **Layers**, groups of rules that you name and rank yourself (explained below).
4. **Specificity**, the weight of the selector.
5. **Scope closeness**, a rare case explained at the end of the lesson.
6. **Order.** The one that comes later wins.
@end

Most days only steps 1, 4 and 6 matter. Your rules beat the browser's at step 1, so a plain `a { color: green }` turns every link green, even though the browser's own link selector is heavier. Then specificity settles the quarrels between your rules.

## Specificity is three counts

Count three things in the selector and write them as three numbers, such as (1, 0, 2).

@rule How to weigh a selector
| Column | What goes in it |
|---|---|
| First | ids: `#menu` |
| Second | classes `.price`, attribute selectors `[href]`, pseudo-classes `:hover` |
| Third | element names `li`, pseudo-elements `::before` |

- Compare the first column. Only if it's equal, compare the second, then the third. Nothing carries over: eleven classes, (0, 11, 0), still lose to one id, (1, 0, 0).
- `*` and the combinators (space, `>`, `+`, `~`) count nothing.
- `:is()`, `:not()` and `:has()` count as their **heaviest** argument. The pseudo-class itself adds nothing.
- `:where()` counts nothing at all, whatever is inside.
- `:nth-child(2 of .price)` counts as one pseudo-class **plus** `.price`, so (0, 2, 0).
@end

@quiz Which list gives these three selectors the right weights, in this order: `ul li:first-child`, `#cart .price`, `a[href]:not(.quiet)`?
- (0, 0, 3), (1, 1, 0), (0, 2, 1) | `:first-child` is a pseudo-class, so it goes in the second column, not the third. The first one is (0, 1, 2).
+ (0, 1, 2), (1, 1, 0), (0, 2, 1) | Right. In the last one `[href]` counts once, `:not` counts as `.quiet`, and `a` goes in the third column.
- (0, 1, 2), (1, 1, 0), (0, 3, 1) | `:not()` adds nothing of its own. Only the class inside it counts.
- (0, 1, 2), (0, 2, 0), (0, 2, 1) | `#cart` is an id, so it goes in the first column.

@end

@quiz A button has eleven classes, and a rule names all of them: `.a.b.c.d.e.f.g.h.i.j.k { color: green; }`. An earlier rule says `#buy { color: red; }` and the button has that id. What colour is the text?
- Green, because eleven is more than one | The two numbers sit in different columns, and columns are never added up or carried over.
+ Red, because (1, 0, 0) beats (0, 11, 0) | Right. The first column decides, and no amount in the second can change that.
- Green, because its rule comes later | Order is the last step. Specificity already settled it.

@end

Now put the steps to work on one link.

@walk css Four rules want to colour one link
The HTML is `<nav id="top"><a class="buy" href="/buy">Buy</a></nav>`.
== code
a { color: blue; }
.buy { color: green; }
nav a.buy { color: purple; }
#top a { color: orange; }
== step 1 2 3 4
| row Still in the race: browser's link colour | blue | green | purple | orange
All four selectors match the link. The browser's own sheet also has a colour for links, so there are five declarations.
== step 1 2 3 4
| row Still in the race: blue | green | purple | orange
Step 1, origin and importance. None is `!important`, and normal author beats normal browser, so the browser's colour is out.
== step 1 2 3 4
| row Still in the race: blue | green | purple | orange
Steps 2 and 3 change nothing: there's no `style` attribute and there are no layers.
== step 4
| blue = (0, 0, 1)
| green = (0, 1, 0)
| purple = (0, 1, 2)
| orange = (1, 0, 1)
| row Still in the race: orange
| ask: Which colour has the highest specificity? :: orange | purple | green
Step 4. Orange has a 1 in the id column and the others have 0, so the comparison ends in the first column.
== step 2
| row Still in the race: green
Suppose you change line 2 to `color: green !important`. Now step 1 decides: important author beats normal author, and nobody's specificity is even looked at.
@end

`:is()` and `:where()` match the same elements and weigh differently. That matters when you write a default that other rules should be able to change.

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
`:is()` carried the id's weight, (1, 0, 1), which beats `.quiet` at (0, 1, 0). `:where()` adds nothing, so the first selector weighs only (0, 0, 1) and the class wins.
@end

`!important` moves a declaration up a whole step, above every normal one. The only way to beat it from your own style sheet is another `!important`, and then the next person needs a third. Most of the time the cure is to make the other selector lighter.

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
Remove the `!important`. The button is still blue. Weigh the two selectors to see why.
== hint
How light can the first selector be and still reach both buttons?
== why
The first selector weighed (1, 1, 1). As `button` it weighs (0, 0, 1), so any class can adjust it. Low specificity is what keeps a large style sheet changeable.
@end

@why Why important styles run backwards
Look at step 1 again. For normal declarations the author beats the reader, and the reader beats the browser. For important ones the order is reversed.

A normal declaration is a preference. Yours should win on your own page. An important one says "this has to hold", and then the question is whose need matters most. A reader who needs large text to read at all should be able to insist, and your `!important` shouldn't be able to take that away. The browser's important rules sit highest because a few things must work whatever any page says.
@end

## Layers rank whole groups

A library is CSS that somebody else wrote, often with heavy selectors. Out-weighing them one by one gets ugly fast. A **cascade layer** is a named group of rules, and step 3 compares groups before it ever looks at specificity.

```css
@layer library, site;               /* names the order: site is stronger */
@layer library { #w .btn.big { color: purple; } }
@layer site { .book { color: green; } }   /* wins */
```

@rule How layers compare
- The order is fixed by the **first** time each layer name appears. A line such as `@layer library, site;` at the top fixes it in one place.
- For normal declarations, a later layer beats an earlier one. Rules outside every layer beat all layers.
- For `!important` declarations the order flips: an earlier layer beats a later one, and every layer beats the rules outside layers.
@end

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
`.book` weighs far less than `#widget .btn.btn-primary`, and it wins anyway, because step 3 is settled before step 4 is reached.
@end

## When no rule matches

What colour is a `<em>` that no rule mentions? Every property needs a value on every element, so the browser has a fallback.

- **Inherited** properties take the parent's value. These are mostly about text: `color`, `font-family`, `font-size`, `line-height`, `text-align`.
- All other properties take their **initial value**, a starting value written down for each property. The initial `border-style` is `none`, and the initial `background-color` is see-through.

@sort Which of these pass down to the children?
== buckets
Inherited
Not inherited
== items
1 color | Text takes its parent's colour.
1 font-family | One line on `body` reaches the text of the whole page.
1 line-height | Line spacing belongs to the text.
2 border | Imagine every child drawing its own box.
2 padding | Space belongs to the box it was set on.
2 background-color | It isn't passed down. Children look the same colour because they're see-through.
== why
Properties about text are inherited and properties about boxes aren't, with few exceptions. Buttons and inputs get their own font from the browser's rules, so many style sheets add `font: inherit` to them.
@end

Inheritance is a fallback and no more. **Any** declaration that matches the element beats an inherited value, even one from `*`, which weighs nothing.

What gets inherited is the **computed value**: what the browser gets after working your value out for that element. Watch a percentage, which for `font-size` means "this share of the parent's size".

@walk css A reply inside a reply inside a reply
The HTML is three `div class="reply"` boxes, each inside the one before. The page's font size is 16px.
== code
.reply { font-size: 120%; }
== step
| parent = 16px
The outer reply asks for 120% of its parent's size.
== step
| first reply = 19.2px
120% of 16 is 19.2. The computed value is `19.2px`, and the `120%` is gone.
== step
| second reply = 23.04px
| ask: The third reply is inside this one. What size is it? :: 27.648px | 19.2px | 25.6px
The same rule matches the second box. Its parent is now 19.2px, and 120% of that is 23.04.
== step
| third reply = 27.648px
Each level multiplies by 1.2 again. Text in the third reply that no rule targets would inherit `27.648px`, a finished length, and would not grow any further.
@end

@quiz What colour is the word "tonight"?

```html
<p id="note">Closing early <em>tonight</em></p>
```

```css
#note { color: red; }
* { color: black; }
```

- Red, because the id is far heavier than `*` | The two rules never compete. `#note` matches the paragraph and not the `em`.
+ Black, because `*` matches the `em` itself | Right. For the `em`, the only matching declaration is from `*`. Inheritance is used only when there's none.
- Red, because `color` is inherited | It would be, if no declaration matched the `em`. One does.

@end

## Asking for a fallback on purpose

Five keywords work as the value of any property.

| Keyword | The property gets |
|---|---|
| `inherit` | the parent's value, even if the property doesn't usually inherit |
| `initial` | the property's initial value |
| `unset` | `inherit` if the property inherits, otherwise `initial` |
| `revert` | what it would be without your (the author's) rules, so usually the browser's style |
| `revert-layer` | what it would be without the rules in this layer |

The trap is between `initial` and `revert`. The initial value of `display` is `inline`, for every element. A `div` is a block, a box on its own line, only because the browser's style sheet says so.

@quiz A style sheet hides a box with `display: none`, and a later rule wants it back as a normal `div`. Which value does that?
- `display: initial` | This gives `inline`, the property's starting value. The box would sit in the line like a word.
+ `display: revert` | Right. It drops back to the browser's rule for `div`, which is `block`.
- `display: unset` | `display` isn't inherited, so `unset` means `initial` here, which is `inline`.
- `display: inherit` | This copies the parent's `display`. If the parent is a table or a flex row, you get something strange.

@end

## Shorthands reset what you didn't say

`background`, `font`, `border` and `margin` are **shorthands**: one property that sets several others, called longhands. A shorthand sets **all** of its longhands. The ones you leave out are set back to their initial values, and they take part in the cascade like anything you typed.

@spot css This alert should be white text on red with a warning picture. The red is gone. Which line did it?
== code
.alert {
  background-color: #b3261e;  ~~ This sets the red, and it's correct.
  color: white;  ~~ The text colour is why the alert now looks empty, but it isn't wrong.
}
.alert {
  background: url("warning.svg") no-repeat left 8px center;  /*!!*/
  padding-left: 32px;  ~~ Space for the picture. It touches nothing else.
}
== why
`background` also sets `background-color`, and since no colour is written, it sets the initial one, see-through. Both rules weigh the same, so the later one wins. Use `background-image` and its companions, or put the colour inside the shorthand.
@end

This last one needs steps 1, 3 and the layer order rule together.

@web html Theme a library you can't edit
`library.css` is locked. Its rules live in a layer called `library`, and one of them is marked `!important`. In `theme.css`, which loads first, give the button the brand green (`#1f6f43`) and fully round corners (`999px`). Keep the library's padding and white text.
== file theme.css
/* Your theme. This file is loaded before library.css. */

.btn { background: #1f6f43; border-radius: 999px; }
== lock library.css
@layer library {
  #app .btn.btn-primary { background: #6b3fa0; color: white; border: 0; padding: 12px 20px; }
  .btn { border-radius: 2px !important; font: inherit; }
}
== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Sign up</title>
    <link rel="stylesheet" href="theme.css">
    <link rel="stylesheet" href="library.css">
  </head>
  <body>
    <div id="app">
      <button class="btn btn-primary">Join the club</button>
    </div>
  </body>
</html>
== solve theme.css
/* Your theme. This file is loaded before library.css. */
@layer overrides, library, theme;

@layer overrides {
  .btn { border-radius: 999px !important; }
}

@layer theme {
  .btn { background: #1f6f43; }
}
== wrong theme.css | adding !important outside every layer, which is the weakest place for it
.btn { background: #1f6f43; border-radius: 999px !important; }
== wrong theme.css | putting the important override in a layer after the library's
@layer library, theme;
@layer theme {
  .btn { background: #1f6f43; border-radius: 999px !important; }
}
== wrong theme.css | putting everything in an early layer, so the normal colour loses
@layer theme, library;
@layer theme {
  .btn { background: #1f6f43; border-radius: 999px !important; }
}
== tests
test('the button is brand green', () => {
  expect(css('.btn', 'backgroundColor')).toBe('rgb(31, 111, 67)');
});
test('the corners are fully round', () => {
  expect(css('.btn', 'borderTopLeftRadius')).toBe('999px');
});
test('the library still supplies padding and white text', () => {
  expect(css('.btn', 'paddingLeft')).toBe('20px');
  expect(css('.btn', 'color')).toBe('rgb(255, 255, 255)');
});
== hint
The green is a normal declaration and the corners fight an important one. Those two need different places.
== hint
An important declaration can only be beaten by an important one in an **earlier** layer. Because `theme.css` loads first, a line at its top can name a layer ahead of `library`.
== hint
Start with `@layer overrides, library, theme;`. Put the important radius in `overrides` and the green in `theme`.
== why
For the colour you want a layer after the library, or no layer at all. For the corners you want one before it. One `@layer` line, read before the library's file, arranges both.
@end

@deep Scope, nesting and `all`
Step 5 only concerns rules written inside `@scope (.card) { ... }`, which limits a rule to one part of the page. If two scoped rules tie on specificity, the one whose scope root is fewer levels above the element wins.

CSS can also nest one rule inside another, using `&` for the outer selector. `&` weighs like `:is()` of the whole outer selector list, so it takes the heaviest one. A later lesson covers nesting.

There is one shorthand for nearly everything: `all`. `all: unset` resets every property of an element except custom properties (a later lesson) and the two that set text direction, which is handy for stripping a button's built-in look, including things you wanted, such as the focus outline.
@end

@ask
? Should I style with ids or classes?
Classes. They can be reused, and one class can override another. Keep ids for links that jump to a place and for connecting labels to fields.
? How do I see which step decided it?
In the browser's developer tools, inspect the element. Every matching declaration is listed, strongest near the top, and the beaten ones are struck through. The lesson on debugging CSS uses this.
? Is `!important` ever right?
Sometimes: in a small utility that must always apply, or to beat a `style` attribute that a script writes and you can't change. Say why in a comment.
@end

@card In what order does the cascade compare declarations? :: Origin and importance, then the style attribute, layers, specificity, scope closeness, and order.
@card Which wins, one id or eleven classes? :: The id. Specificity is compared column by column and nothing carries over.
@card How does <code>!important</code> change layer order? :: It reverses it: an earlier layer beats a later one.
@card What's the difference between <code>initial</code> and <code>revert</code>? :: <code>initial</code> is the property's starting value. <code>revert</code> goes back to what the browser's style sheet would give.
