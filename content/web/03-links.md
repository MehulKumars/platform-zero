---
title: Link to other pages
goal: Join several pages into a small site with links that work.
min: 15
v: 2
---
Farid runs a pottery studio. His website has a home page, a page about courses and a page that says where the studio is. Each page is a file of its own, and **links** let a visitor move between them.

@pic Three files, and the links between them
<svg viewBox="0 0 460 210">
  <rect class="main" x="150" y="12" width="160" height="56" rx="10"/>
  <text x="230" y="34">Home page</text>
  <text class="code soft" x="230" y="56">index.html</text>
  <rect class="box" x="10" y="138" width="190" height="56" rx="10"/>
  <text x="105" y="160">Our courses</text>
  <text class="code soft" x="105" y="182">courses.html</text>
  <rect class="box" x="260" y="138" width="190" height="56" rx="10"/>
  <text x="355" y="160">Find the studio</text>
  <text class="code soft" x="355" y="182">find-us.html</text>
  <path d="M180 68L105 138"/>
  <path d="M280 68l75 70"/>
</svg>
== alt
The home page is joined to the courses page and to the page that says where the studio is.
== note
Each line is a link in both directions: one there, and one back.
@end

Try it. Click the underlined words on the page, then find your way back.

@demo html Three pages, joined by links
== file index.html
<h1>The Clay Room</h1>
<p>A pottery studio by the old harbour.</p>
<p><a href="courses.html">Our courses</a></p>
<p><a href="find-us.html">Find the studio</a></p>
== file courses.html
<h1>Our courses</h1>
<p>Wheel throwing on Mondays, hand building on Thursdays.</p>
<p><a href="index.html">Back to the home page</a></p>
== file find-us.html
<h1>Find the studio</h1>
<p>12 Rope Lane, next to the lighthouse shop.</p>
<p><a href="index.html">Back to the home page</a></p>
== tests
test('every link points to a page that exists', () => {
  for (const f of ['index.html', 'courses.html', 'find-us.html'])
    for (const a of new DOMParser().parseFromString(source(f), 'text/html').querySelectorAll('a'))
      expect(['index.html', 'courses.html', 'find-us.html']).toContain(a.getAttribute('href'));
});
== why
There are three files in the tabs above the code. Each link names the file it leads to.
@end

@quiz You click "Our courses". Where does the new page come from?
+ From the file `courses.html` | Right. The link names that file, and the browser opens it in place of the page you were on.
- It's further down in `index.html`, hidden until you click | `index.html` holds only the home page. The courses text is in another file.
- The browser writes it from the words in the link | The words are only what you click. The text of the new page was typed into its own file.

@end

## What makes a link

A link is an `<a>` element. The `a` is short for anchor. The words between its tags are what you click, and a new piece inside the opening tag says where it goes.

@anatomy html One link, taken apart
<a href="courses.html">Our courses</a>
== part <a :: Opening tag | A link starts here. The tag closes after the last quote.
== part href :: Attribute name | Says what kind of information follows. `href` means where the link goes.
== part "courses.html" :: Attribute value | The page to open, between quotes.
== part Our courses :: Link words | What visitors see and click.
== part </a> :: Closing tag | The link ends here.
@end

A name and a value like this is called an **attribute**. It always goes inside the opening tag, with a space after the tag's name, then the name, `=` and the value in quotes.

@word ~link, links :: Words on a page that open another page when you click them.
@word attribute, attributes :: Extra information in an opening tag, written as name="value", such as `href="courses.html"`.

### Linking your own pages

To link to a page of your own, give its file name exactly as it's spelled, including `.html`.

@web html Link the price page
The studio has a new page, `prices.html`. On the home page, turn the words **Course prices** into a link to it. Keep the words inside the paragraph.
== file index.html
<h1>The Clay Room</h1>
<p>Course prices</p>
== file prices.html
<h1>Course prices</h1>
<p>A six week course costs 90.</p>
<p><a href="index.html">Back to the home page</a></p>
== solve index.html
<h1>The Clay Room</h1>
<p><a href="prices.html">Course prices</a></p>
== wrong index.html | leaving .html off the file name
<h1>The Clay Room</h1>
<p><a href="prices">Course prices</a></p>
== wrong index.html | putting the file name where the words go
<h1>The Clay Room</h1>
<p><a>prices.html</a> Course prices</p>
== tests
test('the words Course prices are a link', () => {
  const a = $('p a');
  expect(a, 'Put <a> and </a> around the words, inside the <p>').toBeTruthy();
  expect(a.textContent.trim()).toMatch(/^course prices$/i);
});
test('the link opens prices.html', () => {
  expect($('p a')?.getAttribute('href'), 'href needs the whole file name').toMatch(/^(\.\/|\/)?prices\.html$/);
});
== hint
The `<a` goes in front of the word Course, and `</a>` goes after the word prices.
== hint
`<p><a href="prices.html">Course prices</a></p>`
== why
The `p` says this is a paragraph, and the `a` inside it says these words lead somewhere. Click it in the preview to check.
@end

## One missing quote

Both quotes matter. In these three lines, the closing quote after `courses.html` is missing. Step through them the way the browser reads them.

@walk html Where does the value end?
== code
<p>See <a href="courses.html>our courses</a>.</p>
<p>Open Tuesday to Sunday.</p>
<p>Ask for <a href="find-us.html">directions</a>.</p>
== step 1
The quote after `href=` opens the value. From here on, the browser is looking for the next quote mark, and there's none left on this line.
== step 2
So this whole line is read as part of the value too. It won't be shown on the page.
== step 3
| ask: What shows on the page? :: See directions. | See our courses. | All three lines, as usual
| out: See directions.
The next quote is the one after `href=` on this line. Everything up to there was swallowed, and two sentences are gone.
@end

When words vanish from a page, look for a missing quote just before the place where they disappear.

@spot html Which line has a mistake in it?
== code
<p><a href="index.html">Home</a></p>  ~~ both quotes are there
<p><a href="courses.html">Courses</a></p>  ~~ this one has both quotes too
<p><a href=find-us.html">Find us</a></p>  <!--!!-->
== why
The value on line 3 has a closing quote and no opening one. The browser takes the quote as part of the file name, looks for a file called `find-us.html"` and finds none. The link looks normal until you click it.
@end

## Pages on other websites

To send people to somebody else's website, write the full address. It starts with `https://`, which tells the browser that the page is out on the web and isn't one of your files.

@anatomy html A full address
<a href="https://www.example.org/glazes">Glaze guide</a>
== part https:// :: On the web | Without this, the browser looks among your own files.
== part www.example.org :: Which website | The name of the site.
== part /glazes :: Which page | The page on that site.
@end

The editor here stays on your own pages, so a link like this one won't open in the preview. It does in a browser.

@pic Two kinds of address
<svg viewBox="0 0 460 226">
  <rect class="dash" x="10" y="10" width="200" height="206" rx="10"/>
  <text x="110" y="34">Farid's own files</text>
  <rect class="box" x="30" y="50" width="160" height="34" rx="6"/>
  <text class="code" x="110" y="72">index.html</text>
  <rect class="main" x="30" y="96" width="160" height="34" rx="6"/>
  <text class="code" x="110" y="118">courses.html</text>
  <text class="soft" x="110" y="164">href="courses.html"</text>
  <text class="soft" x="110" y="190">stays in here</text>
  <rect class="dash" x="250" y="10" width="200" height="206" rx="10"/>
  <text x="350" y="34">Out on the web</text>
  <rect class="mark" x="270" y="96" width="160" height="34" rx="6"/>
  <text x="350" y="118">another site</text>
  <text class="soft" x="350" y="164">href="https://..."</text>
  <text class="soft" x="350" y="190">goes out there</text>
</svg>
== alt
A file name leads to a page among your own files. An address that starts with https leads to another website.
@end

@quiz Farid writes `<a href="www.example.org">Our clay supplier</a>`. What happens on a click?
- The supplier's website opens | It looks like a web address to us. To the browser, anything without `https://` here is the name of one of Farid's own files.
+ The browser looks for a file of Farid's called `www.example.org`, and there's none | Right. Adding `https://` in front fixes it.
- Nothing, because a link needs `.html` at the end | A full address doesn't need `.html`. What's missing is `https://`.

@end

## Words worth clicking

Link words should say where they lead, even read on their own. Visitors often skim a page for them, and programs that read pages aloud can list all the links without the text around them.

@see html The same link, twice
<p>To see our opening hours, <a href="hours.html">click here</a>.</p>
<p>See our <a href="hours.html">opening hours</a>.</p>
@end

In a list of links, "click here" says nothing. "Opening hours" says everything.

@sort Would these words work as a link, read alone?
== buckets
Clear on their own
Needs better words
== items
1 Book a course | You know what you'll get.
2 Read more | More about what?
1 Map to the studio | It says where the link goes.
2 Here | It could lead anywhere.
2 This page | Which page?
== why
Cover the sentence around the link. If you can still tell where it goes, the words are good.
@end

## A site of three pages

@pic The links you're going to make
<svg viewBox="0 0 460 190">
  <rect class="main" x="140" y="12" width="180" height="42" rx="10"/>
  <text class="code" x="230" y="39">index.html</text>
  <rect class="box" x="20" y="130" width="170" height="42" rx="10"/>
  <text class="code" x="105" y="157">songs.html</text>
  <rect class="box" x="270" y="130" width="170" height="42" rx="10"/>
  <text class="code" x="355" y="157">join.html</text>
  <path d="M175 54L105 130"/>
  <path d="M285 54l70 76"/>
  <text class="soft" x="230" y="106">there and back</text>
</svg>
== alt
The home page is joined to the songs page and the join page, with a link each way.
@end

@web html Join up the choir's pages
The Harbour Choir has three files, and none of them has a link. The tabs above the code switch between them.

1. On the home page `index.html`, link to `songs.html` and to `join.html`. Put the two links in a list.
2. On each of the other two pages, add a link back to the home page.
3. Choose link words that make sense alone.
== file index.html
<h1>Harbour Choir</h1>
<p>We sing every Wednesday at seven.</p>
== file songs.html
<h1>Our songs</h1>
<p>Sea songs, folk songs and a little jazz.</p>
== file join.html
<h1>Join us</h1>
<p>No audition. Come and try an evening.</p>
== solve index.html
<h1>Harbour Choir</h1>
<p>We sing every Wednesday at seven.</p>
<ul>
  <li><a href="songs.html">Our songs</a></li>
  <li><a href="join.html">How to join</a></li>
</ul>
== solve songs.html
<h1>Our songs</h1>
<p>Sea songs, folk songs and a little jazz.</p>
<p><a href="index.html">Home page</a></p>
== solve join.html
<h1>Join us</h1>
<p>No audition. Come and try an evening.</p>
<p><a href="index.html">Home page</a></p>
== wrong join.html | forgetting the way back from one page
<h1>Join us</h1>
<p>No audition. Come and try an evening.</p>
== wrong index.html | link words that say nothing
<h1>Harbour Choir</h1>
<p>We sing every Wednesday at seven.</p>
<ul>
  <li><a href="songs.html">Click here</a></li>
  <li><a href="join.html">Here</a></li>
</ul>
== wrong index.html | the links left loose, without a list
<h1>Harbour Choir</h1>
<p>We sing every Wednesday at seven.</p>
<p><a href="songs.html">Our songs</a> <a href="join.html">How to join</a></p>
== tests
const links = (f) => [...new DOMParser().parseFromString(source(f), 'text/html').querySelectorAll('a')];
const to = (f) => links(f).map((a) => (a.getAttribute('href') || '').replace(/^(\.\/|\/)/, ''));
test('the home page lists a link to the songs and one to joining', () => {
  expect($$('li a'), 'Each link goes inside an <li>').toHaveLength(2);
  expect(to('index.html')).toContain('songs.html');
  expect(to('index.html')).toContain('join.html');
});
test('the songs page leads back home', () => {
  expect(to('songs.html'), 'songs.html needs a link to index.html').toContain('index.html');
});
test('the join page leads back home', () => {
  expect(to('join.html'), 'join.html needs a link to index.html').toContain('index.html');
});
test('the link words make sense alone', () => {
  for (const f of ['index.html', 'songs.html', 'join.html'])
    for (const a of links(f)) {
      const words = a.textContent.trim().toLowerCase();
      expect(words, 'A link in ' + f + ' has no words').not.toBe('');
      expect(words, 'Say where the link goes, so that it works when read alone').not.toMatch(/^(click )?(here|this|this page|this link|read more|more|link|click)\.?$/);
    }
});
== hint
The list on the home page is a `ul` with two `li` elements, and each `li` holds one `a`.
== hint
One item looks like this: `<li><a href="songs.html">Our songs</a></li>`
== hint
The way back is the same on both pages: `<p><a href="index.html">Home page</a></p>`
== why
That's a website: several files that point at each other. Bigger sites have more files and the same kind of links.
@end

@deep Why the home page is called index.html
When somebody asks for a website without naming a file, the computer that holds the site usually sends the file called `index.html`. That's why the first page of a site normally has that name.
@end

@ask
? Do the capital letters in a file name matter?
They can. On many of the computers that hold websites, `Courses.html` and `courses.html` are two different files. Write file names in small letters, with `-` where you'd want a space.
? Can a link open in a new tab?
It can, but leave it to the visitor, who can do that with any link. People expect a click to open in the same tab.
? Can I make a link that isn't blue and underlined?
Yes, with CSS, which you'll start soon. Keep links looking different from the text around them, so people can find them.
@end

@card What do you need to type to link the words "Our courses" to <code>courses.html</code>? :: <code>&lt;a href="courses.html"&gt;Our courses&lt;/a&gt;</code>
@card A link to another website opens nothing. What's the first thing to check? :: That the address starts with <code>https://</code>. Without it, the browser looks among your own files.
@card What makes good link words? :: They say where the link goes, even when you read them without the sentence around them.
