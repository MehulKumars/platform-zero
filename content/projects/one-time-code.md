---
kind: challenge
title: One-time code boxes
pitch: Six boxes that behave like one field, for typing, pasting and the phone's own autofill.
line: react
kit: react
level: 2
hours: 1
skills: focus, controlled inputs, events
needs: react/forms, react/refs
stretch: Let the left and right arrows move between boxes; Make the case for one input drawn as six boxes, and say what you would gain and lose
---
Tariq works on the sign-in screen for a bike hire app. "Riders get a six digit code by text, usually while standing next to the bike in the rain. If they have to tap each box, or pasting only fills one, they give up."

@start
== file src/CodeInput.jsx
export default function CodeInput({ onChange }) {
  return (
    <input aria-label="Code" onChange={(e) => onChange(e.target.value)} />
  );
}
== file src/App.jsx
import { useState } from 'react';
import CodeInput from './CodeInput.jsx';

export default function App() {
  const [code, setCode] = useState('');

  return (
    <main>
      <h1>Unlock your bike</h1>
      <CodeInput onChange={setCode} />
      <p role="status">{code.length === 6 ? `Code entered: ${code}` : ''}</p>
    </main>
  );
}
== file src/style.css
body { font-family: system-ui, sans-serif; color: #1f2933; background: #fbfaf8; line-height: 1.5; margin: 0; }
main { max-width: 24rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { font-size: 1.5rem; }
fieldset { border: 0; margin: 0; padding: 0; }
legend { font-weight: 600; margin-bottom: 0.5rem; padding: 0; }
.boxes { display: grid; grid-template-columns: repeat(6, minmax(0, 3rem)); gap: 0.5rem; }
.boxes input { min-width: 0; height: 3.5rem; padding: 0; text-align: center; font: 600 1.5rem system-ui, sans-serif; color: inherit; border: 1px solid #7b8794; border-radius: 0.5rem; background: #fff; }
.boxes input:focus-visible { outline: 3px solid #2f6bb8; outline-offset: 1px; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
@end

@milestone Make six boxes act as one
`CodeInput` shows six text boxes and calls `onChange` with the digits so far, joined into one string.

- The boxes are one group named **Verification code**. Each is named **Digit 1** to **Digit 6** and asks for the number keypad with `inputMode="numeric"`.
- Only digits are accepted. Each box shows at most one.
- Typing a digit moves to the next box. Typing in a filled box replaces its digit.
- Backspace in a filled box empties it and stays there. In an empty box it moves back and empties that one.
- Pasting a code into any box fills from the first box. Spaces and dashes in it are ignored.
- The first box has `autocomplete="one-time-code"`. A phone may then put all six digits into it at once, and they should spread across the boxes.
== tests
const box = (n) => screen.getByRole('textbox', { name: `Digit ${n}` });
const values = () => [1, 2, 3, 4, 5, 6].map((n) => box(n).value);
const is = (s) => waitFor(() => expect(values()).toEqual(Array.from({ length: 6 }, (_, i) => s[i]?.trim() ?? '')));
const done = (code) => expect(screen.getByRole('status')).toHaveTextContent(`Code entered: ${code}`);
test('one named group of six number boxes', () => {
  const group = screen.getByRole('group', { name: 'Verification code' });
  expect(within(group).getAllByRole('textbox')).toHaveLength(6);
  for (let n = 1; n <= 6; n++) expect(box(n)).toHaveAttribute('inputmode', 'numeric');
  expect(box(1)).toHaveAttribute('autocomplete', 'one-time-code');
});
test('typing moves along and reports the code', async () => {
  await user.click(box(1));
  await user.keyboard('40');
  expect(box(3)).toHaveFocus();
  await user.keyboard('7215');
  await is('407215');
  done('407215');
});
test('letters are ignored', async () => {
  await user.click(box(1));
  await user.keyboard('a');
  expect(box(1)).toHaveValue('');
  expect(box(1)).toHaveFocus();
  await user.keyboard('1x2');
  await is('12');
});
test('Backspace in an empty box moves back and empties that one', async () => {
  await user.click(box(1));
  await user.keyboard('123');
  await user.keyboard('{Backspace}');
  expect(box(3)).toHaveFocus();
  await is('12');
  await user.keyboard('{Backspace}');
  expect(box(2)).toHaveFocus();
  await is('1');
});
test('Backspace in a filled box empties it and stays', async () => {
  await user.click(box(1));
  await user.keyboard('123456');
  expect(box(6)).toHaveFocus();
  await user.keyboard('{Backspace}');
  expect(box(6)).toHaveFocus();
  await is('12345');
});
test('a wrong digit can be replaced', async () => {
  await user.click(box(1));
  await user.keyboard('123456');
  await user.click(box(2));
  await user.keyboard('{Backspace}9');
  await is('193456');
  done('193456');
  expect(box(3)).toHaveFocus();
  await user.click(box(5));
  await user.keyboard('0');
  await is('193406');
  expect(box(6)).toHaveFocus();
});
test('pasting into any box fills all six', async () => {
  await user.click(box(3));
  await user.paste('9 03-114');
  await is('903114');
  done('903114');
});
test('a code filled in by the phone spreads across the boxes', async () => {
  fireEvent.input(box(1), { target: { value: '558201' } });
  await is('558201');
  done('558201');
});
== hint
Keep an array of six strings in state, and a ref holding the six input elements so you can call `focus()` on them.
== hint
Write one function that puts a string of digits into the array, starting at a given box. Typing, pasting and autofill can all use it. Leave `maxLength` off, or autofill is cut to one digit.
== hint
Handle Backspace in `onKeyDown` only when the box is empty. In `onPaste`, call `preventDefault()`, strip with `.replace(/\D/g, '')`, and fill from box 0. When a filled box receives a second character, keep the new one.
== solve src/CodeInput.jsx
import { useRef, useState } from 'react';

const blank = ['', '', '', '', '', ''];

export default function CodeInput({ onChange }) {
  const [digits, setDigits] = useState(blank);
  const boxes = useRef([]);

  function save(next) {
    setDigits(next);
    onChange(next.join(''));
  }

  function fill(from, text) {
    const next = [...digits];
    const taken = text.slice(0, 6 - from);
    [...taken].forEach((digit, i) => { next[from + i] = digit; });
    save(next);
    boxes.current[Math.min(from + taken.length, 5)].focus();
  }

  function clear(at) {
    const next = [...digits];
    next[at] = '';
    save(next);
  }

  function typed(at, value) {
    let text = value.replace(/\D/g, '');
    const old = digits[at];
    if (!value) return clear(at);
    if (!text || (old && text === old && value !== old)) return; // a letter was typed
    if (old && text.length === 2) text = text.replace(old, '');
    fill(at, text);
  }

  function keyDown(at, event) {
    if (event.key !== 'Backspace' || digits[at] || at === 0) return;
    event.preventDefault();
    clear(at - 1);
    boxes.current[at - 1].focus();
  }

  function paste(event) {
    event.preventDefault();
    const text = event.clipboardData.getData('text').replace(/\D/g, '');
    if (text) fill(0, text);
  }

  return (
    <fieldset>
      <legend>Verification code</legend>
      <div className="boxes">
        {digits.map((digit, i) => (
          <input
            key={i}
            ref={(el) => { boxes.current[i] = el; }}
            aria-label={`Digit ${i + 1}`}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            value={digit}
            onChange={(e) => typed(i, e.target.value)}
            onKeyDown={(e) => keyDown(i, e)}
            onPaste={paste}
            onFocus={(e) => e.target.select()}
          />
        ))}
      </div>
    </fieldset>
  );
}
== wrong src/CodeInput.jsx | putting maxLength={1} on every box, so a paste or autofill keeps only one digit
import { useRef, useState } from 'react';

export default function CodeInput({ onChange }) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const boxes = useRef([]);
  function set(i, d) {
    const next = [...digits];
    next[i] = d;
    setDigits(next);
    onChange(next.join(''));
  }
  return (
    <fieldset>
      <legend>Verification code</legend>
      {digits.map((digit, i) => (
        <input key={i} ref={(el) => { boxes.current[i] = el; }} aria-label={`Digit ${i + 1}`} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={1} value={digit}
          onChange={(e) => { const d = e.target.value.replace(/\D/g, ''); set(i, d); if (d && i < 5) boxes.current[i + 1].focus(); }}
          onKeyDown={(e) => { if (e.key === 'Backspace' && !digit && i > 0) { e.preventDefault(); set(i - 1, ''); boxes.current[i - 1].focus(); } }} />
      ))}
    </fieldset>
  );
}
== wrong src/CodeInput.jsx | jumping back on every Backspace, so one press both deletes and moves
import { useRef, useState } from 'react';

export default function CodeInput({ onChange }) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const boxes = useRef([]);
  function save(next) { setDigits(next); onChange(next.join('')); }
  function fill(from, text) {
    const next = [...digits];
    [...text.slice(0, 6 - from)].forEach((d, i) => { next[from + i] = d; });
    save(next);
    boxes.current[Math.min(from + text.length, 5)].focus();
  }
  return (
    <fieldset>
      <legend>Verification code</legend>
      {digits.map((digit, i) => (
        <input key={i} ref={(el) => { boxes.current[i] = el; }} aria-label={`Digit ${i + 1}`} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} value={digit}
          onChange={(e) => { let t = e.target.value.replace(/\D/g, ''); if (digit && t.length === 2) t = t.replace(digit, ''); if (t) fill(i, t); }}
          onPaste={(e) => { e.preventDefault(); fill(0, e.clipboardData.getData('text').replace(/\D/g, '')); }}
          onKeyDown={(e) => { if (e.key !== 'Backspace') return; e.preventDefault(); const next = [...digits]; next[i] = ''; save(next); if (i > 0) boxes.current[i - 1].focus(); }} />
      ))}
    </fieldset>
  );
}
== why
Interviewers like this one because the happy path takes ten minutes and the rest of the hour is edges. They try paste first. Then they ask how the code arrives on a phone, and whether your boxes survive autofill. A good answer has one array as the truth and one function that writes into it, whatever the source. A very good one says that a single `<input>` would get most of this from the browser, and explains why the team might still want six boxes.
@end
