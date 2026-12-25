---
kind: challenge
title: Confirm dialog
pitch: A dialog that takes focus, keeps it, lets go with Escape and hands focus back.
line: react
kit: react
level: 2
hours: 1
skills: dialog, focus management, refs
needs: react/refs, react/effects
stretch: Animate it open and closed, without animation for people who ask for reduced motion; Turn it into a reusable confirm() that returns a promise, and say when that is a bad idea
---
Ines looks after bookings at a climbing wall. "People cancel their slot by accident on their phones. I want an 'are you sure' that's hard to hit by mistake and easy to back out of, including for members who only use a keyboard."

@start
== file src/App.jsx
import { useState } from 'react';

export default function App() {
  const [cancelled, setCancelled] = useState(false);

  return (
    <main>
      <h1>Your booking</h1>
      <p>Tuesday, 18:00. Bouldering wall.</p>
      <button type="button" disabled={cancelled} onClick={() => setCancelled(true)}>
        Cancel booking
      </button>
      <p role="status">{cancelled ? 'Booking cancelled' : ''}</p>
    </main>
  );
}
== file src/style.css
body { font-family: system-ui, sans-serif; color: #1f2933; background: #fbfaf8; line-height: 1.5; margin: 0; }
main { max-width: 30rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { font-size: 1.5rem; }
button { padding: 0.65rem 1rem; border: 1px solid #9aa5b1; border-radius: 0.5rem; background: #fff; color: inherit; font: inherit; cursor: pointer; }
button.danger { background: #a12f2f; border-color: #a12f2f; color: #fff; }
button:disabled { opacity: 0.45; cursor: default; }
button:focus-visible, input:focus-visible { outline: 3px solid #2f6bb8; outline-offset: 2px; }
dialog { padding: 0; border: 0; border-radius: 0.75rem; width: min(24rem, calc(100vw - 2rem)); color: inherit; box-shadow: 0 1rem 3rem rgb(0 0 0 / 0.25); }
dialog::backdrop { background: rgb(20 30 40 / 0.5); }
.box { padding: 1.5rem; }
.box h2 { margin: 0 0 0.5rem; font-size: 1.2rem; }
.box label { display: block; margin-bottom: 0.25rem; }
.box input { box-sizing: border-box; width: 100%; padding: 0.5rem; border: 1px solid #9aa5b1; border-radius: 0.4rem; font: inherit; }
.actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 0.5rem; margin-top: 1.25rem; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
@end

@milestone Ask before cancelling
**Cancel booking** opens a modal dialog. You can use `<dialog>` with `showModal()`, or build your own.

- The dialog is named **Cancel this booking?** and holds a box labelled **Reason (optional)** and the buttons **Keep booking** and **Yes, cancel it**.
- Opening it moves focus inside. While it's open, focus can't reach the page behind. A hand-built one also needs `aria-modal="true"`.
- **Keep booking**, the Escape key and a click on the dimmed area outside the box all close it without cancelling. A click inside the box never closes it. The element with the dialog role is the box itself, not the dimmed layer.
- **Yes, cancel it** closes it and shows **Booking cancelled**.
- After closing without cancelling, focus returns to **Cancel booking**, and it opens again as before.
== tests
const opener = () => screen.getByRole('button', { name: 'Cancel booking' });
const dialog = () => screen.queryByRole('dialog', { name: 'Cancel this booking?' });
const open = async () => {
  await user.click(opener());
  await waitFor(() => expect(dialog()).toBeVisible());
};
const closed = () => waitFor(() => expect(dialog()).toBeNull());
/* Test key presses are synthetic, so the browser's own Escape handling for modal dialogs has to be played out here. */
const escape = async () => {
  let handled = false;
  const see = (e) => { handled = e.defaultPrevented; };
  window.addEventListener('keydown', see);
  await user.keyboard('{Escape}');
  window.removeEventListener('keydown', see);
  await frame();
  const modal = $('dialog:modal');
  if (modal && !handled && modal.dispatchEvent(new Event('cancel', { cancelable: true }))) modal.close();
};
const clickAt = async (x, y) => {
  await user.pointer({ keys: '[MouseLeft]', target: document.elementFromPoint(x, y), coords: { x, y, clientX: x, clientY: y } });
  await frame();
};
const back = () => waitFor(() => expect(opener()).toHaveFocus());
test('Cancel booking opens a named dialog and cancels nothing yet', async () => {
  expect(dialog()).toBeNull();
  await open();
  expect(within(dialog()).getByRole('textbox', { name: 'Reason (optional)' })).toBeVisible();
  within(dialog()).getByRole('button', { name: 'Keep booking' });
  within(dialog()).getByRole('button', { name: 'Yes, cancel it' });
  expect(screen.queryByText('Booking cancelled')).toBeNull();
});
test('focus moves in and cannot reach the page behind', async () => {
  await open();
  const box = dialog();
  await waitFor(() => expect(box.contains(document.activeElement), 'Focus should be inside the dialog').toBe(true));
  if (box.matches('dialog:modal')) {
    const outside = $$('button').find((b) => !box.contains(b));
    outside.focus();
    expect(box.contains(document.activeElement)).toBe(true);
  } else {
    expect(box.closest('[aria-modal="true"]'), 'Use showModal(), or aria-modal="true" and your own focus trap').toBeTruthy();
    for (let i = 0; i < 6; i++) {
      await user.tab();
      expect(box.contains(document.activeElement), 'Tab left the dialog').toBe(true);
    }
    for (let i = 0; i < 6; i++) {
      await user.tab({ shift: true });
      expect(box.contains(document.activeElement), 'Shift+Tab left the dialog').toBe(true);
    }
  }
});
test('Keep booking closes it and returns focus', async () => {
  await open();
  await user.click(within(dialog()).getByRole('button', { name: 'Keep booking' }));
  await closed();
  await back();
  expect(screen.queryByText('Booking cancelled')).toBeNull();
});
test('Escape closes it, returns focus, and it opens again', async () => {
  await open();
  await escape();
  await closed();
  await back();
  await open();
  await escape();
  await closed();
});
test('a click on the dimmed area closes it', async () => {
  await open();
  await clickAt(5, 5);
  await closed();
  await back();
  await open();
});
test('a click inside the box does not close it', async () => {
  await open();
  const r = dialog().getBoundingClientRect();
  await clickAt(r.left + 6, r.top + 6);
  await clickAt(r.left + r.width / 2, r.top + 6);
  await user.click(within(dialog()).getByRole('textbox'));
  expect(dialog()).toBeVisible();
});
test('Yes, cancel it closes and confirms', async () => {
  await open();
  await user.click(within(dialog()).getByRole('button', { name: 'Yes, cancel it' }));
  await closed();
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Booking cancelled'));
});
== hint
`<dialog>` with `ref.current.showModal()` gives you the focus trap, Escape, the dimmed backdrop and the return of focus. Close it with `close()`. Removing it from the page skips the last part.
== hint
React doesn't know when Escape closes a native dialog. Listen with `onClose` and set your state there, so state and screen agree.
== hint
A click on the backdrop has the `dialog` itself as `event.target`. Put the padding on an inner `div`, or clicks near the edge look the same.
== solve src/App.jsx
import { useRef, useState } from 'react';

export default function App() {
  const [cancelled, setCancelled] = useState(false);
  const dialog = useRef(null);
  const close = () => dialog.current.close();

  return (
    <main>
      <h1>Your booking</h1>
      <p>Tuesday, 18:00. Bouldering wall.</p>
      <button type="button" disabled={cancelled} onClick={() => dialog.current.showModal()}>
        Cancel booking
      </button>
      <p role="status">{cancelled ? 'Booking cancelled' : ''}</p>

      <dialog ref={dialog} aria-labelledby="ask" onClick={(e) => { if (e.target === dialog.current) close(); }}>
        <div className="box">
          <h2 id="ask">Cancel this booking?</h2>
          <p>Your place goes to the next person waiting.</p>
          <label htmlFor="reason">Reason (optional)</label>
          <input id="reason" />
          <div className="actions">
            <button type="button" onClick={close}>Keep booking</button>
            <button type="button" className="danger" onClick={() => { close(); setCancelled(true); }}>Yes, cancel it</button>
          </div>
        </div>
      </dialog>
    </main>
  );
}
== wrong src/App.jsx | rendering the dialog only while state says so, and not hearing about Escape or restoring focus
import { useEffect, useRef, useState } from 'react';

function Confirm({ onKeep, onYes }) {
  const ref = useRef(null);
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} aria-labelledby="ask" onClick={(e) => { if (e.target === ref.current) onKeep(); }}>
      <div className="box">
        <h2 id="ask">Cancel this booking?</h2>
        <label htmlFor="reason">Reason (optional)</label>
        <input id="reason" />
        <button onClick={onKeep}>Keep booking</button>
        <button onClick={onYes}>Yes, cancel it</button>
      </div>
    </dialog>
  );
}

export default function App() {
  const [asking, setAsking] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  return (
    <main>
      <button disabled={cancelled} onClick={() => setAsking(true)}>Cancel booking</button>
      <p role="status">{cancelled ? 'Booking cancelled' : ''}</p>
      {asking && <Confirm onKeep={() => setAsking(false)} onYes={() => { setCancelled(true); setAsking(false); }} />}
    </main>
  );
}
== wrong src/App.jsx | using the open attribute, which shows a box but leaves the whole page behind it reachable
import { useState } from 'react';

export default function App() {
  const [asking, setAsking] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  return (
    <main>
      <button disabled={cancelled} onClick={() => setAsking(true)}>Cancel booking</button>
      <p role="status">{cancelled ? 'Booking cancelled' : ''}</p>
      {asking && (
        <dialog open aria-labelledby="ask" onKeyDown={(e) => e.key === 'Escape' && setAsking(false)}>
          <h2 id="ask">Cancel this booking?</h2>
          <label htmlFor="reason">Reason (optional)</label>
          <input id="reason" autoFocus />
          <button onClick={() => setAsking(false)}>Keep booking</button>
          <button onClick={() => { setCancelled(true); setAsking(false); }}>Yes, cancel it</button>
        </dialog>
      )}
    </main>
  );
}
== wrong src/App.jsx | padding on the dialog itself, so a tap just inside the edge counts as the backdrop
import { useRef, useState } from 'react';

export default function App() {
  const [cancelled, setCancelled] = useState(false);
  const dialog = useRef(null);
  const close = () => dialog.current.close();
  return (
    <main>
      <button disabled={cancelled} onClick={() => dialog.current.showModal()}>Cancel booking</button>
      <p role="status">{cancelled ? 'Booking cancelled' : ''}</p>
      <dialog ref={dialog} style={{ padding: '1.5rem' }} aria-labelledby="ask" onClick={(e) => { if (e.target === dialog.current) close(); }}>
        <h2 id="ask">Cancel this booking?</h2>
        <label htmlFor="reason">Reason (optional)</label>
        <input id="reason" />
        <button onClick={close}>Keep booking</button>
        <button onClick={() => { close(); setCancelled(true); }}>Yes, cancel it</button>
      </dialog>
    </main>
  );
}
== why
A strong candidate reaches for `<dialog>` and can list what `showModal()` does: the rest of the page stops responding, Escape closes it, and `close()` puts focus back. Then comes the part that separates people: the DOM already holds whether it's open, so a second copy in React state can go stale. If you keep one, update it from `onClose`. If you build your own, the interviewer will go through that list and ask you to write each item. Two more things worth raising unprompted: the safe choice should be at least as easy to hit as the destructive one, and after **Yes, cancel it** the button that opened the dialog is disabled, so focus needs a new home, such as the confirmation message.
@end
