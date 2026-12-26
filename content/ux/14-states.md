---
title: Every state of a screen
goal: Choose the right control, then design what it and the screen look like when waiting, empty, failed and full.
min: 30
needs: ux/colour, ux/grouping
---
@quiz A ferry company's mock-up of "My bookings" shows three tidy trips. Which of these will real people also see? Choose all that apply.
+ No bookings at all | Everyone who has just signed up sees this first.
+ The list still arriving over a weak signal on the quay | Common exactly where the app gets used.
+ A message that the list couldn't be fetched | Networks and servers fail, and the screen has to say something.
+ A passenger name too long for its row | Real names run longer than the one in the mock-up.
+ A sailing that's been cancelled | The row needs another look, and probably an action.
- Only what the mock-up shows, if the code is written well | Good code can't prevent an empty account or a dead signal. Someone still has to decide what the screen says then.
@end

The mock-up showed the **happy case**: some data, neat lengths, nothing wrong. Each other look is called a **state**. If nobody designs a state, it still happens, and it looks like whatever the code did by accident: a blank page, a spinner that never stops, "Error 500".

@rule The states of a screen with data
| State | When | What it has to say |
|---|---|---|
| first run | nothing has been made yet | what will appear here, and how to make the first one |
| no results | a search or filter matched nothing | what was searched, and how to widen it |
| loading | the data is on its way | that something is happening |
| partial | some of it arrived | what's shown, what's missing, how to retry that part |
| error | the request failed | what happened and what to do |
| offline | there's no connection | what still works, and what will be sent later |
| success | an action finished | that it worked, and where the result went |
| too much | 900 rows, a 60 letter name | how to find one, and where long text goes |
@end

@sort Which state does each message belong to?
== buckets
First run
No results
Loading
Error
== items
1 "No trips yet. Your tickets will appear here after you book." | It says what belongs here and how to get it.
3 Grey bars where the three trip cards will be | They hold the shape of the page while the data arrives.
4 "We couldn't load your trips. Check your connection and try again." | What happened and what to do, with no code numbers.
2 "No sailings on 14 March. Try another date." | The person asked for something specific, so say what matched nothing.
3 "Uploading passport photo, 40%" | For a long wait, show how far along it is.
== why
"No trips yet" and "No sailings on 14 March" are both empty lists, and they need different words. One person hasn't started. The other has to change something.
@end

## How long is a wait?

Jakob Nielsen, a usability researcher, describes three limits that come from how people perceive time.

| Wait | What it feels like | What to show |
|---|---|---|
| up to 0.1 s | instant, as if you moved the thing yourself | only the result |
| up to 1 s | a noticeable pause, but your train of thought holds | a small sign that it's working, once you're near 1 s |
| up to 10 s | you're waiting | a clear busy indicator |
| over 10 s | you go and do something else | percent done, and a way to cancel |

To make a "like" feel instant, apps often use an **optimistic update**: change the screen first, then send the request. It's honest only if you undo the change when the request fails.

@predict js The server is offline. What appears?
let liked = false;
async function like(send) {
  const before = liked;
  liked = true;
  console.log("screen:", liked);
  try {
    await send();
  } catch {
    liked = before;
    console.log("could not save");
  }
  console.log("screen:", liked);
}
like(() => Promise.reject(new Error("offline")));
== options
screen: true\ncould not save\nscreen: false
screen: true\nscreen: true
could not save\nscreen: false
== output
screen: true
could not save
screen: false
== why
The heart fills at once, then empties again with a message. This step back is called a **rollback**. Without it, the screen shows something the server never recorded. Don't use optimism for payments, where a false "done" does harm.
@end

@studio Design the first run
A new customer opens My bookings and gets two words from the database. Replace them: say what will be here, and give **one** obvious next step.
== start
main gap=3 padding=5
  heading "My bookings" level=1
  text "No data."
== solution
main gap=3 padding=5 width=read
  heading "My bookings" level=1
  text "You have no sailings booked."
  text "Book one and your ticket will appear here." tone=quiet
  button "Find a sailing"
== tests
const words = (el) => el.textContent.trim().split(/\s+/).length;
test('the page says in a full sentence what is going on', () => {
  expect(screen.queryByText(/^no data\.?$/i)).toBeNull();
  const said = $$('main p').reduce((n, p) => n + words(p), 0);
  expect(said).toBeGreaterThanOrEqual(6);
});
test('there is one next step, named by what it does', () => {
  const actions = [...$$('main button'), ...$$('main a')];
  expect(actions).toHaveLength(1);
  expect(words(actions[0])).toBeGreaterThanOrEqual(2);
  expect(actions[0].textContent).not.toMatch(/click here|read more|submit/i);
});
== hint
Click the text and rewrite it in the words you'd say to the customer. Then add a button.
== hint
Name the button after what happens next, such as "Find a sailing".
== why
An empty screen is often the first one a new person sees, so it's where you show the way in.
@end

## Choose the control first

A **control** is anything a person operates. Picking the wrong one causes trouble that no styling repairs.

@rule Which control
| Need | Control |
|---|---|
| on or off for several things, saved when a button is pressed | checkbox |
| on or off, takes effect at once | switch |
| one of a few, and they should all be visible | radio buttons |
| one of many, such as a month | select (a drop-down list) |
| different views of the same thing | tabs |
| a decision that must be made before going on | dialog |
| a brief note that something happened | toast, a small message that goes away by itself |
| a few extra words about a control | tooltip |
@end

Two of these are often misused. A **toast** disappears, so it must never be the only record of an error or the only way to Undo. A **tooltip** must hold extras only. It has to appear on keyboard focus as well as hover, close without moving the pointer (usually with Escape), and stay while the pointer moves onto it.

@sort Pick the control
== buckets
Checkbox
Switch
Radio buttons
Dialog
== items
2 Turn Wi-Fi on | It acts the moment you touch it.
1 "Email me the receipt", on a checkout form | Nothing happens until the form is sent.
3 Collect or deliver | One of two, both worth seeing.
4 "Delete this album and its 212 photos?" | It can't be undone, so stop and ask.
3 Ticket type: adult, child or concession | One of three, all visible.
2 Dark mode, in a settings list | The screen changes at once.
1 Choosing extra toppings, then pressing Order | Each one is independent, and the button applies them.
== why
A switch next to a Save button confuses people, because they can't tell whether it has already happened.
@end

@quiz A review of a gym's app finds four designs. Which ones are mistakes? Choose all that apply.
+ A switch for "Weekly email" on a page that needs Save to apply it | A switch says "done already". Use a checkbox.
+ A dialog that pops up to say "The pool opens at 7", with an OK button | Nothing has to be decided, so don't block the screen. Put the sentence on the page.
+ A delete button that only appears while the mouse is over a row | Touch users never see it, and keyboard users may not either. Keep it visible or give another way in.
- A dialog asking "Cancel your membership?" before doing it | This is a decision with a real cost, which is what a dialog is for.
== why
Ask what happens to someone without a mouse, and whether the person has anything to decide.
@end

A **dialog** takes over the screen, so it has duties. Focus moves into it, Tab stays inside it, Escape closes it, and focus returns to whatever opened it. The `<dialog>` element opened with `showModal()` does that work for you.

@demo html Drive a dialog by keyboard
Use only Tab, Enter and Escape. Watch where the focus ring goes before, during and after.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <button id="open">Delete album</button>
  <dialog id="ask" aria-labelledby="title">
    <h2 id="title">Delete "Skerry 2025"?</h2>
    <p>212 photos will be removed. This can't be undone.</p>
    <form method="dialog">
      <button autofocus>Keep album</button>
      <button>Delete 212 photos</button>
    </form>
  </dialog>
  <script src="app.js"></script>
</body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 20px; }
dialog { border: 1px solid #ccd4dd; border-radius: 10px; max-width: 20rem; }
dialog::backdrop { background: rgb(0 0 0 / 0.5); }
button { font: inherit; padding: 8px 14px; margin-right: 8px; }
:focus-visible { outline: 3px solid #106dce; outline-offset: 2px; }
== file app.js
document.getElementById('open').addEventListener('click', () => {
  document.getElementById('ask').showModal();
});
== tests
test('focus goes to the safe choice, and Escape closes the dialog', async () => {
  await user.click(screen.getByRole('button', { name: 'Delete album' }));
  expect($('#ask').open).toBe(true);
  expect(screen.getByRole('button', { name: 'Keep album' })).toHaveFocus();
  await user.keyboard('{Escape}');
  await waitFor(() => expect($('#ask').open).toBe(false));
});
== why
Focus starts on **Keep album**, so a hurried Enter does no harm. The buttons name their results, because "OK" and "Cancel" under a question about deleting make people stop and reread.
@end

## Control states

A button has several looks, and each tells the person something.

@walk text One Save button, from rest to done
== step
| state = rest
| shows = "Save" on a filled button
This is the look when nothing is happening. It must already look pressable.
== step
| state = hover
| shows = a slightly darker fill
A mouse is over it. Touch screens have no hover, so nothing needed may depend on it.
== step
| state = focus-visible
| shows = a ring around the button
The keyboard is on it. WCAG, the web accessibility standard, requires that focus can be seen, and that a focused control isn't completely hidden under something like a sticky bar.
== step
| state = active
| shows = darker still, moved down 1px
It's being pressed. This is the answer within 0.1 s.
== step
| state = loading
| shows = "Saving..." and no second send
| ask: Why keep the words and not only show a spinner? :: so people know what is being waited for | spinners are not allowed | words load faster
The label says what's happening, and pressing again does nothing, so nobody saves twice.
== step
| state = error
| shows = "Couldn't save. Try again." beside the button
The message sits next to the control that failed, and the button works again.
@end

What about **disabled**? A greyed button doesn't say why, its pale label is hard to read, and the `disabled` attribute takes it out of the Tab order, so keyboard users may never find it. The UK government's design system advises avoiding disabled buttons. If you need one, put the reason in text beside it. Often it's better to leave the button working and explain when it's pressed.

@web html Give the button its states
These ferry buttons never react, and someone removed the focus outline, so keyboard users can't see where they are. In `style.css`, add hover and pressed looks, restore a visible focus ring, and make the disabled button look unavailable.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 24px; }
button {
  font: inherit;
  padding: 10px 18px;
  border: 0;
  border-radius: 8px;
  background: #1f5fbf;
  color: white;
  cursor: pointer;
}
button:focus { outline: none; }
p { color: #556070; }
== lock index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <button>Book 09:00</button>
  <button disabled aria-describedby="why">Book 10:15</button>
  <p id="why">The 10:15 is full. The 11:30 has space.</p>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 24px; }
button {
  font: inherit;
  padding: 10px 18px;
  border: 0;
  border-radius: 8px;
  background: #1f5fbf;
  color: white;
  cursor: pointer;
}
button:hover { background: #184c99; }
button:active { background: #123a75; transform: translateY(1px); }
button:focus-visible { outline: 3px solid #1f5fbf; outline-offset: 2px; }
button:disabled { background: #e2e6ec; color: #556070; cursor: not-allowed; }
p { color: #556070; }
== wrong style.css | adding hover and leaving the focus outline switched off
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 24px; }
button {
  font: inherit;
  padding: 10px 18px;
  border: 0;
  border-radius: 8px;
  background: #1f5fbf;
  color: white;
  cursor: pointer;
}
button:focus { outline: none; }
button:hover { background: #184c99; }
button:active { background: #123a75; }
button:disabled { background: #e2e6ec; color: #556070; cursor: not-allowed; }
p { color: #556070; }
== tests
const styled = (state) => {
  const button = $('button');
  return [...document.styleSheets].flatMap((s) => [...s.cssRules]).some((rule) =>
    rule.selectorText && rule.style.length > 0 && rule.selectorText.split(',').some((sel) => {
      if (!sel.includes(state)) return false;
      const rest = sel.split(state).join('').trim();
      return button.matches(rest || '*');
    }));
};
test('the button changes under the mouse', () => {
  expect(styled(':hover')).toBe(true);
});
test('the button changes while pressed', () => {
  expect(styled(':active')).toBe(true);
});
test('tabbing to the button shows a ring', async () => {
  await user.tab();
  const b = $('button');
  expect(b).toHaveFocus();
  expect(css(b, 'outlineStyle') !== 'none' || css(b, 'boxShadow') !== 'none', 'The focused button has no ring').toBe(true);
});
test('the full sailing looks different and not clickable', () => {
  const [open, full] = $$('button');
  const look = (b) => ['backgroundColor', 'color', 'opacity'].map((p) => css(b, p)).join(' ');
  expect(look(full), 'It looks the same as the open sailing').not.toBe(look(open));
  expect(css(full, 'cursor')).not.toBe('pointer');
});
== hint
The selectors are `button:hover`, `button:active`, `button:focus-visible` and `button:disabled`.
== hint
Delete the `outline: none` line, then add `button:focus-visible { outline: 3px solid #1f5fbf; outline-offset: 2px; }`.
== why
`:focus-visible` lets the browser show the ring when it's useful, mainly for keyboard users, without flashing it on every mouse click.
@end

@web react One component, four states
`Trips` only handles the good day. It gets `status` (`"loading"`, `"error"` or `"ready"`), `trips` and `onRetry`. Show a loading message with `role="status"`, an error with `role="alert"` and a **Try again** button, a sentence when a ready list is empty, and otherwise the list.
== file src/Trips.jsx
export default function Trips({ status, trips, onRetry }) {
  return (
    <ul>
      {trips.map((trip) => (
        <li key={trip.id}>{trip.route}</li>
      ))}
    </ul>
  );
}
== lock src/main.jsx
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Trips from './Trips.jsx';

const TRIPS = [
  { id: 1, route: 'Skerry, Friday 09:00' },
  { id: 2, route: 'Holm, Sunday 16:30' },
];

function Bench() {
  const [view, setView] = useState('ready');
  const status = view === 'empty' ? 'ready' : view;
  return (
    <>
      <p>
        Show:
        {['loading', 'error', 'empty', 'ready'].map((name) => (
          <button key={name} onClick={() => setView(name)}>{name}</button>
        ))}
      </p>
      <hr />
      <h1>My bookings</h1>
      <Trips status={status} trips={view === 'ready' ? TRIPS : []} onRetry={() => setView('ready')} />
    </>
  );
}

createRoot(document.getElementById('root')).render(<Bench />);
== solve src/Trips.jsx
export default function Trips({ status, trips, onRetry }) {
  if (status === 'loading') return <p role="status">Loading your trips...</p>;
  if (status === 'error') {
    return (
      <div role="alert">
        <p>We couldn't load your trips. Check your connection.</p>
        <button onClick={onRetry}>Try again</button>
      </div>
    );
  }
  if (trips.length === 0) return <p>You have no sailings booked yet.</p>;
  return (
    <ul>
      {trips.map((trip) => (
        <li key={trip.id}>{trip.route}</li>
      ))}
    </ul>
  );
}
== wrong src/Trips.jsx | checking for an empty list before checking whether it has arrived
export default function Trips({ status, trips, onRetry }) {
  if (trips.length === 0) return <p>You have no sailings booked yet.</p>;
  if (status === 'loading') return <p role="status">Loading your trips...</p>;
  if (status === 'error') {
    return (
      <div role="alert">
        <p>We couldn't load your trips. Check your connection.</p>
        <button onClick={onRetry}>Try again</button>
      </div>
    );
  }
  return (
    <ul>
      {trips.map((trip) => (
        <li key={trip.id}>{trip.route}</li>
      ))}
    </ul>
  );
}
== tests
const show = (name) => user.click(screen.getByRole('button', { name }));
const none = /no (sailings|trips|bookings)|not booked|haven't booked|nothing booked/i;
test('while loading, it says so and does not claim there are no trips', async () => {
  await show('loading');
  expect(screen.getByRole('status')).toHaveTextContent(/\w/);
  expect(screen.queryByText(none)).toBeNull();
});
test('an error is announced and offers another try that works', async () => {
  await show('error');
  expect(screen.getByRole('alert')).toHaveTextContent(/\w+ \w+/);
  await show(/try again|retry/i);
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
});
test('an empty list gets a sentence', async () => {
  await show('empty');
  expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  const said = $('#root').textContent.split('My bookings')[1].trim();
  expect(said.split(/\s+/).length, 'Say what belongs here, in a sentence').toBeGreaterThanOrEqual(3);
});
test('the good day still works', async () => {
  await show('ready');
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
});
== hint
Return early, one state at a time. The order matters, because the list is also empty while it's loading.
== hint
Check `status === 'loading'`, then `status === 'error'`, then `trips.length === 0`, then draw the list.
== why
"You have no sailings booked", flashed for one second before the trips arrive, is a lie that can send someone off to book twice.
@end

## Too much is also a state

@web html Survive a long name
A booking card was designed for "Jo Li". On a phone, this passenger's email pushes it off the screen. Make the long text wrap inside the card. Don't cut it off, because staff need to read it.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
article { border: 1px solid #ccd4dd; border-radius: 10px; padding: 16px; max-width: 22rem; }
h2 { font-size: 20px; margin: 0 0 4px; }
p { margin: 0; }
== lock index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <article>
    <h2>Oluwaseun Adebayo-Christodoulopoulos</h2>
    <p>oluwaseun.adebayo.christodoulopoulos@longshore-fisheries.example</p>
    <p>09:00 to Skerry, 1 adult</p>
  </article>
</body>
</html>
== solve style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
article { border: 1px solid #ccd4dd; border-radius: 10px; padding: 16px; max-width: 22rem; overflow-wrap: anywhere; }
h2 { font-size: 20px; margin: 0 0 4px; }
p { margin: 0; }
== wrong style.css | hiding whatever doesn't fit
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; padding: 16px; }
article { border: 1px solid #ccd4dd; border-radius: 10px; padding: 16px; max-width: 22rem; overflow: hidden; }
h2 { font-size: 20px; margin: 0 0 4px; }
p { margin: 0; }
== tests
test('nothing sticks out on a narrow phone', async () => {
  await viewport(320);
  for (const el of $$('h2, p')) expect(el.scrollWidth, 'Text is wider than its box').toBeLessThanOrEqual(el.clientWidth);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
});
test('the whole email can be read', async () => {
  await viewport(320);
  const email = $('p');
  expect(rect(email).right).toBeLessThanOrEqual(rect('article').right);
  expect(email.scrollWidth).toBeLessThanOrEqual(email.clientWidth);
});
== hint
The email has no spaces, so the browser finds nowhere to break it. Look for the CSS property `overflow-wrap`.
== hint
`overflow-wrap: anywhere;` on the card lets long words break.
== why
320px is the width WCAG uses to check that content reflows without sideways scrolling. Test with the longest names, the biggest numbers and a translated language, which often runs longer than English.
@end

@inspect Four states nobody designed
A clinic's upload screen, caught at a bad moment. Click what leaves the patient stuck.
== html
<main>
  <h3>Send your referral letter</h3>
  <div class="alert">Error 413</div>
  <p class="file">scan_0042.pdf</p>
  <p class="spin">Loading...</p>
  <button class="send" aria-disabled="true">Send</button>
  <h3>Sent letters</h3>
  <div class="list"></div>
</main>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; }
main { padding: 18px; max-width: 20rem; display: grid; gap: 10px; justify-items: start; }
h3 { margin: 8px 0 0; font-size: 17px; }
.alert { background: #fce9e6; color: #ac312c; padding: 10px 14px; border-radius: 8px; justify-self: stretch; }
.file, .spin { margin: 0; }
.spin { color: #556070; }
button { font: inherit; padding: 10px 18px; border: 0; border-radius: 8px; background: #e2e6ec; color: #8a93a0; }
.list { justify-self: stretch; height: 70px; border: 1px solid #ccd4dd; border-radius: 8px; }
== issues
.alert :: A number where a sentence is needed | "413" means the file was too big, but only to a developer. Say so, give the limit and how to get under it.
.spin :: Waiting with no sense of what or how long | Name what's happening and show progress: "Uploading letter, 40%". Offer Cancel.
.send :: Greyed out with no reason | Is it waiting, broken, or missing something? Say why, or leave it working and explain when it's pressed.
.list :: An empty box | It looks broken. Write "You haven't sent any letters yet."
== why
Each of these is one sentence of work. Someone has to know the state exists before they can write it.
@end

@why Why native controls first
A real `<button>`, `<input type="checkbox">`, `<select>` or `<dialog>` comes with keyboard operation, a role that screen readers announce and several of the states above, built and tested by browser makers. A `<div>` styled to look like one has none of it until you write it all. The cost is that native controls are harder to restyle. That's usually a small price.
@end

@ask
? Skeleton bars or a spinner?
A spinner says "wait". Skeleton bars also show the shape of what's coming and stop the page jumping when it arrives. For a wait under a second, showing neither avoids a flicker.
? Who writes all these messages?
Whoever designs the screen, with the developer, who knows what can actually go wrong. If nobody is asked, the developer writes them on a Friday afternoon.
@end

@card Name the states a screen with data usually needs. :: First run, no results, loading, partial, error, offline, success and too much, besides the normal view.
@card Switch or checkbox? :: A switch acts at once. A checkbox takes effect when the form is sent.
@card What must a dialog do with focus? :: Move it inside, keep it there, close on Escape and return it to what opened the dialog.
@card What are the three response time limits? :: 0.1 s feels instant, 1 s keeps the flow of thought, 10 s is about the limit of attention.
