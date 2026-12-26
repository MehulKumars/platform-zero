---
title: How your page looks elsewhere
goal: Give a page an icon, a description and a card for when its link is shared.
min: 14
v: 2
---
The Lowfield Community Choir meets on Thursdays. Its secretary pastes the page's address into the group chat, and what arrives is a bare line of blue text. Nobody taps it. Another group's link arrives with a picture, a title and a sentence.

@pic The same kind of link, two ways
<svg viewBox="0 0 460 240">
  <rect class="box" x="10" y="90" width="200" height="50" rx="12"/>
  <text class="code" x="110" y="120">lowfield.example</text>
  <text x="110" y="220">What they get</text>
  <rect class="box" x="250" y="14" width="200" height="180" rx="12"/>
  <rect class="main" x="250" y="14" width="200" height="90" rx="12"/>
  <text x="350" y="64">picture</text>
  <text class="start" x="266" y="134">Lowfield Choir</text>
  <text class="start soft" x="266" y="158">Sing on Thursdays.</text>
  <text class="start soft" x="266" y="180">All welcome.</text>
  <text x="350" y="220">What they want</text>
</svg>
== alt
On the left, a plain link. On the right, a card with a picture, a title and a short description.
@end

Everything on that card comes from lines in the page's `head`. Visitors don't see them on the page itself. Other programs read them.

@quiz Where do you think the secretary would add these lines?
+ In the `head`, with the `title` | Right. The head holds facts about the page.
- At the top of the `body`, so that they're seen | Anything in the body is content for visitors. These lines are about the page.
- In the style sheet | CSS says how things look on your page. It can't tell a chat app anything.

@end

## The little picture on the tab

The small picture beside a page's name on the tab is called a **favicon**. Without one you get a grey globe or a blank, and your tab is hard to find among twenty others.

@pic Where the icon shows
<svg viewBox="0 0 440 130">
  <path d="M10 90h30V44a10 10 0 0 1 10-10h200a10 10 0 0 1 10 10v46h170"/>
  <rect class="mark" x="56" y="48" width="30" height="30" rx="6"/>
  <text x="71" y="69">♪</text>
  <text class="start" x="98" y="69">Lowfield Choir</text>
  <text class="soft" x="71" y="118">icon</text>
  <text class="soft" x="170" y="118">title</text>
</svg>
== alt
A browser tab. A small square icon sits to the left of the page's title.
@end

@anatomy html One line in the head
<link rel="icon" href="icon.svg">
== part <link :: The tag | The same one that brings in a style sheet.
== part rel="icon" :: What it is | This picture is the page's icon.
== part href="icon.svg" :: Which picture | A square picture. A PNG works too.
@end

@word favicon, favicons :: The small square picture for a website, shown on its browser tab and in bookmarks.

Draw something that's still clear at the size of a fingernail: one letter or one simple shape. A photo of the whole choir turns into a smudge.

@web html Give the choir an icon
`icon.svg` is already in the folder. Connect it to the page.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Lowfield Choir</title>
  </head>
  <body>
    <h1>Lowfield Choir</h1>
    <p>Thursdays at seven, in the Methodist hall.</p>
  </body>
</html>
== lock icon.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#5b2a86"/><circle cx="12" cy="23" r="5" fill="#fff"/><path d="M15 23V7l10 3v4l-8-2v11z" fill="#fff"/></svg>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Lowfield Choir</title>
    <link rel="icon" href="icon.svg">
  </head>
  <body>
    <h1>Lowfield Choir</h1>
    <p>Thursdays at seven, in the Methodist hall.</p>
  </body>
</html>
== wrong index.html | a picture on the page, which isn't the tab's icon
<title>Lowfield Choir</title>
<img src="icon.svg" alt="">
<h1>Lowfield Choir</h1>
== wrong index.html | the style sheet kind of link
<head><link rel="stylesheet" href="icon.svg"><title>Lowfield Choir</title></head>
<body><h1>Lowfield Choir</h1></body>
== tests
const icon = () => new DOMParser().parseFromString(source('index.html'), 'text/html').querySelector('head link[rel~="icon"]');
test('the head says which picture is the icon', () => {
  const link = icon();
  expect(link, 'Add a link with rel="icon" inside the head').toBeTruthy();
  expect(link.getAttribute('href')).toBe('icon.svg');
});
test('the page itself looks as before', () => {
  expect($$('img')).toHaveLength(0);
  expect($('h1')).toHaveTextContent('Lowfield Choir');
});
== hint
It goes between `<head>` and `</head>`.
== hint
`<link rel="icon" href="icon.svg">`
== why
The preview here has no tab to show it on. On a real site, the icon appears on the tab and in the bookmarks list.
@end

## What search engines show

A **search engine**, such as Google or Bing, reads pages ahead of time and lists them when somebody searches. Each result needs a heading and a short text under it.

@pic One search result and where it comes from
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="14" width="300" height="122" rx="10"/>
  <text class="start soft" x="28" y="42">lowfield.example</text>
  <text class="start big" x="28" y="76">Lowfield Choir, Thursdays</text>
  <text class="start" x="28" y="106">A friendly choir in Lowfield.</text>
  <path d="M316 70h20M316 100h20"/>
  <text class="start code" x="346" y="75">title</text>
  <text class="start code" x="346" y="105">description</text>
</svg>
== alt
A search result. Its heading usually comes from the title, and the text under it can come from the description.
@end

### The title does most of the work

The heading of a result is usually your `title`. Give every page its own, and put the useful words first. "Home" tells a searcher nothing.

### A description of your own

`<meta name="description">` offers the text under it.

@anatomy html A short summary of the page
<meta name="description" content="A friendly choir in Lowfield. Thursdays at 7. No audition.">
== part name="description" :: Which fact | This line describes the page.
== part content="A friendly choir in Lowfield. Thursdays at 7. No audition." :: The text | One or two sentences, written for a person.
@end

Google writes the text under a result itself, often from your page. It uses your description when that fits the search better. So it's an offer, and a good one is often taken.

@word ~search engine, search engines :: A service such as Google that reads web pages and lists the ones that match what somebody searches for.

@quiz Which is the best description for the choir's page?
- "Welcome to our website. Click here to find out more about us and what we do." | It says nothing a searcher can use. No place, no day, no choir.
+ "Community choir in Lowfield. Thursdays at 7 in the Methodist hall. Beginners welcome, no audition." | Right. Where, when and who it's for, in two sentences.
- "choir singing Lowfield choir songs choir group cheap choir" | A pile of search words isn't a sentence, and search engines treat it as spam.

@end

## The card for a shared link

Chat apps and social sites read a second set of lines. They're called **Open Graph** tags, and their names start with `og:`. They're written with `property` where the description had `name`.

@anatomy html The four lines that make the card
<meta property="og:title" content="Lowfield Choir">
<meta property="og:description" content="Sing on Thursdays. All welcome.">
<meta property="og:image" content="https://lowfield.example/card.jpg">
<meta property="og:url" content="https://lowfield.example/">
== part og:title :: Heading | The title on the card.
== part og:description :: Text | A sentence under the title.
== part og:image :: Picture | Its full address, starting with `https://`.
== part og:url :: Page | The page's own full address.
@end

@word Open Graph :: A set of `meta` lines in a page's head, such as `og:title`, that chat apps use to build the card for a shared link.

The rules of Open Graph also ask for `og:type`. For an ordinary page its content is `website`.

### Why the address must be full

The chat app isn't reading your folder. It's far away, so `card.jpg` alone means nothing to it. A full address says where the picture is, from anywhere.

Make the picture a JPEG or PNG about 1200 pixels wide and 630 high, and keep words in it large.

@spot html The card shows the title and the text, but no picture. Which line is to blame?
== code
<meta property="og:title" content="Lowfield Choir">  ~~ A good short heading.
<meta property="og:description" content="Sing on Thursdays.">  ~~ The sentence under the title, as shown.
<meta property="og:image" content="card.jpg">  <!--!!-->
<meta property="og:url" content="https://lowfield.example/">  ~~ A full address of the page. Right.
== why
`card.jpg` is only the picture's name. The app needs the full address, `https://lowfield.example/card.jpg`.
@end

## A head for a new page

The choir is putting on a winter concert, with a page of its own at `https://lowfield.example/concert.html`. Its picture will be `https://lowfield.example/concert.jpg`.

@web html Dress the concert page
Fill in the `head`:

1. A `title` that names the concert.
2. A description of at least 40 characters, with the day.
3. The icon, `icon.svg`.
4. `og:title`, `og:description`, `og:image` and `og:url`.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
  </head>
  <body>
    <h1>Winter concert</h1>
    <p>Saturday 12 December at 6, St Mary's Church. Free, with mince pies.</p>
  </body>
</html>
== lock icon.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#5b2a86"/><circle cx="12" cy="23" r="5" fill="#fff"/><path d="M15 23V7l10 3v4l-8-2v11z" fill="#fff"/></svg>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Winter concert, Lowfield Choir</title>
    <meta name="description" content="Lowfield Choir sings carols on Saturday 12 December at 6 in St Mary's Church. Free.">
    <link rel="icon" href="icon.svg">
    <meta property="og:title" content="Winter concert, Lowfield Choir">
    <meta property="og:description" content="Carols and mince pies, Saturday 12 December at 6.">
    <meta property="og:image" content="https://lowfield.example/concert.jpg">
    <meta property="og:url" content="https://lowfield.example/concert.html">
  </head>
  <body>
    <h1>Winter concert</h1>
    <p>Saturday 12 December at 6, St Mary's Church. Free, with mince pies.</p>
  </body>
</html>
== wrong index.html | name where Open Graph wants property
<head>
<title>Winter concert</title>
<meta name="description" content="Lowfield Choir sings carols on Saturday 12 December at 6 in church.">
<link rel="icon" href="icon.svg">
<meta name="og:title" content="Winter concert">
<meta name="og:description" content="Carols on Saturday.">
<meta name="og:image" content="https://lowfield.example/concert.jpg">
<meta name="og:url" content="https://lowfield.example/concert.html">
</head>
== wrong index.html | a short address for the card's picture
<head>
<title>Winter concert</title>
<meta name="description" content="Lowfield Choir sings carols on Saturday 12 December at 6 in church.">
<link rel="icon" href="icon.svg">
<meta property="og:title" content="Winter concert">
<meta property="og:description" content="Carols on Saturday.">
<meta property="og:image" content="concert.jpg">
<meta property="og:url" content="https://lowfield.example/concert.html">
</head>
== tests
const meta = (s) => document.querySelector(`head meta[${s}]`)?.getAttribute('content')?.trim() ?? '';
test('the page has a title that names the concert', () => {
  expect(document.title).toMatch(/concert/i);
});
test('the description says something, with the day', () => {
  expect(meta('name="description"').length).toBeGreaterThanOrEqual(40);
  expect(meta('name="description"')).toMatch(/saturday|12/i);
});
test('the icon is connected', () => {
  const link = new DOMParser().parseFromString(source('index.html'), 'text/html').querySelector('head link[rel~="icon"]');
  expect(link?.getAttribute('href')).toBe('icon.svg');
});
test('the card has a title and a text', () => {
  expect(meta('property="og:title"'), 'Open Graph lines use property, not name').not.toBe('');
  expect(meta('property="og:description"')).not.toBe('');
});
test('the card has its picture and page as full addresses', () => {
  expect(meta('property="og:image"')).toBe('https://lowfield.example/concert.jpg');
  expect(meta('property="og:url"')).toBe('https://lowfield.example/concert.html');
});
== hint
Write them one under another, below the `meta viewport` line.
== hint
The description uses `name="description"`. The card lines use `property="og:..."`. All of them carry their text in `content`.
== why
Nothing changed on the page, and a lot changed around it. A search result, a tab and a shared link now all say what this page is.
@end

@ask
? Do these lines put me higher in search results?
A good title helps a search engine see what the page is about. A description mainly changes whether people click. Useful content that other sites link to counts for much more.
? I changed the card and the chat app still shows the old one.
Apps keep a copy for a while. Some offer a tool to fetch the page again. Test with a new chat or wait a day.
@end

@card Which part of the page holds the title, description and card lines? :: The <code>head</code>.
@card What's special about the address in <code>og:image</code>? :: It has to be a full address, starting with <code>https://</code>.
@card Which line gives a page its icon? :: <code>&lt;link rel="icon" href="..."&gt;</code>
