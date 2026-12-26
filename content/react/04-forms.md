---
title: Forms
goal: Build a form that knows what was typed and says what's wrong.
min: 20
v: 2
needs: react/state, react/rendering
---
Booking a bike, signing in, sending a message: most of what people do to a web app goes through a form. In your to-do app the box kept its own text and you read `box.value`. Guess what React does with this one.

@quiz A booking form has `<input value="Ada" />` and nothing else. Someone types a `B` in the box. What happens?
- The box shows `AdaB` | It would with plain HTML. `value` in React means something stronger than "start with this".
+ Nothing. The box still says `Ada` | Right. You told React the box shows "Ada", and it keeps that promise on every key press.
- React stops with an error | It warns in the console, but the page keeps running.

@end

## Decide who holds the text

An HTML input remembers its own text. That gives the text two places to live, the input and your state, and you choose which one is in charge.

@pic Two places the text can live
<svg viewBox="0 0 460 190">
  <text class="soft" x="115" y="22">controlled</text>
  <rect class="main" x="40" y="34" width="150" height="44" rx="8"/>
  <text x="115" y="62">state</text>
  <path d="M115 78v26"/>
  <path class="solid" d="M115 116l-7-12h14z"/>
  <rect class="box" x="40" y="116" width="150" height="44" rx="8"/>
  <text x="115" y="144">input shows it</text>
  <text class="soft" x="345" y="22">uncontrolled</text>
  <rect class="main" x="270" y="116" width="150" height="44" rx="8"/>
  <text x="345" y="144">input keeps it</text>
  <rect class="dash" x="270" y="34" width="150" height="44" rx="8"/>
  <text class="soft" x="345" y="62">read on send</text>
  <path d="M345 116v-26"/>
  <path class="solid" d="M345 78l-7 12h14z"/>
</svg>
== alt
In a controlled input the state decides what the box shows. In an uncontrolled input the box keeps the text and you read it when the form is sent.
@end

@word ~controlled :: An input whose text comes from your state, so the two can't disagree.
@word ~uncontrolled :: An input that keeps its own text, which you read when you need it.

@anatomy jsx A controlled and an uncontrolled box
<input value={name} onChange={(e) => setName(e.target.value)} />
<input defaultValue="Ada" name="patient" />
== part value={name} :: Show | The box always shows the state.
== part onChange :: Listen | In React it runs on every keystroke.
== part setName(e.target.value) :: Store | Put what was typed into state, right away.
== part defaultValue="Ada" :: Start with | The input owns the text after this.
@end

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

Without the `setName` call, the browser adds the letter and React puts the box back, because you said it shows `name`. That's why the first box seemed dead. A `value` of `undefined` or `null` counts as no `value`, and an input should stay one kind for its whole life.

## Read every kind of field

In HTML a `textarea` keeps its text between its tags and a `select` marks one `option`. React gives both a `value` prop, so they work like a text input.

| Field | Read in the handler | Control it with |
|---|---|---|
| text, email, number, `textarea` | `e.target.value`, a string | `value={text}` |
| checkbox | `e.target.checked`, true or false | `checked={on}` |
| radio button | `e.target.value` of the chosen one | `checked={size === 'large'}` |
| `select` | `e.target.value` | `value={choice}` |

A number box hands you text too. `"2" + 1` is `"21"`, so convert with `Number(...)` where you calculate, and keep the text in state.

### One object, one handler

You don't need one `useState` per box. Keep the form in one object, give each field a `name` that matches a key, and write `[e.target.name]` to use that name as the key.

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

## Send it and say what's wrong

Listen for `submit` on the `<form>`, with `onSubmit`. It fires for the button and for Enter alike. The browser would load a new page, so call `e.preventDefault()`.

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

### Work errors out, don't store them

@pic What is stored and what is worked out
<svg viewBox="0 0 460 140">
  <rect class="main" x="10" y="16" width="140" height="44" rx="8"/>
  <text class="code" x="80" y="44">email</text>
  <rect class="main" x="10" y="76" width="140" height="44" rx="8"/>
  <text class="code" x="80" y="104">tried</text>
  <path d="M150 38h60v30M150 98h60v-30M210 68h38"/>
  <path class="solid" d="M260 68l-12-7v14z"/>
  <rect class="good" x="260" y="46" width="190" height="44" rx="8"/>
  <text x="355" y="74">message to show</text>
</svg>
== alt
The email and whether the person has tried to send are stored. The message is worked out from the two while rendering.
@end

An error follows from what was typed, so calculate it while rendering. Store only **whether the person has tried to send**, because a complaint after one letter helps nobody.

The exercise marks a wrong box with `aria-invalid`, which tells a screen reader the value is wrong. `aria-describedby` points to the `id` of the message. `noValidate` on the form switches off the browser's own bubbles.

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

### A new id for every copy

An `id` must be unique on the page, so a component with `id="email"` breaks when it appears twice. `useId` is a Hook that returns a string that's different for each instance and stays the same between renders. A `<label>` points to its input with `htmlFor`.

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

You can also give a form a function as its `action`. When the form is sent, React calls it with a `FormData`, an object holding every field that has a `name`. You need no `preventDefault` and no state for the boxes.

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

`data.get('message')` reads one value. Several checkboxes can share a name, and then `data.getAll(name)` returns them all. After the action finishes, React empties the uncontrolled fields.

| Choose | When |
|---|---|
| controlled | the screen reacts while someone types: a search, a character count |
| uncontrolled | nothing needs the value before the form is sent |

## Keep answers between steps

A form split into steps brings back the last lesson. A step that leaves the screen is destroyed, and its state goes with it.

@pic Answers live in the parent that stays
<svg viewBox="0 0 460 180">
  <rect class="main" x="140" y="10" width="180" height="50" rx="10"/>
  <text x="230" y="41">App: answers</text>
  <path d="M230 60v26M80 86h300M80 86v26M230 86v26M380 86v26"/>
  <rect class="box" x="20" y="112" width="120" height="50" rx="10"/>
  <text x="80" y="143">step 1</text>
  <rect class="dash" x="170" y="112" width="120" height="50" rx="10"/>
  <text class="soft" x="230" y="143">step 2</text>
  <rect class="dash" x="320" y="112" width="120" height="50" rx="10"/>
  <text class="soft" x="380" y="143">step 3</text>
</svg>
== alt
App holds the answers and is always on screen. Only one of its three steps exists at a time.
@end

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
The `value` started as `undefined`, often a field missing from your state object. Start with an empty string: `value={form.name ?? ''}`.
? When would you use a controlled input, and when not?
Say: controlled when something else on screen depends on each keystroke, such as filtering or a live preview. Uncontrolled when the value only matters on send, which is less code and fewer renders.
? Should I disable the button until the form is valid?
Usually not. A grey button doesn't say what's missing. Let people press it, then show what to fix.
? Do real projects use a form library?
Large forms often do, such as React Hook Form for fields and Zod for the rules. They use the same ideas: who holds the value, and errors worked out from it.
@end

@card What makes an input controlled? :: It gets <code>value</code> (or <code>checked</code>) from state and reports changes with <code>onChange</code>.
@card Where do you read a checkbox's answer? :: <code>e.target.checked</code>, not <code>value</code>.
@card Why work out error messages while rendering instead of storing them? :: They follow from the values. A stored copy can disagree with what's in the boxes.
