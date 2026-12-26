---
title: Components without a framework
goal: Build your own HTML element, and know when that's worth doing.
min: 30
needs: dom/page-as-tree, dom/events, js/functions, js/objects-classes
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

You wrote a class that extends `HTMLElement`, the class behind every HTML element, and told the browser which tag name it belongs to. The browser makes an object of your class for each matching tag. Inside the class, `this` is the element itself.

The tags can be on the page before the script has run. Until `define` is called, the browser treats them as unknown elements that show their contents. When `define` runs, it **upgrades** each of them into your class.

## Attributes and properties

An **attribute** is what's written in the HTML, always text. A **property** is a value on the JavaScript object, of any type. For built-in elements they often match at the start and then drift apart.

@quiz `<input value="Ann">` loads, and the person changes the text to "Bea". What do `input.getAttribute('value')` and `input.value` give?
- "Bea" and "Bea" | Typing doesn't rewrite the HTML attribute.
+ "Ann" and "Bea" | Right. The attribute is the starting value. The property is the current one, so read `.value` for what's in the box.
- "Ann" and "Ann" | `.value` follows what the person types.
@end

A connected element doesn't notice later attribute changes unless you list the attributes to watch in a `static observedAttributes` array. The browser then calls `attributeChangedCallback(name, oldValue, newValue)` for those, and only those.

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

Look at the direction of the data in that solution. The setter writes the **attribute**, and the attribute callback redraws. That's called **reflecting** a property to an attribute, and there's one copy of the value. If the callback assigned `this.count = newValue` instead, the setter would set the attribute, which calls the callback, which calls the setter, until the stack overflows.

## When each method runs

@rule The life of a custom element
| Method | Runs when | Use it for |
|---|---|---|
| `constructor` | The object is made | `super()` first, private fields, a shadow root (explained further down). Don't read attributes or children, they may not be there yet |
| `attributeChangedCallback` | An observed attribute is added, changed or removed, **including** the ones written in the HTML at the start | Redrawing |
| `connectedCallback` | The element joins a page, **every time** | Reading attributes, drawing, starting timers and adding listeners outside the element |
| `disconnectedCallback` | The element leaves the page | Stopping what `connectedCallback` started |

Moving an element (appending it somewhere else) removes it and adds it, so `disconnectedCallback` and then `connectedCallback` run again.
@end

@walk text One element, from parsing to removal
`<step-log level="1">` is already in the HTML when the script runs. The class observes `level`.
== code
customElements.define('step-log', StepLog);
el.setAttribute('level', '2');
document.querySelector('#other').append(el);
el.remove();
== step 1
| row Calls: constructor
The element was on the page first, so `define` upgrades it. The browser runs your constructor on the existing element.
== step 1
| row Calls: constructor | level: null to 1
| ask: What runs next during this upgrade? :: attributeChangedCallback | connectedCallback | nothing more
The attribute written in the HTML is reported first, with `null` as its old value.
== step 1
| row Calls: constructor | level: null to 1 | connected
Only now does `connectedCallback` run. So the attribute callback can run before the element has drawn anything, and `draw()` must be safe at either moment.
== step 2
| row Calls: level: 1 to 2
The element is already connected, so changing the attribute calls one method.
== step 3
| row Calls: disconnected | connected
A move is a removal followed by an insertion. The constructor doesn't run, because it's the same object.
== step 4
| row Calls: disconnected
`remove()` takes it off the page. The object still exists while your variable `el` holds it, and it would connect again if you appended it.
@end

The most common mistake is in the last two rows. A `setInterval` or a listener on `window` started in `connectedCallback` keeps running after the element is gone, and each re-insert adds one more.

@quiz A clock element starts `setInterval` in its constructor and never stops it. A script moves the clock from the sidebar to the header. What's wrong?
- A second timer starts, because the constructor runs again | Moving keeps the same object, so the constructor doesn't run again. The callbacks for leaving and joining do.
+ The timer starts even for a clock that's never on the page, and keeps running after it's removed | Right. Start it in `connectedCallback` and clear it in `disconnectedCallback`, and there's exactly one timer while the clock is visible.
- Nothing, since the browser stops timers of removed elements | A timer doesn't know which element asked for it. It runs until you clear it or the page closes.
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

The page's CSS can restyle your element's insides by accident. A **shadow root** is a separate little tree with its own styles, attached to your element. A `<slot>` inside it marks where the element's own children show.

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

Three selectors work across the boundary, each in one direction:

| Selector | Written in | Styles |
|---|---|---|
| `:host` | the shadow tree | the element itself |
| `::slotted(strong)` | the shadow tree | a page child shown in a slot (direct children only) |
| `tip-box::part(label)` | the page | a shadow element you marked with `part="label"` |

`mode: 'open'` means page scripts can reach the tree through `element.shadowRoot`. With `'closed'` that property is `null`. Neither is a security measure: scripts on the page run with the same rights as yours and can interfere before your element is even created. Shadow DOM protects against accidents.

@why Why a shadow tree exists
A `<video>` element has a play button and a progress bar inside it, and your page's `button { ... }` rule doesn't touch them. Built-in elements always had a private inside. Custom elements without one can't be trusted to look right on a stranger's page, so the same mechanism was opened up to authors.

The cost is that sharing styles now takes a plan. CSS variables and inherited properties cross the boundary, and `::part` lets you offer chosen elements for styling.
@end

@quiz A payment widget keeps the card number in an input inside a `closed` shadow root. Is it safe from other scripts on the page?
- Yes, `element.shadowRoot` is `null`, so nothing can reach the input | That one door is shut. A script that ran first can replace `attachShadow` and keep the root it returns, or listen for the keys on `window`.
+ No. Any script on the page runs with the page's full rights | Right. Real isolation needs another origin, which is why payment providers put card fields in an `iframe` of their own.
- Yes, as long as the element is defined in a module | A module keeps variables private, and it can't stop other code patching the browser's own methods.
@end

## Events that get out

An element talks to the page by dispatching events. There's a catch with events that start **inside** a shadow tree: by default they stop at the shadow root. Add `composed: true` (with `bubbles: true`) and they continue into the page. There the browser rewrites `event.target` to the host element, so the page never sees your private button. This is called **retargeting**.

@web html Tell the page about a booking
The button lives in the shadow tree and sends a `book` event, but the page hears nothing. Make the event reach the page, carrying `{ spots: 1 }` in `detail`.
== file app.js
class BookButton extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<button type="button">Book a spot</button>';
    const button = root.querySelector('button');
    button.addEventListener('click', () => {
      button.dispatchEvent(new CustomEvent('book'));
    });
  }
}
customElements.define('book-button', BookButton);

document.addEventListener('book', (event) => {
  document.querySelector('#status').textContent =
    `${event.detail.spots} spot booked for ${event.target.getAttribute('class-name')}`;
});
== file index.html
<book-button class-name="Spin"></book-button>
<book-button class-name="Yoga"></book-button>
<p id="status" role="status"></p>
<script src="app.js"></script>
== solve app.js
class BookButton extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<button type="button">Book a spot</button>';
    const button = root.querySelector('button');
    button.addEventListener('click', () => {
      button.dispatchEvent(new CustomEvent('book', { bubbles: true, composed: true, detail: { spots: 1 } }));
    });
  }
}
customElements.define('book-button', BookButton);

document.addEventListener('book', (event) => {
  document.querySelector('#status').textContent =
    `${event.detail.spots} spot booked for ${event.target.getAttribute('class-name')}`;
});
== wrong app.js | letting it bubble but not leave the shadow tree
class BookButton extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<button type="button">Book a spot</button>';
    const button = root.querySelector('button');
    button.addEventListener('click', () => {
      button.dispatchEvent(new CustomEvent('book', { bubbles: true, detail: { spots: 1 } }));
    });
  }
}
customElements.define('book-button', BookButton);

document.addEventListener('book', (event) => {
  document.querySelector('#status').textContent =
    `${event.detail.spots} spot booked for ${event.target.getAttribute('class-name')}`;
});
== tests
const press = async (i) => user.click($$('book-button')[i].shadowRoot.querySelector('button'));

test('the page hears which class was booked', async () => {
  await press(0);
  expect($('#status')).toHaveTextContent('1 spot booked for Spin');
  await press(1);
  expect($('#status')).toHaveTextContent('1 spot booked for Yoga');
});
test('the event reaches any listener further up, with its detail', async () => {
  let got;
  window.addEventListener('book', (e) => { got = { spots: e.detail?.spots, from: e.target.tagName }; });
  await press(0);
  expect(got).toEqual({ spots: 1, from: 'BOOK-BUTTON' });
});
== hint
`new CustomEvent('book', { ... })` takes `bubbles`, `composed` and `detail`.
== hint
You can also dispatch from `this` (the host, which is in the page already). Then `bubbles` alone is enough.
== why
`bubbles` says the event travels upwards. `composed` says it may cross a shadow boundary. An event from a real click has both, and one you create has neither unless you ask.
@end

## Taking part in forms

An `<input>` inside a shadow tree doesn't belong to the form around your element, so its value is never submitted. To fix that, the element itself joins the form:

```js
class MyField extends HTMLElement {
  static formAssociated = true;
  constructor() {
    super();
    this.internals = this.attachInternals();
  }
  choose(value) {
    this.internals.setFormValue(value); // sent under the element's name="..."
  }
  formResetCallback() {
    // the form was reset: clear yourself
  }
}
```

`attachInternals()` gives an `ElementInternals` object, your element's private line to the browser. It can also mark the element invalid with `setValidity`.

@web html A star rating a form understands
Build `<star-rating name="rating">`. In its shadow tree put five real radio buttons labelled **1 star** to **5 stars** (visible words are fine, style them later). The chosen number is submitted with the form under the element's name. Resetting the form clears it. Two ratings on one page must not affect each other.
== file app.js
class StarRating extends HTMLElement {
  // your element
}
customElements.define('star-rating', StarRating);

document.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.querySelector('#out').textContent = `room: ${data.get('room')}, food: ${data.get('food')}`;
});
== file index.html
<form>
  <p>The room <star-rating name="room"></star-rating></p>
  <p>The food <star-rating name="food"></star-rating></p>
  <button>Send</button>
  <button type="reset">Clear</button>
</form>
<p id="out" role="status"></p>
<script src="app.js"></script>
== solve app.js
class StarRating extends HTMLElement {
  static formAssociated = true;

  constructor() {
    super();
    this.internals = this.attachInternals();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = [1, 2, 3, 4, 5]
      .map((n) => `<label><input type="radio" name="stars" value="${n}"> ${n} ${n === 1 ? 'star' : 'stars'}</label>`)
      .join(' ');
    root.addEventListener('change', (event) => this.internals.setFormValue(event.target.value));
  }

  formResetCallback() {
    for (const radio of this.shadowRoot.querySelectorAll('input')) radio.checked = false;
    this.internals.setFormValue(null);
  }
}
customElements.define('star-rating', StarRating);

document.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.querySelector('#out').textContent = `room: ${data.get('room')}, food: ${data.get('food')}`;
});
== wrong app.js | radio buttons in the shadow tree, which the form never sees
class StarRating extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = [1, 2, 3, 4, 5]
      .map((n) => `<label><input type="radio" name="stars" value="${n}"> ${n} ${n === 1 ? 'star' : 'stars'}</label>`)
      .join(' ');
  }
}
customElements.define('star-rating', StarRating);

document.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.querySelector('#out').textContent = `room: ${data.get('room')}, food: ${data.get('food')}`;
});
== wrong app.js | forgetting the reset, so the old value is still sent after Clear
class StarRating extends HTMLElement {
  static formAssociated = true;

  constructor() {
    super();
    this.internals = this.attachInternals();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = [1, 2, 3, 4, 5]
      .map((n) => `<label><input type="radio" name="stars" value="${n}"> ${n} ${n === 1 ? 'star' : 'stars'}</label>`)
      .join(' ');
    root.addEventListener('change', (event) => this.internals.setFormValue(event.target.value));
  }
}
customElements.define('star-rating', StarRating);

document.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.querySelector('#out').textContent = `room: ${data.get('room')}, food: ${data.get('food')}`;
});
== tests
const star = (which, name) => within($$('star-rating')[which].shadowRoot).getByRole('radio', { name });
const send = () => user.click(screen.getByRole('button', { name: 'Send' }));

test('the chosen numbers are submitted under each name', async () => {
  await user.click(star(0, '4 stars'));
  await user.click(star(1, '1 star'));
  await send();
  expect($('#out')).toHaveTextContent('room: 4, food: 1');
});
test('each rating keeps its own choice', async () => {
  await user.click(star(0, '5 stars'));
  await user.click(star(1, '2 stars'));
  expect(star(0, '5 stars')).toBeChecked();
});
test('clearing the form clears the ratings', async () => {
  await user.click(star(0, '3 stars'));
  await user.click(screen.getByRole('button', { name: 'Clear' }));
  expect(star(0, '3 stars')).not.toBeChecked();
  await send();
  expect($('#out')).toHaveTextContent('room: null');
});
== hint
Start with `static formAssociated = true` and, in the constructor, `this.attachInternals()` and `this.attachShadow(...)`.
== hint
Radios with the same `name` are one group, and each shadow tree is separate, so both elements can use the same name inside.
== hint
On `change`, call `this.internals.setFormValue(event.target.value)`. In `formResetCallback`, uncheck the radios and set the value to `null`.
== why
Real radio buttons bring arrow keys, focus and screen reader support with them, so you build only what's new: the form value. A row of clickable `div`s would have needed all of it by hand.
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
? Why does the name need a hyphen?
So the browser can tell your elements from its own. HTML will never add an element with a hyphen in the common namespace, so your name can't collide with a future one.
? Should I use a library?
Lit is a small one that removes most of the redrawing code. The elements it makes are still standard custom elements.
@end

@card What's the difference between an attribute and a property? :: An attribute is text written in the HTML. A property is a value on the object, and it's the current one.
@card What makes <code>attributeChangedCallback</code> run for <code>count</code>? :: Listing <code>'count'</code> in <code>static observedAttributes</code>.
@card Where should a custom element start and stop a timer? :: Start in <code>connectedCallback</code>, stop in <code>disconnectedCallback</code>. Both can run many times.
@card What must an event have to leave a shadow tree and travel up the page? :: <code>composed: true</code> and <code>bubbles: true</code>.
