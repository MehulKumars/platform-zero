---
title: Put pictures on a page
goal: Show pictures that load, describe themselves and keep their place.
min: 15
v: 2
---
Nia helps at an animal shelter. She wants each dog and cat on the website to have a picture, because people stop and look at a face.

@see html A page with a picture
<h2>Biscuit</h2>
<img src="biscuit.svg" alt="A brown dog with floppy ears" width="240" height="180">
<p>Four years old. Loves a long walk.</p>
== pic biscuit.svg
<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180" viewBox="0 0 240 180"><rect width="240" height="180" fill="#f6e7c8"/><rect y="132" width="240" height="48" fill="#8fbf7a"/><ellipse cx="72" cy="78" rx="20" ry="38" fill="#7a4a2b"/><ellipse cx="168" cy="78" rx="20" ry="38" fill="#7a4a2b"/><circle cx="120" cy="92" r="52" fill="#c98a4b"/><circle cx="101" cy="80" r="7" fill="#2b1d14"/><circle cx="139" cy="80" r="7" fill="#2b1d14"/><ellipse cx="120" cy="108" rx="28" ry="22" fill="#f3d9b8"/><ellipse cx="120" cy="100" rx="11" ry="8" fill="#2b1d14"/><path d="M112 118q8 16 16 0z" fill="#e0667a"/></svg>
@end

The heading and the paragraph are words typed into the page. The dog isn't. It's kept in a file of its own, and the page points to it.

@quiz Where is the drawing of the dog?
+ In a separate file, `biscuit.svg`, that the page names | Right. The page holds the name, and the browser fetches the file and draws it in that spot.
- Typed into the page between `<h2>` and `<p>` | Only one short line stands there, and it has the file's name in it.
- In the browser, which has drawings of dogs ready | The browser only shows what you give it. Change the file, and the dog changes.

@end

## One tag, no closing tag

A picture goes on a page with `<img>`, short for image. It has nothing to wrap, so there's no `</img>`. Everything it needs is in attributes.

@anatomy html One picture, taken apart
<img src="biscuit.svg" alt="A brown dog">
== part <img :: The tag | A picture goes here.
== part src="biscuit.svg" :: Which file | `src` is short for source. It's the name of the picture file.
== part alt="A brown dog" :: In words | Says what the picture shows, for anyone who can't see it.
@end

@pic The page names the file, and the browser fetches it
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="30" width="180" height="110" rx="10"/>
  <text x="100" y="56">index.html</text>
  <rect class="dash" x="18" y="70" width="164" height="52" rx="6"/>
  <text class="code" x="100" y="101">src="biscuit.svg"</text>
  <path d="M190 96h68"/>
  <path class="solid" d="M258 88l14 8-14 8z"/>
  <rect class="main" x="274" y="30" width="176" height="110" rx="10"/>
  <text x="362" y="90">biscuit.svg</text>
  <text class="soft" x="362" y="164">The picture file</text>
</svg>
== alt
The page index.html holds the name biscuit.svg in src. An arrow leads from it to the picture file of that name.
@end

The pictures here are `.svg` files, a kind of drawing that stays sharp at any size. Photos usually end in `.jpg`, and you use them the same way.

@web html Give Biscuit a face
The file `biscuit.svg` is in the workspace. Show it between the heading and the paragraph, and describe it in `alt`.
== file index.html
<h2>Biscuit</h2>
<p>Four years old. Loves a long walk.</p>
== lock biscuit.svg
<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180" viewBox="0 0 240 180"><rect width="240" height="180" fill="#f6e7c8"/><rect y="132" width="240" height="48" fill="#8fbf7a"/><ellipse cx="72" cy="78" rx="20" ry="38" fill="#7a4a2b"/><ellipse cx="168" cy="78" rx="20" ry="38" fill="#7a4a2b"/><circle cx="120" cy="92" r="52" fill="#c98a4b"/><circle cx="101" cy="80" r="7" fill="#2b1d14"/><circle cx="139" cy="80" r="7" fill="#2b1d14"/><ellipse cx="120" cy="108" rx="28" ry="22" fill="#f3d9b8"/><ellipse cx="120" cy="100" rx="11" ry="8" fill="#2b1d14"/><path d="M112 118q8 16 16 0z" fill="#e0667a"/></svg>
== solve index.html
<h2>Biscuit</h2>
<img src="biscuit.svg" alt="A brown dog with floppy ears">
<p>Four years old. Loves a long walk.</p>
== wrong index.html | writing the file name as text between two tags
<h2>Biscuit</h2>
<p>biscuit.svg</p>
<p>Four years old. Loves a long walk.</p>
== wrong index.html | leaving the picture without any words
<h2>Biscuit</h2>
<img src="biscuit.svg">
<p>Four years old. Loves a long walk.</p>
== tests
test('a picture shows on the page', async () => {
  expect($('img'), 'Add an <img> tag').toBeTruthy();
  await waitFor(() => expect($('img').naturalWidth, 'The picture doesn\'t load. Check the file name in src').toBeGreaterThan(0));
});
test('the picture is between the heading and the paragraph', () => {
  expect($$('h2, img, p').map((e) => e.tagName).join(' ')).toBe('H2 IMG P');
});
test('the picture is described in words', () => {
  expect(($('img')?.getAttribute('alt') || '').trim().split(/\s+/).length, 'Write a few words in alt that say what it shows').toBeGreaterThanOrEqual(2);
});
== hint
It's one tag with two attributes, `src` and `alt`, on a line of its own.
== hint
`<img src="biscuit.svg" alt="A brown dog with floppy ears">`
== why
`src` found the file and `alt` put it into words. There's no closing tag to forget.
@end

## Pictures in a folder

With thirty animals, the pictures get in the way of the pages. So Nia puts them in a **folder** called `photos`.

@pic Where the files are
<svg viewBox="0 0 440 210">
  <rect class="dash" x="10" y="10" width="420" height="190" rx="12"/>
  <text class="start soft" x="30" y="38">The website's folder</text>
  <rect class="box" x="30" y="56" width="150" height="38" rx="8"/>
  <text class="code" x="105" y="81">index.html</text>
  <rect class="main" x="210" y="56" width="200" height="128" rx="10"/>
  <text class="code" x="310" y="80">photos/</text>
  <rect class="box" x="230" y="94" width="160" height="34" rx="6"/>
  <text class="code" x="310" y="116">biscuit.svg</text>
  <rect class="box" x="230" y="138" width="160" height="34" rx="6"/>
  <text class="code" x="310" y="160">pickle.svg</text>
</svg>
== alt
The website's folder holds index.html and a folder called photos. Inside photos are biscuit.svg and pickle.svg.
@end

Now `src` has to say the way there: the folder's name, a slash, then the file's name, as in `src="photos/biscuit.svg"`. This way to a file is called its **path**.

@word ~folder, folders :: A named place that holds files, such as `photos`.
@word ~path, paths :: The way to a file, such as `photos/biscuit.svg`.

### When the path is wrong

If there's no file where the path says, the browser shows the `alt` words in place of the picture.

@see html The folder is missing from the path
<h2>Pickle</h2>
<img src="pickle.svg" alt="A grey cat with yellow eyes">
<p>Two years old. Sleeps on keyboards.</p>
@end

@web html Two pictures that don't show
Both pictures are in the folder `photos`, and the page finds neither. Fix the two paths. Look closely at the spelling too.
== file index.html
<h2>Biscuit</h2>
<img src="biscuit.svg" alt="A brown dog with floppy ears">
<h2>Pickle</h2>
<img src="photos/pickel.svg" alt="A grey cat with yellow eyes">
== lock photos/biscuit.svg
<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180" viewBox="0 0 240 180"><rect width="240" height="180" fill="#f6e7c8"/><rect y="132" width="240" height="48" fill="#8fbf7a"/><ellipse cx="72" cy="78" rx="20" ry="38" fill="#7a4a2b"/><ellipse cx="168" cy="78" rx="20" ry="38" fill="#7a4a2b"/><circle cx="120" cy="92" r="52" fill="#c98a4b"/><circle cx="101" cy="80" r="7" fill="#2b1d14"/><circle cx="139" cy="80" r="7" fill="#2b1d14"/><ellipse cx="120" cy="108" rx="28" ry="22" fill="#f3d9b8"/><ellipse cx="120" cy="100" rx="11" ry="8" fill="#2b1d14"/><path d="M112 118q8 16 16 0z" fill="#e0667a"/></svg>
== lock photos/pickle.svg
<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180" viewBox="0 0 240 180"><rect width="240" height="180" fill="#d8e6f2"/><rect y="132" width="240" height="48" fill="#b08968"/><path d="M75 75L82 30l34 26z M165 75l-7-45-34 26z" fill="#4a4a55"/><circle cx="120" cy="94" r="50" fill="#4a4a55"/><ellipse cx="102" cy="86" rx="9" ry="7" fill="#f2d14b"/><ellipse cx="138" cy="86" rx="9" ry="7" fill="#f2d14b"/><circle cx="102" cy="86" r="4" fill="#1d1d22"/><circle cx="138" cy="86" r="4" fill="#1d1d22"/><path d="M114 104h12l-6 7z" fill="#e8909c"/><path d="M84 108l-34-4M84 116l-32 8M156 108l34-4M156 116l32 8" stroke="#f4f4f4" stroke-width="2" fill="none"/></svg>
== solve index.html
<h2>Biscuit</h2>
<img src="photos/biscuit.svg" alt="A brown dog with floppy ears">
<h2>Pickle</h2>
<img src="photos/pickle.svg" alt="A grey cat with yellow eyes">
== wrong index.html | adding the folder and keeping the spelling slip
<h2>Biscuit</h2>
<img src="photos/biscuit.svg" alt="A brown dog with floppy ears">
<h2>Pickle</h2>
<img src="photos/pickel.svg" alt="A grey cat with yellow eyes">
== wrong index.html | fixing only the spelling of the second one
<h2>Biscuit</h2>
<img src="biscuit.svg" alt="A brown dog with floppy ears">
<h2>Pickle</h2>
<img src="photos/pickle.svg" alt="A grey cat with yellow eyes">
== tests
test('Biscuit shows', async () => {
  await waitFor(() => expect(screen.getByAltText('A brown dog with floppy ears').naturalWidth, 'Which folder is the file in?').toBeGreaterThan(0));
});
test('Pickle shows', async () => {
  await waitFor(() => expect(screen.getByAltText('A grey cat with yellow eyes').naturalWidth, 'Compare the name with the real one letter by letter').toBeGreaterThan(0));
});
== hint
The first path has no folder in it. In the second, read the file name one letter at a time.
== hint
The two values are `photos/biscuit.svg` and `photos/pickle.svg`.
== why
A path has to match exactly: the folder, the slash and every letter of the name. When a picture is missing, check the path first.
@end

## Words for the picture

Some visitors can't see the picture. A program can read the page aloud to them, and at a picture it reads the `alt` words. They're also what shows when the file doesn't load.

These words are called the **alt text**. Say what a person would miss without the picture, in one short sentence.

@word alt text :: The words in an image's `alt`, which stand in for the picture.

@pic The same picture, three kinds of alt
<svg viewBox="0 0 460 180">
  <rect class="bad" x="10" y="10" width="440" height="44" rx="8"/>
  <text class="code" x="120" y="38">alt="picture"</text>
  <text class="soft" x="340" y="38">says nothing</text>
  <rect class="bad" x="10" y="68" width="440" height="44" rx="8"/>
  <text class="code" x="120" y="96">alt="IMG_204"</text>
  <text class="soft" x="340" y="96">a file name</text>
  <rect class="good" x="10" y="126" width="440" height="44" rx="8"/>
  <text class="code" x="120" y="154">alt="A grey cat"</text>
  <text class="soft" x="340" y="154">says what's there</text>
</svg>
== alt
The alt texts "picture" and a file name tell a listener nothing. "A grey cat" says what the picture shows.
@end

### When to leave it empty

Some pictures add nothing, like a wavy line between two sections. Give those `alt=""`, with nothing between the quotes, and the reading program skips them. Don't leave `alt` out: then it may read the file name aloud.

@sort What should Nia's `alt` be?
== buckets
Words that describe it
Empty: alt=""
== items
1 A photo of a dog who needs a home | Visitors would miss the dog without it.
2 A row of little paw prints between two sections | It's decoration. Hearing about it helps nobody.
1 A photo of the shelter's front door, to help people find it | It shows something a visitor needs to recognise.
2 A curly line under the heading | Decoration again.
== why
Ask what's lost if the picture disappears. If the answer is nothing, `alt` is empty. If something is lost, say that thing.
@end

## Say how big it is

A picture arrives after the text. Until then the browser doesn't know how much room it needs. When it lands, everything below jumps down, perhaps while somebody is reading it.

@pic Without a size the text jumps, with a size it stays
<svg viewBox="0 0 470 240">
  <text x="115" y="22">No size</text>
  <text x="355" y="22">With size</text>
  <rect class="box" x="10" y="36" width="100" height="170" rx="8"/>
  <rect class="mark" x="20" y="48" width="80" height="28" rx="4"/>
  <text x="60" y="67">text</text>
  <rect class="box" x="120" y="36" width="100" height="170" rx="8"/>
  <rect class="main" x="130" y="48" width="80" height="90" rx="4"/>
  <rect class="mark" x="130" y="148" width="80" height="28" rx="4"/>
  <text x="170" y="167">text</text>
  <rect class="box" x="250" y="36" width="100" height="170" rx="8"/>
  <rect class="dash" x="260" y="48" width="80" height="90" rx="4"/>
  <rect class="mark" x="260" y="148" width="80" height="28" rx="4"/>
  <text x="300" y="167">text</text>
  <rect class="box" x="360" y="36" width="100" height="170" rx="8"/>
  <rect class="main" x="370" y="48" width="80" height="90" rx="4"/>
  <rect class="mark" x="370" y="148" width="80" height="28" rx="4"/>
  <text x="410" y="167">text</text>
  <text class="soft" x="60" y="230">before</text>
  <text class="soft" x="170" y="230">after</text>
  <text class="soft" x="300" y="230">before</text>
  <text class="soft" x="410" y="230">after</text>
</svg>
== alt
Without a size, the text starts at the top and is pushed down when the picture arrives. With a size, an empty space is kept from the start and the text never moves.
@end

### Width and height

Tell the browser the size in advance with `width` and `height`. The numbers count **pixels**, the tiny dots a screen is measured in, and you write them without a unit.

@anatomy html A picture with its size
<img src="pickle.svg" alt="A grey cat" width="240" height="180">
== part width="240" :: How wide | 240 pixels across.
== part height="180" :: How tall | 180 pixels down.
@end

@word pixel, pixels :: The unit that sizes on a screen are counted in. A phone screen is about 400 of them wide.

Use the picture's real size. Your computer shows it in the file's information. To show it smaller, make both numbers smaller by the same amount, or it gets stretched.

@quiz A picture is 240 wide and 180 tall. Nia wants it 120 wide. What height keeps its shape?
+ 90 | Right. The width was halved, so the height is halved too.
- 180 | The old height with half the width squeezes the cat thin.
- 60 | The width was divided by 2, so divide the height by 2, not by 3.

@end

## On your own

@pic What's in the folder for this task
<svg viewBox="0 0 440 150">
  <rect class="dash" x="10" y="10" width="420" height="130" rx="12"/>
  <rect class="main" x="30" y="30" width="150" height="38" rx="8"/>
  <text class="code" x="105" y="55">index.html</text>
  <rect class="box" x="30" y="84" width="150" height="38" rx="8"/>
  <text class="code" x="105" y="109">adopt.html</text>
  <rect class="box" x="230" y="30" width="180" height="92" rx="10"/>
  <text class="code" x="320" y="54">photos/</text>
  <rect class="box" x="245" y="68" width="150" height="38" rx="6"/>
  <text class="code" x="320" y="93">pickle.svg</text>
</svg>
== alt
The folder holds index.html, which you write, adopt.html, and a folder photos with pickle.svg inside.
@end

@web html A page for Pickle
Build Pickle's page:

1. A main heading with her name, **Pickle**.
2. Her picture from the `photos` folder, 240 wide and 180 tall, described in words.
3. A list of two things about her.
4. A link to `adopt.html`, with words that say where it goes.
== file index.html
<h1>
== lock adopt.html
<h1>How to adopt</h1>
<p>Come and meet us on a Saturday.</p>
<p><a href="index.html">Back to Pickle</a></p>
== lock photos/pickle.svg
<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180" viewBox="0 0 240 180"><rect width="240" height="180" fill="#d8e6f2"/><rect y="132" width="240" height="48" fill="#b08968"/><path d="M75 75L82 30l34 26z M165 75l-7-45-34 26z" fill="#4a4a55"/><circle cx="120" cy="94" r="50" fill="#4a4a55"/><ellipse cx="102" cy="86" rx="9" ry="7" fill="#f2d14b"/><ellipse cx="138" cy="86" rx="9" ry="7" fill="#f2d14b"/><circle cx="102" cy="86" r="4" fill="#1d1d22"/><circle cx="138" cy="86" r="4" fill="#1d1d22"/><path d="M114 104h12l-6 7z" fill="#e8909c"/><path d="M84 108l-34-4M84 116l-32 8M156 108l34-4M156 116l32 8" stroke="#f4f4f4" stroke-width="2" fill="none"/></svg>
== solve index.html
<h1>Pickle</h1>
<img src="photos/pickle.svg" alt="A grey cat with yellow eyes" width="240" height="180">
<ul>
  <li>Two years old</li>
  <li>Sleeps on keyboards</li>
</ul>
<p><a href="adopt.html">How to adopt Pickle</a></p>
== wrong index.html | leaving out the size
<h1>Pickle</h1>
<img src="photos/pickle.svg" alt="A grey cat with yellow eyes">
<ul><li>Two years old</li><li>Sleeps on keyboards</li></ul>
<p><a href="adopt.html">How to adopt Pickle</a></p>
== wrong index.html | forgetting the folder in the path
<h1>Pickle</h1>
<img src="pickle.svg" alt="A grey cat with yellow eyes" width="240" height="180">
<ul><li>Two years old</li><li>Sleeps on keyboards</li></ul>
<p><a href="adopt.html">How to adopt Pickle</a></p>
== tests
test('the heading says Pickle', () => {
  expect($('h1')?.textContent.trim()).toMatch(/^pickle$/i);
});
test('her picture loads and is described', async () => {
  expect($('img')).toBeTruthy();
  await waitFor(() => expect($('img').naturalWidth, 'The picture doesn\'t load. Check the path').toBeGreaterThan(0));
  expect(($('img').getAttribute('alt') || '').trim().split(/\s+/).length).toBeGreaterThanOrEqual(2);
});
test('the browser knows the size in advance', () => {
  expect($('img')).toHaveAttribute('width', '240');
  expect($('img')).toHaveAttribute('height', '180');
});
test('there is a list of two things about her', () => {
  expect($$('ul > li, ol > li')).toHaveLength(2);
});
test('a link leads to the adoption page', () => {
  const a = $('a');
  expect(a, 'Add a link').toBeTruthy();
  expect(a.getAttribute('href')).toMatch(/^(\.\/|\/)?adopt\.html$/);
  expect(a.textContent.trim().toLowerCase()).not.toMatch(/^(click )?(here|this|read more|more|link)?\.?$/);
});
== hint
The picture line has four attributes: `src`, `alt`, `width` and `height`.
== hint
The path is `photos/pickle.svg`, and the sizes are `width="240" height="180"`.
== hint
After the picture come a `ul` with two `li` items, then `<p><a href="adopt.html">How to adopt Pickle</a></p>`.
== why
Headings, a list, a link and a picture that loads from a folder, keeps its place and can be heard. That's most of what a simple page is made of.
@end

@deep Photos and their file sizes
A photo straight from a phone is often thousands of pixels wide and several megabytes big. `width="240"` only shows it smaller: the whole file is still downloaded. Before putting a photo on a website, save a smaller copy of it, about as wide as you'll show it, or twice that for sharp screens.
@end

@ask
? Can I use a picture I found on the web?
Only if its owner allows it. Most pictures belong to somebody. Use your own, or ones with a licence that says you may, and follow what the licence asks.
? Can `src` be a full address, starting with `https://`?
Yes, and the picture then comes from that website. If its owner moves or removes it, your page has a hole, so keep your pictures with your own files.
? Can I make a picture into a link?
Yes. Put the `img` between `<a href="...">` and `</a>`. Its `alt` then works as the link words, so say where the link goes.
@end

@card Which two attributes does every <code>img</code> need? :: <code>src</code>, which file to show, and <code>alt</code>, what it shows in words.
@card When is <code>alt=""</code> right? :: When the picture is decoration and nothing is lost without it.
@card Why give a picture its <code>width</code> and <code>height</code>? :: The browser can keep the room free before the file arrives, so the page doesn't jump.
@card A picture shows its <code>alt</code> words and no picture. What do you check? :: The path in <code>src</code>: the folder, the slash and every letter of the file name.
