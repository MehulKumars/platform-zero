---
title: Change the page with JavaScript
goal: Find an element on your page and change what it says and how it looks.
min: 15
v: 2
needs: js/data-checkpoint, web/landing-checkpoint
---
Marigold Books has a sign on its web page. In the morning it should say the shop is open, at night that it's closed. Nobody wants to edit the HTML twice a day. A program can change the page instead.

You already know both halves. HTML and CSS make a page, and JavaScript gives instructions. Now they meet.

@demo html The page after JavaScript has run
The HTML file says "Checking the door". Look at what the page says.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Marigold Books</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>Marigold Books</h1>
      <p class="sign">Checking the door</p>
    </main>
  </body>
</html>
== file script.js
const sign = document.querySelector(".sign");
sign.textContent = "Open now";
sign.classList.add("open");
== file style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #2b2118; background-color: #fbf5ea; }
main { max-width: 20rem; margin: 0 auto; padding: 24px; text-align: center; background-color: white; border: 1px solid #eadfc9; border-radius: 16px; }
h1 { font-size: 1.5rem; margin-top: 0; }
.sign { padding: 12px; margin-bottom: 0; font-weight: 700; border-radius: 10px; background-color: #efe9dd; }
.open { color: #14532d; background-color: #d9f2df; }
== tests
test('the script changes the sign', () => {
  expect($('.sign')).toHaveTextContent('Open now');
  expect($('.sign')).toHaveClass('open');
});
== why
The page was built from the HTML, and then the program in `script.js` changed two things about it: the words and the colour.
@end

@quiz What happened to the words "Checking the door" in the file `index.html`?
+ Nothing, the file still says them | Right. The program changed the page on your screen, not the file.
- The program rewrote the file | A program in a page can't write to your files. It only changes what's on the screen.
- The browser never read them | It did. It showed them for a moment, and then the program replaced them.

@end

## Connect your script

A page doesn't run a JavaScript file because it sits next to it. The page has to ask for it, much as it asks for a style sheet with `<link>`. The line that asks is a `<script>` element.

@anatomy html The line that runs a file
<script src="script.js" type="module"></script>
== part <script :: The tag | It tells the browser to run a program.
== part src="script.js" :: Which file | Where the program is, like the `src` of a picture.
== part type="module" :: As a module | When to run it. Explained below.
== part </script> :: Closing tag | Needed, even with nothing between the tags.
@end

### Why it says module

A **module** is a JavaScript file that the browser runs only after it has read the whole page. That matters, because your program can't change a heading that isn't there yet.

@pic A module waits for the page
<svg viewBox="0 0 460 210">
  <rect class="box" x="80" y="10" width="300" height="42" rx="8"/>
  <text x="230" y="36">1. The browser reads the HTML</text>
  <path d="M230 52v20"/>
  <path class="solid" d="M222 72l8 12 8-12z"/>
  <rect class="box" x="80" y="84" width="300" height="42" rx="8"/>
  <text x="230" y="110">2. The page is complete</text>
  <path d="M230 126v20"/>
  <path class="solid" d="M222 146l8 12 8-12z"/>
  <rect class="main" x="80" y="158" width="300" height="42" rx="8"/>
  <text x="230" y="184">3. script.js runs</text>
</svg>
== alt
Three steps from top to bottom: the browser reads the HTML, the page is complete, and only then script.js runs.
@end

@word ~module, modules :: A JavaScript file loaded with `type="module"`, which runs after the page has been read.

@web html Turn the program on
The file `script.js` prints a message, but nobody asks for it. Add the `<script>` line inside `<head>`, under the style sheet line. The message then shows in the console.
== lock script.js
console.log("Marigold Books: the script is running");
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Marigold Books</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Marigold Books</h1>
    <p>New and second hand books.</p>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #2b2118; background-color: #fbf5ea; text-align: center; }
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Marigold Books</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <h1>Marigold Books</h1>
    <p>New and second hand books.</p>
  </body>
</html>
== wrong index.html | a spelling slip in the file name
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Marigold Books</title>
    <link rel="stylesheet" href="style.css">
    <script src="scripts.js" type="module"></script>
  </head>
  <body>
    <h1>Marigold Books</h1>
    <p>New and second hand books.</p>
  </body>
</html>
== tests
test('the program runs', () => {
  expect(logs(), 'No message yet. Is there a <script> line with the right file name?').toContain('Marigold Books: the script is running');
});
test('the script is loaded as a module', () => {
  expect(/<script[^>]*type=["']module["']/.test(source('index.html')), 'Add type="module" to the <script> tag').toBe(true);
});
== hint
The line needs `src` with the file name and `type` with the word `module`.
== hint
`<script src="script.js" type="module"></script>`
== why
From now on everything in `script.js` can work on this page. Every exercise in this course has that line already.
@end

## Find an element

Before you can change something, you have to point at it. In the browser your program gets an object called `document`. It stands for the whole page.

Its method `querySelector` finds one element. You give it a CSS selector as a string, and it gives back the element, so you can keep it in a variable.

@anatomy js Finding the sign
const sign = document.querySelector(".sign");
== part const sign :: A name | To use the element again later.
== part document :: The page | The object for everything on the page.
== part querySelector :: Find one | The method that looks for an element.
== part ".sign" :: Selector | The same as in CSS: a dot means a class.
@end

### Selectors you already know

@pic Three selectors, three targets
<svg viewBox="0 0 460 190">
  <rect class="box" x="220" y="10" width="230" height="170" rx="12"/>
  <rect class="main" x="240" y="30" width="190" height="36" rx="6"/>
  <text class="code" x="335" y="54">&lt;h1&gt;</text>
  <rect class="main" x="240" y="80" width="190" height="36" rx="6"/>
  <text class="code" x="335" y="104">class="sign"</text>
  <rect class="main" x="240" y="130" width="190" height="36" rx="6"/>
  <text class="code" x="335" y="154">id="hours"</text>
  <text class="code start" x="20" y="54">"h1"</text>
  <text class="code start" x="20" y="104">".sign"</text>
  <text class="code start" x="20" y="154">"#hours"</text>
  <path d="M110 48h130M110 98h130M110 148h130"/>
</svg>
== alt
The selector h1 reaches the heading, .sign reaches the element with the class sign, and #hours reaches the element with the id hours.
== note
A name alone means a tag, `.` means a class and `#` means an id.
@end

If several elements match, you get the **first** one on the page.

@quiz The page has two `<p class="price">` elements. What does `document.querySelector(".price")` give you?
- Both of them | It's made to find one. It stops at the first that matches.
+ The first one | Right. It takes the first match, reading the page from the top.
- The last one | It reads from the top and stops at the first match.

@end

## Change the words

An element you've found is an object, so it has properties. The property `textContent` is the text inside the element. Read it to see the words. Give it a new value to change them.

@pic An element keeps its text in textContent
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="45" width="190" height="60" rx="10"/>
  <text class="code" x="105" y="80">sign</text>
  <path d="M212 75h46"/>
  <path class="solid" d="M258 67l12 8-12 8z"/>
  <rect class="main" x="282" y="14" width="168" height="122" rx="12"/>
  <text class="code soft" x="366" y="42">textContent</text>
  <text x="366" y="82">Checking</text>
  <text x="366" y="106">the door</text>
</svg>
== alt
The variable sign points at an element. The element's textContent holds the words Checking the door.
@end

@anatomy js Changing a line of text
sign.textContent = "Open until six";
== part sign :: The element | The one you found.
== part .textContent :: Its text | A property of the element.
== part = :: Becomes | The old text is replaced.
== part "Open until six" :: New words | Any string, also a template literal.
@end

@web html Write today's news
Change two things with `textContent`. The heading should say **Marigold Books is open**, and the paragraph with class `news` should say **Poetry night on Friday**.
== file script.js
const heading = document.querySelector("h1");
const news = document.querySelector(".news");

== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Marigold Books</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>Marigold Books</h1>
      <p class="news">No news yet.</p>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #2b2118; background-color: #fbf5ea; }
main { max-width: 22rem; margin: 0 auto; padding: 24px; text-align: center; background-color: white; border: 1px solid #eadfc9; border-radius: 16px; }
h1 { font-size: 1.5rem; margin-top: 0; }
.news { margin-bottom: 0; padding: 12px; background-color: #fff3d6; border-radius: 10px; }
== solve script.js
const heading = document.querySelector("h1");
const news = document.querySelector(".news");
heading.textContent = "Marigold Books is open";
news.textContent = "Poetry night on Friday";
== wrong script.js | giving the text to the variable instead of the element
let heading = document.querySelector("h1");
let news = document.querySelector(".news");
heading = "Marigold Books is open";
news = "Poetry night on Friday";
== tests
test('the heading has the new words', () => {
  expect($('h1').textContent, 'Set heading.textContent').toBe('Marigold Books is open');
});
test('the news is updated', () => {
  expect($('.news').textContent, 'Set news.textContent').toBe('Poetry night on Friday');
});
== hint
The element is in the variable. The words go into its `textContent`.
== hint
The first new line is `heading.textContent = "Marigold Books is open";`
== why
If you write `heading = "..."`, only the variable changes and the page doesn't notice. The `.textContent` is what reaches the page.
@end

## Change the look

You could set colours one by one from JavaScript. It's tidier to write the look in CSS, as a class, and let the program only add or remove the class name.

An element's `classList` has three methods for that.

@anatomy js Three things to do with a class
sign.classList.add("open");
sign.classList.remove("open");
sign.classList.toggle("open");
== part add :: Put it on | Does nothing if it's already there.
== part remove :: Take it off | Does nothing if it isn't there.
== part toggle :: Switch | Adds it if it's missing, removes it if it's there.
@end

@pic The class list, before and after
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="14" width="180" height="50" rx="10"/>
  <text class="code" x="100" y="45">class="sign"</text>
  <path d="M202 39h56"/>
  <path class="solid" d="M258 31l12 8-12 8z"/>
  <text class="code soft" x="230" y="22">add</text>
  <rect class="main" x="282" y="14" width="168" height="50" rx="10"/>
  <text class="code" x="366" y="45">sign open</text>
  <rect class="box" x="10" y="90" width="180" height="50" rx="10"/>
  <text class="code" x="100" y="121">sign open</text>
  <path d="M202 115h56"/>
  <path class="solid" d="M258 107l12 8-12 8z"/>
  <text class="code soft" x="230" y="98">remove</text>
  <rect class="main" x="282" y="90" width="168" height="50" rx="10"/>
  <text class="code" x="366" y="121">class="sign"</text>
</svg>
== alt
Adding open turns the class list sign into sign open. Removing it brings back sign.
@end

No dot in these methods. You're naming a class, not writing a selector.

@web html Switch the sale banner on
The CSS already has a class `sale` with a red background, and a class `quiet` that makes the banner pale. Give the banner `sale` and take `quiet` away.
== file script.js
const banner = document.querySelector(".banner");

== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Marigold Books</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <p class="banner quiet">All poetry is half price this week.</p>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #2b2118; background-color: #fbf5ea; }
.banner { max-width: 24rem; margin: 0 auto; padding: 16px 20px; font-weight: 700; text-align: center; border-radius: 12px; background-color: white; border: 1px solid #eadfc9; }
.quiet { color: #8a7f6b; }
.sale { color: white; background-color: #b3261e; border-color: #b3261e; }
== solve script.js
const banner = document.querySelector(".banner");
banner.classList.add("sale");
banner.classList.remove("quiet");
== wrong script.js | adding a dot, which makes a class literally called .sale
const banner = document.querySelector(".banner");
banner.classList.add(".sale");
banner.classList.remove(".quiet");
== tests
test('the banner has the sale look', () => {
  expect($('.banner'), 'Add the class sale').toHaveClass('sale');
  expect(css('.banner', 'backgroundColor')).toBe('rgb(179, 38, 30)');
});
test('the pale look is gone', () => {
  expect($('.banner'), 'Remove the class quiet').not.toHaveClass('quiet');
});
== hint
One method puts a class on, another takes one off.
== hint
`banner.classList.add("sale");` and then `banner.classList.remove("quiet");`
== why
The program chose which classes are on. The colours stayed in the style sheet, where you can change them without touching the program.
@end

## When nothing matches

If no element fits your selector, `querySelector` gives back `null`. It's JavaScript's value for "there's nothing here".

Ask `null` for a property and the program stops with an error. The console says:

```
TypeError: Cannot set properties of null (setting 'textContent')
```

@word null :: The value for "nothing here", which `querySelector` gives back when no element matches.

@spot js The sign never changes, and the console shows the error above. The page has `<p class="sign">`. Which line is to blame?
== code
const sign = document.querySelector("sign");  //!!
sign.textContent = "Open now";  ~~ this line is fine, but `sign` holds nothing
sign.classList.add("open");  ~~ never reached, because line 2 stopped the program
== why
Without a dot, `"sign"` looks for a `<sign>` element, and there is none. So `sign` is `null`, and line 2 fails. The fix is `".sign"`. When you see this error, check the selector first.
@end

## The shop sign

Put it together. The shop is open from 9 up to 17. The number `hour` stands for the time, so you can try other hours.

@web html A sign that knows the time
1. If `hour` is 9 or more and less than 17, the sign says **Open now** and gets the class `open`.
2. Otherwise it says **Closed** and gets the class `closed`.
== file script.js
const hour = 14;

== lock index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Marigold Books</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" type="module"></script>
  </head>
  <body>
    <main>
      <h1>Marigold Books</h1>
      <p class="sign">Checking the door</p>
    </main>
  </body>
</html>
== lock style.css
body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 32px 20px; color: #2b2118; background-color: #fbf5ea; }
main { max-width: 20rem; margin: 0 auto; padding: 24px; text-align: center; background-color: white; border: 1px solid #eadfc9; border-radius: 16px; }
h1 { font-size: 1.5rem; margin-top: 0; }
.sign { padding: 14px; margin-bottom: 0; font-size: 1.25rem; font-weight: 700; border-radius: 12px; background-color: #efe9dd; }
.open { color: #14532d; background-color: #d9f2df; }
.closed { color: #7f1d1d; background-color: #fbe0dc; }
== solve script.js
const hour = 14;
const sign = document.querySelector(".sign");

if (hour >= 9 && hour < 17) {
  sign.textContent = "Open now";
  sign.classList.add("open");
} else {
  sign.textContent = "Closed";
  sign.classList.add("closed");
}
== wrong script.js | always open, whatever the hour
const hour = 14;
const sign = document.querySelector(".sign");
sign.textContent = "Open now";
sign.classList.add("open");
== wrong script.js | writing 17 as still open
const hour = 14;
const sign = document.querySelector(".sign");

if (hour >= 9 && hour <= 17) {
  sign.textContent = "Open now";
  sign.classList.add("open");
} else {
  sign.textContent = "Closed";
  sign.classList.add("closed");
}
== tests
const runAt = (hour) => {
  const code = source('script.js');
  if (!/const hour = \d+/.test(code)) throw new Error('Keep the first line, const hour = 14, so the checks can try other hours');
  const page = new DOMParser().parseFromString(source('index.html'), 'text/html');
  document.body.replaceWith(page.body);
  new Function(code.replace(/const hour = \d+/, `const hour = ${hour}`))();
  return $('.sign');
};
test('open in the afternoon', () => {
  const sign = runAt(14);
  expect(sign.textContent).toBe('Open now');
  expect(sign).toHaveClass('open');
});
test('open from 9 on the dot', () => {
  expect(runAt(9).textContent).toBe('Open now');
});
test('closed at night', () => {
  const sign = runAt(22);
  expect(sign.textContent).toBe('Closed');
  expect(sign).toHaveClass('closed');
});
test('closed again at 17', () => {
  expect(runAt(17).textContent).toBe('Closed');
});
== hint
Find the sign first, then use `if` and `else`, with `&&` for the two limits.
== hint
The condition is `hour >= 9 && hour < 17`.
== why
The same program gives a different page for a different hour. That's the point of building pages with a program.
@end

@ask
? Why does the page show the old words for a moment, sometimes?
The browser can draw the HTML before the program has run. On a real site, pick starting words that are true either way, such as "Checking the door".
? Can JavaScript change any part of a page?
Any element you can select, yes. It can also add new ones and take them away, which is coming soon.
@end

@card What does <code>querySelector(".sign")</code> give you when nothing matches? :: <code>null</code>. Asking it for a property then stops the program with a TypeError.
@card Why is the script loaded with <code>type="module"</code>? :: So it runs after the whole page has been read, when the elements exist.
@card How do you change what an element says? :: Set its <code>textContent</code> property to the new string.
