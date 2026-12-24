---
kind: challenge
title: City autocomplete
pitch: A search box that suggests as you type, works from the keyboard and isn't fooled by a slow reply.
line: react
kit: react
level: 3
hours: 1
skills: combobox, race conditions, keyboard, effects
needs: react/effects, react/server-data
stretch: Wait for a pause in typing before asking; Keep earlier answers so that deleting a letter is instant
---
"People book night trains with us and spell Ljubljana four ways," says Marek from the ticket office. "Suggest cities while they type. Our server is slow on a bad day, and last week it showed the wrong list."

@start
== file src/CitySearch.jsx
import { useState } from 'react';

export default function CitySearch() {
  const [text, setText] = useState('');

  return (
    <div className="search">
      <label htmlFor="city">City</label>
      <input id="city" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} />
    </div>
  );
}
== file src/App.jsx
import CitySearch from './CitySearch.jsx';

export default function App() {
  return (
    <main>
      <h1>Where to?</h1>
      <CitySearch />
    </main>
  );
}
== lock server.js
import { createServer } from 'node:http';

const cities = ['Bergen', 'Berlin', 'Bern', 'Dublin', 'Lille', 'Lima', 'Lisbon', 'Liverpool', 'Ljubljana', 'Milan', 'Porto', 'Pune'];

createServer((req, res) => {
  const q = new URL(req.url, 'http://localhost').searchParams.get('q')?.toLowerCase() ?? '';
  const found = q ? cities.filter((city) => city.toLowerCase().includes(q)) : [];
  // One letter matches a lot, and is slow to search.
  setTimeout(() => {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(found));
  }, q.length === 1 ? 1200 : 100);
}).listen(3000);
== file src/style.css
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; background: #f6f5f2; }
main { max-width: 28rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { margin-top: 0; font-size: 1.4rem; }
ul, ol { padding-left: 1.25rem; }
button, input, select { font: inherit; color: inherit; }
button { padding: 0.35rem 0.75rem; background: #fff; border: 1px solid #7b8794; border-radius: 8px; cursor: pointer; }
input, select { padding: 0.45rem 0.65rem; background: #fff; border: 1px solid #7b8794; border-radius: 8px; }
:focus-visible { outline: 3px solid #1c6dd0; outline-offset: 2px; }
label { display: block; font-weight: 600; }
.search input { box-sizing: border-box; width: 100%; }
[role="listbox"] { margin: 4px 0 0; padding: 4px; list-style: none; background: #fff; border: 1px solid #d8dde3; border-radius: 10px; }
[role="option"] { padding: 0.4rem 0.65rem; border-radius: 6px; cursor: pointer; }
[role="option"]:hover { background: #f0f2f4; }
[role="option"][aria-selected="true"] { background: #d7e9e3; }
mark { color: inherit; background: none; font-weight: 700; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
@end

@milestone Suggest cities
`GET /api/cities?q=li` answers with a list of names. Build a combobox around the input.

- The input has `role="combobox"`, `aria-expanded`, and `aria-controls` naming the list's id while it's open. The list is a `listbox` of `option`s.
- In each option, the letters that match are inside `<mark>`.
- ↓ and ↑ move a highlight through the options and wrap. Focus stays in the input, which points at the highlighted option with `aria-activedescendant`. That option has `aria-selected="true"`.
- Enter or a click picks the option: its name goes into the input and the list closes.
- Escape closes the list.
- A reply to older text never replaces the reply to newer text.
- When the server finds nothing, show `No matches`.
== tests
const box = () => screen.getByRole('combobox', { name: 'City' });
const options = () => screen.queryAllByRole('option').map((o) => o.textContent);
const selected = () => screen.queryAllByRole('option').filter((o) => o.getAttribute('aria-selected') === 'true');
const search = async (text) => {
  await user.type(box(), text);
  await waitFor(() => expect(options().length).toBeGreaterThan(0), { timeout: 3000 });
  await wait(250);
};
const li = ['Berlin', 'Dublin', 'Lille', 'Lima', 'Lisbon', 'Liverpool'];
test('typing shows matching cities', async () => {
  expect(box()).toHaveAttribute('aria-expanded', 'false');
  await search('li');
  expect(options()).toEqual(li);
  expect(box()).toHaveAttribute('aria-expanded', 'true');
  expect(box().getAttribute('aria-controls')).toBe(screen.getByRole('listbox').id);
});
test('the matching letters are marked, whatever their case', async () => {
  await search('li');
  const marks = screen.getAllByRole('option').map((o) => o.querySelector('mark')?.textContent);
  expect(marks).toEqual(['li', 'li', 'Li', 'Li', 'Li', 'Li']);
});
test('arrows move the highlight and wrap, with focus still in the box', async () => {
  await search('li');
  const at = async (key, city) => {
    await user.keyboard(key);
    expect(selected().map((o) => o.textContent)).toEqual([city]);
    expect(box().getAttribute('aria-activedescendant')).toBe(selected()[0].id);
    expect(box()).toHaveFocus();
  };
  await at('{ArrowDown}', 'Berlin');
  await at('{ArrowDown}', 'Dublin');
  await at('{ArrowUp}', 'Berlin');
  await at('{ArrowUp}', 'Liverpool');
  await at('{ArrowDown}', 'Berlin');
});
test('Enter picks the highlighted city and the list stays closed', async () => {
  await search('li');
  await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
  expect(box()).toHaveValue('Dublin');
  expect(screen.queryByRole('listbox')).toBeNull();
  await wait(500);
  expect(screen.queryByRole('listbox')).toBeNull();
  expect(box()).toHaveAttribute('aria-expanded', 'false');
});
test('a click picks a city too', async () => {
  await search('li');
  await user.click(screen.getByRole('option', { name: 'Lima' }));
  expect(box()).toHaveValue('Lima');
  expect(screen.queryByRole('listbox')).toBeNull();
});
test('Escape closes the list and keeps the text', async () => {
  await search('li');
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('listbox')).toBeNull();
  expect(box()).toHaveValue('li');
});
test('a slow old reply does not overwrite a newer one', async () => {
  await user.type(box(), 'b');
  await wait(600);
  await user.type(box(), 'er');
  await wait(1500);
  expect(options()).toEqual(['Bergen', 'Berlin', 'Bern']);
});
test('it says when nothing matches', async () => {
  await user.type(box(), 'zz');
  await waitFor(() => expect(screen.getByText('No matches')).toBeVisible(), { timeout: 3000 });
  expect(options()).toEqual([]);
});
== hint
Fetch in a `useEffect` that depends on the text. In its cleanup, abort the request with an `AbortController`, or set a flag so the reply is ignored.
== hint
Keep `open` and `active` (the highlighted index, `-1` for none) apart from the text. Typing opens the list and resets `active`. Picking closes it, and shouldn't open it again.
== hint
A click takes focus from the input. `onMouseDown={(e) => e.preventDefault()}` on the list stops that, so closing on blur doesn't remove the option before the click lands.
== solve src/CitySearch.jsx
import { useEffect, useState } from 'react';

function Match({ city, query }) {
  const at = city.toLowerCase().indexOf(query.toLowerCase());
  if (at < 0) return city;
  return (
    <>
      {city.slice(0, at)}
      <mark>{city.slice(at, at + query.length)}</mark>
      {city.slice(at + query.length)}
    </>
  );
}

export default function CitySearch() {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [result, setResult] = useState({ query: '', cities: [] });

  useEffect(() => {
    if (!open || !text) return;
    const controller = new AbortController();
    fetch(`/api/cities?q=${encodeURIComponent(text)}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((cities) => {
        setResult({ query: text, cities });
        setActive(-1);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setResult({ query: text, cities: [] });
      });
    return () => controller.abort();
  }, [text, open]);

  const { query, cities } = result;
  const showing = open && text !== '' && query !== '';
  const listed = showing && cities.length > 0;

  function pick(city) {
    setText(city);
    setOpen(false);
    setActive(-1);
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      setOpen(false);
      setActive(-1);
      return;
    }
    if (!listed) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => (i < 0 && step < 0 ? cities.length - 1 : (i + step + cities.length) % cities.length));
    } else if (event.key === 'Enter' && active >= 0) {
      event.preventDefault();
      pick(cities[active]);
    }
  }

  return (
    <div className="search">
      <label htmlFor="city">City</label>
      <input
        id="city"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={listed}
        aria-controls={listed ? 'city-list' : undefined}
        aria-activedescendant={listed && active >= 0 ? `city-${active}` : undefined}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
          setActive(-1);
          if (!e.target.value) setResult({ query: '', cities: [] });
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      />
      {listed && (
        <ul id="city-list" role="listbox" aria-label="Cities" onMouseDown={(e) => e.preventDefault()}>
          {cities.map((city, i) => (
            <li key={city} id={`city-${i}`} role="option" aria-selected={i === active} onClick={() => pick(city)}>
              <Match city={city} query={query} />
            </li>
          ))}
        </ul>
      )}
      <p role="status">{showing && cities.length === 0 ? 'No matches' : ''}</p>
    </div>
  );
}
== wrong src/CitySearch.jsx | showing whichever reply arrives last, even if it answers older text
import { useEffect, useState } from 'react';

export default function CitySearch() {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [result, setResult] = useState({ query: '', cities: [] });

  useEffect(() => {
    if (!open || !text) return;
    fetch(`/api/cities?q=${text}`).then((r) => r.json()).then((cities) => setResult({ query: text, cities }));
  }, [text, open]);

  const { query, cities } = result;
  const showing = open && text !== '' && query !== '';
  const listed = showing && cities.length > 0;
  const pick = (city) => { setText(city); setOpen(false); setActive(-1); };
  const mark = (city) => { const at = city.toLowerCase().indexOf(query.toLowerCase()); return at < 0 ? city : <>{city.slice(0, at)}<mark>{city.slice(at, at + query.length)}</mark>{city.slice(at + query.length)}</>; };

  return (
    <div className="search">
      <label htmlFor="city">City</label>
      <input id="city" role="combobox" autoComplete="off" aria-expanded={listed} aria-controls={listed ? 'city-list' : undefined}
        aria-activedescendant={listed && active >= 0 ? `city-${active}` : undefined} value={text}
        onChange={(e) => { setText(e.target.value); setOpen(true); setActive(-1); }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') return setOpen(false);
          if (!listed) return;
          if (e.key === 'ArrowDown') setActive((active + 1) % cities.length);
          if (e.key === 'ArrowUp') setActive((active <= 0 ? cities.length : active) - 1);
          if (e.key === 'Enter' && active >= 0) pick(cities[active]);
        }} />
      {listed && <ul id="city-list" role="listbox">{cities.map((c, i) => <li key={c} id={`city-${i}`} role="option" aria-selected={i === active} onClick={() => pick(c)}>{mark(c)}</li>)}</ul>}
      {showing && !cities.length && <p>No matches</p>}
    </div>
  );
}
== why
Two things get looked at. First the race: replies don't arrive in the order you asked, so the old request has to be cancelled or ignored. Then the combobox: focus never leaves the input, and `aria-activedescendant` tells a screen reader which option the arrows are on. Keeping each result with the text it answers stops the highlight marking letters that aren't there.
@end
