---
title: How a page gets on screen
goal: Order the steps from bytes to pixels, and say what holds each one up.
min: 20
v: 2
needs: dom/page-as-tree, dom/network
---
A theatre's ticket page shows nothing for five seconds, then everything at once. Its HTML was there almost immediately. Something else was holding the screen back.

@quiz A page's HTML has arrived, all of it. Its one stylesheet, linked in the `<head>`, takes five more seconds. What does the visitor see during those seconds?
- The text, unstyled, which restyles when the CSS arrives | A reasonable guess. Browsers avoid this on purpose, because the page would jump.
+ A blank page | Right. The browser holds back drawing until it has the CSS, although it has already read the HTML.
- The text in the right layout, without colours | The browser can't know the layout before it has read the CSS.
@end

@pic Five seconds of nothing
<svg viewBox="0 0 460 134">
  <text class="start" x="10" y="31">HTML</text>
  <rect class="main" x="110" y="12" width="40" height="28" rx="6"/>
  <text class="start" x="10" y="71">CSS</text>
  <rect class="mark" x="110" y="52" width="270" height="28" rx="6"/>
  <text x="245" y="71">5 seconds</text>
  <text class="start" x="10" y="111">screen</text>
  <rect class="dash" x="110" y="92" width="270" height="28" rx="6"/>
  <text class="soft" x="245" y="111">blank</text>
  <rect class="good" x="386" y="92" width="64" height="28" rx="6"/>
  <text x="418" y="111">page</text>
</svg>
== alt
The HTML arrives quickly. The CSS takes five seconds. The screen stays blank until the CSS is in, then shows the page.
@end

## From bytes to pixels

The server sends a page as a stream of bytes, and the browser starts before the end arrives. It **parses** the HTML: reads the text and builds the tree of objects you know as the **DOM**. CSS is parsed into a tree of rules called the **CSSOM**.

@word ~parse, parses, parsing :: To read text and build a structure from it, as the browser does with HTML.

@pic The steps to the first picture
<svg viewBox="0 0 460 312">
  <rect class="box" x="40" y="10" width="150" height="44" rx="8"/>
  <text x="115" y="38">DOM</text>
  <rect class="box" x="210" y="10" width="150" height="44" rx="8"/>
  <text x="285" y="38">CSSOM</text>
  <path d="M115 54l60 28M285 54l-60 28"/>
  <rect class="main" x="100" y="82" width="200" height="44" rx="8"/>
  <text x="200" y="110">render tree</text>
  <path d="M200 126v18"/>
  <rect class="main" x="100" y="144" width="200" height="44" rx="8"/>
  <text x="200" y="172">layout</text>
  <path d="M200 188v18"/>
  <rect class="main" x="100" y="206" width="200" height="44" rx="8"/>
  <text x="200" y="234">paint</text>
  <path d="M200 250v18"/>
  <rect class="main" x="100" y="268" width="200" height="36" rx="8"/>
  <text x="200" y="292">composite</text>
  <text class="soft start" x="312" y="110">what to draw</text>
  <text class="soft start" x="312" y="172">where, how big</text>
  <text class="soft start" x="312" y="234">fill pixels</text>
  <text class="soft start" x="312" y="292">stack layers</text>
</svg>
== alt
The DOM and the CSSOM are combined into a render tree. Then come layout, paint and composite.
@end

### What each step does

The **render tree** holds only what will be drawn, each thing with its final styles. An element with `display: none` is in the DOM and not in this tree. **Layout** works out every box's size and position.

**Paint** fills in pixels, on one or more **layers**, which are like separate sheets. **Composite** stacks the layers into the picture you see.

@order text Put the steps in the order the browser needs them.
== lines
Bytes of HTML arrive.
The HTML is parsed into the DOM, and the CSS into the CSSOM.
The two are combined into the render tree.
Layout works out sizes and positions.
Paint fills in the pixels.
The layers are composited.
== why
Each step needs the one before. You can't place a box before you know it exists and how it's styled, or colour it before you know where it is.
@end

A stylesheet in the `<head>` blocks **rendering**: nothing is painted until it's in, since a later rule can override an earlier one. It doesn't block parsing, so the DOM keeps growing meanwhile.

## Scripts stop the parser

A plain `<script src="...">` is a **classic** script. The parser stops at the tag, waits for the file, runs it, and only then reads on. Elements further down don't exist yet. That's why a script in the `<head>` that looks for a button gets `null`.

It can wait for CSS too. A classic script after a stylesheet doesn't run until that stylesheet has arrived, because it might ask for an element's styles.

@pic Three ways to load one file
<svg viewBox="0 0 460 212">
  <text class="start" x="10" y="39">classic</text>
  <rect class="box" x="100" y="10" width="70" height="24" rx="5"/>
  <text x="135" y="28">read</text>
  <rect class="dash" x="170" y="10" width="150" height="24" rx="5"/>
  <text class="soft" x="245" y="28">stopped</text>
  <rect class="mark" x="320" y="10" width="50" height="24" rx="5"/>
  <text x="345" y="28">run</text>
  <rect class="box" x="370" y="10" width="80" height="24" rx="5"/>
  <text x="410" y="28">read</text>
  <rect class="main" x="170" y="38" width="150" height="24" rx="5"/>
  <text x="245" y="56">download</text>
  <text class="start" x="10" y="111">defer</text>
  <rect class="box" x="100" y="82" width="300" height="24" rx="5"/>
  <text x="250" y="100">read it all</text>
  <rect class="mark" x="400" y="82" width="50" height="24" rx="5"/>
  <text x="425" y="100">run</text>
  <rect class="main" x="170" y="110" width="150" height="24" rx="5"/>
  <text x="245" y="128">download</text>
  <text class="start" x="10" y="183">async</text>
  <rect class="box" x="100" y="154" width="200" height="24" rx="5"/>
  <text x="200" y="172">read</text>
  <rect class="mark" x="300" y="154" width="50" height="24" rx="5"/>
  <text x="325" y="172">run</text>
  <rect class="box" x="350" y="154" width="100" height="24" rx="5"/>
  <text x="400" y="172">read</text>
  <rect class="main" x="150" y="182" width="150" height="24" rx="5"/>
  <text x="225" y="200">download</text>
</svg>
== alt
A classic script stops the parser while it downloads and runs. With defer the download goes on beside parsing and the script runs after it. With async it runs as soon as it arrives, interrupting the parser.
@end

While the parser is stuck, a lighter reader called the **preload scanner** looks ahead in the HTML for files the page will need, and starts fetching them.

@quiz A classic script in the `<head>` runs `document.querySelector('button')`. The button is in the body. What does it get?
+ `null` | Right. The parser is stopped at the script, so it hasn't built anything below it yet.
- The button, since the preload scanner has read ahead | The scanner only looks for files to fetch. It builds no elements.
- An error | Asking for something that isn't there gives `null`. The error comes when you use it.
@end

@why Why the parser has to stop
Early web pages could call `document.write("<p>…")` from a script, which inserts text into the HTML **at the point the parser has reached**. A browser can't read past a script that might change what comes next, so it must stop and run it first.

Old pages still rely on this, so the rule stays for classic scripts. `defer`, `async` and modules promise not to write, and in return the parser carries on. If one of them tries, the browser ignores the call and warns.
@end

## defer and async

| Written as | Runs | Keeps order? |
|---|---|---|
| `<script src>` | at the tag | yes |
| `<script defer src>` | after parsing ends | yes |
| `<script type="module" src>` | after parsing ends | yes, in one queue with `defer` |
| `<script async src>` | as soon as it arrives | **no** |

`defer` and `async` do nothing on a classic script written inside the page. A module written inside the page is deferred all the same.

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

## Two events mark the end

`DOMContentLoaded` fires on `document` when the page is parsed **and** the deferred and module scripts have run. `load` fires on `window` later, when pictures, stylesheets and other files have arrived too. An `async` script may run before or after `DOMContentLoaded`.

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

## Files found too late

The browser finds a file when it reads the line that names it. A file named inside CSS is found later still, because the CSS has to arrive first.

@pic A picture at the end of a chain
<svg viewBox="0 0 460 196">
  <text class="soft start" x="10" y="20">named only in the CSS</text>
  <rect class="box" x="10" y="30" width="100" height="32" rx="6"/>
  <text x="60" y="51">HTML</text>
  <rect class="box" x="110" y="30" width="120" height="32" rx="6"/>
  <text x="170" y="51">CSS</text>
  <rect class="bad" x="230" y="30" width="180" height="32" rx="6"/>
  <text x="320" y="51">picture</text>
  <text class="soft start" x="10" y="100">with a preload in the HTML</text>
  <rect class="box" x="10" y="110" width="100" height="32" rx="6"/>
  <text x="60" y="131">HTML</text>
  <rect class="box" x="110" y="110" width="120" height="32" rx="6"/>
  <text x="170" y="131">CSS</text>
  <rect class="good" x="110" y="148" width="180" height="32" rx="6"/>
  <text x="200" y="169">picture</text>
</svg>
== alt
Without a hint the picture starts only after the CSS has arrived. With a preload it downloads at the same time as the CSS.
@end

### Hints you can give

| Hint | Use it for |
|---|---|
| `<link rel="preconnect" href="…">` | open a connection early to a host you'll certainly need |
| `<link rel="preload" href="…" as="image">` | fetch a file now, such as one named in CSS |
| `fetchpriority="high"` on an `<img>` | the main picture at the top |

A hint moves a file ahead of something else. If everything is marked urgent, nothing is.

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

@deep Web fonts arrive late too
The browser asks for a web font only when some text on the page uses it. The `font-display` property in `@font-face` says what to show meanwhile.

`swap` shows a standby font at once and switches when the real one arrives. `block` keeps the text invisible for a while first. `optional` uses the web font only if it's ready almost at once, so the text never changes under the reader.
@end

@ask
? Should every script just be `defer` in the head?
For your own app code that's a good default, and `type="module"` behaves the same way. Keep a blocking script only for something tiny that must run before the first paint.
? Why not put scripts at the end of the body, as older pages do?
It works, since the elements are parsed by then. With `defer` in the head, the download also starts early instead of after the parser has reached the bottom.
? An interviewer asks what blocks rendering. What do I say?
Stylesheets block painting. Classic scripts block the parser, and wait for the CSS above them. Then say how you'd fix each: less CSS up front, and `defer` or modules for scripts.
? Does a stylesheet for printing hold up the page?
No. A `<link>` whose `media` doesn't match, such as `media="print"` on a screen, is downloaded without blocking the first paint.
@end

@card What blocks rendering, and what blocks parsing? :: A stylesheet blocks rendering. A classic script without <code>defer</code> or <code>async</code> blocks parsing.
@card <code>defer</code> or <code>async</code>: which keeps order? :: <code>defer</code> runs after parsing, in document order. <code>async</code> runs when the file arrives, in any order.
@card <code>DOMContentLoaded</code> or <code>load</code>? :: The first: page parsed and deferred scripts run. The second, later: images and other files too.
