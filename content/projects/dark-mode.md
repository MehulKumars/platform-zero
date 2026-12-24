---
kind: challenge
title: Theme switch
pitch: Light, dark or whatever the device says, remembered between visits and applied before the page is painted.
line: web
kit: html
level: 1
hours: 0.5
skills: color-scheme, custom properties, storage, loading order
needs: web/tokens, dom/storage
stretch: Keep two open tabs in step when the theme changes in one; Where would you keep the choice if the server rendered the page?
---
"I read the tide tables at five in the morning, and your site is a floodlight," writes Owen, who runs a fishing boat. "Give me dark. Follow my phone unless I say otherwise, and stop forgetting what I said."

@start
== file theme.js
// Loaded in <head>, before the page is drawn.
== file style.css
:root {
  color-scheme: light;
}

body {
  background: #f4f6f8;
  color: #1b2733;
}
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tide tables</title>
  <link rel="stylesheet" href="base.css">
  <link rel="stylesheet" href="style.css">
  <script src="theme.js"></script>
</head>
<body>
  <main>
    <h1>Harbour tides</h1>
    <fieldset>
      <legend>Theme</legend>
      <label><input type="radio" name="theme" value="system" checked> System</label>
      <label><input type="radio" name="theme" value="light"> Light</label>
      <label><input type="radio" name="theme" value="dark"> Dark</label>
    </fieldset>
    <table>
      <tr><th>High water</th><td>05:12</td></tr>
      <tr><th>Low water</th><td>11:30</td></tr>
    </table>
  </main>
</body>
</html>
== lock base.css
body { margin: 0; font: 16px/1.6 system-ui, sans-serif; }
main { max-width: 26rem; margin: 0 auto; padding: 2rem 1rem; }
fieldset { display: flex; flex-wrap: wrap; gap: 1rem; border: 1px solid #8594a3; border-radius: 10px; }
table { width: 100%; margin-top: 1.5rem; border-collapse: collapse; }
th, td { padding: 0.5rem 0; text-align: left; border-bottom: 1px solid #8594a3; }
@end

@milestone Follow, choose, remember
The radio buttons are in the page. Make them work, with all the logic in `theme.js`.

- **System** is the starting choice: the computed `color-scheme` of `<html>` is `light dark`, so the browser follows the device by itself and changes when the device does.
- **Light** and **Dark** set `color-scheme` to `light` or `dark`. The `body` gets a light or a dark background to match, with readable text.
- Save the choice in `localStorage` under `theme`, as `light` or `dark`. Choosing System removes it (or saves `system`).
- On a new visit the saved colours are in place **before the body is drawn**, and the right radio is checked.
== tests
const root = () => document.documentElement;
const scheme = () => css(root(), 'colorScheme');
const light = (color) => {
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};
const background = () => light(css(document.body, 'backgroundColor'));
const text = () => light(css(document.body, 'color'));
const radio = (name) => screen.getByRole('radio', { name });
const visitAgain = (choice) => {
  localStorage.setItem('theme', choice);
  for (const a of ['data-theme', 'class', 'style']) root().removeAttribute(a);
  (0, eval)(source('theme.js'));
};
test('with nothing saved, the device decides', () => {
  expect(scheme()).toBe('light dark');
  expect(radio('System')).toBeChecked();
});
test('Dark turns the page dark with light text', async () => {
  await user.click(radio('Dark'));
  expect(scheme()).toBe('dark');
  await waitFor(() => expect(background()).toBeLessThan(0.25));
  await waitFor(() => expect(text()).toBeGreaterThan(0.6));
});
test('Light turns it light again, and System hands it back', async () => {
  await user.click(radio('Dark'));
  await user.click(radio('Light'));
  expect(scheme()).toBe('light');
  await waitFor(() => expect(background()).toBeGreaterThan(0.75));
  await waitFor(() => expect(text()).toBeLessThan(0.35));
  await user.click(radio('System'));
  expect(scheme()).toBe('light dark');
});
test('the choice is saved, and System forgets it', async () => {
  await user.click(radio('Dark'));
  expect(localStorage.getItem('theme')).toBe('dark');
  await user.click(radio('System'));
  expect([null, 'system']).toContain(localStorage.getItem('theme'));
});
test('a saved choice is applied before the body is drawn', () => {
  const tag = new DOMParser().parseFromString(source('index.html'), 'text/html').head.querySelector('script[src$="theme.js"]');
  expect(tag, 'theme.js should still load in the head').toBeTruthy();
  expect(tag.defer || tag.async || tag.type === 'module', 'theme.js should run at once, not later').toBe(false);
  visitAgain('dark');
  expect(scheme(), 'the colours should change the moment theme.js runs, without waiting for an event').toBe('dark');
});
test('the right radio is checked on the next visit', async () => {
  visitAgain('dark');
  document.dispatchEvent(new Event('DOMContentLoaded', { bubbles: true }));
  window.dispatchEvent(new Event('load'));
  await waitFor(() => expect(radio('Dark')).toBeChecked());
});
== hint
CSS can do most of this. `color-scheme: light dark` follows the device, and `light-dark(#f4f6f8, #0f1720)` picks the matching value.
== hint
JavaScript only needs to set `data-theme` on `document.documentElement`, which exists while the head is loading. CSS rules such as `:root[data-theme="dark"] { color-scheme: dark; }` do the rest.
== hint
The radios don't exist yet when `theme.js` runs. Apply the saved theme straight away, and wire up the radios inside a `DOMContentLoaded` listener.
== solve theme.js
// Loaded in <head>, before the page is drawn.
function applyTheme(choice) {
  if (choice === 'light' || choice === 'dark') document.documentElement.dataset.theme = choice;
  else delete document.documentElement.dataset.theme;
}

function savedTheme() {
  try {
    return localStorage.getItem('theme') || 'system';
  } catch {
    return 'system'; // storage can be blocked, and the page should still work
  }
}

applyTheme(savedTheme());

document.addEventListener('DOMContentLoaded', () => {
  for (const radio of document.querySelectorAll('input[name="theme"]')) {
    radio.checked = radio.value === savedTheme();
    radio.addEventListener('change', () => {
      applyTheme(radio.value);
      try {
        if (radio.value === 'system') localStorage.removeItem('theme');
        else localStorage.setItem('theme', radio.value);
      } catch {
        // the choice still works for this visit
      }
    });
  }
});
== solve style.css
:root {
  color-scheme: light dark;
}

:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"] { color-scheme: dark; }

body {
  background: light-dark(#f4f6f8, #0f1720);
  color: light-dark(#1b2733, #dbe4ec);
}
== wrong theme.js | applying the saved theme only after the page has loaded, so it flashes light first
function applyTheme(choice) {
  if (choice === 'light' || choice === 'dark') document.documentElement.dataset.theme = choice;
  else delete document.documentElement.dataset.theme;
}

document.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('theme') || 'system';
  applyTheme(saved);
  for (const radio of document.querySelectorAll('input[name="theme"]')) {
    radio.checked = radio.value === saved;
    radio.addEventListener('change', () => {
      applyTheme(radio.value);
      if (radio.value === 'system') localStorage.removeItem('theme');
      else localStorage.setItem('theme', radio.value);
    });
  }
});
== wrong theme.js | reading the device setting once and saving it, so the page stops following the phone
const start = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
document.documentElement.dataset.theme = start;

document.addEventListener('DOMContentLoaded', () => {
  for (const radio of document.querySelectorAll('input[name="theme"]')) {
    radio.checked = radio.value === start;
    radio.addEventListener('change', () => {
      document.documentElement.dataset.theme = radio.value;
      localStorage.setItem('theme', radio.value);
    });
  }
});
== why
The questions are always the same three. What happens on the first visit, what happens on the next one, and is there a white flash in between? A small script that blocks in `<head>` is one of the few times blocking is the right call. Treating "follow the device" as its own choice, with nothing saved, is what separates a good answer from a toggle.
@end
