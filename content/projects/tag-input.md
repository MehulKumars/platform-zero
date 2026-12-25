---
kind: challenge
title: Tag input
pitch: Type, press Enter or a comma, and get tidy tags with no duplicates that everyone can hear being added.
line: react
kit: react
level: 2
hours: 0.5
skills: keyboard events, forms, live regions
needs: react/forms
stretch: Pasting "a, b, c" adds three tags; Suggest tags that already exist on the site
---
"Volunteers tag our recipes in one long text box, and we've got soup, Soup and soup with a space," says Harpreet, who edits a community cookbook. "Make each tag its own thing, and don't let them double up."

@start
== file src/TagInput.jsx
export default function TagInput({ tags, onChange }) {
  return (
    <label>
      Add a tag <input />
    </label>
  );
}
== file src/App.jsx
import { useState } from 'react';
import TagInput from './TagInput.jsx';

export default function App() {
  const [tags, setTags] = useState(['soup']);
  const [published, setPublished] = useState(false);

  return (
    <main>
      <h1>Leek and potato</h1>
      <form onSubmit={(e) => { e.preventDefault(); setPublished(true); }}>
        <TagInput tags={tags} onChange={setTags} />
        <p><button>Publish</button></p>
      </form>
      {published && <p>Published with {tags.length} tags.</p>}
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
.tags { display: flex; flex-wrap: wrap; gap: 0.5rem; padding: 0; list-style: none; }
.tags li { display: flex; align-items: center; gap: 0.25rem; padding: 0.1rem 0.25rem 0.1rem 0.75rem; background: #e6efec; border-radius: 999px; }
.tags button { min-width: 1.75rem; min-height: 1.75rem; padding: 0; background: none; border: 0; border-radius: 999px; }
label input { margin-left: 0.5rem; }
.said { min-height: 1.5rem; color: #52606d; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
@end

@milestone Tags that behave
- The box keeps the label `Add a tag`. The tags sit in a list named `Tags`, each with a button named `Remove` and the tag, such as `Remove soup`.
- Enter or a comma adds what's typed, with the spaces at both ends trimmed, and clears the box. Nothing is added for a blank.
- The same tag in other capitals is a duplicate. It isn't added.
- Backspace in an **empty** box removes the last tag.
- Enter in the box never publishes the recipe.
- A `role="status"` line, always on the page, says `Added leek`, `Removed leek` or `Soup is already added` (with what was typed).
- After removing a tag with its button, focus goes to the box.
== tests
const box = () => screen.getByLabelText('Add a tag');
const tags = () => within(screen.getByRole('list', { name: 'Tags' })).queryAllByRole('listitem');
const has = (tag) => screen.queryByRole('button', { name: 'Remove ' + tag }) !== null;
const status = () => screen.getByRole('status');
test('Enter and comma both add a trimmed tag and clear the box', async () => {
  await user.type(box(), '  leek {Enter}');
  expect(has('leek')).toBe(true);
  expect(box()).toHaveValue('');
  await user.type(box(), 'winter,');
  expect(has('winter')).toBe(true);
  expect(box()).toHaveValue('');
  expect(tags()).toHaveLength(3);
});
test('blanks and duplicates are not added', async () => {
  await user.type(box(), '   {Enter},');
  expect(tags()).toHaveLength(1);
  await user.clear(box());
  await user.type(box(), 'Soup{Enter}');
  expect(tags()).toHaveLength(1);
  expect(status()).toHaveTextContent('Soup is already added');
});
test('Backspace edits text first, and removes a tag only when the box is empty', async () => {
  await user.type(box(), 'leek{Enter}ab{Backspace}{Backspace}');
  expect(tags()).toHaveLength(2);
  await user.type(box(), '{Backspace}');
  expect(tags()).toHaveLength(1);
  expect(has('soup')).toBe(true);
  expect(status()).toHaveTextContent('Removed leek');
});
test('the remove button removes that tag and returns to the box', async () => {
  await user.type(box(), 'leek{Enter}');
  await user.click(screen.getByRole('button', { name: 'Remove soup' }));
  expect(has('soup')).toBe(false);
  expect(has('leek')).toBe(true);
  expect(box()).toHaveFocus();
  expect(status()).toHaveTextContent('Removed soup');
});
test('each change is announced', async () => {
  expect(status()).toBeInTheDocument();
  await user.type(box(), 'leek{Enter}');
  expect(status()).toHaveTextContent('Added leek');
});
test('Enter in the box does not publish, the button does', async () => {
  await user.type(box(), 'leek{Enter}{Enter}');
  expect(screen.queryByText(/^Published/)).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Publish' }));
  expect(screen.getByText('Published with 2 tags.')).toBeVisible();
});
== hint
Keep the text being typed in state. In `onKeyDown`, handle `Enter`, `,` and `Backspace`, and call `preventDefault()` for the first two.
== hint
Compare with `tag.toLowerCase() === text.toLowerCase()` after trimming.
== hint
Buttons inside a form submit it unless they say `type="button"`. A `ref` on the input lets the remove button send focus back.
== solve src/TagInput.jsx
import { useRef, useState } from 'react';

export default function TagInput({ tags, onChange }) {
  const [text, setText] = useState('');
  const [said, setSaid] = useState('');
  const input = useRef(null);

  function add() {
    const tag = text.trim();
    setText('');
    if (!tag) return;
    if (tags.some((t) => t.toLowerCase() === tag.toLowerCase())) {
      setSaid(`${tag} is already added`);
      return;
    }
    onChange([...tags, tag]);
    setSaid(`Added ${tag}`);
  }

  function remove(tag) {
    onChange(tags.filter((t) => t !== tag));
    setSaid(`Removed ${tag}`);
  }

  function onKeyDown(event) {
    if (event.nativeEvent.isComposing) return; // Enter is still choosing a character
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      add();
    } else if (event.key === 'Backspace' && text === '' && tags.length) {
      remove(tags[tags.length - 1]);
    }
  }

  return (
    <>
      <ul className="tags" aria-label="Tags">
        {tags.map((tag) => (
          <li key={tag}>
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => { remove(tag); input.current.focus(); }}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <label>
        Add a tag{' '}
        <input ref={input} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown} />
      </label>
      <p role="status" className="said">{said}</p>
    </>
  );
}
== wrong src/TagInput.jsx | comparing tags exactly, so soup and Soup both get in
import { useRef, useState } from 'react';

export default function TagInput({ tags, onChange }) {
  const [text, setText] = useState('');
  const [said, setSaid] = useState('');
  const input = useRef(null);
  const add = () => {
    const tag = text.trim();
    setText('');
    if (!tag) return;
    if (tags.includes(tag)) return setSaid(`${tag} is already added`);
    onChange([...tags, tag]);
    setSaid(`Added ${tag}`);
  };
  const remove = (tag) => { onChange(tags.filter((t) => t !== tag)); setSaid(`Removed ${tag}`); };
  return (
    <>
      <ul aria-label="Tags">{tags.map((tag) => <li key={tag}>{tag}<button type="button" aria-label={`Remove ${tag}`} onClick={() => { remove(tag); input.current.focus(); }}>×</button></li>)}</ul>
      <label>Add a tag <input ref={input} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); }
        else if (e.key === 'Backspace' && !text && tags.length) remove(tags.at(-1));
      }} /></label>
      <p role="status">{said}</p>
    </>
  );
}
== wrong src/TagInput.jsx | letting Enter fall through to the form when the box is empty
import { useRef, useState } from 'react';

export default function TagInput({ tags, onChange }) {
  const [text, setText] = useState('');
  const [said, setSaid] = useState('');
  const input = useRef(null);
  const add = () => {
    const tag = text.trim();
    setText('');
    if (tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return setSaid(`${tag} is already added`);
    onChange([...tags, tag]);
    setSaid(`Added ${tag}`);
  };
  const remove = (tag) => { onChange(tags.filter((t) => t !== tag)); setSaid(`Removed ${tag}`); };
  return (
    <>
      <ul aria-label="Tags">{tags.map((tag) => <li key={tag}>{tag}<button type="button" aria-label={`Remove ${tag}`} onClick={() => { remove(tag); input.current.focus(); }}>×</button></li>)}</ul>
      <label>Add a tag <input ref={input} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ',') && text.trim()) { e.preventDefault(); add(); }
        else if (e.key === 'Backspace' && !text && tags.length) remove(tags.at(-1));
      }} /></label>
      <p role="status">{said}</p>
    </>
  );
}
== why
The interviewer tries the edges: a blank, a repeat, Backspace in the middle of a word, Enter on an empty box. They also listen for the change, because a tag appearing on screen says nothing to someone who can't see it. Checking `e.nativeEvent.isComposing` is a good thing to mention: people typing Japanese or Chinese press Enter to pick a word, and that shouldn't add a tag.
@end
