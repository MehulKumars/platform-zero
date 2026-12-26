---
title: State
goal: Keep changing facts in state and update them correctly.
min: 20
v: 2
needs: react/components, js/closures
---
Screens change: a menu opens, a basket grows, a button counts. In your to-do app you changed a variable and then called `render()`. Try the first half alone in React.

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

The console shows 2 and the button still says 0. A component's local variable is made fresh by each call and forgotten after it, and nobody asked React to call the function again.

## Remember a value and ask for a new screen

You need two things: a value that **survives** until the next call, and a way to **ask for** that next call. React gives you both in one line.

@anatomy jsx The line that gives a component a memory
import { useState } from 'react';
const [count, setCount] = useState(0);
== part useState :: Hook | Imported from `react`.
== part count :: Value | What's stored, as it is for this call.
== part setCount :: Setter | Stores the next value and asks React to call the component again.
== part 0 :: Start | Used the first time only.
@end

@word ~state :: A value React keeps for a component between calls, such as how many times a button was pressed.
@word setter :: The second thing `useState` returns, a function that stores a new value, such as `setCount`.
@word Hook, Hooks :: A React function whose name starts with `use`. Call it at the top of a component, never inside an `if` or a loop.

An **event handler** is the function you give to a prop such as `onClick`. You pass the function, and React calls it when the event happens. Setters mostly go in there.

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

@pic Two counters, two memories
<svg viewBox="0 0 460 130">
  <rect class="box" x="10" y="12" width="210" height="106" rx="12"/>
  <text class="code" x="115" y="40">&lt;Counter /&gt;</text>
  <rect class="main" x="55" y="56" width="120" height="44" rx="8"/>
  <text x="115" y="84">count: 3</text>
  <rect class="box" x="240" y="12" width="210" height="106" rx="12"/>
  <text class="code" x="345" y="40">&lt;Counter /&gt;</text>
  <rect class="main" x="285" y="56" width="120" height="44" rx="8"/>
  <text x="345" y="84">count: 0</text>
</svg>
== alt
Two Counter components on one screen, one holding 3 and the other 0.
@end

Each use of a component on screen is an **instance**, and each instance has its own state.

## Each call has its own values

`count` is a `const`. During one call of your component it never changes, whatever you call. Every function made in that call, handlers included, sees that same value, however late it runs. This is often called a **snapshot**.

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
**Commit**. React puts the two buttons on the page, and the browser paints them.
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

### When the next value depends on the last

Pass the setter a function. React calls it with the newest stored value, including changes still waiting. It's called an **updater**.

@anatomy jsx A value or a function
setCount(count + 1);
setCount((c) => c + 1);
== part count + 1 :: A value | Worked out now, from this call's snapshot.
== part (c) => c + 1 :: An updater | React runs it later, with the latest value as `c`.
@end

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

## Replace objects, don't edit them

A setter only counts if the value is different. React checks with `Object.is`, which for objects and arrays asks "is this the very same one?".

@pic Why an edit goes unnoticed
<svg viewBox="0 0 460 210">
  <text class="soft start" x="10" y="22">edited in place</text>
  <rect class="box" x="10" y="34" width="100" height="44" rx="8"/>
  <text x="60" y="62">old</text>
  <rect class="box" x="350" y="34" width="100" height="44" rx="8"/>
  <text x="400" y="62">new</text>
  <rect class="bad" x="160" y="34" width="140" height="44" rx="8"/>
  <text x="230" y="62">one object</text>
  <path d="M110 56h50M350 56h-50"/>
  <text class="soft start" x="10" y="130">copied, then changed</text>
  <rect class="box" x="10" y="142" width="100" height="44" rx="8"/>
  <text x="60" y="170">old</text>
  <rect class="box" x="120" y="142" width="100" height="44" rx="8"/>
  <text x="170" y="170">Ada</text>
  <rect class="good" x="240" y="142" width="100" height="44" rx="8"/>
  <text x="290" y="170">Grace</text>
  <rect class="box" x="350" y="142" width="100" height="44" rx="8"/>
  <text x="400" y="170">new</text>
  <path d="M110 164h10M350 164h-10"/>
  <text class="soft" x="230" y="204">two objects, so React redraws</text>
</svg>
== alt
When an object is edited in place, old and new are the same object. When it's copied, old and new are two different objects and React notices.
@end

So you build a new one: `setPerson({ ...person, name })`. The spread `...person` copies the fields **one level deep**. An object inside isn't copied.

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

So make a new object at every level from the top down to the thing that changes. Anything off that path can be reused.

| To change a list | Use | Not |
|---|---|---|
| add | `[...items, extra]` | `push` |
| remove | `items.filter((x) => x.id !== id)` | `splice` |
| change one | `items.map((x) => x.id === id ? { ...x, done: true } : x)` | `items[0] = ...` |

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
Changing the nested object directly appears to work, because `{ ...order }` is new at the top and React redraws. It has still edited the old data underneath, so anything that kept the previous order, such as an undo button, now holds the new city.
@end

## Store as little as you can

Most state bugs start with storing too much, or storing it in a shape that allows nonsense.

@pic Three true or false values, or one status
<svg viewBox="0 0 460 190">
  <text class="soft start" x="10" y="22">three flags can disagree</text>
  <rect class="bad" x="10" y="34" width="140" height="44" rx="8"/>
  <text x="80" y="62">sent: true</text>
  <rect class="bad" x="160" y="34" width="140" height="44" rx="8"/>
  <text x="230" y="62">failed: true</text>
  <rect class="box" x="310" y="34" width="140" height="44" rx="8"/>
  <text x="380" y="62">sending</text>
  <text class="soft start" x="10" y="118">one status is one of four</text>
  <rect class="box" x="10" y="130" width="104" height="44" rx="8"/>
  <text x="62" y="158">typing</text>
  <rect class="box" x="122" y="130" width="104" height="44" rx="8"/>
  <text x="174" y="158">sending</text>
  <rect class="good" x="234" y="130" width="104" height="44" rx="8"/>
  <text x="286" y="158">sent</text>
  <rect class="box" x="346" y="130" width="104" height="44" rx="8"/>
  <text x="398" y="158">failed</text>
</svg>
== alt
Separate flags can say sent and failed at once. A single status holds exactly one of typing, sending, sent or failed.
@end

@rule Shaping state
1. **Group** what changes together, such as the `x` and `y` of a pointer.
2. **No contradictions.** One `status` beats several true or false values.
3. **Nothing you can work out.** With `items` in state, the count is `items.length`.
4. **No fact twice.** Store `selectedId`, not a second copy of the selected item.
5. **Keep it shallow** when you can. A flat list is easier to update than objects inside objects.
@end

The next exercise imports `send()`, a function that pretends to be a server and takes a moment to answer.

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

@deep The starting value, storing functions, and equal values
`useState(readDrafts())` calls `readDrafts` on **every** render, because JavaScript works out the argument before `useState` sees it and ignores it. `useState(readDrafts)` calls it on the first render only. That's a **lazy initialiser**.

So React treats any function you hand to `useState` or a setter as something to call. To store a function, wrap it: `useState(() => format)`, `setFormat(() => otherFormat)`.

If you set a value that `Object.is` says is the current one, React usually does nothing. It may call the component once before deciding.
@end

@ask
? Why doesn't `count` change right after I call `setCount`?
`count` belongs to the call that's already running. The new value arrives with the next call. If you need it now, work it out first: `const next = count + 1; setCount(next); save(next);`.
? Why must state be replaced and not mutated?
To **mutate** means to change an object in place. React decides whether something changed by comparing identity, so an edited object looks unchanged. In an interview, add that old values stay intact, which undo and comparisons rely on.
? Where should a piece of state live?
In the closest component that contains everything that needs it. If two components need the same fact, move it up to their shared parent and pass it down.
@end

@card What two things does <code>useState</code> give you? :: The value for this call, and a setter that stores the next value and asks React to render again.
@card You call <code>setCount(count + 1)</code> three times in one click. How much does it go up? :: By 1. All three use the same <code>count</code>. Use <code>setCount((c) =&gt; c + 1)</code>.
@card Why must you copy an object before changing it in state? :: React compares with <code>Object.is</code>. The same object means "nothing changed".
