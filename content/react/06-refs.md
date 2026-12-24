---
title: Refs
goal: Reach a real element, and keep values that the screen doesn't show.
min: 15
needs: react/state, react/effects
---
Guess what this button says after three presses. Then press it.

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
The value was kept. Changing a ref doesn't ask React to draw again, so the button still shows what it showed at first. That's why you shouldn't read a ref while drawing, as this button does.
@end

A **ref** is an object with one property, `current`, that React keeps for as long as the component is on screen. You may change it whenever you like. React doesn't notice.

That makes it wrong for anything you show, and right for two jobs: holding on to a real **DOM element** (the object the browser made from your tag), and keeping a value only your handlers and Effects care about.

```jsx
const box = useRef(null);
// ...
<input ref={box} />     // React puts the element in box.current
box.current.focus();    // later, in a handler or Effect
```

`box.current` is `null` until the element is on screen, so don't reach for it while drawing.

@web react Back to the box
A nurse adds symptoms one after another. After **Add**, the box should be empty and ready for the next one, without clicking into it. `ref` is an ordinary prop in React 19, so `Field` can pass it on to its input.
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
Focus isn't something you can describe in JSX once and for all. It's a thing you do at a moment, so you reach for the element.
@end

@web react A stopwatch that won't stop
The rental desk times test rides in tenths of a second. **Stop** does nothing. Fix it, and make pressing **Start** twice harmless.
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
`let timer = null` runs again on every drawing, so by the time you press Stop the id is gone.
== hint
`const timer = useRef(null)`, then use `timer.current`. In `start`, leave early if there's a timer already.
== why
The id has to survive drawings, and nothing on screen shows it. That's a ref. The last Effect stops the timer if the stopwatch leaves the screen.
@end

@spot jsx The count under the button gets stuck. Which line is the mistake?
== code
function SaveButton() {
  const saves = useRef(0);
  const [status, setStatus] = useState('');

  function save() {
    saves.current += 1;  ~~ Changing a ref in a handler is what refs are for.
    setStatus('Saved');  ~~ Setting the same text again may draw nothing new, which is fine for a status.
  }

  return (
    <>
      <button onClick={save}>Save</button>
      <p>{status}, {saves.current} times</p> //!!
    </>
  );
}
== why
The screen only reads the ref when something else causes a drawing. After the first press `status` stays `'Saved'`, so the number stops moving. A value you show belongs in state.
@end

You can also pass a **function** as `ref`. React calls it with the element when it appears, and calls the function you return when it goes. It's a tidy place to watch an element's size.

@demo react A box that knows its width
Drag the bottom right corner of the box.
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [width, setWidth] = useState(0);

  function watch(node) {
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.round(entry.contentRect.width));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }

  return (
    <div className="box" ref={watch}>
      {width}px wide: {width < 260 ? 'narrow layout' : 'wide layout'}
    </div>
  );
}
== file src/style.css
.box { width: 320px; max-width: 100%; box-sizing: border-box; padding: 16px; border: 2px dashed #66707c; resize: horizontal; overflow: auto; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('the text follows the size of the box', async () => {
  await waitFor(() => expect($('.box')).toHaveTextContent('wide layout'));
  $('.box').style.width = '200px';
  await waitFor(() => expect($('.box')).toHaveTextContent('narrow layout'));
});
== why
The width is shown on screen, so it goes into state. `watch` is a new function on every drawing, so React runs the old one's cleanup and calls the new one each time. That's harmless here, because setting the same width again changes nothing.
@end

@quiz A parent needs to open and close a `Drawer` component. What's the best way?
+ Give it props: `<Drawer open={open} onClose={...} />` | Right. You can read what will be on screen from the values, and there's nothing to call at the right moment.
- Give it a ref with `open()` and `close()` methods | It works, but now two places believe they know whether it's open.
- Find it with `document.querySelector` and change its style | React doesn't know you did that, and may undo it on the next drawing.

@end

Sometimes a parent does need to command a child, for example to focus and select one particular input inside it. `useImperativeHandle` lets the child offer a few chosen methods instead of its whole element.

```jsx
function Search({ ref }) {
  const input = useRef(null);
  useImperativeHandle(ref, () => ({ clearAndFocus() {
    input.current.value = '';
    input.current.focus();
  } }), []);
  return <input ref={input} />;
}
```

@ask
? What's `forwardRef`? I see it in older code.
Before React 19, a function component couldn't receive `ref` as a prop, and `forwardRef` was the wrapper that passed it in. New code doesn't need it.
? Why not use a variable outside the component?
Every copy of the component would share it. Two stopwatches on one page would fight over one timer id. A ref belongs to one copy.
? When would I use `useLayoutEffect`?
When you must measure an element and move something before the person sees it, such as placing a tooltip. It delays painting, so use `useEffect` unless you can see a flicker.
@end

@card State or ref? :: State if the screen shows it. Ref if only handlers and Effects need it.
@card When is `ref.current` set for a DOM element? :: After React has put it on screen. Read it in handlers and Effects, not while drawing.
@card How does a child receive a ref in React 19? :: As an ordinary prop called `ref`.
