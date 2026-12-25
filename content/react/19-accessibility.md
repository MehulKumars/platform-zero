---
title: Accessible React
goal: Keep names, focus and announcements right when the screen changes without a page load.
min: 30
needs: react/refs, react/routing
---
Some people use your app with a keyboard and no mouse. Some use a **screen reader**, a program that reads the page aloud or sends it to a braille display. Click through this drawn screen and find what would stop them.

@inspect A garden shop's order box
== html
<div class="card">
  <h2>Order seeds</h2>
  <input type="text" placeholder="Quantity">
  <button class="bin">
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="2"/></svg>
  </button>
  <div class="fake">Add to basket</div>
  <p class="red">4 packets left</p>
  <a href="#terms">Delivery terms</a>
</div>
== css
:host { display: block; font: 15px system-ui; color: #222; }
.card { display: grid; gap: 10px; justify-items: start; padding: 16px; background: #fff; border: 1px solid #ccc; }
h2 { margin: 0; font-size: 18px; }
input, button, .fake { font: inherit; padding: 6px 10px; }
.fake { background: #146c43; color: #fff; border-radius: 4px; }
.red { color: #b42318; margin: 0; }
== issues
input :: A box named only by its placeholder | The hint disappears as soon as you type, and it was never meant to be the name. Give the box a `<label>`.
.bin :: A button with a picture and no words | A screen reader says "button" and nothing else. Give it a name, such as `aria-label="Remove item"`.
.fake :: A div dressed as a button | The keyboard can't reach it, and it isn't announced as a button. Use `<button>`.
== why
Each of these looks fine to a mouse user with good sight. A browser builds a second description of the page for assistive tools, and it can only describe what the HTML says.
@end

## Start with the right element

A `<button>` can be reached with Tab, pressed with Enter or Space, and is announced as a button. A `<div onClick>` does none of that. To rebuild it you'd add `role="button"`, `tabIndex={0}` and two key handlers, and you'd still be likely to get one wrong. Use `<button>` for actions, `<a>` or `<Link>` for going somewhere, and `<input>`, `<select>` and `<label>` for forms.

Every control needs a **name**: the words a screen reader says for it, and the words a voice control user speaks to press it.

@rule Where a control gets its name
| Control | Name it with |
|---|---|
| Button or link with text | the text itself |
| Button with only an icon | `aria-label="..."`, and `aria-hidden="true"` on the icon |
| Text box, select, checkbox | a `<label>` around it, or `<label htmlFor={id}>` |
| Dialog, tab list, region | `aria-label`, or `aria-labelledby={idOfAHeading}` |

In JSX, `for` is written `htmlFor`. The `aria-*` attributes keep their hyphens, unlike most props.
@end

Ids must be unique on the page, and a component may be drawn twice. `useId()` gives each copy its own, so write `const id = useId()` and build from it: `id`, `id + '-error'`.

Two more attributes describe what's going on. `aria-describedby` points at the id of extra text, such as an error message, which is read after the name. A button that shows and hides something, called a **disclosure**, says which state it's in with `aria-expanded={open}`.

@web react Names, errors and a disclosure
The app draws this postcode checker twice. Give each box a **Postcode** label of its own, name the icon button **Check postcode**, link the error to its box and mark the box invalid, and turn **Delivery times** into a real disclosure button.
== file src/PostcodeCheck.jsx
import { useState } from 'react';

export default function PostcodeCheck() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

  function check(e) {
    e.preventDefault();
    setError(code.trim() ? '' : 'Type a postcode first');
  }

  return (
    <form onSubmit={check}>
      <input placeholder="Postcode" value={code} onChange={(e) => setCode(e.target.value)} />
      <button>
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M1 7h11M8 3l4 4-4 4" stroke="currentColor" strokeWidth="2" fill="none" />
        </svg>
      </button>
      {error && <p>{error}</p>}
      <div onClick={() => setOpen(!open)}>Delivery times</div>
      {open && <p>Tuesdays and Fridays</p>}
    </form>
  );
}
== lock src/App.jsx
import PostcodeCheck from './PostcodeCheck.jsx';

export default function App() {
  return (
    <main>
      <h2>Home</h2>
      <PostcodeCheck />
      <h2>Work</h2>
      <PostcodeCheck />
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/PostcodeCheck.jsx
import { useId, useState } from 'react';

export default function PostcodeCheck() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const id = useId();

  function check(e) {
    e.preventDefault();
    setError(code.trim() ? '' : 'Type a postcode first');
  }

  return (
    <form onSubmit={check}>
      <label htmlFor={id}>Postcode</label>
      <input
        id={id}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        aria-invalid={error !== ''}
        aria-describedby={error ? id + '-error' : undefined}
      />
      <button aria-label="Check postcode">
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M1 7h11M8 3l4 4-4 4" stroke="currentColor" strokeWidth="2" fill="none" />
        </svg>
      </button>
      {error && <p id={id + '-error'}>{error}</p>}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>Delivery times</button>
      {open && <p>Tuesdays and Fridays</p>}
    </form>
  );
}
== wrong src/PostcodeCheck.jsx | typing the id by hand, so both copies share it
import { useState } from 'react';

export default function PostcodeCheck() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

  function check(e) {
    e.preventDefault();
    setError(code.trim() ? '' : 'Type a postcode first');
  }

  return (
    <form onSubmit={check}>
      <label htmlFor="postcode">Postcode</label>
      <input id="postcode" value={code} onChange={(e) => setCode(e.target.value)} aria-invalid={error !== ''} aria-describedby={error ? 'postcode-error' : undefined} />
      <button aria-label="Check postcode">&rarr;</button>
      {error && <p id="postcode-error">{error}</p>}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>Delivery times</button>
      {open && <p>Tuesdays and Fridays</p>}
    </form>
  );
}
== wrong src/PostcodeCheck.jsx | making the disclosure a button but leaving it as type submit and silent about its state
import { useId, useState } from 'react';

export default function PostcodeCheck() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const id = useId();

  function check(e) {
    e.preventDefault();
    setError(code.trim() ? '' : 'Type a postcode first');
  }

  return (
    <form onSubmit={check}>
      <label htmlFor={id}>Postcode</label>
      <input id={id} value={code} onChange={(e) => setCode(e.target.value)} aria-invalid={error !== ''} aria-describedby={error ? id + '-error' : undefined} />
      <button aria-label="Check postcode">&rarr;</button>
      {error && <p id={id + '-error'}>{error}</p>}
      <button onClick={() => setOpen(!open)}>Delivery times</button>
      {open && <p>Tuesdays and Fridays</p>}
    </form>
  );
}
== tests
test('each copy has its own Postcode label', () => {
  expect(screen.getAllByLabelText('Postcode')).toHaveLength(2);
});
test('each icon button is named Check postcode', () => {
  expect(screen.getAllByRole('button', { name: /check postcode/i })).toHaveLength(2);
});
test('the error belongs to the box it is about', async () => {
  await user.click(screen.getAllByRole('button', { name: /check postcode/i })[1]);
  const [first, second] = screen.getAllByLabelText('Postcode');
  expect(second).toBeInvalid();
  expect(first).not.toBeInvalid();
  const ids = (second.getAttribute('aria-describedby') ?? '').split(' ');
  expect(ids.map((x) => document.getElementById(x)?.textContent).join(' ')).toContain('Type a postcode first');
});
test('Delivery times opens from the keyboard and says it is open', async () => {
  const button = screen.getAllByRole('button', { name: 'Delivery times' })[0];
  expect(button).toHaveAttribute('aria-expanded', 'false');
  button.focus();
  await user.keyboard('{Enter}');
  expect(button).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByText('Tuesdays and Fridays')).toBeVisible();
  expect($$('[aria-invalid="true"]')).toHaveLength(0);
});
== hint
`const id = useId();`, then `htmlFor={id}` on the label and `id={id}` on the input. The error gets `id + '-error'`.
== hint
A button inside a form submits it unless you say `type="button"`.
== why
The labels, the description and the states are all plain HTML. React's part is `useId`, which keeps two copies from pointing at each other.
@end

## Say what changed

When a sighted person adds something to a basket, a number in the corner changes and they see it. A screen reader reads what you're on, so a change elsewhere passes silently. A **live region** is an element whose changes are read out. `role="status"` waits for a pause, which suits "Saved" or "3 results". `role="alert"` interrupts, so keep it for errors.

One catch matters in React. The region has to be on the page **before** its text changes, because the screen reader watches an element it already knows about. `{saved && <p role="status">Saved</p>}` adds the region and the words in the same commit, and it often goes unannounced. Keep the element and change what's inside it. `role="alert"` is the exception: it's usually announced even when it arrives with its message.

@web react A basket that speaks
Name each **+** button after its product, for example "Add Rye loaf". The count must be announced from the very first item.
== file src/App.jsx
import { useState } from 'react';

const LOAVES = ['Rye loaf', 'Seed loaf', 'Flatbread'];

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <main>
      <h1>Bakery</h1>
      <ul>
        {LOAVES.map((loaf) => (
          <li key={loaf}>
            {loaf} <button onClick={() => setCount(count + 1)}>+</button>
          </li>
        ))}
      </ul>
      {count > 0 && <p role="status">In your basket: {count}</p>}
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';

const LOAVES = ['Rye loaf', 'Seed loaf', 'Flatbread'];

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <main>
      <h1>Bakery</h1>
      <ul>
        {LOAVES.map((loaf) => (
          <li key={loaf}>
            {loaf}{' '}
            <button aria-label={`Add ${loaf}`} onClick={() => setCount(count + 1)}>+</button>
          </li>
        ))}
      </ul>
      <p role="status">{count > 0 ? `In your basket: ${count}` : ''}</p>
    </main>
  );
}
== wrong src/App.jsx | a key that replaces the region on every change
import { useState } from 'react';

const LOAVES = ['Rye loaf', 'Seed loaf', 'Flatbread'];

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <main>
      <h1>Bakery</h1>
      <ul>
        {LOAVES.map((loaf) => (
          <li key={loaf}>
            {loaf} <button aria-label={`Add ${loaf}`} onClick={() => setCount(count + 1)}>+</button>
          </li>
        ))}
      </ul>
      <p key={count} role="status">In your basket: {count}</p>
    </main>
  );
}
== wrong src/App.jsx | naming the buttons but still adding the region with its first message
import { useState } from 'react';

const LOAVES = ['Rye loaf', 'Seed loaf', 'Flatbread'];

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <main>
      <h1>Bakery</h1>
      <ul>
        {LOAVES.map((loaf) => (
          <li key={loaf}>
            {loaf} <button aria-label={`Add ${loaf}`} onClick={() => setCount(count + 1)}>+</button>
          </li>
        ))}
      </ul>
      {count > 0 && <p role="status">In your basket: {count}</p>}
    </main>
  );
}
== tests
test('each button says which loaf it adds', () => {
  for (const loaf of ['Rye loaf', 'Seed loaf', 'Flatbread']) {
    expect(screen.getByRole('button', { name: `Add ${loaf}` })).toBeVisible();
  }
});
test('the same live region is there from the start and gets the count', async () => {
  const region = screen.getByRole('status');
  await user.click(screen.getByRole('button', { name: 'Add Rye loaf' }));
  expect(region.isConnected, 'the region was replaced').toBe(true);
  expect(region).toHaveTextContent('1');
  await user.click(screen.getByRole('button', { name: 'Add Flatbread' }));
  expect(region.isConnected, 'the region was replaced').toBe(true);
  expect(region).toHaveTextContent('2');
});
== hint
`aria-label` can be built like any string: `` aria-label={`Add ${loaf}`} ``.
== hint
Always draw the `<p role="status">`. Let the condition choose its text, not whether it exists.
== why
React keeps the same DOM node and changes its text, which is what a screen reader listens for. A new `key` would throw the node away, as you learned with state.
@end

## Don't lose the keyboard's place

**Focus** is the element that receives key presses. A keyboard user's place on the page *is* the focused element. When React removes that element, focus falls back to the whole page, and the next Tab starts again from the top. Nothing in React moves it for you.

@walk jsx Deleting the middle row
A reading list with a Remove button on each row. The reader presses Enter on the second one.
== code
function remove(index) {
  const neighbour = books[index + 1] ?? books[index - 1];
  const target = neighbour ? buttons.current.get(neighbour.id) : heading.current;
  target.focus();
  setBooks(books.filter((_, i) => i !== index));
}
== step
| row rows: Remove Atlas | Remove Bees | Remove Clouds
| focus = "Remove Bees"
`buttons.current` is a `Map` from a book's id to its button, filled by callback refs, as in the refs lesson.
== step 2
| neighbour = "Clouds"
The row that will take this one's place is the next one. For the last row there's no next, so `??` falls back to the previous one.
== step 3 4
| focus = "Remove Clouds"
| ask: Will focus stay there when React redraws? :: yes, that button isn't removed | no, every redraw resets focus
Clouds' button is already on the page and will still be there afterwards, so it can be focused right away. With an empty list, the target is the heading, which needs `tabIndex={-1}` to accept focus.
== step 5
| row rows: Remove Atlas | Remove Clouds
React removes the Bees row. Its `key` tells React that Clouds is the same row as before, so that button stays, with focus on it.
@end

If the place to go **doesn't exist yet**, such as a row you're about to add, you have to wait for the commit. Use `flushSync` around the update and focus on the next line, or focus from an Effect.

@web react Remove without getting lost
After removing a place, focus the next place's Remove button, or the previous one if it was last. When none are left, focus the **Saved places** heading.
== file src/App.jsx
import { useState } from 'react';

const START = [
  { id: 'a', name: 'Allotment' },
  { id: 'b', name: 'Bakery' },
  { id: 'c', name: 'Clinic' },
];

export default function App() {
  const [places, setPlaces] = useState(START);

  function remove(index) {
    setPlaces(places.filter((_, i) => i !== index));
  }

  return (
    <main>
      <h1>Saved places</h1>
      <ul>
        {places.map((place, index) => (
          <li key={place.id}>
            {place.name} <button onClick={() => remove(index)}>Remove {place.name}</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useRef, useState } from 'react';

const START = [
  { id: 'a', name: 'Allotment' },
  { id: 'b', name: 'Bakery' },
  { id: 'c', name: 'Clinic' },
];

export default function App() {
  const [places, setPlaces] = useState(START);
  const buttons = useRef(new Map());
  const heading = useRef(null);

  function remove(index) {
    const neighbour = places[index + 1] ?? places[index - 1];
    (neighbour ? buttons.current.get(neighbour.id) : heading.current).focus();
    setPlaces(places.filter((_, i) => i !== index));
  }

  return (
    <main>
      <h1 ref={heading} tabIndex={-1}>Saved places</h1>
      <ul>
        {places.map((place, index) => (
          <li key={place.id}>
            {place.name}{' '}
            <button
              ref={(node) => {
                buttons.current.set(place.id, node);
                return () => buttons.current.delete(place.id);
              }}
              onClick={() => remove(index)}
            >
              Remove {place.name}
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
== wrong src/App.jsx | sending focus to the heading every time, which loses the place in the list
import { useRef, useState } from 'react';

const START = [
  { id: 'a', name: 'Allotment' },
  { id: 'b', name: 'Bakery' },
  { id: 'c', name: 'Clinic' },
];

export default function App() {
  const [places, setPlaces] = useState(START);
  const heading = useRef(null);

  function remove(index) {
    heading.current.focus();
    setPlaces(places.filter((_, i) => i !== index));
  }

  return (
    <main>
      <h1 ref={heading} tabIndex={-1}>Saved places</h1>
      <ul>
        {places.map((place, index) => (
          <li key={place.id}>
            {place.name} <button onClick={() => remove(index)}>Remove {place.name}</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
== wrong src/App.jsx | only looking for a next row, so removing the last one drops focus
import { useRef, useState } from 'react';

const START = [
  { id: 'a', name: 'Allotment' },
  { id: 'b', name: 'Bakery' },
  { id: 'c', name: 'Clinic' },
];

export default function App() {
  const [places, setPlaces] = useState(START);
  const buttons = useRef(new Map());

  function remove(index) {
    const neighbour = places[index + 1];
    if (neighbour) buttons.current.get(neighbour.id).focus();
    setPlaces(places.filter((_, i) => i !== index));
  }

  return (
    <main>
      <h1>Saved places</h1>
      <ul>
        {places.map((place, index) => (
          <li key={place.id}>
            {place.name} <button ref={(node) => { buttons.current.set(place.id, node); }} onClick={() => remove(index)}>Remove {place.name}</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
== tests
const press = async (name) => {
  screen.getByRole('button', { name }).focus();
  await user.keyboard('{Enter}');
};
test('removing a middle place moves to the next one', async () => {
  await press('Remove Bakery');
  expect(screen.queryByRole('button', { name: 'Remove Bakery' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Remove Clinic' })).toHaveFocus();
});
test('removing the last place moves to the previous one', async () => {
  await press('Remove Clinic');
  expect(screen.getByRole('button', { name: 'Remove Bakery' })).toHaveFocus();
});
test('removing the only place left moves to the heading', async () => {
  await press('Remove Allotment');
  await press('Remove Bakery');
  await press('Remove Clinic');
  expect(screen.getByRole('heading', { name: 'Saved places' })).toHaveFocus();
});
== hint
Work out where to go **before** you change the list, while `index` still points at the right neighbours.
== hint
Keep a `Map` of buttons in a ref. The heading needs a ref and `tabIndex={-1}`, so script can focus it without adding it to the Tab order.
== why
The reader stays where they were working. Three removals take three presses of Enter, with no Tabbing in between.
@end

A change of route is the same problem, only bigger. When a browser loads a new page it announces it and starts from the top. A single-page app does neither, so you set the title and focus the new page's heading, as you did in the routing lesson.

@quiz A colleague adds `autoFocus` to the first box of every panel, so focus "is always somewhere sensible". When does moving focus on its own help?
- On every screen, because a keyboard user saves a Tab press | On a page that just loaded, it skips the heading and whatever explains the form, and on a phone it may open the keyboard over half the screen.
+ Right after the person asks for something that needs typing, such as pressing "Add a note" | They asked for the box, so taking them there is what they expect.
- Whenever new content appears, so it gets noticed | Stealing focus while someone types elsewhere is worse than silence. A live region announces without moving them.
@end

## Dialogs

The `<dialog>` element does most of the work if you open it with `showModal()`. That's a method on the DOM node, so you need a ref. A modal dialog moves focus to the first control inside it, so put the safe choice first. It also keeps Tab away from the page behind it, closes on Escape, and returns focus to where it was when it closes.

The `open` attribute shows the box without any of that. And if you remove an open dialog from the page without calling `close()`, focus isn't returned.

@web react Ask before cancelling
Replace the home-made box with a `<dialog>` named by its heading. **Keep booking** and Escape close it, and it must open again afterwards. **Yes, cancel it** removes the booking, shows "Booking cancelled" in a status region, and puts focus somewhere that still exists: the main heading.
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [booked, setBooked] = useState(true);
  const [asking, setAsking] = useState(false);

  return (
    <main>
      <h1>Your booking</h1>
      {booked && <button onClick={() => setAsking(true)}>Cancel booking</button>}
      {!booked && <p>Booking cancelled</p>}
      {asking && (
        <div className="overlay">
          <h2>Cancel this booking?</h2>
          <button onClick={() => setAsking(false)}>Keep booking</button>
          <button onClick={() => { setBooked(false); setAsking(false); }}>Yes, cancel it</button>
        </div>
      )}
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useId, useRef, useState } from 'react';

export default function App() {
  const [booked, setBooked] = useState(true);
  const dialog = useRef(null);
  const heading = useRef(null);
  const titleId = useId();

  function cancel() {
    dialog.current.close();
    heading.current.focus();
    setBooked(false);
  }

  return (
    <main>
      <h1 ref={heading} tabIndex={-1}>Your booking</h1>
      {booked && <button onClick={() => dialog.current.showModal()}>Cancel booking</button>}
      <p role="status">{booked ? '' : 'Booking cancelled'}</p>
      <dialog ref={dialog} aria-labelledby={titleId}>
        <h2 id={titleId}>Cancel this booking?</h2>
        <button onClick={() => dialog.current.close()}>Keep booking</button>
        <button onClick={cancel}>Yes, cancel it</button>
      </dialog>
    </main>
  );
}
== wrong src/App.jsx | using the open attribute, which shows a box that isn't modal
import { useId, useRef, useState } from 'react';

export default function App() {
  const [booked, setBooked] = useState(true);
  const [asking, setAsking] = useState(false);
  const heading = useRef(null);
  const titleId = useId();

  return (
    <main>
      <h1 ref={heading} tabIndex={-1}>Your booking</h1>
      {booked && <button onClick={() => setAsking(true)}>Cancel booking</button>}
      <p role="status">{booked ? '' : 'Booking cancelled'}</p>
      <dialog open={asking} aria-labelledby={titleId}>
        <h2 id={titleId}>Cancel this booking?</h2>
        <button onClick={() => setAsking(false)}>Keep booking</button>
        <button onClick={() => { setAsking(false); setBooked(false); heading.current.focus(); }}>Yes, cancel it</button>
      </dialog>
    </main>
  );
}
== wrong src/App.jsx | keeping "asking" in state and never hearing that Escape closed the dialog
import { useEffect, useId, useRef, useState } from 'react';

export default function App() {
  const [booked, setBooked] = useState(true);
  const [asking, setAsking] = useState(false);
  const dialog = useRef(null);
  const heading = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (asking) dialog.current.showModal();
    else dialog.current.close();
  }, [asking]);

  return (
    <main>
      <h1 ref={heading} tabIndex={-1}>Your booking</h1>
      {booked && <button onClick={() => setAsking(true)}>Cancel booking</button>}
      <p role="status">{booked ? '' : 'Booking cancelled'}</p>
      <dialog ref={dialog} aria-labelledby={titleId}>
        <h2 id={titleId}>Cancel this booking?</h2>
        <button onClick={() => setAsking(false)}>Keep booking</button>
        <button onClick={() => { dialog.current.close(); setAsking(false); setBooked(false); heading.current.focus(); }}>Yes, cancel it</button>
      </dialog>
    </main>
  );
}
== wrong src/App.jsx | a real dialog, but focus is left nowhere once the Cancel button is gone
import { useId, useRef, useState } from 'react';

export default function App() {
  const [booked, setBooked] = useState(true);
  const dialog = useRef(null);
  const titleId = useId();

  return (
    <main>
      <h1>Your booking</h1>
      {booked && <button onClick={() => dialog.current.showModal()}>Cancel booking</button>}
      <p role="status">{booked ? '' : 'Booking cancelled'}</p>
      <dialog ref={dialog} aria-labelledby={titleId}>
        <h2 id={titleId}>Cancel this booking?</h2>
        <button onClick={() => dialog.current.close()}>Keep booking</button>
        <button onClick={() => { dialog.current.close(); setBooked(false); }}>Yes, cancel it</button>
      </dialog>
    </main>
  );
}
== tests
const openIt = () => user.click(screen.getByRole('button', { name: 'Cancel booking' }));
test('it opens as a modal dialog with a name, and focus goes inside', async () => {
  await openIt();
  const box = screen.getByRole('dialog', { name: 'Cancel this booking?' });
  expect(box.matches(':modal'), 'the dialog is not modal').toBe(true);
  expect(box.contains(document.activeElement)).toBe(true);
});
test('Escape closes it, focus returns, and it opens again', async () => {
  await openIt();
  await user.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(screen.getByRole('button', { name: 'Cancel booking' })).toHaveFocus();
  await openIt();
  expect(screen.getByRole('dialog')).toBeVisible();
});
test('Keep booking closes it and keeps the booking', async () => {
  await openIt();
  await user.click(screen.getByRole('button', { name: 'Keep booking' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByRole('button', { name: 'Cancel booking' })).toHaveFocus();
});
test('cancelling announces it and focus lands on the heading', async () => {
  const region = screen.queryByRole('status');
  expect(region, 'the status region should be there from the start').not.toBeNull();
  await openIt();
  await user.click(screen.getByRole('button', { name: 'Yes, cancel it' }));
  expect(region).toHaveTextContent('Booking cancelled');
  expect(screen.getByRole('heading', { name: 'Your booking' })).toHaveFocus();
});
== hint
`const dialog = useRef(null)`, then `dialog.current.showModal()` in the button's handler and `dialog.current.close()` to close. The element already knows whether it's open, so you don't need state for that.
== hint
`aria-labelledby` takes the id of the `<h2>`. For the last check, close first, then focus the heading, which needs `tabIndex={-1}`.
== why
`close()` sends focus back to the Cancel button, and then you move it on, because that button is about to disappear. If you do keep your own `open` state, listen to the dialog's `onClose` so Escape can't leave the two disagreeing.
@end

## Keys for bigger widgets

Some widgets have agreed keyboard behaviour, written down in the W3C's ARIA Authoring Practices. In a set of **tabs**, Tab enters the list once and the arrow keys move between the tabs. To make that work, only the selected tab has `tabIndex={0}` and the others have `tabIndex={-1}`, a pattern called **roving tabindex**. A list drawn top to bottom uses Up and Down, with `aria-orientation="vertical"`.

Moving past either end should wrap around, which is a job for `%`.

@predict js What does this print?
const count = 3;

console.log((0 - 1) % count);
console.log((0 - 1 + count) % count);
console.log((2 + 1) % count);
== options
2\n2\n0
-1\n2\n0
-1\n2\n3
== output
-1
2
0
== why
In JavaScript `%` keeps the sign of the number on the left, so going up from the first tab gives -1, which is no tab at all. Adding `count` before the `%` keeps the result between 0 and 2.
@end

The arrows can **select** as they move, which is right when panels appear at once. When a panel is slow to show, the arrows only move focus, and Enter or Space selects.

@web react Vertical tabs, by keyboard
Turn these buttons into vertical tabs. Up and Down move focus and wrap, Home and End jump to the ends, and only Enter, Space or a click changes the panel. Tab leaves the list after one stop.
== file src/App.jsx
import { useState } from 'react';

const TOPICS = [
  { id: 'delivery', name: 'Delivery', text: 'We deliver on weekdays.' },
  { id: 'returns', name: 'Returns', text: 'Send things back within 30 days.' },
  { id: 'payment', name: 'Payment', text: 'Cards and bank transfer.' },
];

export default function App() {
  const [selected, setSelected] = useState(0);

  return (
    <main>
      <div>
        {TOPICS.map((topic, i) => (
          <button key={topic.id} onClick={() => setSelected(i)}>{topic.name}</button>
        ))}
      </div>
      <div>{TOPICS[selected].text}</div>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useRef, useState } from 'react';

const TOPICS = [
  { id: 'delivery', name: 'Delivery', text: 'We deliver on weekdays.' },
  { id: 'returns', name: 'Returns', text: 'Send things back within 30 days.' },
  { id: 'payment', name: 'Payment', text: 'Cards and bank transfer.' },
];

export default function App() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef([]);

  function move(e, i) {
    const n = TOPICS.length;
    const to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    tabs.current[to].focus();
  }

  return (
    <main>
      <div role="tablist" aria-label="Help topics" aria-orientation="vertical">
        {TOPICS.map((topic, i) => (
          <button
            key={topic.id}
            id={'tab-' + topic.id}
            role="tab"
            aria-selected={i === selected}
            aria-controls={'panel-' + topic.id}
            tabIndex={i === selected ? 0 : -1}
            ref={(node) => { tabs.current[i] = node; }}
            onClick={() => setSelected(i)}
            onKeyDown={(e) => move(e, i)}
          >
            {topic.name}
          </button>
        ))}
      </div>
      {TOPICS.map((topic, i) => (
        <div key={topic.id} role="tabpanel" id={'panel-' + topic.id} aria-labelledby={'tab-' + topic.id} tabIndex={0} hidden={i !== selected}>
          {topic.text}
        </div>
      ))}
    </main>
  );
}
== wrong src/App.jsx | selecting as the arrows move, which this widget should not do
import { useRef, useState } from 'react';

const TOPICS = [
  { id: 'delivery', name: 'Delivery', text: 'We deliver on weekdays.' },
  { id: 'returns', name: 'Returns', text: 'Send things back within 30 days.' },
  { id: 'payment', name: 'Payment', text: 'Cards and bank transfer.' },
];

export default function App() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef([]);

  function move(e, i) {
    const n = TOPICS.length;
    const to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    tabs.current[to].focus();
    setSelected(to);
  }

  return (
    <main>
      <div role="tablist" aria-label="Help topics" aria-orientation="vertical">
        {TOPICS.map((topic, i) => (
          <button key={topic.id} id={'tab-' + topic.id} role="tab" aria-selected={i === selected} aria-controls={'panel-' + topic.id} tabIndex={i === selected ? 0 : -1} ref={(node) => { tabs.current[i] = node; }} onClick={() => setSelected(i)} onKeyDown={(e) => move(e, i)}>{topic.name}</button>
        ))}
      </div>
      {TOPICS.map((topic, i) => (
        <div key={topic.id} role="tabpanel" id={'panel-' + topic.id} aria-labelledby={'tab-' + topic.id} tabIndex={0} hidden={i !== selected}>{topic.text}</div>
      ))}
    </main>
  );
}
== wrong src/App.jsx | right roles and arrows, but every tab is still its own Tab stop
import { useRef, useState } from 'react';

const TOPICS = [
  { id: 'delivery', name: 'Delivery', text: 'We deliver on weekdays.' },
  { id: 'returns', name: 'Returns', text: 'Send things back within 30 days.' },
  { id: 'payment', name: 'Payment', text: 'Cards and bank transfer.' },
];

export default function App() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef([]);

  function move(e, i) {
    const n = TOPICS.length;
    const to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    tabs.current[to].focus();
  }

  return (
    <main>
      <div role="tablist" aria-label="Help topics" aria-orientation="vertical">
        {TOPICS.map((topic, i) => (
          <button key={topic.id} id={'tab-' + topic.id} role="tab" aria-selected={i === selected} aria-controls={'panel-' + topic.id} ref={(node) => { tabs.current[i] = node; }} onClick={() => setSelected(i)} onKeyDown={(e) => move(e, i)}>{topic.name}</button>
        ))}
      </div>
      {TOPICS.map((topic, i) => (
        <div key={topic.id} role="tabpanel" id={'panel-' + topic.id} aria-labelledby={'tab-' + topic.id} tabIndex={0} hidden={i !== selected}>{topic.text}</div>
      ))}
    </main>
  );
}
== tests
const tab = (name) => screen.getByRole('tab', { name });
test('the tabs and their panel are announced as what they are', () => {
  expect(screen.getByRole('tablist', { name: 'Help topics' })).toHaveAttribute('aria-orientation', 'vertical');
  expect(tab('Delivery')).toHaveAttribute('aria-selected', 'true');
  expect(tab('Returns')).toHaveAttribute('aria-selected', 'false');
  expect(screen.getByRole('tabpanel', { name: 'Delivery' })).toHaveTextContent('weekdays');
});
test('arrows move and wrap without changing the panel', async () => {
  await user.tab();
  expect(tab('Delivery')).toHaveFocus();
  await user.keyboard('{ArrowUp}');
  expect(tab('Payment')).toHaveFocus();
  await user.keyboard('{ArrowDown}');
  expect(tab('Delivery')).toHaveFocus();
  await user.keyboard('{ArrowDown}');
  expect(tab('Returns')).toHaveFocus();
  expect(screen.getByRole('tabpanel', { name: 'Delivery' })).toBeVisible();
});
test('Home and End jump, and Enter selects', async () => {
  await user.tab();
  await user.keyboard('{End}');
  expect(tab('Payment')).toHaveFocus();
  await user.keyboard('{Enter}');
  expect(tab('Payment')).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByRole('tabpanel', { name: 'Payment' })).toHaveTextContent('bank transfer');
  await user.keyboard('{Home}');
  expect(tab('Delivery')).toHaveFocus();
});
test('Tab goes from the list straight to the panel', async () => {
  await user.tab();
  await user.tab();
  expect(screen.getByRole('tabpanel', { name: 'Delivery' })).toHaveFocus();
});
== hint
Keep the buttons. Add `role="tab"`, `aria-selected`, `aria-controls` and a `tabIndex` that depends on `selected`. Put `role="tablist"` on the box around them.
== hint
In `onKeyDown`, work out the index to go to and call `.focus()` on that button, using an array of refs. Don't call `setSelected` there: a button already turns Enter and Space into a click.
== hint
Each panel gets `role="tabpanel"`, `aria-labelledby` with its tab's id, `tabIndex={0}`, and `hidden` when it isn't selected.
== why
Two separate things now exist: which tab has focus, which the browser remembers, and which tab is selected, which is your state. The wrong versions come from treating them as one.
@end

## Movement

React 19.3 has a `<ViewTransition>` component that animates what changes during a transition. Some people feel sick when large things slide around, and set their system to reduce motion. React doesn't switch its animations off for them, so you do. CSS can read the setting:

```css
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none !important;
  }
}
```

Add the same kind of rule for your other animations. The screen still changes, only without the travel.

@ask
? Is adding ARIA always an improvement?
No. A wrong role or label hides what the element really is. Use the native element first, and add ARIA for what HTML can't say, such as `aria-expanded` or tabs.
? How do I test this without a screen reader?
Put the mouse away and use the page with the keyboard. Then run an automatic checker such as the one in your browser's developer tools. It finds missing names, but it can't judge whether focus went somewhere sensible, so try a screen reader for flows that matter. Windows has Narrator built in, and Apple devices have VoiceOver.
? Do component libraries handle all of this?
Headless libraries such as React Aria or Radix handle much of the focus and key behaviour. You still write the names, and you still decide where focus goes after your own actions.
@end

@card Where does focus go when React removes the focused element? :: To the page body. Move it yourself, to a neighbour or a heading.
@card Why keep a <code>role="status"</code> element on the page while it's empty? :: A screen reader announces changes in a region it already knows. One added together with its text is often missed.
@card What does <code>showModal()</code> give that the <code>open</code> attribute doesn't? :: A modal dialog: focus moves in, the page behind is out of reach, Escape closes it and focus returns.
@card What is roving tabindex? :: One item in a group has <code>tabIndex={0}</code> and the rest -1, so Tab enters once and arrow keys move inside.
