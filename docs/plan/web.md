# HTML and CSS

**For:** complete beginners. Nothing needed.
**By the end:** write a meaningful page by hand; predict which CSS rule wins and why; work out on paper how wide boxes, flex items and grid tracks will be; lay out any page from a phone up; make it usable by keyboard and screen reader; find a layout bug with developer tools.
**What was wrong:**
- Nothing says what a web page, a server or a request is (`first-page` starts at "a plain text file"). Tag, element and attribute get two sentences.
- `selectors` gives specificity but not the whole cascade: origins, the order of the steps, inheritance keywords, how a value is computed.
- `box-model` crams boxes, block and inline, margin collapse and all of positioning into one lesson. Normal flow, formatting contexts, containing blocks and stacking contexts are never taught.
- `flexbox` and `grid` describe effects, not the algorithm, so a learner can't predict a width once items have different sizes.
- Units appear only as a table in `responsive`. Print and debugging CSS are missing.
**Compared with:**
- [web.dev Learn CSS](https://web.dev/learn/css): logical properties, pseudo-elements, z-index, overflow, typography, anchor positioning, popover, gradients, filters.
- [web.dev Learn HTML](https://web.dev/learn/html): metadata, audio and video, details and summary, focus, other inline text elements.
- [The Odin Project intermediate](https://www.theodinproject.com/paths/full-stack-javascript/courses/intermediate-html-and-css) and [advanced](https://www.theodinproject.com/paths/full-stack-javascript/courses/advanced-html-and-css): SVG, default styles, CSS units, CSS functions, browser compatibility, transforms, accessibility auditing.
- [CSS for JavaScript Developers](https://css-for-js.dev/): quirks of flow layout, avoiding z-index conflicts, overflow, typography and fonts, "how the grid algorithm works".

## Units
1. How pages work | Write a page, give it colour, and see how it reaches a screen. | first-page, first-css, links-pictures, how-the-web, meaning, forms
2. How CSS decides | Which rule wins, how big a box is, and how to find out why. | selectors, cascade, units, box-model, flow, debug-css
3. Layout | Positioning, rows, grids and every screen. | positioning, flexbox, grid, responsive
4. Polish | Named values, motion and newer CSS. | tokens, motion, modern-css
5. Ready for people | Everyone can use it, then a real site. | access, tailwind, terminus

## Lessons

### 01 how-the-web (new) What happens when you open a page
- **Goal:** Trace the path from a typed address to a page on screen.
- **Needs:** nothing.
- **Teach:** A web page is files. A server is a program on another computer that answers requests; a browser is a program that asks and draws. An address (URL) has parts: scheme (`https`), host, optional port, path, `?query`, `#fragment` (never sent). Steps: DNS turns the host name into an IP address; the browser connects (HTTPS adds encryption and checks the server's identity); it sends a request (method, path, headers); the server sends a status code, headers and a body; `content-type` says what the body is; the browser reads the HTML and finds more addresses (CSS, images, scripts), each a new request. 200 ok, 404 not there, 500 the server failed. HTML says what things are, CSS how they look, JavaScript what happens. A file opened from your disk has no server and no request.
- **Why it's like this:** documents needed to link to documents on other people's computers, so every resource got its own address and one simple question-and-answer protocol.
- **Walk through:** `https://bakery.example/menu/today.html?lang=en#bread`, part by part; then the three requests a page with one stylesheet and one photo causes.
- **People get wrong:** the internet and the web are the same; the browser gets the whole site at once; a missing image means the page failed.
- **Practise:**
  - `order`: the steps from Enter to pixels.
  - `sort`: parts of an address.
  - `predict js`: `new URL(...)` host, pathname, search, hash.
  - `demo html` with `server.js`: watch the network panel list each request.
  - `web html`: a page asks for two files that 404; fix the names using the network panel.
  - `open`: a friend says "the site is down" but only pictures are missing; what would you check?
- **Sources:** https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works (it skips TLS and parsing; check MDN's "How browsers load websites" for those).

### 02 first-page (deepen) Your first page
- **Goal:** Write a complete HTML page and read it the way the browser does.
- **Needs:** file, request, HTML's job.
- **Teach:** Add before the current text: a **tag** is the text in angle brackets; an **element** is the opening tag, content and closing tag together; an **attribute** is `name="value"` in the opening tag. Elements form parent, child, sibling. Void elements have no content or closing tag: `area base br col embed hr img input link meta source track wbr`. Boolean attributes are true by being there: `disabled="false"` is still disabled. Runs of white space in text show as one space. Comments `<!-- -->`. Character references: `&lt;`, `&amp;`, needed because `<` and `&` start markup. Repair rules: a `<p>` closes itself when a block element starts; `/>` on a `div` is ignored; a `tbody` is added around bare rows. `head` metadata: charset (must be early), viewport, title, description.
- **Why it's like this:** browsers never reject a page, so old and hand-written pages keep working; the HTML standard writes the repair steps down so browsers build the same tree.
- **Walk through:** `<p>One<div>Two</div>three</p>` becomes what tree.
- **People get wrong:** tag means element; indentation changes nesting; an empty line makes a paragraph.
- **Practise:** keep the current quiz, repair demo, skeleton build, spot and list fix. Add `predict`-style quiz: draw the tree for the `p`/`div` case. Add `web html`: show the text `<b> & </b>` literally.
- **Sources:** https://web.dev/learn/html

### 03 meaning (deepen) Elements that mean something
- **Goal:** Mark up headings, areas, text and data so software understands a page.
- **Needs:** element, tree.
- **Teach:** Keep headings, landmarks, strong/em/time, tables, `div` and `section`. Add: every element brings a role and behaviour. When `header`/`footer` are landmarks (only outside `article`, `aside`, `main`, `nav`, `section`). Lists `ul`, `ol` (`start`, `reversed`), `dl` for name and value pairs. Other text elements: `code`, `pre`, `blockquote`, `cite`, `abbr`, `br` (only where the break is part of the content). `details`/`summary` opens with no script. Block text elements versus phrasing content: what may go inside what (no `div` in `p`, no link or button inside a link or button). Tables: `thead`, `tbody`, `colspan`, `rowspan`, and `scope`.
- **Why it's like this:** the same text is read by screens, speech, search engines and reader modes; only the element says what it is.
- **Walk through:** choose elements for a recipe, line by line, with the question asked at each.
- **People get wrong:** choosing by looks; `section` as a styling box; tables for layout.
- **Practise:** keep demo, landmarks build, sort, table build, studio. Add `web html`: a FAQ with `details` and a `dl` of opening facts. Add `spot html`: invalid nesting.
- **Sources:** https://web.dev/learn/html

### 04 links-pictures (deepen) Links and pictures
- **Goal:** Connect pages with addresses that work and add pictures everyone can use.
- **Needs:** URL parts, attributes.
- **Teach:** Keep relative and absolute addresses, fragments, `alt`, size, lazy loading. Add the resolution rules in order: full URL used as is; `//host` keeps the scheme; `/path` keeps scheme and host; `?x` keeps the path; `#x` keeps path and query; anything else replaces the last segment of the current path, then `.` and `..` are applied (so a trailing slash on the current URL changes the result). `mailto:`, `tel:`, `download`. Link text must make sense alone. `video` and `audio` with `controls`, `source`, `track`. Formats: SVG, JPEG, PNG, WebP, AVIF. Move `picture`/`srcset` detail to `responsive`; keep one mention.
- **Why it's like this:** relative addresses let a whole folder or site move without editing its links.
- **Walk through:** resolve `../hours.html` from `/visit` and from `/visit/`.
- **People get wrong:** plain names start at the site root; missing `alt` equals empty `alt`; lazy load every image.
- **Practise:** keep the predict, link repair, sort, kayak build and spot. Add `code js`: predict-and-write a table of six resolved paths using `new URL`.
- **Sources:** https://web.dev/learn/html

### 05 forms (deepen) Forms
- **Goal:** Build a form that's clear to fill in, checks itself and sends the right data.
- **Needs:** elements, attributes, request.
- **Teach:** Keep labels, types, `required`, `pattern`, radios, select, GET and POST. Add exactly what gets sent: fields inside the form (or tied with `form="id"`) that have a `name` and are not `disabled`; unchecked boxes and radios send nothing; `readonly` is sent; only the clicked button's name is sent; a `button` in a form submits unless `type="button"`; Enter in a field submits; GET replaces the query string; files need `method="post"` and `enctype="multipart/form-data"`. Also `textarea`, `number`, `date`, `inputmode`, `min`, `max`, `step`, `minlength`, `datalist`. Validation runs on user submission; `novalidate` turns it off.
- **Why it's like this:** forms sent data long before scripts were common, so the whole job works from HTML alone.
- **Walk through:** given a form with a disabled, a readonly, an unchecked box and two buttons, write the query string.
- **People get wrong:** `id` is what's sent; `disabled` and `readonly` are the same; browser checks protect the server.
- **Practise:** keep the builds. Add `predict`-style quiz on the query string. Unit checkpoint: `web html` booking page from a plain brief using lessons 2 to 5 together.
- **Sources:** https://web.dev/learn/forms

### 06 selectors (rewrite) Selecting elements
- **Goal:** Pick exactly the elements you mean.
- **Needs:** tree, classes, ids.
- **Teach:** Rule = selector plus declarations; a broken declaration is dropped alone, a broken selector drops the whole rule (also in a comma list). Linking, `style` element, `style` attribute. Type, class, id, `*`, attribute (`[href]`, `=`, `^=`, `$=`, `*=`). Compound (`a.button`) versus complex: descendant (space), child `>`, next sibling `+`, later siblings `~`. Pseudo-classes: `:hover`, `:focus-visible`, `:checked`, `:disabled`, `:first-child`, `:nth-child(an+b)` with worked values (also `of S`), `:nth-of-type`, `:not()`, `:is()`, `:has()` (select by what follows or is inside). Pseudo-elements `::before`, `::after` (need `content`), `::marker`, `::placeholder`. Browsers match right to left in effect: the last compound is what gets styled.
- **Why it's like this:** styles live apart from content, so one rule can style many pages.
- **Walk through:** `li:nth-child(2n+1)` for n = 0, 1, 2; `.card p:first-child` on a card that starts with `h2` (matches nothing).
- **People get wrong:** `.a .b` and `.a.b`; `:first-child` means "first of this kind"; `:has()` styles the thing inside the brackets.
- **Practise:** `fill css` in a `demo`; `web html` menu (keep the current one); `web html` zebra rows and a required marker with `::after`; `spot css` for a space typo; `web html` style a card only when it has an image; hard: six requirements, no new classes.
- **Sources:** https://www.w3.org/TR/selectors-4/

### 07 cascade (new, takes "who wins", inheritance and layers from selectors) The cascade and inheritance
- **Goal:** Predict the winning value of any property and say which step decided it.
- **Needs:** selectors.
- **Teach:** For one property on one element, compare matching declarations in this order and stop at the first difference. (1) Origin and importance, strongest first: transitions; `!important` browser; `!important` user; `!important` author; animations; normal author; normal user; browser defaults. (2) `style` attribute beats sheet rules of the same importance. (3) Layers: normal, later layer wins and unlayered beats all layers; `!important`, the order reverses. (4) Specificity (ids, classes/attributes/pseudo-classes, types/pseudo-elements), column by column, never carrying. `:is`, `:not`, `:has` take their heaviest argument; `:where` zero; `:nth-child(2 of .x)` is a pseudo-class plus `.x`; `*` and combinators zero; nested `&` weighs like `:is()` of the parent list. (5) `@scope` proximity. (6) Order. If nothing matches: inherited properties (mostly text ones) take the parent's computed value, others their initial value. Any matching rule, even `*`, beats inheritance. Keywords `inherit`, `initial`, `unset`, `revert`, `revert-layer`. A shorthand resets all its longhands.
- **Why it's like this:** three parties style the same page (browser, reader, author). Reversing `!important` lets a reader's need beat an author's insistence. Layers let you rank groups without inflating selectors.
- **Walk through:** four rules on one link, a table of steps; `font-size: 120%` nested three deep (inherits the computed px); `initial` on `display` gives `inline`, `revert` gives the browser's `block`.
- **People get wrong:** eleven classes beat an id; later always wins; `initial` restores the browser's style; inheritance beats a weak selector.
- **Practise:** `quiz` specificity triples; `demo` `:is` and `:where` (keep); `web` end the `!important` war (keep); `web` layers (keep); `spot css` shorthand wiping `background-color`; hard `web html`: a theme must override a library without touching it, using layers, and one `!important` in the library that only an earlier layer can beat.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Cascade , https://www.w3.org/TR/selectors-4/ (section 15)

### 08 units (new) Units, colours and text
- **Goal:** Choose a unit and work out what it becomes in pixels.
- **Needs:** inheritance, computed values.
- **Teach:** `px` is a reference pixel, not a device dot. `rem`: root font size (16px by default, the reader can change it). `em`: the element's own font size, but in `font-size` itself the parent's, so it compounds. `%` depends on the property: widths, margins and paddings (all four sides) on the containing block's width; `height` on its height, only if that is definite; `font-size` on the parent's. `line-height` unitless is inherited as a factor, `%` or `em` as a computed length. `ch`, `lh`, `vw`, `vh`, `svh/lvh/dvh`. `calc`, `min`, `max`, `clamp(a,b,c)` = `max(a, min(b,c))`. Colours: named, hex, `rgb()`, `hsl()`, `oklch()`, alpha. Text: `font-family` fallback list ending in a generic, weight, `text-align`, readable line length.
- **Why it's like this:** fixed sizes break for readers with larger text and for unknown screens; relative units follow them.
- **Walk through:** `em` padding and `em` font size three lists deep; why `line-height: 150%` overlaps on a big heading.
- **People get wrong:** `em` is always the parent; percentage top padding uses height; `height: 100%` does nothing "randomly".
- **Practise:** `quiz` compute px; `demo` compounding `em`; `sort` which unit; `web` fix overlapping heading; `web` scale with reader text size; hard `code js`: convert a list of nested `em`/`rem`/`%` sizes to px.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_values_and_units

### 09 box-model (rewrite) The box model
- **Goal:** Work out exactly how big a box is and how much room it takes.
- **Needs:** units.
- **Teach:** content, padding, border, margin. `box-sizing`. Block `width: auto` fills: containing width minus margins, borders, padding, which is why `width: 100%` plus padding overflows. `margin-inline: auto` centres a block with a width; it doesn't centre vertically in normal flow. `height: auto` fits content. `min-*` beats `max-*`, both beat `width`. Negative margins allowed, negative padding not. Shorthand order top, right, bottom, left. `display: block`, `inline`, `inline-block`, `none` versus `visibility: hidden`. Inline boxes ignore `width`, `height`; vertical padding paints but doesn't push lines. `overflow` values; `text-overflow: ellipsis` needs `overflow` not visible and `nowrap`. Logical properties (`margin-inline`, `padding-block`). `outline` takes no space.
- **Why it's like this:** `content-box` is the original definition; so many people wanted the border included that `box-sizing` was added.
- **Walk through:** 300px `content-box` with 20px padding, 5px border, 10px margin: 350 visible, 370 taken; an `auto` block in a 500px parent with the same edges: content 430.
- **People get wrong:** `width` includes padding; `width: 100%` equals `auto`; margin is clickable and coloured.
- **Practise:** keep size quiz, box-sizing demo, inline sort, recipe card. Add `web` centre a column; `code js` `boxWidth(styles, parent)`; hard: match a drawn spec to the pixel (tests use `rect`).
- **Sources:** current lesson; confirm the auto width rule in CSS 2.2 section 10.3 before writing (not opened).

### 10 flow (new, takes margin merging from box-model) Normal flow and formatting contexts
- **Goal:** Predict where boxes land before any layout property, including when margins merge.
- **Needs:** box model, block and inline.
- **Teach:** Block formatting: blocks stack down. Inline formatting: text and inline boxes fill line boxes and wrap; baseline alignment and the gap under an image (`display: block` or `vertical-align`). Loose text beside a block gets an anonymous box. Margin collapsing, vertical only, in block layout: adjacent siblings; parent with first child (unless parent has border, padding, inline content or clearance) and with last child (also unless `height`/`min-height`); an empty block's own two. Result: both positive, the largest; mixed, largest positive plus most negative; all negative, the most negative. Never floats, absolute boxes, or flex and grid items. A **block formatting context** (BFC) contains its floats, avoids outside floats and stops collapsing with children; created by root, floats, absolute/fixed, `inline-block`, table cells, flex/grid items, `overflow` other than `visible`/`clip`, `display: flow-root`, `contain: layout/paint/content`, query containers, columns. Floats and `clear`, for text wrapping only.
- **Why it's like this:** flow is document typesetting: paragraphs with space between shouldn't get double space.
- **Walk through:** margins 30 and 20 (30); 30 and -20 (10); a child's margin escaping its parent, fixed with `flow-root`.
- **People get wrong:** margins add; the escaped margin is a bug; `overflow: hidden` is a free fix.
- **Practise:** `quiz` three gaps; `demo` escape; `web` contain a floated photo; `spot css`; `web` remove a gap under an image; hard `quiz`/`code js`: compute a collapsed margin from a list.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_box_model/Mastering_margin_collapsing , https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_display/Block_formatting_context

### 11 debug-css (new) Checkpoint: why does it look like that?
- **Goal:** Find the cause of a style bug by a method instead of guessing.
- **Needs:** lessons 6 to 10.
- **Teach:** Method: is the file loaded (network); does the selector match (is the rule listed); is the declaration struck through (lost the cascade) or marked invalid; what is the computed value; does the property apply to this box type (`width` on inline, `z-index` on static); what is the containing block and the box diagram. Temporary `outline` on everything to find an overflow. Common silent failures: missing semicolon eats the next declaration, `10 px`, unknown unit, unclosed brace swallowing later rules. Quirks mode without doctype.
- **Why it's like this:** CSS skips what it doesn't understand so new features don't break old browsers, which also hides typos.
- **Walk through:** one sideways scrollbar traced to one element; one struck-through colour traced to a heavier selector.
- **People get wrong:** adding `!important`; changing many things at once.
- **Practise:** five `spot css`/`web html` bugs of rising difficulty, then a page with four interacting faults (cascade, box sizing, collapsed margin, typo) fixed with tests on `rect` and `css`; `open`: write the steps you took.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Cascade

### 12 positioning (new, takes "moving a box" from box-model) Positioning and stacking
- **Goal:** Place a box where you mean and say which box paints on top.
- **Needs:** flow, box model.
- **Teach:** `static`, `relative` (moves paint, keeps space), `absolute` (leaves flow), `fixed`, `sticky`. Containing block: for static/relative/sticky the nearest block ancestor's content box; absolute, nearest positioned ancestor's padding box; fixed, the viewport; but `transform`, `filter`, `perspective`, `contain: paint/layout`, `will-change` on an ancestor captures both absolute and fixed. No offsets: an absolute box stays where it would have been. `inset: 0` stretches. Sticky: needs an offset, measures against the nearest scrolling ancestor, can't leave its parent. Stacking contexts: root; positioned with `z-index` not auto; `fixed`, `sticky`; flex/grid item with `z-index`; `opacity<1`, `transform`, `filter`, `clip-path`, `mask`, `mix-blend-mode`, `isolation: isolate`, `will-change` of these; top layer. Paint order inside one: its background; negative z; in-flow blocks; floats; inline content; positioned with auto or 0; positive z, ties by source order. A context is painted as one unit: a child's 9999 can't leave it.
- **Why it's like this:** grouping lets a component's layers stay together whatever numbers its neighbours use.
- **Walk through:** modal trapped under a header because a parent has `opacity: .99`; number the paint order of five boxes.
- **People get wrong:** `z-index` is global; `fixed` always means the screen; `relative` on the parent moves it.
- **Practise:** keep badge-and-header build and sticky spot; `quiz` paint order; `web` fix the trapped tooltip with no number above 10; `web` find why `fixed` scrolls (transform); hard: drawer, backdrop and toast layered with a documented scale.
- **Sources:** https://www.w3.org/TR/CSS22/zindex.html , https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_positioned_layout/Stacking_context , https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_display/Containing_block

### 13 flexbox (deepen) Flexbox
- **Goal:** Lay out a line of items and calculate each one's size.
- **Needs:** box model, min-content.
- **Teach:** Keep axes, alignment, gap, wrap, auto margins. Add the algorithm: (1) each item's **base size** = `flex-basis`, or `width`/`height` if basis is `auto`, or its content; (2) clamp by min and max to the hypothetical size; (3) if wrapping, fill lines with hypothetical sizes plus margins and gaps; (4) per line, if they total less than the container use grow, else shrink; items with factor 0 are frozen; (5) free space = container minus gaps, margins, borders, padding and base sizes; grow: share by `flex-grow`; if the factors add to less than 1, hand out only that fraction; shrink: share by `flex-shrink × base size`; (6) if any item breaks min or max, clamp, freeze those, share again; (7) then `justify-content` places leftovers (auto margins take them first) and cross-axis sizing and alignment follow (`stretch` only when cross size is auto). Automatic minimum is the min-content size unless the item scrolls. `flex: 1` = `1 1 0%`, `flex: auto` = `1 1 auto`, default `0 1 auto`, `flex: none` = `0 0 auto`. `align-content` needs several lines.
- **Why it's like this:** shrinking in proportion to size stops a small item vanishing before a big one has given up anything; the automatic minimum stops text being crushed.
- **Walk through:** 600px, bases 100 and 200, grow 1 and 2: 200 and 400. Bases 400 and 300, shrink 1: 342.9 and 257.1. Same with `max-width` forcing a second round.
- **People get wrong:** `flex: 2` means twice as wide; shrink is split equally; `justify-content` is horizontal.
- **Practise:** keep the builds; `quiz` two calculations; `code js` `grow(container, items)`; hard `code js`: shrink with a min clamp and redistribution; `web` match a toolbar spec at 320 and 900.
- **Sources:** https://www.w3.org/TR/css-flexbox-1/ (section 9.7)

### 14 grid (deepen) Grid
- **Goal:** Lay out rows and columns and predict track sizes and item places.
- **Needs:** flexbox, min-content.
- **Teach:** Keep areas, `repeat`, `minmax`, line numbers, auto-fit/fill. Add: tracks, lines, cells, areas. Sizing: fixed tracks and gaps first; content tracks (`auto`, `min-content`, `max-content`, `fit-content`); then `fr` shares the leftover divided by the factor sum (at least 1, so a lone `0.5fr` takes half); a track whose share is below its minimum is taken out and the rest recalculated; `1fr` is `minmax(auto, 1fr)`. Placement: items with explicit positions first, then those with a set row, then a cursor fills the rest in source order and never goes back unless `dense`. Extra rows are **implicit**, sized by `grid-auto-rows`. `-1` counts from the end of the explicit grid only. `span`, overlapping, `justify-items`, `place-items`, `justify-content` for the whole grid, `subgrid`.
- **Why it's like this:** flex sizes one line at a time, so columns can't align across rows; grid sizes tracks shared by all items.
- **Walk through:** 840px, `200px 1fr 2fr`, gap 20: 200, 200, 400. Then a long word in column two. Place seven items where one spans two.
- **People get wrong:** `1fr` means equal; `dense` is harmless (order on screen then differs from reading order); `1 / -1` covers implicit tracks.
- **Practise:** keep builds, spot, demo, sort; `quiz` placement; `web` overlay a caption with shared areas; hard: dashboard with subgrid at three widths.
- **Sources:** https://www.w3.org/TR/css-grid-2/ (sections 8.5 and 12.7)

### 15 responsive (deepen) Every screen size
- **Goal:** Build a page that fits a phone first and uses extra room, pictures included.
- **Needs:** units, flex, grid.
- **Teach:** Keep viewport, phone first, media queries, `clamp`, zoom. Add: range syntax `(width >= 40rem)`; `em` in queries follows the reader's default size; `orientation`, `hover`, `pointer`. Images: `srcset` with `w` descriptors lists real file widths; `sizes` lists conditions and the slot width, first true one wins, last has no condition; the browser picks using slot, pixel density and its own judgement. `x` descriptors for fixed sizes. `picture` for a different crop or format (`type`). `object-fit`, `aspect-ratio`. Print: `@media print`, hide navigation, black on white, `@page` margins, `break-inside: avoid`, show link addresses with `::after`.
- **Why it's like this:** the browser must choose a file before layout, so `sizes` tells it the slot ahead of time.
- **Walk through:** `480w, 800w, 1600w` with a 100vw slot on a 390px phone at density 3.
- **People get wrong:** `sizes` resizes the image; breakpoints per device; `srcset` forces a file.
- **Practise:** keep builds; `quiz` which file; `web` `srcset`/`sizes`; `web` print stylesheet (test by switching the media text to `all`, as the capstone does for motion); unit checkpoint: a timetable page from phone to wide to paper.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images , https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Printing

### 16 tokens (deepen) Colours, sizes and themes
- **Goal:** Name design decisions once and switch themes by changing them.
- **Needs:** cascade, inheritance.
- **Teach:** Keep tokens, scales, `oklch`, `light-dark`. Add exact behaviour: custom property names are case sensitive; they cascade and inherit; `var(--x, fallback)`, where everything after the first comma is the fallback; substitution happens on the element using it, so a `:root` token built from another isn't rebuilt when a child overrides the inner one; a value that is wrong for the property makes it "invalid at computed-value time": the property becomes inherited or initial, not the earlier declaration; `@property` gives type, inheritance and initial value and lets it animate. `var()` can't be used in media query conditions.
- **Why it's like this:** the browser can't check a custom property until something uses it, by which time the losing declarations are gone.
- **Walk through:** `--c: 16px; color: var(--c)` over `color: blue` gives the inherited colour.
- **People get wrong:** they are find-and-replace constants; fallback runs on an invalid value.
- **Practise:** keep inspect, builds, sort; add `quiz` computed-time invalid; `web` component with overridable tokens and fallbacks; hard: fix a theme where the derived token doesn't update.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties

### 17 motion (deepen) Motion
- **Goal:** Animate changes smoothly and calmly.
- **Needs:** selectors, positioning.
- **Teach:** Keep. Add: transition shorthand order (property, duration, easing, delay); only interpolable values animate (`display`, `height: auto` don't by default); transform functions apply right to left so order matters; `transform-origin`; easing as `cubic-bezier` and `steps`; `@keyframes` percentages, `animation` properties, `fill-mode: forwards`; animated values beat normal rules in the cascade; `transition-behavior: allow-discrete` with `@starting-style` for enter and exit (newly Baseline).
- **Why it's like this:** transforms and opacity change drawing, not layout, so neighbours don't need recalculating.
- **Walk through:** `rotate` then `translate` versus the reverse.
- **People get wrong:** `transition` on `:hover` only; a transition runs on first paint; reduced motion means none at all.
- **Practise:** keep; add `web` staggered keyframes, `web` enter and exit for a popover, hard: fix a janky accordion without animating `height`.
- **Sources:** https://css-for-js.dev/ (outline only; take rules from MDN transitions and animations pages before writing)

### 18 modern-css (deepen) CSS that reacts
- **Goal:** Style by container and contents and check what browsers support.
- **Needs:** grid, cascade.
- **Teach:** Keep container queries, subgrid demo, `:has`, nesting, dialog, popover, Baseline. Add: `container-type: inline-size` contains width, so a container can't size from its content; `container-name`; `cqi`; nesting rules (`&`, `& + &`, nested at-rules, `&` takes parent list's top specificity); `:has` can't nest inside `:has`; `@supports` and `selector()`; `@scope` and anchor positioning as newly available with fallbacks.
- **Why it's like this:** containment breaks the loop where a child's style changes the size being queried.
- **Walk through:** why a shrink-to-fit card collapses to zero once it becomes a container.
- **People get wrong:** an element can query itself; `.a { :hover }` means `.a:hover`.
- **Practise:** keep; add `web` `cqi` type, hard: form with error styling from `:has(:user-invalid)` only.
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries , https://web.dev/learn/css

### 19 access (deepen) A page everyone can use
- **Goal:** Make a page work by keyboard, screen reader, weak eyes and unsteady hands.
- **Needs:** meaning, forms, positioning.
- **Teach:** Keep. Add: the accessible name order (`aria-labelledby`, `aria-label`, then label, `alt` or text); `tabindex` 0 and -1, never positive; `aria-describedby`, `aria-expanded`, `aria-current`; `role="status"` and `alert` for changes (region must exist first); WCAG's four principles and levels; contrast ratio is (lighter+0.05)/(darker+0.05) on relative luminance; reflow at 320px width; text resize to 200%.
- **Why it's like this:** assistive technology reads a tree of roles, names and states, not pixels.
- **Walk through:** work out the name of four buttons.
- **People get wrong:** `aria-label` works on any `div`; ARIA adds behaviour; automated pass means accessible.
- **Practise:** keep; add `quiz` names; `web` disclosure button with `aria-expanded`; hard: audit a page with six faults.
- **Sources:** https://www.theodinproject.com/paths/full-stack-javascript/courses/advanced-html-and-css (outline; confirm name order in the W3C accname spec before writing)

### 20 tailwind (keep) Tailwind
- **Goal:** Style with utilities, set a theme and judge when they fit.
- **Needs:** cascade layers, tokens, responsive.
- **Teach:** as now; add one paragraph: utilities live in a layer, so why `p-4 p-2` is decided by stylesheet order, not class order.
- **Why it's like this:** see the current lesson.
- **Walk through:** `md:hover:bg-moss` read right to left into CSS.
- **People get wrong:** class order in HTML decides; glued class names work.
- **Practise:** keep the current set; add one `quiz` on the conflicting classes.
- **Sources:** current lesson and docs/research/web-stack.md (Tailwind docs not reopened).

### 21 terminus (keep) Terminus: a site for a real place
- **Goal:** Build a small site that's clear, responsive and usable by everyone.
- **Needs:** the whole course.
- **Teach:** nothing new. Add `needs` for cascade, positioning, flow.
- **Why it's like this:** a real brief forces choices no single lesson asked for.
- **Walk through:** order the poster's content before markup.
- **People get wrong:** passing checks means done.
- **Practise:** keep all steps; add a print view and a `picture` to step 2; one `open` on a trade-off.
- **Sources:** current lesson.
