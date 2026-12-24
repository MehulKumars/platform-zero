---
title: State
goal: Keep the facts that change in one place, and let the screen follow.
min: 12
needs: react/components
---
Props come from outside. **State** is what a component remembers by itself: an open menu, the text in a box, a count.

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

You need two things: a value that **survives** the next drawing, and a way to **ask for** a new drawing. `useState` gives you both.

```jsx
const [count, setCount] = useState(0);
```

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

## Each drawing has its own values

Here's the part that surprises almost everyone. `count` is a plain constant. During one drawing it never changes, whatever you call.

@predict js What does this print?
// One drawing, with count fixed at 0.
const count = 0;
let next = count;
const setCount = (value) => { next = value; };

setCount(count + 1);
setCount(count + 1);
setCount(count + 1);
console.log(next);
== options
1
3
0
== output
1
== why
All three calls say "set it to 0 + 1". Asking for the same thing three times still gives 1.
@end

When the next value depends on the last one, pass a function. React hands it the latest value, even in the middle of several updates.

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

React compares the old value with the new one. If you change an object in place, it's still the same object, so React sees no change.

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

@ask
? Why doesn't `count` change right after I call `setCount`?
Because `count` belongs to the drawing that's already happened. The new value arrives with the next drawing. If you need it right away, work it out first: `const next = count + 1; setCount(next); save(next);`.
? Where should a piece of state live?
In the closest component that contains everything that needs it. If two components need the same fact, move it up to their shared parent and pass it down.
? Do I need state for something I can work out?
No. If `total` comes from `items`, calculate it while drawing. Two copies of one fact will disagree sooner or later.
@end

@card What two things does `useState` give you? :: The value for this drawing, and a function that stores the next value and asks React to draw again.
@card You call `setCount(count + 1)` three times in one click. How much does it go up? :: By 1. All three use the same `count`. Use `setCount((c) => c + 1)`.
@card Why must you copy an object before changing it in state? :: React compares by identity. The same object means "nothing changed", so the screen stays as it was.
