---
title: What a page is made of
goal: Name the parts of a page and choose each element by what it does.
min: 20
v: 2
---
A friend sends you the website of a restaurant you've never heard of. You find its phone number in a few seconds, and nobody told you where to look. Pages share a shape.

@pic Three different sites, one shape
<svg viewBox="0 0 460 250">
  <rect class="box" x="10" y="10" width="140" height="200" rx="8"/>
  <rect class="box" x="160" y="10" width="140" height="200" rx="8"/>
  <rect class="box" x="310" y="10" width="140" height="200" rx="8"/>
  <rect class="main" x="18" y="18" width="124" height="28" rx="4"/>
  <rect class="main" x="168" y="18" width="124" height="28" rx="4"/>
  <rect class="main" x="318" y="18" width="124" height="28" rx="4"/>
  <rect class="open" x="18" y="54" width="124" height="70" rx="4"/>
  <path d="M28 138h104M28 152h80M28 166h96"/>
  <rect class="open" x="168" y="54" width="124" height="22" rx="4"/>
  <rect class="open" x="168" y="84" width="124" height="22" rx="4"/>
  <rect class="open" x="168" y="114" width="124" height="22" rx="4"/>
  <rect class="open" x="168" y="144" width="124" height="22" rx="4"/>
  <rect class="open" x="318" y="54" width="58" height="58" rx="4"/>
  <rect class="open" x="384" y="54" width="58" height="58" rx="4"/>
  <rect class="open" x="318" y="120" width="58" height="50" rx="4"/>
  <rect class="open" x="384" y="120" width="58" height="50" rx="4"/>
  <rect class="mark" x="18" y="180" width="124" height="22" rx="4"/>
  <rect class="mark" x="168" y="180" width="124" height="22" rx="4"/>
  <rect class="mark" x="318" y="180" width="124" height="22" rx="4"/>
  <text x="80" y="236">recipes</text>
  <text x="230" y="236">a bank</text>
  <text x="380" y="236">a shop</text>
</svg>
== alt
Three small pages side by side. The middle of each is different. All three have a band across the top and a thinner band across the bottom.
== note
The middle differs. The top and the bottom are where you expect them.
@end

The top is called the **header**, the middle is the **main** part and the bottom is the **footer**. You've used them for years. Try putting things in them.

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

## Every page has the same big parts

### Four parts to know

Most pages need only four big parts. **Navigation** is the set of links that take you around the site, and it usually sits inside the header.

@pic One page, four parts
<svg viewBox="0 0 460 290">
  <rect class="box" x="10" y="10" width="300" height="270" rx="10"/>
  <rect class="main" x="22" y="22" width="276" height="56" rx="6"/>
  <text class="start" x="34" y="55">Juniper</text>
  <rect class="box" x="150" y="34" width="136" height="32" rx="4"/>
  <text x="218" y="55">Bread  Visit</text>
  <rect class="open dash" x="22" y="88" width="276" height="130" rx="6"/>
  <text class="big" x="160" y="125">Fresh at seven</text>
  <path d="M70 148h180M90 168h140"/>
  <rect class="solid" x="120" y="184" width="80" height="20" rx="10"/>
  <rect class="mark" x="22" y="228" width="276" height="40" rx="6"/>
  <text x="160" y="253">12 Mill Road · Privacy</text>
  <text class="start code" x="326" y="44">header</text>
  <text class="start code" x="326" y="64">nav inside</text>
  <text class="start code" x="326" y="158">main</text>
  <text class="start code" x="326" y="253">footer</text>
</svg>
== alt
A page drawn as three bands. The header holds the name Juniper and a box of navigation links. The main part holds a headline, text and a button. The footer holds an address and a privacy link.
@end

### The parts have names in HTML

To a browser, each part is an **element**: a named building block of a page. The language that names them is **HTML**. You don't need to write much of it here, but its names say what every piece is for.

@anatomy html One element, taken apart
<h1>Juniper Bakery</h1>
== part <h1> :: Opening tag | Says what starts here. `h1` is the page's main heading.
== part Juniper Bakery :: Content | What the reader sees.
== part </h1> :: Closing tag | The slash says the element ends here.
@end

@word ~element, elements :: One named building block of a page, such as a heading, a link or a button.
@word ~tag, tags :: The name in angle brackets that opens or closes an element, such as `<main>`.

@rule The elements you'll meet most
| Element | Use it for |
|---|---|
| `<header>` | the top: the site's name and main links |
| `<nav>` | links that move you around the site |
| `<main>` | what this page is for. A page has **one** |
| `<footer>` | the end: contact, legal text, small links |
| `<h1>` to `<h6>` | headings |
| `<p>` | a paragraph of text |
| `<ul>`, `<ol>`, `<li>` | a list and its items (`<ol>` when order counts) |
| `<section>` | a part of the page with its own heading |
@end

### Boxes inside boxes

Elements sit inside one another. Here is the bakery page again, as HTML on one side and as boxes on the other.

@nest What's inside what
<header>
  <nav><a>Bread</a></nav>
</header>
<main>
  <h1>Fresh at seven</h1>
  <ul>
    <li>Rye</li>
  </ul>
</main>
<footer><p>12 Mill Road</p></footer>
@end

An `<a>` is a link. More about it in the next part.

### Headings make an outline

Headings work like a table of contents. Use one `<h1>` for the page's subject, `<h2>` for its parts and `<h3>` for parts of those. Don't skip a level on the way down, because people who listen to a page jump from heading to heading.

@pic A story club page, as an outline
<svg viewBox="0 0 460 190">
  <rect class="main" x="10" y="10" width="300" height="42" rx="8"/>
  <text x="160" y="36">h1  Saturday story club</text>
  <path d="M30 52v106h30M30 94h30"/>
  <rect class="box" x="60" y="74" width="250" height="40" rx="8"/>
  <text x="185" y="99">h2  When and where</text>
  <rect class="box" x="60" y="138" width="250" height="40" rx="8"/>
  <text x="185" y="163">h2  What to bring</text>
  <text class="start soft" x="330" y="36">the subject</text>
  <text class="start soft" x="330" y="128">its parts</text>
</svg>
== alt
An outline. One level 1 heading, Saturday story club, with two level 2 headings under it: When and where, and What to bring.
@end

Now build a header and a main part yourself, by dragging elements.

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
You've written a page. Open the **Code** tab to read the HTML it stands for.
@end

## Links go places, buttons do things

### Ask what happens

A link and a button can look exactly the same, so looks can't tell you which to use. Ask what happens when someone uses it.

@pic Where do you end up?
<svg viewBox="0 0 460 250">
  <text x="115" y="24">A link</text>
  <text x="345" y="24">A button</text>
  <rect class="box" x="15" y="40" width="90" height="120" rx="8"/>
  <rect class="box" x="125" y="40" width="90" height="120" rx="8"/>
  <rect class="main" x="27" y="110" width="66" height="26" rx="13"/>
  <rect class="main" x="137" y="56" width="66" height="50" rx="4"/>
  <path d="M93 123c24 0 20-42 40-42"/>
  <path class="solid" d="M130 75l10 6-10 6z"/>
  <rect class="box" x="300" y="40" width="90" height="120" rx="8"/>
  <rect class="main" x="312" y="110" width="66" height="26" rx="13"/>
  <rect class="mark" x="312" y="56" width="66" height="36" rx="4"/>
  <path d="M345 108V96"/>
  <path class="solid" d="M339 100l6-10 6 10z"/>
  <text x="115" y="192">goes to another</text>
  <text x="115" y="214">page or place</text>
  <text x="345" y="192">changes or sends</text>
  <text x="345" y="214">something here</text>
</svg>
== alt
On the left, pressing a link on one page takes you to a second page. On the right, pressing a button changes something on the same page.
@end

If it has an address you could bookmark or send to a friend, it's a **link**, written `<a href="rooms.html">`. The `href` is that address. If it changes or sends something, it's a `<button>`.

@word ~link, links :: Something you follow to reach an address, written `<a>` in HTML.
@word ~button, buttons :: Something you press to do a thing on the page or send a form, written `<button>`.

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

### A box that only looks right

A `<div>` is an element with no meaning: a plain box. With some extra code it can respond to a mouse click, and with the right styling it looks like a button. A lot is still missing.

@pic What a real button gives you for free
<svg viewBox="0 0 460 210">
  <rect class="good" x="10" y="10" width="215" height="190" rx="10"/>
  <rect class="bad" x="235" y="10" width="215" height="190" rx="10"/>
  <text class="code" x="117" y="40">&lt;button&gt;</text>
  <text class="code" x="342" y="40">&lt;div&gt;</text>
  <text x="117" y="78">mouse click</text>
  <text x="117" y="108">Tab reaches it</text>
  <text x="117" y="138">Enter and Space</text>
  <text x="117" y="168">read as "button"</text>
  <text x="342" y="78">mouse click</text>
  <text class="soft" x="342" y="108">Tab skips it</text>
  <text class="soft" x="342" y="138">keys do nothing</text>
  <text class="soft" x="342" y="168">read as plain text</text>
</svg>
== alt
A button element can be clicked, reached with Tab, pressed with Enter and Space, and a screen reader calls it a button. A div only reacts to the mouse.
== note
A **screen reader** is a program that reads pages aloud.
@end

On a keyboard, **Tab** moves to the next control. Enter follows a link. Enter or Space presses a button. Real elements do this without any work from you.

@web html Give the bakery real elements
Both controls on this page are `div`s. Turn the first into a link to `bread.html` and the second into a button. Keep each `class` and `id`, so the looks and the counting still find them.

The first line, `<link rel="stylesheet" href="style.css">`, loads the looks. The last, `<script src="app.js">`, loads the counting. Leave both as they are.
== file index.html
<link rel="stylesheet" href="style.css">
<main>
  <h1>Juniper Bakery</h1>
  <div class="link" id="bread">See this week's bread</div>
  <div class="button" id="add">Add a loaf</div>
  <p id="count">Loaves: 0</p>
</main>
<script src="app.js"></script>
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
<link rel="stylesheet" href="style.css">
<main>
  <h1>Juniper Bakery</h1>
  <a href="bread.html" class="link" id="bread">See this week's bread</a>
  <button type="button" class="button" id="add">Add a loaf</button>
  <p id="count">Loaves: 0</p>
</main>
<script src="app.js"></script>
== wrong index.html | telling the browser the div is a button and making it focusable, which still leaves Enter and Space doing nothing
<link rel="stylesheet" href="style.css">
<main>
  <h1>Juniper Bakery</h1>
  <a href="bread.html" class="link" id="bread">See this week's bread</a>
  <div role="button" tabindex="0" class="button" id="add">Add a loaf</div>
  <p id="count">Loaves: 0</p>
</main>
<script src="app.js"></script>
== wrong index.html | using a button for something that goes to another page
<link rel="stylesheet" href="style.css">
<main>
  <h1>Juniper Bakery</h1>
  <button type="button" class="link" id="bread">See this week's bread</button>
  <button type="button" class="button" id="add">Add a loaf</button>
  <p id="count">Loaves: 0</p>
</main>
<script src="app.js"></script>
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

## Work the way people expect

### Habits come with the visitor

People spend most of their time on other sites, so they expect yours to work like those. This is **Jakob's law**, named after the usability researcher Jakob Nielsen.

@pic Where people look without thinking
<svg viewBox="0 0 460 250">
  <rect class="box" x="10" y="40" width="440" height="200" rx="10"/>
  <rect class="main" x="24" y="54" width="90" height="34" rx="6"/>
  <text x="69" y="76">logo</text>
  <rect class="main" x="340" y="54" width="96" height="34" rx="6"/>
  <text x="388" y="76">basket</text>
  <rect class="box" x="140" y="54" width="180" height="34" rx="17"/>
  <text class="soft" x="230" y="76">search</text>
  <path d="M40 130h300M40 150h240M40 170h270"/>
  <rect class="mark" x="24" y="194" width="412" height="34" rx="6"/>
  <text x="230" y="216">contact · privacy · opening hours</text>
  <text class="soft" x="69" y="24">goes home</text>
  <text class="soft" x="230" y="24">near the top</text>
  <text class="soft" x="388" y="24">top right</text>
</svg>
== alt
A page with the logo at the top left, search in the middle of the top, the basket at the top right, and contact details at the bottom.
@end

This covers where things are and how they behave, such as underlined words being links. Your photos, words, colours and what you offer can be unlike anyone else's. To break a convention, have a reason you can test: show people both versions and see whether they manage the task.

@quiz A bookshop's designer moves the search box into the footer, "so our site feels different". What's the soundest reply?
- Never change anything that other sites do | Too strong. Conventions change, and a tested improvement is worth having.
+ Keep search where people look for it, and be different in what we show. If we move it, watch people try to find a book first | Right. The difference people enjoy costs them nothing here, and the risky part gets tested before it ships.
- It's fine, because people will learn it after a visit or two | Many visitors come once. If they can't find search on that visit, they leave before learning anything.
- Conventions make sites boring, so go ahead | Looking different and behaving differently are separate choices. A search box in an odd place only makes people hunt.
@end

Now a page that breaks several things at once. It uses nothing you haven't met.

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

## Plan a page before its looks

### Start with the visitor

Here is how a café's page gets planned before anyone picks a colour. Follow the order: what people came for, what there is to say, which part holds it, and only then which element.

@walk text A page for a café, decided in order
== step
| row Visitor wants: to know if it's open | to see the food | to find it | to book for a group
Start with what the visitor came to do. This list decides everything after it. "Our story" isn't on it, so the story can't take the best spot.
== step
| row Content: opening hours | menu | address and map | group booking form | café name | our story
Then write down every piece of content, including the pieces the café wants to show.
== step
| row Header: café name | links to Menu and Visit
| row Main: today's hours | menu highlights | address | book for a group
| row Footer: our story | privacy | phone
| ask: The owner wants "our story" at the top of the main part. Where does the list of visitor wants put it? :: lower down or in the footer | first, because the owner cares most | in the header next to the name
Each piece gets a part. The header holds what repeats on every page. The main part holds what this page is for, in the order visitors need it.
== step
| row Elements: header | nav | main | h1 | h2 | ul | a | button | form | footer
Only now do you choose elements, each for what the content **is**. A list of dishes is a list. A way to another page is a link. The thing that sends the booking is a button.
@end

### Your turn, from a brief

This time there's no picture, only what a museum asked for. Read it once for the visitor, once for the content.

@studio A page from a written brief
No picture this time. The brief: **Oakfield Museum** wants a page for its Saturday story club. The header has the museum's name and links to **Events** and **Opening hours**. The page is about the story club: a title, a sentence on who it's for (ages 4 to 7), a part headed **When and where**, a part headed **What to bring** with a list of at least two things, and a button to save a place. The footer has the address, 12 Mill Road, and a **Privacy** link.
== start
header
  text "Oakfield Museum" weight=bold
== solution
header
  text "Oakfield Museum" weight=bold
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
You turned a page of notes into parts and elements. That's the order of the café walkthrough: what people need, the content, the parts, then the elements.
@end

@deep The parts a screen reader can jump between
`header`, `nav`, `main` and `footer` become **landmarks**, named regions that screen reader users can jump between with a key press. A `header` or `footer` placed inside an `article` or `section` belongs to that piece and isn't a landmark for the whole page. When a page has two `nav`s, give each a name with `aria-label`, such as `aria-label="Account"`, so they can be told apart.
@end

@ask
? Do I have to use the same parts on every page?
Header, navigation and footer usually repeat, so people learn them once. What's inside `<main>` changes with every page.
? Is a `div` wrong?
No. It's the right choice when you only need a group for layout. Use it after checking whether an element with a meaning fits.
? Should a link ever look like a button?
It can. "Book a table" may go to a booking page and be styled as a button so it stands out. Keep it a link in the HTML, so it still behaves like one.
? An interviewer asks why meaning matters if it looks the same. What do I say?
Keyboards, screen readers and search engines act on the element, not on its looks. Give one example, such as Tab skipping a `div`.
@end

@card What's the difference between a link and a button? :: A link goes to an address (Enter, and it can open in a new tab). A button does something here (Enter and Space).
@card Why is a <code>div</code> with a click handler a poor button? :: Tab skips it, keys don't press it and a screen reader doesn't call it a button.
@card What does Jakob's law ask of you? :: Work like the sites people already know, and depart from that only for a reason you can test.
