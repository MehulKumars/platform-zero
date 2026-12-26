---
title: When two rules disagree
goal: Say which rule wins, and why, before you look.
min: 15
v: 2
---
Sooner or later two of your rules give one element two different values. The browser can only use one, and it picks the same way every time. The way it picks is called the **cascade**.

A hostel has a notice on its page. Two rules want to colour it.

@see css Two colours for one paragraph
p {
  color: teal;
}
p {
  color: crimson;
}
== html
<p>Quiet hours start at ten.</p>
@end

@quiz What would happen if you swapped the two rules?
+ The notice would turn teal | Right. These two rules are equal in every other way, so the one written later wins.
- It would stay crimson | The browser has no favourite colour. It goes by which rule it read last.
- It would turn a mix of both | A property has one value at a time. Nothing is mixed.

@end

## The later rule wins

When two rules use the same selector, the one further down wins. It happens property by property. In the example below, the later rule takes over the colour, and the centring from the first rule stays.

@see css Only the colour is replaced
p {
  color: teal;
  text-align: center;
}
p {
  color: crimson;
}
== html
<p>Quiet hours start at ten.</p>
@end

This catches people in long style sheets. You change a colour, nothing happens, and the reason is another rule further down.

@spot css The heading should be green. You've just written that, and it's still grey. Which line undoes it?
== code
h1 {
  color: green;  ~~ This is what you just wrote. It's correct.
}
p {
  color: black;  ~~ This rule is about paragraphs and doesn't reach the heading.
}
h1 {
  text-align: center;  ~~ Centres the heading. It says nothing about colour.
  color: grey;  /*!!*/
}
== why
The second `h1` rule comes later, so its `color` wins. Delete that line, or change it. Searching your style sheet for `h1` would have found it.
@end

## A more exact selector wins

Order only settles a tie. First the browser compares how exactly each selector points at the element.

A class beats a tag. An **id** beats a class. An id is a name that one element on the page can have, written `id="alert"` in HTML and `#alert` in CSS.

@pic Who beats whom
<svg viewBox="0 0 460 164">
  <rect class="main" x="100" y="10" width="340" height="40" rx="8"/>
  <text class="start" x="120" y="36">id</text>
  <text class="end code" x="420" y="36">#alert</text>
  <rect class="mark" x="100" y="58" width="340" height="40" rx="8"/>
  <text class="start" x="120" y="84">class</text>
  <text class="end code" x="420" y="84">.urgent</text>
  <rect class="box" x="100" y="106" width="340" height="40" rx="8"/>
  <text class="start" x="120" y="132">tag</text>
  <text class="end code" x="420" y="132">p</text>
  <path d="M45 134V30"/>
  <path class="solid" d="M37 32l8 -18 8 18z"/>
  <text class="soft" x="45" y="154">stronger</text>
</svg>
== alt
A ladder. An id is on the top rung, a class in the middle and a tag at the bottom.
== note
Two on the same rung? Then the later rule wins.
@end

@see css Order doesn't help the tag
#alert {
  color: purple;
}
.urgent {
  color: crimson;
}
p {
  color: teal;
}
== html
<p>A tag rule reaches me.</p>
<p class="urgent">So does a class rule.</p>
<p class="urgent" id="alert">All three reach me.</p>
@end

### Counting it up

This weighing is called **specificity**. Count the ids in a selector. If two selectors tie, count the classes, and then the tags. A pseudo-class such as `:hover` counts as a class.

@word ~id, ids :: A name for one element on a page, written `id="alert"` in HTML and picked with `#alert` in CSS.
@word specificity :: How exactly a selector points at its element. Ids count most, then classes, then tags.

@quiz Which colour does `<p class="note">` get from these two rules?

```css
p.note { color: green; }
.note { color: red; }
```

- Red, because it comes later | They aren't tied, so order is never looked at.
+ Green, because it has a class and a tag | Right. Both have one class. `p.note` has a tag on top of that.
- Black, because the two cancel out | One of them always wins.

@end

## What children receive

Set a colour on a box and the text inside takes it, though no rule names that text. This is **inheritance**.

@pic Colour goes down, the border stays
<svg viewBox="0 0 460 220">
  <path d="M230 50L110 90M230 50L350 90M350 130V170"/>
  <rect class="mark" x="150" y="10" width="160" height="40" rx="8"/>
  <text class="code" x="230" y="36">div.card</text>
  <rect class="main" x="60" y="90" width="100" height="40" rx="8"/>
  <text class="code" x="110" y="116">h2</text>
  <rect class="main" x="300" y="90" width="100" height="40" rx="8"/>
  <text class="code" x="350" y="116">p</text>
  <rect class="main" x="285" y="170" width="130" height="40" rx="8"/>
  <text class="code" x="350" y="196">strong</text>
  <text class="soft" x="120" y="196">all get the colour</text>
</svg>
== alt
The card passes its text colour to the heading and the paragraph, and the paragraph passes it on to the strong element inside it.
@end

@see css One rule on the outer box
.card {
  color: darkgreen;
  border: 2px solid darkgreen;
}
== html
<div class="card">
  <h2>Kitchen</h2>
  <p>Open from <strong>7 to 22</strong>.</p>
</div>
@end

The colour went down to the heading, the paragraph and the `<strong>`. The border didn't. In general, properties about text are passed down and properties about boxes aren't.

### The child's own rule

A rule that matches the child itself always beats what it would inherit.

@sort Which of these pass down to the elements inside?
== buckets
Passed down
Stays on the box
== items
1 color | Text takes the colour of what it's in.
1 font-family | One rule on `body` sets the font of the whole page.
1 line-height | It's about the text, so it goes down.
2 border | Picture every word with its own frame.
2 padding | Space inside belongs to the box you set it on.
2 background-color | It isn't passed down. You see it behind the children because they have no background of their own.
== why
This is why you set the font and text colour once, on `body`.
@end

## Links and `inherit`

Links are the surprise. The browser has a rule of its own that makes every `a` blue, and a rule on the link beats a colour it would inherit.

The value `inherit` means "take what my parent has".

@see css One link takes its parent's colour
.fixed {
  color: inherit;
}
p {
  color: crimson;
}
== html
<p>Call <a href="desk.html">the desk</a> or read <a class="fixed" href="rules.html">the rules</a>.</p>
@end

@web html Blend the footer links in
The footer's text is grey, and its links stay blue. Make the links in the footer take the footer's colour. The link above the footer stays blue.
== lock index.html
<link rel="stylesheet" href="style.css">
<p>Read the <a href="rules.html">house rules</a>.</p>
<footer>
  <p>Tide House, 9 Quay Lane. <a href="map.html">Map</a></p>
</footer>
== file style.css
footer {
  color: #555555;
}
== solve style.css
footer {
  color: #555555;
}
footer a {
  color: inherit;
}
== wrong style.css | inherit on every link, including the one outside the footer
footer {
  color: #555555;
}
a {
  color: inherit;
}
== wrong style.css | colouring the footer again, which the link never asks about
footer {
  color: #555555;
}
footer p {
  color: #555555;
}
== tests
test('the footer link has the footer colour', () => {
  expect(css('footer a', 'color')).toBe('rgb(85, 85, 85)');
});
test('the link above is still blue', () => {
  expect(css('body > p a', 'color')).not.toBe(css('body > p', 'color'));
});
== hint
The rule has to match the links themselves. Which selector means "links inside the footer"?
== hint
`footer a { color: inherit; }`
== why
The link now follows the footer. Change the footer's colour later and the link changes with it.
@end

## The shortcut that backfires

You can put `!important` after a value, and it beats every normal rule, however exact. It works once. The next time you want to change that value, only another `!important` can do it, and soon they're everywhere.

@anatomy css What it looks like
p { color: teal !important; }
== part color: teal :: The declaration | The same property and value as always.
== part !important :: The override | Makes this declaration outrank normal ones. It goes before the semicolon.
@end

@pic The whole ladder
<svg viewBox="0 0 460 260">
  <rect class="bad" x="100" y="10" width="340" height="40" rx="8"/>
  <text class="start" x="120" y="36">shortcut</text>
  <text class="end code" x="420" y="36">!important</text>
  <rect class="main" x="100" y="58" width="340" height="40" rx="8"/>
  <text class="start" x="120" y="84">id</text>
  <text class="end code" x="420" y="84">#alert</text>
  <rect class="mark" x="100" y="106" width="340" height="40" rx="8"/>
  <text class="start" x="120" y="132">class</text>
  <text class="end code" x="420" y="132">.urgent</text>
  <rect class="box" x="100" y="154" width="340" height="40" rx="8"/>
  <text class="start" x="120" y="180">tag</text>
  <text class="end code" x="420" y="180">p</text>
  <rect class="dash" x="100" y="202" width="340" height="40" rx="8"/>
  <text class="start" x="120" y="228">from the parent</text>
  <text class="end code" x="420" y="228">inherited</text>
  <path d="M45 230V30"/>
  <path class="solid" d="M37 32l8 -18 8 18z"/>
  <text class="soft" x="45" y="250">stronger</text>
</svg>
== alt
A ladder with five rungs. From the top: !important, id, class, tag, and last a value inherited from the parent.
@end

### What to do instead

When a rule loses, find out why. Then make your selector a little more exact, or move the rule, or remove the one in the way.

@web html Fix the warning without shouting
The note with `class="urgent"` should be `crimson`, and it's `navy`. Make it crimson **without** `!important`. The other notes stay navy.
== lock index.html
<link rel="stylesheet" href="style.css">
<div id="notices">
  <p>Breakfast is from 7.</p>
  <p class="urgent">No hot water until noon.</p>
  <p>Bikes go in the shed.</p>
</div>
== file style.css
#notices p {
  color: navy;
}
.urgent {
  color: crimson;
}
== solve style.css
#notices p {
  color: navy;
}
#notices .urgent {
  color: crimson;
}
== wrong style.css | moving the class rule up or down, which can't beat an id
.urgent {
  color: crimson;
}
#notices p {
  color: navy;
}
== wrong style.css | using !important
#notices p {
  color: navy;
}
.urgent {
  color: crimson !important;
}
== tests
test('the urgent note is crimson', () => {
  expect(css('.urgent', 'color')).toBe('rgb(220, 20, 60)');
});
test('the other notes are still navy', () => {
  for (const p of $$('p:not(.urgent)')) expect(css(p, 'color')).toBe('rgb(0, 0, 128)');
});
test('nothing uses !important', () => {
  expect(source('style.css')).not.toMatch(/!\s*important/);
});
== hint
The first selector has an id in it. A class alone will never beat that.
== hint
Give your second rule the id too: `#notices .urgent`.
== why
`#notices .urgent` has an id and a class, which beats an id and a tag. Writing the order down on paper like that solves most of these.
@end

@deep The whole order
The browser compares in this order and stops at the first difference.

1. Whose rule it is, and whether it's `!important`. Your normal rules beat the browser's own. A visitor can add rules too, and their important ones beat yours.
2. A `style` attribute written on the element beats your normal rules in style sheets.
3. Layers, groups of rules you can rank yourself with `@layer`.
4. Specificity.
5. How close a `@scope` rule's starting point is.
6. Order.

Day to day you'll meet steps 4 and 6.
@end

@ask
? Should I style with ids, since they win?
Mostly no. A rule that's very hard to beat is a problem later. Classes are enough for styling.
? How can I see which rule won?
Right click the element and choose Inspect. The losing values are crossed out.
? Do two ids beat one?
Yes. And one id beats any number of classes.
@end

@card Two rules have equally exact selectors. Which wins? :: The one written later.
@card Put tag, id and class in order, strongest first. :: Id, class, tag.
@card Why do links stay blue inside a grey footer? :: The browser's own rule colours the <code>a</code> itself, and that beats an inherited colour. <code>color: inherit</code> fixes it.
