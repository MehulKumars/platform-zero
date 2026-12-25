---
title: How a page gets on screen
goal: Order the steps from bytes to pixels, and say what holds each one up.
min: 27
needs: dom/page-as-tree, dom/network
---
@quiz A page's HTML has arrived, all of it. Its one stylesheet, linked in the `<head>`, takes five more seconds. What does the visitor see during those seconds?
- The text, unstyled, which restyles when the CSS arrives | A reasonable guess. Browsers avoid this on purpose, because the page would jump.
+ A blank page | Right. The browser holds back drawing until it has the CSS, although it has already read the HTML.
- The text in the right layout, without colours | The browser can't know the layout before it has read the CSS.
@end

## From bytes to pixels

The server sends a page as a stream of bytes. The browser doesn't wait for the end. It **parses** the HTML, which means reading the text and building the tree of objects you know as the **DOM**, piece by piece as it arrives. CSS is parsed into a tree of rules called the **CSSOM**.

@rule The steps to the first picture
1. **DOM**: parse HTML into elements, as it streams in.
2. **CSSOM**: parse all the CSS. It needs the whole stylesheet, since a later rule can override an earlier one.
3. **Render tree**: combine the two into the things that will be drawn, each with its final styles.
4. **Layout**: work out each box's size and position.
5. **Paint**: fill in pixels, on one or more **layers**, which are like separate sheets.
6. **Composite**: stack the layers in the right order to make the picture on screen.

A stylesheet in the `<head>` blocks **rendering**: nothing is painted until it's in. It doesn't block parsing, so the DOM keeps growing meanwhile.
@end

@order js Put the steps in the order the browser needs them.
== lines
console.log('bytes of HTML arrive');
console.log('DOM and CSSOM');
console.log('render tree');
console.log('layout');
console.log('paint');
console.log('composite');
== extra
console.log('paint before layout');
== output
bytes of HTML arrive
DOM and CSSOM
render tree
layout
paint
composite
== why
Each step needs the answer from the one before. You can't place a box before you know it exists and how it's styled, or colour it in before you know where it is.
@end

@quiz Which of these elements has no box in the render tree?
- `<p style="visibility: hidden">` | It isn't visible, but it keeps its space, so layout must include it.
- `<p style="opacity: 0">` | Fully transparent, but it takes space and can even be clicked.
+ `<p style="display: none">` | Right. It's in the DOM, so your script can find it, but it has no box.
- `<p></p>` with no text | An empty paragraph still has margins, and so a box.
@end

## Scripts stop the parser

A plain `<script src="...">` is a **classic** script, and it blocks parsing. The parser stops at the tag, waits for the file, runs it, and only then reads on. Elements further down don't exist yet, which is why a script in the `<head>` that looks for a button gets `null`.

It can wait for CSS too. A classic script that comes after a stylesheet doesn't run until that stylesheet has arrived, because the script might ask for an element's computed style.

@rule The kinds of script
| Written as | Downloads | Runs | Order kept? |
|---|---|---|---|
| `<script src>` | parser waits | at the tag | yes |
| `<script defer src>` | while parsing goes on | after parsing ends | yes, document order |
| `<script type="module" src>` | while parsing goes on | after parsing ends | yes, in one queue with `defer` |
| `<script async src>` | while parsing goes on | as soon as it arrives | **no** |

`defer` and `async` do nothing on a classic script written inside the page. A module written inside the page is deferred all the same.
@end

While the parser is stuck, a second, lighter reader called the **preload scanner** looks ahead in the HTML for files the page will need and starts fetching them. It only reads the HTML, so it can't see a picture named in CSS or an element your script will create later.

@why Why the parser has to stop
Early web pages could call `document.write("<p>…")` from a script, which inserts text into the HTML **at the point the parser has reached**. A browser can't read past a script that might change what comes next, so it must stop and run it first. Old pages still rely on this, so the rule stays for classic scripts. `defer`, `async` and modules promise not to write, and in return the parser carries on. If one of them tries, the browser ignores the call and warns.
@end

@sort How should each script be loaded?
== buckets
defer
async
Neither: a small inline script in the head
== items
1 Your app's code, which builds a menu from elements in the page | It needs the parsed page, and nobody needs it sooner.
1 A library, followed by the script that uses it | `defer` keeps their order. `async` could run the second one first.
2 A visitor counter that touches nothing else | It depends on nothing and nothing depends on it, so any time is fine.
3 Three lines that set the dark theme class before anything is drawn | It must run before the first paint, or the page flashes white. It's tiny, so blocking costs almost nothing.
== why
Ask two questions: does it need the elements, and does anything need it to run in order?
@end

## Two events mark the end

`DOMContentLoaded` fires on `document` when the page is parsed **and** the deferred and module scripts have run. `load` fires on `window` later, when images, stylesheets and other files have arrived too. An `async` script waits for neither rule: it may run before or after `DOMContentLoaded`.

@viz One page, on a timeline
The head links a stylesheet, then `lib.js` (classic), `stats.js` (async) and `app.js` (defer). The body has one image. Bars are downloads, in milliseconds.
== draw
files = [("style.css", 300), ("lib.js", 200), ("stats.js", 100), ("app.js", 500), ("photo", 800)]
arrive = dict(files)
bars = lambda: spans([(0, ms, name) for name, ms in files], ok=[i for i, (n, ms) in enumerate(files) if ms <= now], at=now, name="downloads")
lib_runs = max(arrive["lib.js"], arrive["style.css"])
done = max(lib_runs, arrive["app.js"])
loaded = max(done, arrive["photo"])
now = 0
show(bars(), vars(parser="reading the head"), note="The preload scanner spots all five files at once, so they download side by side. The parser reaches `lib.js` and stops.")
now = arrive["lib.js"]
show(bars(), vars(parser="stopped at lib.js"), note="`lib.js` is here, but it can't run yet: the stylesheet above it is still on the way.", ask=("What is lib.js waiting for?", ["style.css", "app.js", "the image"]))
now = lib_runs
show(bars(), vars(parser="finished", ran="lib.js, stats.js"), note=f"The CSS arrives. `lib.js` runs and the parser goes on. `stats.js` arrived long ago, so it runs as the parser reaches it. Parsing ends and the page can be **painted**, without the photo.")
now = done
show(bars(), vars(ran="lib.js, stats.js, app.js", event="DOMContentLoaded"), note="The deferred `app.js` arrives and runs. Only then does `DOMContentLoaded` fire.")
now = loaded
show(bars(), vars(event="load"), note="The photo arrives, and `load` fires. Anything that waited for `load` to attach a button's click handler left that button dead until now.")
@end

@demo html See the two events
Press **Run** and read the console. Then move the second script above the paragraph and predict what changes.
== file index.html
<!doctype html>
<head>
<script>
  console.log('1. script in the head, paragraph:', document.querySelector('p'));
  document.addEventListener('DOMContentLoaded', () => console.log('3. DOMContentLoaded'));
  window.addEventListener('load', () => console.log('4. load, picture width:', document.querySelector('img').naturalWidth));
</script>
</head>
<body>
  <p>Opening hours</p>
  <img src="photo.svg" alt="Shop front">
  <script>
    console.log('2. script after the paragraph:', document.querySelector('p').textContent);
  </script>
</body>
== file photo.svg
<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60"><rect width="120" height="60" fill="#7a9e7e"/></svg>
== tests
test('the messages arrive in order', async () => {
  await waitFor(() => expect(logs().join('\n')).toContain('4. load, picture width: 120'));
  const text = logs().join('\n');
  expect(text).toContain('paragraph: null');
  expect(text.indexOf('2. script')).toBeLessThan(text.indexOf('3. DOMContentLoaded'));
  expect(text.indexOf('3. DOMContentLoaded')).toBeLessThan(text.indexOf('4. load'));
});
== why
The first script runs when the parser has read nothing below it. By `load`, the picture's size is known, which it might not be at `DOMContentLoaded` on a real network.
@end

@code js Work out the running order
Write `runOrder(scripts)`. Each script is `{ name, kind, arrives }`, listed in document order, where `kind` is `'classic'`, `'defer'`, `'module'` or `'async'` and `arrives` is when its download ends. Parsing takes no time, except when it waits for a classic script. Return the names in the order they run.
== starter
function runOrder(scripts) {
  return scripts.map((s) => s.name);
}
== solution
function runOrder(scripts) {
  let parser = 0;
  const runs = [];
  const afterParsing = [];
  for (const s of scripts) {
    if (s.kind === 'classic') {
      parser = Math.max(parser, s.arrives);
      runs.push({ name: s.name, at: parser });
    } else if (s.kind === 'async') {
      runs.push({ name: s.name, at: Math.max(parser, s.arrives) });
    } else {
      afterParsing.push(s);
    }
  }
  let queue = parser;
  for (const s of afterParsing) {
    queue = Math.max(queue, s.arrives);
    runs.push({ name: s.name, at: queue });
  }
  return runs.sort((a, b) => a.at - b.at).map((r) => r.name);
}
== tests
const s = (name, kind, arrives) => ({ name, kind, arrives });
check("classic scripts keep their order", runOrder([s("a", "classic", 300), s("b", "classic", 100)]), ["a", "b"]);
check("deferred ones wait for parsing", runOrder([s("a", "defer", 300), s("b", "defer", 100), s("c", "classic", 200)]), ["c", "a", "b"]);
check("async runs as it arrives", runOrder([s("a", "async", 300), s("b", "async", 100), s("c", "classic", 200)]), ["b", "c", "a"]);
check("async below a slow script", runOrder([s("lib", "classic", 500), s("stats", "async", 100)]), ["lib", "stats"]);
check("modules share the defer queue", runOrder([s("m", "module", 400), s("d", "defer", 100), s("k", "classic", 50)]), ["k", "m", "d"]);
check("async can overtake a deferred script", runOrder([s("d", "defer", 600), s("x", "async", 300)]), ["x", "d"]);
check("or come long after it", runOrder([s("x", "async", 900), s("d", "defer", 200)]), ["d", "x"]);
== wrong
function runOrder(scripts) {
  const now = scripts.filter((s) => s.kind === 'classic');
  const after = scripts.filter((s) => s.kind !== 'classic');
  return [...now, ...after].map((s) => s.name);
}
== hint
Keep one clock for the parser. A classic script moves it forward to its arrival, if that's later.
== hint
Give every script the time it runs at, then sort by time. An async script runs at the later of its arrival and the parser's clock when it reaches the tag.
== hint
Deferred and module scripts start after the loop, when the clock holds the end of parsing. Each also waits for the one before it in their queue.
== why
Only `async` lets the network decide the order. Everything else can be worked out from the page alone, which is why two `async` scripts that depend on each other work on your machine and fail on a visitor's.
@end

@web html Fix the null without moving a tag
Both scripts are in the `<head>`, and both fail. Change only the two `<script>` tags so that the room list appears. Leave the tags where they are and don't edit the JavaScript.
== file index.html
<!doctype html>
<head>
  <script src="data.js"></script>
  <script src="app.js"></script>
</head>
<body>
  <script type="application/json" id="rooms">["Loft", "Garden room"]</script>
  <h1>Rooms</h1>
  <ul id="list"></ul>
</body>
== lock data.js
window.rooms = JSON.parse(document.querySelector('#rooms').textContent);
== lock app.js
document.querySelector('#list').append(...window.rooms.map((name) => Object.assign(document.createElement('li'), { textContent: name })));
== solve index.html
<!doctype html>
<head>
  <script defer src="data.js"></script>
  <script defer src="app.js"></script>
</head>
<body>
  <script type="application/json" id="rooms">["Loft", "Garden room"]</script>
  <h1>Rooms</h1>
  <ul id="list"></ul>
</body>
== wrong index.html | deferring only the script that draws, though the data script reads the page too
<!doctype html>
<head>
  <script src="data.js"></script>
  <script defer src="app.js"></script>
</head>
<body>
  <script type="application/json" id="rooms">["Loft", "Garden room"]</script>
  <h1>Rooms</h1>
  <ul id="list"></ul>
</body>
== wrong index.html | deferring only the data, so the drawing script runs before it
<!doctype html>
<head>
  <script defer src="data.js"></script>
  <script src="app.js"></script>
</head>
<body>
  <script type="application/json" id="rooms">["Loft", "Garden room"]</script>
  <h1>Rooms</h1>
  <ul id="list"></ul>
</body>
== tests
test('both rooms are listed', () => {
  expect($$('#list li').map((li) => li.textContent)).toEqual(['Loft', 'Garden room']);
});
test('neither script fails', () => {
  expect(errors()).toEqual([]);
});
== hint
Each script looks for something in the body. When does the body exist?
== hint
Both need to run after parsing, and `data.js` must still go first. One attribute does both.
== why
`defer` waits for the whole page and keeps document order. `async` would also let the parser go on, but then `app.js` could run before `data.js`.
@end

## Asking for files sooner

The browser finds a file when it reads the line that names it, and a file named inside CSS is found later still. You can give it a hint.

| Hint | What it asks | A good use |
|---|---|---|
| `<link rel="preconnect" href="https://cdn.example">` | open the connection now | a host you'll certainly need |
| `<link rel="preload" href="big.jpg" as="image">` | fetch this file now | a picture or font that's named inside CSS |
| `fetchpriority="high"` on an `<img>` | download this ahead of other images | the main picture at the top |

A hint moves a file forward in the queue, ahead of something else. If everything is marked urgent, nothing is.

Web fonts are one of those late finds: the browser asks for one only when some text on the page uses it. The `font-display` property in `@font-face` says what to show meanwhile. `swap` shows a standby font at once and switches when the real one arrives. `block` keeps the text invisible for a while first. `optional` uses the web font only if it's ready almost immediately, so the text never changes under the reader.

@quiz A stylesheet sets the big picture at the top of a page as a CSS `background-image`. It appears late. What's the most direct fix?
- Add `defer` to the stylesheet link | `defer` is for scripts.
+ Preload the picture from the HTML | Right. The preload scanner reads HTML, so now the picture is requested before the CSS has even arrived.
- Add `preconnect` to the picture's own site | It's the same site as the page, so a connection is already open.
- Put the stylesheet at the end of the body | The picture would be found later still, and the page would flash unstyled.
@end

@quiz These are in the `<head>`, then one inline script in the body. Files arrive after: `a.js` 100 ms, `b.js` 900 ms, `c.js` 50 ms, `d.js` 300 ms. In what order does the code run? <br><br><code>a: defer · b: async · c: type="module" · d: classic · e: inline, in the body</code>
- c, a, d, e, b | That's arrival order. `c` and `a` can't run until parsing is over, and parsing is stuck at `d`.
+ d, e, a, c, b | Right. The parser waits for `d`, reads on to `e`, finishes, then runs the queue `a`, `c` in document order. `b` arrives last.
- d, e, c, a, b | Modules and deferred scripts share one queue in document order, so `a` goes before `c` although `c` arrived first.
- a, b, c, d, e | Document order holds for classic and deferred scripts, but not across the two groups.
@end

@ask
? Should every script just be `defer` in the head?
For your own app code that's a good default, and `type="module"` behaves the same way. Keep a blocking script only for something tiny that must run before the first paint.
? Why not put scripts at the end of the body, as older pages do?
It works, since the elements are parsed by then. With `defer` in the head, the download also starts early instead of after the parser has reached the bottom.
? Does a stylesheet for printing hold up the page?
No. A `<link>` whose `media` doesn't match, such as `media="print"` on a screen, is downloaded without blocking the first paint.
@end

@card What blocks rendering, and what blocks parsing? :: A stylesheet blocks rendering. A classic script without <code>defer</code> or <code>async</code> blocks parsing.
@card <code>defer</code> or <code>async</code>: which keeps order? :: <code>defer</code> runs after parsing, in document order. <code>async</code> runs when the file arrives, in any order.
@card <code>DOMContentLoaded</code> or <code>load</code>? :: The first: page parsed and deferred scripts run. The second, later: images and other files too.
