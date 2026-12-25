---
title: Forms
goal: Build a form that knows what was typed, checks it and says what's wrong.
min: 15
needs: react/state
---
@quiz A booking form has `<input value="Ada" />` and nothing else. Someone types a `B` in the box. What happens?
- The box shows `AdaB` | It would with plain HTML. `value` in React means something stronger than "start with this".
+ Nothing. The box still says `Ada` | Right. You told React the box shows "Ada", and it keeps that promise on every key press.
- React stops with an error | It warns in the console, but the page keeps running.

@end

An input holds text of its own. In React you choose who is in charge of it.

A **controlled** input gets `value` from state and reports every change with `onChange`. State is the truth, and the box shows it. An **uncontrolled** input gets `defaultValue`, keeps its own text, and you read it when you need it.

```jsx
<input value={name} onChange={(e) => setName(e.target.value)} />
<input defaultValue="Ada" name="patient" />
```

## Many fields, one object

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

One more surprise: a text box hands you **text**, even when it has `type="number"`.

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

## Submitting and saying what's wrong

Listen for `submit` on the `<form>`, not for a click on the button. It's the form that's sent, whether someone presses the button or Enter. The browser would load a new page on submit, so call `e.preventDefault()`.

Don't store error messages in state. They follow from what was typed, so work them out while drawing. The one thing to remember is whether the person has tried to send yet. Telling someone their email is wrong after one letter helps nobody.

@web react A bike booking that explains itself
On submit, show **Enter an email address with an @** if the email has no `@`, and **Book between 1 and 8 hours** if the hours are outside that range. Show no errors before the first try. After it, give each wrong box `aria-invalid={true}`, the attribute that tells a screen reader the value is wrong. When all is well, replace the form with **Booked for** and the email.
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
== hint
Put `onSubmit` on the form. Inside: `e.preventDefault()`, then remember that they've tried.
== hint
`const emailError = email.includes('@') ? '' : '...'` needs no state. Show it only when `tried` is true.
== hint
Mark the box with `aria-invalid={tried && !!emailError}`.
== why
`noValidate` switches off the browser's own bubbles so your messages are the only ones. `aria-invalid` and `aria-describedby` let a screen reader say which field is wrong and why. The server still has to check everything again, because anyone can send it a request without your form.
@end

## Let the form keep the values

React 19 also accepts a function as a form's `action`. It receives a `FormData` with every field that has a `name`, so uncontrolled fields need no state at all.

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

@ask
? I see "A component is changing an uncontrolled input to be controlled". What did I do?
The `value` started as `undefined`, often a field missing from your state object or data that hasn't loaded. React treats that as uncontrolled. Start with an empty string: `value={form.name ?? ''}`.
? Should I disable the button until the form is valid?
Usually not. A grey button doesn't say what's missing, and keyboard users may not be able to reach it. Let people press it, then show what to fix.
? Do real projects use a form library?
Large forms often do, such as React Hook Form for fields and Zod for the rules. They use the same ideas: who holds the value, and errors worked out from it.
@end

@card What makes an input controlled? :: It gets `value` (or `checked`) from state and reports changes with `onChange`.
@card Where do you read a checkbox's answer? :: `e.target.checked`, not `value`.
@card Why work out error messages while drawing instead of storing them? :: They follow from the values. A stored copy can disagree with what's in the boxes.
