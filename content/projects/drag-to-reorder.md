---
kind: challenge
title: Drag to reorder
pitch: Reorder a list by dragging with mouse or finger, and just as well with the arrow keys.
line: react
kit: react
level: 3
hours: 1
skills: pointer events, keyboard, focus, live regions
needs: react/refs, react/effects
stretch: Animate the rows as they swap, and respect reduced motion; Drag between two lists
---
"We change the set order five minutes before we go on," says Rhea, who sings in a band. "On a phone, with one thumb. And Sam, our drummer, uses a keyboard. Let us both move songs around."

@start
== file src/Setlist.jsx
export default function Setlist({ songs, onChange }) {
  return (
    <ol className="songs">
      {songs.map((song) => (
        <li key={song}>
          <span>{song}</span>
        </li>
      ))}
    </ol>
  );
}
== file src/App.jsx
import { useState } from 'react';
import Setlist from './Setlist.jsx';

export default function App() {
  const [songs, setSongs] = useState(['Harbour Lights', 'Paper Boats', 'Slow Train', 'Night Market']);

  return (
    <main>
      <h1>Tonight's set</h1>
      <Setlist songs={songs} onChange={setSongs} />
    </main>
  );
}
== file src/style.css
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; background: #f6f5f2; }
main { max-width: 28rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { margin-top: 0; font-size: 1.4rem; }
ul, ol { padding-left: 1.25rem; }
button, input, select { font: inherit; color: inherit; }
button { padding: 0.35rem 0.75rem; background: #fff; border: 1px solid #7b8794; border-radius: 8px; cursor: pointer; }
input, select { padding: 0.45rem 0.65rem; background: #fff; border: 1px solid #7b8794; border-radius: 8px; }
:focus-visible { outline: 3px solid #1c6dd0; outline-offset: 2px; }
.songs { padding: 0; list-style: none; counter-reset: song; }
.songs li { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 8px; padding: 0.35rem; background: #fff; border: 1px solid #d8dde3; border-radius: 10px; }
.songs li.dragging { border-color: #2f6f62; box-shadow: 0 6px 18px rgb(31 41 51 / 0.14); }
.handle { min-width: 2.75rem; min-height: 2.75rem; border: 0; cursor: grab; user-select: none; }
.quiet { min-height: 1.5rem; color: #52606d; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
@end

@milestone Drag it or arrow it
- Each row has a button named `Move` and the song, such as `Move Slow Train`. It's the drag handle. Give it the class `handle` for its size and cursor.
- Use **pointer events**, so that mouse, touch and pen all work. Dragging a handle up or down onto another row puts the song in that row's place. Letting go ends the drag. The browser mustn't scroll the page when the drag starts on a handle.
- On a focused handle, ↑ and ↓ move the song one place. Focus stays on that song's handle, the page doesn't scroll, and at either end the song stays put.
- A `role="status"` line, always on the page, reports a keyboard move: `Slow Train moved to position 2 of 4`.
- Keep the rows in an `<ol>` of `<li>`, with the song's name as text.
== tests
const names = ['Harbour Lights', 'Paper Boats', 'Slow Train', 'Night Market'];
const [harbour, boats, train, market] = names;
const order = () => $$('ol li').map((li) => names.find((n) => li.textContent.includes(n)));
const handle = (song) => screen.getByRole('button', { name: 'Move ' + song });
const middle = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};
// Synthetic events don't get pointer capture from the browser, so stand in for it.
let captor = null;
Element.prototype.setPointerCapture = function () { captor = this; };
Element.prototype.releasePointerCapture = function () { captor = null; };
Element.prototype.hasPointerCapture = function () { return captor === this; };
const fire = async (type, at, buttons, target) => {
  const to = target || (captor && captor.isConnected && captor) || document.elementFromPoint(at.x, at.y) || document.body;
  fireEvent[type](to, { pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, buttons, clientX: at.x, clientY: at.y });
  await frame();
};
const drag = async (song, onto) => {
  captor = null;
  const from = middle(handle(song));
  const row = middle(handle(onto));
  const to = { x: from.x, y: row.y + (row.y > from.y ? 6 : -6) };
  await fire('pointerDown', from, 1, handle(song));
  for (let step = 1; step <= 8; step++) {
    const at = { x: from.x, y: from.y + ((to.y - from.y) * step) / 8 };
    await fire('pointerOver', at, 1);
    await fire('pointerMove', at, 1);
  }
  await fire('pointerUp', to, 0);
  captor = null;
  await wait(50);
};
test('every song has a handle, and the page will not scroll under it', () => {
  names.forEach((n) => expect(css(handle(n), 'touchAction')).toBe('none'));
  expect(order()).toEqual(names);
});
test('dragging a song down puts it where you let go', async () => {
  await drag(harbour, train);
  expect(order()).toEqual([boats, train, harbour, market]);
});
test('dragging a song up works too', async () => {
  await drag(market, harbour);
  expect(order()).toEqual([market, harbour, boats, train]);
});
test('letting go ends the drag', async () => {
  await drag(harbour, boats);
  const after = order();
  await fire('pointerMove', middle(handle(market)), 0);
  await fire('pointerOver', middle(handle(market)), 0);
  expect(order()).toEqual(after);
  expect(after).toEqual([boats, harbour, train, market]);
});
test('arrows move a song and keep it focused', async () => {
  handle(boats).focus();
  await user.keyboard('{ArrowDown}');
  expect(order()).toEqual([harbour, train, boats, market]);
  expect(handle(boats)).toHaveFocus();
  await user.keyboard('{ArrowDown}');
  expect(order()).toEqual([harbour, train, market, boats]);
  expect(handle(boats)).toHaveFocus();
  await user.keyboard('{ArrowDown}{ArrowUp}');
  expect(order()).toEqual([harbour, train, boats, market]);
});
test('the arrows move the song without scrolling the page', async () => {
  let prevented;
  window.addEventListener('keydown', (e) => { prevented = e.defaultPrevented; });
  handle(boats).focus();
  await user.keyboard('{ArrowDown}');
  expect(prevented, 'Stop the arrow key from scrolling too').toBe(true);
});
test('a keyboard move is announced', async () => {
  handle(train).focus();
  await user.keyboard('{ArrowUp}');
  expect(screen.getByRole('status')).toHaveTextContent('Slow Train moved to position 2 of 4');
});
== hint
Write `moveTo(song, index)` first: take the song out of a copy of the array and `splice` it back in. Both the pointer and the keys use it.
== hint
On `pointerdown`, remember the song. While one is remembered, listen for `pointermove` and `pointerup` on `window`. The new index is the number of *other* rows whose middle is above the pointer. On a touch screen, the handle also needs `touch-action: none`.
== hint
Key each row by its song, not its position. Then the row itself moves, and the focused handle goes with it.
== solve src/Setlist.jsx
import { useEffect, useRef, useState } from 'react';

export default function Setlist({ songs, onChange }) {
  const [dragging, setDragging] = useState(null);
  const [said, setSaid] = useState('');
  const list = useRef(null);

  function moveTo(song, index) {
    const next = songs.filter((s) => s !== song);
    next.splice(index, 0, song);
    if (next.some((s, i) => s !== songs[i])) onChange(next);
  }

  useEffect(() => {
    if (!dragging) return;
    const move = (event) => {
      const others = [...list.current.children].filter((li) => li.dataset.song !== dragging);
      const index = others.filter((li) => {
        const box = li.getBoundingClientRect();
        return event.clientY > box.top + box.height / 2;
      }).length;
      moveTo(dragging, index);
    };
    const stop = () => setDragging(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, [dragging, songs]);

  function onKeyDown(event, song) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const to = songs.indexOf(song) + (event.key === 'ArrowUp' ? -1 : 1);
    if (to < 0 || to >= songs.length) return;
    moveTo(song, to);
    setSaid(`${song} moved to position ${to + 1} of ${songs.length}`);
  }

  return (
    <>
      <ol className="songs" ref={list}>
        {songs.map((song) => (
          <li key={song} data-song={song} className={song === dragging ? 'dragging' : undefined}>
            <button
              type="button"
              className="handle"
              aria-label={`Move ${song}`}
              onPointerDown={(event) => { if (event.button === 0) setDragging(song); }}
              onKeyDown={(event) => onKeyDown(event, song)}
            >
              ⠿
            </button>
            <span>{song}</span>
          </li>
        ))}
      </ol>
      <p role="status" className="quiet">{said}</p>
    </>
  );
}
== solve src/style.css
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; background: #f6f5f2; }
main { max-width: 28rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { margin-top: 0; font-size: 1.4rem; }
button { font: inherit; color: inherit; background: #fff; border-radius: 8px; }
:focus-visible { outline: 3px solid #1c6dd0; outline-offset: 2px; }
.songs { padding: 0; list-style: none; }
.songs li { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 8px; padding: 0.35rem; background: #fff; border: 1px solid #d8dde3; border-radius: 10px; }
.songs li.dragging { border-color: #2f6f62; box-shadow: 0 6px 18px rgb(31 41 51 / 0.14); }
.handle { min-width: 2.75rem; min-height: 2.75rem; border: 0; cursor: grab; touch-action: none; user-select: none; }
.quiet { min-height: 1.5rem; color: #52606d; }
== wrong src/Setlist.jsx | keying rows by position, so focus stays in place while the song moves away
import { useEffect, useRef, useState } from 'react';

export default function Setlist({ songs, onChange }) {
  const [dragging, setDragging] = useState(null);
  const [said, setSaid] = useState('');
  const list = useRef(null);

  function moveTo(song, index) {
    const next = songs.filter((s) => s !== song);
    next.splice(index, 0, song);
    if (next.some((s, i) => s !== songs[i])) onChange(next);
  }

  useEffect(() => {
    if (!dragging) return;
    const move = (event) => {
      const others = [...list.current.children].filter((li) => li.dataset.song !== dragging);
      const index = others.filter((li) => {
        const box = li.getBoundingClientRect();
        return event.clientY > box.top + box.height / 2;
      }).length;
      moveTo(dragging, index);
    };
    const stop = () => setDragging(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, [dragging, songs]);

  function onKeyDown(event, song) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const to = songs.indexOf(song) + (event.key === 'ArrowUp' ? -1 : 1);
    if (to < 0 || to >= songs.length) return;
    moveTo(song, to);
    setSaid(`${song} moved to position ${to + 1} of ${songs.length}`);
  }

  return (
    <>
      <ol className="songs" ref={list}>
        {songs.map((song, i) => (
          <li key={i} data-song={song} className={song === dragging ? 'dragging' : undefined}>
            <button
              type="button"
              className="handle"
              aria-label={`Move ${song}`}
              onPointerDown={(event) => { if (event.button === 0) setDragging(song); }}
              onKeyDown={(event) => onKeyDown(event, song)}
            >
              ⠿
            </button>
            <span>{song}</span>
          </li>
        ))}
      </ol>
      <p role="status" className="quiet">{said}</p>
    </>
  );
}
== wrong src/Setlist.jsx | listening only for pointercancel, so letting go never ends the drag
import { useEffect, useRef, useState } from 'react';

export default function Setlist({ songs, onChange }) {
  const [dragging, setDragging] = useState(null);
  const [said, setSaid] = useState('');
  const list = useRef(null);

  function moveTo(song, index) {
    const next = songs.filter((s) => s !== song);
    next.splice(index, 0, song);
    if (next.some((s, i) => s !== songs[i])) onChange(next);
  }

  useEffect(() => {
    if (!dragging) return;
    const move = (event) => {
      const others = [...list.current.children].filter((li) => li.dataset.song !== dragging);
      const index = others.filter((li) => {
        const box = li.getBoundingClientRect();
        return event.clientY > box.top + box.height / 2;
      }).length;
      moveTo(dragging, index);
    };
    const stop = () => setDragging(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointercancel', stop);
    };
  }, [dragging, songs]);

  function onKeyDown(event, song) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const to = songs.indexOf(song) + (event.key === 'ArrowUp' ? -1 : 1);
    if (to < 0 || to >= songs.length) return;
    moveTo(song, to);
    setSaid(`${song} moved to position ${to + 1} of ${songs.length}`);
  }

  return (
    <>
      <ol className="songs" ref={list}>
        {songs.map((song) => (
          <li key={song} data-song={song} className={song === dragging ? 'dragging' : undefined}>
            <button
              type="button"
              className="handle"
              aria-label={`Move ${song}`}
              onPointerDown={(event) => { if (event.button === 0) setDragging(song); }}
              onKeyDown={(event) => onKeyDown(event, song)}
            >
              ⠿
            </button>
            <span>{song}</span>
          </li>
        ))}
      </ol>
      <p role="status" className="quiet">{said}</p>
    </>
  );
}
== wrong src/Setlist.jsx | using HTML drag and drop, which does nothing for these pointer events and has no keyboard
export default function Setlist({ songs, onChange }) {
  return (
    <ol className="songs">
      {songs.map((song, i) => (
        <li key={song} draggable onDragStart={(e) => e.dataTransfer.setData('text', song)} onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { const moved = e.dataTransfer.getData('text'); const next = songs.filter((s) => s !== moved); next.splice(i, 0, moved); onChange(next); }}>
          <button type="button" className="handle" aria-label={`Move ${song}`}>⠿</button>
          <span>{song}</span>
        </li>
      ))}
    </ol>
  );
}
== why
An interviewer asks about the phone and the keyboard straight away, and HTML's `draggable` gives no keyboard support, and its touch support is uneven. Then they look for cleanup: listeners that go away when the drag ends or is cancelled. `touch-action: none` on the handle stops the browser treating the gesture as a scroll. Keys matter here: with the song as the key, the row and its focus travel together. React puts focus back after moving a row, and if you reorder the page by hand you have to do that yourself.
@end
