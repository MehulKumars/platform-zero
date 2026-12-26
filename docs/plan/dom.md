# The browser

**For:** people who finished HTML and CSS and JavaScript (values to async). 
**By the end:** change a page from data safely; predict the order event listeners run; fetch data and handle every way it fails, including CORS; keep state in storage and the address, and work offline; explain why a page is slow and measure it; block the common browser attacks.
**What was wrong:**
- Nothing explains how a page is loaded and drawn (parsing, `defer`, render blocking); `speed` gives four steps in four lines.
- `events` never teaches the capture phase, the order of listeners, or `stopPropagation`.
- CORS is one paragraph inside `safety`. A learner can't say which request is sent or why it failed.
- No observers, no canvas, no hands-on workers; service workers are one `@ask` answer.
- Web APIs are named without their rules (live collections, cookie attributes, `structuredClone`).
**Compared with:**
- [web.dev Learn Performance](https://web.dev/learn/performance): critical path, resource loading and hints, images, fonts, code splitting, precaching, a worker case.
- [The Odin Project Foundations](https://www.theodinproject.com/paths/foundations/courses/foundations): DOM manipulation and events through two projects, and using developer tools.
- [web.dev Learn Forms](https://web.dev/learn/forms): autofill, internationalisation, usability testing, payment and address forms.

## Units
1. A page that responds | Read a page, change it, and react to what people do. | change-the-page, clicks, inputs, render-list, remember, todo-checkpoint
2. How the page really works | The tree, how events travel, forms that answer back. | page-as-tree, events, live-forms
3. Data and memory | Fetch, cross origins, keep, address. | network, cors, storage, addresses
4. Drawing and speed | How pixels happen and what slows them. | loading, speed, observers, workers, canvas
5. Reusable and safe | Own elements, closed doors, a board. | components, safety, terminus

## Lessons

"Teaches" is the complete list of what may be new. The reader knows HTML and CSS (web units 1 to 4) and JavaScript units 1 and 2. In front matter: `needs: js/data-checkpoint, web/landing-checkpoint` for the first lesson, which makes everything before those known.

### Unit 1: A page that responds
All exercises use `@web html` with `index.html`, `style.css` and `script.js`. Lock the files they don't need. Keep pages small and good-looking: a few lines of CSS, a real situation.

- **change-the-page** JavaScript meets the page. Teaches `<script src="script.js" type="module"></script>` (one line on why it's a module: it runs after the page is there), `document.querySelector()`, `.textContent`, `.classList.add()` `.remove()` `.toggle()`, `null` when nothing matches and the error it causes, element as an object. Build: a page that shows whether a shop is open.
- **clicks** React to a click. Teaches `button`, `.addEventListener("click", ...)`, event, event listener, a variable that keeps count, updating the page after every change. The pattern: remember something, change it, show it. Goes wrong: calling the function instead of handing it over (`show()`). Build: a counter with plus, minus and reset; then a menu that opens with `aria-expanded` and `hidden`.
- **inputs** Read what somebody types. Teaches `.value` is always text, the `input` event, a form's `submit` event, `event.preventDefault()`, `Number()`, showing a message when something's wrong. Build: a tip calculator, then a search field that filters a short list.
- **render-list** Draw a list from data. Teaches `document.createElement()`, `.append()`, `.replaceChildren()`, one `render()` function that draws everything from an array, why not to put what people type into `.innerHTML` (one example of what goes wrong). `@flow`: event, data, render. This is the idea behind React, say so in one sentence. Build: a shopping list with add and remove.
- **remember** Still there after a reload. Teaches `localStorage.setItem()` `.getItem()`, it only keeps text, `JSON.stringify()` and `JSON.parse()`, JSON, nothing there the first time (`null`, `??`). Build: the shopping list keeps its items, and a theme choice.
- **todo-checkpoint** (checkpoint) A to-do app in four steps: show, add, tick off and delete, filter and remember.

### The other units
The old lessons stay, in the new form: small parts, pictures, `v: 2`, 20 minutes at most. Their outlines are below.

## Old outlines (checked facts and sources)


### 01 page-as-tree (deepen) The page as a tree
- **Goal:** Find, change, add and remove elements, and draw a list from data.
- **Needs:** objects, arrays, functions.
- **Teach:** Keep querying, classes, `dataset`, `textContent`, `createElement`. Add: nodes versus elements (text and comment nodes; `childNodes` against `children`); `querySelectorAll` returns a fixed NodeList (no `map`; use `Array.from`), `children` and `getElementsByClassName` are live; `closest`, `matches`, `parentElement`, siblings; `append`, `prepend`, `before`, `replaceWith`; appending an existing node moves it; `textContent` against `innerText` (the latter depends on styles); `getAttribute` against properties (`value`, `checked`, `href`); inline `style` against `getComputedStyle`; `dataset` turns `data-max-price` into `maxPrice`; scripts see only what's parsed, so use `defer` or `type="module"`.
- **Why it's like this:** the DOM is an API shared by any language, which is why its collections aren't arrays.
- **Walk through:** removing items while looping a live collection skips every other one.
- **People get wrong:** NodeList is an array; `innerHTML +=` appends; `null` means the selector is wrong.
- **Practise:** keep the builds, predict, spot; add `quiz` live versus static; `web` reorder rows by moving nodes; hard: update a list in place by id so a typed note survives.
- **Sources:** current lesson; check MDN for NodeList and HTMLCollection before writing (not opened).

### 02 events (deepen) Events
- **Goal:** Predict which listeners run, in what order, and use one for many.
- **Needs:** tree, functions as values, event loop.
- **Teach:** Keep listeners, delegation, `preventDefault`, keys, removal. Add dispatch exactly: the path is fixed from the target to `window`; capture listeners run top down, then (if the event bubbles) others run bottom up; at the target, capture ones first, then the rest, in the order added. The same function and same capture flag added twice counts once. `stopPropagation` stops later nodes, `stopImmediatePropagation` also the rest on this one; neither cancels the default. Options `capture`, `once`, `passive` (cannot cancel; default for touch and wheel on window, document, body), `signal`. `this` in a normal function is `currentTarget`. `focus`, `blur`, `mouseenter` don't bubble. `CustomEvent` with `detail`, `bubbles`, `composed`; `dispatchEvent` runs listeners synchronously. `input` against `change`. Pointer events cover mouse, touch, pen.
- **Why it's like this:** both directions let an ancestor act first (capture) or last (bubble) without the child knowing.
- **Walk through:** three nested boxes, six listeners, numbered output.
- **People get wrong:** `target` is the element with the listener; `stopPropagation` stops the form submitting; `return false` does it.
- **Practise:** keep; add `predict js` with a small model of the path; `web` close a menu on outside click and Escape; hard: a keyboard-friendly delegated tab list.
- **Sources:** https://dom.spec.whatwg.org/#concept-event-dispatch

### 03 live-forms (deepen) Forms that answer back
- **Goal:** Check a form as it's filled and say what to fix at the right moment.
- **Needs:** events.
- **Teach:** Keep validity, timing, `aria-invalid`, custom validity, `FormData`, pending. Add: `validity` flags (`valueMissing`, `typeMismatch`, `patternMismatch`, `tooShort`, `rangeOverflow`, `customError`); `checkValidity` fires `invalid`, `reportValidity` also shows bubbles; `requestSubmit()` validates and fires `submit`, `submit()` does neither; `event.submitter`; `fromEntries` keeps only the last of repeated names, so use `getAll`; length limits apply to user typing, not values set by script; `reset`.
- **Why it's like this:** `submit()` is older than validation and was left unchanged.
- **Walk through:** two checkboxes named `extra` through `fromEntries` and `getAll`.
- **People get wrong:** validate on every key; disabled button as validation.
- **Practise:** keep; add `predict js` with `FormData`-like pairs; `web` repeated values; unit checkpoint: order form with custom cross-field rule, error summary that links to fields, no double send.
- **Sources:** https://web.dev/learn/forms

### 04 network (deepen) Talking to a server
- **Goal:** Fetch and send data and report every outcome honestly.
- **Needs:** promises, `await`, errors.
- **Teach:** Keep `ok`, four states, abort, POST. Add the failure list in order: rejected (offline, DNS, blocked by CORS, aborted: `AbortError`, timeout: `TimeoutError`); resolved with a bad status; resolved with a body that isn't what you expect (`json()` throws `SyntaxError`); right JSON, wrong shape; connection lost while reading the body. A body can be read once (`clone`). `response` arrives after headers. Methods and whether they're safe to repeat (GET, PUT, DELETE idempotent; POST not). Retry with growing delay and a cap, not on 4xx except 429 (`Retry-After`). `credentials` defaults to `same-origin`. `URLSearchParams` and `FormData` bodies set their own content type.
- **Why it's like this:** `fetch` separates "did I get an answer" from "did I like it", because a 404 page is still an answer with a body you may want.
- **Walk through:** one request function handling all five.
- **People get wrong:** `catch` handles 500; abort is an error to show; setting `content-type` by hand for `FormData`.
- **Practise:** keep; add `web` safe `json` and shape check; `code js` retry with backoff using a fake fetch; hard: search with cancel, timeout and retry button.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch

### 05 cors (new, takes "other sites" from safety) Other origins and CORS
- **Goal:** Say what the browser sends across origins and why a response is blocked.
- **Needs:** fetch, headers, cookies as "sent along".
- **Teach:** Origin = scheme, host, port; site = scheme plus registrable domain. The same-origin policy lets a page send much but read little. Sequence: (1) browser adds `Origin`. (2) A request needs no preflight only if method is GET, HEAD or POST, hand-set headers are only safelisted ones, and `Content-Type` is form-urlencoded, multipart or `text/plain`. (3) Otherwise `OPTIONS` with `Access-Control-Request-Method` and `-Headers`, never with credentials. (4) Server answers `Allow-Origin`, `Allow-Methods`, `Allow-Headers`, `Max-Age` (default 5 seconds). (5) Real request is sent. (6) Its response needs `Allow-Origin` too, or script gets a `TypeError` with no details. With `credentials: 'include'`: `Allow-Credentials: true`, explicit origin, no `*` anywhere. Other headers are readable only if listed in `Expose-Headers`. A simple request reaches the server even when blocked. `mode: 'no-cors'` gives an unreadable response. CORS protects the browser's user, not your API.
- **Why it's like this:** old servers already received form posts from anywhere, so those stay allowed; anything new must ask first.
- **Walk through:** JSON POST with cookies, every header both ways.
- **People get wrong:** fix it in the page; blocked means not sent; CORS is authentication.
- **Practise:** `sort` needs preflight or not; `order` the sequence; `code js` `needsPreflight(request)`; `code js` `corsHeaders(request, allowed)`; `spot js` wildcard with credentials; `chat` a colleague proposes `no-cors`; hard `code js`: the browser's verdict from request and response headers.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS

### 06 storage (deepen) What the browser remembers
- **Goal:** Keep the right things, survive bad data, leave secrets out.
- **Needs:** JSON, errors, requests.
- **Teach:** Keep JSON round trip, parse safety, drafts, places. Add: `getItem` gives `null` when missing; JSON loses `Date`, `Map`, `undefined`, functions; 5 MiB per origin and `QuotaExceededError`; the `storage` event fires in other tabs, not the writing one; version stored data. Cookies: `Set-Cookie`; no `Expires`/`Max-Age` means session; `Domain` omitted means this host only; `Path` is not security; `Secure`, `HttpOnly`, `SameSite` (`Strict`, `Lax`, `None` needs `Secure`; unset is treated as `Lax` by some browsers); `__Host-` prefix. IndexedDB: object stores, keys, transactions, versions, asynchronous. Quota and eviction; Safari removes script-written data after 7 days of browser use without interaction.
- **Why it's like this:** cookies exist so a stateless protocol can recognise a visitor; storage APIs came later for data the server needn't see.
- **Walk through:** an old saved shape migrated to the new one.
- **People get wrong:** `"false"` is false; cookies isolate by port; storage is permanent.
- **Practise:** keep; add `web` sync two views with the `storage` event (tests dispatch it); `quiz` attributes; hard `code js`: `load(raw)` with versions and damage.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies , https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria

### 07 addresses (deepen) Addresses
- **Goal:** Keep a screen's state in the address.
- **Needs:** events, URL parts.
- **Teach:** Keep `URL`, `URLSearchParams`, push/replace, `popstate`, small router. Add: `encodeURIComponent` for path segments; the state object is cloned and returned as `event.state` (null for loaded entries); pushed URLs must be same origin; `popstate` doesn't fire on push or replace; `hashchange`; a router should ignore clicks with modifier keys, other buttons, `target`, `download` or another origin; scroll position; the Navigation API exists (check its Baseline status).
- **Why it's like this:** single-page apps broke Back and sharing; the History API lets scripts keep the browser's promises.
- **Walk through:** the history stack over push, push, replace, Back.
- **People get wrong:** `pushState` renders; intercept every click.
- **Practise:** keep; add `code js` history model; hard: router with params, `ctrl`-click still opening a tab.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API

### 08 loading (new) How a page gets on screen
- **Goal:** Order the steps from bytes to pixels and say what blocks them.
- **Needs:** DOM, CSS cascade, requests.
- **Teach:** HTML parsed as it arrives into the DOM; CSS into the CSSOM; together the render tree (no `display: none` boxes; `visibility: hidden` stays); layout; paint into layers; compositing. Stylesheets block rendering (not parsing); a script after a stylesheet waits for it. Classic script blocks parsing; `defer` runs after parsing, in order; `async` runs when it arrives, any order; modules defer by default. A preload scanner finds files ahead. `DOMContentLoaded` (after deferred scripts) against `load` (images too). `preload`, `preconnect`, `fetchpriority`; fonts: `font-display`.
- **Why it's like this:** `document.write` let a script change the text still being parsed, so the parser must stop unless told otherwise.
- **Walk through:** a timeline for one stylesheet, three scripts, one image.
- **People get wrong:** `async` keeps order; CSS doesn't block; `load` and `DOMContentLoaded` are the same.
- **Practise:** `order` the pipeline; `predict js` order model; `sort` `defer`/`async`/neither; `demo` log both events; `web` fix a script that finds `null` without moving it; hard `quiz`: give the run order of five scripts.
- **Sources:** https://html.spec.whatwg.org/multipage/scripting.html#attr-script-defer , https://web.dev/articles/critical-rendering-path (overview only; open its subpages before writing)

### 09 speed (deepen) Keeping the page quick
- **Goal:** Find what makes a page feel slow and stop doing it.
- **Needs:** loading, event loop.
- **Teach:** Keep four steps, thrashing, `requestAnimationFrame`, debounce and throttle, long tasks over 50 ms, Web Vitals. Add: one main thread runs script, style, layout, paint; a frame at 60 Hz is about 16.7 ms; an interaction for INP = input delay + processing + presentation delay; yield after the visible update; LCP candidates are images and text blocks, and its usual causes (slow server, render blocking, late image, lazy hero); CLS causes (unsized images, inserted banners, font swaps) and that shifts soon after input don't count (verify wording); thresholds LCP 2.5 s, INP 200 ms, CLS 0.1 at the 75th percentile, phones and desktops apart; lab against field; `PerformanceObserver`.
- **Why it's like this:** the three scores stand for seeing, responding and staying still, measured on real visitors because developer machines flatter.
- **Walk through:** split one 300 ms click handler into its three parts.
- **People get wrong:** a lab score is the score; a resolved promise yields; debounce equals throttle.
- **Practise:** keep; add `code js` debounce; `quiz` which part of INP; hard: a page with three faults, each with a measurable test.
- **Sources:** https://web.dev/articles/vitals , https://web.dev/articles/optimize-inp

### 10 observers (new) Watching without asking
- **Goal:** React to visibility, size and DOM changes with observers.
- **Needs:** speed (layout cost), events.
- **Teach:** `IntersectionObserver`: `root`, `rootMargin`, `threshold`; calls once on `observe`, then when a threshold is crossed; entries arrive in batches, check `isIntersecting`; `unobserve`, `disconnect`. `ResizeObserver`: element size changes; resizing the observed element in its callback can loop. `MutationObserver`: child, attribute, text changes, delivered as a microtask. When CSS (`sticky`, container queries, `loading="lazy"`) is enough.
- **Why it's like this:** polling positions in scroll handlers forced layout on every frame; the browser already knows the answers.
- **Walk through:** threshold `[0, 0.5, 1]` while one card scrolls past.
- **People get wrong:** the first callback means visible; one entry per call.
- **Practise:** `predict`-style `quiz` on calls; `web` infinite list (wait 300 ms between scrolls in tests); `web` mark sections read; `web` chart that redraws on resize; `spot js` leak; hard: table of contents that highlights the current section.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API

### 11 workers (new) Workers and offline
- **Goal:** Move work off the main thread and explain how a page works with no network.
- **Needs:** long tasks, fetch, promises, storage.
- **Teach:** Web Worker: own thread and event loop, no DOM, messages with `postMessage`, data copied by structured clone (functions and DOM nodes throw), transferables move, `terminate`, `error` event. Service worker: a worker between pages and network; HTTPS or localhost; scope defaults to its folder; lifecycle register, install (`waitUntil`), waiting until old pages close, activate (delete old caches); `skipWaiting`, `clients.claim`; `fetch` event with `respondWith`; clone a response before caching it; cache first, network first, stale while revalidate; Cache API. Offline writes: queue in IndexedDB, send later, give each a key so repeats are safe.
- **Why it's like this:** waiting stops two versions of an app sharing one cache.
- **Walk through:** deploy version two: what a user sees on each reload.
- **People get wrong:** workers can touch the page; reload activates the new worker; cache first for everything.
- **Practise:** `web` worker built from a `Blob` address (check it runs in the preview); `predict js` with `structuredClone`; `order` lifecycle; `sort` strategy per file; `code js` the three strategies against fake cache and fetch; hard `code js`: offline outbox with retry and no duplicates.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers , https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers

### 12 canvas (new) Drawing with canvas
- **Goal:** Draw and animate on a canvas and know when not to.
- **Needs:** `requestAnimationFrame`, pointer events.
- **Teach:** `width`/`height` attributes set the bitmap, CSS sets display size; scale by `devicePixelRatio`; setting `width` clears and resets the context. `getContext('2d')`; rects, paths (`beginPath`, `arc`, `lineTo`, `fill`, `stroke`), text, images; `save`, `restore`, `translate`, `rotate`. No objects remain after drawing: keep your own data, clear and redraw, hit test yourself. Move by elapsed time, not per frame. Screen readers see nothing inside: give a name and a text or table alternative. SVG and DOM for a few interactive shapes; canvas for thousands.
- **Why it's like this:** an immediate bitmap costs the same however many things were drawn before.
- **Walk through:** pointer position to canvas coordinates using `getBoundingClientRect`.
- **People get wrong:** CSS size changes resolution; missing `beginPath`; speed tied to frame rate.
- **Practise:** `demo` shapes; `web` bar chart with a table fallback (tests read pixels); `spot js` missing `beginPath`; `web` click a dot; `web` bouncing ball by elapsed time; hard: sketch pad with undo.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas

### 13 components (deepen) Components without a framework
- **Goal:** Build your own element and know when it's worth it.
- **Needs:** classes, tree, events.
- **Teach:** Keep custom elements, attributes, template, shadow, slots. Add: upgrade (elements in the page before `define` are upgraded then); constructor may not read attributes or children; `connectedCallback` runs again on every re-insert, so clean up in `disconnectedCallback`; `attributeChangedCallback` also fires for initial observed attributes; reflect property to attribute without loops; `open` against `closed`; `:host`, `::slotted`, `::part`; events need `composed` to leave the shadow tree and are retargeted to the host; form participation with `ElementInternals`.
- **Why it's like this:** the platform needed encapsulation the native elements already had.
- **Walk through:** callback order for parse, define, attribute change, move, remove.
- **People get wrong:** shadow DOM is a security wall; constructor setup.
- **Practise:** keep; add `quiz` callback order; `web` custom event out of shadow; hard: accessible star rating element usable in a form.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements

### 14 safety (deepen) Safety in the browser
- **Goal:** Stop others' text and sites from acting as your page.
- **Needs:** DOM, fetch, cookies, origins.
- **Teach:** Keep XSS demo, `textContent`, escaping, sanitising, CSRF. CORS moves to `cors`. Add: stored, reflected and DOM-based XSS; sinks (`innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval`, string `setTimeout`, `href`/`src` from data, `on*` attributes); `<script>` set through `innerHTML` doesn't run but `onerror` does; check URL protocol with `new URL`; CSP with a per-response nonce or a hash, `object-src 'none'`, `base-uri 'none'`, report-only first; Trusted Types; `postMessage` must check `origin`; clickjacking and `frame-ancestors`; iframe `sandbox`. Deeper attacks belong to the Security course.
- **Why it's like this:** HTML mixes code and data in one string, so the boundary must be kept by the writer and backed by a second wall.
- **Walk through:** a `?name=` value from address to sink.
- **People get wrong:** filtering "script" is enough; CSP replaces escaping.
- **Practise:** keep; add `spot js` `postMessage`; `quiz` which CSP blocks what; hard: fix a page with four sinks.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP

### 15 terminus (keep) Terminus: a board without a framework
- **Goal:** Build a board that draws from data, works by keyboard, saves and undoes.
- **Needs:** the course.
- **Teach:** nothing new.
- **Why it's like this:** one source of truth makes saving and undo cheap.
- **Walk through:** one move: change array, save, draw, restore focus.
- **People get wrong:** reading state back from the DOM; mutating old history.
- **Practise:** keep the four steps; add step 5: the filter lives in the address and a second tab stays in step through `storage`.
- **Sources:** current lesson.
