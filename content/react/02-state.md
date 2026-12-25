---
title: State
goal: Keep changing facts in state and update them correctly.
min: 27
needs: react/components
---
A component gets props from outside and can't change them. Yet screens change: a menu opens, a box fills with text, a basket grows. Press the button here and see how far an ordinary variable gets you.

@demo react A counter that forgets
Press the button a few times and watch the console.
== file src/App.jsx
export default function App() {
  let count = 0;

  function add() {
    count = count + 1;
    console.log('count is now', count);
  }

  return <button onClick={add}>Pressed {count} times</button>;
}
== file src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('the variable changes but the screen does not', async () => {
  await user.click(screen.getByRole('button'));
  await user.click(screen.getByRole('button'));
  expect(logs()).toContain('count is now 2');
  expect(screen.getByRole('button')).toHaveTextContent('Pressed 0 times');
});
== why
The variable did go up. Nobody told React to draw the screen again, and if it had, `let count = 0` would have started over.
@end

A component runs from top to bottom each time React draws it. A local variable is made fresh by that run and forgotten after it.

So you need two things: a value that **survives** until the next drawing, and a way to **ask for** a new drawing. `useState` gives you both.

```jsx
import { useState } from 'react';

const [count, setCount] = useState(0);
```

It returns an array of two, which the square brackets unpack: the value for this drawing, and a **setter** that stores the next one. The `0` is the starting value, used the first time only. A function whose name starts with `use`, like this one, is called a **Hook**. Call Hooks at the top level of a component, never inside an `if` or a loop.

An **event handler** is the function you pass to a prop such as `onClick` or `onChange`. You pass the function, and React calls it when the event happens. Setters mostly go in there.

@quiz Which part asks React to draw again?
- `count` | That's only the value for this drawing. Reading it changes nothing.
+ `setCount(...)` | Right. Calling it stores the next value and tells React this component needs drawing again.
- `useState(0)` | That line reads the stored value. The 0 is used only the first time.

@end
@web react Make it count
Fix the counter so the button shows how often it was pressed. Add a **Reset** button that sets it back to 0.
== file src/App.jsx
export default function App() {
  let count = 0;

  return <button onClick={() => { count = count + 1; }}>Pressed {count} times</button>;
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <button onClick={() => setCount(count + 1)}>Pressed {count} times</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </>
  );
}
== wrong src/App.jsx | calling the setter while drawing, instead of passing a function
import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <button onClick={setCount(count + 1)}>Pressed {count} times</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </>
  );
}
== tests
test('starts at 0', () => {
  expect(screen.getByRole('button', { name: /pressed/i })).toHaveTextContent('Pressed 0 times');
});
test('goes up with every press', async () => {
  const button = screen.getByRole('button', { name: /pressed/i });
  await user.click(button);
  await user.click(button);
  expect(button).toHaveTextContent('Pressed 2 times');
});
test('Reset goes back to 0', async () => {
  await user.click(screen.getByRole('button', { name: /pressed/i }));
  await user.click(screen.getByRole('button', { name: 'Reset' }));
  expect(screen.getByRole('button', { name: /pressed/i })).toHaveTextContent('Pressed 0 times');
});
== hint
Import `useState` from `react` and replace the `let` line with `const [count, setCount] = useState(0);`.
== hint
A component returns one thing. Wrap two buttons in `<>` and `</>`.
== hint
`onClick` wants a function to call later: `onClick={() => setCount(count + 1)}`.
== why
`onClick={setCount(count + 1)}` would call the setter during drawing, which asks for another drawing, which calls it again. React stops that with "Too many re-renders".
@end

Each use of a component on screen is an **instance**, and each instance has its own state. Draw `<Counter />` twice and you get two counts that know nothing about each other.

## Each drawing has its own values

Here's the part that surprises almost everyone. `count` is a `const`. During one drawing it never changes, whatever you call.

@rule State is a snapshot
1. Each time React calls your component, `useState` hands it the value as it is **for that call**.
2. Every function made during that call, including event handlers, sees that same value, however late it runs.
3. A setter doesn't touch that variable. It stores a value for the **next** call and asks React to make one.
@end

@walk jsx Click, then click again before the alert fires
A button shows an alert 3 seconds after you press it. Another button adds one.
== code
function App() {
  const [count, setCount] = useState(0);
  function later() {
    setTimeout(() => alert(count), 3000);
  }
  return (
    <>
      <button onClick={() => setCount(count + 1)}>Add ({count})</button>
      <button onClick={later}>Show later</button>
    </>
  );
}
== step 2
| row Calls of App: #1 count=0
**Call.** React calls `App`. In this call `count` is 0, and both handlers are made next to that 0.
== step 8 9
**Commit.** React puts the two buttons on the page, and the browser paints them.
== step 4
| row Waiting timers: alert(count) from call #1
You press **Show later**. The handler from call #1 starts a timer. The function inside the timer can see one `count`, the one from call #1.
== step 8
| stored = 1
You press **Add** within 3 seconds. The handler runs `setCount(0 + 1)`. React stores 1. The `count` of call #1 is still 0.
== step 2
| row Calls of App: #1 count=0 | #2 count=1
**Call** again. This is a new run of the function with a new `count` that is 1, and new handlers beside it.
== step 8
**Compare and commit.** React compares what call #2 returned with call #1. One piece of text differs, so it changes "Add (0)" to "Add (1)" in the page.
== step 4
| ask: The 3 seconds are up. What does the alert show? :: 0 | 1 | undefined
| row Waiting timers:
| alert shows = 0
The timer holds the function from call #1, so it shows 0, although the screen says 1. Nothing is broken: you asked about the count at the moment you pressed.
@end

@predict js What does this print?
// Calling render() stands for React calling your component.
let stored = 0;
function render() {
  const count = stored;
  return {
    add: () => { stored = count + 1; },
    report: () => console.log(count, stored),
  };
}

const first = render();
first.add();
first.report();
first.add();
const second = render();
second.report();
== options
0 1\n1 1
1 1\n2 2
0 1\n2 2
== output
0 1
1 1
== why
`first` was made while `count` was 0, and it keeps that 0 for good. So its second `add()` stores `0 + 1` again, and `stored` stays 1. Only a new call of `render` sees 1.
== step 2 3 4
| stored = 0
| count in first = 0
`render()` copies the stored 0 into `count`. The two functions it returns close over that `count`.
== step 6
| stored = 1
`first.add()` stores `0 + 1`.
== step 7
| out: 0 1
`first` still sees its own `count`, 0, while `stored` is 1.
== step 6
`first.add()` again: `count` is still 0, so it stores 1 again.
== step 3 4
| count in second = 1
A new call of `render` reads the stored 1.
== step 7
| out: 1 1
`second` sees 1.
@end

@why Why a value doesn't change under your feet
Picture a handler that shows a total, waits for the server and then sends "what you saw". If `count` could change halfway, the message could disagree with the screen the person pressed the button on.

A fixed value per call keeps one drawing consistent: the text, the handlers and anything they start all agree. The price is that "the newest value" isn't in your variable. When you need it, you ask for it, as below.
@end

## Updating from the value before

When the next value depends on the last one, pass the setter a function. React calls it with the newest stored value, including changes still waiting. It's called an **updater**.

```jsx
setCount((c) => c + 1);
```

@spot jsx One line makes this "add three" button add only one. Which?
== code
function add3() {
  const steps = 3;  ~~ A plain constant. Nothing wrong here.
  for (let i = 0; i < steps; i++) {  ~~ The loop does run three times.
    setCount(count + 1); //!!
  }
}
== why
`count` is the value from this drawing, so every turn of the loop asks for the same number. Write `setCount((c) => c + 1)`.
@end

## Change objects by replacing them

When you call a setter, React compares the new value with the current one using `Object.is`, which for objects and arrays means "is this the very same one?". If it is, React assumes nothing changed and skips the drawing. So an object you edited in place looks unchanged.

@web react A profile that won't update
Typing in the name box should update the greeting, without losing the city.
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [person, setPerson] = useState({ name: 'Ada', city: 'London' });

  function rename(name) {
    person.name = name;
    setPerson(person);
  }

  return (
    <form>
      <label>
        Name <input value={person.name} onChange={(e) => rename(e.target.value)} />
      </label>
      <p>{person.name} lives in {person.city}</p>
    </form>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';

export default function App() {
  const [person, setPerson] = useState({ name: 'Ada', city: 'London' });

  function rename(name) {
    setPerson({ ...person, name });
  }

  return (
    <form>
      <label>
        Name <input value={person.name} onChange={(e) => rename(e.target.value)} />
      </label>
      <p>{person.name} lives in {person.city}</p>
    </form>
  );
}
== wrong src/App.jsx | replacing the whole object and losing the other fields
import { useState } from 'react';

export default function App() {
  const [person, setPerson] = useState({ name: 'Ada', city: 'London' });

  function rename(name) {
    setPerson({ name });
  }

  return (
    <form>
      <label>
        Name <input value={person.name} onChange={(e) => rename(e.target.value)} />
      </label>
      <p>{person.name} lives in {person.city}</p>
    </form>
  );
}
== tests
test('typing changes the greeting', async () => {
  const box = screen.getByLabelText('Name');
  await user.clear(box);
  await user.type(box, 'Grace');
  expect($('p')).toHaveTextContent('Grace lives in');
});
test('the city stays', async () => {
  await user.type(screen.getByLabelText('Name'), '!');
  expect($('p')).toHaveTextContent('Ada! lives in London');
});
== hint
React needs a **new** object. The old one, changed inside, looks the same to it.
== hint
`{ ...person, name }` copies every field, then puts in the new name.
== why
Copy, change the copy, and hand React the copy. The same goes for arrays: `[...items, extra]`, never `items.push(extra)`.
@end

`...person` copies the fields one level deep. A field that holds another object isn't copied: the new object points at the same inner one.

@predict js What does this print?
const before = { name: 'Ada', address: { city: 'Leeds' } };
const after = { ...before };
after.address.city = 'York';

console.log(after === before);
console.log(after.address === before.address);
console.log(before.address.city);
== output
false
true
York
== why
The spread made a new outer object, so the first line is `false`. `address` was copied as a reference to the same inner object, so writing through `after` changed `before` too.
@end

@rule Updating nested state
Make a new object or array at **every level on the path** from the top down to the thing that changes. Everything off the path can be reused as it is.

| To change a list | Use |
|---|---|
| add | `[...items, extra]` |
| remove | `items.filter((x) => x.id !== id)` |
| replace one | `items.map((x) => x.id === id ? { ...x, done: true } : x)` |

`push`, `splice`, `sort` and `items[0] = ...` edit the original, so don't use them on state.
@end

@web react Change the city, keep the rest
Typing in **City** should update the label under the form. The street and postcode must stay, and the state you were given must never be edited.
== file src/App.jsx
import { useState } from 'react';
import { start } from './data.js';

export default function App() {
  const [order, setOrder] = useState(start);

  function moveTo(city) {
    order.customer.address.city = city;
    setOrder({ ...order });
  }

  const { name, address } = order.customer;
  return (
    <main>
      <label>
        City <input value={address.city} onChange={(e) => moveTo(e.target.value)} />
      </label>
      <p>{name}, {address.street}, {address.city} {address.postcode}</p>
    </main>
  );
}
== lock src/data.js
export const start = {
  id: 41,
  customer: {
    name: 'Imran Shah',
    address: { street: '8 Mill Lane', city: 'Leeds', postcode: 'LS2 7AB' },
  },
};
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';
import { start } from './data.js';

export default function App() {
  const [order, setOrder] = useState(start);

  function moveTo(city) {
    setOrder({
      ...order,
      customer: {
        ...order.customer,
        address: { ...order.customer.address, city },
      },
    });
  }

  const { name, address } = order.customer;
  return (
    <main>
      <label>
        City <input value={address.city} onChange={(e) => moveTo(e.target.value)} />
      </label>
      <p>{name}, {address.street}, {address.city} {address.postcode}</p>
    </main>
  );
}
== wrong src/App.jsx | copying only the outer object, so the inner ones are still edited in place
import { useState } from 'react';
import { start } from './data.js';

export default function App() {
  const [order, setOrder] = useState(start);

  function moveTo(city) {
    const next = { ...order };
    next.customer.address.city = city;
    setOrder(next);
  }

  const { name, address } = order.customer;
  return (
    <main>
      <label>
        City <input value={address.city} onChange={(e) => moveTo(e.target.value)} />
      </label>
      <p>{name}, {address.street}, {address.city} {address.postcode}</p>
    </main>
  );
}
== wrong src/App.jsx | putting the city at the top level instead of copying down the path
import { useState } from 'react';
import { start } from './data.js';

export default function App() {
  const [order, setOrder] = useState(start);

  function moveTo(city) {
    setOrder({ ...order, city });
  }

  const { name, address } = order.customer;
  return (
    <main>
      <label>
        City <input value={address.city} onChange={(e) => moveTo(e.target.value)} />
      </label>
      <p>{name}, {address.street}, {address.city} {address.postcode}</p>
    </main>
  );
}
== tests
test('typing a city updates the label and keeps the rest', async () => {
  const box = screen.getByLabelText('City');
  await user.clear(box);
  await user.type(box, 'Hull');
  expect($('p')).toHaveTextContent('Imran Shah, 8 Mill Lane, Hull LS2 7AB');
});
test('the object you started with is never edited', async () => {
  await user.type(screen.getByLabelText('City'), 'x');
  const { start } = await load('src/data.js');
  expect(start.customer.address.city).toBe('Leeds');
});
== hint
The path to the city is `order`, `customer`, `address`. That's three objects, so three spreads.
== hint
Start with `setOrder({ ...order, customer: { ...order.customer, address: ... } })` and fill in the last part the same way.
== why
The broken version appears to work, because `{ ...order }` is new at the top and React redraws. It has still edited the old data underneath, so anything that kept the previous order, such as an undo button, now holds the new city.
@end

## The starting value, and storing functions

`useState(readDrafts())` calls `readDrafts` on **every** drawing, because JavaScript works out the argument before calling `useState`, which then ignores it. Pass the function itself, `useState(readDrafts)`, and React calls it on the first drawing only. That's a **lazy initialiser**.

React therefore treats any function you hand to `useState` or to a setter as something to call. To store a function, wrap it: `useState(() => format)` and `setFormat(() => otherFormat)`.

@quiz `const [greet, setGreet] = useState(sayHello);` where `sayHello(name)` returns `'Hello ' + name`. What is in `greet`?
- The function `sayHello` | It would be with `useState(() => sayHello)`.
+ The string `'Hello undefined'` | Right. React takes a function to be an initialiser, calls it with no arguments and stores the result.
- `undefined` | The initialiser returns a string, so that string is stored.
@end

## Choosing what to keep

Most state bugs start with storing too much, or storing it in a shape that allows nonsense.

@rule Shaping state
1. **Group what changes together.** `x` and `y` of a pointer are one `position`.
2. **No contradictions.** `isSending` and `isSent` can both be true. A single `status` of `'typing'`, `'sending'`, `'sent'` or `'failed'` can't.
3. **Nothing you can work out.** With `items` in state, `count` is `items.length`, calculated while drawing.
4. **No fact twice.** Store `selectedId`, not a second copy of the selected item.
5. **Not deeply nested** if you can avoid it. A flat list of items with a `parentId` each is easier to update than boxes inside boxes.
@end

@web react Three flags that can't agree
A courier form keeps `isSending`, `isSent` and `failed` separately. Send with the address `nowhere`, correct it and send again: the error stays beside the success. Replace the three flags with one `status`. While sending, the button is disabled. Show the alert **Couldn't send** only after a failed try, and **Parcel booked** only after a good one.
== file src/App.jsx
import { useState } from 'react';
import { send } from './courier.js';

export default function App() {
  const [address, setAddress] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [failed, setFailed] = useState(false);

  async function book() {
    setIsSending(true);
    try {
      await send(address);
      setIsSent(true);
    } catch {
      setFailed(true);
    }
    setIsSending(false);
  }

  return (
    <main>
      <label>
        Address <input value={address} onChange={(e) => setAddress(e.target.value)} />
      </label>
      <button onClick={book} disabled={isSending}>Book pickup</button>
      {failed && <p role="alert">Couldn't send</p>}
      {isSent && <p role="status">Parcel booked</p>}
    </main>
  );
}
== lock src/courier.js
// Pretends to be a server. Addresses without a number are refused.
export function send(address) {
  return new Promise((resolve, reject) => {
    setTimeout(() => (/\d/.test(address) ? resolve() : reject(new Error('no number'))), 300);
  });
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';
import { send } from './courier.js';

export default function App() {
  const [address, setAddress] = useState('');
  const [status, setStatus] = useState('typing');

  async function book() {
    setStatus('sending');
    try {
      await send(address);
      setStatus('sent');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <main>
      <label>
        Address <input value={address} onChange={(e) => setAddress(e.target.value)} />
      </label>
      <button onClick={book} disabled={status === 'sending'}>Book pickup</button>
      {status === 'failed' && <p role="alert">Couldn't send</p>}
      {status === 'sent' && <p role="status">Parcel booked</p>}
    </main>
  );
}
== wrong src/App.jsx | switching to a status but never entering the sending state
import { useState } from 'react';
import { send } from './courier.js';

export default function App() {
  const [address, setAddress] = useState('');
  const [status, setStatus] = useState('typing');

  async function book() {
    try {
      await send(address);
      setStatus('sent');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <main>
      <label>
        Address <input value={address} onChange={(e) => setAddress(e.target.value)} />
      </label>
      <button onClick={book} disabled={status === 'sending'}>Book pickup</button>
      {status === 'failed' && <p role="alert">Couldn't send</p>}
      {status === 'sent' && <p role="status">Parcel booked</p>}
    </main>
  );
}
== tests
async function bookWith(address) {
  const box = screen.getByLabelText('Address');
  await user.clear(box);
  await user.type(box, address);
  await user.click(screen.getByRole('button', { name: 'Book pickup' }));
}
const button = () => screen.getByRole('button', { name: 'Book pickup' });

test('the button is disabled while sending', async () => {
  await bookWith('4 Oak Road');
  expect(button()).toBeDisabled();
  await screen.findByText('Parcel booked');
  expect(button()).toBeEnabled();
});
test('a refused address shows the alert and no success', async () => {
  await bookWith('nowhere');
  await screen.findByRole('alert');
  expect(screen.queryByText('Parcel booked')).toBeNull();
  expect(button()).toBeEnabled();
});
test('a good second try clears the alert', async () => {
  await bookWith('nowhere');
  await screen.findByRole('alert');
  await bookWith('4 Oak Road');
  await screen.findByText('Parcel booked');
  expect(screen.queryByRole('alert')).toBeNull();
});
== hint
How many of these can the form be at once: typing, sending, sent, failed? Exactly one.
== hint
`const [status, setStatus] = useState('typing')`. Set it to `'sending'` before the `await`, then to `'sent'` or `'failed'`.
== hint
Work out what to show from it: `disabled={status === 'sending'}`, `status === 'failed' && ...`.
== why
With one `status`, setting `'sent'` also means "not failed any more", with no second call to forget. Eight combinations of three flags became four values that all make sense.
@end

@ask
? Why doesn't `count` change right after I call `setCount`?
Because `count` belongs to the call that's already running. The new value arrives with the next call. If you need it right away, work it out first: `const next = count + 1; setCount(next); save(next);`.
? Does setting the same value draw again?
Usually not. If `Object.is` says the new value is the current one, React skips it. It may still call your component once before deciding, without touching its children or the page.
? Where should a piece of state live?
In the closest component that contains everything that needs it. If two components need the same fact, move it up to their shared parent and pass it down.
@end

@card What two things does <code>useState</code> give you? :: The value for this drawing, and a setter that stores the next value and asks React to draw again.
@card You call <code>setCount(count + 1)</code> three times in one click. How much does it go up? :: By 1. All three use the same <code>count</code>. Use <code>setCount((c) =&gt; c + 1)</code>.
@card Why must you copy an object before changing it in state? :: React compares with <code>Object.is</code>. The same object means "nothing changed".
@card <code>useState(load)</code> or <code>useState(load())</code>? :: <code>useState(load)</code>: React calls it on the first drawing only. <code>load()</code> runs on every drawing.
