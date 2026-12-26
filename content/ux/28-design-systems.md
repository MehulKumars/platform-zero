---
title: Design systems
goal: Turn repeated decisions into layered tokens and documented components that can be changed in one place.
min: 30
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

A **design token** is a design decision with a name, such as `--colour-action: #1f5fbf`. The page asks for the name, and the value is written in one place. Changing the value changes everything that asked.

That only works well if the names are chosen for the right thing. Systems usually stack them in layers.

@rule The three layers of tokens
| Layer | Name says | Example | Points at |
|---|---|---|---|
| **Primitive** | what the value is | `--blue-600: #1f5fbf` | a raw value |
| **Semantic** | what job it does | `--colour-action` | a primitive |
| **Component** | which part of which component | `--button-danger-background` | a semantic token, usually |

1. Components ask for semantic tokens, never for primitives or raw values.
2. A theme changes what semantic tokens point at. Primitives and components stay as they are.
3. Add a component token only when one component must be able to differ from the general job.
@end

@sort Which names will still make sense after a rebrand and a dark theme?
== buckets
Says the job
Says the value
== items
1 --colour-danger-text | Still true if the red changes.
2 --light-grey | In a dark theme it holds a dark colour.
1 --space-between-fields | Says where it's used.
2 --blue-button | Wrong on the day the button turns green.
1 --colour-surface | A background, whatever colour it is.
2 --size-14px | The name and the value will disagree after the first change.
== why
Value names are fine in the primitive layer. Components should ask for a job.
@end

@walk text The brand turns from blue to plum
== step
| row Rules: button uses #1f5fbf | link uses #1f5fbf | chart bar uses #1f5fbf | info icon uses #1f5fbf
**Without tokens.** The value is typed into every rule. To rebrand, you search for `#1f5fbf`.
== step
| row Problem: "info" blue should stay blue | #2a72d4 is missed by the search
The search finds too much and too little. An information icon uses the same blue for another reason, and a near copy of the blue isn't found.
== step
| row Semantic: --colour-action = --blue-600 | --colour-info = --blue-600
| row Components: button uses action | link uses action | info icon uses info
**With semantic tokens.** Two jobs happen to share a value today, but they have two names.
== step
| row Semantic: --colour-action = --plum-600 | --colour-info = --blue-600
| ask: What has to change for the rebrand? :: Add a plum primitive and repoint one semantic token | Edit every button and link rule | Rename --blue-600 and give it a plum value
One line moves. Buttons and links turn plum and the icon stays blue. The other option, keeping the name and changing its value, is a trap: a token called `--blue-600` that holds plum would mislead everyone who reads it.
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
Dark mode became four lines because no component knows any colour.
@end

## Tokens as a file

A design tool, a website and a phone app all need the same decisions, and only one of them reads CSS. The Design Tokens Community Group defines a JSON format for this. Version 2025.10 is marked stable. It's a W3C **community group** report, which is not a W3C standard.

```json
{
  "color": {
    "$type": "color",
    "blue-600": { "$value": { "colorSpace": "srgb", "components": [0.122, 0.373, 0.749] } },
    "action": { "$value": "{color.blue-600}" }
  },
  "space": {
    "small": { "$type": "dimension", "$value": { "value": 8, "unit": "px" } }
  }
}
```

Anything with a `$value` is a token. `$type` says what kind of value it is, and a group can set it once for everything inside. A text in curly braces is an **alias**: the path to another token, whose value this one takes. References must not go in a circle, and a tool has to report it when they do.

@code js Follow the aliases
Write `resolve(tree)`. It takes an object in the format above and returns a flat object from each token's path to its final value, such as `{ "color.action": {...} }`. An alias may point at another alias. Keys that start with `$` are settings, not tokens or groups.

Throw `new Error(...)` with a message containing `unknown` and the missing name if an alias points nowhere, or containing `cycle` and the names involved if aliases go in a circle.
== starter
function resolve(tree) {
  const result = {};
  for (const [name, token] of Object.entries(tree)) {
    result[name] = token.$value;
  }
  return result;
}
== solution
function resolve(tree) {
  const tokens = {};
  function collect(group, path) {
    for (const [key, child] of Object.entries(group)) {
      if (key.startsWith("$")) continue;
      const name = [...path, key].join(".");
      if ("$value" in child) tokens[name] = child.$value;
      else collect(child, [...path, key]);
    }
  }
  collect(tree, []);

  function follow(name, seen) {
    if (seen.includes(name)) throw new Error("cycle: " + [...seen, name].join(" -> "));
    if (!(name in tokens)) throw new Error("unknown: " + name);
    const value = tokens[name];
    if (typeof value === "string" && value.startsWith("{") && value.endsWith("}")) {
      return follow(value.slice(1, -1), [...seen, name]);
    }
    return value;
  }

  const result = {};
  for (const name of Object.keys(tokens)) result[name] = follow(name, []);
  return result;
}
== tests
const small = { value: 8, unit: "px" };
const tree = {
  color: {
    $type: "color",
    link: { $value: "{color.action}" },
    action: { $value: "{color.blue}" },
    blue: { $value: "navy" },
  },
  space: { inline: { small: { $type: "dimension", $value: small } } },
  button: { gap: { $value: "{space.inline.small}" } },
};
function problem(t) {
  try { resolve(t); return "no error"; } catch (error) { return error.message; }
}
check("nested groups become paths", resolve(tree)["space.inline.small"], small);
check("an alias takes the value it points at", resolve(tree)["button.gap"], small);
check("an alias of an alias is followed to the end", resolve(tree)["color.link"], "navy");
check("$type is not listed as a token", Object.keys(resolve(tree)).sort(), ["button.gap", "color.action", "color.blue", "color.link", "space.inline.small"]);
const missing = problem({ a: { $value: "{b.c}" } });
check("a missing target is reported", missing.includes("unknown") && missing.includes("b.c"), true);
const circle = problem({ one: { $value: "{two}" }, two: { $value: "{one}" } });
check("a circle is reported with its names", circle.includes("cycle") && circle.includes("one") && circle.includes("two"), true);
== wrong
function resolve(tree) {
  const tokens = {};
  function collect(group, path) {
    for (const [key, child] of Object.entries(group)) {
      if (key.startsWith("$")) continue;
      if ("$value" in child) tokens[[...path, key].join(".")] = child.$value;
      else collect(child, [...path, key]);
    }
  }
  collect(tree, []);
  const result = {};
  for (const [name, value] of Object.entries(tokens)) {
    const alias = typeof value === "string" && value.startsWith("{");
    result[name] = alias ? tokens[value.slice(1, -1)] : value;
  }
  return result;
}
== hint
First walk the whole tree and collect every token by its path. A child with `$value` is a token, anything else is a group to walk into.
== hint
Then write `follow(name, seen)`. If the value is in braces, call `follow` again with the name inside and `name` added to `seen`.
== hint
Before looking a name up, check whether `seen` already includes it. That's the circle.
== why
Following one step works until someone points an alias at an alias, which semantic and component layers do all the time. The `seen` list is what turns an endless loop into an error that names the culprits.
@end

## Components

A **component** is a piece you reuse, such as a button or a text field, with its behaviour and accessibility built in. Its **anatomy** is its named parts: a text field has a label, an input, a hint and an error message. Three words describe how two copies of it can differ.

| Word | What it is | Who sets it | Button example |
|---|---|---|---|
| **Variant** | a named version with its own purpose, from a short list | whoever places it | primary, secondary, danger |
| **State** | the condition it's in right now | the person or the system | hover, focus, disabled, loading |
| **Prop** | any setting passed in, including the variant | whoever places it | `variant`, `type`, the label |

@sort Variant, state or ordinary content?
== buckets
Variant
State
Content passed in
== items
1 Danger | Chosen when it's placed, because this action destroys something.
2 Keyboard focus | It comes and goes as the person tabs.
3 The words "Send report" | Differs every time and changes nothing about the kind of button.
2 Waiting for the server | The system puts it there and takes it away.
1 Secondary | A named rank among a few.
3 A download icon | Something you put inside.
== why
Keeping these apart stops the list of variants from growing. "Primary with icon" isn't a variant: primary is the variant and the icon is content.
@end

The same idea, called **composition**, goes further. Don't build a `UserCardWithBadgeAndTwoButtons`. Build a card that accepts whatever you put inside, and put a badge and buttons in it.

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
A `<button>` inside a form submits it unless told otherwise, and the default `type` deals with that once, for every screen. That's the practical case for components.
@end

## Rules of use, and change

A component that nobody can find or understand gets rebuilt. For each one, write down when to use it, when **not** to, its variants and states, rules for its words ("start with a verb"), and what the keyboard does.

@why Why one shared source is worth its cost
A fix made once reaches every screen, and nobody has to decide again what a danger button looks like. The cost is real too: someone has to maintain it, and a change can break screens its author has never seen. So teams give the system a version number, announce breaking changes such as a renamed token, and **deprecate** before removing: the old name keeps working for a while, marked with what to use instead. The token format has a `$deprecated` property for that.
@end

@quiz A designer needs the primary button 2px wider on one marketing page. What's the best response?
- Add a variant called "primary-marketing" | Variants multiply until nobody knows which to pick.
- Copy the component and change the copy | The copy misses every later fix.
+ Ask what the 2px is for, and leave it unless the reason applies elsewhere | Right. A real need changes the system for everyone. A one-off stays local or goes away.
- Refuse, because the system is final | A system that can't change gets bypassed.
== why
Break a rule when following it would hurt the person using the screen, say why, and tell the system's owners. If three teams break the same rule, look at the rule again.
@end

A system also needs a way in. Say who owns it, and let anyone propose a change. A common habit is to add something once it has been needed more than once.

In Figma, **variables** hold tokens (with **modes** for light and dark, on paid plans), components have **variant** properties, and **Code Connect** can show developers the matching code. Use the same names in the design file and in the code.

@open Document a "Banner" component: a strip at the top of a page for messages such as "Your card expires this month". Write when to use it, when not to, its variants and states, its content rule and its keyboard behaviour.
== model
**Use** for something true about the whole page or account that the person may need to act on.
**Don't use** for the result of an action they just took (use a message beside it) or for adverts.
**Variants:** information, warning, error. Each has an icon and words, so colour isn't the only signal.
**States:** shown, dismissed (stays dismissed), with or without an action.
**Content:** one sentence saying what's happening, then one action that starts with a verb. No more than one banner at a time.
**Keyboard:** the action and the close button are reached with Tab and pressed with Enter or Space. The close button is named "Dismiss". A banner doesn't steal focus when it appears.
== rubric
- Says when not to use it and what to use instead
- Variants and states are listed separately
- Has a rule for the words
- Covers the keyboard and doesn't rely on colour alone
@end

## Start from one that exists

You rarely have to build all of this yourself. Good systems are free, and years of testing with keyboards and screen readers have gone into them.

| System | What you get | Good for |
|---|---|---|
| [shadcn/ui](https://ui.shadcn.com/docs) | React components that are copied into your project, so you own the code. Free Figma kits exist too | Your own web products |
| [Material 3](https://m3.material.io/) | Google's system for Android, with a Figma kit | Android apps |
| [Astryx](https://github.com/facebook/astryx) | Meta's system, over 150 React components, open source and still in beta | Trying out a large system |
| [GOV.UK Design System](https://design-system.service.gov.uk/) | Patterns for forms and services, each with the research behind it | Learning why something is done that way |
| [Untitled UI](https://www.untitledui.com/) | A large Figma kit, with a free version | Studying how a tidy file is built |

@rule Choosing one
1. **What does it run on?** A React library is no help in an iPhone app.
2. **Does it have the hard parts?** Date picker, combo box, dialog, table. Anyone can make a button.
3. **Open its dialog with the keyboard only.** Tab, Escape, and does the focus come back? If this fails, stop.
4. **Can you change the looks through tokens**, without touching each component?
5. **Is somebody looking after it?** Check the date of the last release and the open problems.
@end

The danger is that your product looks like everybody else's who chose the same one. That takes five decisions to fix, and all five are tokens.

@web html Make it yours in five decisions
A booking card for a **climbing hall**, straight out of a ready-made system. Everything you need is in `theme.css`, and the components stay as they are. Give it a character of its own:

1. `--font`: something other than the default. `Georgia, serif` or `ui-rounded, 'Trebuchet MS', sans-serif` would do.
2. `--radius`: clearly sharper or clearly rounder than 8 pixels.
3. `--action`: a colour that isn't blue, grey or black. `--on-action` has to stay readable on it (4.5 to 1).
4. `--title`: at least 30 pixels, so the heading leads.
5. `--gap`: more air than 12 pixels, or less.
== file theme.css
:root {
  --font: system-ui, sans-serif;
  --radius: 8px;
  --action: #2563eb;
  --on-action: #ffffff;
  --title: 20px;
  --gap: 12px;
}
== lock components.css
* { box-sizing: border-box; margin: 0; }
body { font: 16px/1.5 var(--font); color: #1c1f24; background: #f1f2f4; padding: 20px; }
.card { background: white; border-radius: var(--radius); padding: calc(var(--gap) * 1.5); display: grid; gap: var(--gap); max-width: 22rem; }
h1 { font-size: var(--title); line-height: 1.08; letter-spacing: -0.02em; }
label { display: grid; gap: 4px; }
input { font: inherit; padding: 10px 12px; border: 1px solid #868c98; border-radius: var(--radius); }
input:focus-visible, button:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }
button { font: inherit; font-weight: 650; padding: 12px 18px; border: 0; border-radius: var(--radius); background: var(--action); color: var(--on-action); }
== lock index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="theme.css">
  <link rel="stylesheet" href="components.css">
</head>
<body>
  <section class="card">
    <h1>First climb? Shoes are on us.</h1>
    <p>Two hours with a trainer, Saturdays at 10:00. €18.</p>
    <label>Your name <input name="name" autocomplete="name"></label>
    <button>Book my first climb</button>
  </section>
</body>
</html>
== solve theme.css
:root {
  --font: ui-rounded, 'Trebuchet MS', sans-serif;
  --radius: 20px;
  --action: #b3341d;
  --on-action: #ffffff;
  --title: 36px;
  --gap: 18px;
}
== wrong theme.css | choosing a bright colour on which white can't be read
:root {
  --font: ui-rounded, 'Trebuchet MS', sans-serif;
  --radius: 20px;
  --action: #ff8a3c;
  --on-action: #ffffff;
  --title: 36px;
  --gap: 18px;
}
== tests
const rgb = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number);
const light = (c) => { const [r, g, b] = rgb(c).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
test('it has its own typeface and corners', () => {
  expect(css('h1', 'fontFamily')).not.toMatch(/^system-ui/);
  const r = parseFloat(css('button', 'borderTopLeftRadius'));
  expect(r <= 3 || r >= 13, `${r}px is still close to the default 8px`).toBeTruthy();
});
test('its colour is its own, and readable', () => {
  const back = css('button', 'backgroundColor'), front = css('button', 'color'), [r, g, b] = rgb(back);
  expect(Math.max(r, g, b) - Math.min(r, g, b), 'That is nearly grey').toBeGreaterThan(50);
  expect(b === Math.max(r, g, b) && b - r > 60 && b - g > 40, 'That is still blue').toBeFalsy();
  const [hi, lo] = [light(back), light(front)].sort((x, y) => y - x);
  expect((hi + 0.05) / (lo + 0.05), 'The contrast on the button is too low').toBeGreaterThanOrEqual(4.5);
});
test('the heading leads and the spacing has changed', () => {
  expect(parseFloat(css('h1', 'fontSize'))).toBeGreaterThanOrEqual(30);
  expect(Math.abs(parseFloat(css('.card', 'rowGap')) - 12)).toBeGreaterThanOrEqual(3);
});
== hint
Change one token at a time and look. Large corners feel friendly, sharp ones strict.
== hint
For white text, the colour has to be fairly dark: `#b3341d` works, a bright orange doesn't. Or make the text dark instead.
== why
You touched six values and no component. The focus ring, the labels and the keyboard still work as they did, because you didn't rebuild them. That's what you use a ready-made system for: they do the hard parts, and you do the character.
@end

@ask
? Do I need a design system for a small project?
You need a few tokens and two or three components. A documented library with its own owners pays off when several people or products share it.
? Should I use an existing library?
Often yes. A good one has done much of the keyboard and screen reader work. Check that yourself, then restyle it with your tokens.
? Is the component library the design system?
It's one part. The system also holds the tokens, the rules of use, the content rules and the way changes get agreed.
@end

@card Primitive or semantic token: which do components use? :: Semantic, named for the job, such as `--colour-action`.
@card What's the difference between a variant and a state? :: A variant is chosen when the component is placed. A state is the condition it's in right now.
@card Why deprecate a token before removing it? :: Screens still use the old name, and they need time and a pointer to the new one.
@card Why give a button component `type="button"` by default? :: Inside a form a button submits unless told otherwise.
