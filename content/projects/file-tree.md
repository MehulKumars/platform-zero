---
kind: challenge
title: File tree
pitch: Folders inside folders, drawn from data, with counts that stay right at any depth.
line: react
kit: react
level: 2
hours: 1
skills: recursion, state placement, keyboard, accessibility
needs: react/lists, react/sharing-state
stretch: Add "expand all" and "collapse all"; How would you keep it fast with 50,000 files?
---
"I hand clients a folder of drawings and they can't find anything," says Ines, an architect. "Show the folders on a page, closed until someone opens them, with how many files are inside each one."

@start
== file src/FileTree.jsx
export default function FileTree({ items }) {
  return (
    <ul>
      {items.map((item) => <li key={item.name}>{item.name}</li>)}
    </ul>
  );
}
== file src/App.jsx
import FileTree from './FileTree.jsx';
import { files } from './files.js';

export default function App() {
  return (
    <main>
      <h1>Harbour House drawings</h1>
      <FileTree items={files} />
    </main>
  );
}
== lock src/files.js
// A folder has "children", a file doesn't. Names can repeat in different folders.
export const files = [
  {
    name: 'plans',
    children: [
      { name: 'ground', children: [{ name: 'kitchen.pdf' }, { name: 'hall.pdf' }] },
      { name: 'roof.pdf' },
    ],
  },
  { name: 'photos', children: [{ name: 'front.jpg' }] },
  { name: 'drafts', children: [] },
  { name: 'readme.txt' },
];
== file src/style.css
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; background: #f6f5f2; }
main { max-width: 28rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { margin-top: 0; font-size: 1.4rem; }
ul, ol { padding-left: 1.25rem; }
button, input, select { font: inherit; color: inherit; }
button { padding: 0.35rem 0.75rem; background: #fff; border: 1px solid #7b8794; border-radius: 8px; cursor: pointer; }
input, select { padding: 0.45rem 0.65rem; background: #fff; border: 1px solid #7b8794; border-radius: 8px; }
:focus-visible { outline: 3px solid #1c6dd0; outline-offset: 2px; }
li { margin: 2px 0; }
ul { list-style: none; }
ul ul { margin-left: 0.6rem; border-left: 1px solid #d8dde3; }
.folder { border: 0; background: none; font-weight: 600; }
.folder::before { content: "▸ " / ""; }
.folder[aria-expanded="true"]::before { content: "▾ " / ""; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
@end

@milestone Build the tree
Draw the whole structure, however deep it goes.

- Each folder is a button with `aria-expanded`, labelled with its name and the number of files inside it **at any depth**: `plans (3 files)`, `photos (1 file)`, `drafts (0 files)`.
- Every folder starts closed, and a closed folder hides what's inside.
- A click, Enter or Space toggles a folder. On a focused folder, → opens it and ← closes it.
- Closing a folder and opening it again shows its subfolders as you left them.
- Files are plain list items, not buttons.
== tests
const folder = (name) => screen.getByRole('button', { name: new RegExp('^' + name + '\\s*\\(') });
const shown = (text) => screen.queryByText(text)?.checkVisibility() ?? false;
test('each folder says how many files are inside', async () => {
  expect(folder('plans')).toHaveAccessibleName('plans (3 files)');
  expect(folder('photos')).toHaveAccessibleName('photos (1 file)');
  expect(folder('drafts')).toHaveAccessibleName('drafts (0 files)');
  await user.click(folder('plans'));
  expect(folder('ground')).toHaveAccessibleName('ground (2 files)');
});
test('folders start closed and open on click', async () => {
  expect(folder('plans')).toHaveAttribute('aria-expanded', 'false');
  expect(shown('roof.pdf')).toBe(false);
  expect(shown('readme.txt')).toBe(true);
  await user.click(folder('plans'));
  expect(folder('plans')).toHaveAttribute('aria-expanded', 'true');
  expect(shown('roof.pdf')).toBe(true);
  expect(shown('kitchen.pdf')).toBe(false);
  await user.click(folder('ground'));
  expect(shown('kitchen.pdf')).toBe(true);
  await user.click(folder('plans'));
  expect(shown('roof.pdf')).toBe(false);
});
test('subfolders are as you left them when a folder reopens', async () => {
  await user.click(folder('plans'));
  await user.click(folder('ground'));
  await user.click(folder('plans'));
  await user.click(folder('plans'));
  expect(folder('ground')).toHaveAttribute('aria-expanded', 'true');
  expect(shown('hall.pdf')).toBe(true);
});
test('the keyboard opens and closes folders', async () => {
  folder('plans').focus();
  await user.keyboard('{ArrowRight}{ArrowRight}');
  expect(folder('plans')).toHaveAttribute('aria-expanded', 'true');
  await user.keyboard('{ArrowLeft}{ArrowLeft}');
  expect(folder('plans')).toHaveAttribute('aria-expanded', 'false');
  await user.keyboard('{Enter}');
  expect(shown('roof.pdf')).toBe(true);
  await user.keyboard(' ');
  expect(shown('roof.pdf')).toBe(false);
});
test('the nesting shows in the page, as lists inside lists', async () => {
  await user.click(folder('plans'));
  await user.click(folder('ground'));
  const hall = screen.getByText('hall.pdf').closest('li');
  expect(hall.parentElement.closest('li').contains(folder('ground'))).toBe(true);
});
== hint
Write a `count(item)` that returns 1 for a file, and for a folder adds up `count` of each child.
== hint
A component may render itself. `Folder` shows its button and, when open, a `FileTree` of its children.
== hint
To remember subfolders, keep the open ones in `FileTree`'s top level (a `Set` of paths like `plans/ground`), or hide closed lists with `hidden` so they're never thrown away.
== solve src/FileTree.jsx
import { useState } from 'react';

const count = (item) => (item.children ? item.children.reduce((n, child) => n + count(child), 0) : 1);

function Level({ items, parent, open, setFolder }) {
  return (
    <ul>
      {items.map((item) => {
        const path = `${parent}/${item.name}`;
        if (!item.children) return <li key={path}>{item.name}</li>;
        const isOpen = open.has(path);
        const files = count(item);
        return (
          <li key={path}>
            <button
              type="button"
              className="folder"
              aria-expanded={isOpen}
              onClick={() => setFolder(path, !isOpen)}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
                event.preventDefault();
                setFolder(path, event.key === 'ArrowRight');
              }}
            >
              {item.name} ({files} {files === 1 ? 'file' : 'files'})
            </button>
            {isOpen && <Level items={item.children} parent={path} open={open} setFolder={setFolder} />}
          </li>
        );
      })}
    </ul>
  );
}

export default function FileTree({ items }) {
  const [open, setOpen] = useState(() => new Set());

  function setFolder(path, shouldOpen) {
    setOpen((previous) => {
      const next = new Set(previous);
      if (shouldOpen) next.add(path);
      else next.delete(path);
      return next;
    });
  }

  return <Level items={items} parent="" open={open} setFolder={setFolder} />;
}
== wrong src/FileTree.jsx | counting only what sits directly in the folder
import { useState } from 'react';

function Folder({ item }) {
  const [open, setOpen] = useState(false);
  const files = item.children.length;
  return (
    <li>
      <button type="button" className="folder" aria-expanded={open} onClick={() => setOpen(!open)}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') setOpen(true); if (e.key === 'ArrowLeft') setOpen(false); }}>
        {item.name} ({files} {files === 1 ? 'file' : 'files'})
      </button>
      <div hidden={!open}><FileTree items={item.children} /></div>
    </li>
  );
}

export default function FileTree({ items }) {
  return <ul>{items.map((item) => (item.children ? <Folder key={item.name} item={item} /> : <li key={item.name}>{item.name}</li>))}</ul>;
}
== wrong src/FileTree.jsx | keeping open state inside each folder and removing the children, so it's forgotten
import { useState } from 'react';

const count = (item) => (item.children ? item.children.reduce((n, c) => n + count(c), 0) : 1);

function Folder({ item }) {
  const [open, setOpen] = useState(false);
  const files = count(item);
  return (
    <li>
      <button type="button" className="folder" aria-expanded={open} onClick={() => setOpen(!open)}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') setOpen(true); if (e.key === 'ArrowLeft') setOpen(false); }}>
        {item.name} ({files} {files === 1 ? 'file' : 'files'})
      </button>
      {open && <FileTree items={item.children} />}
    </li>
  );
}

export default function FileTree({ items }) {
  return <ul>{items.map((item) => (item.children ? <Folder key={item.name} item={item} /> : <li key={item.name}>{item.name}</li>))}</ul>;
}
== why
The interviewer is checking that recursion is comfortable, for drawing and for counting, and that you can say where the open state lives and why. State inside a folder dies when the folder is removed from the page. Lifting it, keyed by path because names repeat, fixes that and makes "expand all" a small change.
@end
