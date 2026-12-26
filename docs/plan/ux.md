# Interface design

**For:** anyone, from nothing. Code exercises use a little HTML, CSS and JavaScript; on the design route (where `ux/*` comes first) each one must be solvable from what the lesson shows, with the needed property names given.
**By the end:**
- Say what a screen is for and arrange it so people see that first, at phone and desktop width.
- Choose space, type, grid and colour from a small system, and explain each choice with a rule.
- Design every state of a form or flow so it works by keyboard, screen reader, touch and zoom.
- Find out what people need, test a design with them and read the result honestly.
- Turn decisions into tokens and components, hand them to a developer and take critique.

**What was wrong:**
- Rules are stated without the reason: `hierarchy`, `space`, `type` give numbers (16px, 50 to 75 characters, 4/8 scale) but not why eyes need them, so a learner can't decide a new case.
- Nothing on how people see and scan (fovea, scanning patterns, pop-out, change blindness). `hierarchy` asserts "people glance" and stops.
- No lesson on layout grids and responsive layout (one CSS line in `space`), motion, feedback, mobile and touch, data display, handoff or critique.
- `colour` has no account of perception or colour spaces, gives no method to build a palette, and treats dark themes in one sentence.
- `states` covers five button looks but not the component anatomy (toggle, checkbox, radio, select, dialog, toast, tooltip, tabs) or which to pick.
- Worked examples are rare: learners fix a given page but never watch a design decision made step by step.

**Compared with:**
- Stanford CS147 (2025): needfinding, point of view and "how might we", concept video, low to high fidelity, human abilities, conceptual models, heuristic evaluation, testing, design patterns, AI. We lacked human abilities and conceptual models. https://hci.stanford.edu/courses/cs147/2025/au/calendar.html
- MIT 6.813/6.831: perception, motor skills (Fitts), colour vision, attention, human error, efficiency, layout. We lacked motor skills, efficiency, error types. https://web.mit.edu/6.813/www/sp18/general
- Google UX Design certificate: problem statements, competitive analysis, wireframes, moderated and unmoderated studies, information architecture, design systems, critiques, mobile app. We lacked competitive analysis, critique, mobile. https://www.coursera.org/professional-certificates/google-ux-design
- Refactoring UI contents: hierarchy, layout and spacing, text, colour, depth, images, finishing touches. We lacked depth and images. https://refactoringui.com/
- Laws of UX: the named laws interviewers ask about (Fitts, Hick, Jakob, proximity, common region, Miller, Tesler, Von Restorff, peak-end). https://lawsofux.com/

## Units
1. Seeing | what a designer does, how eyes and attention work, and what a screen is made of | what-design-is, parts-of-a-page, how-people-see, hierarchy, grouping
2. The visual system | space, grids, type, colour and pictures, first drawn and then built in Figma | space, layout-grids, type, colour, colour-themes, pictures-icons, figma-layout, rebuild
3. Using it | components, states, forms, whole flows, feedback, touch and data | states, forms, finding-the-way, flows, feedback-motion, mobile, data-display, figma-components
4. People | research, prototypes, words, testing, access, and whether it worked | people, from-idea-to-prototype, words, testing, for-everyone, measuring
5. Working with others | design systems, AI, handoff and critique | design-systems, design-with-ai, handoff-critique
6. Getting hired | case studies, interviews, and one last clinic | case-studies, design-interviews, terminus

Each unit needs a closing pull-together. Beside the lessons there are six portfolio pieces in `content/projects/pf-*.md`. Each one can be started after the unit it belongs to:

| Piece | After unit | What it proves |
|---|---|---|
| `pf-landing` A landing page for someone real | 2 | visual craft, words, one job done well |
| `pf-app` An app, from the first tap to the last | 3 | flows, every state, components, a prototype |
| `pf-redesign` Fix something people struggle with | 4 | interviews, evidence, before and after |
| `pf-dashboard` A dashboard and its design system | 5 | data, density, tokens, light and dark |
| `pf-ai-site` From an idea to a live site, with AI | 5 | briefing, judging, shipping, measuring |
| `pf-portfolio` Your portfolio | 6 | choosing, writing, finishing |

## What employers ask for

NextLeap counted 88 design adverts posted from August to November 2026, 85% of them for beginners. Share that mentions it, and where we teach it: Figma 92% (`figma-layout`, `figma-components`, all pieces); prototyping 82% (`from-idea-to-prototype`, `figma-components`); finished interface design 82% (unit 2, `rebuild`); design systems 78% (`design-systems`, `pf-dashboard`); responsive design 78% (`layout-grids`, `mobile`); portfolio and case studies 68% (`case-studies`, all pieces); usability testing 67% (`testing`); interaction and motion 67% (`feedback-motion`, `states`); research 61% (`people`, `pf-redesign`); handoff 59% (`handoff-critique`); product thinking 38% (`what-design-is`, `measuring`); accessibility 32% (`for-everyone`); AI tools 26% (`design-with-ai`, `pf-ai-site`); HTML and CSS 23% (exercises throughout); data 14% (`measuring`). https://nextleap.app/blog/hiring-trends/ui-ux-designer-skills-2027-what-job-descriptions-ask-for/

## Lessons

### 01 parts-of-a-page (deepen) What a page is made of
- **Goal:** Name the parts of a page and choose the element by what it does.
- **Needs:** nothing.
- **Teach:** Interface vs visual design vs UX (the whole experience, including what happens off screen). An element has a meaning (`header`, `nav`, `main`, `footer`, `h1` to `h6`, `button`, `a`, list, form field). Link: goes to an address, can be opened in a new tab, activates with Enter. Button: does something here, activates with Enter and Space. One `main`; headings describe the outline and don't skip levels. Jakob's law: people spend most of their time on other sites and expect yours to work like them, so depart from convention only for a reason you can test.
- **Why it's like this:** HTML describes meaning so browsers, search and screen readers can act on it; looks are CSS's job.
- **Walk through:** A café page: list what a visitor came to do, then assign each piece of content to a part, then pick elements.
- **People get wrong:** choosing by looks; a `div` with a click handler as a button; thinking convention means boring.
- **Practise:** keep the current `sort`, `studio`, `sort`, `inspect`; add `predict`-style `quiz` on Enter vs Space; end `studio` a second page from a written brief.
- **Sources:** https://lawsofux.com/

### 02 how-people-see (new) How people see and scan
- **Goal:** Predict what someone will notice on a screen and what they'll miss.
- **Needs:** parts of a page.
- **Teach:** Sharp vision covers only a small central patch (about 1 to 2 degrees, roughly a thumbnail at arm's length); the eye jumps (saccades) and stops (fixations), and the brain fills the rest. Peripheral vision catches movement and strong differences, not words. Some differences pop out without search (colour, size, orientation, motion) if only one item differs; finding a combination means checking one by one. Attention follows the goal: people ignore what looks like an advert, and can miss a change made away from where they're looking (change blindness). Working memory is small (Miller's "7 plus or minus 2" is often misused: it is no menu limit), so show rather than make people remember (recognition over recall). Scanning patterns (NN/g): F-pattern when text has no structure (the worst case, not a goal; mirrored in right-to-left), spotted (hunting a number or link), layer cake (reading headings only, then one section), commitment (reads all, when motivated). Design response: front-load words, headings that carry meaning, bullets, descriptive links.
- **Why it's like this:** the eye has few high-resolution receptors outside its centre, so the visual system samples.
- **Walk through:** The same opening-hours text as a wall, then with headings and front-loaded lines; trace where the eye lands and why.
- **People get wrong:** "people read pages"; "design for the F"; "a message somewhere on screen has been seen"; quoting 7 items as a rule for menus.
- **Practise:** `demo` find one red dot among grey vs a red circle among red squares and blue circles; `quiz` why a success message at the top of a long page is missed; `inspect` banner-like box holding the key deadline; `sort` scanning patterns; `web` restructure a wall of text into a layer cake; `open` explain to a client why their carousel message isn't seen.
- **Sources:** https://www.nngroup.com/articles/text-scanning-patterns-eyetracking/ ; https://www.nngroup.com/articles/change-blindness-definition/

### 03 hierarchy (deepen) What people see first
- **Goal:** Rank a screen's content and make the order visible.
- **Needs:** pop-out, scanning.
- **Teach:** Write the screen's job, then rank content into first, second, rest. Levers: size, weight, colour/contrast, position, space, plus depth (shadow). Each works only as a difference from neighbours; raising everything raises nothing. Combine two levers for the top item; lower secondary items by colour or weight before shrinking them below legibility. Labels are often secondary to values ("Due 4 March" needs no big "Date:"). One filled (primary) button per view; secondary outlined; tertiary as link; destructive isn't automatically primary. Von Restorff: the one different item is remembered. Heading level is structure, size is emphasis. Squint test and first-glance test check it.
- **Why it's like this:** attention is limited; contrast is what the periphery can detect.
- **Walk through:** A parcel tracking screen: list facts, rank, apply one lever at a time, squint after each. A label/value pair quietened.
- **People get wrong:** emphasising by adding; red for importance; bold labels louder than values; heading level chosen for size.
- **Practise:** keep `demo`, `quiz`, `inspect`, `studio`, `web`; add `open` rank the content of a boarding pass and justify; make the `web` booking task the last but one.
- **Sources:** https://refactoringui.com/ ; https://lawsofux.com/

### 04 grouping (deepen) What belongs together
- **Goal:** Group with space, likeness, regions and lines, using as few boxes as possible.
- **Needs:** hierarchy.
- **Teach:** Proximity, similarity, common region, uniform connectedness (a connecting line or shared shape), continuity, closure, figure and ground, Prägnanz (we see the simplest form). Strength when they conflict: a shared region or connection usually beats distance; so a box in the wrong place overrides spacing. Order of tools: space, then alignment, then a background tint, then a line, then a card. A card is for a self-contained, repeatable, often clickable thing; avoid cards inside cards. Depth: a shadow says "above", for menus and dialogs; flat content needs none. Serial position: first and last in a list are recalled best.
- **Why it's like this:** the Gestalt psychologists (early 20th century) described the visual system organising parts into wholes before reading.
- **Walk through:** A settings page: all boxed, then regroup step by step.
- **People get wrong:** boxing everything; shadows as decoration; same style for different kinds.
- **Practise:** keep the `quiz`, `sort`, `studio`, `web`, `inspect`; add the unit task: `web` redo a cluttered event page using 01 to 04 (checks: one `h1`, group gaps larger than inner gaps, one filled button).
- **Sources:** https://lawsofux.com/

### 05 space (deepen) Space and alignment
- **Goal:** Space and align a screen from a scale, and say why each gap is what it is.
- **Needs:** proximity.
- **Teach:** Inner gap < gap between groups, at every level of nesting (icon to label < field to field < section to section). Label closer to its field than to the previous field; heading closer to what follows. Scale 4, 8, 12, 16, 24, 32, 48, 64: small steps at the bottom, larger jumps higher, because a difference is judged relative to size (4 to 8 is obvious, 48 to 52 isn't). Box model: padding inside, margin outside, `gap` between flex/grid children; vertical margins between blocks collapse to the larger. Alignment: left edge for text; right for numbers; optical alignment of icons and round shapes may differ from the mathematical. Density depends on use: dense for experts all day, airy for occasional. Start with too much space and remove.
- **Why it's like this:** 4/8 is convention (divides evenly on common screen scales), not science; say so.
- **Walk through:** Space a card from all-zero: inner pairs, then blocks, then padding. A collapsed margin.
- **People get wrong:** equal gaps everywhere; more whitespace is always better; padding equals margin.
- **Practise:** keep `demo`, `spot`, `studio`, `inspect`, `web`; add `predict js` print the scale gaps and pick which pairs are distinguishable.
- **Sources:** https://refactoringui.com/

### 06 layout-grids (new) Grids and responsive layout
- **Goal:** Lay a page out on a grid that still works at 320 and 1280 pixels.
- **Needs:** space, alignment.
- **Teach:** Grid = columns, gutters, outer margins; content spans columns. 12 is common because it divides by 2, 3, 4, 6. Not everything should stretch: give text a maximum width, sidebars a fixed or clamped width. CSS flex for one direction, grid for two; `repeat(auto-fit, minmax(14rem, 1fr))`; `min(100%, 14rem)` stops overflow on narrow screens. Breakpoints go where the content breaks, not at device names; design the narrow layout first because it forces priority. Reflow: WCAG 1.4.10, no two-way scrolling at 320 CSS px (tables, maps excepted). Source order stays the reading and focus order, so don't reorder visually in ways that contradict it. CSS pixel vs device pixel; the viewport meta tag.
- **Why it's like this:** print grids solved consistency across pages; screens add unknown widths, so rules replace fixed positions.
- **Walk through:** A three-card page at 1200, 700, 360: state what each column count is and why. A sidebar that wraps without a media query.
- **People get wrong:** designing three fixed widths; fixed heights on text boxes; hiding content on phones instead of reordering priority.
- **Practise:** `demo html` overlay columns; `fill css` the auto-fit line; `spot css` the fixed width that overflows; `web` cards reflow (test with `viewport(320)`); `web` sidebar page; `quiz` where to put a breakpoint; `web` rescue a desktop-only page.
- **Sources:** https://www.w3.org/TR/WCAG22/

### 07 type (deepen) Type you can read
- **Goal:** Build a small type system and justify size, line length, line height and weight.
- **Needs:** hierarchy, space.
- **Teach:** Anatomy: x-height, ascender, descender, counters; two faces at the same px can look different sizes because x-height differs. Look-alikes (I l 1, O 0). Scale: base × ratio^n (1.2, 1.25); ratios make steps differ by the same proportion, which is how size differences are judged; no ratio is proven best; dense apps use smaller ratios, round to whole pixels. Roles rather than raw sizes (Material: display, headline, title, body, label). Line height is unitless in CSS, about 1.5 for body and 1.1 to 1.3 for large text (bigger text needs relatively less); longer lines need more. Measure 45 to 75 characters (`max-width: 65ch`, and `ch` is the width of "0", so only approximate). Letter spacing: tighten large headings slightly, loosen all caps. `rem` follows the user's setting; `clamp()` for fluid headings, keeping a `rem` part so zoom still works. WCAG 1.4.12: text must survive line height 1.5, paragraph 2×, letter 0.12×, word 0.16× set by the user; so no fixed-height text boxes. Apple's defaults: iOS 17pt default, 11pt minimum; macOS 13 and 10.
- **Why it's like this:** long lines make the return sweep miss; tight lines make the eye land on the wrong one.
- **Walk through:** Compute a 16px × 1.25 scale and assign roles. Fix one paragraph in three changes.
- **People get wrong:** px line height; light grey thin text as "elegant"; five weights; treating a ratio as a law.
- **Practise:** keep `demo`, `predict`, `web`, `studio`, `inspect`; add `code js` `scale(base, ratio, steps)`; last: `web` article that passes the text-spacing override.
- **Sources:** https://developer.apple.com/design/human-interface-guidelines/accessibility.md ; https://www.w3.org/TR/WCAG22/

### 08 colour (deepen) Colour and contrast
- **Goal:** Measure whether colours can be read and explain the number.
- **Needs:** hierarchy.
- **Teach:** Three cone types; screens mix red, green, blue light. Hue, saturation/chroma, lightness. HSL "lightness" isn't perceived lightness (pure yellow and pure blue are both 50%; their relative luminances are 0.93 and 0.07). Relative luminance L = 0.2126R + 0.7152G + 0.0722B after undoing the sRGB curve (≤0.04045: /12.92, else ((v+0.055)/1.055)^2.4). Contrast = (lighter+0.05)/(darker+0.05), 1 to 21. AA: 4.5 normal text, 3 large (18pt = 24px, or 14pt bold ≈ 18.66px) and 3 for UI parts and graphics needed to understand (1.4.11); AAA 7 and 4.5. Never round 4.48 up. Disabled controls and logos are exempt. Text over images needs a scrim. Colour never alone (1.4.1); red-green deficiency is common in men. Accent means "you can act"; neutrals carry the screen; status colours carry a word too.
- **Why it's like this:** WCAG's 4.5 is the 3:1 ISO/ANSI level times about 1.5, the contrast loss at 20/40 vision. WCAG 3 has no chosen contrast method yet (APCA is not in the draft, April 2026), so test against 2.2.
- **Walk through:** #767676 on white: L ≈ 0.181, 1.05/0.231 = 4.54. #777777: 4.48, fails. White on #ff0000 is 4.0.
- **People get wrong:** judging by eye; HSL lightness; a key that names colours; APCA as the legal rule.
- **Practise:** keep `sort`, `inspect`, `studio`; split the `code js` into `luminance` then `contrast`; `quiz` which pairs pass at which size; `code js` pick black or white text for any background.
- **Sources:** https://www.w3.org/TR/WCAG22/ ; https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html ; https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html

### 09 colour-themes (new) Palettes and dark themes
- **Goal:** Build a palette of tonal steps and a dark theme that stays readable.
- **Needs:** contrast, roles.
- **Teach:** A palette = neutrals (8 to 10 steps), accent steps, status steps. Build steps by lightness first; `oklch(L C H)` uses perceived lightness, so equal L looks about equally light across hues (chroma may need reducing where sRGB can't show it). Semantic names (surface, surface-raised, text, text-muted, border, action, on-action, danger) point at steps. Dark isn't inversion: use dark grey rather than pure black, off-white text, raised surfaces get lighter (shadows barely show), accents lighter and less saturated, recheck every pair. `prefers-color-scheme`, `color-scheme`, a user override that wins. Research (summarised by NN/g): for normal vision light mode usually performs better, especially small text; some low-vision readers do better with dark; offer a choice.
- **Why it's like this:** bright text on black can appear to bloom for some readers; this is commonly linked to astigmatism, but treat that link as unverified.
- **Walk through:** One blue from 50 to 900 in oklch. Map a light card to dark token by token.
- **People get wrong:** inverting; dark mode is always easier on eyes; one accent value for both themes.
- **Practise:** `demo` oklch vs hsl ramps; `fill css` token values; `spot` a hard-coded colour that breaks dark; `code js` check all token pairs, returning failures; `web` dark theme by tokens only; unit task `web` restyle a page's space, type and colour from tokens (contrast tested in both themes).
- **Sources:** https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch ; https://www.nngroup.com/articles/dark-mode/

### 10 states (deepen) Components and their states
- **Goal:** Choose the right control and design all its states and all the screen's states.
- **Needs:** contrast, grouping.
- **Teach:** Choosing: checkbox (independent, applies on submit), switch (takes effect at once), radio (one of a few, all visible), select (one of many), tabs (switch views of the same thing), dialog (blocks, for decisions; focus moves in, Escape closes, focus returns), toast (brief, never the only record of an error or the only Undo), tooltip (extra only, must work on focus and be dismissable). Control states: rest, hover, focus-visible, active, disabled, selected, loading, error. Focus must be visible (2.4.7) and not hidden under sticky bars (2.4.11). Disabled removes it from tab order and explains nothing. Screen states: first-run empty, no results, loading, partial, error, offline, success, too much. Response limits: 0.1 s feels instant, 1 s keeps flow, 10 s is the edge of attention; show progress beyond that. Optimistic update needs a rollback.
- **Why it's like this:** native elements bring keyboard and names for free.
- **Walk through:** A "Save" button through each state. A list screen's state table.
- **People get wrong:** switch with a Save button; dialog for information; only the happy case; hover-only controls.
- **Practise:** keep `quiz`, `sort`, `studio`, `web`×2, `inspect`; add `sort` pick the control; `web react` a component with loading, empty, error, data.
- **Sources:** https://www.w3.org/TR/WCAG22/ ; https://www.nngroup.com/videos/3-response-time-limits-interaction-design/

### 11 forms (deepen) Forms people finish
- **Goal:** Build a form with the fewest fields, clear labels and errors that help.
- **Needs:** states.
- **Teach:** Every field has a user of the answer. One column; field width hints at length. Visible label above; hint under label; placeholder is not a label. `type`, `inputmode`, `autocomplete`. Accept spaces, dashes and case, then normalise (Postel). Validate on leaving or on submit, not mid-word; clear once fixed; keep input; `aria-invalid`, `aria-describedby`, error summary with links and focus on submit. Never require retyping what was given (3.3.7); sign-in must allow paste and password managers (3.3.8). Names, addresses and dates don't fit one country's pattern. Server validates again. Long forms: steps, save, review page.
- **Why it's like this:** each field costs typing and doubt.
- **Walk through:** Cut a 12-field booking to 5. One error message rewritten three times.
- **People get wrong:** asterisks without explanation; disabled submit; `type="number"` for codes; strict name patterns.
- **Practise:** keep current set; add `code js` normalise a phone or card number; `quiz` 3.3.7.
- **Sources:** https://www.w3.org/TR/WCAG22/

### 12 finding-the-way (deepen) Finding the way
- **Goal:** Arrange and label pages so people can predict where things are.
- **Needs:** scanning, recognition.
- **Teach:** Information architecture vs navigation. Ways to organise: by topic, task, audience, time, alphabet. Labels in users' words; each link predicts its page (information scent). Hick's law: choice time grows with the log of the number of equal choices, so a sorted, grouped long list beats a deep tree; it doesn't apply to reading an unordered list, which is linear search. Global, local, breadcrumb, pagination vs infinite scroll (footer and position lost). URLs, Back, deep links, `aria-current`, skip link. Card sort builds, tree test checks. Search: empty results must offer a way on.
- **Why it's like this:** people guess a path from words.
- **Walk through:** Turn 14 pages into a two-level menu; a tree-test result read.
- **People get wrong:** three-click rule; company words; hamburger on wide screens.
- **Practise:** keep current; add `code js` score a tree test (success and directness from paths).
- **Sources:** https://lawsofux.com/

### 13 feedback-motion (new) Feedback and motion
- **Goal:** Answer every action, and animate only to explain.
- **Needs:** states.
- **Teach:** Don Norman's terms: affordance (what can be done), signifier (what shows it), mapping, feedback, conceptual model; slips (right aim, wrong action) vs mistakes (wrong aim), prevented by constraints and Undo respectively. Feedback near the action and in text; `aria-live` for status. Motion jobs: show where something came from, confirm, direct attention. NN/g durations: about 100 ms for toggles, 200 to 300 ms for modals, mostly 100 to 400 ms, exits a little shorter. Ease-out for entering, linear looks mechanical. Animate `transform` and `opacity` (cheap); not `width`/`top`. `prefers-reduced-motion`: replace movement with a fade (2.3.3 is AAA); nothing flashes more than 3 times a second. Peak-end: finish flows well.
- **Why it's like this:** instant jumps lose the link between before and after; long ones make people wait every time.
- **Walk through:** A drawer at 800 ms linear vs 250 ms ease-out. An Undo toast vs a confirm dialog.
- **People get wrong:** animation as polish; confirm dialogs prevent errors; spinner as feedback for everything.
- **Practise:** `demo` durations; `sort` slip or mistake; `fill css` transition; `spot css` animating `left`; `web` add reduced-motion rule; `web` delete with Undo; `open` critique a celebratory 3-second animation. Note for writer: the checker can't switch the motion preference, so test for the `@media` rule via `source`.
- **Sources:** https://www.nngroup.com/articles/animation-duration/ ; https://www.w3.org/TR/WCAG22/

### 14 mobile (new) Designing for thumbs
- **Goal:** Make a phone screen that can be tapped, typed into and used on the move.
- **Needs:** grids, forms, navigation.
- **Teach:** Fitts's law: time = a + b·log2(2D/w); big and near is fast; screen edges are effectively huge for a mouse, not for a finger. Targets: WCAG 2.5.8 AA 24×24 CSS px or enough spacing; Apple 44×44 pt default (28 minimum on iOS); Android 48×48 dp with 8 dp apart. These units differ. Padding grows the target without growing the icon. No hover. Every gesture (swipe, drag, pinch) needs a visible alternative (2.5.7). Primary actions within reach; destructive ones apart. Keyboards cover half the screen; safe areas; interruptions, poor network, sunlight. Tab bar for a few top places. Follow platform conventions (back, sheets) over copying one platform to the other.
- **Why it's like this:** a fingertip covers its target and is far less precise than a pointer.
- **Walk through:** Compute index of difficulty for two buttons. Fix a row of 16px icons.
- **People get wrong:** "thumb zone" maps as law (grips vary); 44, 48 and 24 confused; hiding key actions in gestures.
- **Practise:** `code js` Fitts index; `quiz` which rule applies; `inspect` cramped toolbar; `web` enlarge targets (test with `rect`); `web` add button beside swipe; `studio` a phone checkout.
- **Sources:** https://www.nngroup.com/articles/fitts-law/ ; https://developer.apple.com/design/human-interface-guidelines/accessibility.md ; https://support.google.com/accessibility/android/answer/7101858 ; https://www.w3.org/TR/WCAG22/

### 15 data-display (new) Tables, charts and dashboards
- **Goal:** Show numbers so the reader's question is answered by looking.
- **Needs:** hierarchy, colour, pop-out.
- **Teach:** Ask the question first: one number, compare, trend, relationship, exact lookup. Position and length are judged well; angle and area poorly; colour has no natural order for hue. So: bar (from zero), line (needn't be zero, label the axis), scatter, table for exact values; avoid 3D, gauges, many-slice pies. Label directly, sort bars by value, grey all but the point. A number needs a comparison, unit and date. Tables (NN/g's tasks: find, compare, view or edit one, act on many): identifier first, sticky header, right-aligned tabular figures, filters visible when active, batch actions. Real `<th scope>`; a chart needs a text summary or table.
- **Why it's like this:** pre-attentive features differ in accuracy.
- **Walk through:** Same five values as pie and sorted bar. A truncated y-axis exaggerating 2%.
- **People get wrong:** every metric on the dashboard; pies for comparison; dual axes; averages without spread.
- **Practise:** `sort` chart for question; `inspect` misleading chart; `code js` bar widths and number formatting with `Intl`; `web` accessible table with sort and `aria-sort`; `web` SVG bar chart; unit task `open` one-screen dashboard for a shop owner, with what was left out.
- **Sources:** https://www.nngroup.com/articles/dashboards-preattentive/ ; https://www.nngroup.com/articles/data-tables/

### 16 people (deepen) Who it's for
- **Goal:** Plan and run interviews and observation, and turn notes into findings.
- **Needs:** nothing new.
- **Teach:** Attitudes vs behaviour; qualitative (why) vs quantitative (how many). Interviews, contextual inquiry, diary, survey, analytics: what each can't tell. Ask about the last time; neutral follow-ups; silence. Recruit people who match and who gave up. Consent, recording, minimal personal data. Synthesis: one note per observation, affinity grouping, finding = observation + evidence count + why it matters. Jobs statement, journey map, persona only from data. Competitive review: how others solve the job, what to borrow and why.
- **Why it's like this:** people predict their own behaviour badly and want to be polite.
- **Walk through:** Six raw notes grouped into two findings.
- **People get wrong:** five interviews give percentages; users design the solution; leading questions.
- **Practise:** keep `sort`, `chat`, `inspect`, `open`; add `sort` affinity grouping and `quiz` method for a question.
- **Sources:** https://hci.stanford.edu/courses/cs147/2025/au/calendar.html

### 17 from-idea-to-prototype (deepen) From idea to prototype
- **Goal:** Frame the problem, compare several ideas and build the cheapest test.
- **Needs:** findings, jobs.
- **Teach:** Problem statement (who, when, what, why) and "How might we" at the right width. Diverge before converge; sketch 6 to 8. Choose with criteria (value, effort, risk). Riskiest assumption first. User flow with error branches. Fidelity is several separate dials (looks, interactivity, data). Paper test: a person plays the computer. "Wizard of Oz" for AI or back ends. AI tools can draft screens fast; check them for states, labels, contrast and invented content, and don't let a polished draft end the exploring.
- **Why it's like this:** change is cheapest before code.
- **Walk through:** One finding to HMW to three sketches to one assumption to a test.
- **People get wrong:** high fidelity first; prototype as product; one idea refined.
- **Practise:** keep current; add `open` choose a prototype for a voice assistant idea.
- **Sources:** https://hci.stanford.edu/courses/cs147/2025/au/calendar.html

### 18 words (deepen) Words in the interface
- **Goal:** Write labels, errors, empty states and confirmations that are understood when scanned.
- **Needs:** scanning, states.
- **Teach:** Front-load; verb + noun buttons; same word for same thing; sentence case; plain words; numbers as digits; dates with month words; voice stays, tone changes with stress. Error = what happened + how to fix, no blame. Confirmation names the object. Alt text: what the image does here; empty `alt` for decoration. Translation: room to grow, whole sentences, `Intl` for plurals, dates, money.
- **Why it's like this:** people read a few words and act.
- **Walk through:** Rewrite a permission request in three passes.
- **People get wrong:** words last; "OK/Cancel"; English plural logic.
- **Practise:** keep current; add `sort` alt text choices.
- **Sources:** https://www.nngroup.com/articles/text-scanning-patterns-eyetracking/

### 19 testing (deepen) Test it with people
- **Goal:** Plan, moderate, analyse and report a usability test.
- **Needs:** tasks, severity, prototypes.
- **Teach:** Formative (find problems) vs summative (measure). Moderated vs unmoderated. Task = goal with no interface words; success defined beforehand. Think aloud; answer questions with questions. 1-(1-p)^n and its assumptions (same p, independent). Severity = frequency, impact, persistence, 0 to 4. Heuristic evaluation: Nielsen's ten, listed in full; several evaluators independently. Metrics: success rate with its count, time, errors, SUS (0 to 100, not percent). Small samples: give "3 of 5", not "60%". A/B: one change, metric and size fixed in advance, don't peek; says which, not why.
- **Why it's like this:** designers can't unknow their design.
- **Walk through:** Five sessions into a findings table. The peeking example.
- **People get wrong:** testing opinions; helping; five users proves it; significant = large.
- **Practise:** keep current; add `code js` success rate and severity ranking; all ten heuristics as `sort`.
- **Sources:** https://www.nngroup.com/articles/ten-usability-heuristics/

### 20 for-everyone (deepen) Design for everyone
- **Goal:** Check a screen against the main accessibility needs and refuse tricks.
- **Needs:** contrast, focus, targets, motion, forms.
- **Teach:** Permanent, temporary, situational. WCAG 2.2 (W3C Recommendation, 12 December 2024): Perceivable, Operable, Understandable, Robust; levels A, AA, AAA; AA is the usual target. Keyboard: all functions, order, no trap. Name, role, state; landmarks, headings; native first, ARIA only to fill gaps. Alt text, captions, transcripts. Reflow, 200% text, time limits adjustable (2.2.1). Right to left with logical properties. Automated checkers find only part; test by keyboard and a screen reader. Dark patterns by name; consent as easy to refuse as give.
- **Why it's like this:** the same page is read by eyes, ears and fingers.
- **Walk through:** Audit one card by keyboard, then screen reader, then zoom.
- **People get wrong:** passing a scanner = accessible; ARIA everywhere; overlays fix it.
- **Practise:** keep current; unit task `web` fix a sign-up page with six seeded failures (labels, focus, contrast, target, reflow, error text).
- **Sources:** https://www.w3.org/TR/WCAG22/

### 21 design-systems (deepen) Design systems
- **Goal:** Define tokens and a component with its states, variants and rules of use.
- **Needs:** palettes, components.
- **Teach:** Three layers: primitive, semantic, component tokens (only when needed). Name by job. Design Tokens Community Group format 2025.10 (stable, community report, not a W3C standard): JSON with `$value`, `$type`, aliases like `{color.blue.600}`. Component anatomy, variants vs states vs props; composition over endless variants. Documentation: when to use, when not, states, content rules, keyboard behaviour. Versioning, deprecation, contribution. Figma variables and modes, variant properties, Code Connect.
- **Why it's like this:** one change in one place; tools can exchange tokens.
- **Walk through:** A rebrand with and without semantic tokens.
- **People get wrong:** system = component library; tokens for every value; frozen rules.
- **Practise:** keep current; add `code js` resolve token aliases, detecting cycles.
- **Sources:** https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/ ; https://www.designtokens.org/tr/2025.10/

### 22 handoff-critique (new) Handoff and critique
- **Goal:** Give a developer what they need and get feedback that improves the work.
- **Needs:** states, tokens.
- **Teach:** Handoff is a conversation started early, not a file. Deliver: flow, every state, narrow and wide behaviour, content limits, tokens not hex values, names and focus order, keyboard behaviour, data needed, open questions, what's out of scope; then review the built thing (design QA) and file differences with expected vs actual. Critique (NN/g): presenter states goal, stage and the feedback wanted; facilitator keeps scope; recorder notes. Comments: observation, effect on the goal, question or suggestion; separate preference from problem. Receiving: thank, clarify, decide, report back. Portfolio case study: problem, your role, options, evidence, result, honest limits.
- **Why it's like this:** what isn't specified gets decided by accident.
- **Walk through:** "I don't like the blue" turned into useful feedback. A spec for one card.
- **People get wrong:** pixel pictures are a spec; critique = approval; defending every point.
- **Practise:** `sort` useful or not; `chat` run a critique that drifts; `inspect` a spec with gaps; `open` write states and notes for a search box; `chat` developer says it can't be built by Friday; `open` case study outline.
- **Sources:** https://www.nngroup.com/articles/design-critiques/

### 23 terminus (deepen, capstone) Terminus: redesign a clinic
- **Goal:** Take a failing booking site from findings to a tested, accessible redesign and defend it.
- **Needs:** all units.
- **Teach:** No new rules; recall the order: problem, rank, flow, layout, states, words, checks, measure.
- **Why it's like this:** real work arrives mixed.
- **Walk through:** One finding traced to a design change, a check and the number that would show it worked.
- **People get wrong:** polishing before fixing blockers; cutting fields without asking.
- **Practise:** keep `sort`, `studio`, `web`, `chat`; add `web` the keyboard time picker (radio group), checked at 320 px; `open` test plan and success measures.
- **Sources:** https://www.w3.org/TR/WCAG22/

### what-design-is (new) What a designer does
- **Goal:** Follow one problem from complaint to proof; tell UX, UI and product design apart.
- **Sources:** https://nextleap.app/blog/hiring-trends/ui-ux-designer-skills-2027-what-job-descriptions-ask-for/ ; https://www.nngroup.com/articles/state-of-ux-2026/

### pictures-icons (new) Pictures, icons and depth
- **Goal:** Choose pictures and icons that do a job, keep words on them readable, show height with shadow.
- **Sources:** https://www.nngroup.com/articles/icon-usability/ ; https://developer.mozilla.org/en-US/docs/Web/CSS/object-fit

### figma-layout (new) Figma: frames and auto layout
- **Goal:** Build a card in Figma that survives other text and widths, and read it as CSS.
- **Sources:** https://help.figma.com/hc/en-us/articles/360040451373-Guide-to-auto-layout-in-Figma ; https://help.figma.com/hc/en-us/articles/13838684089751-Starter-plan-overview

### rebuild (new) Rebuild a great screen
- **Goal:** Copy a screen exactly to learn why each part is the way it is, then use it on another subject.

### flows (new) Flows: every screen, in order
- **Goal:** Map a task with its wrong turns and list every screen and state.
- **Sources:** https://www.nngroup.com/articles/user-journeys-vs-user-flows/

### figma-components (new) Figma: components and prototypes
- **Goal:** Components, properties, variables, and a prototype people can try.
- **Sources:** https://help.figma.com/hc/en-us/articles/5579474826519-Explore-component-properties ; https://help.figma.com/hc/en-us/articles/360056440594-Create-and-use-variants ; https://help.figma.com/hc/en-us/articles/15343816063383-Modes-for-variables

### measuring (new) Did it work?
- **Goal:** Choose a number that shows whether a design helped and read it honestly.
- **Sources:** https://research.google/pubs/measuring-the-user-experience-on-a-large-scale-user-centered-metrics-for-web-applications/ ; https://www.nngroup.com/articles/success-rate-the-simplest-usability-metric/

### design-with-ai (new) Designing with AI
- **Goal:** Brief an AI for real users, work in approved steps, judge the result.
- **Sources:** https://www.nngroup.com/articles/ai-prototyping/ ; https://www.atlassian.com/blog/ai-at-work/atlassians-design-md-is-here-what-we-learned-testing-portable-design-context-in-practice ; https://arxiv.org/abs/2603.13036

### case-studies (new) A portfolio that gets read
- **Goal:** Turn a project into a case study that is understood in a minute and believed in ten.
- **Sources:** https://www.nngroup.com/articles/ux-design-portfolios/ ; https://help.dribbble.com/en/articles/11062601-creating-dribbble-shots

### design-interviews (new) The design interview
- **Goal:** Present a project, critique an app, solve a whiteboard problem aloud.
- **Sources:** https://www.uxdesigninstitute.com/blog/what-to-expect-ux-job-interview/ ; https://www.nngroup.com/articles/state-of-ux-2026/

## Pictures needed (`src/ui/sims.tsx` has none for design)
Lessons can be written with `@demo html` without them; in order of value:
- `fovea`: page blurred except a circle following the pointer (how-people-see).
- `popout`: timed search for a target among distractors (how-people-see).
- `contrast`: two colour pickers, live ratio and sample sizes, colour-blind and grey previews (colour, colour-themes).
- `typescale`: base, ratio, measure, line height sliders (type).
- `fitts`: tap targets of varying size and distance, plot the times (mobile).
- `easing`: duration and curve comparison (feedback-motion).
