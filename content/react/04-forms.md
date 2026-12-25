---
title: Forms
goal: Build a form that knows what was typed and says what's wrong.
min: 30
needs: react/state, react/rendering
---
Booking, signing in, searching: most of what people do to a web app goes through a form. Before you build one, guess what React does with this box.

@quiz A booking form has `<input value="Ada" />` and nothing else. Someone types a `B` in the box. What happens?
- The box shows `AdaB` | It would with plain HTML. `value` in React means something stronger than "start with this".
+ Nothing. The box still says `Ada` | Right. You told React the box shows "Ada", and it keeps that promise on every key press.
- React stops with an error | It warns in the console, but the page keeps running.

@end

An HTML input remembers its own text. That gives you two places the text could live, the input and your state, and in React you choose which one is in charge.

@rule Controlled and uncontrolled
| | Controlled | Uncontrolled |
|---|---|---|
| You write | `value={name}` or, for a checkbox, `checked={on}` | `defaultValue="Ada"` or `defaultChecked`, or nothing |
| The truth is in | your state | the input |
| To read it | use the state | look at the input when you need it, often when the form is sent |

1. `value` without `onChange` makes a read-only box.
2. A `value` of `undefined` or `null` counts as no `value`, so the input is uncontrolled.
3. An input should stay one kind for its whole life.
4. `onChange` in React runs on every keystroke, and it must put `e.target.value` into state right then.
@end

```jsx
<input value={name} onChange={(e) => setName(e.target.value)} />
<input defaultValue="Ada" name="patient" />
```

@walk jsx One keystroke in a controlled box
The box shows `Ad` and the person types `a`.
== code
const [name, setName] = useState('Ad');

return <input value={name} onChange={(e) => setName(e.target.value)} />;
== step
| input shows = Ada
| name = Ad
**The browser goes first.** The input adds the letter to its own text and fires an event. For a moment the box and the state disagree.
== step 3
| row Waiting updates: set name to "Ada"
**Handler.** `e.target.value` is what the box holds now, `'Ada'`. `setName` queues it.
== step 1
| ask: The handler has returned. What does React do next? :: calls the component again, so name is 'Ada' | changes name in the old call | reloads the input
| name = Ada
| row Waiting updates:
**Render.** React calls the component. `useState` returns `'Ada'`.
== step 3
| input shows = Ada
**Commit.** The new element says `value="Ada"` and the box already shows that, so there's nothing to change.
@end

Now remove the `setName` call and follow it again. The browser adds the letter, the state stays `'Ad'`, and React puts the box back to `Ad` because you said the box shows `name`. That's why the box in the opening question seemed dead.

@why Why React overrules the input
If the box and your state could each hold their own text, any line of code would have to guess which one was right. By forcing the box to match, React gives the text one home. Then a character counter, a preview and the data you send can't disagree with what's on screen.

The price is a render per keystroke. That's cheap for ordinary forms. When nothing needs the text until the end, leave the input uncontrolled and pay nothing.
@end

## The other kinds of field

In HTML a `textarea` keeps its text between its tags and a `select` marks one `option` as selected. React gives both a `value` prop instead, so they work like a text input.

| Field | Read in the handler | Control it with |
|---|---|---|
| text, email, number, `textarea` | `e.target.value`, a string | `value={text}` |
| checkbox | `e.target.checked`, a boolean | `checked={on}` |
| radio button | `e.target.value` of the one chosen | `checked={size === 'large'}` |
| `select` | `e.target.value` | `value={choice}` |
| `select multiple` | `[...e.target.selectedOptions].map((o) => o.value)` | `value={anArray}` |

You don't need one `useState` and one handler per box. Keep the form in one object and give each field a `name` that matches a key.

@web react A clinic appointment
Connect all three fields to state, so the sentence below the form always matches them. The checkbox should add **(first visit)**.
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [form, setForm] = useState({ name: '', visit: 'checkup', first: false });

  function change(e) {
    // Put the new value into form.
  }

  return (
    <form>
      <label>
        Your name <input name="name" />
      </label>
      <label>
        Visit type{' '}
        <select name="visit">
          <option value="checkup">checkup</option>
          <option value="vaccination">vaccination</option>
          <option value="physio">physio</option>
        </select>
      </label>
      <label>
        <input type="checkbox" name="first" /> This is my first visit
      </label>
      <p data-testid="summary">
        {form.name || 'Someone'}: {form.visit}{form.first && ' (first visit)'}
      </p>
    </form>
  );
}
== file src/style.css
label { display: block; margin-bottom: 8px; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';

export default function App() {
  const [form, setForm] = useState({ name: '', visit: 'checkup', first: false });

  function change(e) {
    const { name, type, value, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  }

  return (
    <form>
      <label>
        Your name <input name="name" value={form.name} onChange={change} />
      </label>
      <label>
        Visit type{' '}
        <select name="visit" value={form.visit} onChange={change}>
          <option value="checkup">checkup</option>
          <option value="vaccination">vaccination</option>
          <option value="physio">physio</option>
        </select>
      </label>
      <label>
        <input type="checkbox" name="first" checked={form.first} onChange={change} /> This is my first visit
      </label>
      <p data-testid="summary">
        {form.name || 'Someone'}: {form.visit}{form.first && ' (first visit)'}
      </p>
    </form>
  );
}
== wrong src/App.jsx | reading value from a checkbox, which is the text "on" whether or not it's ticked
import { useState } from 'react';

export default function App() {
  const [form, setForm] = useState({ name: '', visit: 'checkup', first: false });

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  return (
    <form>
      <label>
        Your name <input name="name" value={form.name} onChange={change} />
      </label>
      <label>
        Visit type{' '}
        <select name="visit" value={form.visit} onChange={change}>
          <option value="checkup">checkup</option>
          <option value="vaccination">vaccination</option>
          <option value="physio">physio</option>
        </select>
      </label>
      <label>
        <input type="checkbox" name="first" checked={!!form.first} onChange={change} /> This is my first visit
      </label>
      <p data-testid="summary">
        {form.name || 'Someone'}: {form.visit}{form.first && ' (first visit)'}
      </p>
    </form>
  );
}
== tests
test('the sentence follows the name and the visit type', async () => {
  await user.type(screen.getByLabelText(/your name/i), 'Meera');
  await user.selectOptions(screen.getByLabelText(/visit type/i), 'physio');
  expect(screen.getByTestId('summary')).toHaveTextContent('Meera: physio');
});
test('ticking the box adds (first visit), and unticking removes it', async () => {
  const box = screen.getByLabelText(/first visit/i);
  await user.click(box);
  expect(screen.getByTestId('summary')).toHaveTextContent('(first visit)');
  await user.click(box);
  expect(screen.getByTestId('summary')).not.toHaveTextContent('(first visit)');
});
== hint
Each field needs two things: what to show, from `form`, and `onChange={change}`. A checkbox shows `checked`, not `value`.
== hint
`e.target.name` says which field changed. `[e.target.name]: ...` uses it as the key.
== why
A checkbox's answer is `e.target.checked`. Its `value` is a label that would be sent with the form, `"on"` unless you set one.
@end
@predict js What does this print?
const guests = '2'; // what e.target.value gives you
console.log(guests + 1);
console.log(Number(guests) + 1);
== options
3\n3
21\n3
21\n21
== output
21
3
== why
`+` next to a string glues text together. Convert with `Number(...)` where you do the sum, and keep the text in state so a half-typed `-` or `1.` isn't destroyed.
@end

@spot jsx After pressing **Save**, the server receives the old nickname. Which line is wrong?
== code
function submit(e) {
  e.preventDefault();  ~~ Stops the browser loading a new page, which is wanted.
  setNickname(draft.trim());  ~~ Queues the tidied value. That part works.
  save(nickname); //!!
}
== why
`nickname` is the value from this render, and `setNickname` doesn't change it. Work the value out once and use it twice: `const next = draft.trim(); setNickname(next); save(next);`.
@end

## Submitting and saying what's wrong

Listen for `submit` on the `<form>`, not for a click on the button. It's the form that's sent, whether someone presses the button or Enter. The browser would load a new page on submit, so call `e.preventDefault()`.

Don't store error messages in state. They follow from what was typed, so work them out while rendering. The one thing to remember is **whether the person has tried to send yet**, because telling someone their email is wrong after one letter helps nobody.

@web react A bike booking that explains itself
On submit, show **Enter an email address with an @** if the email has no `@`, and **Book between 1 and 8 hours** if the hours are outside that range. Show no errors before the first try. After it, a message disappears as soon as its box is right. Also give each wrong box `aria-invalid={true}`, the attribute that tells a screen reader the value is wrong. When all is well, replace the form with **Booked for** and the email.
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [email, setEmail] = useState('');
  const [hours, setHours] = useState('1');

  return (
    <form noValidate>
      <label>
        Email <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        Hours <input type="number" value={hours} onChange={(e) => setHours(e.target.value)} />
      </label>
      <button>Book bike</button>
    </form>
  );
}
== file src/style.css
label { display: block; margin-bottom: 8px; }
.error { color: #a32020; margin: 0 0 8px; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';

export default function App() {
  const [email, setEmail] = useState('');
  const [hours, setHours] = useState('1');
  const [tried, setTried] = useState(false);
  const [booked, setBooked] = useState(false);

  const emailError = email.includes('@') ? '' : 'Enter an email address with an @';
  const hoursError = Number(hours) >= 1 && Number(hours) <= 8 ? '' : 'Book between 1 and 8 hours';

  function submit(e) {
    e.preventDefault();
    setTried(true);
    if (!emailError && !hoursError) setBooked(true);
  }

  if (booked) return <p role="status">Booked for {email}</p>;

  return (
    <form noValidate onSubmit={submit}>
      <label>
        Email{' '}
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          aria-invalid={tried && !!emailError} aria-describedby="email-error" />
      </label>
      <p id="email-error" className="error">{tried && emailError}</p>
      <label>
        Hours{' '}
        <input type="number" value={hours} onChange={(e) => setHours(e.target.value)}
          aria-invalid={tried && !!hoursError} aria-describedby="hours-error" />
      </label>
      <p id="hours-error" className="error">{tried && hoursError}</p>
      <button>Book bike</button>
    </form>
  );
}
== wrong src/App.jsx | checking while the person is still typing, before they've tried to send
import { useState } from 'react';

export default function App() {
  const [email, setEmail] = useState('');
  const [hours, setHours] = useState('1');
  const [booked, setBooked] = useState(false);

  const emailError = email.includes('@') ? '' : 'Enter an email address with an @';
  const hoursError = Number(hours) >= 1 && Number(hours) <= 8 ? '' : 'Book between 1 and 8 hours';

  function submit(e) {
    e.preventDefault();
    if (!emailError && !hoursError) setBooked(true);
  }

  if (booked) return <p role="status">Booked for {email}</p>;

  return (
    <form noValidate onSubmit={submit}>
      <label>
        Email <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!emailError} />
      </label>
      <p className="error">{emailError}</p>
      <label>
        Hours <input type="number" value={hours} onChange={(e) => setHours(e.target.value)} aria-invalid={!!hoursError} />
      </label>
      <p className="error">{hoursError}</p>
      <button>Book bike</button>
    </form>
  );
}
== wrong src/App.jsx | storing the messages at submit time, so they stay after the box has been fixed
import { useState } from 'react';

export default function App() {
  const [email, setEmail] = useState('');
  const [hours, setHours] = useState('1');
  const [errors, setErrors] = useState({ email: '', hours: '' });
  const [booked, setBooked] = useState(false);

  function submit(e) {
    e.preventDefault();
    const next = {
      email: email.includes('@') ? '' : 'Enter an email address with an @',
      hours: Number(hours) >= 1 && Number(hours) <= 8 ? '' : 'Book between 1 and 8 hours',
    };
    setErrors(next);
    if (!next.email && !next.hours) setBooked(true);
  }

  if (booked) return <p role="status">Booked for {email}</p>;

  return (
    <form noValidate onSubmit={submit}>
      <label>
        Email <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
      </label>
      <p className="error">{errors.email}</p>
      <label>
        Hours <input type="number" value={hours} onChange={(e) => setHours(e.target.value)} aria-invalid={!!errors.hours} />
      </label>
      <p className="error">{errors.hours}</p>
      <button>Book bike</button>
    </form>
  );
}
== tests
test('no complaints before the first try', async () => {
  await user.type(screen.getByLabelText(/email/i), 'sam');
  expect(document.body).not.toHaveTextContent('Enter an email address with an @');
});
test('a bad email and too many hours are both explained', async () => {
  await user.type(screen.getByLabelText(/email/i), 'sam');
  await user.clear(screen.getByLabelText(/hours/i));
  await user.type(screen.getByLabelText(/hours/i), '12');
  await user.click(screen.getByRole('button', { name: 'Book bike' }));
  expect(document.body).toHaveTextContent('Enter an email address with an @');
  expect(document.body).toHaveTextContent('Book between 1 and 8 hours');
});
test('a wrong field is marked invalid for screen readers', async () => {
  await user.click(screen.getByRole('button', { name: 'Book bike' }));
  expect(screen.getByLabelText(/email/i)).toHaveAttribute('aria-invalid', 'true');
});
test('a good booking is confirmed when Enter is pressed', async () => {
  await user.type(screen.getByLabelText(/email/i), 'sam@example.com{Enter}');
  expect(document.body).toHaveTextContent('Booked for sam@example.com');
});
test('a message goes away as soon as its box is put right', async () => {
  await user.click(screen.getByRole('button', { name: 'Book bike' }));
  await user.type(screen.getByLabelText(/email/i), 'sam@example.com');
  expect(document.body).not.toHaveTextContent('Enter an email address with an @');
});
== hint
Put `onSubmit` on the form. Inside: `e.preventDefault()`, then remember that they've tried.
== hint
`const emailError = email.includes('@') ? '' : '...'` needs no state. Show it only when `tried` is true.
== hint
Mark the box with `aria-invalid={tried && !!emailError}`.
== why
`noValidate` switches off the browser's own bubbles so your messages are the only ones. `aria-invalid` and `aria-describedby` let a screen reader say which field is wrong and why. The server still has to check everything again, because anyone can send it a request without your form.
@end

## Tying labels and messages to boxes

`aria-describedby` points from an input to the `id` of the text that explains it, and `<label htmlFor>` points from a label to its input. An `id` must be unique on the page. If your component writes `id="email"` and appears twice, the second label points at the first box.

`useId` is a Hook that returns a string that's different for each component instance and stays the same between renders. Build your ids from it: `const id = useId();` then `id={`${id}-email`}`.

@web react The same form, twice
A page has a newsletter form at the top and another at the bottom. Clicking the bottom label puts the cursor in the top box. Fix `Signup.jsx` with `useId`, for both the label and the hint.
== file src/Signup.jsx
export default function Signup({ title }) {
  return (
    <form>
      <h2>{title}</h2>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" aria-describedby="hint" />
      <p id="hint">One letter a month.</p>
    </form>
  );
}
== lock src/App.jsx
import Signup from './Signup.jsx';

export default function App() {
  return (
    <main>
      <Signup title="Get the newsletter" />
      <Signup title="Before you go" />
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/Signup.jsx
import { useId } from 'react';

export default function Signup({ title }) {
  const id = useId();
  return (
    <form>
      <h2>{title}</h2>
      <label htmlFor={`${id}-email`}>Email</label>
      <input id={`${id}-email`} type="email" aria-describedby={`${id}-hint`} />
      <p id={`${id}-hint`}>One letter a month.</p>
    </form>
  );
}
== wrong src/Signup.jsx | fixing the label and leaving the hint's id fixed
import { useId } from 'react';

export default function Signup({ title }) {
  const id = useId();
  return (
    <form>
      <h2>{title}</h2>
      <label htmlFor={id}>Email</label>
      <input id={id} type="email" aria-describedby="hint" />
      <p id="hint">One letter a month.</p>
    </form>
  );
}
== tests
test('each label focuses the box in its own form', async () => {
  const labels = screen.getAllByText('Email');
  const inputs = $$('input');
  await user.click(labels[1]);
  expect(inputs[1]).toHaveFocus();
  await user.click(labels[0]);
  expect(inputs[0]).toHaveFocus();
});
test('every id on the page is used once', () => {
  const ids = $$('[id]').map((x) => x.id).filter((x) => x !== 'root');
  expect(new Set(ids).size).toBe(ids.length);
});
test('each box is described by the hint in its own form', () => {
  for (const input of $$('input')) {
    const hint = document.getElementById(input.getAttribute('aria-describedby'));
    expect(input.closest('form').contains(hint)).toBe(true);
  }
});
== hint
Call `useId()` once at the top of `Signup`.
== hint
One id from `useId` can serve several elements if you add an ending: `` `${id}-email` `` and `` `${id}-hint` ``.
== why
Each instance gets its own id, so the component can appear any number of times. `useId` is for connecting elements. It isn't a way to make keys for list data.
@end

## Let the form keep the values

React also accepts a function as a form's `action`. When the form is sent, React calls it with a `FormData`, an object that holds every field that has a `name`. You need no `preventDefault`, and uncontrolled fields need no state at all.

@demo react A message to the front desk
Send a message and watch the box.
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [sent, setSent] = useState([]);

  function send(data) {
    setSent([...sent, data.get('message')]);
  }

  return (
    <form action={send}>
      <label>
        Message <input name="message" required />
      </label>
      <button>Send</button>
      <p>Sent: {sent.join(', ')}</p>
    </form>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== tests
test('the action reads the field and React empties it afterwards', async () => {
  const box = screen.getByLabelText('Message');
  await user.type(box, 'Running late{Enter}');
  await waitFor(() => expect(document.body).toHaveTextContent('Sent: Running late'));
  await waitFor(() => expect(box).toHaveValue(''));
});
== why
When the action finishes, React resets the uncontrolled fields, ready for the next message. No `preventDefault` is needed.
@end

`data.get(name)` gives one value. Several fields can share a name, such as a group of checkboxes, and then `get` returns only the first.

@predict js What does this print?
const data = new FormData();
data.append('extra', 'lock');
data.append('extra', 'helmet');

console.log(data.get('extra'));
console.log(data.getAll('extra'));
console.log(data.get('basket'));
== options
lock\n[ "lock", "helmet" ]\nnull
helmet\n[ "lock", "helmet" ]\nundefined
lock,helmet\n[ "lock", "helmet" ]\nnull
== output
lock
[ "lock", "helmet" ]
null
== why
`get` returns the first value under a name, `getAll` returns all of them in an array, and a name that isn't there gives `null`. An unticked checkbox isn't in the data at all.
@end

@sort Controlled or uncontrolled?
== buckets
Controlled
Uncontrolled
== items
1 A search box that filters a list as you type | Something else on screen depends on every key press.
2 A feedback form that's only read when sent | Nothing needs the value until then.
1 A message box with a "23 characters left" counter | The counter is worked out from the current text.
2 A file picker | The browser owns a file input. React can't set which file is chosen.
== why
Ask who needs the value, and when. If the screen reacts while someone types, control it. If it's only needed on send, let the input keep it.
@end


The last exercise joins this to what you know about state being lost.

@web react Three steps that remember
A rental desk books in three steps. Each step works, but press **Back** and the answers are gone. Make every answer survive going back and forward. On step 3, **Finish** with an empty name shows the alert **Enter your name**. With a name, show **Booked: City bike for 3 hours, for Ana**, with the chosen bike, hours and name. If extras were ticked, end it with **with lock, helmet**.
== file src/App.jsx
import { useState } from 'react';
import { BikeStep, ExtrasStep, NameStep } from './steps.jsx';

export default function App() {
  const [step, setStep] = useState(1);

  return (
    <main>
      <p>Step {step} of 3</p>
      {step === 1 && <BikeStep />}
      {step === 2 && <ExtrasStep />}
      {step === 3 && <NameStep />}
      {step > 1 && <button onClick={() => setStep(step - 1)}>Back</button>}
      {step < 3 && <button onClick={() => setStep(step + 1)}>Next</button>}
      {step === 3 && <button>Finish</button>}
    </main>
  );
}
== file src/steps.jsx
import { useState } from 'react';

export function BikeStep() {
  const [bike, setBike] = useState('City bike');
  const [hours, setHours] = useState('1');
  return (
    <fieldset>
      <legend>Bike</legend>
      <label>
        Type{' '}
        <select value={bike} onChange={(e) => setBike(e.target.value)}>
          <option>City bike</option>
          <option>Cargo bike</option>
          <option>E-bike</option>
        </select>
      </label>
      <label>
        Hours <input type="number" value={hours} onChange={(e) => setHours(e.target.value)} />
      </label>
    </fieldset>
  );
}

export function ExtrasStep() {
  const [extras, setExtras] = useState([]);

  function toggle(name) {
    setExtras(extras.includes(name) ? extras.filter((x) => x !== name) : [...extras, name]);
  }

  return (
    <fieldset>
      <legend>Extras</legend>
      {['lock', 'helmet'].map((name) => (
        <label key={name}>
          <input type="checkbox" checked={extras.includes(name)} onChange={() => toggle(name)} /> {name}
        </label>
      ))}
    </fieldset>
  );
}

export function NameStep() {
  const [name, setName] = useState('');
  return (
    <label>
      Your name <input value={name} onChange={(e) => setName(e.target.value)} />
    </label>
  );
}
== lock src/style.css
label { display: block; margin-bottom: 8px; }
fieldset { margin-bottom: 12px; }
[role='alert'] { color: #a32020; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/App.jsx
import { useState } from 'react';
import { BikeStep, ExtrasStep, NameStep } from './steps.jsx';

export default function App() {
  const [step, setStep] = useState(1);
  const [booking, setBooking] = useState({ bike: 'City bike', hours: '1', extras: [], name: '' });
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(false);

  function change(field, value) {
    setBooking({ ...booking, [field]: value });
  }

  function finish() {
    setTried(true);
    if (booking.name.trim()) setDone(true);
  }

  if (done) {
    const { bike, hours, name, extras } = booking;
    return (
      <p role="status">
        Booked: {bike} for {hours} hours, for {name}
        {extras.length > 0 && ` with ${extras.join(', ')}`}
      </p>
    );
  }

  return (
    <main>
      <p>Step {step} of 3</p>
      {step === 1 && <BikeStep booking={booking} change={change} />}
      {step === 2 && <ExtrasStep booking={booking} change={change} />}
      {step === 3 && <NameStep booking={booking} change={change} />}
      {tried && step === 3 && !booking.name.trim() && <p role="alert">Enter your name</p>}
      {step > 1 && <button onClick={() => setStep(step - 1)}>Back</button>}
      {step < 3 && <button onClick={() => setStep(step + 1)}>Next</button>}
      {step === 3 && <button onClick={finish}>Finish</button>}
    </main>
  );
}
== solve src/steps.jsx
export function BikeStep({ booking, change }) {
  return (
    <fieldset>
      <legend>Bike</legend>
      <label>
        Type{' '}
        <select value={booking.bike} onChange={(e) => change('bike', e.target.value)}>
          <option>City bike</option>
          <option>Cargo bike</option>
          <option>E-bike</option>
        </select>
      </label>
      <label>
        Hours <input type="number" value={booking.hours} onChange={(e) => change('hours', e.target.value)} />
      </label>
    </fieldset>
  );
}

export function ExtrasStep({ booking, change }) {
  const { extras } = booking;

  function toggle(name) {
    change('extras', extras.includes(name) ? extras.filter((x) => x !== name) : [...extras, name]);
  }

  return (
    <fieldset>
      <legend>Extras</legend>
      {['lock', 'helmet'].map((name) => (
        <label key={name}>
          <input type="checkbox" checked={extras.includes(name)} onChange={() => toggle(name)} /> {name}
        </label>
      ))}
    </fieldset>
  );
}

export function NameStep({ booking, change }) {
  return (
    <label>
      Your name <input value={booking.name} onChange={(e) => change('name', e.target.value)} />
    </label>
  );
}
== wrong src/App.jsx | giving each step a key in the hope that React remembers it
import { useState } from 'react';
import { BikeStep, ExtrasStep, NameStep } from './steps.jsx';

export default function App() {
  const [step, setStep] = useState(1);

  return (
    <main>
      <p>Step {step} of 3</p>
      {step === 1 && <BikeStep key="bike" />}
      {step === 2 && <ExtrasStep key="extras" />}
      {step === 3 && <NameStep key="name" />}
      {step > 1 && <button onClick={() => setStep(step - 1)}>Back</button>}
      {step < 3 && <button onClick={() => setStep(step + 1)}>Next</button>}
      {step === 3 && <button>Finish</button>}
    </main>
  );
}
== also src/steps.jsx
import { useState } from 'react';

export function BikeStep() {
  const [bike, setBike] = useState('City bike');
  const [hours, setHours] = useState('1');
  return (
    <fieldset>
      <legend>Bike</legend>
      <label>
        Type{' '}
        <select value={bike} onChange={(e) => setBike(e.target.value)}>
          <option>City bike</option>
          <option>Cargo bike</option>
          <option>E-bike</option>
        </select>
      </label>
      <label>
        Hours <input type="number" value={hours} onChange={(e) => setHours(e.target.value)} />
      </label>
    </fieldset>
  );
}

export function ExtrasStep() {
  return (
    <fieldset>
      <legend>Extras</legend>
      <label><input type="checkbox" /> lock</label>
      <label><input type="checkbox" /> helmet</label>
    </fieldset>
  );
}

export function NameStep() {
  return (
    <label>
      Your name <input />
    </label>
  );
}
== tests
const press = (name) => user.click(screen.getByRole('button', { name }));
const hoursBox = () => screen.getByRole('spinbutton', { name: /hours/i });

test('the bike and hours are still there after going forward and back', async () => {
  await user.selectOptions(screen.getByRole('combobox', { name: /type/i }), 'E-bike');
  await user.clear(hoursBox());
  await user.type(hoursBox(), '3');
  await press('Next');
  await press('Back');
  expect(screen.getByRole('combobox', { name: /type/i })).toHaveValue('E-bike');
  expect(hoursBox()).toHaveValue(3);
});
test('ticked extras stay ticked', async () => {
  await press('Next');
  await user.click(screen.getByRole('checkbox', { name: /helmet/i }));
  await press('Next');
  await press('Back');
  expect(screen.getByRole('checkbox', { name: /helmet/i })).toBeChecked();
  expect(screen.getByRole('checkbox', { name: /lock/i })).not.toBeChecked();
});
test('Finish asks for a name', async () => {
  await press('Next');
  await press('Next');
  expect(screen.queryByRole('alert')).toBeNull();
  await press('Finish');
  expect(screen.getByRole('alert')).toHaveTextContent('Enter your name');
});
test('the summary holds everything from all three steps', async () => {
  await user.selectOptions(screen.getByRole('combobox', { name: /type/i }), 'Cargo bike');
  await user.clear(hoursBox());
  await user.type(hoursBox(), '2');
  await press('Next');
  await user.click(screen.getByRole('checkbox', { name: /lock/i }));
  await user.click(screen.getByRole('checkbox', { name: /helmet/i }));
  await press('Next');
  await user.type(screen.getByRole('textbox', { name: /your name/i }), 'Ana');
  await press('Finish');
  expect(document.body).toHaveTextContent('Booked: Cargo bike for 2 hours, for Ana with lock, helmet');
});
== hint
Why are the answers lost? Look at what `{step === 1 && <BikeStep />}` does to `BikeStep` when `step` becomes 2.
== hint
State lives as long as its component is in the tree. Keep the answers in a component that's there for all three steps, which is `App`.
== hint
Put one `booking` object in `App`. Pass each step `booking` and a `change(field, value)` function, and have the step's inputs use them instead of their own state.
== why
Removing a step destroys its state, and a key doesn't bring it back. Moving the state up to the parent that stays on screen does. Hiding all three steps with the `hidden` attribute would also keep them, and then `App` still couldn't read the answers for the summary without more work.
@end

@ask
? I see "A component is changing an uncontrolled input to be controlled". What did I do?
The `value` started as `undefined`, often a field missing from your state object or data that hasn't loaded. React treats that as uncontrolled. Start with an empty string: `value={form.name ?? ''}`.
? The cursor jumps to the end while I type in the middle. Why?
The state isn't getting exactly what was typed, right away. Put `e.target.value` into state in the handler itself, not after a timeout or in a transition (a slow-priority update you'll meet with actions), and tidy the text later, when the form is sent.
? Should I disable the button until the form is valid?
Usually not. A grey button doesn't say what's missing, and keyboard users may not be able to reach it. Let people press it, then show what to fix.
? Do real projects use a form library?
Large forms often do, such as React Hook Form for fields and Zod for the rules. They use the same ideas: who holds the value, and errors worked out from it.
@end

@card What makes an input controlled? :: It gets <code>value</code> (or <code>checked</code>) from state and reports changes with <code>onChange</code>.
@card Where do you read a checkbox's answer? :: <code>e.target.checked</code>, not <code>value</code>.
@card Why work out error messages while rendering instead of storing them? :: They follow from the values. A stored copy can disagree with what's in the boxes.
@card What is <code>useId</code> for? :: An id that's unique per component instance, to connect labels and messages to inputs.
