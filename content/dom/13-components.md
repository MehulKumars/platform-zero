---
title: Components without a framework
goal: Build your own HTML element, and know when that's worth doing.
min: 15
needs: dom/page-as-tree, js/functions, js/objects-classes
---
A gym's site shows a "places left" badge on 40 class cards, on three different pages. Someone copied the markup and its script everywhere, and now one copy says "1 places".

What if the page could say `<places-left count="1">` and the rest happened by itself?

@demo html An element of your own
Change a `count` in the HTML.
== file index.html
<p>Spin: <places-left count="4"></places-left></p>
<p>Yoga: <places-left count="1"></places-left></p>
<script src="places.js"></script>
== file places.js
class PlacesLeft extends HTMLElement {
  connectedCallback() {
    const n = Number(this.getAttribute('count'));
    this.textContent = n === 1 ? '1 place left' : `${n} places left`;
  }
}

customElements.define('places-left', PlacesLeft);
== tests
test('each element writes its own text', () => {
  expect($$('places-left').map((e) => e.textContent)).toEqual(['4 places left', '1 place left']);
});
== why
This is a **custom element**. Its name needs a hyphen, so it can never clash with a future HTML element. `connectedCallback` runs when it joins the page.
@end

## Attributes and properties

An **attribute** is what's written in the HTML, always text. A **property** is a value on the JavaScript object, of any type. They often match at the start and then drift apart.

@quiz `<input value="Ann">` loads, and the person changes the text to "Bea". What do `input.getAttribute('value')` and `input.value` give?
- "Bea" and "Bea" | Typing doesn't rewrite the HTML attribute.
+ "Ann" and "Bea" | Right. The attribute is the starting value. The property is the current one, so read `.value` for what's in the box.
- "Ann" and "Ann" | `.value` follows what the person types.

@end

A connected element doesn't notice later attribute changes unless you list the attributes to watch in `observedAttributes`. The browser then calls `attributeChangedCallback`.

You can give your element a property of its own. In a class, `get count()` runs when someone reads `badge.count`, and `set count(value)` runs when they assign to it.

@web html Keep up with changes
The **Book** button lowers the `count` attribute, but the text stays as it was. Make the element redraw whenever `count` changes, and also give it a `count` **property** that reads and writes a number.
== file places.js
class PlacesLeft extends HTMLElement {
  connectedCallback() {
    this.draw();
  }

  draw() {
    const n = Number(this.getAttribute('count'));
    this.textContent = n === 1 ? '1 place left' : `${n} places left`;
  }
}

customElements.define('places-left', PlacesLeft);

document.querySelector('#book').addEventListener('click', () => {
  const badge = document.querySelector('places-left');
  badge.setAttribute('count', Math.max(0, badge.getAttribute('count') - 1));
});
== file index.html
<places-left count="3"></places-left>
<button id="book">Book</button>
<script src="places.js"></script>
== solve places.js
class PlacesLeft extends HTMLElement {
  static observedAttributes = ['count'];

  connectedCallback() {
    this.draw();
  }

  attributeChangedCallback() {
    this.draw();
  }

  get count() {
    return Number(this.getAttribute('count'));
  }

  set count(value) {
    this.setAttribute('count', value);
  }

  draw() {
    const n = this.count;
    this.textContent = n === 1 ? '1 place left' : `${n} places left`;
  }
}

customElements.define('places-left', PlacesLeft);

document.querySelector('#book').addEventListener('click', () => {
  const badge = document.querySelector('places-left');
  badge.count = Math.max(0, badge.count - 1);
});
== wrong places.js | writing the callback without saying which attributes to watch
class PlacesLeft extends HTMLElement {
  connectedCallback() {
    this.draw();
  }

  attributeChangedCallback() {
    this.draw();
  }

  get count() {
    return Number(this.getAttribute('count'));
  }

  set count(value) {
    this.setAttribute('count', value);
  }

  draw() {
    const n = this.count;
    this.textContent = n === 1 ? '1 place left' : `${n} places left`;
  }
}

customElements.define('places-left', PlacesLeft);

document.querySelector('#book').addEventListener('click', () => {
  document.querySelector('places-left').count -= 1;
});
== tests
test('booking updates the text', async () => {
  await user.click(screen.getByRole('button'));
  await user.click(screen.getByRole('button'));
  expect($('places-left')).toHaveTextContent('1 place left');
});
test('the count property is a number and redraws', () => {
  const badge = $('places-left');
  expect(badge.count).toBe(3);
  badge.count = 7;
  expect(badge).toHaveTextContent('7 places left');
  expect(badge).toHaveAttribute('count', '7');
});
== hint
Add `static observedAttributes = ['count'];` and an `attributeChangedCallback` that calls `draw()`.
== hint
`get count()` returns `Number(this.getAttribute('count'))`, and `set count(value)` calls `setAttribute`.
== why
Keeping the value in the attribute means HTML, scripts and frameworks all see the same thing.
@end

## Stamping out copies

For more than a line of markup, write it once in a `<template>`. The browser reads it but shows nothing. `template.content.cloneNode(true)` gives you a fresh copy to fill.

@web html One card, many coaches
Make one card per coach from the template and put them in `#team`. Fill in the name and the speciality as text.
== file app.js
const coaches = [
  { name: 'Imani', skill: 'Strength' },
  { name: 'Theo', skill: 'Mobility <beginners>' },
  { name: 'Noor', skill: 'Spin' },
];
const template = document.querySelector('#coach');
const team = document.querySelector('#team');
== file index.html
<template id="coach">
  <li class="coach"><h3></h3><p></p></li>
</template>
<ul id="team"></ul>
<script src="app.js"></script>
== solve app.js
const coaches = [
  { name: 'Imani', skill: 'Strength' },
  { name: 'Theo', skill: 'Mobility <beginners>' },
  { name: 'Noor', skill: 'Spin' },
];
const template = document.querySelector('#coach');
const team = document.querySelector('#team');

for (const coach of coaches) {
  const card = template.content.cloneNode(true);
  card.querySelector('h3').textContent = coach.name;
  card.querySelector('p').textContent = coach.skill;
  team.append(card);
}
== wrong app.js | cloning once and reusing the copy, which only moves it
const coaches = [
  { name: 'Imani', skill: 'Strength' },
  { name: 'Theo', skill: 'Mobility <beginners>' },
  { name: 'Noor', skill: 'Spin' },
];
const template = document.querySelector('#coach');
const team = document.querySelector('#team');
const card = template.content.firstElementChild.cloneNode(true);

for (const coach of coaches) {
  card.querySelector('h3').textContent = coach.name;
  card.querySelector('p').textContent = coach.skill;
  team.append(card);
}
== tests
test('a card for each coach', () => {
  expect($$('#team li.coach h3').map((h) => h.textContent)).toEqual(['Imani', 'Theo', 'Noor']);
});
test('the text shows as written', () => {
  expect($$('#team p')[1]).toHaveTextContent('Mobility <beginners>');
});
== hint
Clone **inside** the loop: `const card = template.content.cloneNode(true);`
== why
Appending an element that's already on the page moves it. Three coaches need three copies.
@end

## A private inside

The page's CSS can restyle your element's insides by accident. A **shadow root** is a separate little tree with its own styles. A `<slot>` inside it marks where the element's own children show.

@demo html Styles that stay put
The page says every paragraph is red. Which one disagrees?
== file index.html
<style>p { color: rgb(180, 0, 0); }</style>
<p>Outside</p>
<tip-box><strong>Bring water.</strong></tip-box>
<script src="tip.js"></script>
== file tip.js
class TipBox extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML = `
      <style>p { color: rgb(0, 90, 60); border-left: 4px solid; padding-left: 8px; }</style>
      <p>Tip: <slot></slot></p>`;
  }
}
customElements.define('tip-box', TipBox);
== tests
test('the shadow paragraph keeps its own colour and shows the slotted text', () => {
  const inner = $('tip-box').shadowRoot.querySelector('p');
  expect(css(inner, 'color')).toBe('rgb(0, 90, 60)');
  expect(css($('p'), 'color')).toBe('rgb(180, 0, 0)');
  expect($('tip-box').shadowRoot.querySelector('slot').assignedNodes()[0].textContent).toBe('Bring water.');
});
== why
Selectors don't cross the boundary. Inherited things such as font and text colour still flow in, and so do CSS variables, which is how you let people theme a component. The `<strong>` still belongs to the page, so page CSS styles it.
@end

@sort When is a custom element worth it?
== buckets
Worth it
Plain HTML or a function is enough
== items
1 A date range picker used by three apps built with different frameworks | It works in all of them, which is what the standard is for.
2 A card used once on one page | Write the HTML.
1 A video player embedded on customers' own sites | Shadow DOM keeps their CSS from breaking it.
2 Every screen of an app already built in React | Use React components. Two systems is one too many.
2 A button that only needs a class | A real `button` with CSS already works with keyboard and screen reader.
== why
Custom elements shine when something must travel between projects. Inside one framework, its own components are less work.
@end

@ask
? Is a custom element accessible by default?
No. It has no meaning to assistive technology. Put real elements inside it, such as `button` and `label`, and you keep their behaviour.
? Do shadow DOM elements work inside forms?
An input inside a shadow root isn't part of the outer form. A custom element can join a form through `ElementInternals`, or you can leave form controls in the page and pass them through a slot.
? Should I use a library?
Lit is a small one that removes most of the redrawing code. The elements it makes are still standard custom elements.
@end

@card What's the difference between an attribute and a property? :: An attribute is text written in the HTML. A property is a value on the object, and it's the current one.
@card What makes `attributeChangedCallback` run for `count`? :: Listing `'count'` in `static observedAttributes`.
@card What does shadow DOM give a component? :: Its own tree and styles, which page selectors don't reach.
