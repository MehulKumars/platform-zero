---
title: Design systems
goal: Turn repeated decisions into tokens and components that a team can find, use and change in one place.
min: 16
needs: ux/colour, ux/states
---
@inspect One product, five minds
A clinic's page, built by different people in different weeks. Click the things that should match and don't.
== html
<main>
  <h3>Your appointment</h3>
  <p>Tuesday 14 May, 10:20, Dr Okafor</p>
  <div class="row"><button class="one">Reschedule</button> <button class="two">CANCEL VISIT</button></div>
  <h3 class="other">Your documents</h3>
  <div class="row"><button class="three">Upload</button> <a class="four">Download all</a></div>
</main>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; }
main { padding: 18px; max-width: 24rem; }
h3 { margin: 0 0 4px; font-size: 19px; }
p { margin: 0 0 10px; }
.row { display: flex; gap: 10px; align-items: center; margin-bottom: 16px; }
button { font: inherit; cursor: pointer; }
.one { background: #1f5fbf; color: white; border: 0; border-radius: 8px; padding: 10px 16px; }
.two { background: white; color: #c0392b; border: 2px solid #c0392b; border-radius: 0; padding: 6px 10px; }
.other { font: 600 14px/1.4 Georgia, serif; }
.three { background: #2a72d4; color: white; border: 0; border-radius: 999px; padding: 7px 22px; }
.four { color: #0b7d70; text-decoration: underline; }
== issues
.two :: A button from another family | Square corners, capitals and its own size. Someone will ask if it's a different kind of action.
.three :: Almost the same blue | #2a72d4 beside #1f5fbf, and a pill shape. Nobody chose this difference.
.other :: A heading that isn't like its sibling | Two headings of the same rank should look the same.
.four :: A third colour for something you can press | If teal also means "press me", colour stops telling people anything.
== why
Each choice was small and reasonable on the day. A **design system** is the shared set of answers, so the next person doesn't have to invent one.
@end

## Tokens

A **design token** is a named design decision: `--colour-action: #1f5fbf`. Good systems use two layers. **Primitive** tokens list the raw values (`--blue-600`). **Semantic** tokens name the job (`--colour-action`) and point at a primitive. Components use only the semantic ones.

@sort Which names will still make sense after a rebrand and a dark theme?
== buckets
Says the job
Says the value
== items
1 --colour-danger-text | Still true if the red changes.
2 --light-grey | In a dark theme it holds a dark colour.
1 --space-between-fields | Says where it's used.
2 --blue-button | Wrong on the day the button turns green.
1 --colour-surface | The background of cards, whatever it is.
2 --size-14px | The name and the value will disagree after the first change.
== why
Value names are fine in the primitive layer. Components should ask for a job.
@end

@web html Move to tokens, then switch the lights off
The colours are written into each rule. At `:root`, add `--colour-surface`, `--colour-text`, `--colour-action` and `--colour-on-action`, and use them in the rules. Then add a `[data-theme="dark"]` block that changes **only** tokens. The tests will set that attribute on the page.
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; margin: 0; padding: 24px; min-height: 100vh; background: #ffffff; color: #1f2933; }
a { color: #1f5fbf; }
button {
  font: inherit;
  padding: 10px 18px;
  border: 0;
  border-radius: 8px;
  background: #1f5fbf;
  color: #ffffff;
}
== lock index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <h1>Your appointment</h1>
  <p>Tuesday at 10:20. <a href="#map">How to find us</a></p>
  <button>Reschedule</button>
</body>
</html>
== solve style.css
:root {
  --blue-600: #1f5fbf;
  --blue-300: #8ab8f5;
  --colour-surface: #ffffff;
  --colour-text: #1f2933;
  --colour-action: var(--blue-600);
  --colour-on-action: #ffffff;
}
[data-theme="dark"] {
  --colour-surface: #16181d;
  --colour-text: #e3e6ea;
  --colour-action: var(--blue-300);
  --colour-on-action: #0f1a2b;
}
body { font: 16px/1.5 system-ui, sans-serif; margin: 0; padding: 24px; min-height: 100vh; background: var(--colour-surface); color: var(--colour-text); }
a { color: var(--colour-action); }
button {
  font: inherit;
  padding: 10px 18px;
  border: 0;
  border-radius: 8px;
  background: var(--colour-action);
  color: var(--colour-on-action);
}
== wrong style.css | writing a second set of colours into the rules for dark mode
:root {
  --colour-surface: #ffffff;
  --colour-text: #1f2933;
  --colour-action: #1f5fbf;
  --colour-on-action: #ffffff;
}
body { font: 16px/1.5 system-ui, sans-serif; margin: 0; padding: 24px; min-height: 100vh; background: var(--colour-surface); color: var(--colour-text); }
a { color: var(--colour-action); }
button {
  font: inherit;
  padding: 10px 18px;
  border: 0;
  border-radius: 8px;
  background: var(--colour-action);
  color: var(--colour-on-action);
}
[data-theme="dark"] body { background: #16181d; color: #e3e6ea; }
[data-theme="dark"] a { color: #8ab8f5; }
[data-theme="dark"] button { background: #8ab8f5; color: #0f1a2b; }
== tests
const lum = (rgb) => {
  const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map((n) => {
    const v = n / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
test('changing the action token changes the button and the link together', () => {
  document.documentElement.style.setProperty('--colour-action', 'rgb(10, 120, 30)');
  expect(css('button', 'backgroundColor')).toBe('rgb(10, 120, 30)');
  expect(css('a', 'color')).toBe('rgb(10, 120, 30)');
});
test('rules outside the token blocks use no raw colours', () => {
  const raw = [...document.styleSheets].flatMap((s) => [...s.cssRules])
    .filter((r) => r.selectorText && !r.selectorText.split(',').every((s) => /^(:root|html)?(\[data-theme[^\]]*\])?$/.test(s.trim())))
    .filter((r) => /#[0-9a-f]{3,8}\b|rgba?\(|:\s*(white|black)\b/i.test(r.style.cssText));
  expect(raw.map((r) => r.selectorText), 'These rules still hold a raw colour').toEqual([]);
});
test('the dark theme has a dark surface and readable text', () => {
  const before = css('body', 'backgroundColor');
  document.documentElement.setAttribute('data-theme', 'dark');
  const surface = css('body', 'backgroundColor');
  expect(lum(surface), 'The surface did not get darker').toBeLessThan(lum(before) / 4);
  expect(ratio(css('body', 'color'), surface)).toBeGreaterThanOrEqual(4.5);
  expect(ratio(css('a', 'color'), surface)).toBeGreaterThanOrEqual(4.5);
  expect(ratio(css('button', 'color'), css('button', 'backgroundColor'))).toBeGreaterThanOrEqual(4.5);
});
== hint
Define the four tokens in `:root`, then write `color: var(--colour-text);` and so on in the rules.
== hint
In `[data-theme="dark"]`, give the same four names new values. A lighter blue reads better on a dark surface, so its text must be dark.
== why
Dark mode became four lines because no component knows any colour. Tools can share tokens too: the Design Tokens Community Group published a stable file format, version 2025.10. It's a community specification, not a W3C standard.
@end

## Components and variants

A **component** is a piece you reuse, such as a button or a field, with its states and accessibility built in. A **variant** is a named version of it: primary, secondary, danger. Keep the list short.

@web react Build the button once
This one uses React, where a component is a function and its settings arrive as **props**. `App.jsx` already uses `<Button>`. Write it. It renders a `<button>` with the classes `btn` and `btn-` plus the `variant`, which is `primary` unless given. Its `type` is `button` unless given, and every other prop reaches the real element.
== file src/Button.jsx
export default function Button({ children }) {
  return <button>{children}</button>;
}
== lock src/App.jsx
import { useState } from 'react';
import Button from './Button.jsx';

export default function App() {
  const [message, setMessage] = useState('');
  return (
    <form onSubmit={(event) => { event.preventDefault(); setMessage('Sent'); }}>
      <Button>Reschedule</Button>
      <Button variant="secondary">Keep it</Button>
      <Button variant="danger" onClick={() => setMessage('Cancelled')}>Cancel visit</Button>
      <Button type="submit">Send note</Button>
      <Button disabled>Upload</Button>
      <p role="status">{message}</p>
    </form>
  );
}
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
== solve src/Button.jsx
export default function Button({ variant = 'primary', type = 'button', ...rest }) {
  return <button type={type} className={`btn btn-${variant}`} {...rest} />;
}
== wrong src/Button.jsx | leaving the type to the browser, so every button in a form submits it
export default function Button({ variant = 'primary', ...rest }) {
  return <button className={`btn btn-${variant}`} {...rest} />;
}
== tests
const button = (name) => screen.getByRole('button', { name });
test('each variant gets its own class', () => {
  expect(button('Reschedule')).toHaveClass('btn');
  expect(button('Reschedule')).toHaveClass('btn-primary');
  expect(button('Keep it')).toHaveClass('btn-secondary');
  expect(button('Cancel visit')).toHaveClass('btn-danger');
});
test('a click handler reaches the button and nothing is submitted', async () => {
  await user.click(button('Cancel visit'));
  expect(screen.getByRole('status')).toHaveTextContent('Cancelled');
});
test('a plain button does not send the form, a submit button does', async () => {
  await user.click(button('Reschedule'));
  expect(screen.getByRole('status')).not.toHaveTextContent('Sent');
  await user.click(button('Send note'));
  expect(screen.getByRole('status')).toHaveTextContent('Sent');
});
test('disabled reaches the button', () => {
  expect(button('Upload')).toBeDisabled();
});
== hint
Take `variant` and `type` out of the props with defaults, and gather the rest with `...rest`.
== hint
`<button type={type} className={`btn btn-${variant}`} {...rest} />`. `children` is inside `rest`.
== why
The bug with `type` is fixed once, for every screen. That's the practical case for components.
@end

@quiz A designer needs the primary button 2px wider on one marketing page. What's the best response?
- Add a variant called "primary-marketing" | Variants multiply until nobody knows which to pick.
- Copy the component and change the copy | The copy misses every later fix.
+ Ask what the 2px is for, and leave it unless the reason applies elsewhere | Right. A real need changes the system for everyone. A one-off stays local or goes away.
- Refuse, because the system is final | A system that can't change gets bypassed.
== why
Break a rule when following it would hurt the person using the screen, say why, and tell the system's owners. If three teams break the same rule, the rule is wrong.
@end

## Between design and code

In Figma, **variables** hold tokens (with **modes** for light and dark), **components** have **variant** properties, and **Code Connect** can show developers the matching code. Use the same names in both places, and document each component with when to use it, when not to, its states and an example. An undocumented component gets rebuilt.

@ask
? Do I need a design system for a small project?
You need a few tokens and two or three components. A documented library with its own owners pays off when several people or products share it.
? Should I use an existing library?
Often yes. A good one has done the keyboard and screen reader work. Check that yourself, then restyle it with your tokens.
? Who decides what goes in?
Name an owner or a small group, and let anyone propose. Add something once it has been needed more than once.
@end

@card Primitive or semantic token: which do components use? :: Semantic, named for the job, such as `--colour-action`.
@card What is a variant? :: A named version of a component, from a short, fixed list.
@card Why give a button component `type="button"` by default? :: Inside a form a button submits unless told otherwise.
