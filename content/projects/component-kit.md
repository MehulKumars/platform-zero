---
kind: capstone
title: Clinic component kit
pitch: Buttons, fields, a dialog, toasts and tabs that work for everyone, with a page that shows every state.
line: ux
kit: react
level: 2
hours: 8
skills: design tokens, component APIs, accessibility, focus management, theming, documentation
needs: ux/states, ux/forms, react/reducers-context, react/refs
stretch: Add a select or a combobox and compare your effort with the native element; Add a density setting for the reception screen using tokens only; Write one visual rule for when a designer may add a new variant
---
Northside Physio has a booking screen, a patient record screen and a billing screen, built by three people at three times. There are five shades of blue button. One "Delete" sits where "Save" is on the next screen. Dr. Okafor uses the keyboard for everything because of a wrist injury, and can't get out of the pop-up on the billing page. The receptionist says the "Saved" message vanishes while she is still reading it.

Meera, the practice manager, wants one small set of parts that every screen uses, and a page where anyone can see each part in every state.

Build the kit in `src/kit`. Each part gets a section on the documentation page from its file in `src/docs`. A section is a `section` named by its `h2` with `aria-labelledby`, with a sentence on when to use the part.

@start
== file src/tokens.css
/* Your tokens and the styles every control shares. The page layout is in docs.css. */
== file src/App.jsx
import { ToastProvider } from './kit/Toast.jsx';
import ButtonDocs from './docs/ButtonDocs.jsx';
import FieldDocs from './docs/FieldDocs.jsx';
import DialogDocs from './docs/DialogDocs.jsx';
import ToastDocs from './docs/ToastDocs.jsx';
import TabsDocs from './docs/TabsDocs.jsx';

export default function App() {
  return (
    <ToastProvider>
      <main>
        <h1>Northside Physio components</h1>
        <ButtonDocs />
        <FieldDocs />
        <DialogDocs />
        <ToastDocs />
        <TabsDocs />
      </main>
    </ToastProvider>
  );
}
== file src/kit/Button.jsx
export default function Button({ variant = 'primary', busy = false, children, ...rest }) {
  return <button>{children}</button>;
}
== file src/kit/button.css
/* Button styles */
== file src/docs/ButtonDocs.jsx
export default function ButtonDocs() {
  return null;
}
== file src/kit/Field.jsx
export default function Field({ label, hint, error, ...input }) {
  return <input {...input} />;
}
== file src/kit/field.css
/* Field styles */
== file src/docs/FieldDocs.jsx
export default function FieldDocs() {
  return null;
}
== file src/kit/Dialog.jsx
export default function Dialog({ open, title, onClose, children }) {
  return null;
}
== file src/kit/dialog.css
/* Dialog styles */
== file src/docs/DialogDocs.jsx
export default function DialogDocs() {
  return null;
}
== file src/kit/Toast.jsx
export function ToastProvider({ children }) {
  return children;
}

export function useToast() {
  return () => {};
}
== file src/kit/toast.css
/* Toast styles */
== file src/docs/ToastDocs.jsx
export default function ToastDocs() {
  return null;
}
== file src/kit/Tabs.jsx
export default function Tabs({ label, tabs }) {
  return null;
}
== file src/kit/tabs.css
/* Tabs styles */
== file src/docs/TabsDocs.jsx
export default function TabsDocs() {
  return null;
}
== lock src/docs.css
/* The documentation page's own layout. Ready made, so your work goes into the kit.
   It reads your tokens, so a new theme reaches it too. */
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font: 1rem/1.55 system-ui, sans-serif; color: var(--color-text, #14262e); background: var(--color-page, #eef3f5); }
main { max-width: 46rem; margin: 0 auto; padding: 1rem; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.25rem; }
h1 { margin: 0; font-size: clamp(1.5rem, 1.1rem + 1.6vw, 2rem); line-height: 1.15; letter-spacing: -0.025em; }
h2 { margin: 0; font-size: 1.3rem; line-height: 1.2; letter-spacing: -0.01em; }
main > header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; padding-bottom: 1rem; border-bottom: 2px solid var(--color-text, #14262e); }
header [aria-pressed]::before { content: ""; display: inline-block; width: 0.8em; height: 0.8em; margin-inline-end: 0.5em; border: 2px solid currentColor; border-radius: 50%; }
header [aria-pressed="true"]::before { background: currentColor; }
main > nav { display: flex; flex-wrap: wrap; gap: 0.25rem; }
main > nav a { display: inline-flex; align-items: center; min-height: 2.75rem; padding: 0 0.75rem; color: var(--color-text, #14262e); border-inline-start: 3px solid transparent; text-underline-offset: 0.25em; text-decoration-color: transparent; transition: text-decoration-color 0.18s ease-out, border-color 0.18s ease-out; }
main > nav a:hover { border-inline-start-color: var(--color-action, #0a5f73); text-decoration-color: currentColor; }
section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.75rem; padding: 1.25rem; scroll-margin-top: 1rem; background: var(--color-surface, #fff); border: 1px solid color-mix(in srgb, var(--color-text, #14262e) 15%, transparent); border-radius: var(--radius, 0.5rem); }
section > p { margin: 0; max-width: 65ch; color: var(--color-muted, #4a606b); }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }

/* A specimen frame: dotted paper that the examples sit on. */
.specimen { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; padding: 1.25rem; border: 1px solid color-mix(in srgb, var(--color-text, #14262e) 15%, transparent); border-radius: var(--radius, 0.5rem); background-color: var(--color-page, #eef3f5); background-image: radial-gradient(color-mix(in srgb, var(--color-text, #14262e) 15%, transparent) 1px, transparent 1.5px); background-size: 1rem 1rem; }
.specimen.fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr)); align-items: start; gap: 1rem 1.25rem; }
.fields form { display: grid; gap: 0.5rem; justify-items: start; align-content: start; }
.fields form > :first-child { justify-self: stretch; }
/* One line of code under an example, to copy. */
.usage { font: 0.85rem/1.5 ui-monospace, monospace; color: var(--color-muted, #4a606b); overflow-wrap: anywhere; }

@media (min-width: 62rem) {
  main:has(> nav) { max-width: 68rem; grid-template-columns: 11rem minmax(0, 1fr); column-gap: 2rem; }
  main:has(> nav) > * { grid-column: 2; }
  main > header { grid-column: 1 / -1; }
  main:has(> nav) > header { grid-column: 1 / -1; }
  main:has(> nav) > nav { grid-column: 1; grid-row: 2 / span 5; position: sticky; top: 1rem; align-self: start; flex-direction: column; }
}
@media (prefers-reduced-motion: reduce) { main > nav a { transition: none; } }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './tokens.css';
import './docs.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
@end

@milestone Tokens and the button
In `src/tokens.css`, name the decisions as custom properties: `--color-page`, `--color-surface`, `--color-text`, `--color-action`, `--color-danger`, `--color-focus`, spacing and a corner radius. Components use these and never a raw colour.

The page layout is ready made in `docs.css`. Classes ready to use: `specimen` frames a set of examples, and `usage` styles a `code` line under it.

`Button` takes `variant` (`primary`, `secondary`, `danger`), `busy` and any button attribute. It is `type="button"` unless told otherwise, 44px tall or more, with a focus outline in `--color-focus`. A busy button sets `aria-busy`, ignores presses and keeps focus.

In the **Button** section show **Save appointment**, **Cancel**, **Delete record**, a disabled **Unavailable**, and a **Book slot** button that is busy for about a second and counts `Booked 1 time`.
== tests
function section(name) { return within(screen.getByRole('region', { name })); }
function rgba(c) { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; }
function behind(el) { for (; el; el = el.parentElement) { const c = rgba(getComputedStyle(el).backgroundColor); if (c[3] > 200) return c; } return [255, 255, 255]; }
function lum(c) { const [r, g, b] = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function contrast(el) { const a = lum(rgba(getComputedStyle(el).color)), b = lum(behind(el)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }
function token(name, value) { document.documentElement.style.setProperty(name, value); }
function three() { const s = section('Button'); return ['Save appointment', 'Cancel', 'Delete record'].map((name) => s.getByRole('button', { name })); }
test('there are primary, secondary and danger buttons that look different', () => {
  const [save, cancel, remove] = three();
  const looks = [save, cancel, remove].map((b) => css(b, 'backgroundColor'));
  expect(new Set(looks).size, 'Each kind needs its own background').toBe(3);
});
test('every button is readable, at least 44px tall and does not submit forms by accident', () => {
  for (const b of three()) {
    expect(contrast(b), b.textContent + ' is too faint').toBeGreaterThan(4.49);
    expect(b.getBoundingClientRect().height).toBeGreaterThanOrEqual(43.5);
    expect(b).toHaveAttribute('type', 'button');
  }
});
test('changing a token changes the buttons', () => {
  const [save, , remove] = three();
  token('--color-action', 'rgb(0, 90, 20)');
  token('--color-danger', 'rgb(90, 0, 90)');
  expect(css(save, 'backgroundColor'), 'The primary button should use var(--color-action)').toBe('rgb(0, 90, 20)');
  expect(css(remove, 'backgroundColor'), 'The danger button should use var(--color-danger)').toBe('rgb(90, 0, 90)');
});
test('keyboard focus uses the focus colour', async () => {
  token('--color-focus', 'rgb(12, 34, 56)');
  await user.tab();
  expect(css(document.activeElement, 'outlineStyle')).not.toBe('none');
  expect(css(document.activeElement, 'outlineColor'), 'Outline focused controls with var(--color-focus)').toBe('rgb(12, 34, 56)');
});
test('a disabled button is really disabled', () => {
  expect(section('Button').getByRole('button', { name: 'Unavailable' })).toBeDisabled();
});
test('a busy button ignores a second press and keeps focus', async () => {
  const s = section('Button');
  const book = s.getByRole('button', { name: /book slot/i });
  await user.click(book);
  await user.click(book);
  expect(book).toHaveAttribute('aria-busy', 'true');
  await frame();
  expect(book, 'Focus jumped away from the busy button').toHaveFocus();
  expect(book.matches(':disabled'), 'A disabled button drops out of the keyboard order. Mark it busy another way').toBe(false);
  await waitFor(() => expect(s.getByText(/booked 1 time/i)).toBeVisible(), { timeout: 3000 });
  await wait(100);
  await waitFor(() => expect(s.getByText(/booked \d+ time/i)).toHaveTextContent('Booked 1 time'));
});
== hint
Pass the rest of the props on: `<button type="button" {...rest}>`. A form's submit button can then say `type="submit"`.
== hint
One class for the shape, one for each variant. `:focus-visible { outline: 3px solid var(--color-focus); }` belongs with the tokens, so every control gets it.
== hint
`disabled` throws focus away. While busy use `aria-disabled` and `aria-busy`, and return early from the click handler.
== solve src/tokens.css
/* Tokens: every colour, space and corner the components use. Change one here and it changes everywhere. */
:root {
  color-scheme: light;
  --color-page: #eef3f5;
  --color-surface: #ffffff;
  --color-text: #14262e;
  --color-muted: #4a606b;
  --color-border: #6a818b;
  --color-action: #0a5f73;
  --color-on-action: #ffffff;
  --color-danger: #a4262c;
  --color-on-danger: #ffffff;
  --color-focus: #9a4d00;
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 1rem;
  --space-4: 1.5rem;
  --radius: 0.5rem;
  --control: 2.75rem;
}
:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 2px; }
== solve src/kit/Button.jsx
import './button.css';

export default function Button({ variant = 'primary', busy = false, onClick, children, ...rest }) {
  return (
    <button
      type="button"
      {...rest}
      className={`button button-${variant}`}
      // aria-disabled, so a busy button keeps the keyboard focus it has.
      aria-disabled={busy || undefined}
      aria-busy={busy || undefined}
      onClick={(e) => (busy ? e.preventDefault() : onClick?.(e))}
    >
      {children}
    </button>
  );
}
== solve src/kit/button.css
.button { min-height: var(--control); padding: 0 var(--space-3); font: inherit; font-weight: 600; border: 2px solid transparent; border-radius: var(--radius); cursor: pointer; transition: filter 0.16s ease-out, box-shadow 0.16s ease-out, translate 0.16s ease-out; }
.button-primary { background: var(--color-action); color: var(--color-on-action); }
.button-secondary { background: transparent; color: var(--color-action); border-color: var(--color-action); }
.button-danger { background: var(--color-danger); color: var(--color-on-danger); }
.button:hover:not(:disabled) { filter: brightness(1.12); box-shadow: 0 4px 12px -4px rgb(0 0 0 / 0.4); }
.button-secondary:hover:not(:disabled) { box-shadow: inset 0 0 0 3rem color-mix(in srgb, var(--color-action) 12%, transparent); }
.button:active:not(:disabled) { translate: 0 1px; box-shadow: none; }
.button[aria-busy="true"] { cursor: progress; }
.button[aria-busy="true"]::after { content: ""; display: inline-block; width: 0.9em; height: 0.9em; margin-inline-start: var(--space-2); vertical-align: -0.1em; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: spin 0.8s linear infinite; }
.button:disabled { opacity: 0.5; cursor: default; }
@keyframes spin { to { rotate: 1turn; } }
@media (prefers-reduced-motion: reduce) { .button { transition: none; } .button[aria-busy="true"]::after { animation: none; } }
== solve src/docs/ButtonDocs.jsx
import { useState } from 'react';
import Button from '../kit/Button.jsx';

export default function ButtonDocs() {
  const [busy, setBusy] = useState(false);
  const [booked, setBooked] = useState(0);

  function book() {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      setBooked((n) => n + 1);
    }, 1200);
  }

  return (
    <section id="button" aria-labelledby="button-title">
      <h2 id="button-title">Button</h2>
      <p>One primary button for each screen. Danger is for things that cannot be taken back.</p>
      <div className="specimen">
        <Button>Save appointment</Button>
        <Button variant="secondary">Cancel</Button>
        <Button variant="danger">Delete record</Button>
        <Button disabled>Unavailable</Button>
      </div>
      <div className="specimen">
        <Button busy={busy} onClick={book}>Book slot</Button>
        <span>Booked {booked} {booked === 1 ? 'time' : 'times'}</span>
      </div>
      <code className="usage">{`<Button variant="primary | secondary | danger" busy={saving}>`}</code>
    </section>
  );
}
== wrong src/kit/button.css | writing the colours into the component, so the tokens change nothing
.button { min-height: var(--control); padding: 0 var(--space-3); font: inherit; font-weight: 600; border: 2px solid transparent; border-radius: var(--radius); cursor: pointer; transition: filter 0.16s ease-out, box-shadow 0.16s ease-out, translate 0.16s ease-out; }
.button-primary { background: #0a5f73; color: var(--color-on-action); }
.button-secondary { background: transparent; color: #0a5f73; border-color: #0a5f73; }
.button-danger { background: #a4262c; color: var(--color-on-danger); }
.button:hover:not(:disabled) { filter: brightness(1.12); box-shadow: 0 4px 12px -4px rgb(0 0 0 / 0.4); }
.button-secondary:hover:not(:disabled) { box-shadow: inset 0 0 0 3rem color-mix(in srgb, var(--color-action) 12%, transparent); }
.button:active:not(:disabled) { translate: 0 1px; box-shadow: none; }
.button[aria-busy="true"] { cursor: progress; }
.button[aria-busy="true"]::after { content: ""; display: inline-block; width: 0.9em; height: 0.9em; margin-inline-start: var(--space-2); vertical-align: -0.1em; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: spin 0.8s linear infinite; }
.button:disabled { opacity: 0.5; cursor: default; }
@keyframes spin { to { rotate: 1turn; } }
@media (prefers-reduced-motion: reduce) { .button { transition: none; } .button[aria-busy="true"]::after { animation: none; } }
== wrong src/kit/Button.jsx | using disabled for busy, which drops keyboard focus
import './button.css';

export default function Button({ variant = 'primary', busy = false, onClick, children, ...rest }) {
  return (
    <button
      type="button"
      {...rest}
      className={`button button-${variant}`}
      // aria-disabled, so a busy button keeps the keyboard focus it has.
      disabled={busy || rest.disabled}
      aria-busy={busy || undefined}
      onClick={(e) => (busy ? e.preventDefault() : onClick?.(e))}
    >
      {children}
    </button>
  );
}
== why
A token names a job, not a colour: "action", not "teal". The clinic can rebrand, or add a dark theme, by changing one file. The busy button is the trade-off to notice: `aria-disabled` keeps focus and keeps the button findable, and the price is that you must block the press yourself.
@end

@milestone A field that explains itself
`Field` takes `label`, `hint`, `error` and any input attribute. The label is joined to the input. Hint and error are listed in `aria-describedby`, and an error also sets `aria-invalid`. An error shows as words and a mark, not only a red border.

Classes ready to use: `specimen fields` lays fields out in columns.

In the **Field** section show:

- **Patient name**, with the hint "As written on their record".
- **Phone number** with a button **Check number**, which shows "Enter at least 10 digits." when there are fewer.
- **Email**, already filled in wrongly, with the error "Enter an email address like name@example.com."
- **Clinic code**, disabled.
== tests
function section(name) { return within(screen.getByRole('region', { name })); }
function box(name) { return section('Field').getByRole('textbox', { name }); }
function described(el) {
  return (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean).map((id) => { const t = document.getElementById(id); expect(t, 'aria-describedby points at an id that is not on the page: ' + id).toBeTruthy(); return t.textContent; }).join(' ');
}
test('every field has a label that focuses it when clicked', async () => {
  for (const name of ['Patient name', 'Phone number', 'Email']) expect(box(name)).toBeInTheDocument();
  await user.click(section('Field').getByText('Patient name'));
  expect(box('Patient name')).toHaveFocus();
});
test('every field has its own id', () => {
  const ids = $$('#field input, [aria-labelledby="field-title"] input').map((i) => i.id);
  expect(ids.length).toBeGreaterThanOrEqual(4);
  expect(new Set(ids).size).toBe(ids.length);
});
test('a hint is read out with its field, which is not marked invalid', () => {
  expect(described(box('Patient name'))).toMatch(/record/);
  expect(box('Patient name').getAttribute('aria-invalid')).not.toBe('true');
});
test('an error is tied to its field and marks it invalid', () => {
  const email = box('Email');
  expect(email).toHaveAttribute('aria-invalid', 'true');
  expect(described(email)).toMatch(/email address/i);
  expect(css(email, 'borderTopColor')).not.toBe(css(box('Patient name'), 'borderTopColor'));
});
test('the phone error appears on checking and goes when fixed', async () => {
  const phone = box('Phone number');
  await user.type(phone, '12345');
  await user.click(section('Field').getByRole('button', { name: /check number/i }));
  expect(phone).toHaveAttribute('aria-invalid', 'true');
  expect(described(phone)).toMatch(/10 digits/);
  await user.type(phone, '67890{Enter}');
  expect(phone.getAttribute('aria-invalid')).not.toBe('true');
  expect(section('Field').queryByText(/10 digits/)).toBeNull();
});
test('the disabled field cannot be edited and inputs are easy to tap', () => {
  expect(box('Clinic code')).toBeDisabled();
  expect(box('Patient name').getBoundingClientRect().height).toBeGreaterThanOrEqual(43.5);
});
== hint
`useId()` gives each field a unique id, so two fields never share one. Build the hint and error ids from it.
== hint
Only list ids that are on the page. Join the ones you have with a space, and leave the attribute off when there are none.
== hint
Don't show the phone error while someone is still typing their first digits. Check when they press the button.
== solve src/kit/Field.jsx
import { useId } from 'react';
import './field.css';

export default function Field({ label, hint, error, ...input }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ');

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p id={hintId} className="field-hint">{hint}</p>}
      <input {...input} id={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy || undefined} />
      {error && <p id={errorId} className="field-error"><span aria-hidden="true">⚠ </span>{error}</p>}
    </div>
  );
}
== solve src/kit/field.css
.field { display: grid; gap: var(--space-1); }
.field label { font-weight: 600; }
.field p { margin: 0; }
.field-hint { color: var(--color-muted); font-size: 0.9rem; }
.field input { box-sizing: border-box; width: 100%; min-height: var(--control); padding: 0 var(--space-2); font: inherit; color: var(--color-text); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); }
.field input[aria-invalid="true"] { border: 2px solid var(--color-danger); }
.field input:disabled { opacity: 0.6; }
.field-error { color: var(--color-danger); }
== solve src/docs/FieldDocs.jsx
import { useState } from 'react';
import Field from '../kit/Field.jsx';
import Button from '../kit/Button.jsx';

export default function FieldDocs() {
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  function check(e) {
    e.preventDefault();
    setError(phone.replace(/\D/g, '').length >= 10 ? '' : 'Enter at least 10 digits.');
  }

  return (
    <section id="field" aria-labelledby="field-title">
      <h2 id="field-title">Field</h2>
      <p>Always a visible label. Say how to fix an error, next to the field it belongs to.</p>
      <div className="specimen fields">
        <Field label="Patient name" hint="As written on their record" />
        <form noValidate onSubmit={check}>
          <Field label="Phone number" type="tel" value={phone} error={error} onChange={(e) => setPhone(e.target.value)} />
          <Button type="submit" variant="secondary">Check number</Button>
        </form>
        <Field label="Email" type="email" defaultValue="asha.rao" error="Enter an email address like name@example.com." />
        <Field label="Clinic code" defaultValue="NS-01" disabled />
      </div>
      <code className="usage">{`<Field label="…" hint="…" error={message} />`}</code>
    </section>
  );
}
== wrong src/kit/Field.jsx | showing the error on screen without tying it to the input
import { useId } from 'react';
import './field.css';

export default function Field({ label, hint, error, ...input }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ');

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p id={hintId} className="field-hint">{hint}</p>}
      <input {...input} id={id} aria-invalid={error ? true : undefined} aria-describedby={hint ? hintId : undefined} />
      {error && <p id={errorId} className="field-error"><span aria-hidden="true">⚠ </span>{error}</p>}
    </div>
  );
}
== why
A red box says nothing to someone who can't see red, and a message floating nearby says nothing to someone who can't see at all. The three links (label, description, invalid) are what make this one component worth sharing: write them once and every form in the clinic has them.
@end

@milestone A dialog that behaves
`Dialog` takes `open`, `title`, `onClose` and children. While open, the page behind it can't be reached, focus is inside, Escape closes it, and afterwards focus goes back to whatever opened it.

In the **Dialog** section, **Delete record** opens "Delete this record?" with **Keep record** and **Delete for good**. Show "Record kept." or "Record deleted." afterwards.
== tests
function section(name) { return within(screen.getByRole('region', { name })); }
function opener() { return section('Dialog').getByRole('button', { name: 'Delete record' }); }
test('the dialog is closed until asked for, then has a name', async () => {
  expect(screen.queryByRole('dialog')).toBeNull();
  await user.click(opener());
  expect(screen.getByRole('dialog', { name: /delete this record/i })).toBeVisible();
});
test('focus moves into the dialog, onto the safe choice', async () => {
  await user.click(opener());
  await waitFor(() => expect(screen.getByRole('button', { name: /keep record/i })).toHaveFocus());
});
test('Tab never reaches the page behind the dialog', async () => {
  await user.click(opener());
  for (let i = 0; i < 6; i++) {
    await user.tab();
    const at = document.activeElement;
    expect(at === document.body || screen.getByRole('dialog').contains(at), 'Focus reached "' + at.textContent.slice(0, 30) + '" behind the dialog').toBe(true);
  }
});
test('Escape closes it and focus returns to the button that opened it', async () => {
  await user.click(opener());
  await user.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  await waitFor(() => expect(opener()).toHaveFocus());
  await user.click(opener());
  expect(screen.getByRole('dialog')).toBeVisible();
});
test('both choices close it and say what happened', async () => {
  await user.click(opener());
  await user.click(screen.getByRole('button', { name: /keep record/i }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(section('Dialog').getByText(/record kept/i)).toBeVisible();
  await waitFor(() => expect(opener()).toHaveFocus());
  await user.click(opener());
  await user.click(screen.getByRole('button', { name: /delete for good/i }));
  expect(section('Dialog').getByText(/record deleted/i)).toBeVisible();
});
== hint
The `dialog` element with `showModal()` does most of the work: it blocks the page, moves focus in and puts it back. Call it from an effect when `open` changes.
== hint
Keep the `dialog` in the page and open or close it. If you remove it from the page instead, the browser can't return focus.
== hint
When the dialog closes itself, your state has to hear about it. Escape fires `onCancel`, so call `e.preventDefault()` there and then `onClose()`. Focus goes to the first button, so put **Keep record** first.
== solve src/kit/Dialog.jsx
import { useEffect, useId, useRef } from 'react';
import './dialog.css';

export default function Dialog({ open, title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  // showModal makes the rest of the page unreachable and returns focus on close.
  useEffect(() => {
    if (open && !ref.current.open) ref.current.showModal();
    if (!open && ref.current.open) ref.current.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
    >
      <h3 id={titleId}>{title}</h3>
      {children}
    </dialog>
  );
}
== solve src/kit/dialog.css
.dialog { width: min(27rem, calc(100% - 2rem)); padding: var(--space-4); color: var(--color-text); background: var(--color-surface); border: 1px solid var(--color-border); border-top: 0.375rem solid var(--color-danger); border-radius: var(--radius); box-shadow: 0 24px 60px -20px rgb(0 0 0 / 0.5); transition: translate 0.2s ease-out; }
.dialog::backdrop { background: rgb(5 15 20 / 0.65); }
.dialog h3 { margin: 0 0 var(--space-2); font-size: 1.25rem; }
.dialog p { margin: 0 0 var(--space-4); }
.dialog .row { justify-content: flex-end; }
@starting-style { .dialog[open] { translate: 0 1rem; } }
@media (prefers-reduced-motion: reduce) { .dialog { transition: none; } }
== solve src/docs/DialogDocs.jsx
import { useState } from 'react';
import Button from '../kit/Button.jsx';
import Dialog from '../kit/Dialog.jsx';

export default function DialogDocs() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('');

  function close(message) {
    setOpen(false);
    setResult(message);
  }

  return (
    <section id="dialog" aria-labelledby="dialog-title">
      <h2 id="dialog-title">Dialog</h2>
      <p>For a decision that cannot wait. The safe choice comes first and gets the focus.</p>
      <div className="specimen">
        <Button variant="danger" onClick={() => setOpen(true)}>Delete record</Button>
        <span>{result}</span>
      </div>
      <code className="usage">{`<Dialog open={open} title="…" onClose={close}>`}</code>
      <Dialog open={open} title="Delete this record?" onClose={() => close('Record kept.')}>
        <p>Asha Rao's visits and notes will be removed. This cannot be undone.</p>
        <div className="row">
          <Button variant="secondary" onClick={() => close('Record kept.')}>Keep record</Button>
          <Button variant="danger" onClick={() => close('Record deleted.')}>Delete for good</Button>
        </div>
      </Dialog>
    </section>
  );
}
== wrong src/kit/Dialog.jsx | drawing a box that looks like a dialog, with the page still reachable behind it
import { useEffect, useId, useRef } from 'react';
import './dialog.css';

export default function Dialog({ open, title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();
  const opener = useRef(null);

  useEffect(() => {
    if (open) {
      opener.current = document.activeElement;
      ref.current.querySelector('button').focus();
    } else opener.current?.focus();
  }, [open]);

  if (!open) return null;
  return (
    <div ref={ref} role="dialog" className="dialog" aria-labelledby={titleId} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <h3 id={titleId}>{title}</h3>
      {children}
    </div>
  );
}
== why
Building this by hand means trapping Tab, hiding the rest of the page from screen readers, stacking above everything and remembering who opened it. The native element does those, at the price of styling it on its terms. Take the platform's part when there is one.
@end

@milestone Toasts people can finish reading
`ToastProvider` wraps the app and `useToast()` returns `toast(message, kind)`.

- An ordinary message goes into a `role="status"` region and leaves after 4 seconds.
- It waits while the pointer is over it or its button has focus.
- An `error` goes into a `role="alert"` region and stays.
- Every toast has a **Dismiss** button.
- Both regions are on the page before any message.

In the **Toast** section, **Save record** shows "Record saved" and **Lose connection** shows "Could not save. Check the connection." as an error.
== tests
function section(name) { return within(screen.getByRole('region', { name })); }
function press(name) { return user.click(section('Toast').getByRole('button', { name })); }
function regions(role, live) { return $$('[role="' + role + '"], [aria-live="' + live + '"]'); }
test('messages arrive in a region that was already there', async () => {
  const polite = regions('status', 'polite'), urgent = regions('alert', 'assertive');
  expect(polite.length, 'There should be an empty status region from the start').toBeGreaterThan(0);
  await press(/save record/i);
  expect(polite.some((r) => r.textContent.includes('Record saved'))).toBe(true);
  await press(/lose connection/i);
  expect(urgent.some((r) => r.textContent.includes('Could not save'))).toBe(true);
});
test('a success message leaves by itself after about four seconds', async () => {
  await press(/save record/i);
  await wait(2500);
  expect(screen.getByText('Record saved')).toBeVisible();
  await waitFor(() => expect(screen.queryByText('Record saved')).toBeNull(), { timeout: 3500 });
});
test('it waits while the pointer is on it', async () => {
  await press(/save record/i);
  await user.hover(screen.getByText('Record saved'));
  await wait(4800);
  expect(screen.getByText('Record saved')).toBeVisible();
});
test('it waits while its button has focus', async () => {
  await press(/save record/i);
  screen.getByRole('button', { name: /dismiss/i }).focus();
  await wait(4800);
  expect(screen.getByText('Record saved')).toBeVisible();
});
test('an error stays until someone dismisses it', async () => {
  await press(/lose connection/i);
  await user.unhover(section('Toast').getByRole('button', { name: /lose connection/i }));
  await wait(4800);
  expect(screen.getByText(/could not save/i)).toBeVisible();
  await user.click(screen.getByRole('button', { name: /dismiss/i }));
  expect(screen.queryByText(/could not save/i)).toBeNull();
});
== hint
Put the list of toasts in the provider and hand `toast` down through context. Render the two region `div`s even when they're empty.
== hint
Give each toast its own component with its own timer in an effect. Return a cleanup that clears it.
== hint
Keep "is held" in state (hovered or focused or an error). Don't start a timer while held, and list it as a dependency so letting go starts a new one.
== solve src/kit/Toast.jsx
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Button from './Button.jsx';
import './toast.css';

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

function Toast({ toast, onDismiss }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const held = hovered || focused || toast.kind === 'error';

  useEffect(() => {
    if (held) return;
    const timer = setTimeout(() => onDismiss(toast.id), 4000);
    return () => clearTimeout(timer);
  }, [held, toast.id, onDismiss]);

  return (
    <div
      className={`toast toast-${toast.kind}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <span>{toast.message}</span>
      <Button variant="secondary" onClick={() => onDismiss(toast.id)}>Dismiss</Button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);
  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const show = useCallback((message, kind = 'info') => {
    const id = ++nextId.current;
    setToasts((list) => [...list, { id, message, kind }]);
  }, []);
  const of = (kind) => toasts.filter((t) => t.kind === kind).map((t) => <Toast key={t.id} toast={t} onDismiss={dismiss} />);

  return (
    <ToastContext value={show}>
      {children}
      {/* Both regions exist from the start, so screen readers are listening before a message arrives. */}
      <div className="toasts">
        <div role="status">{of('info')}</div>
        <div role="alert">{of('error')}</div>
      </div>
    </ToastContext>
  );
}
== solve src/kit/toast.css
.toasts { position: fixed; inset: auto var(--space-3) var(--space-3) auto; display: grid; gap: var(--space-2); max-width: calc(100% - 2rem); }
.toast { display: flex; align-items: center; gap: var(--space-3); margin-top: var(--space-2); padding: var(--space-2) var(--space-3); color: var(--color-text); background: var(--color-surface); border: 1px solid var(--color-border); border-inline-start: 0.4rem solid var(--color-action); border-radius: var(--radius); box-shadow: 0 10px 28px -8px rgb(0 0 0 / 0.35); transition: translate 0.2s ease-out; }
.toast-error { border-inline-start-color: var(--color-danger); }
.toast > span { min-width: 0; margin-inline-end: auto; }
@starting-style { .toast { translate: 0 0.75rem; } }
@media (prefers-reduced-motion: reduce) { .toast { transition: none; } }
== solve src/docs/ToastDocs.jsx
import Button from '../kit/Button.jsx';
import { useToast } from '../kit/Toast.jsx';

export default function ToastDocs() {
  const toast = useToast();
  return (
    <section id="toast" aria-labelledby="toast-title">
      <h2 id="toast-title">Toast</h2>
      <p>For news that needs no answer. Errors stay until dismissed.</p>
      <div className="specimen">
        <Button onClick={() => toast('Record saved')}>Save record</Button>
        <Button variant="secondary" onClick={() => toast('Could not save. Check the connection.', 'error')}>Lose connection</Button>
      </div>
      <code className="usage">{`toast(message)  or  toast(message, 'error')`}</code>
    </section>
  );
}
== wrong src/kit/Toast.jsx | starting a timer that nothing can stop
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Button from './Button.jsx';
import './toast.css';

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

function Toast({ toast, onDismiss }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const held = toast.kind === 'error';

  useEffect(() => {
    if (held) return;
    const timer = setTimeout(() => onDismiss(toast.id), 4000);
    return () => clearTimeout(timer);
  }, [held, toast.id, onDismiss]);

  return (
    <div
      className={`toast toast-${toast.kind}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <span>{toast.message}</span>
      <Button variant="secondary" onClick={() => onDismiss(toast.id)}>Dismiss</Button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);
  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const show = useCallback((message, kind = 'info') => {
    const id = ++nextId.current;
    setToasts((list) => [...list, { id, message, kind }]);
  }, []);
  const of = (kind) => toasts.filter((t) => t.kind === kind).map((t) => <Toast key={t.id} toast={t} onDismiss={dismiss} />);

  return (
    <ToastContext value={show}>
      {children}
      {/* Both regions exist from the start, so screen readers are listening before a message arrives. */}
      <div className="toasts">
        <div role="status">{of('info')}</div>
        <div role="alert">{of('error')}</div>
      </div>
    </ToastContext>
  );
}
== why
A message that disappears on a timer is a gamble on reading speed. This one holds still while someone is on it, and errors never leave alone. The stricter choice is no timer at all, which is kinder to slow readers and leaves a pile of "Saved" boxes over the booking screen. Whatever matters after four seconds shouldn't be only in a toast.
@end

@milestone Tabs with a keyboard
`Tabs` takes `label` and `tabs`, a list of `{ id, label, content }`. Use the roles `tablist`, `tab` and `tabpanel`, with `aria-selected`, `aria-controls` and `aria-labelledby`.

Left and Right arrows move and select, wrapping at the ends. Home and End jump. Only the selected tab is in the Tab order, so the next Tab press goes to the panel.

In the **Tabs** section, show **Patient record** with the tabs **Details** (mention Asha Rao), **Visits** (start with "Four visits") and **Billing**.
== tests
function section(name) { return within(screen.getByRole('region', { name })); }
function tab(name) { return section('Tabs').getByRole('tab', { name }); }
function selected() { return section('Tabs').getAllByRole('tab').filter((t) => t.getAttribute('aria-selected') === 'true').map((t) => t.textContent); }
test('the tabs are a named list with one selected and one panel showing', () => {
  expect(section('Tabs').getByRole('tablist', { name: /patient record/i })).toBeVisible();
  expect(selected()).toEqual(['Details']);
  expect(section('Tabs').getAllByRole('tabpanel')).toHaveLength(1);
  expect(section('Tabs').getByRole('tabpanel', { name: 'Details' })).toHaveTextContent('Asha Rao');
});
test('clicking a tab shows its panel', async () => {
  await user.click(tab('Visits'));
  expect(selected()).toEqual(['Visits']);
  expect(section('Tabs').getByRole('tabpanel', { name: 'Visits' })).toHaveTextContent('Four visits');
});
test('each tab says which panel it controls', () => {
  for (const t of section('Tabs').getAllByRole('tab')) expect(document.getElementById(t.getAttribute('aria-controls')), t.textContent + ' controls nothing').toBeTruthy();
});
test('arrow keys move and wrap round, Home and End jump', async () => {
  await user.click(tab('Details'));
  await user.keyboard('{ArrowRight}');
  expect(tab('Visits')).toHaveFocus();
  expect(selected()).toEqual(['Visits']);
  await user.keyboard('{ArrowRight}{ArrowRight}');
  expect(selected()).toEqual(['Details']);
  await user.keyboard('{ArrowLeft}');
  expect(tab('Billing')).toHaveFocus();
  await user.keyboard('{Home}');
  expect(selected()).toEqual(['Details']);
  await user.keyboard('{End}');
  expect(selected()).toEqual(['Billing']);
});
test('Tab leaves the tab list for the panel', async () => {
  await user.click(tab('Visits'));
  await user.tab();
  expect(section('Tabs').getByRole('tabpanel')).toHaveFocus();
  await user.tab({ shift: true });
  expect(tab('Visits')).toHaveFocus();
});
== hint
`tabIndex={selected ? 0 : -1}` on the tabs, and `tabIndex={0}` on the panel so it can take focus.
== hint
One `onKeyDown` on the tab list: work out the next index, set it, and focus that button. `(i + 1) % tabs.length` wraps.
== hint
Render every panel and add `hidden` to all but one, so each `aria-controls` points at something.
== solve src/kit/Tabs.jsx
import { useId, useState } from 'react';
import './tabs.css';

export default function Tabs({ label, tabs }) {
  const id = useId();
  const [selected, setSelected] = useState(0);

  function onKeyDown(e) {
    const last = tabs.length - 1;
    const next = {
      ArrowRight: selected === last ? 0 : selected + 1,
      ArrowLeft: selected === 0 ? last : selected - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setSelected(next);
    e.currentTarget.children[next].focus();
  }

  return (
    <div className="tabs">
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${id}-tab-${tab.id}`}
            aria-selected={i === selected}
            aria-controls={`${id}-panel-${tab.id}`}
            tabIndex={i === selected ? 0 : -1}
            onClick={() => setSelected(i)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, i) => (
        <div key={tab.id} role="tabpanel" id={`${id}-panel-${tab.id}`} aria-labelledby={`${id}-tab-${tab.id}`} tabIndex={0} hidden={i !== selected}>
          {tab.content}
        </div>
      ))}
    </div>
  );
}
== solve src/kit/tabs.css
.tabs { width: 100%; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); }
.tabs [role="tablist"] { display: flex; flex-wrap: wrap; gap: var(--space-1); padding: 0 var(--space-2); border-bottom: 1px solid var(--color-border); }
.tabs [role="tab"] { min-height: var(--control); padding: 0 var(--space-3); font: inherit; color: var(--color-muted); background: transparent; border: 0; border-bottom: 3px solid transparent; cursor: pointer; transition: border-color 0.16s ease-out; }
.tabs [role="tab"]:hover { border-bottom-color: var(--color-border); }
.tabs [role="tab"][aria-selected="true"] { color: var(--color-text); font-weight: 700; border-bottom-color: var(--color-action); }
.tabs [role="tabpanel"] { padding: 0 var(--space-3); }
@media (prefers-reduced-motion: reduce) { .tabs [role="tab"] { transition: none; } }
== solve src/docs/TabsDocs.jsx
import Tabs from '../kit/Tabs.jsx';

const record = [
  { id: 'details', label: 'Details', content: <p>Asha Rao, born 1984. Prefers morning appointments.</p> },
  { id: 'visits', label: 'Visits', content: <p>Four visits since September. Next on 12 January.</p> },
  { id: 'billing', label: 'Billing', content: <p>Nothing owed.</p> },
];

export default function TabsDocs() {
  return (
    <section id="tabs" aria-labelledby="tabs-title">
      <h2 id="tabs-title">Tabs</h2>
      <p>Views of the same thing, one at a time. Arrow keys move between tabs.</p>
      <div className="specimen">
        <Tabs label="Patient record" tabs={record} />
      </div>
      <code className="usage">{`<Tabs label="…" tabs={[{ id, label, content }]} />`}</code>
    </section>
  );
}
== wrong src/kit/Tabs.jsx | leaving every tab in the Tab order and ignoring the arrow keys
import { useId, useState } from 'react';
import './tabs.css';

export default function Tabs({ label, tabs }) {
  const id = useId();
  const [selected, setSelected] = useState(0);

  function onKeyDown(e) {
    const last = tabs.length - 1;
    const next = {
      ArrowRight: selected === last ? 0 : selected + 1,
      ArrowLeft: selected === 0 ? last : selected - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setSelected(next);
    e.currentTarget.children[next].focus();
  }

  return (
    <div className="tabs">
      <div role="tablist" aria-label={label}>
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${id}-tab-${tab.id}`}
            aria-selected={i === selected}
            aria-controls={`${id}-panel-${tab.id}`}
            tabIndex={0}
            onClick={() => setSelected(i)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, i) => (
        <div key={tab.id} role="tabpanel" id={`${id}-panel-${tab.id}`} aria-labelledby={`${id}-tab-${tab.id}`} tabIndex={0} hidden={i !== selected}>
          {tab.content}
        </div>
      ))}
    </div>
  );
}
== why
Arrows within a group, Tab between groups: it is how native radio buttons already behave. Selecting as the arrow moves suits panels that show at once. If each panel had to load from the server, you'd move focus with arrows and select with Enter.
@end

@milestone The page that keeps everyone honest
Finish the documentation page so Meera can review the kit on her own. Put the `h1` and the theme button in a `header`, and the `nav` after it. On a wide screen the ready made layout turns the `nav` into a side menu.

- A `nav` labelled **Components** with a link to each section.
- A button **Dark theme** with `aria-pressed`, which swaps the token values.
- Everything readable in both themes, including an open dialog.
- No sideways scrolling on a 340px phone.
== tests
function section(name) { return within(screen.getByRole('region', { name })); }
function rgba(c) { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; }
function behind(el) { for (; el; el = el.parentElement) { const c = rgba(getComputedStyle(el).backgroundColor); if (c[3] > 200) return c; } return [255, 255, 255]; }
function lum(c) { const [r, g, b] = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function contrast(el) { const a = lum(rgba(getComputedStyle(el).color)), b = lum(behind(el)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }
function token(name, value) { document.documentElement.style.setProperty(name, value); }
var NAMES = ['Button', 'Field', 'Dialog', 'Toast', 'Tabs'];
function toggle() { return screen.getByRole('button', { name: /dark theme/i }); }
function readable(selector) { for (const el of $$(selector)) if (el.getClientRects().length && !el.disabled) expect(contrast(el), '"' + (el.textContent || el.id).trim().slice(0, 30) + '" is too faint').toBeGreaterThan(4.49); }
test('a menu links to every component', () => {
  const nav = within(screen.getByRole('navigation', { name: /components/i }));
  for (const name of NAMES) {
    const id = nav.getByRole('link', { name }).getAttribute('href').slice(1);
    expect(document.getElementById(id), 'The ' + name + ' link goes nowhere').toBe(screen.getByRole('region', { name }));
  }
});
test('every component says when to use it', () => {
  for (const name of NAMES) expect(screen.getByRole('region', { name }).querySelector('p').textContent.length).toBeGreaterThan(20);
});
test('the dark theme button switches the page and back', async () => {
  const light = lum(behind(document.body));
  await user.click(toggle());
  expect(toggle()).toHaveAttribute('aria-pressed', 'true');
  expect(lum(behind(document.body))).toBeLessThan(0.1);
  await user.click(toggle());
  expect(toggle()).toHaveAttribute('aria-pressed', 'false');
  expect(lum(behind(document.body))).toBeCloseTo(light, 2);
});
test('text, buttons and fields stay readable in both themes', async () => {
  for (const theme of ['light', 'dark']) {
    readable('h1, h2, section p, label, button, nav a, input, section span');
    await user.click(toggle());
  }
});
test('an open dialog is readable in the dark', async () => {
  await user.click(toggle());
  await user.click(section('Dialog').getByRole('button', { name: 'Delete record' }));
  expect(lum(behind(screen.getByRole('dialog')))).toBeLessThan(0.1);
  readable('dialog h3, dialog p, dialog button');
});
test('nothing scrolls sideways on a phone', async () => {
  await viewport(340);
  await waitFor(() => expect(window.innerWidth).toBe(340), { timeout: 4000 });
  await frame();
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(340);
});
== hint
Give each `section` an `id`, and link to `#button`, `#field` and so on.
== hint
Put `data-theme="dark"` on the root element and write `:root[data-theme="dark"] { ... }` with new values for the same tokens. Add `color-scheme: dark`.
== hint
If something stays light, it has a colour of its own instead of a token. Buttons and inputs don't take the page's text colour unless you give it to them.
== solve src/tokens.css
/* Tokens: every colour, space and corner the components use. Change one here and it changes everywhere. */
:root {
  color-scheme: light;
  --color-page: #eef3f5;
  --color-surface: #ffffff;
  --color-text: #14262e;
  --color-muted: #4a606b;
  --color-border: #6a818b;
  --color-action: #0a5f73;
  --color-on-action: #ffffff;
  --color-danger: #a4262c;
  --color-on-danger: #ffffff;
  --color-focus: #9a4d00;
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 1rem;
  --space-4: 1.5rem;
  --radius: 0.5rem;
  --control: 2.75rem;
}

:root[data-theme="dark"] {
  color-scheme: dark;
  --color-page: #0d171c;
  --color-surface: #142229;
  --color-text: #e4eef1;
  --color-muted: #a3b9c2;
  --color-border: #7d97a1;
  --color-action: #74cfe0;
  --color-on-action: #04252e;
  --color-danger: #ff9f98;
  --color-on-danger: #3d0705;
  --color-focus: #ffc46b;
}
:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 2px; }
header [aria-pressed="true"] { background: var(--color-text); border-color: var(--color-text); color: var(--color-surface); }
== solve src/App.jsx
import { useEffect, useState } from 'react';
import { ToastProvider } from './kit/Toast.jsx';
import Button from './kit/Button.jsx';
import ButtonDocs from './docs/ButtonDocs.jsx';
import FieldDocs from './docs/FieldDocs.jsx';
import DialogDocs from './docs/DialogDocs.jsx';
import ToastDocs from './docs/ToastDocs.jsx';
import TabsDocs from './docs/TabsDocs.jsx';

const SECTIONS = ['Button', 'Field', 'Dialog', 'Toast', 'Tabs'];

export default function App() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);

  return (
    <ToastProvider>
      <main>
        <header>
          <h1>Northside Physio components</h1>
          <Button variant="secondary" aria-pressed={dark} onClick={() => setDark(!dark)}>Dark theme</Button>
        </header>
        <nav aria-label="Components">
          {SECTIONS.map((name) => <a key={name} href={`#${name.toLowerCase()}`}>{name}</a>)}
        </nav>
        <ButtonDocs />
        <FieldDocs />
        <DialogDocs />
        <ToastDocs />
        <TabsDocs />
      </main>
    </ToastProvider>
  );
}
== wrong src/tokens.css | darkening the page and leaving the action colours as they were
/* Tokens: every colour, space and corner the components use. Change one here and it changes everywhere. */
:root {
  color-scheme: light;
  --color-page: #eef3f5;
  --color-surface: #ffffff;
  --color-text: #14262e;
  --color-muted: #4a606b;
  --color-border: #6a818b;
  --color-action: #0a5f73;
  --color-on-action: #ffffff;
  --color-danger: #a4262c;
  --color-on-danger: #ffffff;
  --color-focus: #9a4d00;
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 1rem;
  --space-4: 1.5rem;
  --radius: 0.5rem;
  --control: 2.75rem;
}

:root[data-theme="dark"] {
  color-scheme: dark;
  --color-page: #0d171c;
  --color-surface: #142229;
  --color-text: #e4eef1;
  --color-muted: #a3b9c2;
  --color-border: #7d97a1;
  --color-focus: #ffc46b;
}
:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 2px; }
header [aria-pressed="true"] { background: var(--color-text); border-color: var(--color-text); color: var(--color-surface); }
== why
A documentation page is a test you run with your eyes. Every state sits side by side, so a designer can spot the one that looks wrong before a patient record screen does. It only stays true because it uses the real components, not pictures of them.
@end
