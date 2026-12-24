---
kind: challenge
title: Like button
pitch: A like that shows at once, and stays truthful when the save fails or the button is pressed twice.
line: next
kit: next
level: 2
hours: 1
skills: server functions, useOptimistic, transitions, errors
needs: next/server-functions
stretch: Only signed-in people may like, checked where?; Stop one person sending a hundred requests a second
---
"Readers say the like button on our recipe feels broken," says Noor, who runs the food blog. "Nothing happens for a second, so they press again. And last Tuesday it showed likes we never saved."

@start
== file app/like-button.jsx
'use client';
import { setLike } from './actions';

export default function LikeButton({ liked, count }) {
  return (
    <div>
      <button type="button" aria-pressed={liked} onClick={() => setLike(!liked)}>Like</button>
      <p>{count} likes</p>
    </div>
  );
}
== file app/actions.js
'use server';
import { saveLike } from '../lib/likes';

export async function setLike(liked) {
  await saveLike(liked);
}
== lock app/page.jsx
import { connection } from 'next/server';
import { readLikes } from '../lib/likes';
import LikeButton from './like-button';

export default async function Page() {
  await connection();
  const { liked, count } = readLikes();

  return (
    <main>
      <h1>Smoky aubergine stew</h1>
      <LikeButton liked={liked} count={count} />
    </main>
  );
}
== lock app/layout.jsx
import './globals.css';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
== lock app/globals.css
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; background: #f6f5f2; }
main { max-width: 28rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { font-size: 1.4rem; }
button { min-width: 6rem; min-height: 2.75rem; font: inherit; font-weight: 600; background: #fff; border: 1px solid #7b8794; border-radius: 999px; cursor: pointer; }
button[aria-pressed="true"] { color: #fff; background: #9d3b52; border-color: #9d3b52; }
[role="alert"] { color: #b42318; }
:focus-visible { outline: 3px solid #1c6dd0; outline-offset: 2px; }
== lock lib/db.js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(':memory:');
db.exec(`
  create table likes (who text primary key);
  create table settings (broken integer not null);
  insert into settings values (0);
`);
== lock lib/likes.js
import { db } from './db';

// 11 other people, plus this reader if they've liked it.
export function readLikes() {
  const liked = Boolean(db.prepare("select 1 from likes where who = 'me'").get());
  return { liked, count: liked ? 12 : 11 };
}

export async function saveLike(liked) {
  await new Promise((resolve) => setTimeout(resolve, 900)); // a slow database
  if (db.prepare('select broken from settings').get().broken) {
    throw new Error('The database is not answering');
  }
  if (liked) db.prepare("insert or ignore into likes (who) values ('me')").run();
  else db.prepare("delete from likes where who = 'me'").run();
}
@end

@milestone Fast and truthful
`lib/likes.js` saves slowly and sometimes throws. Change `like-button.jsx` and `actions.js`.

- The button stays named `Like`, with `aria-pressed`. The count reads `11 likes`, or `12 likes` once you've liked it.
- A press shows its result **at once**, before the server has answered.
- If the save fails, go back to what's really saved and show `Couldn't save your like. Try again.` with `role="alert"`. The message goes away on the next try.
- Two quick presses must never show or save two likes. What's on screen at the end matches the database.
- The server function refuses anything that isn't `true` or `false`, and the page updates from the server after a save.
== tests
const like = () => screen.getByRole('button', { name: 'Like' });
const count = () => screen.getByText(/^\d+ likes$/);
const saved = () => db('select * from likes').length;
const press = () => fireEvent.click(like());
test('a press shows before the server answers', async () => {
  press();
  await waitFor(() => expect(count()).toHaveTextContent('12 likes'), { timeout: 500 });
  expect(like()).toHaveAttribute('aria-pressed', 'true');
  expect(saved()).toBe(0);
});
test('the like is saved and stays', async () => {
  press();
  await waitFor(() => expect(saved()).toBe(1), { timeout: 3000 });
  await wait(400);
  expect(count()).toHaveTextContent('12 likes');
  expect(like()).toHaveAttribute('aria-pressed', 'true');
  press();
  await waitFor(() => expect(saved()).toBe(0), { timeout: 3000 });
  await wait(400);
  expect(count()).toHaveTextContent('11 likes');
});
test('a failed save goes back and says so, and trying again clears the message', async () => {
  db('update settings set broken = 1');
  press();
  await screen.findByRole('alert', {}, { timeout: 3000 });
  expect(screen.getByRole('alert')).toHaveTextContent("Couldn't save your like. Try again.");
  await waitFor(() => expect(count()).toHaveTextContent('11 likes'));
  expect(like()).toHaveAttribute('aria-pressed', 'false');
  db('update settings set broken = 0');
  press();
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  await waitFor(() => expect(saved()).toBe(1), { timeout: 3000 });
});
test('the server function refuses anything that is not true or false', async () => {
  const { setLike } = load('app/actions.js');
  for (const sent of ['yes', 1, { liked: true }]) {
    try { await setLike(sent); } catch { /* refusing with an error is fine too */ }
  }
  expect(saved(), 'Anyone can call setLike with anything, and "yes" was saved').toBe(0);
});
test('two quick presses never count twice', async () => {
  press();
  await wait(100);
  press();
  await wait(100);
  expect(count().textContent).toMatch(/^1[12] likes$/);
  await wait(2800);
  expect(saved()).toBeLessThanOrEqual(1);
  expect(count()).toHaveTextContent(saved() ? '12 likes' : '11 likes');
  expect(like().getAttribute('aria-pressed')).toBe(String(saved() === 1));
});
== hint
`useOptimistic({ liked, count }, ...)` shows a guess while a transition runs, then falls back to the props. Set it and call the server inside `startTransition(async () => { ... })`.
== hint
Send the state you want, `!shown.liked`, and make the reducer ignore a change to the state it already has. Then repeating a request is harmless.
== hint
Let the server function catch the error and `return { ok: false }`. Call `revalidatePath('/')` only after a save that worked, and set the message from the result.
== solve app/actions.js
'use server';
import { revalidatePath } from 'next/cache';
import { saveLike } from '../lib/likes';

export async function setLike(liked) {
  if (typeof liked !== 'boolean') return { ok: false };
  try {
    await saveLike(liked);
  } catch (error) {
    console.error(error); // for the server's log, not for the reader
    return { ok: false };
  }
  revalidatePath('/');
  return { ok: true };
}
== solve app/like-button.jsx
'use client';
import { startTransition, useOptimistic, useState } from 'react';
import { setLike } from './actions';

export default function LikeButton({ liked, count }) {
  const [failed, setFailed] = useState(false);
  const [shown, show] = useOptimistic({ liked, count }, (now, next) =>
    next === now.liked ? now : { liked: next, count: now.count + (next ? 1 : -1) },
  );

  function toggle() {
    const next = !shown.liked;
    setFailed(false);
    startTransition(async () => {
      show(next);
      const result = await setLike(next);
      if (!result.ok) setFailed(true);
    });
  }

  return (
    <div>
      <button type="button" aria-pressed={shown.liked} onClick={toggle}>Like</button>
      <p>{shown.count} likes</p>
      {failed && <p role="alert">Couldn't save your like. Try again.</p>}
    </div>
  );
}
== wrong app/like-button.jsx | keeping its own copy of the count, which stays wrong when the save fails
'use client';
import { useState } from 'react';
import { setLike } from './actions';

export default function LikeButton(props) {
  const [liked, setLiked] = useState(props.liked);
  const [count, setCount] = useState(props.count);
  const [failed, setFailed] = useState(false);

  async function toggle() {
    const next = !liked;
    setFailed(false);
    setLiked(next);
    setCount((c) => c + (next ? 1 : -1));
    const result = await setLike(next);
    if (!result.ok) setFailed(true);
  }

  return (
    <div>
      <button type="button" aria-pressed={liked} onClick={toggle}>Like</button>
      <p>{count} likes</p>
      {failed && <p role="alert">Couldn't save your like. Try again.</p>}
    </div>
  );
}
== wrong app/like-button.jsx | adding one on every press, based on what's saved, so a double press shows two likes
'use client';
import { startTransition, useOptimistic, useState } from 'react';
import { setLike } from './actions';

export default function LikeButton({ liked, count }) {
  const [failed, setFailed] = useState(false);
  const [shown, show] = useOptimistic({ liked, count }, (now) => ({ liked: !liked, count: now.count + (liked ? -1 : 1) }));

  function toggle() {
    setFailed(false);
    startTransition(async () => {
      show();
      const result = await setLike(!liked);
      if (!result.ok) setFailed(true);
    });
  }

  return (
    <div>
      <button type="button" aria-pressed={shown.liked} onClick={toggle}>Like</button>
      <p>{shown.count} likes</p>
      {failed && <p role="alert">Couldn't save your like. Try again.</p>}
    </div>
  );
}
== why
An interviewer presses twice, then turns off the database. The optimistic value is a guess that expires, so the saved value stays the only truth and a failure needs no hand-written undo. Sending "set it to true" instead of "flip it" makes a repeated request harmless. In a real app the function also checks who is asking, because anyone can call it.
@end
