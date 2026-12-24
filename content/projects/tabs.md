---
kind: challenge
title: Tabs
pitch: Three tabs that follow the arrow keys and remember themselves in the address.
line: dom
kit: html
level: 2
hours: 1
skills: ARIA, keyboard, URL
needs: dom/events, dom/addresses
stretch: Make it work for any number of tab sets on one page; Decide what should happen to the Back button, then argue for pushState or replaceState
---
Arjun sells kettles and toasters online. "Delivery, returns and warranty are one long scroll and people give up. Put them in tabs, and when my support team sends someone the returns link, it had better open on returns."

@start
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Shop information</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Shop information</h1>

    <div class="tabs">
      <button type="button">Delivery</button>
      <button type="button">Returns</button>
      <button type="button">Warranty</button>
    </div>

    <section id="delivery">
      <p>Orders placed before noon leave the same day. Delivery takes 2 to 4 days.</p>
    </section>
    <section id="returns">
      <p>Send anything back within 30 days. We refund you when it arrives.</p>
    </section>
    <section id="warranty">
      <p>Every appliance is covered for two years against faults.</p>
    </section>
  </main>
  <script src="tabs.js"></script>
</body>
</html>
== file tabs.js
// Turn the three buttons and sections into tabs.
== file style.css
body { font-family: system-ui, sans-serif; color: #1f2933; background: #fbfaf8; line-height: 1.6; margin: 0; }
main { max-width: 36rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { font-size: 1.6rem; }
.tabs { display: flex; flex-wrap: wrap; gap: 0.25rem; border-bottom: 1px solid #d9d5ce; }
.tabs button {
  padding: 0.65rem 1rem; border: 0; border-bottom: 3px solid transparent;
  background: none; cursor: pointer; font: inherit; color: #52606d;
}
.tabs button[aria-selected="true"] { color: #1f2933; font-weight: 600; border-bottom-color: #2f6bb8; }
.tabs button:focus-visible, section:focus-visible { outline: 3px solid #2f6bb8; outline-offset: -3px; }
section { padding: 0.5rem 0; }
@end

@milestone Build the tabs
Write your code in `tabs.js`.

- The row of buttons is a `tablist` named **Shop information**. Each button is a `tab`, each section a `tabpanel` named by its tab. Keep the ids `delivery`, `returns` and `warranty`.
- The chosen tab has `aria-selected="true"` and `aria-controls`. Only its panel is shown.
- Only the chosen tab is in the Tab key order. Left and right arrows move to the next tab and choose it, wrapping at the ends. Home and End go to the first and last.
- Choosing a tab puts its panel's id in the address, such as `#returns`.
- The page opens on the tab in the address, and follows the address when it changes. With no hash, or one it doesn't know, it shows Delivery.
== tests
const tab = (name) => screen.getByRole('tab', { name });
const shown = (name) => {
  expect(tab(name)).toHaveAttribute('aria-selected', 'true');
  expect(screen.getAllByRole('tabpanel'), 'Only one panel should be showing').toHaveLength(1);
  expect(screen.getByRole('tabpanel', { name })).toBeVisible();
};
const open = async (hash) => {
  history.replaceState(null, '', hash);
  load('tabs.js');
  document.dispatchEvent(new Event('DOMContentLoaded', { bubbles: true }));
  window.dispatchEvent(new Event('load'));
  await frame();
};
test('a named tab list with three tabs, starting on Delivery', () => {
  const list = screen.getByRole('tablist', { name: 'Shop information' });
  expect(within(list).getAllByRole('tab')).toHaveLength(3);
  shown('Delivery');
  expect(tab('Returns')).toHaveAttribute('aria-selected', 'false');
});
test('clicking a tab shows its panel and nothing else', async () => {
  await user.click(tab('Warranty'));
  shown('Warranty');
  expect(tab('Delivery')).toHaveAttribute('aria-selected', 'false');
  expect(screen.getByText(/two years/)).toBeVisible();
  expect(screen.getByText(/before noon/)).not.toBeVisible();
});
test('each tab controls the panel with its id', () => {
  for (const [name, id] of [['Delivery', 'delivery'], ['Returns', 'returns'], ['Warranty', 'warranty']]) {
    expect(tab(name)).toHaveAttribute('aria-controls', id);
    expect(document.getElementById(id)).toHaveAttribute('role', 'tabpanel');
  }
});
test('the arrow keys move, choose and wrap', async () => {
  await user.click(tab('Delivery'));
  await user.keyboard('{ArrowRight}');
  expect(tab('Returns')).toHaveFocus();
  shown('Returns');
  await user.keyboard('{ArrowRight}{ArrowRight}');
  expect(tab('Delivery')).toHaveFocus();
  await user.keyboard('{ArrowLeft}');
  expect(tab('Warranty')).toHaveFocus();
  shown('Warranty');
});
test('Home and End jump to the first and last tab', async () => {
  await user.click(tab('Returns'));
  await user.keyboard('{End}');
  expect(tab('Warranty')).toHaveFocus();
  await user.keyboard('{Home}');
  expect(tab('Delivery')).toHaveFocus();
  shown('Delivery');
});
test('the Tab key visits only the chosen tab, then leaves the list', async () => {
  await user.click(tab('Returns'));
  expect(tab('Delivery')).toHaveAttribute('tabindex', '-1');
  expect(tab('Warranty')).toHaveAttribute('tabindex', '-1');
  await user.tab();
  for (const name of ['Delivery', 'Returns', 'Warranty']) expect(tab(name)).not.toHaveFocus();
});
test('choosing a tab writes it into the address', async () => {
  await user.click(tab('Returns'));
  expect(location.hash).toBe('#returns');
  await user.keyboard('{ArrowRight}');
  expect(location.hash).toBe('#warranty');
});
test('a link to #warranty opens on Warranty', async () => {
  await open('#warranty');
  shown('Warranty');
});
test('the page follows the address when it changes', async () => {
  location.hash = '#returns';
  await waitFor(() => shown('Returns'));
  location.hash = '#nonsense';
  await waitFor(() => shown('Delivery'));
});
== hint
Write `show(id)` first: for every tab set `aria-selected`, `tabIndex` and whether its panel is `hidden`. Clicking, arrows and the address all end up there.
== hint
For wrapping, `(index + 1) % tabs.length` goes right and `(index - 1 + tabs.length) % tabs.length` goes left. Call `preventDefault()` for the keys you handle, then `focus()` the new tab.
== hint
On load and on `hashchange`, read `location.hash.slice(1)`. Write it with `history.replaceState(null, '', '#' + id)`, which doesn't fire `hashchange` or jump the page.
== solve tabs.js
const list = document.querySelector('.tabs');
const tabs = [...list.querySelectorAll('button')];
const panels = [...document.querySelectorAll('section')];
const ids = panels.map((p) => p.id);

list.setAttribute('role', 'tablist');
list.setAttribute('aria-label', 'Shop information');
tabs.forEach((tab, i) => {
  tab.id = `tab-${ids[i]}`;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', ids[i]);
  panels[i].setAttribute('role', 'tabpanel');
  panels[i].setAttribute('aria-labelledby', tab.id);
  panels[i].tabIndex = 0;
});

function show(id) {
  const chosen = Math.max(ids.indexOf(id), 0);
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', i === chosen);
    tab.tabIndex = i === chosen ? 0 : -1;
    panels[i].hidden = i !== chosen;
  });
}

function choose(i) {
  show(ids[i]);
  history.replaceState(null, '', `#${ids[i]}`);
}

tabs.forEach((tab, i) => tab.addEventListener('click', () => choose(i)));

list.addEventListener('keydown', (event) => {
  const at = tabs.indexOf(event.target);
  const n = tabs.length;
  const to = { ArrowRight: (at + 1) % n, ArrowLeft: (at - 1 + n) % n, Home: 0, End: n - 1 }[event.key];
  if (to === undefined) return;
  event.preventDefault();
  choose(to);
  tabs[to].focus();
});

addEventListener('hashchange', () => show(location.hash.slice(1)));
show(location.hash.slice(1));
== wrong tabs.js | writing the address but never reading it, so a shared link always opens on the first tab
const list = document.querySelector('.tabs');
const tabs = [...list.querySelectorAll('button')];
const panels = [...document.querySelectorAll('section')];
const ids = panels.map((p) => p.id);
list.setAttribute('role', 'tablist');
list.setAttribute('aria-label', 'Shop information');
tabs.forEach((tab, i) => {
  tab.id = `tab-${ids[i]}`;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', ids[i]);
  panels[i].setAttribute('role', 'tabpanel');
  panels[i].setAttribute('aria-labelledby', tab.id);
});
function show(chosen) {
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', i === chosen);
    tab.tabIndex = i === chosen ? 0 : -1;
    panels[i].hidden = i !== chosen;
  });
}
function choose(i) {
  show(i);
  history.replaceState(null, '', `#${ids[i]}`);
}
tabs.forEach((tab, i) => tab.addEventListener('click', () => choose(i)));
list.addEventListener('keydown', (event) => {
  const at = tabs.indexOf(event.target);
  const n = tabs.length;
  const to = { ArrowRight: (at + 1) % n, ArrowLeft: (at - 1 + n) % n, Home: 0, End: n - 1 }[event.key];
  if (to === undefined) return;
  event.preventDefault();
  choose(to);
  tabs[to].focus();
});
show(0);
== wrong tabs.js | giving the buttons tab roles but leaving all of them in the Tab order with no arrow keys
const list = document.querySelector('.tabs');
const tabs = [...list.querySelectorAll('button')];
const panels = [...document.querySelectorAll('section')];
const ids = panels.map((p) => p.id);
list.setAttribute('role', 'tablist');
list.setAttribute('aria-label', 'Shop information');
tabs.forEach((tab, i) => {
  tab.id = `tab-${ids[i]}`;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', ids[i]);
  panels[i].setAttribute('role', 'tabpanel');
  panels[i].setAttribute('aria-labelledby', tab.id);
});
function show(id) {
  const chosen = Math.max(ids.indexOf(id), 0);
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', i === chosen);
    panels[i].hidden = i !== chosen;
  });
}
tabs.forEach((tab, i) => tab.addEventListener('click', () => { show(ids[i]); history.replaceState(null, '', `#${ids[i]}`); }));
addEventListener('hashchange', () => show(location.hash.slice(1)));
show(location.hash.slice(1));
== why
Saying `role="tab"` is a promise: people who use a screen reader will now press the arrow keys, and expect the Tab key to leave the list. Interviewers ask for the roles and then check that you kept the promise. They also look for one `show` function with several callers, instead of click, key and address code each changing the page their own way. `replaceState` keeps five tab clicks from becoming five presses of Back.
@end
