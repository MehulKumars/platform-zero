---
title: Patterns for larger apps
goal: Design component APIs and folders that stay changeable.
min: 30
needs: react/reducers-context, react/own-hooks
---
A team's `Card` started with a title. Then someone needed an icon, someone else no border, and a year later it looks like this:

```jsx
<Card compact bordered highlighted hasFooter isClickable />
```

@quiz Those five props are each true or false. How many different combinations can `Card` be given?
- 5 | That counts the props. Each one can be on or off whatever the others are.
- 10 | That would be five props with two values each, added. The choices multiply.
+ 32 | Right. 2 × 2 × 2 × 2 × 2. Nobody has looked at all 32, and `compact` with `hasFooter` may well be broken.
- 25 | That's five squared. It's two to the power of five.
@end

A component's **API** is the set of props it accepts, the promise it makes to whoever uses it. This lesson is about keeping that promise small.

## Pass elements, not flags

A flag asks the component to know every case in advance. A **slot** asks the caller to hand over the thing itself: `children`, or any other prop that receives elements.

@walk jsx A Modal with six flags, rewritten
== code
<Modal title="Delete bike" showClose danger hasCancel confirmText="Delete" showWarningIcon />

<Modal onClose={close}>
  <h2><WarningIcon /> Delete bike</h2>
  <p>This can't be undone.</p>
  <footer>
    <button onClick={close}>Cancel</button>
    <button className="danger" onClick={remove}>Delete</button>
  </footer>
</Modal>
== step 1
| row Modal decides: title | close | colour | cancel | button text | icon
The first version needs an `if` inside `Modal` for each flag. A dialog with two buttons of its own needs a seventh.
== step 3
| row Modal decides: frame | closing
The rewrite keeps in `Modal` only what every dialog does: the frame, and a way to close.
== step 4 5
The heading and message are ordinary JSX. An icon needs no prop.
== step 6 7 8 9
| ask: Someone needs a third button, "Archive instead". What changes in Modal? :: Nothing | A new hasArchive prop | A new buttons array prop
The buttons are the caller's elements, with the caller's handlers.
== step
The price: each caller writes a few more lines. If many dialogs look alike, make a `ConfirmDialog` that uses `Modal`. The specific component sits on top of the general one.
@end

@web react Slots for a panel
The `Panel` below takes strings and flags, so the booking panel can't show what it needs. Change it to accept `title`, an optional `actions` element shown in the header, and `children` for the body. Update both uses. The booking panel needs a **Refresh** button in its header and a list in its body.
== file src/Panel.jsx
export default function Panel({ title, text, showButton }) {
  return (
    <section>
      <header>
        <h2>{title}</h2>
        {showButton && <button>Edit</button>}
      </header>
      <p>{text}</p>
    </section>
  );
}
== file src/App.jsx
import Panel from './Panel.jsx';

export default function App() {
  return (
    <main>
      <Panel title="Shop" text="12 Quay Street" showButton />
      <Panel title="Bookings" text="" />
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/Panel.jsx
export default function Panel({ title, actions, children }) {
  return (
    <section>
      <header>
        <h2>{title}</h2>
        {actions}
      </header>
      {children}
    </section>
  );
}
== solve src/App.jsx
import Panel from './Panel.jsx';

export default function App() {
  return (
    <main>
      <Panel title="Shop" actions={<button>Edit</button>}>
        <p>12 Quay Street</p>
      </Panel>
      <Panel title="Bookings" actions={<button>Refresh</button>}>
        <ul>
          <li>Ada, 10:00</li>
          <li>Tom, 14:00</li>
        </ul>
      </Panel>
    </main>
  );
}
== wrong src/Panel.jsx | accepting actions and children but drawing the body inside a paragraph, which a list can't be in
export default function Panel({ title, actions, children }) {
  return (
    <section>
      <header>
        <h2>{title}</h2>
        {actions}
      </header>
      <p>{children}</p>
    </section>
  );
}
== tests
const panel = (name) => screen.getByRole('heading', { name }).closest('section');

test('the shop panel has its address and an Edit button in the header', () => {
  expect(panel('Shop')).toHaveTextContent('12 Quay Street');
  expect(within(panel('Shop').querySelector('header')).getByRole('button', { name: 'Edit' })).toBeVisible();
});
test('the booking panel has a Refresh button in its header', () => {
  expect(within(panel('Bookings').querySelector('header')).getByRole('button', { name: 'Refresh' })).toBeVisible();
});
test('the booking panel shows a list in its body', () => {
  expect(within(panel('Bookings')).getAllByRole('listitem').length).toBeGreaterThan(0);
});
test('the list is not squeezed into a paragraph', () => {
  expect($('p ul')).toBeNull();
});
== hint
`actions={<button>Edit</button>}` passes an element as a prop. `Panel` puts `{actions}` where it belongs.
== hint
Drop `text`, and render `{children}` directly, with no wrapper that limits what can go inside.
== why
`Panel` now knows about layout and nothing about its contents. An `actions` slot that receives nothing draws nothing, so no flag is needed to hide it.
@end

## Name the variants

Some differences are about looks, and a slot can't express them. If the choices exclude each other, use one prop with named values instead of several booleans.

```jsx
<Button isPrimary isDanger />       // which colour wins?
<Button variant="danger" />         // one choice, from a list
```

With `variant` the impossible combination can't be written. The same idea applied to state is why you replaced three booleans with one `status`.

A wrapper around a native element should also pass through what that element already understands. Take the props you care about, and spread the rest.

@spot jsx The team's button ignores the onClick of everyone who uses it. Which line causes that?
== code
function Button({ variant = 'plain', className = '', onClick, ...rest }) {  ~~ Taking these out of rest is right, so they can be combined with the button's own.
  return (
    <button
      className={`${variant} ${className}`}  ~~ The caller's class is added to ours instead of replacing it.
      {...rest}  ~~ This passes type, disabled, aria-label, ref and the others through.
      onClick={() => track('click')} //!!
    />
  );
}
== why
The component takes `onClick` out of the props and then never calls it. Call both: `onClick={(e) => { track('click'); onClick?.(e); }}`. Since React 19 `ref` is one of the props, so `...rest` carries it to the button as well.
@end

## Compound components

Some parts only make sense together, like the tabs of a tab bar and their panels. **Compound components** let the caller arrange the parts, while a shared context keeps them in step.

```jsx
<Tabs defaultValue="bikes">
  <TabList label="Shop">
    <Tab value="bikes">Bikes</Tab>
    <Tab value="helmets">Helmets</Tab>
  </TabList>
  <Panel value="bikes">City and cargo.</Panel>
  <Panel value="helmets">All sizes.</Panel>
</Tabs>
```

No `selected` prop appears on any of them. `Tabs` holds the value and provides it, and each part reads it.

Screen readers, programs that read the page aloud, need to be told what these buttons are: roles `tablist`, `tab` and `tabpanel`, and `aria-selected` on the tab. People using a keyboard expect one press of **Tab** to reach the selected tab, and the **arrow keys** to move between tabs. That's done with `tabIndex={0}` on the selected tab and `-1` on the others, which is called a roving tab index.

@web react Tabs that work from the keyboard
The parts draw, but nothing connects them. Give `Tabs` a context. Only the selected tab's panel is shown, a press selects a tab, and Left and Right move the selection and the focus, wrapping at the ends.
== file src/Tabs.jsx
export function Tabs({ defaultValue, children }) {
  return <div>{children}</div>;
}

export function TabList({ label, children }) {
  return <div role="tablist" aria-label={label}>{children}</div>;
}

export function Tab({ value, children }) {
  return <button role="tab" aria-selected={false}>{children}</button>;
}

export function Panel({ value, children }) {
  return <div role="tabpanel">{children}</div>;
}
== lock src/App.jsx
import { Tabs, TabList, Tab, Panel } from './Tabs.jsx';

export default function App() {
  return (
    <Tabs defaultValue="bikes">
      <TabList label="Shop">
        <Tab value="bikes">Bikes</Tab>
        <Tab value="helmets">Helmets</Tab>
        <Tab value="locks">Locks</Tab>
      </TabList>
      <Panel value="bikes">City and cargo.</Panel>
      <Panel value="helmets">All sizes.</Panel>
      <Panel value="locks">Steel only.</Panel>
    </Tabs>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/Tabs.jsx
import { createContext, useContext, useState } from 'react';

const TabsContext = createContext(null);

export function Tabs({ defaultValue, children }) {
  const [selected, setSelected] = useState(defaultValue);
  return (
    <TabsContext value={{ selected, setSelected }}>
      <div>{children}</div>
    </TabsContext>
  );
}

export function TabList({ label, children }) {
  function move(e) {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const tabs = [...e.currentTarget.querySelectorAll('[role="tab"]')];
    const next = tabs[(tabs.indexOf(e.target) + step + tabs.length) % tabs.length];
    next.focus();
    next.click();
  }

  return <div role="tablist" aria-label={label} onKeyDown={move}>{children}</div>;
}

export function Tab({ value, children }) {
  const { selected, setSelected } = useContext(TabsContext);
  const on = selected === value;
  return (
    <button role="tab" aria-selected={on} tabIndex={on ? 0 : -1} onClick={() => setSelected(value)}>
      {children}
    </button>
  );
}

export function Panel({ value, children }) {
  const { selected } = useContext(TabsContext);
  if (selected !== value) return null;
  return <div role="tabpanel" tabIndex={0}>{children}</div>;
}
== wrong src/Tabs.jsx | selecting by mouse only, with no arrow keys and every tab in the Tab order
import { createContext, useContext, useState } from 'react';

const TabsContext = createContext(null);

export function Tabs({ defaultValue, children }) {
  const [selected, setSelected] = useState(defaultValue);
  return (
    <TabsContext value={{ selected, setSelected }}>
      <div>{children}</div>
    </TabsContext>
  );
}

export function TabList({ label, children }) {
  return <div role="tablist" aria-label={label}>{children}</div>;
}

export function Tab({ value, children }) {
  const { selected, setSelected } = useContext(TabsContext);
  return (
    <button role="tab" aria-selected={selected === value} onClick={() => setSelected(value)}>
      {children}
    </button>
  );
}

export function Panel({ value, children }) {
  const { selected } = useContext(TabsContext);
  if (selected !== value) return null;
  return <div role="tabpanel">{children}</div>;
}
== tests
const tab = (name) => screen.getByRole('tab', { name });
const panel = () => screen.getByRole('tabpanel');

test('one panel shows, and a press changes it', async () => {
  expect(panel()).toHaveTextContent('City and cargo.');
  await user.click(tab('Helmets'));
  expect(panel()).toHaveTextContent('All sizes.');
  expect(tab('Helmets')).toHaveAttribute('aria-selected', 'true');
  expect(tab('Bikes')).toHaveAttribute('aria-selected', 'false');
});
test('arrow keys move the selection and the focus', async () => {
  await user.click(tab('Bikes'));
  await user.keyboard('{ArrowRight}');
  expect(tab('Helmets')).toHaveFocus();
  expect(panel()).toHaveTextContent('All sizes.');
  await user.keyboard('{ArrowLeft}');
  expect(tab('Bikes')).toHaveFocus();
});
test('the arrows wrap around at the ends', async () => {
  await user.click(tab('Bikes'));
  await user.keyboard('{ArrowLeft}');
  expect(tab('Locks')).toHaveFocus();
  await user.keyboard('{ArrowRight}');
  expect(tab('Bikes')).toHaveFocus();
});
test('only the selected tab is in the Tab order', async () => {
  await user.click(tab('Helmets'));
  expect(tab('Helmets').tabIndex).toBe(0);
  expect(tab('Bikes').tabIndex).toBe(-1);
  expect(tab('Locks').tabIndex).toBe(-1);
});
== hint
`Tabs` keeps `selected` in state and provides `{ selected, setSelected }`. `Tab` and `Panel` read it.
== hint
Put one `onKeyDown` on the tab list. Find all the tabs inside `e.currentTarget`, and the position of `e.target` among them.
== hint
The next position is `(i + step + tabs.length) % tabs.length`. Call `focus()` and `click()` on that tab.
== why
The caller can reorder tabs, add an icon inside one or put text between the list and the panels, with no new props. A finished version would also link each tab and panel with `aria-controls` and `aria-labelledby`, which the accessibility lesson covers.
@end

## Behaviour without looks

A **headless hook** holds behaviour and returns the values and props that make it work. The caller writes all the markup.

@web react A headless useDisclosure
A "disclosure" is anything that shows and hides a region. Write `useDisclosure()`. It returns `open`, `close()`, `buttonProps` (for the button that toggles: `onClick`, `aria-expanded`, `aria-controls`) and `panelProps` (the matching `id`, and `hidden` when closed). Two on one page must not share an id.
== file src/useDisclosure.js
import { useId, useState } from 'react';

export function useDisclosure() {
  return { open: false, close: () => {}, buttonProps: {}, panelProps: {} };
}
== lock src/App.jsx
import { useDisclosure } from './useDisclosure.js';

function Menu() {
  const menu = useDisclosure();
  return (
    <nav>
      <button {...menu.buttonProps}>Menu</button>
      <ul {...menu.panelProps}>
        <li><button onClick={menu.close}>Prices</button></li>
      </ul>
    </nav>
  );
}

function Help() {
  const help = useDisclosure();
  return (
    <aside>
      <button {...help.buttonProps}>{help.open ? 'Hide help' : 'Show help'}</button>
      <p {...help.panelProps}>Ring the bell at the desk.</p>
    </aside>
  );
}

export default function App() {
  return (
    <>
      <Menu />
      <Help />
    </>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/useDisclosure.js
import { useId, useState } from 'react';

export function useDisclosure() {
  const [open, setOpen] = useState(false);
  const id = useId();

  return {
    open,
    close: () => setOpen(false),
    buttonProps: {
      onClick: () => setOpen((o) => !o),
      'aria-expanded': open,
      'aria-controls': id,
    },
    panelProps: { id, hidden: !open },
  };
}
== wrong src/useDisclosure.js | using a fixed id, so both regions get the same one
import { useState } from 'react';

export function useDisclosure() {
  const [open, setOpen] = useState(false);
  const id = 'disclosure';

  return {
    open,
    close: () => setOpen(false),
    buttonProps: {
      onClick: () => setOpen((o) => !o),
      'aria-expanded': open,
      'aria-controls': id,
    },
    panelProps: { id, hidden: !open },
  };
}
== tests
const btn = (name) => screen.getByRole('button', { name });
const target = (b) => document.getElementById(b.getAttribute('aria-controls'));

test('both start closed', () => {
  expect(btn('Menu')).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByText('Ring the bell at the desk.')).not.toBeVisible();
});
test('a press opens one and leaves the other alone', async () => {
  await user.click(btn('Show help'));
  expect(screen.getByText('Ring the bell at the desk.')).toBeVisible();
  expect(btn('Menu')).toHaveAttribute('aria-expanded', 'false');
});
test('each button points at its own region', () => {
  expect(target(btn('Menu'))?.tagName).toBe('UL');
  expect(target(btn('Show help'))?.tagName).toBe('P');
});
test('close() shuts it from inside', async () => {
  await user.click(btn('Menu'));
  await user.click(btn('Prices'));
  expect(btn('Menu')).toHaveAttribute('aria-expanded', 'false');
});
== hint
`useId()` returns a string that's different for every component that calls it.
== hint
`buttonProps` is a plain object: `{ onClick, 'aria-expanded': open, 'aria-controls': id }`.
== why
A menu and a help note look nothing alike and share every bit of behaviour. A component would have had to guess their markup.
@end

@quiz Which API fits each need best? Pick all the good matches.
+ A confirm dialog where each caller writes different body text and buttons: slots | Right. The differences are elements, so let the caller pass them.
+ A button that is primary, plain or danger: one `variant` prop | Right. The choices exclude each other.
- A date picker whose looks differ completely between two apps: a component with many style props | No list of style props covers a completely different design. A headless hook does.
+ A tab bar where callers reorder the tabs and add badges: compound components | Right. The caller arranges the parts, and context keeps them in step.
- A theme colour needed by one child one level down: context | A prop says where the value comes from. Context would hide it for no gain.
@end

## Where the files go

Small apps often have folders by kind: `components`, `hooks`, `utils`. As the app grows, one change means visiting all of them. Grouping by **feature** keeps what changes together in one place.

```text
src/
  features/
    bookings/    BookingList.jsx  BookingForm.jsx  useBookings.js
    bikes/       BikeCard.jsx  useBikes.js
  ui/            Button.jsx  Modal.jsx  Tabs.jsx
  App.jsx
```

`ui` holds pieces that know nothing about the business. Inside a feature, keep **fetching** apart from **displaying**: a hook or parent gets the bookings, and `BookingList` receives them as props. The list is then usable with any source, and testable with a plain array.

@open A colleague proposes this tree for a clinic app. Review it: what would you change, and why?
```text
src/
  components/  Button.jsx  AppointmentTable.jsx  PatientForm.jsx  Modal.jsx  InvoiceRow.jsx
  hooks/       useAppointments.js  usePatients.js  useInvoices.js
  contexts/    AppContext.jsx   (patients, invoices, theme and the open modal)
  utils/       helpers.js       (900 lines)
```
== model
Group by feature: `features/appointments`, `features/patients` and `features/invoices`, each with its components and hook together, because a change to invoices touches both. Keep `Button` and `Modal` in `ui`, since they know nothing about clinics. Split `AppContext`: theme can be its own small context, "which modal is open" belongs near the screen that opens it, and server data such as patients belongs to the data hooks or a query library. A single context makes every reader render when any part changes. Break up `helpers.js` by moving each function next to the feature that uses it. I'd do this a feature at a time, not as one large move.
== rubric
- Groups files by feature, with a reason about what changes together
- Separates shared, business-free pieces from feature code
- Splits the one big context, naming the rerender or ownership problem
- Deals with the catch-all helpers file
- Suggests a gradual way to get there
@end

## One component, two ways

Time to use several of these at once.

@web react A select for the whole app
Finish `Select`. It draws a native `<select>` with a visible label, takes `options` as `{ value, label }`, shows an optional `hint` that's linked to the select with `aria-describedby` (an attribute that holds the id of the element describing this one), and passes any other props (`value`, `defaultValue`, `onChange`, `name`, `disabled`, `ref`) to the select. The page has two selects, so they must not share an id.
== file src/Select.jsx
export default function Select({ label, options, hint }) {
  return (
    <div>
      <span>{label}</span>
      <select>
        {options.map((o) => (
          <option key={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}
== lock src/App.jsx
import { useRef, useState } from 'react';
import Select from './Select.jsx';

const depots = [
  { value: 'n', label: 'North quay' },
  { value: 's', label: 'South gate' },
];
const sizes = [
  { value: 's', label: 'Small' },
  { value: 'm', label: 'Medium' },
  { value: 'l', label: 'Large' },
];

export default function App() {
  const [depot, setDepot] = useState('n');
  const [sent, setSent] = useState('');
  const size = useRef(null);

  function submit(e) {
    e.preventDefault();
    setSent(`${depot}, ${new FormData(e.currentTarget).get('size')}`);
  }

  return (
    <form onSubmit={submit}>
      <Select label="Depot" options={depots} value={depot} onChange={(e) => setDepot(e.target.value)} />
      <button type="button" onClick={() => setDepot('s')}>Use South gate</button>
      <Select ref={size} label="Frame size" hint="Medium fits most riders." name="size" defaultValue="m" options={sizes} />
      <button type="button" onClick={() => size.current.focus()}>Go to size</button>
      <button>Book</button>
      <p role="status">{sent}</p>
    </form>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/Select.jsx
import { useId } from 'react';

export default function Select({ label, options, hint, id, ...rest }) {
  const ownId = useId();
  const selectId = id ?? ownId;
  const hintId = `${selectId}-hint`;

  return (
    <div>
      <label htmlFor={selectId}>{label}</label>
      <select id={selectId} aria-describedby={hint ? hintId : undefined} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {hint && <p id={hintId}>{hint}</p>}
    </div>
  );
}
== wrong src/Select.jsx | passing through the props but leaving value off the options, so the text is used as the value
import { useId } from 'react';

export default function Select({ label, options, hint, ...rest }) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <select id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...rest}>
        {options.map((o) => (
          <option key={o.value}>{o.label}</option>
        ))}
      </select>
      {hint && <p id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}
== wrong src/Select.jsx | keeping its own state, so the parent can no longer set the value
import { useId, useState } from 'react';

export default function Select({ label, options, hint, value, defaultValue, onChange, ...rest }) {
  const id = useId();
  const [own, setOwn] = useState(value ?? defaultValue);

  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        value={own}
        onChange={(e) => { setOwn(e.target.value); onChange?.(e); }}
        {...rest}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {hint && <p id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}
== tests
const depot = () => screen.getByRole('combobox', { name: 'Depot' });
const size = () => screen.getByRole('combobox', { name: 'Frame size' });
const press = (name) => user.click(screen.getByRole('button', { name }));

test('each select is named by its label', () => {
  expect(depot()).toHaveValue('n');
  expect(size()).toHaveValue('m');
});
test('the hint is linked to its select, and only there', () => {
  const described = size().getAttribute('aria-describedby');
  expect(document.getElementById(described)).toHaveTextContent('Medium fits most riders.');
  expect(depot().getAttribute('aria-describedby')).toBeNull();
});
test('the parent can set the controlled one', async () => {
  await press('Use South gate');
  expect(depot()).toHaveValue('s');
});
test('both values arrive when the form is sent', async () => {
  await user.selectOptions(depot(), 's');
  await user.selectOptions(size(), 'l');
  await press('Book');
  expect(screen.getByRole('status')).toHaveTextContent('s, l');
});
test('a ref reaches the real select', async () => {
  await press('Go to size');
  expect(size()).toHaveFocus();
});
== hint
Use `useId()` for the select's `id`, and point a `<label htmlFor={...}>` at it.
== hint
Take `label`, `options` and `hint` out of the props, and spread the rest onto the `<select>`. In React 19 that includes `ref`.
== hint
Each `<option>` needs `value={o.value}`. Don't keep any state: the native element already handles both controlled and uncontrolled use.
== why
The component adds a label, a hint and a data format, and gets keyboard support, the phone's picker and form submission from the browser. Building a dropdown out of `div`s means writing all of that yourself, so reach for it only when the design really can't be met.
@end

@why Why composition and not inheritance or flags
React components can't usefully extend each other, and they don't need to. A component receives elements and functions as ordinary values, so the general one can leave gaps and the specific one can fill them.

Flags put every case inside one component, which then has to change for each new caller. Slots move the cases out to the callers. The cost is that callers write more and can put odd things in the gaps, so a shared set of components often offers both: flexible parts, and a few ready-made combinations.
@end

@deep Older patterns you'll read
A **render prop** is a function passed as a prop or child, which the component calls with its data: `<Mouse>{(pos) => <Dot {...pos} />}</Mouse>`. It was a common way to share logic before hooks. It's still useful when the component decides where and how often to draw, such as a list that only renders visible rows.

A **higher-order component** is a function that takes a component and returns a new one with extra props: `export default withUser(Profile)`. A custom hook now does most of that job with less wrapping.

A **class component** extends `Component`, keeps state in `this.state`, updates it with `this.setState`, and uses methods such as `componentDidMount` and `componentWillUnmount` where you'd write an Effect. React still supports them and recommends functions for new code. Error boundaries are the common case where a class is still needed.
@end

@ask
? When should I make a component general?
When a second real use shows what differs. An abstraction built from one example guesses, and undoing a wrong guess costs more than a little copying.
? Should shared values go in context so I never pass props?
No. Props show where data comes from. Use context for values many components at different depths need, such as the parts of a compound component or the theme.
? Do I need a component library?
For menus, dialogs and searchable dropdowns, a tested headless library (one that gives you the behaviour and lets you write the looks) saves a lot of careful keyboard work. Knowing the patterns here lets you read and judge one.
@end

@card Why are several boolean props a warning sign? :: Each one doubles the combinations the component can be given.
@card What is a slot? :: A prop that receives elements, such as <code>children</code> or <code>actions</code>, so the caller decides the content.
@card What keeps compound components in step? :: A context provided by the outer component and read by the parts.
@card What is a headless hook? :: A hook that holds behaviour and returns values and props, leaving all markup to the caller.
