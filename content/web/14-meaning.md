---
title: Name the parts of a page
goal: Mark the top, the menu, the main content and the bottom of a page.
min: 14
v: 2
---
Some people never see your page. They hear it. A **screen reader** is a program that reads a page aloud, and people who can't see well use one all day.

It can only tell them what your tags say. Here is a page for a radio station that says more than you're used to.

@see html Four names you haven't met yet
<header>
  <h1>Radio Tamarind</h1>
</header>
<nav>
  <a href="shows.html">Shows</a>
  <a href="listen.html">Listen</a>
</nav>
<main>
  <p>Local voices, all day, on 94.2.</p>
</main>
<footer>
  <p>12 Harbour Street</p>
</footer>
@end

@quiz What did `<header>`, `<main>` and `<footer>` change about how the page looks?
+ Nothing you can see | Right. They give a part of the page a name. How it looks is still up to CSS.
- They made the text inside bigger | The big text comes from the `<h1>`. Take `<header>` away and it stays as big.
- They drew a line between the parts | No line appears. The space you see comes from the heading and the paragraphs.

@end

@word screen reader, screen readers :: A program that reads what's on the screen aloud, or sends it to a braille display.

## Top, middle and bottom

Most pages have three areas. At the top there's the name of the site. In the middle is what you came for. At the bottom is the small print.

Each has an element, and you put other elements inside it.

@pic Three areas of a page
<svg viewBox="0 0 460 270">
  <rect class="box" x="10" y="10" width="440" height="250" rx="8"/>
  <rect class="mark" x="26" y="26" width="200" height="56" rx="8"/>
  <text class="code" x="126" y="59">&lt;header&gt;</text>
  <text class="start" x="246" y="59">name of the site</text>
  <rect class="main" x="26" y="94" width="200" height="104" rx="8"/>
  <text class="code" x="126" y="151">&lt;main&gt;</text>
  <text class="start" x="246" y="151">what you came for</text>
  <rect class="mark" x="26" y="210" width="200" height="34" rx="8"/>
  <text class="code" x="126" y="232">&lt;footer&gt;</text>
  <text class="start" x="246" y="232">small print</text>
</svg>
== alt
A page with a header at the top for the name of the site, a main area in the middle for what you came for, and a footer at the bottom for small print.
@end

### What each one holds

`<header>` holds what introduces the page. `<main>` holds what this page is about, and a page has only one. `<footer>` holds things like the address and who made the site.

A screen reader can jump straight to `<main>`, so its user doesn't have to hear the top of every page again.

@web html Give the areas their names
This page has everything it needs, in the right order. Wrap the top part in `<header>`, the middle part in `<main>` and the address in `<footer>`. Each one needs a closing tag.
== file index.html
<h1>Radio Tamarind</h1>

<h2>On air now</h2>
<p>The breakfast show with Ama.</p>

<p>12 Harbour Street</p>
== solve index.html
<header>
  <h1>Radio Tamarind</h1>
</header>
<main>
  <h2>On air now</h2>
  <p>The breakfast show with Ama.</p>
</main>
<footer>
  <p>12 Harbour Street</p>
</footer>
== wrong index.html | putting the opening tags in and forgetting to close each one before the next
<header>
  <h1>Radio Tamarind</h1>
<main>
  <h2>On air now</h2>
  <p>The breakfast show with Ama.</p>
<footer>
  <p>12 Harbour Street</p>
== tests
test('the station name is in the header', () => {
  expect($('header > h1'), 'Put <header> before the <h1> and </header> after it').toBeTruthy();
});
test('the show is in main', () => {
  expect($('main > h2'), 'The section title belongs inside <main>').toBeTruthy();
  expect($('main > p')).toHaveTextContent('breakfast');
});
test('the address is in the footer', () => {
  expect($('footer > p'), 'Wrap the address in <footer>').toHaveTextContent('Harbour Street');
});
test('the three areas sit side by side, not inside each other', () => {
  expect($('header main'), 'Close </header> before <main> starts').toBeNull();
  expect($('main footer'), 'Close </main> before <footer> starts').toBeNull();
});
== hint
Start at the top. Write `<header>` on a new line above the `<h1>`, and `</header>` on a new line under it.
== hint
`<main>` opens above `<h2>` and closes under the first paragraph. The footer goes around the last line.
== why
The page looks the same as before. A program reading it now knows where the content starts and ends.
@end

## A box for the menu

Sites have a row of links that take you around: Shows, Listen, About. That set of links goes in a `<nav>`, short for navigation.

@see html The station's menu
<nav>
  <a href="shows.html">Shows</a>
  <a href="listen.html">Listen</a>
  <a href="about.html">About us</a>
</nav>
@end

Use it for the main sets of links. One link in the middle of a sentence stays where it is, without a `<nav>` around it.

You'll often see the menu inside the `<header>`. That's fine too.

@pic The menu inside the header
<svg viewBox="0 0 460 225">
  <rect class="box" x="10" y="10" width="440" height="205" rx="8"/>
  <rect class="dash" x="26" y="26" width="408" height="104" rx="8"/>
  <text class="start big" x="46" y="58">Radio Tamarind</text>
  <text class="end code" x="414" y="58">&lt;header&gt;</text>
  <rect class="mark" x="46" y="72" width="368" height="44" rx="8"/>
  <text class="code" x="100" y="100">&lt;nav&gt;</text>
  <text x="230" y="100">Shows</text>
  <text x="330" y="100">Listen</text>
  <rect class="main" x="26" y="142" width="408" height="58" rx="8"/>
  <text class="code" x="230" y="177">&lt;main&gt;</text>
</svg>
== alt
The header holds the station name and, under it, a nav with the links Shows and Listen. The main area comes below the header.
@end

@sort Where does each piece of the station's page belong?
== buckets
header
nav
main
footer
== items
1 The station's logo and name, at the top of the page | It introduces the whole page.
2 Links to Shows, Listen and About us | It's the set of links for getting around the site.
3 This week's interview with a fisherman | It's what you came to this page for.
4 "Made by volunteers since 2009" at the very bottom | Small print about the site goes in the footer.
3 The timetable of today's shows, on the page called Today | On that page, the timetable is the content.
== why
One question sorts them all: what is this piece for?
@end

## Parts inside the middle

A long `<main>` has parts of its own. Three elements name them.

| Element | Ask yourself |
|---|---|
| `<section>` | Is it one part of this page, with a heading of its own? |
| `<article>` | Would it still make sense if someone copied it somewhere else? A news story does. |
| `<aside>` | Is it extra, so the page would be fine without it? |

@pic Inside main
<svg viewBox="0 0 460 270">
  <rect class="main" x="10" y="10" width="440" height="250" rx="8"/>
  <text class="start code" x="26" y="36">&lt;main&gt;</text>
  <rect class="box" x="26" y="50" width="408" height="60" rx="8"/>
  <text class="start code" x="42" y="86">&lt;article&gt;</text>
  <text class="end" x="418" y="86">a news story</text>
  <rect class="box" x="26" y="122" width="408" height="60" rx="8"/>
  <text class="start code" x="42" y="158">&lt;section&gt;</text>
  <text class="end" x="418" y="158">this week's plans</text>
  <rect class="mark" x="26" y="194" width="408" height="50" rx="8"/>
  <text class="start code" x="42" y="225">&lt;aside&gt;</text>
  <text class="end" x="418" y="225">an extra</text>
</svg>
== alt
Inside main are three boxes: an article holding a news story, a section holding the plans for the week, and an aside holding an extra.
@end

@see html One story, one part, one extra
<main>
  <article>
    <h2>The old pier reopens</h2>
    <p>Families walked to the end on Sunday.</p>
  </article>
  <section>
    <h2>Coming up this week</h2>
    <p>Poetry on Friday, football on Saturday.</p>
  </section>
  <aside>
    <p>Fancy hosting a show? Write to us.</p>
  </aside>
</main>
@end

### When none of them fits

You already know `<div>`. It's the box with no meaning. Use it when you want to group things to style them and none of these names fits.

@sort Section, article or aside?
== buckets
section
article
aside
== items
2 A review of a new album, with its title and the writer's name | Copy it to another site and it still makes sense.
1 The part of the home page headed "Our presenters" | One part of this page, with its own heading.
3 A small box saying the station also has a podcast | The page works without it.
2 One listener's letter, printed in full with a title | It stands on its own.
== why
If you'd list it in a table of contents, it's usually a `<section>`. If you could pass it around alone, it's an `<article>`.
@end

## The mix-up with head

`<head>` and `<header>` sound alike and do different jobs. `<head>` holds information about the page, such as its `<title>`, and nothing in it is shown. `<header>` is a visible top part, inside `<body>`.

@pic One is hidden, one is on the page
<svg viewBox="0 0 460 225">
  <rect class="dash" x="10" y="10" width="440" height="54" rx="8"/>
  <text class="code" x="72" y="43">&lt;head&gt;</text>
  <text class="soft" x="290" y="43">about the page, not shown</text>
  <rect class="box" x="10" y="76" width="440" height="140" rx="8"/>
  <text class="start code" x="26" y="102">&lt;body&gt;</text>
  <rect class="mark" x="26" y="114" width="408" height="42" rx="8"/>
  <text class="code" x="90" y="141">&lt;header&gt;</text>
  <text x="290" y="141">you see this</text>
  <rect class="main" x="26" y="164" width="408" height="40" rx="8"/>
  <text class="code" x="90" y="189">&lt;main&gt;</text>
</svg>
== alt
The head sits above the body and is not shown. The header is inside the body, at the top, above main.
@end

@spot html The browser gets confused by one of these. Which line?
== code
<body>  ~~ Everything you see starts here.
  <head>  <!--!!-->
    <h1>Radio Tamarind</h1>  ~~ The station's name is a fine main heading.
  </header>  ~~ This closing tag is what the author meant all along.
  <main>  ~~ The content starts here, as it should.
    <p>Tonight: songs from the fishing villages.</p>
  </main>
</body>
== why
The second line says `<head>` and should say `<header>`. A browser ignores a `<head>` inside the body without a word, so the page looks fine and the top area is missing its name.
@end

## Build the Sunday page

Now the whole thing, from text that has no structure yet. You're making the page for the station's Sunday programmes.

@web html Put the Sunday page together
Keep the words and add the structure:

1. `Radio Tamarind` as the main heading, inside a `<header>`.
2. The two links inside a `<nav>`.
3. A `<main>` with two `<section>` elements: one for Morning, one for Evening. Each has an `<h2>` and a paragraph.
4. The last line in a `<footer>`.
== file index.html
Radio Tamarind

<a href="today.html">Today</a>
<a href="sunday.html">Sunday</a>

Morning
Gospel and coffee with Kofi, from 8.

Evening
Old records with Mei, from 19.

Made by volunteers.
== solve index.html
<header>
  <h1>Radio Tamarind</h1>
</header>
<nav>
  <a href="today.html">Today</a>
  <a href="sunday.html">Sunday</a>
</nav>
<main>
  <section>
    <h2>Morning</h2>
    <p>Gospel and coffee with Kofi, from 8.</p>
  </section>
  <section>
    <h2>Evening</h2>
    <p>Old records with Mei, from 19.</p>
  </section>
</main>
<footer>
  <p>Made by volunteers.</p>
</footer>
== wrong index.html | one section around both parts
<header><h1>Radio Tamarind</h1></header>
<nav><a href="today.html">Today</a> <a href="sunday.html">Sunday</a></nav>
<main>
  <section>
    <h2>Morning</h2>
    <p>Gospel and coffee with Kofi, from 8.</p>
    <h2>Evening</h2>
    <p>Old records with Mei, from 19.</p>
  </section>
</main>
<footer><p>Made by volunteers.</p></footer>
== wrong index.html | using div with a class name in place of the real elements
<div class="header"><h1>Radio Tamarind</h1></div>
<div class="nav"><a href="today.html">Today</a> <a href="sunday.html">Sunday</a></div>
<div class="main">
  <div><h2>Morning</h2><p>Gospel and coffee with Kofi, from 8.</p></div>
  <div><h2>Evening</h2><p>Old records with Mei, from 19.</p></div>
</div>
<div class="footer"><p>Made by volunteers.</p></div>
== tests
test('the header holds the main heading', () => {
  expect($$('h1'), 'There should be one <h1>').toHaveLength(1);
  expect($('header h1')).toHaveTextContent('Radio Tamarind');
});
test('both links are inside nav', () => {
  expect($$('nav a'), 'Both links go between <nav> and </nav>').toHaveLength(2);
});
test('main has two sections, each with a title and a paragraph', () => {
  const parts = $$('main section');
  expect(parts, 'Two <section> elements inside <main>').toHaveLength(2);
  for (const part of parts) {
    expect(part.querySelectorAll('h2'), 'Each section has one <h2>').toHaveLength(1);
    expect(part.querySelector('p'), 'Each section has a paragraph').toBeTruthy();
  }
});
test('the last line is in the footer', () => {
  expect($('footer')).toHaveTextContent('volunteers');
});
== hint
Work from the top down, one area at a time. Run the checks after each.
== hint
The middle looks like this: `<main>`, then `<section>` with an `<h2>` and a `<p>`, `</section>`, the same again, then `</main>`.
== why
You read plain text and said what each piece is. That's the whole job of HTML, and it's what makes the next person's work on this page quicker, including yours.
@end

@ask
? Do I have to use all of these on every page?
No. Use the ones that match something on the page. A tiny page might have only `<main>`.
? Does it help with search engines?
It helps programs, search engines among them, tell your content apart from the menu and the small print. It won't move a weak page to the top.
? Can a page have two headers?
Yes. An `<article>` or a `<section>` can have a `<header>` and a `<footer>` of its own, for its title and its author's name. Only `<main>` is one per page.
@end

@card What goes in <code>&lt;main&gt;</code>, and how many may a page have? :: What this page is about. One per page.
@card How is <code>&lt;head&gt;</code> different from <code>&lt;header&gt;</code>? :: <code>head</code> holds information about the page and isn't shown. <code>header</code> is a visible top part inside the body.
@card When do you use a <code>div</code>? :: When you need a box to group or style things and no element with a meaning fits.
