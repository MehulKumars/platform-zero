---
title: Finding the way
goal: Arrange and label pages so people can predict where things are and get back.
min: 20
v: 2
needs: ux/how-people-see, ux/grouping
---
Most visitors don't think about your site's plan. Many don't even come in by your front page. A search result drops them in the middle, with no idea what's around them.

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
Each page should answer three questions on its own. **Where am I? What can I do here? How do I get back, or further up?**
@end

@pic Three questions every page has to answer
<svg viewBox="0 0 460 180">
  <rect class="box" x="10" y="10" width="440" height="160" rx="12"/>
  <rect class="main" x="30" y="30" width="400" height="34" rx="6"/>
  <text x="230" y="52">Where am I?</text>
  <rect class="main" x="30" y="74" width="400" height="34" rx="6"/>
  <text x="230" y="96">What can I do here?</text>
  <rect class="main" x="30" y="118" width="400" height="34" rx="6"/>
  <text x="230" y="140">How do I get back, or further up?</text>
</svg>
== alt
A page with three questions on it: where am I, what can I do here, and how do I get back or further up.
@end

## Make the plan first

Deciding what pages there are, what they're called and which sits under which is called **information architecture**. **Navigation** is how that plan shows on screen: menus, links and search. A tidy menu can't rescue a confused plan.

@word information architecture :: The plan of a site: which pages there are, what they're called and which sits under which.
@word ~navigation :: The menus, links and search that let people move through a site.

@pic A plan is a tree
<svg viewBox="0 0 460 190">
  <rect class="main" x="170" y="10" width="120" height="36" rx="8"/>
  <text x="230" y="33">Home</text>
  <path d="M230 46v24M70 70h320M70 70v22M230 70v22M390 70v22"/>
  <rect class="box" x="10" y="92" width="130" height="36" rx="8"/>
  <text x="75" y="115">Swimming</text>
  <rect class="box" x="165" y="92" width="130" height="36" rx="8"/>
  <text x="230" y="115">Classes</text>
  <rect class="box" x="320" y="92" width="130" height="36" rx="8"/>
  <text x="385" y="115">Prices</text>
  <path d="M75 128v22"/>
  <rect class="dash" x="10" y="150" width="130" height="32" rx="8"/>
  <text x="75" y="171">Lane times</text>
</svg>
== alt
Home at the top, three sections under it, and a page under Swimming.
@end

You can arrange pages by **topic** (Swimming), by **task** (Book, Cancel), by **audience** (Members, Schools), by **time** (Today) or from **A to Z**. Audience menus fail when people can't tell which group they are.

@walk text 14 pages become a menu
A leisure centre has: lane times, pool timetable, children's lessons, adult lessons, pool temperature, gym induction, yoga, class timetable, memberships, prices, opening hours, parking, contact, party bookings.
== step
| row Pages: lane times | pool timetable | child lessons | adult lessons | temperature | induction | yoga | classes | memberships | prices | hours | parking | contact | parties
A menu of 14 equal items makes people read them all. First ask what visitors come to do. Here, swimming questions lead.
== step
| Swimming = lane times, pool timetable, child lessons, adult lessons, temperature
Five pages share a topic, and "Swimming" is the word a visitor would use.
== step
| Gym and classes = induction, yoga, class timetable
The same test again. The label names both things in it.
== step
| Prices = memberships, prices
People ask "how much?" across every activity, so it earns its own place.
== step
| Visit = opening hours, parking, contact
| ask: What about the one page left, party bookings? :: give it a home and link to it from other places | hide it in a "More" menu | put it under Prices only
These three are needed before arriving. Parties fit no group well. Put the page under **Plan a visit**, link to it from the home page and from Swimming, and test it.
== step
| row Menu: Swimming | Gym and classes | Prices | Plan a visit
Four labels, two levels. It's still a guess until someone who doesn't work there has used it.
@end

## Words that smell right

Someone hunting for a thing reads the links and guesses which one leads towards it. The strength of that guess is called **information scent**.

@see html The same site, two menus
<section><h2>The company's words</h2><nav><a href="#">Solutions</a> <a href="#">Offerings</a> <a href="#">Engage</a></nav></section>
<section><h2>The visitor's words</h2><nav><a href="#">Swimming</a> <a href="#">Classes</a> <a href="#">Prices</a></nav></section>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
section { border: 1px solid #ccd4dd; border-radius: 10px; padding: 10px 14px; margin-bottom: 10px; }
h2 { margin: 0 0 8px; font-size: 13px; color: #556070; }
nav { display: flex; flex-wrap: wrap; gap: 16px; }
a { color: #1f5fbf; }
@end

A parent looking for swimming lessons can't match "Offerings" with anything. A good label is in the visitor's words and predicts what's on the other side.

@sort Try a closed sort. Which menu would you look under?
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
These cards were chosen to be clear. With real cards some will split people, and those are the ones to learn from.
@end

You've just done a **card sort**: pages written on cards, put into piles. In an **open** sort people name the piles. In a **closed** sort, like this one, you give the names and check they work.

## Test it with strangers

Your own grouping feels natural because you made it. So borrow other people's. For card sorting, Nielsen Norman Group suggests about 15 people, because people group things very differently.

When they split, say 8 to 7 over where swimming lessons belong, give the page one home and link to it from the other place.

A **tree test** then checks the finished menu. People see only the words, with no page design, and click to where they think something is.

@pic One task, two paths through the words
<svg viewBox="0 0 460 190">
  <rect class="good" x="10" y="30" width="120" height="36" rx="8"/>
  <text x="70" y="53">Visit</text>
  <rect class="good" x="190" y="30" width="120" height="36" rx="8"/>
  <text x="250" y="53">Parties</text>
  <path d="M130 48h60"/>
  <text class="start" x="10" y="20">Direct success</text>
  <rect class="bad" x="10" y="130" width="120" height="36" rx="8"/>
  <text x="70" y="153">Swimming</text>
  <rect class="good" x="170" y="130" width="120" height="36" rx="8"/>
  <text x="230" y="153">Visit</text>
  <rect class="good" x="330" y="130" width="120" height="36" rx="8"/>
  <text x="390" y="153">Parties</text>
  <path d="M130 148h40M290 148h40"/>
  <text class="start" x="10" y="120">Success, after going back</text>
</svg>
== alt
Above, a person goes straight from Visit to Parties. Below, a person tries Swimming first, goes back, then reaches Parties.
@end

**Success** means they ended in the right place. **Direct success** means they got there without going back.

@walk text Reading a tree test result
Task: "Book a child's birthday party." 12 people tried. The right answer is Plan a visit, then Parties.
== step
| success = 5 of 12
Fewer than half ended in the right place. The page is hard to find, however good the page itself is.
== step
| direct = 2 of 12
| ask: Three more people succeeded after going back. What does that tell you? :: the first label they chose misled them | they were careless | the page is too long
Going back means a label promised something it didn't have.
== step
| first_click = 8 of 12 chose Swimming
Most parents think of a pool party. That's where the scent is.
== step
| fix = link "Pool parties" from Swimming, then test again
The result says where to add the way in. Report it as "5 of 12", because 12 people can't support a precise percentage.
@end

## Show where they are

A person in the middle of a site needs a sense of place. Mark the section they're in, and show the way up.

@see html You are here
<nav><a href="#">Swimming</a> <a href="#">Classes</a> <a href="#">Prices</a></nav>
<ol><li><a href="#">Home</a></li><li><a href="#">Swimming</a></li><li>Stage 2</li></ol>
<h1>Stage 2 swimming</h1>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
nav { display: flex; gap: 16px; padding-bottom: 10px; border-bottom: 1px solid #ccd4dd; }
a { color: #1f5fbf; }
nav a:first-child { color: #1f2933; font-weight: 700; text-decoration-thickness: 3px; text-underline-offset: 6px; }
ol { list-style: none; display: flex; padding: 0; font-size: 13px; }
li + li::before { content: "/"; padding: 0 8px; color: #556070; }
h1 { font-size: 22px; margin: 0; }
@end

The trail under the menu is a **breadcrumb**. It shows where the page sits in the site, not the route you took, so it helps someone who came from a search.

### Say it in the code too

People who listen to a page need the same facts. `aria-current="page"` marks the page you're on. A **skip link** is the very first link, and jumps past the menu to the content, so keyboard users don't pass through the menu on every page.

@web html Add breadcrumbs, the section and a skip link
In `index.html`: make the first thing on the page a link to `#content`, and give `<main>` that `id`. Add a `nav` with `aria-label="Breadcrumb"` above the heading, holding a numbered list, `<ol>`, whose first three steps link to `/`, `/swimming` and `/swimming/children`. The last step is this page, marked `aria-current="page"`. Mark **Swimming** in the main menu with `aria-current="true"`.
== file index.html
<link rel="stylesheet" href="style.css">
<header>
  <nav aria-label="Main">
    <a href="/">Riverside</a>
    <a href="/swimming">Swimming</a>
    <a href="/classes">Classes</a>
  </nav>
</header>
<main>
  <h1>Stage 2 swimming</h1>
  <h2>Saturdays at 10:00. For children who can float on their own.</h2>
</main>
== lock style.css
body { font: 16px/1.5 system-ui, sans-serif; color: #1f2933; margin: 0; }
header { border-bottom: 1px solid #ccd4dd; padding: 12px 16px; }
header nav { display: flex; flex-wrap: wrap; gap: 18px; }
a { color: #1f5fbf; }
.skip { position: absolute; left: -999px; }
.skip:focus { position: static; display: inline-block; padding: 8px 16px; }
header a[aria-current] { color: #1f2933; font-weight: 700; text-decoration-thickness: 3px; }
main { padding: 16px; max-width: 32rem; }
main h2 { font-size: 16px; font-weight: 400; }
ol { list-style: none; display: flex; flex-wrap: wrap; padding: 0; margin: 0 0 8px; font-size: 14px; }
li + li::before { content: "/"; padding: 0 8px; color: #556070; }
[aria-current="page"] { color: #556070; }
== solve index.html
<link rel="stylesheet" href="style.css">
<a class="skip" href="#content">Skip to content</a>
<header>
  <nav aria-label="Main">
    <a href="/">Riverside</a>
    <a href="/swimming" aria-current="true">Swimming</a>
    <a href="/classes">Classes</a>
  </nav>
</header>
<main id="content">
  <nav aria-label="Breadcrumb">
    <ol>
      <li><a href="/">Home</a></li>
      <li><a href="/swimming">Swimming</a></li>
      <li><a href="/swimming/children">Children's lessons</a></li>
      <li aria-current="page">Stage 2</li>
    </ol>
  </nav>
  <h1>Stage 2 swimming</h1>
  <h2>Saturdays at 10:00. For children who can float on their own.</h2>
</main>
== wrong index.html | building the trail but never saying which step is the current page or section
<link rel="stylesheet" href="style.css">
<a class="skip" href="#content">Skip to content</a>
<header>
  <nav aria-label="Main">
    <a href="/">Riverside</a>
    <a href="/swimming" class="active">Swimming</a>
    <a href="/classes">Classes</a>
  </nav>
</header>
<main id="content">
  <nav aria-label="Breadcrumb">
    <ol>
      <li><a href="/">Home</a></li>
      <li><a href="/swimming">Swimming</a></li>
      <li><a href="/swimming/children">Children's lessons</a></li>
      <li class="current">Stage 2</li>
    </ol>
  </nav>
  <h1>Stage 2 swimming</h1>
  <h2>Saturdays at 10:00. For children who can float on their own.</h2>
</main>
== tests
const trail = () => screen.getByRole('navigation', { name: /breadcrumb/i });
test('the first Tab lands on a link that skips to the content', async () => {
  await user.tab();
  const first = document.activeElement;
  expect(first.getAttribute('href')).toBe('#content');
  expect($('main').id).toBe('content');
});
test('a breadcrumb lists four steps, the first three linking up the site', () => {
  const steps = within(trail()).getAllByRole('listitem');
  expect(steps).toHaveLength(4);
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
The skip link goes right under the first line: `<a class="skip" href="#content">Skip to content</a>`.
== hint
The trail is `<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>` and so on. The last item needs no link.
== why
`aria-current` tells a screen reader which item is "you are here", and the style file uses the same mark to show it. One fact, stated once, for both.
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
Three to five is this exercise's limit, not a law. A visible list can be longer if it's grouped and in a sensible order.
@end

## How many choices at once?

**Hick's law** says that each doubling of equal choices adds about the same amount of time. It applies when people know what they're after, as in an A to Z list. Reading an unfamiliar, unsorted list is slower, because you check items one by one.

@pic One long sorted list often beats a deep tree
<svg viewBox="0 0 460 180">
  <rect class="main" x="30" y="30" width="180" height="130" rx="8"/>
  <text x="120" y="60">Austria</text>
  <text x="120" y="86">Belgium</text>
  <text x="120" y="112">Chile</text>
  <text x="120" y="138">… Zambia</text>
  <text x="120" y="20">One sorted list</text>
  <rect class="box" x="260" y="30" width="170" height="30" rx="8"/>
  <text x="345" y="50">Europe?</text>
  <rect class="box" x="260" y="80" width="170" height="30" rx="8"/>
  <text x="345" y="100">Western?</text>
  <rect class="box" x="260" y="130" width="170" height="30" rx="8"/>
  <text x="345" y="150">Alpine?</text>
  <path d="M345 60v20M345 110v20"/>
  <text x="345" y="20">Three guesses</text>
</svg>
== alt
On the left one alphabetical list of countries. On the right three menu levels, each one a guess.
@end

Add a level only when a group is too long **and** its parts have clear names. Every level is a guess, and a wrong guess at the top hides everything below it.

### When people search

Search helps people who know what they want, if it knows their words. A visitor types "gym" and your page says "Fitness suite". Never stop at "0 results".

@see html A dead end, and a way on
<section><h2>0 results for "gym"</h2></section>
<section><h2>Nothing called "gym". Did you mean the Fitness suite?</h2><a href="#">Fitness suite</a> <a href="#">All classes</a></section>
== style
body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; }
section { border: 1px solid #ccd4dd; border-radius: 10px; padding: 10px 14px; margin-bottom: 10px; }
h2 { margin: 0 0 6px; font-size: 15px; font-weight: 600; }
a { color: #1f5fbf; margin-right: 14px; }
@end

@quiz A team makes these proposals for a shop. Which would you push back on? Choose all that apply.
+ Every product must be at most three clicks from home, even if menus get very wide | No data supports the three click rule. Nielsen Norman Group reports that people don't give up at the fourth click. Clear labels matter more.
+ Hide the menu behind an icon on wide desktop screens to look clean | In Nielsen Norman Group's study of 179 people, hidden menus were used less and tasks took longer. There's room, so show it.
+ Infinite scroll for search results, with delivery and returns links only in the footer | Those links would keep running away as more results load.
+ Keep the chosen size and colour filters only in the page's memory | Back, reload and shared links would all lose them. Put them in the address.
- Show a breadcrumb on product pages | It costs one line and helps people who arrived from a search.
@end

@ask
? How many items can a menu hold?
There's no magic number. "Seven, plus or minus two" is about holding things in memory, and a menu stays on screen. Five to seven in a main menu is a habit, not a law.
? Does a small site need search?
With ten pages, a good menu is enough. Add search when people can no longer see what there is by looking.
? An interviewer asks how you'd organise a large site. What do I say?
Start with what visitors come to do, in their words. Sketch a tree, check it with a card sort and a tree test, and only then draw menus.
@end

@card What three questions should every page answer? :: Where am I, what can I do here, and how do I get back or further up.
@card What does a breadcrumb show? :: Where the page sits in the site's structure, not the route the visitor took.
@card What is information scent? :: How strongly a link's words suggest that what you want lies behind it.
@card What's the difference between a card sort and a tree test? :: A card sort builds or checks groups. A tree test checks whether people can find things in the finished menu.
