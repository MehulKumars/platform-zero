---
title: What a page is made of
goal: Name the parts of any page, and build your first one by dragging them into place.
min: 12
---
Open three websites you use a lot. Under the colours, they share the same few parts: something that says where you are, a way to move around, the thing you came for, and an ending.

@sort Where does each piece belong?
== buckets
Header
Main
Footer
== items
1 The name of the site, linking to the front page | People look at the top corner to check where they are.
2 The recipe you searched for | It's why you came, so it's the main thing.
3 Privacy policy | Needed, but nobody comes for it.
1 Links to Menu, Rooms and Contact | The main places go at the top, on every page.
3 Company address and tax number | Expected at the end, out of the way.
2 The form that books a table | An action that belongs to this page.
== why
A page that puts things where people already look needs less explaining.
@end

Each part has its own HTML element. That isn't only tidiness: someone using a screen reader can jump straight to `main`, and skip the links they've heard on every page.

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
You've just written a page. Open the **Code** tab to read the HTML and CSS it stands for.
@end

## Every element has a job

@sort Pick the element by what it does, not by how it looks.
== buckets
Link
Button
Neither
== items
1 See all rooms | It goes to another page.
2 Add to basket | It does something here.
2 Open the filter panel | Nothing loads. The page changes.
1 Download the menu as a PDF | It leads to a file at an address.
3 "Open today until 22:00" | It's information. Making it look clickable would only confuse.
== why
Links go places. Buttons do things. People who use a keyboard feel the difference: a link follows on Enter, and a button presses on Enter or Space.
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
.big :: A greeting where the point should be | It's the first thing read, and it says nothing about the hotel. It also isn't a real heading.
.pale :: The best news is the hardest to read | Price and breakfast are why people book. Pale grey on white hides them.
.btn :: A button that says nothing | "Click here" doesn't say what happens, and a `div` can't be pressed with a keyboard.
== why
None of this needs a designer's eye. Ask three things: what is this page for, can everyone read it, and can everyone use it?
@end

@ask
? Do I have to use the same parts on every page?
Header, navigation and footer usually repeat, so people learn them once. What's inside `main` changes with every page.
? Is a `div` wrong?
No. It's the right choice when you only need a group for layout. Reach for it last, after checking whether an element with a meaning fits.
@end

@card What's the difference between a link and a button? :: A link goes somewhere. A button does something on this page.
@card Why use `main` instead of a `div`? :: People using a screen reader or keyboard can jump straight to it.
