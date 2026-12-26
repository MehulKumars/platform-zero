---
title: Finding the way
goal: Arrange and label pages so people can predict where things are and get back.
min: 30
needs: ux/how-people-see, ux/grouping
---
Many visitors don't come in by your front page. A search result or a friend's link drops them somewhere in the middle, with no idea what's around them.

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

Deciding what pages there are, what they're called and which sits under which is called **information architecture**. **Navigation** is how that plan shows on screen: menus, links, breadcrumbs and search. A tidy menu can't rescue a confused plan, so make the plan first.

## People follow words that smell right

Someone hunting for a thing reads the links, guesses which one leads towards it, and clicks. Researchers call the strength of that guess **information scent**. "Children's lessons" has a strong scent for a parent. "Programmes" has almost none. A good label is in the visitor's words and predicts what's on the other side.

You can arrange pages by **topic** (Swimming), by **task** (Book, Pay, Cancel), by **audience** (Members, Schools), by **time** (What's on today) or from **A to Z**. Audience menus fail when people can't tell which group they are. A to Z works when people already know the exact name, as with countries.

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

## Check the guess with other people

Your own grouping feels natural because you made it. **Card sorting** borrows other people's: write each page on a card and ask them to make piles. In an **open** sort they name the piles, which builds a structure. In a **closed** sort you give the names, to check that they work. For card sorting, Nielsen Norman Group suggests about 15 people, because people group things very differently.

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

@quiz In a sort, 8 of 15 people put "Children's swimming lessons" under Swimming and 7 under Classes. What should you do?
- Go with Swimming, since it won | Nearly half your visitors would look in the other place and may give up there.
+ Give it one home and link to it from the other place | Right. One page, two ways in. Each group finds it where they look.
- Make two copies of the page, one in each menu | Two copies drift apart. One gets the new price and the other doesn't.
- Add a new menu called "Lessons and other activities" | A vague catch-all is where things go to be lost.
@end

A **tree test** then checks the finished menu. People see only the words, with no page design, and click to where they think something is. You note two things. **Success** means they ended in the right place. **Direct success** means they got there without going back.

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

@code js Score a tree test
Each attempt is the list of labels a person clicked, in order, including wrong turns. `answer` is the right path. Return `{ success, direct }`: how many ended on the right page, and how many clicked exactly the right path.
== starter
function score(attempts, answer) {
  return { success: 0, direct: 0 };
}
== solution
function score(attempts, answer) {
  const goal = answer.at(-1);
  return {
    success: attempts.filter((path) => path.at(-1) === goal).length,
    direct: attempts.filter((path) => path.join(">") === answer.join(">")).length,
  };
}
== tests
const answer = ["Visit", "Parties"];
const attempts = [
  ["Visit", "Parties"],
  ["Swimming", "Visit", "Parties"],
  ["Swimming", "Lessons"],
  ["Prices", "Memberships"],
  ["Visit", "Hours", "Visit", "Parties"],
];
check("counts successes and direct successes", score(attempts, answer), { success: 3, direct: 1 });
check("a path of the right length can still be wrong", score([["Swimming", "Lessons"]], answer), { success: 0, direct: 0 });
check("nobody took part", score([], answer), { success: 0, direct: 0 });
== hint
The last item of a path is where the person ended: `path.at(-1)`.
== hint
For direct success, the whole path must equal the answer. Comparing `path.join(">")` with `answer.join(">")` does that.
== wrong
function score(attempts, answer) {
  const goal = answer.at(-1);
  return {
    success: attempts.filter((path) => path.at(-1) === goal).length,
    direct: attempts.filter((path) => path.length === answer.length).length,
  };
}
== why
The two numbers answer different questions. High success with low direct success says people get there in the end, by trial and error.
@end

## How many choices at once?

**Hick's law** says that the time to choose among equally likely options grows with the logarithm of their number: each doubling adds about the same amount of time. It applies when people know the options or can jump to one, as in an A to Z list. Reading an unfamiliar, unsorted list is different. There you check items one by one, and the time grows in a straight line.

@predict js Compare one screen of 16 sorted choices with two screens of 4. The unit is "decision steps".
const decide = (choices) => Math.log2(choices + 1);
console.log(decide(16).toFixed(1));
console.log((decide(4) + decide(4)).toFixed(1));
== options
4.1\n4.6
4.1\n2.3
16.0\n8.0
== output
4.1
4.6
== why
The single list needs less deciding than two rounds of four, before you even count the second page load. So a long list that's sorted or clearly grouped often beats a deep tree of small menus. The formula is a model of choosing, not a measure of your site, so test the real thing.
@end

@rule Long list or more levels?
1. Do people know the word they're looking for? Then one long list is fine, as long as it's sorted: countries, names, cities.
2. Don't they know the word? Then group the items under labels they'd recognise, and keep each group short enough to read in one look.
3. Add another level only when a group stays too long **and** its parts have clear names. Every level is a guess, and a wrong guess at the top hides everything under it.

The number of clicks isn't the measure. What counts is whether each click makes people surer that they're on the right way.
@end

@why Why the visitor's words win over yours
A menu is read by someone who hasn't seen the pages behind it. All they can do is match your label against the words already in their head. A name from inside the company can't match, however correct it is, because the visitor has never heard it. That's why both tests above use real people: they're the only place those words can come from.
@end

## Where you are and how to go on

- **Global navigation** is the same on every page. **Local navigation** lists the pages of the current section.
- A **breadcrumb** is a trail such as Home, Swimming, Children's lessons. It shows where the page sits in the structure, not the route you took, so it helps someone who arrived from a search.
- **Pagination** splits a long list into numbered pages. **Infinite scroll** loads more as you reach the end. It suits aimless browsing, but the footer can't be reached and people lose their place.
- Give each page, and each useful filtered view, its own address. Then Back works, and a link shared to someone opens the same thing (a **deep link**).
- A **skip link** is the first focusable thing on the page and jumps past the menu to the content, so keyboard users don't Tab through it on every page.

@quiz A team makes these proposals for a shop. Which would you push back on? Choose all that apply.
+ Every product must be at most three clicks from home, even if menus get very wide | No data supports the three click rule. Nielsen Norman Group reports that people don't give up at the fourth click. Clear labels matter more.
+ Hide the menu behind an icon on wide desktop screens to look clean | In Nielsen Norman Group's study of 179 people, hidden menus were used less and tasks took longer. There's room, so show it.
+ Infinite scroll for search results, with delivery and returns links only in the footer | Those links would keep running away as more results load.
+ Keep the chosen size and colour filters only in the page's memory | Back, reload and shared links would all lose them. Put them in the address.
- Show a breadcrumb on product pages | It costs one line and helps people who arrived from a search.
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

@web html Add breadcrumbs, the section and a skip link
In `index.html`: make the first thing in the body a link to `#content`, and give `main` that `id`. Add a `nav` with `aria-label="Breadcrumb"` above the heading, holding an ordered list whose first three steps link to `/`, `/swimming` and `/swimming/children`. The last step is this page, marked `aria-current="page"`. Mark **Swimming** in the main menu with `aria-current="true"`.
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
.skip { position: absolute; left: -999px; }
.skip:focus { position: static; display: inline-block; padding: 8px 16px; }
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
    <p>Saturdays at 10:00. For children who can float on their own.</p>
  </main>
</body>
</html>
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
The skip link goes right after `<body>`: `<a class="skip" href="#content">Skip to content</a>`.
== hint
The trail is `<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>` and so on. The last item needs no link.
== why
`aria-current` tells a screen reader which item is "you are here", and the stylesheet uses the same attribute to show it. One fact, stated once, for both.
@end

## When people search

Search helps people who know what they want, if it understands their words. A visitor types "gym" and your page says "Fitness suite". When nothing matches, never stop at "0 results": offer a spelling, a wider search or the main sections.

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
Read what people type into your search. Each search with no results is someone telling you a word you're missing.
@end

@ask
? How many items can a menu hold?
There's no magic number. The "seven, plus or minus two" figure is about holding things in memory, and a menu stays on screen. A main menu of five to seven is a habit, not a law.
? Does a small site need search?
With ten pages, a good menu is enough. Add search when people can no longer see what there is by scanning.
@end

@card What three questions should every page answer? :: Where am I, what can I do here, and how do I get back or further up.
@card What does a breadcrumb show? :: Where the page sits in the site's structure, not the route the visitor took.
@card What is information scent? :: How strongly a link's words suggest that what you want lies behind it.
@card What is the difference between a card sort and a tree test? :: A card sort builds or checks groups. A tree test checks whether people can find things in the finished menu.
