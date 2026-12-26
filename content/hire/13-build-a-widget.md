---
title: Build a widget
goal: Build a small interface against the clock, in an order that always leaves something working.
min: 20
v: 2
needs: react/server-data, react/accessibility
---
"We've got 40 minutes," says Meera, who's interviewing you for a bus company. "Build a box where someone types part of a stop name and picks from the suggestions. Share your screen and talk me through it."

The box is small. The clock is what makes it hard. A plain box that works gives Meera more to judge than a clever one that is half built.

@pic One way to spend 40 minutes
<svg viewBox="0 0 460 300">
  <rect class="box" x="90" y="10" width="360" height="40" rx="8"/>
  <text x="270" y="36">questions</text>
  <text class="soft end" x="76" y="36">4 min</text>
  <rect class="box" x="90" y="58" width="360" height="40" rx="8"/>
  <text x="270" y="84">markup and states</text>
  <text class="soft end" x="76" y="84">5 min</text>
  <rect class="main" x="90" y="106" width="360" height="62" rx="8"/>
  <text x="270" y="143">happy path, working</text>
  <text class="soft end" x="76" y="143">12 min</text>
  <rect class="box" x="90" y="176" width="360" height="40" rx="8"/>
  <text x="270" y="202">keyboard and labels</text>
  <text class="soft end" x="76" y="202">8 min</text>
  <rect class="box" x="90" y="224" width="360" height="40" rx="8"/>
  <text x="270" y="250">empty, loading, error</text>
  <text class="soft end" x="76" y="250">7 min</text>
  <rect class="mark" x="90" y="272" width="360" height="24" rx="8"/>
  <text x="270" y="290">say what you skipped</text>
  <text class="soft end" x="76" y="290">4 min</text>
</svg>
== alt
Forty minutes split into questions 4, markup and states 5, happy path 12, keyboard and labels 8, empty loading and error 7, and 4 to say what you skipped.
== note
This split is a plan to adjust, and not a rule anyone marks you against.
@end

@quiz Meera has finished describing it. What do you do first?
+ Ask where the stop names come from, and roughly how many there are | Right. A fixed list of 40 and a server with 40,000 need different code.
- Create the component and start typing, to show speed | Ten minutes later you may learn it was meant to search a server.
- Install a component library that has this built in | Ask before you do. The exercise is usually to see whether you can build it.
- Design the styling, since a neat screen gets noticed | Looks come last. A pretty box that does nothing shows very little.
@end

## Ask, then list the states

Your questions should change what you build. Ask them quickly, write the answers as comments at the top of the file, and you have a list to tick off.

@sort Which questions are worth asking before you build?
== buckets
Ask now
Decide yourself and say so
== items
1 "Is the list in the page, or do I fetch it?" | It decides whether you need loading and error states.
2 "Should the highlight be blue or grey?" | Pick one and move on.
1 "What happens after someone picks a stop?" | Filling the box and submitting a journey are different jobs.
2 "Shall I use one file or two?" | Your call. Say it in a sentence.
1 "Does it have to work with a keyboard and a screen reader?" | A yes is a large part of the work, so learn it now. Plan for it either way.
2 "Can I call the variable `stops`?" | Name it and carry on.
== why
Ask what only they know. Decide what any developer could decide, and say the decision aloud so they can stop you.
@end

Then, before the first line of logic, say the states. It takes a minute and shows you've built one of these.

@pic Six things the box can be
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="10" width="140" height="56" rx="8"/>
  <text x="80" y="43">quiet</text>
  <rect class="box" x="160" y="10" width="140" height="56" rx="8"/>
  <text x="230" y="43">searching</text>
  <rect class="main" x="310" y="10" width="140" height="56" rx="8"/>
  <text x="380" y="43">matches</text>
  <rect class="box" x="10" y="124" width="140" height="56" rx="8"/>
  <text x="80" y="157">no match</text>
  <rect class="box" x="160" y="124" width="140" height="56" rx="8"/>
  <text x="230" y="157">failed</text>
  <rect class="good" x="310" y="124" width="140" height="56" rx="8"/>
  <text x="380" y="157">chosen</text>
  <path d="M150 38h10M300 38h10M380 66v58"/>
  <path d="M230 66L80 124M230 66v58"/>
  <path class="solid" d="M160 38l-10-6v12zM310 38l-10-6v12zM380 124l-6-10h12zM80 124l11.5 2l-4.4-11.2zM230 124l-6-10h12z"/>
</svg>
== alt
From quiet to searching, then to matches, no match or failed. Picking a match leads to chosen.
@end

## Make the happy path work

The **happy path** is what happens when nothing goes wrong: type, see matches, pick one. Build all of it before anything else, so that from this minute on you always have something to show.

@word happy path :: The run through a feature where nothing goes wrong, such as typing, seeing matches and picking one.

Put what the person typed into the address with `encodeURIComponent(text)`, which makes spaces and `&` safe to send.

@web react Type, see, pick
Start a clock: 10 minutes. From 2 letters on, fetch `/api/stops?q=...` and list the names it returns. Clicking a name puts it in the box and closes the list.
== file src/StopSearch.jsx
import { useState } from 'react';

export default function StopSearch() {
  const [text, setText] = useState('');

  return (
    <div>
      <label htmlFor="from">From stop</label>
      <input id="from" value={text} onChange={(e) => setText(e.target.value)} />
    </div>
  );
}
== lock src/App.jsx
import StopSearch from './StopSearch.jsx';

export default function App() {
  return (
    <main>
      <h2>Plan a journey</h2>
      <StopSearch />
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== lock src/style.css
body { font: 16px/1.5 system-ui, sans-serif; padding: 16px; }
input { font: inherit; display: block; padding: 6px 10px; width: 16rem; }
ul { list-style: none; padding: 4px; margin: 4px 0; width: 16rem; border: 1px solid #bbb; border-radius: 8px; }
li { padding: 4px 8px; cursor: pointer; }
[aria-selected="true"] { background: #dbe7ff; }
== lock server.js
import express from 'express';

const app = express();
const stops = ['Harbour Steps', 'Hartfield Green', 'Haymarket', 'Hazel Road', 'Mill Lane', 'Market Cross', 'Museum Gate', 'Orchard End', 'Old Ferry', 'Station Approach'];

app.get('/api/stops', (req, res) => {
  const q = String(req.query.q ?? '').toLowerCase();
  const found = stops.filter((s) => s.toLowerCase().includes(q));
  setTimeout(() => res.json(found), q.length === 2 ? 500 : 60);
});

app.listen(3000);
== solve src/StopSearch.jsx
import { useEffect, useState } from 'react';

export default function StopSearch() {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [stops, setStops] = useState([]);

  useEffect(() => {
    if (text.length < 2) return;
    fetch(`/api/stops?q=${encodeURIComponent(text)}`)
      .then((res) => res.json())
      .then(setStops);
  }, [text]);

  function choose(stop) {
    setText(stop);
    setOpen(false);
  }

  return (
    <div>
      <label htmlFor="from">From stop</label>
      <input
        id="from"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
      />
      {open && text.length >= 2 && (
        <ul>
          {stops.map((stop) => (
            <li key={stop} onClick={() => choose(stop)}>{stop}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
== wrong src/StopSearch.jsx | filling the box but leaving the list open
import { useEffect, useState } from 'react';

export default function StopSearch() {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [stops, setStops] = useState([]);

  useEffect(() => {
    if (text.length < 2) return;
    fetch(`/api/stops?q=${encodeURIComponent(text)}`)
      .then((res) => res.json())
      .then(setStops);
  }, [text]);

  function choose(stop) {
    setText(stop);
  }

  return (
    <div>
      <label htmlFor="from">From stop</label>
      <input
        id="from"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
      />
      {open && text.length >= 2 && (
        <ul>
          {stops.map((stop) => (
            <li key={stop} onClick={() => choose(stop)}>{stop}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
== tests
test('typing two letters lists the matching stops', async () => {
  await user.type(screen.getByLabelText('From stop'), 'ha');
  expect(await screen.findByText('Harbour Steps', {}, { timeout: 1500 })).toBeVisible();
  expect(screen.getByText('Hazel Road')).toBeVisible();
  expect(screen.queryByText('Mill Lane')).toBeNull();
});
test('picking a stop fills the box and closes the list', async () => {
  const box = screen.getByLabelText('From stop');
  await user.type(box, 'ha');
  await user.click(await screen.findByText('Haymarket', {}, { timeout: 1500 }));
  expect(box).toHaveValue('Haymarket');
  await wait(700);
  expect(screen.queryByText('Haymarket')).toBeNull();
});
== hint
Keep three things in state: the text, the stops that came back, and whether the list is open.
== hint
Fetch in an effect with `[text]` as its dependency. Return early when `text.length < 2`.
== hint
When a name is clicked, set the text and set open to `false`. Typing sets it to `true` again.
== why
This version has gaps, and you know what they are. Say so: "Next I'll do the keyboard, then slow and failed requests."
@end

## Keyboard and names

Meera presses the down arrow. Nothing happens. A suggestion box has a known keyboard pattern, published by the W3C, and interviewers who care about access will try it.

The pattern is called a **combobox**: a text box with a list that pops up. The keyboard's focus stays in the box the whole time, and the box says which option is highlighted.

@word combobox, comboboxes :: A text box joined to a pop-up list of choices, such as a search box with suggestions.

@anatomy jsx What the box and the list tell a screen reader
<input role="combobox" aria-expanded={shown} aria-controls="from-list" aria-activedescendant="stop-0" />
<ul id="from-list" role="listbox">
  <li id="stop-0" role="option" aria-selected={true}>Harbour Steps</li>
== part role="combobox" :: Kind of control | This box has a list to choose from.
== part aria-controls :: Which list | The id of the list.
== part aria-activedescendant :: Highlighted one | The id of the highlighted option.
== part role="listbox" :: The list | Its items are choices.
== part aria-selected :: Highlight | True on the highlighted option only.
@end

Also give the box `aria-autocomplete="list"`, which says suggestions come as a list. In `onKeyDown`, call `e.preventDefault()` for the arrows, or they also move the text cursor.

@web react Arrows, Enter, Escape
10 minutes. Add the roles above. Down and up arrows move the highlight, Enter picks it, Escape closes the list. When nothing is highlighted, leave `aria-activedescendant` out.
== file src/StopSearch.jsx
import { useEffect, useState } from 'react';

export default function StopSearch() {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [stops, setStops] = useState([]);

  useEffect(() => {
    if (text.length < 2) return;
    fetch(`/api/stops?q=${encodeURIComponent(text)}`)
      .then((res) => res.json())
      .then(setStops);
  }, [text]);

  function choose(stop) {
    setText(stop);
    setOpen(false);
  }

  return (
    <div>
      <label htmlFor="from">From stop</label>
      <input
        id="from"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
      />
      {open && text.length >= 2 && (
        <ul>
          {stops.map((stop) => (
            <li key={stop} onClick={() => choose(stop)}>{stop}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
== lock src/App.jsx
import StopSearch from './StopSearch.jsx';

export default function App() {
  return (
    <main>
      <h2>Plan a journey</h2>
      <StopSearch />
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== lock src/style.css
body { font: 16px/1.5 system-ui, sans-serif; padding: 16px; }
input { font: inherit; display: block; padding: 6px 10px; width: 16rem; }
ul { list-style: none; padding: 4px; margin: 4px 0; width: 16rem; border: 1px solid #bbb; border-radius: 8px; }
li { padding: 4px 8px; cursor: pointer; }
[aria-selected="true"] { background: #dbe7ff; }
== lock server.js
import express from 'express';

const app = express();
const stops = ['Harbour Steps', 'Hartfield Green', 'Haymarket', 'Hazel Road', 'Mill Lane', 'Market Cross', 'Museum Gate', 'Orchard End', 'Old Ferry', 'Station Approach'];

app.get('/api/stops', (req, res) => {
  const q = String(req.query.q ?? '').toLowerCase();
  const found = stops.filter((s) => s.toLowerCase().includes(q));
  setTimeout(() => res.json(found), q.length === 2 ? 500 : 60);
});

app.listen(3000);
== solve src/StopSearch.jsx
import { useEffect, useState } from 'react';

export default function StopSearch() {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [stops, setStops] = useState([]);
  const [active, setActive] = useState(-1);
  const shown = open && text.length >= 2 && stops.length > 0;

  useEffect(() => {
    if (text.length < 2) return;
    fetch(`/api/stops?q=${encodeURIComponent(text)}`)
      .then((res) => res.json())
      .then(setStops);
  }, [text]);

  function choose(stop) {
    setText(stop);
    setOpen(false);
    setActive(-1);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    }
    if (!shown) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((active + 1) % stops.length);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(active <= 0 ? stops.length - 1 : active - 1);
    }
    if (e.key === 'Enter' && stops[active]) choose(stops[active]);
  }

  return (
    <div>
      <label htmlFor="from">From stop</label>
      <input
        id="from"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={shown}
        aria-controls="from-list"
        aria-activedescendant={shown && active >= 0 ? `stop-${active}` : undefined}
        value={text}
        onKeyDown={onKeyDown}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
      />
      {shown && (
        <ul id="from-list" role="listbox">
          {stops.map((stop, i) => (
            <li key={stop} id={`stop-${i}`} role="option" aria-selected={i === active} onClick={() => choose(stop)}>
              {stop}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
== wrong src/StopSearch.jsx | letting the highlight run off the end of the list
import { useEffect, useState } from 'react';

export default function StopSearch() {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [stops, setStops] = useState([]);
  const [active, setActive] = useState(-1);
  const shown = open && text.length >= 2 && stops.length > 0;

  useEffect(() => {
    if (text.length < 2) return;
    fetch(`/api/stops?q=${encodeURIComponent(text)}`)
      .then((res) => res.json())
      .then(setStops);
  }, [text]);

  function choose(stop) {
    setText(stop);
    setOpen(false);
    setActive(-1);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    }
    if (!shown) return;
    if (e.key === 'ArrowDown') {
      setActive(active + 1);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(active <= 0 ? stops.length - 1 : active - 1);
    }
    if (e.key === 'Enter' && stops[active]) choose(stops[active]);
  }

  return (
    <div>
      <label htmlFor="from">From stop</label>
      <input
        id="from"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={shown}
        aria-controls="from-list"
        aria-activedescendant={shown && active >= 0 ? `stop-${active}` : undefined}
        value={text}
        onKeyDown={onKeyDown}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
      />
      {shown && (
        <ul id="from-list" role="listbox">
          {stops.map((stop, i) => (
            <li key={stop} id={`stop-${i}`} role="option" aria-selected={i === active} onClick={() => choose(stop)}>
              {stop}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
== tests
const open = async () => {
  const box = screen.getByRole('combobox', { name: 'From stop' });
  await user.type(box, 'ha');
  await screen.findAllByRole('option', {}, { timeout: 1500 });
  return box;
};
const highlighted = (box) => document.getElementById(box.getAttribute('aria-activedescendant') ?? '');
test('the arrows move a highlight that a screen reader is told about', async () => {
  const box = await open();
  await user.keyboard('{ArrowDown}');
  expect(highlighted(box)).toHaveTextContent('Harbour Steps');
  expect(highlighted(box)).toHaveAttribute('aria-selected', 'true');
  await user.keyboard('{ArrowDown}');
  expect(highlighted(box)).toHaveTextContent('Hartfield Green');
  expect(box).toHaveFocus();
});
test('the highlight never leaves the list', async () => {
  const box = await open();
  for (let i = 0; i < 6; i++) await user.keyboard('{ArrowDown}');
  expect(highlighted(box)).not.toBeNull();
});
test('Enter picks the highlighted stop', async () => {
  const box = await open();
  await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
  expect(box).toHaveValue('Hartfield Green');
  expect(box).toHaveAttribute('aria-expanded', 'false');
});
test('Escape closes the list', async () => {
  const box = await open();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('option')).toBeNull();
  expect(box).toHaveAttribute('aria-expanded', 'false');
});
== hint
Add one more piece of state, the index of the highlighted stop. `-1` means none. Reset it when the text changes.
== hint
Down: `(active + 1) % stops.length` wraps to the top. Up: go to the last one when `active <= 0`.
== hint
Give each option `id={`stop-${i}`}` and point `aria-activedescendant` at the active one.
== why
Focus never leaves the box, so typing keeps working while you move through the list. That's why the box has to name the highlighted option.
@end

## Slow, empty and failed

So far the box assumes the server is quick and always answers. On a phone at a bus stop it isn't. Three things need words, and one needs care.

@flow The answer to an old question arrives last
== between The box | The server
== steps
1 > 2 "ha" (slow)
1 > 2 "har" (quick)
2 > 1 stops for "har"
2 > 1 stops for "ha"
1 . must ignore the last one
@end

Put the words in an element with `role="status"`, which a screen reader reads out when its text changes. Keep the element on the page and change only its text.

For the old answer, use the effect's cleanup: set a flag to `false`, and check it before storing anything. Also remember **which text** an answer belongs to. While that differs from the box, you're still searching.

@web react Say what's happening
8 minutes. Show a message while searching, when nothing matches, and when the request fails (check `res.ok` and use `.catch`). Never show matches for text that's no longer in the box.
== file src/StopSearch.jsx
import { useEffect, useState } from 'react';

export default function StopSearch() {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [stops, setStops] = useState([]);
  const [active, setActive] = useState(-1);
  const shown = open && text.length >= 2 && stops.length > 0;

  useEffect(() => {
    if (text.length < 2) return;
    fetch(`/api/stops?q=${encodeURIComponent(text)}`)
      .then((res) => res.json())
      .then(setStops);
  }, [text]);

  function choose(stop) {
    setText(stop);
    setOpen(false);
    setActive(-1);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    }
    if (!shown) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((active + 1) % stops.length);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(active <= 0 ? stops.length - 1 : active - 1);
    }
    if (e.key === 'Enter' && stops[active]) choose(stops[active]);
  }

  return (
    <div>
      <label htmlFor="from">From stop</label>
      <input
        id="from"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={shown}
        aria-controls="from-list"
        aria-activedescendant={shown && active >= 0 ? `stop-${active}` : undefined}
        value={text}
        onKeyDown={onKeyDown}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
      />
      {shown && (
        <ul id="from-list" role="listbox">
          {stops.map((stop, i) => (
            <li key={stop} id={`stop-${i}`} role="option" aria-selected={i === active} onClick={() => choose(stop)}>
              {stop}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
== lock src/App.jsx
import StopSearch from './StopSearch.jsx';

export default function App() {
  return (
    <main>
      <h2>Plan a journey</h2>
      <StopSearch />
    </main>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== lock src/style.css
body { font: 16px/1.5 system-ui, sans-serif; padding: 16px; }
input { font: inherit; display: block; padding: 6px 10px; width: 16rem; }
ul { list-style: none; padding: 4px; margin: 4px 0; width: 16rem; border: 1px solid #bbb; border-radius: 8px; }
li { padding: 4px 8px; cursor: pointer; }
[aria-selected="true"] { background: #dbe7ff; }
== lock server.js
import express from 'express';

const app = express();
const stops = ['Harbour Steps', 'Hartfield Green', 'Haymarket', 'Hazel Road', 'Mill Lane', 'Market Cross', 'Museum Gate', 'Orchard End', 'Old Ferry', 'Station Approach'];

app.get('/api/stops', (req, res) => {
  const q = String(req.query.q ?? '').toLowerCase();
  const found = stops.filter((s) => s.toLowerCase().includes(q));
  setTimeout(() => res.json(found), q.length === 2 ? 500 : 60);
});

app.listen(3000);
== solve src/StopSearch.jsx
import { useEffect, useState } from 'react';

export default function StopSearch() {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState({ q: '', stops: [], failed: false });
  const [active, setActive] = useState(-1);
  const asked = open && text.length >= 2;
  const waiting = answer.q !== text;
  const stops = waiting ? [] : answer.stops;
  const shown = asked && stops.length > 0;

  useEffect(() => {
    if (text.length < 2) return;
    let current = true;
    fetch(`/api/stops?q=${encodeURIComponent(text)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      })
      .then((found) => {
        if (current) setAnswer({ q: text, stops: found, failed: false });
      })
      .catch(() => {
        if (current) setAnswer({ q: text, stops: [], failed: true });
      });
    return () => {
      current = false;
    };
  }, [text]);

  function choose(stop) {
    setText(stop);
    setOpen(false);
    setActive(-1);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    }
    if (!shown) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((active + 1) % stops.length);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(active <= 0 ? stops.length - 1 : active - 1);
    }
    if (e.key === 'Enter' && stops[active]) choose(stops[active]);
  }

  let message = '';
  if (asked && waiting) message = 'Searching...';
  else if (asked && answer.failed) message = 'Could not load stops. Type again to retry.';
  else if (asked && stops.length === 0) message = `No stops match "${text}".`;

  return (
    <div>
      <label htmlFor="from">From stop</label>
      <input
        id="from"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={shown}
        aria-controls="from-list"
        aria-activedescendant={shown && active >= 0 ? `stop-${active}` : undefined}
        value={text}
        onKeyDown={onKeyDown}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
      />
      {shown && (
        <ul id="from-list" role="listbox">
          {stops.map((stop, i) => (
            <li key={stop} id={`stop-${i}`} role="option" aria-selected={i === active} onClick={() => choose(stop)}>
              {stop}
            </li>
          ))}
        </ul>
      )}
      <p role="status">{message}</p>
    </div>
  );
}
== wrong src/StopSearch.jsx | trusting whichever answer arrives last
import { useEffect, useState } from 'react';

export default function StopSearch() {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState({ q: '', stops: [], failed: false });
  const [active, setActive] = useState(-1);
  const asked = open && text.length >= 2;
  const waiting = answer.q === '';
  const stops = waiting ? [] : answer.stops;
  const shown = asked && stops.length > 0;

  useEffect(() => {
    if (text.length < 2) return;
    let current = true;
    fetch(`/api/stops?q=${encodeURIComponent(text)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      })
      .then((found) => {
        if (current) setAnswer({ q: text, stops: found, failed: false });
      })
      .catch(() => {
        if (current) setAnswer({ q: text, stops: [], failed: true });
      });
  }, [text]);

  function choose(stop) {
    setText(stop);
    setOpen(false);
    setActive(-1);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    }
    if (!shown) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((active + 1) % stops.length);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(active <= 0 ? stops.length - 1 : active - 1);
    }
    if (e.key === 'Enter' && stops[active]) choose(stops[active]);
  }

  let message = '';
  if (asked && waiting) message = 'Searching...';
  else if (asked && answer.failed) message = 'Could not load stops. Type again to retry.';
  else if (asked && stops.length === 0) message = `No stops match "${text}".`;

  return (
    <div>
      <label htmlFor="from">From stop</label>
      <input
        id="from"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={shown}
        aria-controls="from-list"
        aria-activedescendant={shown && active >= 0 ? `stop-${active}` : undefined}
        value={text}
        onKeyDown={onKeyDown}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
      />
      {shown && (
        <ul id="from-list" role="listbox">
          {stops.map((stop, i) => (
            <li key={stop} id={`stop-${i}`} role="option" aria-selected={i === active} onClick={() => choose(stop)}>
              {stop}
            </li>
          ))}
        </ul>
      )}
      <p role="status">{message}</p>
    </div>
  );
}
== tests
const box = () => screen.getByRole('combobox', { name: 'From stop' });
const status = () => screen.getByRole('status');
test('it says that it is searching', async () => {
  await user.type(box(), 'ha');
  expect(status()).toHaveTextContent(/search|loading|looking/i);
});
test('it says when no stop matches', async () => {
  await user.type(box(), 'zzz');
  await waitFor(() => expect(status()).toHaveTextContent(/no |nothing|not found/i), { timeout: 1500 });
});
test('it says when the stops could not be loaded', async () => {
  network.offline(true);
  await user.type(box(), 'mill');
  await waitFor(() => expect(status()).toHaveTextContent(/could ?n.t|could not|fail|wrong|try|offline|error/i), { timeout: 1500 });
});
test('a late answer to older text is ignored', async () => {
  await user.type(box(), 'har');
  await wait(900);
  const names = screen.getAllByRole('option').map((o) => o.textContent);
  expect(names).toEqual(['Harbour Steps', 'Hartfield Green', 'Orchard End']);
});
== hint
Store the answer as one object: `{ q: text, stops: found, failed: false }`.
== hint
`const waiting = answer.q !== text;` and show the stored stops only when it's `false`.
== hint
The effect returns `() => { current = false; }`, and both `.then` and `.catch` check `current` first.
== why
The late answer is the bug an interviewer can provoke by typing fast on a slow network. Naming it before they do is worth a lot.
@end

## Say what you skipped

With four minutes left, stop adding. Run the whole thing once with only the keyboard, and then talk. A list of gaps that you chose shows judgement. Gaps they find themselves look like things you didn't see.

@rule Closing in four lines
1. **What works:** "Search, pick, keyboard, and the three messages."
2. **What I skipped:** name each, and why it came after the rest.
3. **What I'd do next**, in order.
4. **What I'd check** before it shipped: a screen reader, a phone, a long stop name.
@end

@open Meera says: "That's time. Anything to add?" Write your four lines about the box you just built.
== model
"Search, picking by click or keyboard, and messages for searching, no match and failure all work.

I skipped two things. Every keypress sends a request, and I'd wait for a short pause first. A click outside doesn't close the list yet.

Next I'd add the pause, then close on leaving the box, then a retry button.

Before shipping I'd try it with a screen reader and on a phone, and check two of these on one page, because the ids are fixed and would clash."
== rubric
- Says what works first
- Names at least two real gaps, such as a request per keypress, clicks outside, or fixed ids
- Puts the next steps in an order
- Names something to check that you couldn't check here
@end

@ask
? May I look things up?
Ask at the start. If you may, search for the narrow thing, such as a key name, and say what you're looking for.
? What if I can't finish the happy path?
Say so early and cut scope with them: "Shall I use a list in the page and add the fetch if there's time?" A smaller thing that works is better than a larger one that doesn't.
? Do I need tests in the interview?
Usually only if they ask. Say what you'd test: the late answer, the keyboard and the failure.
@end

@card In what order do you build a widget against the clock? :: Questions, markup and states, happy path, keyboard and labels, empty, loading and error, then say what you skipped.
@card In a suggestion box, where does keyboard focus stay, and how is the highlight announced? :: In the text box, which names the highlighted option with aria-activedescendant.
@card Why can an old request break a search box? :: Its answer can arrive after a newer one. Ignore it in the effect's cleanup.
