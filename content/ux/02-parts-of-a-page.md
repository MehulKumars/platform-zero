---
title: What a page is made of
goal: Name the parts of a page and choose each element by what it does.
min: 25
---
Open three websites you use a lot. Under the colours, they share a few parts: something that says where you are, a way to move around, the thing you came for, and an ending.

@sort Where does each piece belong on a recipe site?
== buckets
Header
Main
Footer
== items
1 The name of the site, linking to the front page | People look at the top corner to check where they are.
2 The soup recipe you searched for | It's why you came, so it's the main thing.
3 Privacy policy | Needed, but nobody comes for it.
1 Links to Recipes, Seasons and Contact | The main places go at the top, on every page.
3 The company's address and tax number | People expect these at the end, out of the way.
2 The box for rating this recipe | It's an action that belongs to this page only.
== why
You probably didn't need instructions. You've seen these parts in these places hundreds of times, and a page that puts things where people already look needs less explaining.
@end

## Three words that get mixed up

The **interface** is what you touch and read: the buttons, fields, words and pictures on the screen. **Visual design** is how those look, meaning colour, type and spacing. **User experience**, shortened to **UX**, is everything that happens to the person while they try to get something done.

Say you book a table online. The booking button is interface, and its green colour is visual design. Whether the confirmation message arrives, and whether the restaurant has your table when you walk in, are part of the experience too, although one of them happens off screen. A lovely screen can sit inside a bad experience.

## Plan the parts before the looks

Here is how a café's page gets planned, before anyone picks a colour.

@walk text A page for a café, decided in order
== step
| row Visitor wants: to know if it's open | to see the food | to find it | to book for a group
Start with the visitor and what they came to do. This list decides everything after it. "Our story" isn't on it, so the story can't take the best spot.
== step
| row Content: opening hours | menu | address and map | group booking form | café name | our story
Then write down every piece of content, including the pieces the café wants to show.
== step
| row Header: café name | links to Menu and Visit
| row Main: today's hours | menu highlights | address | book for a group
| row Footer: our story | privacy | phone
| ask: The owner wants "our story" at the top of the main part. Where does the list of visitor wants put it? :: lower down or in the footer | first, because the owner cares most | in the header next to the name
Each piece gets a part. The header holds what repeats on every page. The main part holds what this page is for, in the order visitors need it. The story goes near the end, where someone curious can still find it.
== step
| row Elements: header | nav | main | h1 | h2 | ul | a | button | form | footer
Only now do you choose **elements**, the named building blocks of HTML. Each one is chosen for what the content **is**: a list of dishes is a list (`ul`), a way to another page is a link (`a`), the thing that sends the form is a `button`.
@end

@rule What each element means
| Element | Use it for |
|---|---|
| `header` | the top of the page: the site's name and main links |
| `nav` | a group of links that move you around the site |
| `main` | what this page is for. A page has **one** |
| `footer` | the end: contact, legal text, small links |
| `h1` to `h6` | headings. Together they make the page's outline |
| `ul`, `ol`, `li` | a list of things of one kind (`ol` when order matters) |
| `a` | a link: it takes you to an address |
| `button` | it does something on this page, or sends a form |
| `input` with a `label` | a form field, and the words that say what to type |

Headings work like a table of contents. Use one `h1` for the page's subject, `h2` for its parts and `h3` for parts of those, and don't skip a level on the way down.
@end

@why Why HTML describes meaning and leaves looks to CSS
HTML says what a thing **is**. CSS, the language for styling, says how it looks. Because they're separate, a program can act on the meaning without seeing the screen.

A screen reader, which reads pages aloud, can jump straight to `main` or list every heading. A search engine can tell the title from the small print. A browser gives a `button` keyboard support without any code from you. A box that only looks like a button gets none of this, however good the CSS is.
@end

@studio Build a front page
Bluebird is a small lakeside restaurant. Give it a page with a **header** holding its name and a link to the menu, and a **main** area with a big heading, one sentence, and a button that says what it does.
== start
header
  text "Bluebird" weight=bold
== solution
header
  text "Bluebird" weight=bold
  nav
    link "Menu" to=/menu
main
  heading "Dinner by the lake" level=1
  text "Fresh fish and garden vegetables, every evening from six."
  button "Book a table"
== tests
test('the header holds the name and a link to the menu', () => {
  expect($('header')).toHaveTextContent('Bluebird');
  expect(within($('header')).getByRole('link', { name: /menu/i })).toBeVisible();
});
test('one main area, with one level 1 heading', () => {
  expect($$('main')).toHaveLength(1);
  expect($$('main h1')).toHaveLength(1);
});
test('a sentence and a button inside main', () => {
  expect($$('main p').length).toBeGreaterThan(0);
  expect($('main button')).toBeVisible();
});
== hint
Drag **Navigation** into the header, then drop a **Link** inside it.
== hint
Drag **Main** below the header. Put a **Heading** in it and set its level to 1.
== why
You've written a page. Open the **Code** tab to read the HTML and CSS it stands for.
@end

## Links go places, buttons do things

The two can be styled to look identical, so looks can't tell you which one to use. Ask what happens when it's used.

@sort Pick the element by what it does.
== buckets
Link
Button
Neither
== items
1 See all rooms | It goes to another page.
2 Add to basket | It does something here.
2 Open the filter panel | Nothing loads. The page you're on changes.
1 Download the menu as a PDF | It leads to a file at an address.
3 "Open today until 22:00" | It's information. Making it look clickable would only confuse.
== why
If it has an address of its own, something you could bookmark or send to a friend, it's a link. If it changes or sends something, it's a button.
@end

A **`div`** is an element with no meaning: a plain box. With a little script you can make one react to a mouse click. Try what that leaves out.

@demo html Two buttons that look the same
Click both with the mouse. Then click the line of text above them, press **Tab** to move with the keyboard, and press **Enter** or **Space**.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <p>Two ways to make "Add to basket".</p>
  <div class="btn" id="fake">Add (made from a div)</div>
  <button class="btn" type="button" id="real">Add (made from a button)</button>
  <p role="status" id="log">Basket: 0</p>
  <script src="app.js"></script>
</body>
</html>
== file style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 20px; }
.btn { display: block; margin: 0 0 12px; font: inherit; padding: 10px 18px; border: 0; border-radius: 8px; background: #1f5fbf; color: white; width: 15rem; text-align: center; cursor: pointer; }
.btn:focus-visible { outline: 3px solid #f0a500; outline-offset: 2px; }
== file app.js
let count = 0;
for (const el of document.querySelectorAll('.btn')) {
  el.addEventListener('click', () => {
    count += 1;
    document.querySelector('#log').textContent = `Basket: ${count}`;
  });
}
== tests
test('Tab skips the div and lands on the button', async () => {
  await user.tab();
  expect($('#real')).toHaveFocus();
});
test('the button works with Enter and Space, the div only with a mouse', async () => {
  $('#real').focus();
  await user.keyboard('{Enter}');
  await user.keyboard(' ');
  expect($('#log')).toHaveTextContent('Basket: 2');
  await user.click($('#fake'));
  expect($('#log')).toHaveTextContent('Basket: 3');
});
== why
Tab never stops on the `div`, so someone without a mouse can't add anything with it. A screen reader also reads it as ordinary text. The `button` gets focus, both keys and its role for free.
@end

@quiz You've tabbed to two controls: a link called "Room prices" and a button called "Show more". What does the keyboard do?
- Enter and Space both work on each of them | Space on a link scrolls the page, as it does elsewhere. Only Enter follows a link.
+ Enter follows the link. Enter or Space presses the button | Right. A link can also be opened in a new tab, for example with Ctrl or Cmd and a click, which a button can't.
- Space follows the link and Enter presses the button | Enter is the key that follows a link. The button accepts either.
- Neither works until a script adds keyboard support | Real `a` and `button` elements come with it. Only look-alikes such as a `div` need it added.
@end

@web html Give the bakery real elements
Both controls on this page are `div`s. Change `index.html` so that "See this week's bread" is a link to `bread.html`, written `<a href="bread.html">`, and "Add a loaf" is a `<button type="button">`. Keep each one's `class` and `id`, so the styling and the script still find them.
== file index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <main>
    <h1>Juniper Bakery</h1>
    <div class="link" id="bread">See this week's bread</div>
    <div class="button" id="add">Add a loaf</div>
    <p role="status" id="count">Loaves: 0</p>
  </main>
  <script src="app.js"></script>
</body>
</html>
== lock style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; padding: 24px; }
main { display: grid; gap: 12px; justify-items: start; }
h1, p { margin: 0; }
.link { color: #1f5fbf; text-decoration: underline; }
.button { font: inherit; padding: 10px 18px; border: 0; border-radius: 8px; background: #1f5fbf; color: white; }
== lock app.js
let loaves = 0;
document.querySelector('#add').addEventListener('click', () => {
  loaves += 1;
  document.querySelector('#count').textContent = `Loaves: ${loaves}`;
});
== solve index.html
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <main>
    <h1>Juniper Bakery</h1>
    <a href="bread.html" class="link" id="bread">See this week's bread</a>
    <button type="button" class="button" id="add">Add a loaf</button>
    <p role="status" id="count">Loaves: 0</p>
  </main>
  <script src="app.js"></script>
</body>
</html>
== wrong index.html | telling the browser the div is a button and making it focusable, which still leaves Enter and Space doing nothing
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <main>
    <h1>Juniper Bakery</h1>
    <a href="bread.html" class="link" id="bread">See this week's bread</a>
    <div role="button" tabindex="0" class="button" id="add">Add a loaf</div>
    <p role="status" id="count">Loaves: 0</p>
  </main>
  <script src="app.js"></script>
</body>
</html>
== wrong index.html | using a button for something that goes to another page
<!doctype html>
<html lang="en">
<head><link rel="stylesheet" href="style.css"></head>
<body>
  <main>
    <h1>Juniper Bakery</h1>
    <button type="button" class="link" id="bread">See this week's bread</button>
    <button type="button" class="button" id="add">Add a loaf</button>
    <p role="status" id="count">Loaves: 0</p>
  </main>
  <script src="app.js"></script>
</body>
</html>
== tests
test('the bread list is a link with an address', () => {
  const link = screen.getByRole('link', { name: /bread/i });
  expect(link.getAttribute('href') || '').toContain('bread');
});
test('Tab reaches Add a loaf', async () => {
  const add = screen.getByRole('button', { name: /add a loaf/i });
  for (let i = 0; i < 4 && document.activeElement !== add; i++) await user.tab();
  expect(add).toHaveFocus();
});
test('Enter and Space each add a loaf', async () => {
  screen.getByRole('button', { name: /add a loaf/i }).focus();
  await user.keyboard('{Enter}');
  await user.keyboard(' ');
  expect($('#count')).toHaveTextContent('Loaves: 2');
});
== hint
Change the opening tag **and** the closing tag of each `div`.
== hint
The link is `<a href="bread.html" class="link" id="bread">`. The button is `<button type="button" class="button" id="add">`.
== why
The page looks the same as before. It now works with a keyboard and a screen reader, and you wrote no extra code for that. `type="button"` says this button sends no form.
@end

@inspect Find four problems
Click everything on this page that would trip someone up.
== html
<header><b>Hotel Pine</b><span class="nav">Rooms Prices</span></header>
<main>
  <p class="big">Welcome to our website</p>
  <img class="pic" alt="">
  <p class="pale">Rooms from €80, breakfast included</p>
  <div class="btn">Click here</div>
</main>
== css
:host { font: 16px/1.5 system-ui; color: #1f2933; }
header { display: flex; justify-content: space-between; padding: 12px; border-bottom: 1px solid #ccd4dd; }
main { display: grid; gap: 12px; padding: 16px; justify-items: start; }
.big { font-size: 28px; font-weight: 700; margin: 0; }
.pic { width: 100%; height: 90px; background: linear-gradient(120deg, #9db1c7, #dbe3ec); }
.pale { color: #b9c1ca; margin: 0; }
.btn { background: #1f5fbf; color: white; padding: 10px 18px; border-radius: 8px; }
== issues
.nav :: Words that should be links | "Rooms" and "Prices" look like a menu but go nowhere, and a keyboard can't reach them.
.big :: A greeting where the point should be | It's the first thing read and it says nothing about the hotel. It also isn't a real heading, only big text.
.pale :: The best news is the hardest to read | Price and breakfast are why people book. Pale grey on white hides them.
.btn :: A button that says nothing | "Click here" doesn't say what happens, and a `div` can't be pressed with a keyboard.
== why
None of this needs a designer's eye. Ask three things: what is this page for, can everyone read it, and can everyone use it?
@end

## People arrive with habits

**Jakob's law**, named after the usability researcher Jakob Nielsen, says that people spend most of their time on other sites, so they expect yours to work like those. They expect the logo top left to go home, underlined or coloured words to be links, and the basket near the top right.

Convention covers where things are and how they behave. Your photos, words, colours and the thing you offer can be unlike anyone else's. When you do want to break a convention, have a reason you can test: show both versions to people and see whether they manage the task.

@quiz A bookshop's designer moves the search box into the footer, "so our site feels different". What's the soundest reply?
- Never change anything that other sites do | Too strong. Conventions change, and a tested improvement is worth having.
+ Keep search where people look for it, and be different in what we show. If we move it, watch people try to find a book first | Right. The difference people enjoy costs them nothing here, and the risky part gets tested before it ships.
- It's fine, because people will learn it after a visit or two | Many visitors come once. If they can't find search on that visit, they leave before learning anything.
- Conventions make sites boring, so go ahead | Looking different and behaving differently are separate choices. A search box in an odd place only makes people hunt.
@end

@studio A page from a written brief
No picture this time. The brief: **Oakfield Library** wants a page for its Saturday story club. The header has the library's name and links to **Events** and **Opening hours**. The page is about the story club: a title, a sentence on who it's for (ages 4 to 7), a part headed **When and where**, a part headed **What to bring** with a list of at least two things, and a button to save a place. The footer has the address, 12 Mill Road, and a **Privacy** link.
== start
header
  text "Oakfield Library" weight=bold
== solution
header
  text "Oakfield Library" weight=bold
  nav
    link "Events" to=/events
    link "Opening hours" to=/hours
main
  heading "Saturday story club" level=1
  text "Stories and drawing for children aged 4 to 7."
  section gap=2
    heading "When and where" level=2 size=3
    text "Saturdays at 10:00, in the children's corner."
  section gap=2
    heading "What to bring" level=2 size=3
    list
      text "A cushion to sit on"
      text "A grown-up, who stays in the building"
  button "Save a place"
footer
  text "12 Mill Road, Oakfield" size=1
  link "Privacy" to=/privacy size=1
== tests
test('the header has the name and two links inside a nav', () => {
  expect($('header')).toHaveTextContent(/oakfield/i);
  expect($$('header nav a').length).toBeGreaterThanOrEqual(2);
});
test('one main area, titled by one level 1 heading', () => {
  expect($$('main')).toHaveLength(1);
  expect($$('h1')).toHaveLength(1);
  expect($$('main h1')).toHaveLength(1);
});
test('two parts headed with level 2 headings', () => {
  expect($$('main h2').length).toBeGreaterThanOrEqual(2);
});
test('the things to bring are a list', () => {
  expect($$('main ul li').length).toBeGreaterThanOrEqual(2);
});
test('a button in main that says what it does', () => {
  const b = within($('main')).getByRole('button');
  expect(b.textContent.trim()).not.toMatch(/^(submit|click here|ok|button|save)$/i);
});
test('the footer has the address and a privacy link', () => {
  expect($('footer')).toHaveTextContent(/mill road/i);
  expect(within($('footer')).getByRole('link', { name: /privacy/i })).toBeVisible();
});
== hint
Work from the top: finish the header with a **Navigation** holding two links, then add **Main** and **Footer** below it, not inside it.
== hint
Inside Main, each headed part is a **Section** with a level 2 **Heading**. The things to bring go in a **List**, with one **Text** for each.
== why
You turned a paragraph from a client into parts and elements. That's the order of the café walkthrough: what people need, the content, the parts, then the elements.
@end

@deep The parts a screen reader can jump between
`header`, `nav`, `main` and `footer` become **landmarks**, named regions that screen reader users can jump between with a key press. A `header` or `footer` placed inside an `article` or `section` belongs to that piece and isn't a landmark for the whole page. When a page has two `nav`s, give each a name with `aria-label`, such as `aria-label="Account"`, so they can be told apart.
@end

@ask
? Do I have to use the same parts on every page?
Header, navigation and footer usually repeat, so people learn them once. What's inside `main` changes with every page.
? Is a `div` wrong?
No. It's the right choice when you only need a group for layout. Reach for it last, after checking whether an element with a meaning fits.
? Should a link ever look like a button?
It can. "Book a table" may go to a booking page and be styled as a button so it stands out. Keep it an `a` in the HTML, so it still behaves like a link.
@end

@card What's the difference between a link and a button? :: A link goes to an address (Enter, and it can open in a new tab). A button does something here (Enter and Space).
@card Why is a <code>div</code> with a click handler a poor button? :: Tab skips it, keys don't press it and a screen reader doesn't call it a button.
@card What does Jakob's law ask of you? :: Work like the sites people already know, and depart from that only for a reason you can test.
