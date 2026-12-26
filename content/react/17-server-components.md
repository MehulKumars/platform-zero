---
title: Server components
goal: Split an app between server and client components, and explain what crosses the line.
min: 20
v: 2
needs: react/boundaries, react/routing, react/server-data
---
A recipe page shows a long article, turned from Markdown into HTML by a large library, and one **Save** button. In every app you've built so far, the visitor downloads the article's data, the library and the button's code, then runs all of it. Only the button ever does anything in their browser.

@pic What the visitor downloads
<svg viewBox="0 0 460 190">
  <text x="115" y="20">client only</text>
  <rect class="box" x="20" y="32" width="190" height="40" rx="6"/>
  <text x="115" y="58">article data</text>
  <rect class="box" x="20" y="78" width="190" height="56" rx="6"/>
  <text x="115" y="112">Markdown library</text>
  <rect class="main" x="20" y="140" width="190" height="34" rx="6"/>
  <text x="115" y="163">Save button</text>
  <text x="345" y="20">with server parts</text>
  <rect class="good" x="250" y="32" width="190" height="40" rx="6"/>
  <text x="345" y="58">finished article</text>
  <rect class="main" x="250" y="140" width="190" height="34" rx="6"/>
  <text x="345" y="163">Save button</text>
</svg>
== alt
Before: the browser receives the data, the large library and the button. With server components it receives only the finished article and the button.
@end

**Server components** let part of the tree run somewhere else: on a **server**, or once while the app is built. Their result is sent to the browser and their code stays behind. The components you know are now called **client components**: the **client** is the browser.

@word server component, server components :: A component that runs on the server, or at build time, and sends only its result to the browser.
@word client component, client components :: A component whose code is sent to the browser, so it can hold state and respond to clicks.

React defines how this works, but it takes a **framework**, a tool that builds and runs a whole app, to run it. The exercises use a small model of Next.js: `app/page.jsx` is the page at `/`, `app/layout.jsx` wraps every page, and every component is a server component unless its file says otherwise.

@sort Where can each job be done?
== buckets
A server component can do it
It needs a client component
== items
1 Read this week's menu from a database | Reading data and drawing it needs no browser.
2 Remember which tab is open | That's state, and it changes after the page has arrived.
1 Turn Markdown into HTML with a large library | It happens once, and the library never has to be downloaded.
2 React to a click | The click happens in the browser, so the function that handles it must be there.
1 Read a file of opening hours from the server's disk | Only code on the server can reach that disk.
2 Start a countdown timer in an effect | Effects run in the browser.
== why
A server component's work is over before the visitor sees it. Anything that has to happen afterwards, or needs the browser, is a client job.
@end

## The two kinds

```jsx
// app/page.jsx, on the server
import { getRecipe } from '../lib/recipes';
import SaveButton from './save-button';

export default async function Page() {
  const recipe = await getRecipe('dal');
  return <><h1>{recipe.title}</h1><SaveButton /></>;
}
```

```jsx
// app/save-button.jsx, in the browser
'use client';
export default function SaveButton() {
  const [saved, setSaved] = useState(false);
  return <button onClick={() => setSaved(true)}>{saved ? 'Saved' : 'Save'}</button>;
}
```

Here `getRecipe()` stands for your own code that reads stored data. A server component may be `async` and `await` its data right there, with no effect and no loading flag. `'use client'` at the top of a file marks where the browser's part begins.

@rule What each side may do
| | Server | Client |
|---|---|---|
| `async` and `await` | yes | no, use `use` or a data library |
| Stored data, files, secret keys | yes | never |
| `useState`, effects, `onClick`, `window` | no | yes |
| Code sent to the browser | none | yes |

`'use client'` covers that file **and everything it imports**. A client file can't import a server component and keep it on the server.
@end

The next file has a function `getFilm()` that loads a film, and a click that would call `alert()`, the browser's small message box.

@spot jsx This server component breaks when the page loads. Which line can't be here?
== code
export default async function Page() {
  const film = await getFilm();  ~~ Awaiting data is what server components are good at.
  return (
    <main>
      <h1>{film.title}</h1>  ~~ Plain output.
      <button onClick={() => alert('Booked')}>Book</button> //!!
      <Trailer url={film.trailer} />  ~~ Rendering another component with a string prop is fine.
    </main>
  );
}
== why
A function written on the server can't be sent to the browser, so there's nothing to attach to the button. Move the button into its own `'use client'` file.
@end

## Put the line low

Mark only the small part that needs the browser. Data comes down to it as props.

@pic The line sits as low as it can
<svg viewBox="0 0 460 200">
  <rect class="box" x="160" y="10" width="140" height="42" rx="8"/>
  <text x="230" y="37">Page</text>
  <rect class="box" x="40" y="90" width="150" height="42" rx="8"/>
  <text x="115" y="117">description</text>
  <rect class="main" x="270" y="90" width="150" height="42" rx="8"/>
  <text x="345" y="117">Hours</text>
  <path d="M230 52L115 90M230 52L345 90"/>
  <path class="dash" d="M250 70h190"/>
  <text class="soft start" x="350" y="62">'use client'</text>
  <text class="soft" x="115" y="166">server</text>
  <text class="soft" x="345" y="166">browser</text>
</svg>
== alt
A tree: Page at the top with a description and an Hours component below. The use client line crosses only above Hours.
@end

In the exercise, `getTrail()` reads the trail data. `lib/trail.js` begins with `import 'server-only'`, which makes the build fail if a client file imports it.

@web next Move the line down
The whole page was marked `'use client'` for the sake of one toggle, and now it can't read the trail data, which is server only. Keep the page on the server and put only what needs the browser in `app/hours.jsx`.
== file app/page.jsx
'use client';
import { useState } from 'react';
import { getTrail } from '../lib/trail';

export default function Page() {
  const trail = getTrail();
  const [open, setOpen] = useState(false);

  return (
    <main>
      <h1>{trail.name}</h1>
      <p>{trail.description}</p>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>Gate hours</button>
      {open && <p>{trail.hours}</p>}
    </main>
  );
}
== file app/hours.jsx
export default function Hours() {
  return null;
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock lib/trail.js
import 'server-only';

export function getTrail() {
  return { name: 'Heron Loop', description: 'Six flat kilometres by the reeds.', hours: '07:00 to 19:00' };
}
== solve app/page.jsx
import { getTrail } from '../lib/trail';
import Hours from './hours';

export default function Page() {
  const trail = getTrail();

  return (
    <main>
      <h1>{trail.name}</h1>
      <p>{trail.description}</p>
      <Hours hours={trail.hours} />
    </main>
  );
}
== solve app/hours.jsx
'use client';
import { useState } from 'react';

export default function Hours({ hours }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>Gate hours</button>
      {open && <p>{hours}</p>}
    </>
  );
}
== wrong app/hours.jsx | reading the server's data from inside the client file
'use client';
import { useState } from 'react';
import { getTrail } from '../lib/trail';

export default function Hours() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>Gate hours</button>
      {open && <p>{getTrail().hours}</p>}
    </>
  );
}
== tests
test('the trail is described', async () => {
  expect(await screen.findByRole('heading', { name: 'Heron Loop' })).toBeVisible();
  expect(screen.getByText(/six flat kilometres/i)).toBeVisible();
});
test('the button shows and hides the hours', async () => {
  const button = await screen.findByRole('button', { name: 'Gate hours' });
  expect(screen.queryByText(/07:00/)).toBeNull();
  await user.click(button);
  expect(screen.getByText(/07:00/)).toBeVisible();
  await user.click(button);
  expect(screen.queryByText(/07:00/)).toBeNull();
});
== hint
`'use client'`, `useState` and the button move to `app/hours.jsx`. The page keeps the data.
== hint
The client component can't call `getTrail`, so the page passes the hours as a prop.
== why
Data comes down from the server as props. The boundary sits as low as it can, so the description and the data code are never downloaded.
@end

## Server content inside client parts

A client file can't import a server component. A server component can still hand it a finished element, such as `<Care />`, as `children` or any other prop.

@walk text What the browser receives
A product page has this tree. `Tabs` and `LikeButton` come from `'use client'` files.
== step
| row Tree: Page | Description | Tabs | LikeButton
`Page` renders `Description` (which uses a big Markdown library), a `Tabs` holding a `<Sizes />`, and a `LikeButton`.
== step
| row Runs on the server: Page | Description | Sizes
The server runs every server component, including `Sizes`, even though it'll be shown inside `Tabs`.
== step
| row Sent: HTML of the server parts | "put Tabs here" | "put LikeButton here, with id 7"
What travels is a description of the result: ordinary elements, and for each client component a note saying which file to use and which props to give it.
== step
| ask: Whose JavaScript does the browser download? :: Tabs and LikeButton | All five components | Only LikeButton
| row Downloaded code: Tabs | LikeButton
Only the client files and what they import. The Markdown library stays on the server, because only a server component used it.
== step
| row Runs in the browser: Tabs | LikeButton
The client components run and respond to clicks. `Sizes` is already finished output, which `Tabs` shows or hides without knowing how it was made.
@end

@web next Tabs around server content
`Tabs` needs state, so it's a client component. It imports `Care`, which reads server-only data, and the page fails. Keep `Care` and `Fit` on the server and still show them in the tabs.
== file app/page.jsx
import Tabs from './tabs';

export default function Page() {
  return (
    <main>
      <h1>Harbour jumper</h1>
      <Tabs />
    </main>
  );
}
== file app/tabs.jsx
'use client';
import { useState } from 'react';
import Care from './care';
import Fit from './fit';

export default function Tabs() {
  const [tab, setTab] = useState('fit');
  return (
    <section>
      <button aria-pressed={tab === 'fit'} onClick={() => setTab('fit')}>Fit</button>
      <button aria-pressed={tab === 'care'} onClick={() => setTab('care')}>Care</button>
      {tab === 'fit' ? <Fit /> : <Care />}
    </section>
  );
}
== lock app/care.jsx
import 'server-only';

export default function Care() {
  return <p>Wash cool and dry flat.</p>;
}
== lock app/fit.jsx
import 'server-only';

export default function Fit() {
  return <p>Loose fit. Take your usual size.</p>;
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== solve app/page.jsx
import Tabs from './tabs';
import Care from './care';
import Fit from './fit';

export default function Page() {
  return (
    <main>
      <h1>Harbour jumper</h1>
      <Tabs fit={<Fit />} care={<Care />} />
    </main>
  );
}
== solve app/tabs.jsx
'use client';
import { useState } from 'react';

export default function Tabs({ fit, care }) {
  const [tab, setTab] = useState('fit');
  return (
    <section>
      <button aria-pressed={tab === 'fit'} onClick={() => setTab('fit')}>Fit</button>
      <button aria-pressed={tab === 'care'} onClick={() => setTab('care')}>Care</button>
      {tab === 'fit' ? fit : care}
    </section>
  );
}
== wrong app/page.jsx | handing over the components themselves, which are functions, not finished elements
import Tabs from './tabs';
import Care from './care';
import Fit from './fit';

export default function Page() {
  return (
    <main>
      <h1>Harbour jumper</h1>
      <Tabs fit={Fit} care={Care} />
    </main>
  );
}
== tests
test('the fit advice shows first', async () => {
  expect(await screen.findByText(/loose fit/i)).toBeVisible();
  expect(screen.queryByText(/wash cool/i)).toBeNull();
});
test('the Care tab shows the washing advice', async () => {
  await user.click(await screen.findByRole('button', { name: 'Care' }));
  expect(await screen.findByText(/wash cool/i)).toBeVisible();
});
== hint
The page runs on the server, so it can render both. `Tabs` only has to decide which one to show.
== hint
Pass two props holding elements: `fit={<Fit />}` and `care={<Care />}`. Remove the imports from `tabs.jsx`.
== why
An element is the result of rendering, so it can travel. The function that made it can't. This is `children` with more than one slot.
@end

## What can cross the line

Props from a server component to a client component travel over the network, so React must be able to turn them into data.

@pic What can travel as a prop
<svg viewBox="0 0 460 190">
  <text x="115" y="22">crosses</text>
  <rect class="good" x="14" y="34" width="202" height="142" rx="10"/>
  <text x="115" y="66">strings, numbers</text>
  <text x="115" y="96">objects, arrays</text>
  <text x="115" y="126">dates, promises</text>
  <text x="115" y="156">finished elements</text>
  <text x="345" y="22">stays behind</text>
  <rect class="bad" x="244" y="34" width="202" height="142" rx="10"/>
  <text x="345" y="66">ordinary functions</text>
  <text x="345" y="96">your class objects</text>
</svg>
== alt
Strings, numbers, booleans, null, plain objects, arrays, maps, sets, dates, promises and elements can be props. Ordinary functions and instances of your own classes can't.
@end

### Server functions

The one kind of function that crosses is a **server function**. It's marked `'use server'`, and the browser can call it: the framework turns the call into a request. It **isn't** how you make a server component, which needs no mark.

@word server function, server functions :: A function marked `'use server'` that runs on the server and that the browser can call.

@flow A server function is a public door
== between Anyone | The server
== steps
1 > 2 call deleteLoan(7)
2 . who is asking?
2 . may they delete loan 7?
2 > 1 done, or refused
== note
Hiding the button on the page hides nothing. Check inside the function.
@end

`revalidatePath('/')` asks the framework to draw the page again with fresh data. Reading who's signed in belongs on the server too, here `currentMember()`.

@web next Trust nothing that arrives
Members extend their loans with this form. The server function believes whatever it's sent. Make it refuse, with `{ error: ... }`, a loan that doesn't belong to the signed-in member, and a number of days that isn't a whole number from 1 to 14.
== file app/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { loans } from '../lib/db';
import { currentMember } from '../lib/session';

export async function extend(previous, formData) {
  const loan = loans.find((l) => l.id === Number(formData.get('loan')));
  loan.days += Number(formData.get('days'));
  revalidatePath('/');
  return { done: 'Extended' };
}
== lock app/page.jsx
import { connection } from 'next/server';
import { loans } from '../lib/db';
import { currentMember } from '../lib/session';
import Extend from './extend';

export default async function Page() {
  await connection();
  const member = await currentMember();
  return (
    <main>
      <h1>Your loans</h1>
      {loans.filter((l) => l.member === member).map((l) => (
        <section key={l.id}>
          <p>{l.title}: {l.days} days left</p>
          <Extend loan={l.id} title={l.title} />
        </section>
      ))}
    </main>
  );
}
== lock app/extend.jsx
'use client';
import { useActionState } from 'react';
import { extend } from './actions';

export default function Extend({ loan, title }) {
  const [state, action, pending] = useActionState(extend, {});
  return (
    <form action={action}>
      <input type="hidden" name="loan" value={loan} />
      <label>Extra days for {title} <input name="days" type="number" defaultValue="7" /></label>
      <button disabled={pending}>Extend</button>
      {state.error && <p role="alert">{state.error}</p>}
      {state.done && <p role="status">{state.done}</p>}
    </form>
  );
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock lib/db.js
import 'server-only';

export const loans = [
  { id: 1, member: 'ana', title: 'Tide Tables', days: 3 },
  { id: 2, member: 'ben', title: 'Knots', days: 5 },
];
== lock lib/session.js
import 'server-only';

// A real app reads this from a signed cookie that the browser can't change.
export async function currentMember() {
  return 'ana';
}
== solve app/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { loans } from '../lib/db';
import { currentMember } from '../lib/session';

export async function extend(previous, formData) {
  const member = await currentMember();
  const loan = loans.find((l) => l.id === Number(formData.get('loan')));
  if (!loan || loan.member !== member) return { error: 'That loan is not yours.' };

  const days = Number(formData.get('days'));
  if (!Number.isInteger(days) || days < 1 || days > 14) {
    return { error: 'Choose 1 to 14 days.' };
  }

  loan.days += days;
  revalidatePath('/');
  return { done: 'Extended' };
}
== wrong app/actions.js | checking the number but never asking whose loan it is
'use server';
import { revalidatePath } from 'next/cache';
import { loans } from '../lib/db';

export async function extend(previous, formData) {
  const loan = loans.find((l) => l.id === Number(formData.get('loan')));
  const days = Number(formData.get('days'));
  if (!loan) return { error: 'No such loan.' };
  if (!Number.isInteger(days) || days < 1 || days > 14) return { error: 'Choose 1 to 14 days.' };
  loan.days += days;
  revalidatePath('/');
  return { done: 'Extended' };
}
== wrong app/actions.js | checking the owner but taking any number
'use server';
import { revalidatePath } from 'next/cache';
import { loans } from '../lib/db';
import { currentMember } from '../lib/session';

export async function extend(previous, formData) {
  const member = await currentMember();
  const loan = loans.find((l) => l.id === Number(formData.get('loan')));
  if (!loan || loan.member !== member) return { error: 'That loan is not yours.' };
  loan.days += Number(formData.get('days'));
  revalidatePath('/');
  return { done: 'Extended' };
}
== tests
const call = async (loan, days) => {
  const { extend } = await load('app/actions.js');
  const data = new FormData();
  data.set('loan', loan);
  data.set('days', days);
  return extend({}, data);
};
test('a member can extend their own loan', async () => {
  await user.click(await screen.findByRole('button', { name: 'Extend' }));
  expect(await screen.findByText(/10 days left/)).toBeVisible();
});
test("a request for someone else's loan is refused", async () => {
  const result = await call('2', '7');
  const { loans } = await load('lib/db.js');
  expect(loans[1].days).toBe(5);
  expect(result.error).toBeTruthy();
});
test('silly numbers of days are refused', async () => {
  for (const days of ['1000', '-3', '2.5', 'many', '']) {
    const result = await call('1', days);
    expect(result.error, `"${days}" days should be refused`).toBeTruthy();
  }
  const { loans } = await load('lib/db.js');
  expect(loans[0].days).toBe(3);
});
test('a loan that does not exist is refused without crashing', async () => {
  const result = await call('99', '7');
  expect(result.error).toBeTruthy();
});
== hint
The `loan` field is hidden, but a person can send any value in it. Who is signed in comes from `currentMember()`, on the server.
== hint
Check that the loan exists and that `loan.member` is the current member. Then check `Number.isInteger(days)` and the range.
== why
The form is only one way to call the function. The checks have to live inside it, where every call passes through. The tests called it directly, as an attacker would.
@end

### Send only what you must

@web next Send less than you have
The staff directory works, and it's leaking. The search box is a client component, so **everything** passed to it is sent to every visitor, shown or not. So is whatever a server function returns. Salaries and home addresses must never leave the server. Searching and **Desk phone** must keep working.
== file app/page.jsx
import { staff } from '../lib/staff';
import Directory from './directory';

export default function Page() {
  return (
    <main>
      <h1>Who works here</h1>
      <Directory people={staff} />
    </main>
  );
}
== file app/actions.js
'use server';
import { staff } from '../lib/staff';

export async function lookUp(id) {
  return staff.find((p) => p.id === id);
}
== lock app/directory.jsx
'use client';
import { useState } from 'react';
import { lookUp } from './actions';

export default function Directory({ people }) {
  const [q, setQ] = useState('');
  const [phones, setPhones] = useState({});

  async function show(id) {
    const person = await lookUp(id);
    setPhones((old) => ({ ...old, [id]: person.phone }));
  }

  return (
    <>
      <label>Search <input value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <ul>
        {people
          .filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
          .map((p) => (
            <li key={p.id}>
              {p.name}, {p.role}{' '}
              {phones[p.id] ?? <button onClick={() => show(p.id)}>Desk phone</button>}
            </li>
          ))}
      </ul>
    </>
  );
}
== lock app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock lib/staff.js
import 'server-only';

export const staff = [
  { id: 1, name: 'Ines Duarte', role: 'Baker', phone: 'x21', salary: 31850, address: '4 Quay Lane' },
  { id: 2, name: 'Tomas Reyl', role: 'Driver', phone: 'x34', salary: 29470, address: '88 Mill Road' },
];
== solve app/page.jsx
import { staff } from '../lib/staff';
import Directory from './directory';

export default function Page() {
  const people = staff.map(({ id, name, role }) => ({ id, name, role }));
  return (
    <main>
      <h1>Who works here</h1>
      <Directory people={people} />
    </main>
  );
}
== solve app/actions.js
'use server';
import { staff } from '../lib/staff';

export async function lookUp(id) {
  const person = staff.find((p) => p.id === id);
  return person && { phone: person.phone };
}
== wrong app/actions.js | trimming the list on the page but returning the whole record from the server function
'use server';
import { staff } from '../lib/staff';

export async function lookUp(id) {
  return staff.find((p) => p.id === id);
}
== wrong app/page.jsx | still passing the whole record, because the client never draws the private fields
import { staff } from '../lib/staff';
import Directory from './directory';

export default function Page() {
  return (
    <main>
      <h1>Who works here</h1>
      <Directory people={staff} />
    </main>
  );
}
== tests
const clientMap = new Proxy({}, {
  get: (t, k) => (typeof k !== 'string' || k.includes('#') ? undefined : { id: k, chunks: [], name: '' }),
});
const secrets = /31850|29470|Quay Lane|Mill Road/;
test('searching still works', async () => {
  await user.type(await screen.findByLabelText('Search'), 'tom');
  expect(screen.getByText(/Tomas Reyl, Driver/)).toBeVisible();
  expect(screen.queryByText(/Ines/)).toBeNull();
});
test('a desk phone can still be looked up', async () => {
  const buttons = await screen.findAllByRole('button', { name: 'Desk phone' });
  await user.click(buttons[0]);
  expect(await screen.findByText(/x21/)).toBeVisible();
});
test('the page sends no salaries or addresses', async () => {
  const { default: Page } = await load('app/page.jsx');
  const server = window.__pzLib('rsc-server');
  const sent = await new Response(server.renderToReadableStream(await Page(), clientMap)).text();
  expect(sent).toContain('Ines Duarte');
  expect(secrets.test(sent), 'Private fields are in what the server sends').toBe(false);
});
test('the server function returns nothing private', async () => {
  const { lookUp } = await load('app/actions.js');
  const answer = JSON.stringify(await lookUp(1));
  expect(answer).toContain('x21');
  expect(secrets.test(answer), 'lookUp returns private fields').toBe(false);
});
== hint
There are two ways out of the server here. Find both.
== hint
In the page, build new objects holding only the fields `Directory` draws or needs: `id`, `name`, `role`.
== hint
`lookUp` is called for one phone number. Return `{ phone: person.phone }` and nothing else.
== why
Pick the fields you send, one by one. A list of what to remove goes wrong the day someone adds a new private column. Many teams put this in one server-only file that returns safe objects.
@end

## Server rendering is different

**Server-side rendering** (SSR) runs your components on the server to make the first HTML. The browser then runs the client components again and attaches event handlers. That step is **hydration**. So `'use client'` doesn't mean "browser only".

@word hydration :: The browser running components again over server-made HTML and attaching the event handlers.

@flow The first load
== between Server | Browser
== steps
1 . runs components to make HTML
1 > 2 HTML: visible, not yet clickable
2 . downloads client code
2 . runs it again over the HTML
2 . handlers attached: hydration
@end

If the browser's output differs from the server's, you get a **hydration mismatch**. Watch one happen: `renderToString` plays the server, and `hydrateRoot` hydrates its HTML.

@demo react A page that disagrees with itself
This imitates a server with `renderToString`, then hydrates the HTML. Open the console.
== file src/main.jsx
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';

let place = 'server';

function Ticket() {
  return <p>Drawn in the {place}</p>;
}

const root = document.getElementById('root');
root.innerHTML = renderToString(<Ticket />); // what a server would send

place = 'browser';
hydrateRoot(root, <Ticket />, {
  onRecoverableError: () => console.log('The browser drew something different from the server'),
});
== tests
test('hydration finds the difference', async () => {
  await wait(200);
  expect(logs()).toContain('The browser drew something different from the server');
  expect(document.querySelector('p').textContent).toBe('Drawn in the browser');
});
== why
The HTML said `server` and the browser's render said `browser`. React reports the difference and redraws that part in the browser. Real causes are the current time, random numbers, `localStorage` and `typeof window` checks during rendering.
@end

When a component can't draw anything sensible on a server, React 19.3 lets it opt out: call `use(browser())`, with `browser` from `react-dom`, inside a Suspense boundary. The server sends the fallback.

@why Why it's split like this
Before this, a browser got the code for every component and then asked an API for the data, often one request after another. Running the reading parts next to the data removes those trips, keeps keys private and leaves big libraries off the phone.

The price is a line you have to think about. You can still make a waterfall on the server, so start independent requests together with `Promise.all`.
@end

@ask
? Do I need `'use client'` on every client component?
No. It goes on the file where the browser part starts. Whatever that file imports is client code already.
? Can a client component ever show a server component?
Yes, when a server component hands it over as an element, as with `children` or your two tabs. It can't import one.
? Do I have to use server components?
No. A React app built with Vite, such as the earlier exercises, is all client components, and that's fine for many apps. You need a framework to get the server kind.
@end

@card What does <code>'use client'</code> mark? :: Where browser code starts: that file and everything it imports.
@card What does <code>'use server'</code> mark? :: Server functions the browser can call, which are public endpoints. Server components need no mark.
@card How can a client component show a server component? :: By receiving it as an element, in <code>children</code> or another prop.
@card How do you keep a private field away from the browser? :: Don't pass it: build an object with only the fields needed, both in props and in server function results.
