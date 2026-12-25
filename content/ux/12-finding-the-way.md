---
title: Finding the way
goal: Name and arrange a site's pages so people know where they are, what they can do and how to get back.
min: 16
needs: ux/grouping
---
Most visitors don't come in by your front page. A search result or a friend's link drops them somewhere in the middle, with no idea what's around them.

@inspect You landed here from a search
You searched for a children's swimming class and arrived on this page. Click what leaves you lost.
== html
<header><b>Aqua+</b><nav><a>Solutions</a> <a>Offerings</a> <a>Engage</a></nav></header>
<main>
  <h2>Details</h2>
  <p>Stage 2 runs on Saturdays at 10:00 and costs £7 a week.</p>
  <p class="go"><a>Click here</a></p>
  <p class="back">To return, use your browser's Back button.</p>
</main>
== css
:host { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; }
header { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid #ccd4dd; }
nav { display: flex; gap: 14px; }
a { color: #1f5fbf; text-decoration: underline; }
main { padding: 16px; max-width: 26rem; }
h2 { margin: 0 0 8px; font-size: 24px; }
.back { color: #556070; font-size: 14px; }
== issues
header b :: A name that doesn't say what this is | "Aqua+" could sell water filters. The site's name should link home, with a few words such as "Riverside Leisure Centre".
nav :: Menu words from inside the company | Nobody looks for swimming under "Offerings". Use the words visitors use: Swimming, Classes, Prices.
h2 :: A heading that could sit on any page | "Children's swimming, Stage 2" tells you that you're in the right place.
.go a :: A link that hides where it goes | Name the destination: "Book a Stage 2 place".
.back :: The way back is left to the browser | You never came from a swimming page, so Back returns you to the search results. Give a link up to all children's lessons.
== why
Every page should answer three questions on its own. **Where am I? What can I do here? How do I get back, or further up?**
@end

Deciding what pages there are, what they're called and which sits under which is called **information architecture**. **Navigation** is how that plan shows on screen: menus, links, breadcrumbs and search.

## Let other people sort it

Your own grouping feels natural to you because you made it. **Card sorting** borrows other people's: write each page on a card and ask them to put the cards into piles that make sense. In an **open** sort they name the piles themselves. In a **closed** sort you give the names, to check that they work.

@sort Try a closed sort for a leisure centre. Which menu would you look under?
== buckets
Swimming
Gym and classes
Plan a visit
== items
1 Lane swimming times | It happens in the pool.
2 Yoga on Tuesday evenings | A class.
3 Where to park | Needed before you arrive, whatever you came for.
1 Pool temperature | Only swimmers ask.
2 Weights room induction | The first step for using the gym.
3 Opening hours on holidays | About the whole building.
== why
These cards were chosen to be clear. With real cards some will split people, and those are the ones to learn from. For card sorting, Nielsen Norman Group suggests about 15 people, three times its usual number for a usability test, because people's ways of grouping vary a lot.
@end

@quiz In a sort, 8 of 15 people put "Children's swimming lessons" under Swimming and 7 under Classes. What should you do?
- Go with Swimming, since it won | Nearly half your visitors would look in the other place and may give up there.
+ Give it one home and link to it from the other place | Right. One page, two ways in. Each group finds it where they look.
- Make two copies of the page, one in each menu | Two copies drift apart. One gets the new price and the other doesn't.
- Add a new menu called "Lessons and other activities" | A vague catch-all is where things go to be lost.
== why
A close split tells you that both routes are reasonable. You can check the finished menu with a **tree test**: show only the menu words and ask people where they'd click to find something.
@end

@studio Give the site a way around
This page says nothing about the rest of the site. In the header, make the centre's name a link home, add a menu (a **Navigation**) with three to five links named in visitors' words, and add a labelled search field.
== start
header
  text "Riverside Leisure Centre" weight=bold
main
  heading "Swimming" level=1
  text "Two pools, open every day."
== solution
header
  link "Riverside Leisure Centre" to=/
  nav
    link "Swimming" to=/swimming
    link "Gym and classes" to=/classes
    link "Plan a visit" to=/visit
  field "Search this site" type=search
main
  heading "Swimming" level=1
  text "Two pools, open every day."
== tests
test('the site name in the header leads home', () => {
  const home = $$('header a').find((a) => a.getAttribute('href') === '/');
  expect(home, 'No link to "/" in the header').toBeTruthy();
  expect(home.textContent).toMatch(/riverside/i);
});
test('the menu has three to five places', () => {
  const links = $$('nav a').filter((a) => a.getAttribute('href') !== '/');
  expect(links.length).toBeGreaterThanOrEqual(3);
  expect(links.length).toBeLessThanOrEqual(5);
  for (const a of links) {
    expect(a.getAttribute('href'), `"${a.textContent}" goes nowhere yet`).not.toBe('#');
    expect(a.textContent.trim()).not.toMatch(/^(more|other|stuff|misc|info|information|services|solutions|offerings|resources|click here)$/i);
  }
});
test('there is a search field with a visible label', () => {
  const box = $('input[type=search]');
  expect(box).toBeTruthy();
  expect(box.labels.length).toBeGreaterThan(0);
});
== hint
Delete the plain name. Drag a **Link** into the header, type the centre's name as its words and set **Goes to** to `/`.
== hint
Add **Navigation** with links inside, each with its own address. Then add a **Text field** and set its **Kind** to Search.
== why
Keep the menu visible where there's room. In Nielsen Norman Group's testing, navigation hidden behind a menu icon was used less, and people took longer. On a narrow phone you may have to hide some of it.
@end

## Where you are

A **breadcrumb** is a short trail showing where a page sits: Home, Swimming, Children's lessons, Stage 2. It shows the site's structure, not the route you happened to take, so it works for someone who arrived from a search.

@web html Add breadcrumbs and mark the section
In `index.html`, add a breadcrumb above the heading: a `nav` with `aria-label="Breadcrumb"` holding an ordered list. The first three steps link to `/`, `/swimming` and `/swimming/children`. The last is this page, marked `aria-current="page"`. Then mark **Swimming** in the main menu with `aria-current="true"`.
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <nav aria-label="Main">
      <a href="/">Riverside</a>
      <a href="/swimming">Swimming</a>
      <a href="/classes">Classes</a>
    </nav>
  </header>
  <main>
    <h1>Stage 2 swimming</h1>
    <p>Saturdays at 10:00. For children who can float on their own.</p>
  </main>
</body>
</html>
== lock style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { border-bottom: 1px solid #ccd4dd; padding: 12px 16px; }
header nav { display: flex; flex-wrap: wrap; gap: 18px; }
a { color: #1f5fbf; }
header a[aria-current] { color: #1f2933; font-weight: 700; text-decoration-thickness: 3px; }
main { padding: 16px; max-width: 32rem; }
ol { list-style: none; display: flex; flex-wrap: wrap; padding: 0; margin: 0 0 8px; font-size: 14px; }
li + li::before { content: "/"; padding: 0 8px; color: #556070; }
[aria-current="page"] { color: #556070; }
== solve index.html
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <nav aria-label="Main">
      <a href="/">Riverside</a>
      <a href="/swimming" aria-current="true">Swimming</a>
      <a href="/classes">Classes</a>
    </nav>
  </header>
  <main>
    <nav aria-label="Breadcrumb">
      <ol>
        <li><a href="/">Home</a></li>
        <li><a href="/swimming">Swimming</a></li>
        <li><a href="/swimming/children">Children's lessons</a></li>
        <li aria-current="page">Stage 2</li>
      </ol>
    </nav>
    <h1>Stage 2 swimming</h1>
    <p>Saturdays at 10:00. For children who can float on their own.</p>
  </main>
</body>
</html>
== wrong index.html | building the trail but never saying which step is the current page or section
<!doctype html>
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <nav aria-label="Main">
      <a href="/">Riverside</a>
      <a href="/swimming" class="active">Swimming</a>
      <a href="/classes">Classes</a>
    </nav>
  </header>
  <main>
    <nav aria-label="Breadcrumb">
      <ol>
        <li><a href="/">Home</a></li>
        <li><a href="/swimming">Swimming</a></li>
        <li><a href="/swimming/children">Children's lessons</a></li>
        <li class="current">Stage 2</li>
      </ol>
    </nav>
    <h1>Stage 2 swimming</h1>
    <p>Saturdays at 10:00. For children who can float on their own.</p>
  </main>
</body>
</html>
== tests
const trail = () => screen.getByRole('navigation', { name: /breadcrumb/i });
test('a breadcrumb lists four steps in order', () => {
  const steps = within(trail()).getAllByRole('listitem');
  expect(steps).toHaveLength(4);
});
test('the steps above link up the site', () => {
  const steps = within(trail()).getAllByRole('listitem');
  const goes = steps.slice(0, 3).map((li) => li.querySelector('a')?.getAttribute('href'));
  expect(goes).toEqual(['/', '/swimming', '/swimming/children']);
});
test('the last step is marked as the current page', () => {
  const last = within(trail()).getAllByRole('listitem')[3];
  const marked = last.matches('[aria-current="page"]') ? last : last.querySelector('[aria-current="page"]');
  expect(marked, 'Nothing in the last step has aria-current="page"').toBeTruthy();
});
test('the main menu shows which section you are in', () => {
  const marked = $$('header a[aria-current]').filter((a) => a.getAttribute('aria-current') !== 'false');
  expect(marked).toHaveLength(1);
  expect(marked[0].getAttribute('href')).toBe('/swimming');
});
== hint
The shape is `<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>` and so on.
== hint
The last item needs no link. Write `<li aria-current="page">Stage 2</li>`.
== why
`aria-current` tells a screen reader which item is "you are here", and the stylesheet uses the same attribute to show it. One fact, stated once, for both.
@end

## When people search

Search helps people who know what they want, if it understands their words. A visitor types "gym" and your page says "Fitness suite".

@code js Make search forgive
`pages` holds page titles and `same` maps a visitor's word to the site's word. Finish `search`: ignore capitals and extra spaces, swap words using `same`, and return the titles that contain **every** word. An empty query returns an empty list.
== starter
function search(query, pages, same) {
  return pages.filter((title) => title.includes(query));
}
== solution
function search(query, pages, same) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean).map((w) => same[w] ?? w);
  if (words.length === 0) return [];
  return pages.filter((title) => words.every((w) => title.toLowerCase().includes(w)));
}
== tests
const pages = ["Fitness suite hours", "Swimming lesson prices", "Pool timetable", "Court booking"];
const same = { gym: "fitness", cost: "price", fees: "price" };
check("capitals don't matter", search("POOL", pages, same), ["Pool timetable"]);
check("the visitor's word finds the site's word", search("gym", pages, same), ["Fitness suite hours"]);
check("extra spaces and two words", search("  swimming   cost ", pages, same), ["Swimming lesson prices"]);
check("word order doesn't matter", search("prices swimming", pages, same), ["Swimming lesson prices"]);
check("every word has to be there", search("swimming timetable", pages, same), []);
check("nothing typed", search("   ", pages, same), []);
== hint
`query.toLowerCase().split(/\s+/).filter(Boolean)` gives you the words without blanks.
== hint
Replace each word with `same[w] ?? w`. Then keep titles where `words.every(...)` is true, and handle the empty list first.
== wrong
function search(query, pages, same) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean).map((w) => same[w] ?? w);
  return pages.filter((title) => words.some((w) => title.toLowerCase().includes(w)));
}
== wrong
function search(query, pages, same) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return pages.filter((title) => words.every((w) => title.toLowerCase().includes(w)));
}
== why
Real search also handles spelling mistakes and ranks the results. Read what people type into yours: every search with no results is someone telling you a word you're missing.
@end

@ask
? Is there a rule that everything must be within three clicks?
No. It's often repeated, but people will happily take more steps when each one is clearly the right direction. Clear words matter more than the count.
? How many items can a menu hold?
There's no magic number. A visible list can be long if it's grouped and in a sensible order. A main menu of five to seven is a common habit, not a law.
? Does a small site need search?
With ten pages, a good menu is enough. Add search when people can no longer see everything by scanning.
@end

@card What three questions should every page answer? :: Where am I, what can I do here, and how do I get back or further up.
@card What does a breadcrumb show? :: Where the page sits in the site's structure, not the route the visitor took.
@card What is card sorting for? :: Learning how other people group your content and what they call the groups.
