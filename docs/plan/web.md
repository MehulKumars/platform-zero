# HTML and CSS

**For:** complete beginners. Nothing needed.
**By the end:** build a real website from an empty folder: pages that mean something, a look of their own, layouts that fit every screen, forms, and work for everybody. And find out why a layout is wrong without guessing.
**What was wrong:** the first lesson taught ports, DNS and server code before any HTML. Every lesson was a reference page. Tags and properties turned up in examples without a word about them. HTML and CSS were taught as two blocks, so a beginner saw no colour for hours.
**Compared with:** [MDN Learn web development](https://developer.mozilla.org/en-US/docs/Learn_web_development) (first website before theory, then structure, styling, layout), [The Odin Project Foundations](https://www.theodinproject.com/paths/foundations) (small steps, a project after each block), [web.dev Learn HTML](https://web.dev/learn/html), [Learn CSS](https://web.dev/learn/css), [Learn Forms](https://web.dev/learn/forms), [Learn Accessibility](https://web.dev/learn/accessibility).

## Units
1. Your first pages | Text, lists, links and pictures, up to a whole page of your own. | first-page, lists, links, pictures, whole-page, recipe-checkpoint
2. Make it look good | Colour, type and space, and how to find out why something looks wrong. | first-css, text-styles, classes, box-model, debug-css, menu-checkpoint
3. How it all works | What the browser does with your files, and which rule wins. | how-the-web, meaning, selectors, cascade, units
4. Layouts | Rows, grids and pages that fit every screen. | flow, flexbox, flex-sizes, grid, grid-place, positioning, responsive, landing-checkpoint
5. On the real web | Your own computer, your own folder, and an address anyone can open. | own-computer, publish
6. Forms and tables | Ask people for something, and show them facts. | forms, form-fields, tables
7. Ready for the world | Themes, movement and pages that work for everybody. | tokens, motion, access, share-card, modern-css, tailwind, terminus

## Lessons

Written like `first-page`, `first-css` and `how-the-web`. "Teaches" is the complete list of what may be new in a lesson. Everything else in it must come from an earlier one. "From" names the old lesson that has material worth keeping (it's in git: `git show main:content/web/<file>`).

### Unit 1: Your first pages
Only HTML. Editors contain the pieces of a page, with no `html`, `head` or `body` until `whole-page`.

- **first-page** (done) Make your first page. Teaches `h1` to `h6`, `p`, tag, element, closing tag, white space becomes one space.
- **lists** Lists, and words that stand out. Teaches `ul`, `ol`, `li`, `strong`, `em`; an element inside another (`@nest`), parent and child; indentation is for people. Goes wrong: text straight inside `ul`; tags closed in the wrong order. Build: a packing list and a step-by-step route.
- **links** Link to other pages. Teaches attribute (`name="value"` in the opening tag), `a`, `href`, a full address and the name of a file next to yours, link words that make sense on their own ("Opening hours", not "click here"). Goes wrong: a missing quote, `href` without `https://`. Build: two or three pages of one small site that link to each other (the kit supports more `.html` files).
- **pictures** Put pictures on a page. Teaches `img`, `src`, `alt`, `width`, `height`, tags without a closing tag, a file in a folder (`photos/x.svg`), what a good `alt` says and when it's empty, why the size attributes stop the page from jumping. Pictures are `.svg` files in the workspace. Goes wrong: a wrong path shows the `alt` text. From: links-pictures.
- **whole-page** The skeleton every page has. Teaches `<!doctype html>`, `html`, `lang`, `head`, `title`, `meta charset`, `meta viewport`, `body`, comments. Say what breaks without each of them, in one line each. Use `@nest`. Build: turn a loose page into a proper one, then type the skeleton from memory.
- **recipe-checkpoint** (checkpoint) A recipe page. Three or four parts, each adding to the same page: title and story, ingredients, steps, a photo and links to two more recipes.

### Unit 2: Make it look good
From here pages have a `style.css`. In exercises about CSS, `index.html` is a locked file.

- **first-css** (done) Teaches `link rel href`, selector, property, value, declaration, braces and semicolon, `color`, `text-align`, `background-color`, `body` as selector, style sheet, a broken declaration is skipped.
- **text-styles** Make text good to read. Teaches `font-family` with a fallback, `font-size` in `px`, `line-height` without a unit, `font-weight`, `max-width` on text with `ch`, `#` colour codes in use. Say what comfortable text is: about 16 to 20 px, line height about 1.5, 45 to 75 characters in a line. Goes wrong: grey text on a grey background. Build: turn a wall of small text into something pleasant.
- **classes** Style some elements and not others. Teaches `class`, `.name`, several classes on one element, `div` and `span`, `h1, h2` (two selectors with a comma), good class names (what it is, not how it looks). `id` in one sentence. Goes wrong: forgetting the dot; a dot inside `class=""`. Build: a price list with one offer that stands out.
- **box-model** Space inside, space outside. Teaches every element is a box: content, `padding`, `border`, `margin`, `width`, `border-radius`, `box-sizing: border-box`, one value or two (`8px 16px`) and one side (`margin-top`). Use a picture of the four layers (`@see` with `== style` outlines). Work out one real width step by step, before and after `border-box`. Margins between two paragraphs share the space (one sentence and a `@see`). Build: a card. From: box-model.
- **debug-css** Find out why it looks wrong. Teaches opening the browser's developer tools (right click, Inspect), finding an element, seeing which rules reach it, crossed-out rules, the box drawing, switching a rule off, trying a value live. Our editor has no inspector, so show it with `@inspect`, `@spot` and `@order text`, and use a broken page to fix. Method: is the file loaded, does the selector match, is the declaration valid, does another rule win. From: debug-css.
- **menu-checkpoint** (checkpoint) A menu for a restaurant. Given the finished page as a picture (`== goal`), build the CSS in three steps, then add a second section alone.

### Unit 3: How it all works
- **how-the-web** (done) Server, request, response, URL, domain name, path, DNS, status codes 200, 404 and 500.
- **meaning** Give every part of the page its name. Teaches `header`, `nav`, `main`, `footer`, `section`, `article`, `aside`, and `div` when nothing fits. Who profits: screen readers (explain what one is), search engines, your colleagues, yourself. Choosing with one question: what is this? From: meaning.
- **selectors** Reach the right elements. Teaches `nav a` (inside), `ul > li` (directly inside), `:hover`, `:focus-visible`, `:first-child`, `:last-child`, `:nth-child(odd)`, `a:not(.x)`, `[type="email"]` in passing no: leave attributes for forms. Read a selector from right to left. From: selectors.
- **cascade** When two rules disagree. Teaches the last one wins, a class beats an element, an id beats a class, inheritance (`color` and fonts go down to children, boxes don't), `inherit`, why `!important` makes things worse. The exact order with all steps goes in `@deep`. Practise with `@quiz` and `@see`: predict the colour. From: cascade.
- **units** Sizes that adapt. Teaches `rem`, `em` (and when it surprises), `%`, `vw`, `vh` and `dvh` in one line, `min()`, `max()`, `clamp()`. Why `rem` for text: people change their browser's text size. Which unit for what, as a small table. From: units.

### Unit 4: Layouts
- **flow** Where things go by themselves. Teaches block and inline, `display`, `inline-block`, why `width` does nothing on a `span`, centring a block with `max-width` and `margin: 0 auto`, `overflow` (`auto`, `hidden`), a wide picture and `max-width: 100%`. From: flow.
- **flexbox** Put things in a row. Teaches `display: flex`, container and items, `gap`, `justify-content`, `align-items`, `flex-direction: column`, `margin-left: auto` to push one item away. Lots of `@see`, one for each value that matters. Build: a site header, then a toolbar. From: flexbox.
- **flex-sizes** Who grows, who shrinks. Teaches `flex-wrap`, `flex: 1`, `flex-basis`, `flex-shrink: 0`, `min-width: 0` for text that won't shrink. Work out one row of widths by hand with `@walk text`. Build: a search field that takes the space that's left; cards that wrap. From: flexbox.
- **grid** Rows and columns at once. Teaches `display: grid`, `grid-template-columns`, `fr`, `repeat()`, `gap`, `minmax()`, `auto-fit`. When grid, when flex (both directions or one). Build: a photo wall that needs no media query. From: grid.
- **grid-place** Put items where you want them. Teaches `grid-column: 1 / 3`, `span 2`, `grid-template-areas`, `grid-area`, `place-items`. Build: a page layout with header, side column, content and footer, then a dashboard. From: grid.
- **positioning** On top, stuck, or in the corner. Teaches `position: relative`, `absolute`, `fixed`, `sticky`, `top` `right` `bottom` `left` `inset`, which box counts as the reference, `z-index` in one part. Build: a badge on a card, a header that stays. From: positioning.
- **responsive** One page for every screen. Teaches starting from the phone, `@media (min-width: ...)`, choosing the point where the layout breaks rather than a device, checking at 390 and 1280 with the buttons above the preview, pictures that scale, tap targets. Repeat why `meta viewport` matters. Build: a page that is one column on a phone and three on a laptop. From: responsive.
- **landing-checkpoint** (checkpoint) A landing page from a picture. Header, an opening with one button, three benefits, prices, footer. Phone first, then laptop.

### Unit 5: On the real web
- **own-computer** Your own editor and your first folder. Visual Studio Code, a folder, a file, saving, reloading.
- **publish** GitHub, a push, GitHub Pages. Needs `work/terminal` and `work/git-basics`.

### Unit 6: Forms and tables
- **forms** Ask for something. Teaches `form`, `label` with `for`, `input`, `id`, `name`, `button`, what happens on sending: the browser puts `name=value` into the address (show it with a form that has no server; say what a server would do with it, in one sentence), placeholder isn't a label. From: forms.
- **form-fields** The right field for the answer. Teaches `type` (`email`, `tel`, `number`, `date`, `password`), `textarea`, `select` and `option`, radio buttons and checkboxes with `fieldset` and `legend`, `required`, `minlength`, `autocomplete`, `[type="..."]`, `:invalid` and `:user-invalid`. The browser's checks help honest people; a server has to check again. From: forms.
- **tables** Tables for facts. Teaches `table`, `caption`, `thead`, `tbody`, `tr`, `th`, `td`, `scope`, right-aligned numbers, zebra stripes with `:nth-child`, a wide table on a phone (scrolls in its own box). When a table and when a list. From: meaning.

### Unit 7: Ready for the world
- **tokens** Change the whole look in one place. Teaches `--name`, `var()`, `:root`, a dark theme with `prefers-color-scheme` and `color-scheme`. From: tokens.
- **motion** Movement that helps. Teaches `transition`, `transform`, `@keyframes` and `animation`, 150 to 250 ms, `prefers-reduced-motion`, when not to move anything. From: motion.
- **access** Pages everybody can use. Teaches using a page with only the keyboard, `:focus-visible`, contrast 4.5 to 1, heading order, a skip link, names for icon buttons (`aria-label`), and the rule that a real `button` beats a `div` with `role`. Let them repair one page in steps. From: access.
- **share-card** How your page looks elsewhere. Teaches `meta name="description"`, the icon (`link rel="icon"`), the picture and title when somebody shares the link (`og:title`, `og:image`), what search engines read. Check facts at developers.google.com/search and ogp.me.
- **modern-css** Newer tools worth knowing. Teaches nesting, `:has()`, container queries, `subgrid` in a line, `popover`, and how to look up whether browsers support something (Baseline). From: modern-css.
- **tailwind** Styles in the class list. Teaches what a utility class is, reading `flex gap-4 p-6 rounded-xl`, `sm:` `hover:` `dark:`, when teams choose it and what it costs. Many jobs ask for it. From: tailwind.
- **terminus** (capstone) Your first real website. Three pages for a place that exists or could exist. From: terminus.
