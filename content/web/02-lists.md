---
title: Lists and words that stand out
goal: Put items in bulleted and numbered lists, and mark the words that matter.
min: 14
v: 2
---
Zanele is taking four friends camping. She sends everyone a note of what to bring, and nobody wants to dig that out of one long sentence. A list with one thing on each line is much quicker to check while you pack.

@see html What to bring, as a list
<h2>Bring with you</h2>
<ul>
  <li>Sleeping bag</li>
  <li>Torch</li>
  <li>Warm socks</li>
</ul>
@end

The browser drew a dot in front of each thing and moved them all in a little. Zanele typed no dots. She said "this is a list" with two tags you haven't met, `<ul>` and `<li>`.

@quiz Zanele adds `<li>Towel</li>` under the socks, before `</ul>`. What appears?
+ A fourth line with its own dot | Right. Every `<li>` element gets a dot, and the browser draws it for you.
- The word Towel on the same line as Warm socks | Each `<li>` element starts on a line of its own.
- A fourth line without a dot | Every `<li>` element inside the list gets a dot, the new one too.

@end

## One list, many items

A list is made of two different elements. One goes around the whole list, and one goes around each thing in it.

@anatomy html A short list, taken apart
<ul>
  <li>Sleeping bag</li>
  <li>Torch</li>
</ul>
== part <ul> :: Start of the list | `ul` is short for unordered list, a list where the order doesn't matter.
== part <li> :: Start of an item | `li` is short for list item. You write one for every thing.
== part Sleeping bag :: The item | What gets a dot in front of it.
== part </li> :: End of an item | Each item is closed before the next one begins.
== part </ul> :: End of the list | It comes after the last item.
@end

@web html Two more things to pack
Add two items to the list: **Water bottle** and **Plate**. Each one needs its own `<li>` and `</li>`, somewhere between `<ul>` and `</ul>`.
== file index.html
<h2>Bring with you</h2>
<ul>
  <li>Sleeping bag</li>
  <li>Torch</li>
</ul>
== solve index.html
<h2>Bring with you</h2>
<ul>
  <li>Sleeping bag</li>
  <li>Torch</li>
  <li>Water bottle</li>
  <li>Plate</li>
</ul>
== wrong index.html | putting both things into one item
<h2>Bring with you</h2>
<ul>
  <li>Sleeping bag</li>
  <li>Torch</li>
  <li>Water bottle, Plate</li>
</ul>
== wrong index.html | adding the items after the list has ended
<h2>Bring with you</h2>
<ul>
  <li>Sleeping bag</li>
  <li>Torch</li>
</ul>
<li>Water bottle</li>
<li>Plate</li>
== tests
const items = () => $$('ul > li').map((e) => e.textContent.trim().toLowerCase());
test('the water bottle has its own item', () => {
  expect(items(), 'Water bottle needs an <li> of its own, inside the <ul>').toContain('water bottle');
});
test('the plate has its own item', () => {
  expect(items(), 'Plate needs an <li> of its own, inside the <ul>').toContain('plate');
});
test('the first two things are still there', () => {
  expect(items()).toContain('sleeping bag');
  expect(items()).toContain('torch');
  expect($$('ul'), 'One list holds everything').toHaveLength(1);
});
== hint
Copy the line `<li>Torch</li>`, put the copy under it and change the word.
== hint
The new lines are `<li>Water bottle</li>` and `<li>Plate</li>`, both above `</ul>`.
== why
The list grows by one item for each `<li>`. You never count them or draw the dots yourself.
@end

## Boxes inside boxes

In your list, the `li` elements sit inside the `ul` element. One element inside another is called **nested**. Here are the same lines, drawn as boxes.

@nest A list is a box of boxes
<ul>
  <li>Sleeping bag</li>
  <li>Torch</li>
</ul>
@end

### Parents and children

The outer element is the **parent**, and the ones directly inside it are its **children**. Here `ul` is the parent of two children.

The spaces at the start of the `li` lines are for people. They're called **indentation**, and they show at a glance what's inside what. The browser draws the same page without them.

@word ~nested, nest :: Placed inside another element, as an `li` is placed inside a `ul`.
@word ~parent, parents :: The element directly around another one. A `ul` is the parent of its `li` elements.
@word ~child, children :: An element directly inside another one, such as an `li` in a `ul`.
@word indentation, indent :: The spaces at the start of a line that show what is inside what.

### What can go in a list

A `ul` has one rule about its children: they're `li` elements. Words don't go straight into the `ul`.

@spot html One line breaks that rule. Which one?
== code
<ul>  ~~ the list starts here
  <li>Tent</li>  ~~ a complete item
  Matches  <!--!!-->
  <li>Water</li>  ~~ a complete item too
</ul>  ~~ the list ends here
== why
`Matches` sits straight inside the `ul`. The browser still shows the word, so nothing warns you, but it gets no dot and it isn't counted as an item. It needs to be `<li>Matches</li>`.
@end

## When the order matters

The things in a packing list can come in any order. Directions can't. For steps that follow each other, use `<ol>`, short for ordered list. The items are still `li`.

@see html The same kind of items, now numbered
<h2>Getting there</h2>
<ol>
  <li>Take the train to Elm Halt.</li>
  <li>Walk left along the river.</li>
  <li>Cross the second bridge.</li>
</ol>
@end

### The browser does the counting

Add a step in the middle and everything after it is renumbered by itself, so never type the numbers yourself.

@pic Add a step, and the rest move down
<svg viewBox="0 0 460 230">
  <text x="105" y="22">Before</text>
  <rect class="box" x="10" y="36" width="190" height="36" rx="8"/>
  <text x="105" y="59">1. Take the train</text>
  <rect class="box" x="10" y="80" width="190" height="36" rx="8"/>
  <text x="105" y="103">2. Walk left</text>
  <rect class="box" x="10" y="124" width="190" height="36" rx="8"/>
  <text x="105" y="147">3. Cross the bridge</text>
  <text x="355" y="22">After</text>
  <rect class="box" x="260" y="36" width="190" height="36" rx="8"/>
  <text x="355" y="59">1. Take the train</text>
  <rect class="mark" x="260" y="80" width="190" height="36" rx="8"/>
  <text x="355" y="103">2. Buy bread</text>
  <rect class="box" x="260" y="124" width="190" height="36" rx="8"/>
  <text x="355" y="147">3. Walk left</text>
  <rect class="box" x="260" y="168" width="190" height="36" rx="8"/>
  <text x="355" y="191">4. Cross the bridge</text>
  <path d="M212 98h22"/>
  <path class="solid" d="M234 90l14 8-14 8z"/>
</svg>
== alt
A numbered list of three steps. After a new second step is added, the old steps two and three are now numbered three and four.
@end

@sort Which kind of list would you use?
== buckets
ul, any order
ol, this order
== items
2 How to put up the tent | The poles have to go in before the tent can stand.
1 The names of the people coming | Swap two names and nothing changes.
1 Food to buy for the weekend | You can put it in the basket in any order.
2 The top three campsites, best first | The position says which is best, so the numbers mean something.
== why
Ask what happens if you shuffle the items. If the list now says something different, or stops working, it's an `ol`.
@end

## Words that stand out

Sometimes one part of a line matters more than the rest. `<strong>` marks something important, such as a warning. `<em>` marks a word you'd stress if you said the sentence aloud.

@see html Important words and stressed words
<p><strong>No open fires</strong> on the site.</p>
<p>Bring your <em>own</em> mug.</p>
@end

The browser usually shows `strong` in bold and `em` in italics. Choose them for what you mean, the way you choose a heading.

### Close the inner one first

Both go inside a `p` or an `li`, so they're nested. When two tags are open, the one you opened last is the one you close first. Draw a line from each opening tag to its closing tag, and the lines never cross.

@pic One inside the other, or crossing
<svg viewBox="0 0 480 236">
  <text class="code" x="50" y="34">&lt;em&gt;</text>
  <text class="code" x="140" y="34">&lt;strong&gt;</text>
  <text x="240" y="34">no cards</text>
  <text class="code" x="340" y="34">&lt;/strong&gt;</text>
  <text class="code" x="430" y="34">&lt;/em&gt;</text>
  <path class="open" d="M140 44v16h200V44"/>
  <path class="open" d="M50 44v34h380V44"/>
  <rect class="good" x="190" y="90" width="100" height="30" rx="8"/>
  <text x="240" y="110">Right</text>
  <text class="code" x="50" y="150">&lt;em&gt;</text>
  <text class="code" x="140" y="150">&lt;strong&gt;</text>
  <text x="240" y="150">no cards</text>
  <text class="code" x="340" y="150">&lt;/em&gt;</text>
  <text class="code" x="430" y="150">&lt;/strong&gt;</text>
  <path class="open" d="M50 160v34h290v-34"/>
  <path class="open" d="M140 160v16h290v-16"/>
  <rect class="bad" x="190" y="200" width="100" height="30" rx="8"/>
  <text x="240" y="220">Wrong</text>
</svg>
== alt
When strong closes before em, the two connecting lines sit one inside the other. When em closes first, the lines cross.
@end

@spot html One line closes its tags in the wrong order. Which?
== code
<p><strong>Bring cash.</strong></p>  ~~ `strong` opened last and closed first, so it's right
<p>The shop takes <em><strong>no cards</em></strong>.</p>  <!--!!-->
<p>It closes at <em>six</em>.</p>  ~~ `em` opens and closes inside the paragraph
== why
On line 2, `<strong>` was opened last, so `</strong>` has to come first: `<em><strong>no cards</strong></em>`. The browser guesses what you meant and the page may look fine, which is why this mistake stays hidden.
@end

## On your own

@pic The page you're going to build
<svg viewBox="0 0 440 290">
  <rect class="box" x="70" y="10" width="300" height="270" rx="12"/>
  <rect class="main" x="90" y="28" width="260" height="34" rx="6"/>
  <text x="220" y="50">h1: the main heading</text>
  <rect class="mark" x="90" y="76" width="260" height="30" rx="6"/>
  <text x="220" y="96">h2: Bring</text>
  <rect class="dash" x="90" y="114" width="260" height="56" rx="6"/>
  <text x="220" y="147">ul: three things</text>
  <rect class="mark" x="90" y="184" width="260" height="30" rx="6"/>
  <text x="220" y="204">h2: Getting there</text>
  <rect class="dash" x="90" y="222" width="260" height="42" rx="6"/>
  <text x="220" y="248">ol: three steps</text>
</svg>
== alt
From top to bottom: a main heading, the title Bring, a bulleted list of three things, the title Getting there and a numbered list of three steps.
@end

@web html The message to the campers
Write Zanele's message from the start:

1. A main heading: **Camping weekend**
2. A section title **Bring**, then a list where order doesn't matter: tent, torch, water
3. A section title **Getting there**, then a numbered list: take bus 7, get off at the mill, follow the blue signs
4. In one of the steps, mark **the blue signs** or another important part with `strong`
== file index.html
<h1>Camping weekend</h1>
== solve index.html
<h1>Camping weekend</h1>

<h2>Bring</h2>
<ul>
  <li>Tent</li>
  <li>Torch</li>
  <li>Water</li>
</ul>

<h2>Getting there</h2>
<ol>
  <li>Take bus 7.</li>
  <li>Get off at the mill.</li>
  <li>Follow <strong>the blue signs</strong>.</li>
</ol>
== wrong index.html | a bulleted list for the directions
<h1>Camping weekend</h1>
<h2>Bring</h2>
<ul>
  <li>Tent</li>
  <li>Torch</li>
  <li>Water</li>
</ul>
<h2>Getting there</h2>
<ul>
  <li>Take bus 7.</li>
  <li>Get off at the mill.</li>
  <li>Follow <strong>the blue signs</strong>.</li>
</ul>
== wrong index.html | typing the numbers and leaving out the list
<h1>Camping weekend</h1>
<h2>Bring</h2>
<ul>
  <li>Tent</li>
  <li>Torch</li>
  <li>Water</li>
</ul>
<h2>Getting there</h2>
<p>1. Take bus 7.</p>
<p>2. Get off at the mill.</p>
<p>3. Follow <strong>the blue signs</strong>.</p>
== tests
test('there are two section titles', () => {
  const t = $$('h2').map((e) => e.textContent.trim().toLowerCase());
  expect(t, 'You need the titles Bring and Getting there, each in an <h2>').toEqual(['bring', 'getting there']);
});
test('the things to bring are a bulleted list of three', () => {
  expect($$('ul'), 'The things to bring go in one <ul>').toHaveLength(1);
  expect($$('ul > li')).toHaveLength(3);
  expect($('ul').textContent.toLowerCase()).toMatch(/tent[\s\S]*torch[\s\S]*water/);
});
test('the directions are a numbered list of three', () => {
  expect($$('ol'), 'Steps that follow each other go in an <ol>').toHaveLength(1);
  expect($$('ol > li')).toHaveLength(3);
  expect($('ol').textContent.toLowerCase()).toMatch(/bus 7[\s\S]*mill[\s\S]*blue signs/);
});
test('something in the directions is marked as important', () => {
  expect($$('ol li strong').length, 'Put <strong> around a few words inside one step').toBeGreaterThanOrEqual(1);
  expect($('ol li strong').textContent.trim()).not.toBe('');
});
== hint
Start with `<h2>Bring</h2>`, then `<ul>`, three `li` lines and `</ul>`.
== hint
The second half looks like the first, with `<ol>` in place of `<ul>`.
== hint
A step with an important part looks like this: `<li>Follow <strong>the blue signs</strong>.</li>`
== why
The titles say where each section starts, the kind of list says whether order matters, and `strong` says what mustn't be missed. Someone can find what they need on a phone at the bus stop.
@end

@deep A list inside a list
An item can hold a whole list of its own, for example a "Food" item with bread and apples under it. The inner `ul` goes inside the `li`, before that item's `</li>`. It can't sit straight inside the outer `ul`, because the children of a `ul` are `li` elements.

```html
<ul>
  <li>Food
    <ul>
      <li>Bread</li>
      <li>Apples</li>
    </ul>
  </li>
</ul>
```
@end

@ask
? Can I have a different bullet, or letters in place of numbers?
Yes, and it's a matter of looks, so it's done with CSS, the language for how a page looks. You start on that after a few more lessons.
? Why not use `strong` for headings? It's bold too.
A heading tells the browser that a new section starts here. `strong` only says that some words are important. Use the tag that says what the thing is.
? How many spaces should I indent?
Two is what this site uses, and many people do. Pick one amount and keep to it.
@end

@card Which tag do you use for a list where the order matters, and which where it doesn't? :: <code>&lt;ol&gt;</code> when the order matters, <code>&lt;ul&gt;</code> when it doesn't. The items in both are <code>&lt;li&gt;</code>.
@card What can be a child of a <code>ul</code>? :: <code>li</code> elements. Text goes inside an <code>li</code>, not straight inside the list.
@card Two tags are open, one inside the other. Which do you close first? :: The one you opened last.
