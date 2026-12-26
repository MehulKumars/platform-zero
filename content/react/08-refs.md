---
title: Refs
goal: Reach real elements, and keep values the screen doesn't show.
min: 20
v: 2
needs: react/effects
---
A button counts how often it's been pressed, and keeps the number somewhere new. Guess what it says after three presses. Then press it, and watch the console.

@demo react A count kept in a ref
== file src/App.jsx
import { useRef } from 'react';

export default function App() {
  const presses = useRef(0);

  function press() {
    presses.current += 1;
    console.log('ref holds', presses.current);
  }

  return <button onClick={press}>Pressed {presses.current} times</button>;
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('the ref goes up and the screen does not', async () => {
  for (let i = 0; i < 3; i++) await user.click(screen.getByRole('button'));
  expect(logs()).toContain('ref holds 3');
  expect(screen.getByRole('button')).toHaveTextContent('Pressed 0 times');
});
== why
The value was kept. Changing a ref doesn't ask React to render, so the button still shows what it showed at first.
@end

The number went up, and the screen stayed as it was. That sounds like a bug. For some values it's exactly what you want.

## A box React doesn't watch

### What a ref is

A ref is an object with one property, `current`. `useRef(0)` makes it on the first render and hands you that same object on every later render. You may change `current` whenever you like, and React doesn't notice.

@anatomy jsx A ref, taken apart
const presses = useRef(0);
presses.current += 1;
== part useRef(0) :: The box | Made once, on the first render. 0 is what's in it at the start.
== part presses.current :: The contents | Read it or change it. No render follows.
@end

@word ~ref, refs :: An object with one property, `current`, that stays the same across renders and can be changed without causing one.

### State or ref

@pic Both survive renders, only one redraws
<svg viewBox="0 0 460 190">
  <rect class="main" x="10" y="14" width="200" height="50" rx="10"/>
  <text x="110" y="45">state</text>
  <path d="M110 64v34"/>
  <path class="solid" d="M102 98l8 12 8-12z"/>
  <rect class="good" x="10" y="112" width="200" height="50" rx="10"/>
  <text x="110" y="143">React renders again</text>
  <rect class="box" x="250" y="14" width="200" height="50" rx="10"/>
  <text x="350" y="45">ref</text>
  <path class="dash" d="M350 64v46"/>
  <rect class="dash" x="250" y="112" width="200" height="50" rx="10"/>
  <text x="350" y="143">nothing happens</text>
</svg>
== alt
Changing state makes React render again. Changing a ref does nothing on screen.
@end

@rule Using a ref
1. If the screen shows it, it's state. If only handlers and Effects need it, it's a ref.
2. Read and write `current` in event handlers and Effects.
3. Don't read or write `current` while rendering. The one exception is filling it once when it's still empty: `if (player.current === null) player.current = new Player();`
4. Each copy of a component on screen has its own ref, and the ref is gone when that copy is removed.
@end

@spot jsx The count under the button gets stuck. Which line is the mistake?
== code
function SaveButton() {
  const saves = useRef(0);
  const [status, setStatus] = useState('');

  function save() {
    saves.current += 1;  ~~ Changing a ref in a handler is what refs are for.
    setStatus('Saved');  ~~ Setting the same text again may render nothing new, which is fine for a status.
  }

  return (
    <>
      <button onClick={save}>Save</button>
      <p>{status}, {saves.current} times</p> //!!
    </>
  );
}
== why
The screen only picks up the ref when something else causes a render. After the first press `status` stays `'Saved'`, so the number stops moving. A value you show belongs in state.
@end

@why Why React ignores it
A timer id has to survive renders, or the Stop button can't find it. Nothing on screen depends on it, so rendering again when it changes would be wasted work. A ref is that: memory without the redraw.

Ignoring it is also why the screen won't follow. And it's why rendering mustn't read it: React assumes the same props and state give the same JSX. A render that reads a ref breaks that, so what you see depends on when the last unrelated render happened.
@end

## Reaching an element

The other job is holding the real **DOM element**, the object the browser made from your tag. Make a ref, put it on a tag, and React fills it in.

```jsx
const box = useRef(null);
<input ref={box} />     // React puts the element in box.current
box.current.focus();    // later, in a handler or an Effect
```

The important word is **later**. While your component renders for the first time, the element doesn't exist yet. Rendering only produces a description.

@walk jsx When the ref gets filled
A search box that's hidden at first, then shown by a button.
== code
function Search() {
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (open) box.current.focus();
  }, [open]);

  return (
    <>
      <button onClick={() => setOpen(true)}>Search</button>
      {open && <input ref={box} />}
    </>
  );
}
== step 9
| box.current = null
First render. `open` is false, so there's no input and nothing to fill the ref with.
== step 11
| open = true
| box.current = null
You press the button. The handler runs and calls `setOpen(true)`.
== step 12
| ask: When does box.current get the element? :: During the commit, after the input is added to the page | While the JSX is being built | When you first read it
**Render.** The JSX now describes an input. It's only a description, so the ref is still empty.
== step 12
| box.current = the input element
**Commit.** React adds the input to the DOM and then sets the ref.
== step 6
**Effect.** It runs after the commit, so the element is there and can take the focus. When the input is later removed, React sets `box.current` back to `null`.
@end

### Your own components

A component of yours can take a ref too. Since React 19, `ref` arrives as an ordinary prop, and your component decides which element gets it.

@flow The ref travels down, the element comes back
== between App | Field | The input
== steps
1 > 2 `ref={box}`
2 > 3 `ref={ref}`
3 > 1 `box.current` is this input
@end

@web react Back to the box
A nurse adds symptoms one after another. After **Add**, the box should be empty and ready for the next one, without clicking into it. Pass a ref through `Field` to its input.
== file src/App.jsx
import { useState } from 'react';
import Field from './Field.jsx';

export default function App() {
  const [text, setText] = useState('');
  const [symptoms, setSymptoms] = useState([]);

  function add(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSymptoms([...symptoms, text.trim()]);
    setText('');
  }

  return (
    <form onSubmit={add}>
      <Field label="Symptom" value={text} onChange={setText} />
      <button>Add</button>
      <ul>
        {symptoms.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ul>
    </form>
  );
}
== file src/Field.jsx
export default function Field({ label, value, onChange }) {
  return (
    <label>
      {label} <input value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useRef, useState } from 'react';
import Field from './Field.jsx';

export default function App() {
  const [text, setText] = useState('');
  const [symptoms, setSymptoms] = useState([]);
  const box = useRef(null);

  function add(e) {
    e.preventDefault();
    box.current.focus();
    if (!text.trim()) return;
    setSymptoms([...symptoms, text.trim()]);
    setText('');
  }

  return (
    <form onSubmit={add}>
      <Field ref={box} label="Symptom" value={text} onChange={setText} />
      <button>Add</button>
      <ul>
        {symptoms.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ul>
    </form>
  );
}
== solve src/Field.jsx
export default function Field({ ref, label, value, onChange }) {
  return (
    <label>
      {label} <input ref={ref} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
== wrong src/Field.jsx | using autoFocus, which only works when the input first appears
export default function Field({ label, value, onChange }) {
  return (
    <label>
      {label} <input autoFocus value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
== also src/App.jsx
import { useState } from 'react';
import Field from './Field.jsx';

export default function App() {
  const [text, setText] = useState('');
  const [symptoms, setSymptoms] = useState([]);

  function add(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSymptoms([...symptoms, text.trim()]);
    setText('');
  }

  return (
    <form onSubmit={add}>
      <Field label="Symptom" value={text} onChange={setText} />
      <button>Add</button>
      <ul>
        {symptoms.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ul>
    </form>
  );
}
== tests
test('adding lists the symptom and empties the box', async () => {
  await user.type(screen.getByLabelText('Symptom'), 'Cough');
  await user.click(screen.getByRole('button', { name: 'Add' }));
  expect(screen.getByRole('listitem')).toHaveTextContent('Cough');
  expect(screen.getByLabelText('Symptom')).toHaveValue('');
});
test('the box has focus again after pressing Add', async () => {
  await user.type(screen.getByLabelText('Symptom'), 'Fever');
  await user.click(screen.getByRole('button', { name: 'Add' }));
  expect(screen.getByLabelText('Symptom')).toHaveFocus();
});
== hint
Make a ref in `App` with `useRef(null)` and hand it to `Field` as `ref={box}`.
== hint
`Field` takes `ref` with its other props and puts it on the `input`. Then call `box.current.focus()` in `add`.
== why
Focus isn't something you can describe in JSX once and for all. It happens at a moment, so you reach for the element in the handler for that moment.
@end

## Keeping a value for later

A timer has an id, and you need it again to stop the timer. A normal variable in the component is made anew on every render, so the id is lost.

@pic A variable starts over, a ref stays
<svg viewBox="0 0 460 200">
  <text class="soft" x="120" y="24">render 1</text>
  <text class="soft" x="255" y="24">render 2</text>
  <text class="soft" x="390" y="24">render 3</text>
  <text class="start code" x="10" y="73">let</text>
  <rect class="box" x="70" y="42" width="100" height="50" rx="8"/>
  <text class="code" x="120" y="73">id 7</text>
  <rect class="bad" x="205" y="42" width="100" height="50" rx="8"/>
  <text class="code" x="255" y="73">null</text>
  <rect class="bad" x="340" y="42" width="100" height="50" rx="8"/>
  <text class="code" x="390" y="73">null</text>
  <text class="start code" x="10" y="153">ref</text>
  <rect class="main" x="70" y="122" width="370" height="50" rx="8"/>
  <text class="code" x="255" y="153">current: 7, the same box</text>
</svg>
== alt
A let variable holds the timer id in the first render and is null again in the second and third. A ref is one box that holds the id through all renders.
@end

@web react A stopwatch that won't stop
The rental desk times test rides in tenths of a second. **Stop** does nothing. Fix it, make pressing **Start** twice harmless, and don't leave a timer running if the stopwatch is removed.
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [tenths, setTenths] = useState(0);
  let timer = null;

  function start() {
    timer = setInterval(() => setTenths((t) => t + 1), 100);
  }

  function stop() {
    clearInterval(timer);
  }

  return (
    <main>
      <p data-testid="time">{(tenths / 10).toFixed(1)} s</p>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useEffect, useRef, useState } from 'react';

export default function App() {
  const [tenths, setTenths] = useState(0);
  const timer = useRef(null);

  function start() {
    if (timer.current !== null) return;
    timer.current = setInterval(() => setTenths((t) => t + 1), 100);
  }

  function stop() {
    clearInterval(timer.current);
    timer.current = null;
  }

  useEffect(() => () => clearInterval(timer.current), []);

  return (
    <main>
      <p data-testid="time">{(tenths / 10).toFixed(1)} s</p>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
    </main>
  );
}
== wrong src/App.jsx | keeping the id in a ref but starting a second timer on top of the first
import { useRef, useState } from 'react';

export default function App() {
  const [tenths, setTenths] = useState(0);
  const timer = useRef(null);

  function start() {
    timer.current = setInterval(() => setTenths((t) => t + 1), 100);
  }

  function stop() {
    clearInterval(timer.current);
  }

  return (
    <main>
      <p data-testid="time">{(tenths / 10).toFixed(1)} s</p>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
    </main>
  );
}
== tests
const time = () => screen.getByTestId('time').textContent;
const press = (name) => user.click(screen.getByRole('button', { name }));

test('Stop holds the time', async () => {
  await press('Start');
  await wait(350);
  await press('Stop');
  const held = time();
  expect(held).not.toBe('0.0 s');
  await wait(350);
  expect(time()).toBe(held);
});
test('pressing Start twice still leaves one timer, which Stop stops', async () => {
  await press('Start');
  await press('Start');
  await wait(250);
  await press('Stop');
  const held = time();
  await wait(350);
  expect(time()).toBe(held);
});
== hint
`let timer = null` runs again on every render, so by the time you press Stop the id is gone.
== hint
`const timer = useRef(null)`, then use `timer.current`. In `start`, leave early if there's a timer already.
== why
The id has to survive renders, and nothing on screen shows it. That's a ref. The Effect at the end has nothing to set up. It exists for its cleanup, which stops the timer when the component leaves the screen.
@end

## Lists and scrolling

### One ref for many rows

Hooks can't be called in a loop, so you can't call `useRef` inside `map`. Instead, `ref` also accepts a **function**. React calls it with the element when the element is added to the page. If your function returns another function, React calls that one when the element goes away.

So one ref can hold a `Map` from id to element, and each row adds and removes itself.

@demo react Jump to a table
Press a table number. Each row registers itself in the Map.
== file src/App.jsx
import { useRef } from 'react';

const tables = Array.from({ length: 20 }, (_, i) => i + 1);

export default function App() {
  const rows = useRef(new Map());

  return (
    <main>
      <button onClick={() => rows.current.get(17).scrollIntoView({ block: 'nearest' })}>Table 17</button>
      <ul>
        {tables.map((n) => (
          <li
            key={n}
            ref={(node) => {
              rows.current.set(n, node);
              return () => rows.current.delete(n);
            }}
          >
            Table {n}
          </li>
        ))}
      </ul>
    </main>
  );
}
== file src/style.css
ul { height: 120px; overflow: auto; border: 1px solid #99a; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('the button scrolls table 17 into view', async () => {
  await user.click(screen.getByRole('button'));
  await wait(50);
  expect($('ul').scrollTop).toBeGreaterThan(0);
});
== why
The function is written inline, so it's a new one on each render. React then runs the old one's returned function and calls the new one, which removes and re-adds the entry. That's harmless here.
@end

### Waiting for the DOM to catch up

Sometimes a handler changes state and needs the new element straight away, to scroll to it for example. A `set` call only queues a render, so on the next line the DOM is still the old one.

`flushSync` from `react-dom` takes a function, applies the updates made inside it, and returns once the DOM shows them.

```jsx
flushSync(() => setItems([...items, item]));
// the new element is on the page here
```

It makes React render at once instead of batching, so keep it for cases like this.

@web react Keep the newest message in view
A kitchen chat has a small scrolling box. After **Send**, the message you sent should be visible. Right now it arrives below the edge.
== file src/App.jsx
import { useRef, useState } from 'react';

const start = ['Table 4 wants no onions', 'Out of basil', 'More on the way', 'Soup is ready', 'Table 9 is waiting', 'Clearing 2'];

export default function App() {
  const [messages, setMessages] = useState(start);
  const [text, setText] = useState('');
  const list = useRef(null);

  function send(e) {
    e.preventDefault();
    if (!text) return;
    setMessages([...messages, text]);
    setText('');
  }

  return (
    <main>
      <ul ref={list}>
        {messages.map((m, i) => (
          <li key={i}>{m}</li>
        ))}
      </ul>
      <form onSubmit={send}>
        <input aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} />
        <button>Send</button>
      </form>
    </main>
  );
}
== file src/style.css
ul { height: 110px; overflow: auto; border: 1px solid #99a; }
li { line-height: 24px; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const start = ['Table 4 wants no onions', 'Out of basil', 'More on the way', 'Soup is ready', 'Table 9 is waiting', 'Clearing 2'];

export default function App() {
  const [messages, setMessages] = useState(start);
  const [text, setText] = useState('');
  const list = useRef(null);

  function send(e) {
    e.preventDefault();
    if (!text) return;
    flushSync(() => {
      setMessages([...messages, text]);
      setText('');
    });
    list.current.lastElementChild.scrollIntoView({ block: 'nearest' });
  }

  return (
    <main>
      <ul ref={list}>
        {messages.map((m, i) => (
          <li key={i}>{m}</li>
        ))}
      </ul>
      <form onSubmit={send}>
        <input aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} />
        <button>Send</button>
      </form>
    </main>
  );
}
== wrong src/App.jsx | scrolling on the line after setMessages, when the new message isn't in the DOM yet
import { useRef, useState } from 'react';

const start = ['Table 4 wants no onions', 'Out of basil', 'More on the way', 'Soup is ready', 'Table 9 is waiting', 'Clearing 2'];

export default function App() {
  const [messages, setMessages] = useState(start);
  const [text, setText] = useState('');
  const list = useRef(null);

  function send(e) {
    e.preventDefault();
    if (!text) return;
    setMessages([...messages, text]);
    setText('');
    list.current.lastElementChild.scrollIntoView({ block: 'nearest' });
  }

  return (
    <main>
      <ul ref={list}>
        {messages.map((m, i) => (
          <li key={i}>{m}</li>
        ))}
      </ul>
      <form onSubmit={send}>
        <input aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} />
        <button>Send</button>
      </form>
    </main>
  );
}
== tests
const visible = (el) => {
  const item = el.getBoundingClientRect();
  const box = $('ul').getBoundingClientRect();
  return item.top >= box.top - 2 && item.bottom <= box.bottom + 2;
};
const send = async (text) => {
  await user.type(screen.getByLabelText('Message'), text);
  await user.click(screen.getByRole('button', { name: 'Send' }));
  await wait(100);
};

test('a sent message is added to the list', async () => {
  await send('Two more soups');
  expect($('ul')).toHaveTextContent('Two more soups');
});
test('the message you just sent is in view', async () => {
  await send('Two more soups');
  expect(visible(screen.getByText('Two more soups'))).toBe(true);
});
test('it stays in view for the next one too', async () => {
  await send('First');
  await send('Second');
  expect(visible(screen.getByText('Second'))).toBe(true);
});
== hint
Where is the last `li` at the moment the line after `setMessages` runs?
== hint
Wrap the `set` calls in `flushSync(() => { ... })`, imported from `react-dom`, then scroll `list.current.lastElementChild` into view.
== why
Scrolling straight after `setMessages` reaches what was the last message a moment ago, and so stays one behind. An Effect that depends on `messages` also works. Choose it when messages can arrive from elsewhere, and `flushSync` when the scroll belongs to the press.
@end

## Actions, or state?

A ref is for actions that leave nothing behind: focus, scrolling, playing a video, measuring. What stays on screen is better described with props.

@quiz A parent needs to open and close a `Drawer` component. What's the best way?
+ Give it props: `<Drawer open={open} onClose={close} />` | Right. You can read what will be on screen from the values, and there's nothing to call at the right moment.
- Give it a ref with `open()` and `close()` methods | It works, but now the parent can't ask whether it's open while rendering, and the drawer's state is out of its reach.
- Find it with `document.querySelector` and change its style | React doesn't know you did that, and may undo it on a later render.
@end

### Offering only some actions

Sometimes a component should offer a few actions and keep its element private. With `useImperativeHandle`, the object your function returns is what lands in the parent's `ref.current`.

```jsx
function Search({ ref }) {
  const input = useRef(null);
  useImperativeHandle(ref, () => ({
    clear() {
      input.current.value = '';
      input.current.focus();
    },
  }), []);
  return <input ref={input} />;
}
```

### Put it together

The last one needs two values that survive renders and never show.

@web react Autosave that doesn't lose the last words
A clinic's note box should save half a second after typing stops, not on every key. If the note is closed during that half second, what was typed must still be saved. Opening and closing without typing must save nothing.
== file src/Note.jsx
import { useState } from 'react';
import { load, save } from './store.js';

export default function Note({ id }) {
  const [text, setText] = useState(() => load(id));

  function change(e) {
    setText(e.target.value);
    save(id, e.target.value);
  }

  return <textarea aria-label="Note" value={text} onChange={change} />;
}
== lock src/store.js
const notes = new Map();

export const load = (id) => notes.get(id) ?? '';

export function save(id, text) {
  notes.set(id, text);
  console.log(`saved ${id}: ${text}`);
}
== lock src/App.jsx
import { useState } from 'react';
import Note from './Note.jsx';

export default function App() {
  const [open, setOpen] = useState(true);

  return (
    <main>
      <button onClick={() => setOpen(!open)}>{open ? 'Close note' : 'Open note'}</button>
      {open && <Note id="room-3" />}
    </main>
  );
}
== lock src/main.jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
== solve src/Note.jsx
import { useEffect, useRef, useState } from 'react';
import { load, save } from './store.js';

export default function Note({ id }) {
  const [text, setText] = useState(() => load(id));
  const timer = useRef(null);
  const unsaved = useRef(null);

  function change(e) {
    const value = e.target.value;
    setText(value);
    unsaved.current = { id, value };
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      save(id, value);
      unsaved.current = null;
    }, 500);
  }

  useEffect(() => {
    return () => {
      if (unsaved.current === null) return;
      clearTimeout(timer.current);
      save(unsaved.current.id, unsaved.current.value);
      unsaved.current = null;
    };
  }, []);

  return <textarea aria-label="Note" value={text} onChange={change} />;
}
== wrong src/Note.jsx | debouncing in an Effect, whose cleanup throws away the pending save on close
import { useEffect, useState } from 'react';
import { load, save } from './store.js';

export default function Note({ id }) {
  const [text, setText] = useState(() => load(id));

  useEffect(() => {
    if (text === load(id)) return;
    const timer = setTimeout(() => save(id, text), 500);
    return () => clearTimeout(timer);
  }, [id, text]);

  return <textarea aria-label="Note" value={text} onChange={(e) => setText(e.target.value)} />;
}
== wrong src/Note.jsx | keeping the timer id in a plain variable, which every render resets
import { useState } from 'react';
import { load, save } from './store.js';

export default function Note({ id }) {
  const [text, setText] = useState(() => load(id));
  let timer = null;

  function change(e) {
    const value = e.target.value;
    setText(value);
    clearTimeout(timer);
    timer = setTimeout(() => save(id, value), 500);
  }

  return <textarea aria-label="Note" value={text} onChange={change} />;
}
== tests
const saves = () => logs().filter((l) => l.startsWith('saved'));
const box = () => screen.getByLabelText('Note');

test('typing and pausing saves once, with all the text', async () => {
  await user.type(box(), 'rest and fluids');
  await wait(800);
  expect(saves()).toEqual(['saved room-3: rest and fluids']);
});
test('closing before the pause ends still saves, once', async () => {
  await user.type(box(), 'call at six');
  await user.click(screen.getByRole('button', { name: 'Close note' }));
  await wait(800);
  expect(saves()).toEqual(['saved room-3: call at six']);
});
test('opening and closing without typing saves nothing', async () => {
  await user.click(screen.getByRole('button', { name: 'Close note' }));
  await wait(800);
  expect(saves()).toEqual([]);
});
== hint
Two things must survive renders and aren't shown: the timer id, and the text that hasn't been saved yet.
== hint
In `change`, cancel the old timer and start a new one. When it fires, save and mark that nothing is waiting.
== hint
An Effect with `[]` that only returns a cleanup runs that cleanup on close. There, if something is still waiting, cancel the timer and save it now.
== why
The cleanup reads refs, so it gets what was typed last, not what was there when the Effect was set up. State in that same cleanup would be the value from the first render, which is the old closure problem again.
@end

@deep Fragment refs and forwardRef
Since React 19.3 you can put a ref on `<Fragment>` when a component returns several siblings with no wrapper. You get an object that stands for the group, with methods such as `focus()`, `scrollIntoView()` and `addEventListener()`, so you don't need an extra `div` in the page.

In code written before React 19 you'll see `forwardRef((props, ref) => ...)`. A function component couldn't receive `ref` as a prop then, and this wrapper passed it in. New code doesn't need it.
@end

@ask
? Why not use a variable outside the component?
Every copy of the component would share it. Two stopwatches on one page would fight over one timer id. A ref belongs to one copy.
? When would I use useLayoutEffect with a ref?
When you must measure an element and move something before the person sees it, such as placing a tooltip. It delays painting, so use `useEffect` unless you can see a flicker.
? Can I change the DOM through a ref?
Focus, scroll and measure freely. Don't add, remove or rewrite elements that React manages, or its next commit may fail or undo your work.
@end

@card State or ref? :: State if the screen shows it. Ref if only handlers and Effects need it.
@card When is <code>ref.current</code> set for a DOM element? :: During the commit. It's null before the element is added and after it's removed.
@card How does a component of yours receive a ref in React 19? :: As an ordinary prop called <code>ref</code>.
@card Why is the DOM still old on the line after a set call? :: The call only queues a render. <code>flushSync</code> applies it at once when you must.
