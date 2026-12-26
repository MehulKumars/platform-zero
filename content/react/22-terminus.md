---
title: "Terminus: an issue tracker"
goal: Build a tracker with shareable filters, server validation, instant updates and keyboard control.
min: 45
v: 2
needs: react/routing, react/server-data, react/actions, react/own-hooks, react/boundaries, react/accessibility, react/tests
capstone: yes
---
A support team tracks bugs in a spreadsheet. It loses track of who changed what, nobody can send a link to "everything still open", and closing a bug with no owner means it's forgotten. You're building the replacement.

@pic The screen you're building
<svg viewBox="0 0 460 260">
  <rect class="box" x="10" y="10" width="440" height="240" rx="12"/>
  <rect class="main" x="28" y="28" width="200" height="34" rx="6"/>
  <text x="128" y="50">Search</text>
  <rect class="main" x="240" y="28" width="192" height="34" rx="6"/>
  <text x="336" y="50">Status: open</text>
  <rect class="open" x="28" y="76" width="404" height="34" rx="6"/>
  <text class="start" x="42" y="98">Login button does nothing</text>
  <rect class="open" x="28" y="116" width="404" height="34" rx="6"/>
  <text class="start" x="42" y="138">Dark mode text is hard to read</text>
  <rect class="mark" x="28" y="170" width="280" height="34" rx="6"/>
  <text x="168" y="192">new issue title</text>
  <rect class="good" x="320" y="170" width="112" height="34" rx="6"/>
  <text x="376" y="192">Add issue</text>
  <text class="soft" x="230" y="234">/ searches, n starts a new issue</text>
</svg>
== alt
A tracker screen with a search box, a status filter, a list of issues, and a form to add one.
@end

### Four steps, then make it hold

| Step | You add |
|---|---|
| 1 | a list with filters in the address |
| 2 | creating issues, checked by the server |
| 3 | status changes that show at once |
| 4 | keyboard shortcuts |

Then you make it survive things going wrong.

The server, `server.js`, is written and locked. So is `api.js`, whose functions return data or throw an error. Read both before you start, as you would on a new team. It has `getIssues()`, `createIssue()` and `updateStatus()`, and a small hook in `useLocalStorage.js`, `useLocalStorage()`, keeps a setting between visits.

@open Before any code: where should each of these live? The status filter, the search text, the list of issues, the half-typed new title, and whether shortcuts are on.
== model
Filter and search text go in the address, so they can be shared and survive a reload. The issues belong to the server, so they sit in TanStack Query's cache. The half-typed title is local state in the form. The shortcut setting is a personal preference, so it goes in localStorage.
== rubric
- Puts shareable view settings in the URL
- Treats server data as a cache, not as your own state
- Keeps the draft local to the form
- Separates a saved preference from the rest
@end

## Where everything lives

Before the milestones, follow one visit through the finished app and watch which place holds each fact.

@pic Three places for facts
<svg viewBox="0 0 460 170">
  <rect class="main" x="10" y="20" width="140" height="130" rx="10"/>
  <text x="80" y="48">address</text>
  <text class="soft" x="80" y="92">filter</text>
  <text class="soft" x="80" y="118">search</text>
  <rect class="good" x="160" y="20" width="140" height="130" rx="10"/>
  <text x="230" y="48">query cache</text>
  <text class="soft" x="230" y="92">the issues</text>
  <text class="soft" x="230" y="118">from server</text>
  <rect class="mark" x="310" y="20" width="140" height="130" rx="10"/>
  <text x="380" y="48">local state</text>
  <text class="soft" x="380" y="92">half-typed</text>
  <text class="soft" x="380" y="118">title</text>
</svg>
== alt
The address holds the filter and search. The query cache holds the issues from the server. Local state holds the half-typed title.
@end

@walk text A visit to Terminus
== step
| row address: /?status=open
| row server cache:
A colleague's link is opened. The filter is already known, because it's read from the address. No state had to be set.
== step
| row server cache: open, pending
The list asks TanStack Query for `['issues', { status: 'open', q: '' }]`. Nothing is cached yet, so it shows its loading state.
== step
| row server cache: open, 2 issues
The answer is filed under that key. The list draws from the cache and keeps no copy of its own.
== step
| row form state: title "Print"
Someone types a new title. Only the form needs it, so only the form holds it.
== step
| row server cache: open, 2 issues (out of date)
| ask: After saving, what should happen to the cached list? :: mark it out of date and fetch again | push the new issue into a second useState
The issue is saved. The server knows the truth, so the cache is told its answers are out of date.
== step
| row server cache: open, 3 issues
| row form state: title ""
The list is fetched again and the form empties. There was never a second list to keep in step.
@end

## The list

The address is the only copy of the filters. The list reads them, and they become part of the query key.

@flow Where the filters go
== between Address | IssueList | Server
== steps
1 > 2 q and status
2 . key: ['issues', { q, status }]
2 > 3 get matching issues
3 > 2 the list
@end

@web react Filters you can send to a colleague
**Controls**, both kept in the address as `q` and `status`:

- a box labelled **Search**
- a select labelled **Status**: All, open, doing, done

**In `IssueList`**:

- a list with `aria-label="Issues"` holding the matching issues
- a loading state
- an empty state that says **No issues match**
- an error state with a **Try again** button
== file src/App.jsx
export default function App() {
  return (
    <main>
      <h1>Terminus</h1>
    </main>
  );
}
== file src/IssueList.jsx
export default function IssueList({ status, q }) {
  return null;
}
== lock src/api.js
async function read(res) {
  const data = await res.json();
  if (!res.ok) {
    throw Object.assign(new Error(data.error ?? 'Request failed'), { errors: data.errors });
  }
  return data;
}

const json = (method, body) => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

export const getIssues = ({ status, q }, signal) =>
  fetch(`/api/issues?${new URLSearchParams({ status, q })}`, { signal }).then(read);

export const createIssue = (issue) => fetch('/api/issues', json('POST', issue)).then(read);

export const updateStatus = (id, status) =>
  fetch(`/api/issues/${id}`, json('PATCH', { status })).then(read);
== lock server.js
import express from 'express';

const app = express();
app.use(express.json());

const issues = [
  { id: 1, title: 'Login button does nothing', priority: 'high', status: 'open', assignee: 'Noor' },
  { id: 2, title: 'Invoice shows the wrong date', priority: 'medium', status: 'doing', assignee: 'Theo' },
  { id: 3, title: 'Dark mode text is hard to read', priority: 'low', status: 'open', assignee: null },
  { id: 4, title: 'Export drops the last row', priority: 'medium', status: 'done', assignee: 'Noor' },
];

app.get('/api/issues', (req, res) => {
  const { status = '', q = '' } = req.query;
  res.json(issues.filter((i) =>
    (!status || i.status === status) && i.title.toLowerCase().includes(q.toLowerCase())
  ));
});

app.post('/api/issues', (req, res) => {
  const title = String(req.body.title ?? '').trim();
  const { priority } = req.body;
  const errors = {};
  if (title.length < 5) errors.title = 'Use at least 5 characters';
  else if (issues.some((i) => i.status !== 'done' && i.title.toLowerCase() === title.toLowerCase())) {
    errors.title = 'An open issue already has this title';
  }
  if (!['low', 'medium', 'high'].includes(priority)) errors.priority = 'Choose a priority';
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  setTimeout(() => {
    const issue = { id: issues.length + 1, title, priority, status: 'open', assignee: null };
    issues.push(issue);
    res.status(201).json(issue);
  }, 200);
});

app.patch('/api/issues/:id', (req, res) => {
  const issue = issues.find((i) => i.id === Number(req.params.id));
  if (!issue) return res.status(404).json({ error: 'No such issue' });
  const { status } = req.body;
  if (!['open', 'doing', 'done'].includes(status)) return res.status(400).json({ error: 'Unknown status' });

  setTimeout(() => {
    if (status === 'done' && !issue.assignee) {
      return res.status(409).json({ error: 'Assign someone before closing this' });
    }
    issue.status = status;
    res.json(issue);
  }, 600);
});

app.listen(3000);
== lock src/style.css
body { font-family: system-ui, sans-serif; margin: 0; padding: 1rem; color: #1f2937; background: #fafaf8; }
main { max-width: 40rem; margin: 0 auto; }
form, .filters { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: end; margin-bottom: 1rem; }
label { display: grid; gap: 0.25rem; font-size: 0.875rem; }
input, select, button { font: inherit; min-height: 2.5rem; padding: 0 0.6rem; }
ul { list-style: none; padding: 0; }
li { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; padding: 0.6rem 0; border-bottom: 1px solid #e5e7eb; }
li span { flex: 1; min-width: 12rem; }
[aria-invalid="true"] { border: 2px solid #b42318; }
[role="alert"], #title-error { color: #b42318; margin: 0; width: 100%; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './style.css';
import App from './App.jsx';

const client = new QueryClient({
  defaultOptions: {
    queries: { retry: false, networkMode: 'always' },
    mutations: { networkMode: 'always' },
  },
});

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={client}>
    <BrowserRouter useTransitions={false}>
      <App />
    </BrowserRouter>
  </QueryClientProvider>
);
== solve src/App.jsx
import { useSearchParams } from 'react-router';
import IssueList from './IssueList.jsx';

export default function App() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';
  const q = params.get('q') ?? '';

  function update(name, value) {
    setParams((old) => {
      const next = new URLSearchParams(old);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    }, { replace: true });
  }

  return (
    <main>
      <h1>Terminus</h1>
      <div className="filters">
        <label>
          Search
          <input type="search" value={q} onChange={(e) => update('q', e.target.value)} />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => update('status', e.target.value)}>
            <option value="">All</option>
            <option value="open">open</option>
            <option value="doing">doing</option>
            <option value="done">done</option>
          </select>
        </label>
      </div>
      <IssueList status={status} q={q} />
    </main>
  );
}
== solve src/IssueList.jsx
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getIssues } from './api.js';

export default function IssueList({ status, q }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['issues', { status, q }],
    queryFn: ({ signal }) => getIssues({ status, q }, signal),
    placeholderData: keepPreviousData,
  });

  if (isPending) return <p role="status">Loading issues…</p>;
  if (isError) {
    return (
      <div role="alert">
        <p>We couldn't load the issues.</p>
        <button onClick={() => refetch()}>Try again</button>
      </div>
    );
  }
  if (data.length === 0) return <p>No issues match.</p>;
  return (
    <ul aria-label="Issues">
      {data.map((issue) => (
        <li key={issue.id}>
          <span>{issue.title}</span>
          <small>{issue.priority}, {issue.status}</small>
        </li>
      ))}
    </ul>
  );
}
== wrong src/IssueList.jsx | one query key for every filter, so changing a filter fetches nothing
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getIssues } from './api.js';

export default function IssueList({ status, q }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['issues'],
    queryFn: ({ signal }) => getIssues({ status, q }, signal),
    placeholderData: keepPreviousData,
  });

  if (isPending) return <p role="status">Loading issues…</p>;
  if (isError) {
    return (
      <div role="alert">
        <p>We couldn't load the issues.</p>
        <button onClick={() => refetch()}>Try again</button>
      </div>
    );
  }
  if (data.length === 0) return <p>No issues match.</p>;
  return (
    <ul aria-label="Issues">
      {data.map((issue) => (
        <li key={issue.id}>
          <span>{issue.title}</span>
          <small>{issue.priority}, {issue.status}</small>
        </li>
      ))}
    </ul>
  );
}
== wrong src/App.jsx | setting one filter and losing the other
import { useSearchParams } from 'react-router';
import IssueList from './IssueList.jsx';

export default function App() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';
  const q = params.get('q') ?? '';

  function update(name, value) {
    setParams((old) => {
      return { [name]: value };
    }, { replace: true });
  }

  return (
    <main>
      <h1>Terminus</h1>
      <div className="filters">
        <label>
          Search
          <input type="search" value={q} onChange={(e) => update('q', e.target.value)} />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => update('status', e.target.value)}>
            <option value="">All</option>
            <option value="open">open</option>
            <option value="doing">doing</option>
            <option value="done">done</option>
          </select>
        </label>
      </div>
      <IssueList status={status} q={q} />
    </main>
  );
}
== tests
const go = async (path) => {
  history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  await wait(30);
};
test('lists every issue', async () => {
  await screen.findByText('Login button does nothing');
  expect(within(screen.getByRole('list', { name: 'Issues' })).getAllByRole('listitem')).toHaveLength(4);
});
test('the status filter goes into the address', async () => {
  await screen.findByText('Login button does nothing');
  await user.selectOptions(screen.getByLabelText('Status'), 'open');
  await waitFor(() => expect(within(screen.getByRole('list', { name: 'Issues' })).getAllByRole('listitem')).toHaveLength(2));
  expect(location.search).toContain('status=open');
});
test('a shared link opens filtered', async () => {
  await go('/?status=done&q=export');
  await waitFor(() => expect(within(screen.getByRole('list', { name: 'Issues' })).getAllByRole('listitem')).toHaveLength(1));
  expect(screen.getByLabelText('Search')).toHaveValue('export');
  expect(screen.getByLabelText('Status')).toHaveValue('done');
});
test('searching keeps the status filter', async () => {
  await user.selectOptions(screen.getByLabelText('Status'), 'open');
  await user.type(screen.getByLabelText('Search'), 'dark');
  await waitFor(() => expect(within(screen.getByRole('list', { name: 'Issues' })).getAllByRole('listitem')).toHaveLength(1));
  expect(location.search).toContain('status=open');
});
test('no matches says so', async () => {
  await user.type(screen.getByLabelText('Search'), 'zzz');
  expect(await screen.findByText(/no issues/i)).toBeVisible();
});
test('a failed load can be tried again', async () => {
  await screen.findByText('Login button does nothing');
  network.offline(true);
  await user.selectOptions(screen.getByLabelText('Status'), 'doing');
  await screen.findByRole('alert');
  network.offline(false);
  await user.click(screen.getByRole('button', { name: /try again/i }));
  expect(await screen.findByText('Invoice shows the wrong date')).toBeVisible();
});
== hint
`useSearchParams` for the two filters. Pass them to `IssueList`, and put both in the query key.
== hint
Copy the old params before setting one. `placeholderData: keepPreviousData` keeps the old list visible while the next one loads.
== why
The address holds what you're looking at, and the cache holds what the server said. Neither needs a `useState`.
@end

## New issues

Only the server can know whether a title is already taken, since it has every issue. The form's job is to show the answer where the person is looking.

@flow A refused title
== between Form | Server
== steps
1 > 2 add "abc"
2 . checks the rules
2 > 1 errors.title: too short
1 . shows it by the box and keeps the text
@end

@web react Create, with the server's answer
**The form**, in `NewIssue`: **Title**, **Priority** (low, medium, high) and an **Add issue** button.

**The rules**:

- the server checks everything, also that no unfinished issue has the same title
- show its title message beside the box and mark the box invalid
- keep what was typed until it succeeds, then empty the title
- pressing the button twice adds one issue
== file src/NewIssue.jsx
export default function NewIssue() {
  return null;
}
== file src/App.jsx
import { useSearchParams } from 'react-router';
import IssueList from './IssueList.jsx';
import NewIssue from './NewIssue.jsx';

export default function App() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';
  const q = params.get('q') ?? '';

  function update(name, value) {
    setParams((old) => {
      const next = new URLSearchParams(old);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    }, { replace: true });
  }

  return (
    <main>
      <h1>Terminus</h1>
      <NewIssue />
      <div className="filters">
        <label>
          Search
          <input type="search" value={q} onChange={(e) => update('q', e.target.value)} />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => update('status', e.target.value)}>
            <option value="">All</option>
            <option value="open">open</option>
            <option value="doing">doing</option>
            <option value="done">done</option>
          </select>
        </label>
      </div>
      <IssueList status={status} q={q} />
    </main>
  );
}
== file src/IssueList.jsx
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getIssues } from './api.js';

export default function IssueList({ status, q }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['issues', { status, q }],
    queryFn: ({ signal }) => getIssues({ status, q }, signal),
    placeholderData: keepPreviousData,
  });

  if (isPending) return <p role="status">Loading issues…</p>;
  if (isError) {
    return (
      <div role="alert">
        <p>We couldn't load the issues.</p>
        <button onClick={() => refetch()}>Try again</button>
      </div>
    );
  }
  if (data.length === 0) return <p>No issues match.</p>;
  return (
    <ul aria-label="Issues">
      {data.map((issue) => (
        <li key={issue.id}>
          <span>{issue.title}</span>
          <small>{issue.priority}, {issue.status}</small>
        </li>
      ))}
    </ul>
  );
}
== lock src/api.js
async function read(res) {
  const data = await res.json();
  if (!res.ok) {
    throw Object.assign(new Error(data.error ?? 'Request failed'), { errors: data.errors });
  }
  return data;
}

const json = (method, body) => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

export const getIssues = ({ status, q }, signal) =>
  fetch(`/api/issues?${new URLSearchParams({ status, q })}`, { signal }).then(read);

export const createIssue = (issue) => fetch('/api/issues', json('POST', issue)).then(read);

export const updateStatus = (id, status) =>
  fetch(`/api/issues/${id}`, json('PATCH', { status })).then(read);
== lock server.js
import express from 'express';

const app = express();
app.use(express.json());

const issues = [
  { id: 1, title: 'Login button does nothing', priority: 'high', status: 'open', assignee: 'Noor' },
  { id: 2, title: 'Invoice shows the wrong date', priority: 'medium', status: 'doing', assignee: 'Theo' },
  { id: 3, title: 'Dark mode text is hard to read', priority: 'low', status: 'open', assignee: null },
  { id: 4, title: 'Export drops the last row', priority: 'medium', status: 'done', assignee: 'Noor' },
];

app.get('/api/issues', (req, res) => {
  const { status = '', q = '' } = req.query;
  res.json(issues.filter((i) =>
    (!status || i.status === status) && i.title.toLowerCase().includes(q.toLowerCase())
  ));
});

app.post('/api/issues', (req, res) => {
  const title = String(req.body.title ?? '').trim();
  const { priority } = req.body;
  const errors = {};
  if (title.length < 5) errors.title = 'Use at least 5 characters';
  else if (issues.some((i) => i.status !== 'done' && i.title.toLowerCase() === title.toLowerCase())) {
    errors.title = 'An open issue already has this title';
  }
  if (!['low', 'medium', 'high'].includes(priority)) errors.priority = 'Choose a priority';
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  setTimeout(() => {
    const issue = { id: issues.length + 1, title, priority, status: 'open', assignee: null };
    issues.push(issue);
    res.status(201).json(issue);
  }, 200);
});

app.patch('/api/issues/:id', (req, res) => {
  const issue = issues.find((i) => i.id === Number(req.params.id));
  if (!issue) return res.status(404).json({ error: 'No such issue' });
  const { status } = req.body;
  if (!['open', 'doing', 'done'].includes(status)) return res.status(400).json({ error: 'Unknown status' });

  setTimeout(() => {
    if (status === 'done' && !issue.assignee) {
      return res.status(409).json({ error: 'Assign someone before closing this' });
    }
    issue.status = status;
    res.json(issue);
  }, 600);
});

app.listen(3000);
== lock src/style.css
body { font-family: system-ui, sans-serif; margin: 0; padding: 1rem; color: #1f2937; background: #fafaf8; }
main { max-width: 40rem; margin: 0 auto; }
form, .filters { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: end; margin-bottom: 1rem; }
label { display: grid; gap: 0.25rem; font-size: 0.875rem; }
input, select, button { font: inherit; min-height: 2.5rem; padding: 0 0.6rem; }
ul { list-style: none; padding: 0; }
li { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; padding: 0.6rem 0; border-bottom: 1px solid #e5e7eb; }
li span { flex: 1; min-width: 12rem; }
[aria-invalid="true"] { border: 2px solid #b42318; }
[role="alert"], #title-error { color: #b42318; margin: 0; width: 100%; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './style.css';
import App from './App.jsx';

const client = new QueryClient({
  defaultOptions: {
    queries: { retry: false, networkMode: 'always' },
    mutations: { networkMode: 'always' },
  },
});

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={client}>
    <BrowserRouter useTransitions={false}>
      <App />
    </BrowserRouter>
  </QueryClientProvider>
);
== solve src/NewIssue.jsx
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createIssue } from './api.js';

const EMPTY = { title: '', priority: 'medium' };

export default function NewIssue() {
  const [form, setForm] = useState(EMPTY);
  const client = useQueryClient();
  const add = useMutation({
    mutationFn: createIssue,
    onSuccess: () => {
      setForm(EMPTY);
      return client.invalidateQueries({ queryKey: ['issues'] });
    },
  });
  const titleError = add.error?.errors?.title;

  function submit(e) {
    e.preventDefault();
    add.mutate(form);
  }

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <form onSubmit={submit} aria-label="New issue">
      <label>
        Title
        <input
          name="title"
          value={form.title}
          onChange={set}
          aria-invalid={Boolean(titleError)}
          aria-describedby={titleError ? 'title-error' : undefined}
        />
      </label>
      <label>
        Priority
        <select name="priority" value={form.priority} onChange={set}>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
      </label>
      <button disabled={add.isPending}>Add issue</button>
      {titleError && <p id="title-error" role="alert">{titleError}</p>}
      {add.isError && !titleError && <p role="alert">{add.error.message}</p>}
    </form>
  );
}
== wrong src/NewIssue.jsx | saving without refreshing the list
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createIssue } from './api.js';

const EMPTY = { title: '', priority: 'medium' };

export default function NewIssue() {
  const [form, setForm] = useState(EMPTY);
  const client = useQueryClient();
  const add = useMutation({
    mutationFn: createIssue,
    onSuccess: () => {
      setForm(EMPTY);
    },
  });
  const titleError = add.error?.errors?.title;

  function submit(e) {
    e.preventDefault();
    add.mutate(form);
  }

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <form onSubmit={submit} aria-label="New issue">
      <label>
        Title
        <input
          name="title"
          value={form.title}
          onChange={set}
          aria-invalid={Boolean(titleError)}
          aria-describedby={titleError ? 'title-error' : undefined}
        />
      </label>
      <label>
        Priority
        <select name="priority" value={form.priority} onChange={set}>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
      </label>
      <button disabled={add.isPending}>Add issue</button>
      {titleError && <p id="title-error" role="alert">{titleError}</p>}
      {add.isError && !titleError && <p role="alert">{add.error.message}</p>}
    </form>
  );
}
== wrong src/NewIssue.jsx | ignoring the field errors the server sends back
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createIssue } from './api.js';

const EMPTY = { title: '', priority: 'medium' };

export default function NewIssue() {
  const [form, setForm] = useState(EMPTY);
  const client = useQueryClient();
  const add = useMutation({
    mutationFn: createIssue,
    onSuccess: () => {
      setForm(EMPTY);
      return client.invalidateQueries({ queryKey: ['issues'] });
    },
  });
  const titleError = null;

  function submit(e) {
    e.preventDefault();
    add.mutate(form);
  }

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <form onSubmit={submit} aria-label="New issue">
      <label>
        Title
        <input
          name="title"
          value={form.title}
          onChange={set}
          aria-invalid={Boolean(titleError)}
          aria-describedby={titleError ? 'title-error' : undefined}
        />
      </label>
      <label>
        Priority
        <select name="priority" value={form.priority} onChange={set}>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
      </label>
      <button disabled={add.isPending}>Add issue</button>
      {titleError && <p id="title-error" role="alert">{titleError}</p>}
      {add.isError && !titleError && <p role="alert">{add.error.message}</p>}
    </form>
  );
}
== wrong src/NewIssue.jsx | leaving the button live while it saves
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createIssue } from './api.js';

const EMPTY = { title: '', priority: 'medium' };

export default function NewIssue() {
  const [form, setForm] = useState(EMPTY);
  const client = useQueryClient();
  const add = useMutation({
    mutationFn: createIssue,
    onSuccess: () => {
      setForm(EMPTY);
      return client.invalidateQueries({ queryKey: ['issues'] });
    },
  });
  const titleError = add.error?.errors?.title;

  function submit(e) {
    e.preventDefault();
    add.mutate(form);
  }

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <form onSubmit={submit} aria-label="New issue">
      <label>
        Title
        <input
          name="title"
          value={form.title}
          onChange={set}
          aria-invalid={Boolean(titleError)}
          aria-describedby={titleError ? 'title-error' : undefined}
        />
      </label>
      <label>
        Priority
        <select name="priority" value={form.priority} onChange={set}>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
      </label>
      <button>Add issue</button>
      {titleError && <p id="title-error" role="alert">{titleError}</p>}
      {add.isError && !titleError && <p role="alert">{add.error.message}</p>}
    </form>
  );
}
== tests
const add = async (title) => {
  await user.type(screen.getByLabelText('Title'), title);
  await user.click(screen.getByRole('button', { name: 'Add issue' }));
};
test('a short title is explained and kept', async () => {
  await add('abc');
  expect(await screen.findByText(/at least 5/i)).toBeVisible();
  expect(screen.getByLabelText('Title')).toBeInvalid();
  expect(screen.getByLabelText('Title')).toHaveValue('abc');
});
test('a duplicate title is refused', async () => {
  await add('Login button does nothing');
  expect(await screen.findByText(/already has this title/i)).toBeVisible();
});
test('a new issue joins the list and the box empties', async () => {
  await add('Printer jams on page two');
  expect(await within(screen.getByRole('list', { name: 'Issues' })).findByText('Printer jams on page two')).toBeVisible();
  await waitFor(() => expect(screen.getByLabelText('Title')).toHaveValue(''));
});
test('pressing twice adds one issue', async () => {
  network.slow(300);
  await user.type(screen.getByLabelText('Title'), 'Printer jams on page two');
  const button = screen.getByRole('button', { name: 'Add issue' });
  await user.click(button);
  await user.click(button);
  await wait(1500);
  const all = await api.get('/api/issues');
  expect(all.data).toHaveLength(5);
});
== hint
`useMutation({ mutationFn: createIssue, onSuccess })`. The thrown error carries `errors.title`.
== hint
Link the message to the box with `aria-describedby`, set `aria-invalid`, and invalidate `['issues']` on success.
== why
The rule about duplicates needs every issue, so only the server can enforce it. The form's job is to show the answer where the person is looking.
@end

## Status changes

While a save is pending you already know what you asked for. You can show that, and never write it into the real data.

@pic What a row shows
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="14" width="200" height="50" rx="8"/>
  <text x="110" y="45">saving: show "done"</text>
  <rect class="good" x="250" y="14" width="200" height="50" rx="8"/>
  <text x="350" y="45">saved: "done"</text>
  <rect class="bad" x="250" y="84" width="200" height="50" rx="8"/>
  <text x="350" y="115">refused: "open"</text>
  <path d="M210 39h40M180 64L250 109"/>
</svg>
== alt
While saving, the row shows the new value. If the save works, it stays. If it's refused, the old value shows again.
@end

@web react Instant, and honest when it fails
Give each row a select labelled `Status of` plus the title.

- a change shows at once, although saving takes a while
- the server refuses to close an issue that has no owner
- on any failure, put the old value back and explain in a `role="alert"`
== file src/IssueRow.jsx
export default function IssueRow({ issue }) {
  return (
    <li>
      <span>{issue.title}</span>
      <small>{issue.priority}, {issue.status}</small>
    </li>
  );
}
== file src/IssueList.jsx
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getIssues } from './api.js';
import IssueRow from './IssueRow.jsx';

export default function IssueList({ status, q }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['issues', { status, q }],
    queryFn: ({ signal }) => getIssues({ status, q }, signal),
    placeholderData: keepPreviousData,
  });

  if (isPending) return <p role="status">Loading issues…</p>;
  if (isError) {
    return (
      <div role="alert">
        <p>We couldn't load the issues.</p>
        <button onClick={() => refetch()}>Try again</button>
      </div>
    );
  }
  if (data.length === 0) return <p>No issues match.</p>;
  return (
    <ul aria-label="Issues">
      {data.map((issue) => (
        <IssueRow key={issue.id} issue={issue} />
      ))}
    </ul>
  );
}
== file src/App.jsx
import { useSearchParams } from 'react-router';
import IssueList from './IssueList.jsx';
import NewIssue from './NewIssue.jsx';

export default function App() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';
  const q = params.get('q') ?? '';

  function update(name, value) {
    setParams((old) => {
      const next = new URLSearchParams(old);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    }, { replace: true });
  }

  return (
    <main>
      <h1>Terminus</h1>
      <NewIssue />
      <div className="filters">
        <label>
          Search
          <input type="search" value={q} onChange={(e) => update('q', e.target.value)} />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => update('status', e.target.value)}>
            <option value="">All</option>
            <option value="open">open</option>
            <option value="doing">doing</option>
            <option value="done">done</option>
          </select>
        </label>
      </div>
      <IssueList status={status} q={q} />
    </main>
  );
}
== file src/NewIssue.jsx
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createIssue } from './api.js';

const EMPTY = { title: '', priority: 'medium' };

export default function NewIssue() {
  const [form, setForm] = useState(EMPTY);
  const client = useQueryClient();
  const add = useMutation({
    mutationFn: createIssue,
    onSuccess: () => {
      setForm(EMPTY);
      return client.invalidateQueries({ queryKey: ['issues'] });
    },
  });
  const titleError = add.error?.errors?.title;

  function submit(e) {
    e.preventDefault();
    add.mutate(form);
  }

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <form onSubmit={submit} aria-label="New issue">
      <label>
        Title
        <input
          name="title"
          value={form.title}
          onChange={set}
          aria-invalid={Boolean(titleError)}
          aria-describedby={titleError ? 'title-error' : undefined}
        />
      </label>
      <label>
        Priority
        <select name="priority" value={form.priority} onChange={set}>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
      </label>
      <button disabled={add.isPending}>Add issue</button>
      {titleError && <p id="title-error" role="alert">{titleError}</p>}
      {add.isError && !titleError && <p role="alert">{add.error.message}</p>}
    </form>
  );
}
== lock src/api.js
async function read(res) {
  const data = await res.json();
  if (!res.ok) {
    throw Object.assign(new Error(data.error ?? 'Request failed'), { errors: data.errors });
  }
  return data;
}

const json = (method, body) => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

export const getIssues = ({ status, q }, signal) =>
  fetch(`/api/issues?${new URLSearchParams({ status, q })}`, { signal }).then(read);

export const createIssue = (issue) => fetch('/api/issues', json('POST', issue)).then(read);

export const updateStatus = (id, status) =>
  fetch(`/api/issues/${id}`, json('PATCH', { status })).then(read);
== lock server.js
import express from 'express';

const app = express();
app.use(express.json());

const issues = [
  { id: 1, title: 'Login button does nothing', priority: 'high', status: 'open', assignee: 'Noor' },
  { id: 2, title: 'Invoice shows the wrong date', priority: 'medium', status: 'doing', assignee: 'Theo' },
  { id: 3, title: 'Dark mode text is hard to read', priority: 'low', status: 'open', assignee: null },
  { id: 4, title: 'Export drops the last row', priority: 'medium', status: 'done', assignee: 'Noor' },
];

app.get('/api/issues', (req, res) => {
  const { status = '', q = '' } = req.query;
  res.json(issues.filter((i) =>
    (!status || i.status === status) && i.title.toLowerCase().includes(q.toLowerCase())
  ));
});

app.post('/api/issues', (req, res) => {
  const title = String(req.body.title ?? '').trim();
  const { priority } = req.body;
  const errors = {};
  if (title.length < 5) errors.title = 'Use at least 5 characters';
  else if (issues.some((i) => i.status !== 'done' && i.title.toLowerCase() === title.toLowerCase())) {
    errors.title = 'An open issue already has this title';
  }
  if (!['low', 'medium', 'high'].includes(priority)) errors.priority = 'Choose a priority';
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  setTimeout(() => {
    const issue = { id: issues.length + 1, title, priority, status: 'open', assignee: null };
    issues.push(issue);
    res.status(201).json(issue);
  }, 200);
});

app.patch('/api/issues/:id', (req, res) => {
  const issue = issues.find((i) => i.id === Number(req.params.id));
  if (!issue) return res.status(404).json({ error: 'No such issue' });
  const { status } = req.body;
  if (!['open', 'doing', 'done'].includes(status)) return res.status(400).json({ error: 'Unknown status' });

  setTimeout(() => {
    if (status === 'done' && !issue.assignee) {
      return res.status(409).json({ error: 'Assign someone before closing this' });
    }
    issue.status = status;
    res.json(issue);
  }, 600);
});

app.listen(3000);
== lock src/style.css
body { font-family: system-ui, sans-serif; margin: 0; padding: 1rem; color: #1f2937; background: #fafaf8; }
main { max-width: 40rem; margin: 0 auto; }
form, .filters { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: end; margin-bottom: 1rem; }
label { display: grid; gap: 0.25rem; font-size: 0.875rem; }
input, select, button { font: inherit; min-height: 2.5rem; padding: 0 0.6rem; }
ul { list-style: none; padding: 0; }
li { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; padding: 0.6rem 0; border-bottom: 1px solid #e5e7eb; }
li span { flex: 1; min-width: 12rem; }
[aria-invalid="true"] { border: 2px solid #b42318; }
[role="alert"], #title-error { color: #b42318; margin: 0; width: 100%; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './style.css';
import App from './App.jsx';

const client = new QueryClient({
  defaultOptions: {
    queries: { retry: false, networkMode: 'always' },
    mutations: { networkMode: 'always' },
  },
});

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={client}>
    <BrowserRouter useTransitions={false}>
      <App />
    </BrowserRouter>
  </QueryClientProvider>
);
== solve src/IssueRow.jsx
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateStatus } from './api.js';

export default function IssueRow({ issue }) {
  const client = useQueryClient();
  const change = useMutation({
    mutationFn: (status) => updateStatus(issue.id, status),
    onSuccess: () => client.invalidateQueries({ queryKey: ['issues'] }),
  });
  const status = change.isPending ? change.variables : issue.status;

  return (
    <li>
      <span>{issue.title}</span>
      <small>{issue.priority}</small>
      <select
        aria-label={`Status of ${issue.title}`}
        value={status}
        onChange={(e) => change.mutate(e.target.value)}
      >
        <option value="open">open</option>
        <option value="doing">doing</option>
        <option value="done">done</option>
      </select>
      {change.isError && <p role="alert">Not saved. {change.error.message}</p>}
    </li>
  );
}
== wrong src/IssueRow.jsx | waiting for the server before showing the change
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateStatus } from './api.js';

export default function IssueRow({ issue }) {
  const client = useQueryClient();
  const change = useMutation({
    mutationFn: (status) => updateStatus(issue.id, status),
    onSuccess: () => client.invalidateQueries({ queryKey: ['issues'] }),
  });

  return (
    <li>
      <span>{issue.title}</span>
      <small>{issue.priority}</small>
      <select
        aria-label={`Status of ${issue.title}`}
        value={issue.status}
        onChange={(e) => change.mutate(e.target.value)}
      >
        <option value="open">open</option>
        <option value="doing">doing</option>
        <option value="done">done</option>
      </select>
      {change.isError && <p role="alert">Not saved. {change.error.message}</p>}
    </li>
  );
}
== wrong src/IssueRow.jsx | keeping a local copy of the status that is never rolled back
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateStatus } from './api.js';

export default function IssueRow({ issue }) {
  const client = useQueryClient();
  const change = useMutation({
    mutationFn: (status) => updateStatus(issue.id, status),
    onSuccess: () => client.invalidateQueries({ queryKey: ['issues'] }),
  });
  const [status, setStatus] = useState(issue.status);

  return (
    <li>
      <span>{issue.title}</span>
      <small>{issue.priority}</small>
      <select
        aria-label={`Status of ${issue.title}`}
        value={status}
        onChange={(e) => { setStatus(e.target.value); change.mutate(e.target.value); }}
      >
        <option value="open">open</option>
        <option value="doing">doing</option>
        <option value="done">done</option>
      </select>
      {change.isError && <p role="alert">Not saved. {change.error.message}</p>}
    </li>
  );
}
== tests
const select = (title) => screen.findByLabelText(`Status of ${title}`);
test('a change shows at once, then is saved', async () => {
  const box = await select('Login button does nothing');
  await user.selectOptions(box, 'doing');
  expect(box).toHaveValue('doing');
  await wait(1200);
  const all = await api.get('/api/issues');
  expect(all.data[0].status).toBe('doing');
  expect(box).toHaveValue('doing');
});
test('a refused change goes back and says why', async () => {
  const box = await select('Dark mode text is hard to read');
  await user.selectOptions(box, 'done');
  expect(box).toHaveValue('done');
  expect(await screen.findByRole('alert')).toHaveTextContent(/assign someone/i);
  expect(box).toHaveValue('open');
});
test('a lost connection also rolls back', async () => {
  const box = await select('Login button does nothing');
  network.offline(true);
  await user.selectOptions(box, 'done');
  expect(await screen.findByRole('alert')).toBeVisible();
  expect(box).toHaveValue('open');
});
== hint
While a mutation is pending, `change.variables` is what you sent. Show that, and otherwise show `issue.status`.
== hint
There's nothing to undo: once the mutation fails it isn't pending, so the real value shows again. Return the promise from `invalidateQueries`, or the old value flashes back after a success.
== why
You never wrote to the real data, so there's no undo code to get wrong. When several parts of the screen need the optimistic value, edit the query cache in `onMutate` and restore it in `onError`.
@end

## The keyboard

People triage all day, so keys help. Single letters must not get in the way of typing.

@flow One key press
== between Person | The window listener
== steps
1 > 2 presses n
2 . typing in a field? then stop
2 . Ctrl, Alt or Cmd held? then stop
2 . shortcuts off? then stop
2 > 1 focuses the new title
@end

For the last part, `.closest()` finds the nearest matching element around the key's target, and `.removeEventListener()` takes the listener off again in the effect's clean-up.

@web react Hands on the keys
| Key | Does |
|---|---|
| `/` | focuses search |
| `n` | focuses the new title |
| Escape | empties the search |

- never while typing in a field, or holding Ctrl, Alt or Cmd
- a checkbox labelled **Single-key shortcuts** turns them off, and is remembered
- after adding an issue, focus the title again and announce "Issue added" in a `role="status"`
== file src/useShortcuts.js
import { useEffect } from 'react';

// actions is an object such as { '/': () => ..., n: () => ... }
export function useShortcuts(enabled, actions) {}
== file src/App.jsx
import { useSearchParams } from 'react-router';
import IssueList from './IssueList.jsx';
import NewIssue from './NewIssue.jsx';

export default function App() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';
  const q = params.get('q') ?? '';

  function update(name, value) {
    setParams((old) => {
      const next = new URLSearchParams(old);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    }, { replace: true });
  }

  return (
    <main>
      <h1>Terminus</h1>
      <NewIssue />
      <div className="filters">
        <label>
          Search
          <input type="search" value={q} onChange={(e) => update('q', e.target.value)} />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => update('status', e.target.value)}>
            <option value="">All</option>
            <option value="open">open</option>
            <option value="doing">doing</option>
            <option value="done">done</option>
          </select>
        </label>
      </div>
      <IssueList status={status} q={q} />
    </main>
  );
}
== file src/NewIssue.jsx
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createIssue } from './api.js';

const EMPTY = { title: '', priority: 'medium' };

export default function NewIssue() {
  const [form, setForm] = useState(EMPTY);
  const client = useQueryClient();
  const add = useMutation({
    mutationFn: createIssue,
    onSuccess: () => {
      setForm(EMPTY);
      return client.invalidateQueries({ queryKey: ['issues'] });
    },
  });
  const titleError = add.error?.errors?.title;

  function submit(e) {
    e.preventDefault();
    add.mutate(form);
  }

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <form onSubmit={submit} aria-label="New issue">
      <label>
        Title
        <input
          name="title"
          value={form.title}
          onChange={set}
          aria-invalid={Boolean(titleError)}
          aria-describedby={titleError ? 'title-error' : undefined}
        />
      </label>
      <label>
        Priority
        <select name="priority" value={form.priority} onChange={set}>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
      </label>
      <button disabled={add.isPending}>Add issue</button>
      {titleError && <p id="title-error" role="alert">{titleError}</p>}
      {add.isError && !titleError && <p role="alert">{add.error.message}</p>}
    </form>
  );
}
== file src/IssueList.jsx
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getIssues } from './api.js';
import IssueRow from './IssueRow.jsx';

export default function IssueList({ status, q }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['issues', { status, q }],
    queryFn: ({ signal }) => getIssues({ status, q }, signal),
    placeholderData: keepPreviousData,
  });

  if (isPending) return <p role="status">Loading issues…</p>;
  if (isError) {
    return (
      <div role="alert">
        <p>We couldn't load the issues.</p>
        <button onClick={() => refetch()}>Try again</button>
      </div>
    );
  }
  if (data.length === 0) return <p>No issues match.</p>;
  return (
    <ul aria-label="Issues">
      {data.map((issue) => (
        <IssueRow key={issue.id} issue={issue} />
      ))}
    </ul>
  );
}
== file src/IssueRow.jsx
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateStatus } from './api.js';

export default function IssueRow({ issue }) {
  const client = useQueryClient();
  const change = useMutation({
    mutationFn: (status) => updateStatus(issue.id, status),
    onSuccess: () => client.invalidateQueries({ queryKey: ['issues'] }),
  });
  const status = change.isPending ? change.variables : issue.status;

  return (
    <li>
      <span>{issue.title}</span>
      <small>{issue.priority}</small>
      <select
        aria-label={`Status of ${issue.title}`}
        value={status}
        onChange={(e) => change.mutate(e.target.value)}
      >
        <option value="open">open</option>
        <option value="doing">doing</option>
        <option value="done">done</option>
      </select>
      {change.isError && <p role="alert">Not saved. {change.error.message}</p>}
    </li>
  );
}
== lock src/useLocalStorage.js
import { useEffect, useState } from 'react';

export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? initial : JSON.parse(saved);
    } catch {
      return initial;
    }
  });
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value]);
  return [value, setValue];
}
== lock src/api.js
async function read(res) {
  const data = await res.json();
  if (!res.ok) {
    throw Object.assign(new Error(data.error ?? 'Request failed'), { errors: data.errors });
  }
  return data;
}

const json = (method, body) => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

export const getIssues = ({ status, q }, signal) =>
  fetch(`/api/issues?${new URLSearchParams({ status, q })}`, { signal }).then(read);

export const createIssue = (issue) => fetch('/api/issues', json('POST', issue)).then(read);

export const updateStatus = (id, status) =>
  fetch(`/api/issues/${id}`, json('PATCH', { status })).then(read);
== lock server.js
import express from 'express';

const app = express();
app.use(express.json());

const issues = [
  { id: 1, title: 'Login button does nothing', priority: 'high', status: 'open', assignee: 'Noor' },
  { id: 2, title: 'Invoice shows the wrong date', priority: 'medium', status: 'doing', assignee: 'Theo' },
  { id: 3, title: 'Dark mode text is hard to read', priority: 'low', status: 'open', assignee: null },
  { id: 4, title: 'Export drops the last row', priority: 'medium', status: 'done', assignee: 'Noor' },
];

app.get('/api/issues', (req, res) => {
  const { status = '', q = '' } = req.query;
  res.json(issues.filter((i) =>
    (!status || i.status === status) && i.title.toLowerCase().includes(q.toLowerCase())
  ));
});

app.post('/api/issues', (req, res) => {
  const title = String(req.body.title ?? '').trim();
  const { priority } = req.body;
  const errors = {};
  if (title.length < 5) errors.title = 'Use at least 5 characters';
  else if (issues.some((i) => i.status !== 'done' && i.title.toLowerCase() === title.toLowerCase())) {
    errors.title = 'An open issue already has this title';
  }
  if (!['low', 'medium', 'high'].includes(priority)) errors.priority = 'Choose a priority';
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  setTimeout(() => {
    const issue = { id: issues.length + 1, title, priority, status: 'open', assignee: null };
    issues.push(issue);
    res.status(201).json(issue);
  }, 200);
});

app.patch('/api/issues/:id', (req, res) => {
  const issue = issues.find((i) => i.id === Number(req.params.id));
  if (!issue) return res.status(404).json({ error: 'No such issue' });
  const { status } = req.body;
  if (!['open', 'doing', 'done'].includes(status)) return res.status(400).json({ error: 'Unknown status' });

  setTimeout(() => {
    if (status === 'done' && !issue.assignee) {
      return res.status(409).json({ error: 'Assign someone before closing this' });
    }
    issue.status = status;
    res.json(issue);
  }, 600);
});

app.listen(3000);
== lock src/style.css
body { font-family: system-ui, sans-serif; margin: 0; padding: 1rem; color: #1f2937; background: #fafaf8; }
main { max-width: 40rem; margin: 0 auto; }
form, .filters { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: end; margin-bottom: 1rem; }
label { display: grid; gap: 0.25rem; font-size: 0.875rem; }
input, select, button { font: inherit; min-height: 2.5rem; padding: 0 0.6rem; }
ul { list-style: none; padding: 0; }
li { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; padding: 0.6rem 0; border-bottom: 1px solid #e5e7eb; }
li span { flex: 1; min-width: 12rem; }
[aria-invalid="true"] { border: 2px solid #b42318; }
[role="alert"], #title-error { color: #b42318; margin: 0; width: 100%; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './style.css';
import App from './App.jsx';

const client = new QueryClient({
  defaultOptions: {
    queries: { retry: false, networkMode: 'always' },
    mutations: { networkMode: 'always' },
  },
});

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={client}>
    <BrowserRouter useTransitions={false}>
      <App />
    </BrowserRouter>
  </QueryClientProvider>
);
== solve src/useShortcuts.js
import { useEffect } from 'react';

export function useShortcuts(enabled, actions) {
  useEffect(() => {
    if (!enabled) return;

    function onKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target.closest('input, textarea, select')) return;
      const action = actions[event.key];
      if (!action) return;
      event.preventDefault();
      action();
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, actions]);
}
== solve src/App.jsx
import { useRef } from 'react';
import { useSearchParams } from 'react-router';
import IssueList from './IssueList.jsx';
import NewIssue from './NewIssue.jsx';
import { useLocalStorage } from './useLocalStorage.js';
import { useShortcuts } from './useShortcuts.js';

export default function App() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';
  const q = params.get('q') ?? '';

  const searchRef = useRef(null);
  const titleRef = useRef(null);
  const [shortcuts, setShortcuts] = useLocalStorage('shortcuts', true);
  useShortcuts(shortcuts, {
    '/': () => searchRef.current.focus(),
    n: () => titleRef.current.focus(),
  });

  function update(name, value) {
    setParams((old) => {
      const next = new URLSearchParams(old);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    }, { replace: true });
  }

  return (
    <main>
      <h1>Terminus</h1>
      <NewIssue titleRef={titleRef} />
      <div className="filters">
        <label>
          Search
          <input
            ref={searchRef}
            type="search"
            value={q}
            onChange={(e) => update('q', e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && update('q', '')}
          />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => update('status', e.target.value)}>
            <option value="">All</option>
            <option value="open">open</option>
            <option value="doing">doing</option>
            <option value="done">done</option>
          </select>
        </label>
        <label>
          <input type="checkbox" checked={shortcuts} onChange={(e) => setShortcuts(e.target.checked)} />
          Single-key shortcuts (/ to search, n for new)
        </label>
      </div>
      <IssueList status={status} q={q} />
    </main>
  );
}
== solve src/NewIssue.jsx
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createIssue } from './api.js';

const EMPTY = { title: '', priority: 'medium' };

export default function NewIssue({ titleRef }) {
  const [form, setForm] = useState(EMPTY);
  const client = useQueryClient();
  const add = useMutation({
    mutationFn: createIssue,
    onSuccess: () => {
      titleRef.current.focus();
      setForm(EMPTY);
      return client.invalidateQueries({ queryKey: ['issues'] });
    },
  });
  const titleError = add.error?.errors?.title;

  function submit(e) {
    e.preventDefault();
    add.mutate(form);
  }

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <form onSubmit={submit} aria-label="New issue">
      <label>
        Title
        <input
          ref={titleRef}
          name="title"
          value={form.title}
          onChange={set}
          aria-invalid={Boolean(titleError)}
          aria-describedby={titleError ? 'title-error' : undefined}
        />
      </label>
      <label>
        Priority
        <select name="priority" value={form.priority} onChange={set}>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
      </label>
      <button disabled={add.isPending}>Add issue</button>
      {titleError && <p id="title-error" role="alert">{titleError}</p>}
      {add.isError && !titleError && <p role="alert">{add.error.message}</p>}
      <p role="status">{add.isSuccess ? 'Issue added' : ''}</p>
    </form>
  );
}
== wrong src/useShortcuts.js | taking the keys even while someone is typing
import { useEffect } from 'react';

export function useShortcuts(enabled, actions) {
  useEffect(() => {
    if (!enabled) return;

    function onKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const action = actions[event.key];
      if (!action) return;
      event.preventDefault();
      action();
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, actions]);
}
== wrong src/useShortcuts.js | taking over combinations that belong to the browser
import { useEffect } from 'react';

export function useShortcuts(enabled, actions) {
  useEffect(() => {
    if (!enabled) return;

    function onKeyDown(event) {
      if (event.target.closest('input, textarea, select')) return;
      const action = actions[event.key];
      if (!action) return;
      event.preventDefault();
      action();
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, actions]);
}
== tests
const search = () => screen.getByLabelText('Search');
const title = () => screen.getByLabelText('Title');
test('slash goes to search and n to a new issue', async () => {
  await user.keyboard('/');
  expect(search()).toHaveFocus();
  expect(search()).toHaveValue('');
  await user.click(document.body);
  await user.keyboard('n');
  expect(title()).toHaveFocus();
  expect(title()).toHaveValue('');
});
test('typing in a field is left alone', async () => {
  await user.type(title(), 'n/a in exports');
  expect(title()).toHaveValue('n/a in exports');
});
test('browser shortcuts are left alone', async () => {
  await user.keyboard('{Control>}n{/Control}');
  expect(title()).not.toHaveFocus();
});
test('Escape empties the search', async () => {
  await user.type(search(), 'csv');
  await user.keyboard('{Escape}');
  expect(search()).toHaveValue('');
});
test('shortcuts can be turned off', async () => {
  await user.click(screen.getByRole('checkbox', { name: /single-key shortcuts/i }));
  await user.click(document.body);
  await user.keyboard('/');
  expect(search()).not.toHaveFocus();
  expect(Object.keys(localStorage).length).toBeGreaterThan(0);
});
test('after adding, you can type the next one', async () => {
  await user.type(title(), 'Printer jams on page two');
  await user.click(screen.getByRole('button', { name: 'Add issue' }));
  expect(await screen.findByText('Issue added')).toBeVisible();
  expect(title()).toHaveFocus();
});
== hint
One `keydown` listener on `window`, added in an effect. Return early for modifier keys and when `event.target.closest('input, textarea, select')` matches.
== hint
Pass a ref to `NewIssue` as an ordinary prop, `titleRef`, and call `titleRef.current.focus()` on success. Keep the status paragraph on the page and change only its text.
== why
People who use voice control can trigger single-letter shortcuts by speaking, which is why WCAG asks for a way to turn them off or change them.
@end

## When something goes wrong

A fault you didn't plan for shouldn't take the whole screen, and a removed row shouldn't lose the keyboard's place.

@pic A boundary around the list only
<svg viewBox="0 0 460 200">
  <rect class="box" x="10" y="10" width="440" height="180" rx="12"/>
  <rect class="main" x="30" y="28" width="400" height="34" rx="6"/>
  <text x="230" y="50">filters stay</text>
  <rect class="bad" x="30" y="74" width="400" height="60" rx="8"/>
  <text x="230" y="100">list: broke</text>
  <text class="soft" x="230" y="124">Reload the list</text>
  <rect class="good" x="30" y="144" width="400" height="34" rx="6"/>
  <text x="230" y="166">new issue form stays</text>
</svg>
== alt
Only the list area is replaced by the error message and a reload button. The filters and the form keep working.
@end

`.resetQueries()` throws away a cached answer and asks again, and `.querySelectorAll()` finds every matching element on the page. The boundary's `onReset` prop is how it tells its parent to reload.

@web react Nothing gets lost
**A crash in the list.** If the server sends something odd, drawing the list throws and the page goes blank. Put an error boundary around the list only, with a **Reload the list** button that fetches afresh.

**A row that leaves.** When a status change removes a row from a filtered list, focus moves to:

1. the status box now in its place, or
2. the one before it, or
3. an **Issues** heading that you'll add above the list

Unless the person has already moved elsewhere.
== file src/ErrorBoundary.jsx
// Catches errors thrown while its children render.
export default function ErrorBoundary({ children }) {
  return children;
}
== file src/IssueList.jsx
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getIssues } from './api.js';
import IssueRow from './IssueRow.jsx';

export default function IssueList({ status, q }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['issues', { status, q }],
    queryFn: ({ signal }) => getIssues({ status, q }, signal),
    placeholderData: keepPreviousData,
  });

  if (isPending) return <p role="status">Loading issues…</p>;
  if (isError) {
    return (
      <div role="alert">
        <p>We couldn't load the issues.</p>
        <button onClick={() => refetch()}>Try again</button>
      </div>
    );
  }
  if (data.length === 0) return <p>No issues match.</p>;
  return (
    <ul aria-label="Issues">
      {data.map((issue) => (
        <IssueRow key={issue.id} issue={issue} />
      ))}
    </ul>
  );
}
== file src/IssueRow.jsx
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateStatus } from './api.js';

export default function IssueRow({ issue }) {
  const client = useQueryClient();
  const change = useMutation({
    mutationFn: (status) => updateStatus(issue.id, status),
    onSuccess: () => client.invalidateQueries({ queryKey: ['issues'] }),
  });
  const status = change.isPending ? change.variables : issue.status;

  return (
    <li>
      <span>{issue.title}</span>
      <small>{issue.priority}</small>
      <select
        aria-label={`Status of ${issue.title}`}
        value={status}
        onChange={(e) => change.mutate(e.target.value)}
      >
        <option value="open">open</option>
        <option value="doing">doing</option>
        <option value="done">done</option>
      </select>
      {change.isError && <p role="alert">Not saved. {change.error.message}</p>}
    </li>
  );
}
== file src/App.jsx
import { useRef } from 'react';
import { useSearchParams } from 'react-router';
import IssueList from './IssueList.jsx';
import NewIssue from './NewIssue.jsx';
import { useLocalStorage } from './useLocalStorage.js';
import { useShortcuts } from './useShortcuts.js';

export default function App() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';
  const q = params.get('q') ?? '';

  const searchRef = useRef(null);
  const titleRef = useRef(null);
  const [shortcuts, setShortcuts] = useLocalStorage('shortcuts', true);
  useShortcuts(shortcuts, {
    '/': () => searchRef.current.focus(),
    n: () => titleRef.current.focus(),
  });

  function update(name, value) {
    setParams((old) => {
      const next = new URLSearchParams(old);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    }, { replace: true });
  }

  return (
    <main>
      <h1>Terminus</h1>
      <NewIssue titleRef={titleRef} />
      <div className="filters">
        <label>
          Search
          <input
            ref={searchRef}
            type="search"
            value={q}
            onChange={(e) => update('q', e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && update('q', '')}
          />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => update('status', e.target.value)}>
            <option value="">All</option>
            <option value="open">open</option>
            <option value="doing">doing</option>
            <option value="done">done</option>
          </select>
        </label>
        <label>
          <input type="checkbox" checked={shortcuts} onChange={(e) => setShortcuts(e.target.checked)} />
          Single-key shortcuts (/ to search, n for new)
        </label>
      </div>
      <IssueList status={status} q={q} />
    </main>
  );
}
== file src/NewIssue.jsx
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createIssue } from './api.js';

const EMPTY = { title: '', priority: 'medium' };

export default function NewIssue({ titleRef }) {
  const [form, setForm] = useState(EMPTY);
  const client = useQueryClient();
  const add = useMutation({
    mutationFn: createIssue,
    onSuccess: () => {
      titleRef.current.focus();
      setForm(EMPTY);
      return client.invalidateQueries({ queryKey: ['issues'] });
    },
  });
  const titleError = add.error?.errors?.title;

  function submit(e) {
    e.preventDefault();
    add.mutate(form);
  }

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <form onSubmit={submit} aria-label="New issue">
      <label>
        Title
        <input
          ref={titleRef}
          name="title"
          value={form.title}
          onChange={set}
          aria-invalid={Boolean(titleError)}
          aria-describedby={titleError ? 'title-error' : undefined}
        />
      </label>
      <label>
        Priority
        <select name="priority" value={form.priority} onChange={set}>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
      </label>
      <button disabled={add.isPending}>Add issue</button>
      {titleError && <p id="title-error" role="alert">{titleError}</p>}
      {add.isError && !titleError && <p role="alert">{add.error.message}</p>}
      <p role="status">{add.isSuccess ? 'Issue added' : ''}</p>
    </form>
  );
}
== file src/useShortcuts.js
import { useEffect } from 'react';

export function useShortcuts(enabled, actions) {
  useEffect(() => {
    if (!enabled) return;

    function onKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target.closest('input, textarea, select')) return;
      const action = actions[event.key];
      if (!action) return;
      event.preventDefault();
      action();
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, actions]);
}
== lock src/useLocalStorage.js
import { useEffect, useState } from 'react';

export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? initial : JSON.parse(saved);
    } catch {
      return initial;
    }
  });
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value]);
  return [value, setValue];
}
== lock src/api.js
async function read(res) {
  const data = await res.json();
  if (!res.ok) {
    throw Object.assign(new Error(data.error ?? 'Request failed'), { errors: data.errors });
  }
  return data;
}

const json = (method, body) => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

export const getIssues = ({ status, q }, signal) =>
  fetch(`/api/issues?${new URLSearchParams({ status, q })}`, { signal }).then(read);

export const createIssue = (issue) => fetch('/api/issues', json('POST', issue)).then(read);

export const updateStatus = (id, status) =>
  fetch(`/api/issues/${id}`, json('PATCH', { status })).then(read);
== lock server.js
import express from 'express';

const app = express();
app.use(express.json());

const issues = [
  { id: 1, title: 'Login button does nothing', priority: 'high', status: 'open', assignee: 'Noor' },
  { id: 2, title: 'Invoice shows the wrong date', priority: 'medium', status: 'doing', assignee: 'Theo' },
  { id: 3, title: 'Dark mode text is hard to read', priority: 'low', status: 'open', assignee: null },
  { id: 4, title: 'Export drops the last row', priority: 'medium', status: 'done', assignee: 'Noor' },
];

let broken = false;
app.post('/practice/break', (req, res) => {
  broken = req.body.on;
  res.json({ broken });
});

app.get('/api/issues', (req, res) => {
  if (broken) return res.json({ message: 'Down for maintenance' });
  const { status = '', q = '' } = req.query;
  res.json(issues.filter((i) =>
    (!status || i.status === status) && i.title.toLowerCase().includes(q.toLowerCase())
  ));
});

app.post('/api/issues', (req, res) => {
  const title = String(req.body.title ?? '').trim();
  const { priority } = req.body;
  const errors = {};
  if (title.length < 5) errors.title = 'Use at least 5 characters';
  else if (issues.some((i) => i.status !== 'done' && i.title.toLowerCase() === title.toLowerCase())) {
    errors.title = 'An open issue already has this title';
  }
  if (!['low', 'medium', 'high'].includes(priority)) errors.priority = 'Choose a priority';
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  setTimeout(() => {
    const issue = { id: issues.length + 1, title, priority, status: 'open', assignee: null };
    issues.push(issue);
    res.status(201).json(issue);
  }, 200);
});

app.patch('/api/issues/:id', (req, res) => {
  const issue = issues.find((i) => i.id === Number(req.params.id));
  if (!issue) return res.status(404).json({ error: 'No such issue' });
  const { status } = req.body;
  if (!['open', 'doing', 'done'].includes(status)) return res.status(400).json({ error: 'Unknown status' });

  setTimeout(() => {
    if (status === 'done' && !issue.assignee) {
      return res.status(409).json({ error: 'Assign someone before closing this' });
    }
    issue.status = status;
    res.json(issue);
  }, 600);
});

app.listen(3000);
== lock src/style.css
body { font-family: system-ui, sans-serif; margin: 0; padding: 1rem; color: #1f2937; background: #fafaf8; }
main { max-width: 40rem; margin: 0 auto; }
form, .filters { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: end; margin-bottom: 1rem; }
label { display: grid; gap: 0.25rem; font-size: 0.875rem; }
input, select, button { font: inherit; min-height: 2.5rem; padding: 0 0.6rem; }
ul { list-style: none; padding: 0; }
li { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; padding: 0.6rem 0; border-bottom: 1px solid #e5e7eb; }
li span { flex: 1; min-width: 12rem; }
[aria-invalid="true"] { border: 2px solid #b42318; }
[role="alert"], #title-error { color: #b42318; margin: 0; width: 100%; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './style.css';
import App from './App.jsx';

const client = new QueryClient({
  defaultOptions: {
    queries: { retry: false, networkMode: 'always' },
    mutations: { networkMode: 'always' },
  },
});

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={client}>
    <BrowserRouter useTransitions={false}>
      <App />
    </BrowserRouter>
  </QueryClientProvider>
);
== solve src/ErrorBoundary.jsx
import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  reset = () => {
    this.props.onReset();
    this.setState({ failed: false });
  };

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert">
        <p>The list couldn't be shown.</p>
        <button onClick={this.reset}>Reload the list</button>
      </div>
    );
  }
}
== solve src/App.jsx
import { useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import ErrorBoundary from './ErrorBoundary.jsx';
import { useSearchParams } from 'react-router';
import IssueList from './IssueList.jsx';
import NewIssue from './NewIssue.jsx';
import { useLocalStorage } from './useLocalStorage.js';
import { useShortcuts } from './useShortcuts.js';

export default function App() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';
  const q = params.get('q') ?? '';

  const searchRef = useRef(null);
  const titleRef = useRef(null);
  const headingRef = useRef(null);
  const client = useQueryClient();
  const [shortcuts, setShortcuts] = useLocalStorage('shortcuts', true);
  useShortcuts(shortcuts, {
    '/': () => searchRef.current.focus(),
    n: () => titleRef.current.focus(),
  });

  function update(name, value) {
    setParams((old) => {
      const next = new URLSearchParams(old);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    }, { replace: true });
  }

  return (
    <main>
      <h1>Terminus</h1>
      <NewIssue titleRef={titleRef} />
      <div className="filters">
        <label>
          Search
          <input
            ref={searchRef}
            type="search"
            value={q}
            onChange={(e) => update('q', e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && update('q', '')}
          />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => update('status', e.target.value)}>
            <option value="">All</option>
            <option value="open">open</option>
            <option value="doing">doing</option>
            <option value="done">done</option>
          </select>
        </label>
        <label>
          <input type="checkbox" checked={shortcuts} onChange={(e) => setShortcuts(e.target.checked)} />
          Single-key shortcuts (/ to search, n for new)
        </label>
      </div>
      <h2 ref={headingRef} tabIndex={-1}>Issues</h2>
      <ErrorBoundary onReset={() => client.resetQueries({ queryKey: ['issues'] })}>
        <IssueList status={status} q={q} headingRef={headingRef} />
      </ErrorBoundary>
    </main>
  );
}
== solve src/IssueList.jsx
import { useLayoutEffect, useRef } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getIssues } from './api.js';
import IssueRow from './IssueRow.jsx';

export default function IssueList({ status, q, headingRef }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['issues', { status, q }],
    queryFn: ({ signal }) => getIssues({ status, q }, signal),
    placeholderData: keepPreviousData,
  });

  const list = useRef(null);
  const lastFocused = useRef(null);

  useLayoutEffect(() => {
    const was = lastFocused.current;
    if (!was || !data || data.some((issue) => issue.id === was.id)) return;
    lastFocused.current = null;
    if (document.activeElement !== document.body) return;
    const boxes = list.current?.querySelectorAll('select') ?? [];
    (boxes[Math.min(was.index, boxes.length - 1)] ?? headingRef.current).focus();
  }, [data, headingRef]);

  if (isPending) return <p role="status">Loading issues…</p>;
  if (isError) {
    return (
      <div role="alert">
        <p>We couldn't load the issues.</p>
        <button onClick={() => refetch()}>Try again</button>
      </div>
    );
  }
  if (data.length === 0) return <p>No issues match.</p>;
  return (
    <ul aria-label="Issues" ref={list}>
      {data.map((issue, index) => (
        <IssueRow
          key={issue.id}
          issue={issue}
          onFocus={() => { lastFocused.current = { id: issue.id, index }; }}
        />
      ))}
    </ul>
  );
}
== solve src/IssueRow.jsx
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateStatus } from './api.js';

export default function IssueRow({ issue, onFocus }) {
  const client = useQueryClient();
  const change = useMutation({
    mutationFn: (status) => updateStatus(issue.id, status),
    onSuccess: () => client.invalidateQueries({ queryKey: ['issues'] }),
  });
  const status = change.isPending ? change.variables : issue.status;

  return (
    <li onFocus={onFocus}>
      <span>{issue.title}</span>
      <small>{issue.priority}</small>
      <select
        aria-label={`Status of ${issue.title}`}
        value={status}
        onChange={(e) => change.mutate(e.target.value)}
      >
        <option value="open">open</option>
        <option value="doing">doing</option>
        <option value="done">done</option>
      </select>
      {change.isError && <p role="alert">Not saved. {change.error.message}</p>}
    </li>
  );
}
== wrong src/App.jsx | one boundary around everything, so the form goes down with the list
import { useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import ErrorBoundary from './ErrorBoundary.jsx';
import { useSearchParams } from 'react-router';
import IssueList from './IssueList.jsx';
import NewIssue from './NewIssue.jsx';
import { useLocalStorage } from './useLocalStorage.js';
import { useShortcuts } from './useShortcuts.js';

export default function App() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';
  const q = params.get('q') ?? '';

  const searchRef = useRef(null);
  const titleRef = useRef(null);
  const headingRef = useRef(null);
  const client = useQueryClient();
  const [shortcuts, setShortcuts] = useLocalStorage('shortcuts', true);
  useShortcuts(shortcuts, {
    '/': () => searchRef.current.focus(),
    n: () => titleRef.current.focus(),
  });

  function update(name, value) {
    setParams((old) => {
      const next = new URLSearchParams(old);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    }, { replace: true });
  }

  return (
    <ErrorBoundary onReset={() => client.resetQueries({ queryKey: ['issues'] })}>
    <main>
      <h1>Terminus</h1>
      <NewIssue titleRef={titleRef} />
      <div className="filters">
        <label>
          Search
          <input
            ref={searchRef}
            type="search"
            value={q}
            onChange={(e) => update('q', e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && update('q', '')}
          />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => update('status', e.target.value)}>
            <option value="">All</option>
            <option value="open">open</option>
            <option value="doing">doing</option>
            <option value="done">done</option>
          </select>
        </label>
        <label>
          <input type="checkbox" checked={shortcuts} onChange={(e) => setShortcuts(e.target.checked)} />
          Single-key shortcuts (/ to search, n for new)
        </label>
      </div>
      <h2 ref={headingRef} tabIndex={-1}>Issues</h2>
        <IssueList status={status} q={q} headingRef={headingRef} />
    </main>
    </ErrorBoundary>
  );
}
== wrong src/App.jsx | trying again without clearing the cached bad answer
import { useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import ErrorBoundary from './ErrorBoundary.jsx';
import { useSearchParams } from 'react-router';
import IssueList from './IssueList.jsx';
import NewIssue from './NewIssue.jsx';
import { useLocalStorage } from './useLocalStorage.js';
import { useShortcuts } from './useShortcuts.js';

export default function App() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';
  const q = params.get('q') ?? '';

  const searchRef = useRef(null);
  const titleRef = useRef(null);
  const headingRef = useRef(null);
  const client = useQueryClient();
  const [shortcuts, setShortcuts] = useLocalStorage('shortcuts', true);
  useShortcuts(shortcuts, {
    '/': () => searchRef.current.focus(),
    n: () => titleRef.current.focus(),
  });

  function update(name, value) {
    setParams((old) => {
      const next = new URLSearchParams(old);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    }, { replace: true });
  }

  return (
    <main>
      <h1>Terminus</h1>
      <NewIssue titleRef={titleRef} />
      <div className="filters">
        <label>
          Search
          <input
            ref={searchRef}
            type="search"
            value={q}
            onChange={(e) => update('q', e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && update('q', '')}
          />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => update('status', e.target.value)}>
            <option value="">All</option>
            <option value="open">open</option>
            <option value="doing">doing</option>
            <option value="done">done</option>
          </select>
        </label>
        <label>
          <input type="checkbox" checked={shortcuts} onChange={(e) => setShortcuts(e.target.checked)} />
          Single-key shortcuts (/ to search, n for new)
        </label>
      </div>
      <h2 ref={headingRef} tabIndex={-1}>Issues</h2>
      <ErrorBoundary onReset={() => {}}>
        <IssueList status={status} q={q} headingRef={headingRef} />
      </ErrorBoundary>
    </main>
  );
}
== wrong src/IssueList.jsx | always jumping to the heading, away from the rows being worked on
import { useLayoutEffect, useRef } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getIssues } from './api.js';
import IssueRow from './IssueRow.jsx';

export default function IssueList({ status, q, headingRef }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['issues', { status, q }],
    queryFn: ({ signal }) => getIssues({ status, q }, signal),
    placeholderData: keepPreviousData,
  });

  const list = useRef(null);
  const lastFocused = useRef(null);

  useLayoutEffect(() => {
    const was = lastFocused.current;
    if (!was || !data || data.some((issue) => issue.id === was.id)) return;
    lastFocused.current = null;
    if (document.activeElement !== document.body) return;
    const boxes = list.current?.querySelectorAll('select') ?? [];
    headingRef.current.focus();
  }, [data, headingRef]);

  if (isPending) return <p role="status">Loading issues…</p>;
  if (isError) {
    return (
      <div role="alert">
        <p>We couldn't load the issues.</p>
        <button onClick={() => refetch()}>Try again</button>
      </div>
    );
  }
  if (data.length === 0) return <p>No issues match.</p>;
  return (
    <ul aria-label="Issues" ref={list}>
      {data.map((issue, index) => (
        <IssueRow
          key={issue.id}
          issue={issue}
          onFocus={() => { lastFocused.current = { id: issue.id, index }; }}
        />
      ))}
    </ul>
  );
}
== wrong src/IssueList.jsx | moving focus even when the person has gone to type somewhere else
import { useLayoutEffect, useRef } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getIssues } from './api.js';
import IssueRow from './IssueRow.jsx';

export default function IssueList({ status, q, headingRef }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['issues', { status, q }],
    queryFn: ({ signal }) => getIssues({ status, q }, signal),
    placeholderData: keepPreviousData,
  });

  const list = useRef(null);
  const lastFocused = useRef(null);

  useLayoutEffect(() => {
    const was = lastFocused.current;
    if (!was || !data || data.some((issue) => issue.id === was.id)) return;
    lastFocused.current = null;
    const boxes = list.current?.querySelectorAll('select') ?? [];
    (boxes[Math.min(was.index, boxes.length - 1)] ?? headingRef.current).focus();
  }, [data, headingRef]);

  if (isPending) return <p role="status">Loading issues…</p>;
  if (isError) {
    return (
      <div role="alert">
        <p>We couldn't load the issues.</p>
        <button onClick={() => refetch()}>Try again</button>
      </div>
    );
  }
  if (data.length === 0) return <p>No issues match.</p>;
  return (
    <ul aria-label="Issues" ref={list}>
      {data.map((issue, index) => (
        <IssueRow
          key={issue.id}
          issue={issue}
          onFocus={() => { lastFocused.current = { id: issue.id, index }; }}
        />
      ))}
    </ul>
  );
}
== tests
const box = (title) => screen.getByRole('combobox', { name: 'Status of ' + title });
const LOGIN = 'Login button does nothing', DARK = 'Dark mode text is hard to read', INVOICE = 'Invoice shows the wrong date';
const show = async (status, title) => {
  await user.selectOptions(screen.getByLabelText('Status'), status);
  await screen.findByText(title);
  await waitFor(() => expect(screen.queryByText('Export drops the last row')).toBeNull());
};
const change = async (title, status) => {
  box(title).focus();
  await user.selectOptions(box(title), status);
};
test('closing a row moves to the one that took its place', async () => {
  await screen.findByText(LOGIN);
  await show('open', LOGIN);
  await change(LOGIN, 'done');
  await waitFor(() => expect(screen.queryByText(LOGIN)).toBeNull());
  await waitFor(() => expect(box(DARK)).toHaveFocus());
});
test('when the last row leaves, focus moves to the one before', async () => {
  await screen.findByText(LOGIN);
  await show('open', LOGIN);
  await change(DARK, 'doing');
  await waitFor(() => expect(screen.queryByText(DARK)).toBeNull());
  await waitFor(() => expect(box(LOGIN)).toHaveFocus());
});
test('when the list empties, focus moves to the Issues heading', async () => {
  await screen.findByText(LOGIN);
  await show('doing', INVOICE);
  await waitFor(() => expect(screen.queryByText(LOGIN)).toBeNull());
  await change(INVOICE, 'done');
  await screen.findByText(/no issues match/i);
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Issues' })).toHaveFocus());
});
test('focus is left alone if you have already moved on', async () => {
  await screen.findByText(LOGIN);
  await show('open', LOGIN);
  await change(LOGIN, 'done');
  await user.click(screen.getByLabelText('Search'));
  await waitFor(() => expect(screen.queryByText(LOGIN)).toBeNull());
  await wait(100);
  expect(screen.getByLabelText('Search')).toHaveFocus();
});
test('a list that cannot be drawn leaves the rest of the page working', async () => {
  await screen.findByText(LOGIN);
  await api.post('/practice/break', { on: true });
  await user.selectOptions(screen.getByLabelText('Status'), 'open');
  expect(await screen.findByRole('button', { name: 'Reload the list' })).toBeVisible();
  expect(screen.getByLabelText('Title')).toBeVisible();
  expect(screen.getByLabelText('Search')).toBeVisible();
});
test('reloading brings the list back once the server recovers', async () => {
  await screen.findByText(LOGIN);
  await api.post('/practice/break', { on: true });
  await user.selectOptions(screen.getByLabelText('Status'), 'open');
  const reload = await screen.findByRole('button', { name: 'Reload the list' });
  await api.post('/practice/break', { on: false });
  await user.click(reload);
  expect(await screen.findByText(LOGIN)).toBeVisible();
});
== hint
The boundary is a class with `static getDerivedStateFromError`, as in the boundaries lesson. Wrap only `<IssueList />` in it.
== hint
Reloading has to forget the bad answer: `client.resetQueries({ queryKey: ['issues'] })`, then clear the boundary's own state.
== hint
For focus, remember in a ref the `id` and position of the last row that had it (`onFocus` on the `li` bubbles up from the select). After `data` changes, act only if that id is gone **and** `document.activeElement` is the body.
== why
A boundary covers faults nobody planned for, and it's placed so that someone can still file an issue about the list being broken. The focus rule runs after React has removed the row, which is why it lives in a layout effect that watches the data.
@end

@ask
? What would this need before a real team used it?
Sign-in, permissions checked on the server, lasting storage for the data, paging for long lists, and some handling for two people editing one issue.
? How do I put it online?
The React part builds to static files. The API needs somewhere that runs Node, and a data store that outlives a restart. The array in `server.js` forgets everything.
? What should I write about it in a portfolio?
One or two decisions and what each one cost, such as why filters live in the address. That gives an interviewer something to ask about.
@end

@card Where should a view's filters live, and why? :: In the address, so people can reload, go back and share them.
@card What's the simplest optimistic update with TanStack Query? :: While pending, show <code>mutation.variables</code>. If it fails, the real data shows again by itself.
@card What must single-key shortcuts respect? :: Typing in fields, modifier keys, and a way to turn them off or remap them.
