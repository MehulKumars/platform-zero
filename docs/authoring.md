# Writing for Platform Zero

The first real learner opened the first lesson and found ports, DNS and a program with `createServer` before he'd seen one line of HTML. He said: it's text on text on text, things are used that I can only know later, and it doesn't teach. This guide exists so that never happens again.

A lesson teaches **one thing**, in small parts, to someone who knows only what came before it. They see it, they do it, and at the end they can use it without help.

Read these five first. They are the standard, for size, tone and form:

- `content/web/*-first-page.md`: the very first lesson
- `content/web/*-first-css.md`: a new language, taken apart
- `content/web/*-how-the-web.md`: an idea with no code in it
- `content/js/*-first-program.md`: programming from nothing
- `content/js/*-closures.md`: a deep subject, still in small parts

Facts about versions are in `docs/research/web-stack.md`. Front matter of every lesson written this way has `v: 2`. The checker then holds it to the numbers below.

## How a lesson is built

The page shows **one part at a time**. Every `## heading` starts a part, and the headings are the list of parts on the left. What comes before the first heading is the part "Start here".

1. **3 to 6 parts, one idea each.** If you need "also" to describe a part, it's two parts.
2. **Every part has three things, in some order:** a few sentences, something to look at, something to do. A part without something to do isn't finished.
3. **Text in sections.** The first learner doesn't mind reading. He minds a wall. 1 to 3 short paragraphs belong together under a heading. Then comes a picture, an example, an exercise or a `### subheading`. Never more than 130 words without one of those, never a paragraph over 65 words, most of them under 40. A part with more to explain gets two or three `### subheadings`, each saying what its section is about.
4. **Something to look at in every part.** Code beside its result, a labelled piece of code, a drawing, a diagram, a step-by-step walkthrough. If you explain how something works or fits together and there's no picture, draw one (`@pic`, `@flow`, `@nest`). Not decoration: a picture that shows the thing.
5. **Example first, rule after.** Show the real thing working, let them notice, then say what the rule is. A definition is the last thing that arrives, not the first.
6. **10 to 15 minutes** in the beginner courses, up to 20 later. 4 to 8 things to do, of 3 kinds or more, and at least one where they write something themselves.
7. **The first thing to do is safe.** Everybody gets it right and something visible happens. The last one has less help than the others and combines the parts.
8. **At most 5 or 6 new words**, each in an `@word` in the part where it's first needed.

Headings are short (42 characters at most) and say what the part is about in plain words: "Tags come in pairs", "Pressing Enter isn't enough". Not "Introduction", not "Understanding elements", not a full sentence with a comma.

### Nothing before its time

This is the rule we broke most. You may only use what an earlier lesson of the course (or one in `needs`) has taught, or what this lesson explains.

- That counts for words, tags, attributes, CSS properties, keywords, methods, and for what's in the files of an exercise. If a page needs `<meta charset>` to work and nobody has explained it, leave it out, or put it in a file they don't see.
- Explain a new piece in the text **before** the exercise that needs it, and name it in code marks there: `` `gap` ``.
- If the best example needs something they don't have yet, take another example.
- `node scripts/order.ts <lesson>` lists everything that's used before it's explained. It must be empty. Don't silence it by dropping a word into a sentence: explain it or don't use it.
- Don't talk about what comes later, except in one short sentence where they'd otherwise wonder.

### Enough detail, in the right place

Short doesn't mean thin. After the lesson they must be able to do the thing, so say what every piece they type is for. Never type something for them and pass over it.

- What does each part of the code do? Use `@anatomy` the first time a form appears.
- What happens, in what order? Use `@walk` for programs, `@flow` for who asks whom, `@nest` for boxes in boxes.
- What goes wrong most often, and how does it look when it does? Every lesson has one of these, as a `@spot`, a `@predict` or a broken page to fix.
- Why would anyone do this? One sentence with a real use, near the start.
- The exact rule with all its cases, the history and the rare exceptions go in one `@deep` near the end, or in the later lesson that's about them. Don't put them in the way.

### A lesson in outline

This is one good order. Vary it, or every lesson feels the same.

> **Start here**: something real that they want, shown working (`@see`). One easy question about what they see.
> **Change it**: the same thing in an editor, with one small change to make.
> **How it's made**: the pieces and their names (`@anatomy`, `@word`). A question that needs the names.
> **What goes wrong**: the common mistake, met on purpose.
> **On your own**: a small build from an almost empty file, with a list of what's wanted.
> `@ask` with 2 or 3 real questions, then the cards.

A **checkpoint** (`checkpoint: yes`) has no new theory. A client or a friend wants something, and they build it in 2 to 4 steps that use the whole unit, each step a part. A **capstone** (`capstone: yes`) is the same for the whole course.

### Later courses

A lesson for someone who already programs can go faster and deeper: real code, trade-offs, what breaks at work, what an interviewer asks. The parts, the pictures and the limits on text stay the same. Say **when to use it and when not to**, and give the reason, because that's the difference between a junior and a senior.

## Voice

Write the way a good colleague explains something at your desk: calm, concrete, friendly, brief.

- Plain words, short sentences, contractions, "you". If a ten-year-old's word exists, use it: "use", not "utilise"; "start", not "initialise", unless that's the word they need to learn.
- Say the thing. No "In this lesson we will", no summary at the end, no cheering ("Great job!"), no exclamation marks.
- **No em dashes or en dashes** in prose. Use a full stop, a comma or "and". Write ranges as "10 to 20".
- Never use: delve, dive in, leverage, seamless, robust, powerful, under the hood, simply, just (as in "just do"), obviously, easy, basically, crucial, game-changer, "it's important to note".
- No metaphors stretched over a paragraph, no "Think of X as a Y". A real example beats a comparison.
- Don't write "not just X but Y", "X isn't Y, it's Z" as a reflex, lists of three for rhythm, or a clever closing line. Say what's true and stop.
- Feedback under an answer says why, in one or two sentences, and never scolds. A wrong answer has a reason: name it.
- `##` headings in sentence case. No emoji. Vary how you open. Two lessons in a row never start the same way.
- Use small, real situations (a café's page, a gym's opening hours, a list of parcels) with real words in them. Never foo, bar, lorem ipsum, "Item 1". Change the situation between lessons. Names from all over the world.
- All content is original. Don't copy text, exercises or examples from docs, courses or books.

## File layout

`content/<line>/NN-slug.md`. The id is `<line>/<slug>`; the number only sorts. Front matter:

```
---
title: Short name
goal: Verb first, one line.
min: 12
v: 2                              (always)
needs: react/state, js/async      (optional, ids that really are needed; lessons before it in the same course count already)
checkpoint: yes                   (only lessons that end a unit with mixed practice)
capstone: yes                     (only the last lesson)
---
```

Blocks start with `@kind` and end with `@end` on its own line. `== name` starts a section inside a block. The number in the file name is the lesson's number in `docs/plan/<course>.md`. Text outside blocks is Markdown, tables included. Bold a word only where you explain it: the checker takes bold as "explained here". Formulas: `\( a^2 \)` inside a sentence, or a fence with the language `math` (LaTeX notation, shown as real mathematics); explain every symbol in words next to it. Fenced code can be `js ts jsx tsx html css json vue svelte sql py go cpp`; other languages show without colours.

## Blocks to look at

**`@see html Caption`** the code beside the real page. This is the block you'll use most in HTML and CSS lessons.

```
@see css Space inside the box
.note {
  padding: 24px;
}
== html
<p class="note">Closed on Mondays.</p>
== note
One line under the picture, only if it needs one.
@end
```

`@see html` shows HTML; add `== css` to show its CSS too. `@see css` needs `== html` for the page it styles. `== style` is CSS that works but isn't shown (use it to make a box visible, never to hide something they need). `== quiet` leaves the page out. `== pic name.svg` followed by SVG code gives the page a picture file. For `js ts py sql go cpp` write the program and what it shows: `== output`. It's really run and must match.

**`@anatomy css Caption`** one to three lines of code with brackets under the pieces and a name for each:

```
@anatomy css One rule, taken apart
h1 { color: teal; }
== part h1 :: Selector | Which elements this is about.
== part color :: Property | What you want to change.
== part teal :: Value | What to change it to.
@end
```

Write ` #2` after the text for the second time it appears. 2 to 6 parts, short names.

**`@flow Caption`** who asks whom, from top to bottom. `== between Browser | Server`, then `== steps` with `1 > 2 the text` or `1 . does something alone`, then an optional `== note`. 2 to 4 sides, 2 to 7 steps, short lines.

**`@nest Caption`** then HTML. It draws every element as a box inside its parent. For showing what's inside what.

**`@pic Caption`** a drawing, as SVG, for everything the other blocks can't show: the four layers of a box, where a file lives, what's inside a request, a page on a phone and on a laptop.

```
@pic One box, four layers
<svg viewBox="0 0 460 230">
  <rect class="dash" x="10" y="10" width="440" height="210" rx="8"/>
  <text x="230" y="34">margin</text>
  <rect class="mark" x="60" y="46" width="340" height="140" rx="8"/>
  <text x="230" y="70">padding</text>
  <rect class="main" x="110" y="84" width="240" height="70" rx="6"/>
  <text class="big" x="230" y="126">content</text>
</svg>
== alt
The content sits in the middle. Padding is around it, and margin is around that.
== note
One line under it, if it needs one.
@end
```

Colours come only from classes, so that it works on light and dark: `box` (a plain card), `main` (the thing it's about, in the course's colour), `mark` (what to look at), `good`, `bad`, `dash`, `open` (no fill), `solid` (a filled dot or arrowhead). Text: nothing (16 px, centred), `start`, `end`, `big`, `soft`, `code`. No `fill`, `stroke`, `style` or `font-size` attributes. The `viewBox` is at most 480 wide, or the text is too small on a phone. Work out the coordinates: nothing overlaps, text fits in its shape (about 8.5 units per character, `code` 9, `big` 11), lines end at the edges of shapes and not in the middle, and there's equal space all around. Few shapes, few words, one idea. `== alt` says in a sentence what it shows.

**`@word term, other forms :: meaning`** on one line. A new word and what it means, in one plain sentence with an example in it. In other lessons the word gets dots under it and a tap shows this meaning. `~` in front (`@word ~row, rows ::`) for a word that also has an everyday meaning, so it isn't marked elsewhere. Put several under each other and they become one list.

## Blocks that explain

**`@rule What it governs`** … Markdown … `@end`. The rule in a box: a short list or a small table, 150 words at most. Not in every lesson. Use it where someone will come back to look it up.

**`@why Why it's like this`** … `@end`. The problem the designers had, what they chose and what it costs. 40 to 120 words, and only when the reason helps them remember. Only claim history you've checked in a source.

**`@deep Title`** … `@end`. Closed by default. For the exact specification, history, performance, rare cases. A beginner can skip it without missing anything needed later. Don't hide something here that an exercise needs. One per lesson at most.

**`@walk LANG Title`** steps the reader goes through one by one. Every step has an explanation, and state lines that start with `| `:

```
@walk js Adding up a list
What the loop does, one round at a time.        (optional introduction)
== code
let total = 0;
for (const n of [4, 7]) {
  total = total + n;
}
console.log(total);
== step 1
| total = 0
The total starts at 0, because nothing has been added yet.
== step 2
| n = 4
The loop takes the first item and calls it `n`.
== step 3
| total = 4
| ask: What will total be after the next round? :: 11 | 7 | 47
The right side is worked out first, 0 + 4, and then stored in `total`.
== step 5
| n gone
| out: 11
After the last item the loop ends, and `n` no longer exists.
@end
```

- `== step 3` lights up line 3 of `== code` (or `== step 3 4` two lines). Without code, use plain `== step`.
- `| name = value` shows what a name holds. It stays until you change it or write `| name gone`.
- `| out: text` adds a line to the screen. If there is `== code`, it's really run, and all your `out:` lines together must equal what it prints.
- `| row Call stack: main | greet | format` shows a named row of boxes (call stack, queue, list, request chain). A name with "stack" in it marks the last one, any other name marks the first. An empty `| row Queue:` shows "empty".
- `| expr: 1 + «6» - "4"` is for working out an expression. It clears when the walk moves to another line of `== code`. Write one per step: each shows the whole expression after that step, with `«…»` around what just changed. In `js`, `ts`, `py` and `go` each line is evaluated, and all of them must have **the same value and type**. Give names it needs in `== given`. Use `| expr~:` for a line that isn't real code.
- `| ask: question :: right | wrong | wrong` stops and lets them say what comes next. The right one first, they're shuffled. Use one or two per walkthrough. Until they pick, this step's explanation is hidden, and so is any new value or output that says the answer. The rest of the step's state stays visible, so the question can refer to it.
- `LANG` can also be `text`, `http`, `html`, `sh` and so on, for walks through a request, a deployment, a proof. 3 to 10 steps.

**`@viz Title`** a picture of an algorithm, a data structure, a network, a chart, made by running real Python:

```
@viz Where does 23 belong?
One line about what to watch.
== code
(the program shown beside the picture, optional, Python)
== draw
(Python that runs the real algorithm and calls show(...) at the moments worth seeing)
@end
```

`show(line, *parts, note="...", ask=("question", ["right", "wrong"]))`: `line` is the line of `== code` to light up (leave it out without code), `note` is Markdown and says what happened **and why**. Parts: `array(values, i=2, j=5, hi=, ok=, dim=, bad=, window=(l, r))`, `vars(total=3)`, `table({"a": 1}, name="seen", hi="a")`, `stack([...])`, `queue([...])`, `chain([...], prev=0, node=1)` for linked lists, `tree([4, 2, 6, None, 3])`, `heap([...])`, `graph([("A", "B", 4)], at={"A": (0, 0)}, path=, seen=)`, `grid(rows, hi=[(0, 1)], row_names=, col_names=)`, `spans([(1, 4), (3, 6)])` for intervals, `plot(points=, lines=, bars=, x="...", y="...", box=)`, `out("text")`. All of them are documented in `scripts/draw.py`: read it before your first picture. Then run `python3 scripts/frames.py <course>/<slug>`, which saves the pictures in `content/viz/`.
Keep examples small (6 to 12 items, 6 to 25 frames). Compute the values, never type in what the algorithm "would" do. In `graph` and `tree`, keep positions the same in every frame. In `plot`, give a fixed `box`.
Use it well beyond algorithms: request timelines with `spans`, replicas and queues with `graph`, loss curves with `plot`, memory with `grid` and `graph`.

## Activities

**`@quiz Question`** then lines `- wrong | why it's wrong, kindly` and `+ right | why`. Every option needs feedback that teaches. Several `+` make it "choose all". Make wrong options plausible and similar in length.

**`@predict js What does this print?`** code, then `== options` (one per line, `\n` for a new line inside an option), `== output`, `== why`. Languages: `py js ts sql go cpp`. It's really run, in a plain worker: no DOM, no React. Without `== options` they type the answer. Add `== step` sections at the end (written as in `@walk`, using this program as the code) and a wrong answer gets the whole working, step by step; a right one can ask for it. Do this whenever the result needs more than one step of reasoning.

**`@fill js Prompt`** then `== code` with blanks `[[answer||also accepted]]`, `== output`, `== why`. The filled code is run.

**`@order js Prompt`** then `== lines`, `== extra` (distractors), `== output`, `== why`. Only one order may work. **`@order text Prompt`** puts sentences in order (steps of a process): `== lines`, `== why`, nothing is run.

**`@code js Title`** one file with tests: prompt, `== starter`, `== solution`, `== tests` (`check("label", got, want)` per line for py/js/ts), `== hint` (repeat, from nudge to nearly there), `== wrong` (a full wrong program, repeat), `== why`. See `content/js` and `content/ts`-style lessons for the exact form per language.

**`@web KIT Title`** a small project with live preview and checks. Sections:
- prompt text first
- `== file path` files they can edit (the first one opens). `== lock path` files they can read but not change, such as `src/main.jsx`.
- `== solve path` the full new content of each file the solution changes
- `== wrong path | what the learner misunderstood` full content of one file, put on top of the solution. Add `== also path` for a second file. At least one per exercise.
- `== tests`, `== hint` (at least 2), `== why`
- `== goal` (no content) shows the finished page next to theirs. Use it for visual work.
- `== url /path` starts the address bar somewhere else.

**`@demo KIT Title`** a live example they can edit, with `== file`s, `== tests` that prove what the text says about it (learners don't see them), and `== why`.

**Dialogs**: Escape closes an open modal or popover and Tab stays inside it, as in a browser. **Pictures**: only `.svg` files from the workspace or data addresses load. `EventSource` reconnects after 3 seconds, or what `retry:` says, and `close()` reaches the server. **Server stop**: `process.on('SIGTERM', ...)` works, and a check can call `process.emit('SIGTERM')`.

**`@spot LANG Question`** `== code` where the guilty line ends in `//!!` (or `#!!`, `--!!`, `<!--!!-->`, `/*!!*/`), and innocent lines people suspect end in two spaces and `~~ why it's fine`. Then `== why`. One guilty line is best.

**`@sort Prompt`** `== buckets` (one per line, 2 to 4), `== items` as `1 text | why it goes there` where 1 is the bucket number, `== why`.

**`@inspect Title`** they click what's wrong in a drawn screen. `== html`, `== css` (use `:host` for the base; nothing is loaded from the network), `== issues` as `selector :: short label | why it's a problem and what to do`, `== why`. At least 3 issues. No scripts.

**`@studio Title`** they build a page by dragging elements. `== start`, `== solution` (tree text), `== tests` (run on the page it produces), `== hint`, `== why`, optional `== palette kinds`. The tree: two spaces per level, `kind "text" setting=value`. Kinds, settings and allowed values are at the top of `src/studio/model.ts`. The built-in critic must have no "fix" notes about your solution.

**`@term Title`** a simulated terminal with git; see `content/work/02` to `04` for setup and goals.
**`@chat Title`** a conversation with choices and points; see `content/work/08-code-review.md` and `content/fde/02-discovery.md`.
**`@open Prompt`** they write an answer, then compare: `== model`, `== rubric` (lines starting with `- `).
**`@design mission Title`** the system design simulator; missions are in `src/sims/design.ts`.
**`@ask`** `? Question` then the answer. 2 to 4 per lesson. Real questions, honest answers.
**`@card Question :: Answer`** one line, 2 to 4 per lesson, comes back in spaced review. Ask for one fact or one reason that's worth remembering for years.

## Kits for `@web`, `@demo` and projects

| kit | what runs | entry |
|---|---|---|
| `html` | your own `index.html` with linked `.css`, `.js`, `.svg`, more pages; add `@import "tailwindcss";` to a stylesheet for Tailwind 4 | `index.html` |
| `react` | React 19, plus `react-router`, `zustand`, `@tanstack/react-query`, `zod`, `react-dom/server` when imported; `.jsx` or `.tsx`; CSS modules | `src/main.jsx` |
| `vue` | Vue 3.5 with `.vue` files | `src/main.js` mounts on `#app` |
| `svelte` | Svelte 5 with runes | `src/main.js`: `mount(App, { target: document.getElementById('app') })` |
| `angular` | Angular 22, standalone, signals, zoneless; `.ts` files, inline templates | `src/main.ts`; `<app-root>` is in the page |
| `next` | our small model of the Next.js 16 App Router on React's real server components; `app/` files, `'use client'`, `'use server'`, `'use cache'`, `next/link`, `next/navigation`, `next/headers`, `next/cache`, `next/image`, route handlers, `proxy.js` | `app/layout.jsx`, `app/page.jsx` |
| `api` | a server only: `node:http`, `express` 5, `hono` 5 with `@hono/node-server`, `ws`, `node:sqlite`, `node:crypto`, `node:fs`, `zod`, `.env` file | `server.js` (or `export default app`) |
| `fullstack` | React in `src/` and a server in `server/index.js`, same tools | both |

Not available: other npm packages, real files, real sockets, `child_process`, Prisma or Drizzle, a real Next.js build. If a lesson needs to talk about one of those, show the code in a fence and say that it's something to run on your own machine. Type annotations in `.ts` and `.tsx` files are removed, **not checked**, in `@web`. Use `@code ts` when type errors are the point.

Front-end kits can have a `server.js` too. Then `fetch('/api/...')` really goes there and shows up in the network panel. `ws://localhost:3000` and `EventSource` work.

React needs `== lock src/main.jsx` in every React exercise (copy it from `react/02-state.md`).

## Checks in `== tests`

Written in JavaScript. Every `test('name', async () => {})` runs in a fresh page. **The names are shown to the learner as the goals**, so write them as results: "the menu closes with Escape".

- Testing Library: `screen`, `within`, `waitFor`, `fireEvent`; `await user.click(el)`, `user.type`, `user.clear`, `user.keyboard('{Enter}')`, `user.tab()`, `user.hover`, `user.selectOptions`, `user.upload`
- `$('css')`, `$$('css')` (an array), `css(elOrSelector, 'marginTop')` computed style, `rect(elOrSelector)`, `await viewport(390)` resizes the page (it starts at 1024 by 768)
- `expect(x)`: `toBe toEqual toMatchObject toContain toMatch toHaveLength toBeTruthy toBeNull toBeUndefined toBeGreaterThan(OrEqual) toBeLessThan(OrEqual) toBeCloseTo toThrow toBeInTheDocument toBeVisible toHaveTextContent toHaveAttribute toHaveValue toBeChecked toBeDisabled toBeEnabled toHaveFocus toHaveClass toHaveStyle toBeInvalid toHaveAccessibleName`, and `.not`. A second argument to `expect` replaces the message: `expect(x, 'The list should stay sorted').toBe(true)`
- `api.get(url)`, `api.post(url, body, headers)`, `put patch delete options`: gives `{ status, data, text, headers, cookies }`. Redirects aren't followed. Cookies are kept between calls in one test. Headers are always the third argument: `api.get('/me', undefined, { cookie })`.
- `db('select ...', ...params)` reads the exercise's database. `load('src/cart.js')` imports a file (server files on the server side). `source('src/App.jsx')` is the learner's text; use it rarely, only for things that can't be observed.
- Chrome tells an `IntersectionObserver` about changes only every 100 ms or so in these frames: wait 300 ms between scrolls.
- Next.js with `'use cache'`: `await prerenders('/shop')` gives `null` when `next build` would accept the page, or the reason it wouldn't (request data awaited outside `<Suspense>`). Every page of a solution must give `null`.
- `logs()`, `errors()`, `submits` (forms the page sent), `network.slow(200)`, `network.offline(true)` (also changes `navigator.onLine`), `location`, `history`, `await wait(50)`, `await frame()`

Test behaviour, not wording: accept any sensible solution, never one exact way of writing it. Find elements by role and name, as a person would. Think of three different correct solutions and make sure all of them would pass.

## Projects: `content/projects/<id>.md`

```
---
kind: capstone            (4 to 7 milestones)  or  challenge (one milestone, 20 to 60 minutes)
title: ...
pitch: one line, what it is and why it's interesting
line: react               the line it belongs to
kit: react                a kit from the table, or py js ts go cpp sql
level: 2                  1 to 3
hours: 4
skills: a, b, c
needs: react/state        (optional)
stretch: idea; another idea
---
The brief, as a client or teammate would put it. Who needs it, what hurts today, what "done" means.

@start
== file ... / == lock ...
@end

@milestone Name of the milestone
What to build now, and any rule that matters.
== tests
== hint
== solve path
== wrong path | misunderstanding
== why
@end
```

Each milestone's web checks have their own scope, so helpers can share names. `expect.any(Number)`, `expect.stringMatching(/x/)`, `expect.objectContaining({})` work inside `toEqual`. Each milestone builds on the solution of the one before. All earlier tests are run again, so nothing may break. For `py js ts go cpp sql` kits there is one file: `@start` has `== starter`, and a milestone has `== solution` (the whole program so far) and `== tests` in the same form as `@code`.
A capstone should feel like real work: messy input, an edge case the brief mentions in passing, one decision with a trade-off.

## Problems: `content/problems/<slug>.md`

Look at `content/problems/window-peaks.md` for the form. Front matter: `title`, `pattern`, `level` 1 to 3, `core: yes` for the main list, `lesson`, `sig` (types: `int float bool str List Tree`, arrays with `[]`, or a `class`), `time`, `space`, `decoys` (wrong but plausible complexities), `limits`, `cmp` (`set` or `deepset` when order doesn't matter, `float`). Sections: `cases` (the first three are shown; `input => output`), `notes` (one line per shown case, why it's that answer), `hint` (3, from a nudge to nearly there, each a question or an observation, never code first), `solution` (Python, clear names), `brute` (an independent slow solution), `gen` (random inputs), `big` (inputs that a too slow solution can't finish), `wrong`, `approach` (**teach it**: 120 to 300 words, how a person gets from the slow idea to the fast one, and why it's correct), `pitfalls`, `follow` (a harder variation and its answer), and `draw` (a `show(...)` picture of the solution on a small example; the solution is the code beside it).
Every story, name and number is ours. Never copy or paraphrase a statement from LeetCode, NeetCode or anywhere else. Techniques are free, texts aren't.
`python3 scripts/cases.py <slug>` runs your solution, races it against `brute`, builds the hidden cases and plants bugs to see that the cases catch them. `python3 scripts/frames.py p-<slug>` draws the picture.

## Check your work

```
python3 scripts/frames.py js/operators js/equality    # draws the pictures
npm run build
node scripts/order.ts js/operators js/equality        # everything they use before it's explained
node scripts/verify-content.ts --map                  # structure, size, order and links of every lesson, in seconds
node scripts/verify-content.ts js/operators js/equality   # runs every program in these lessons
node scripts/verify-web.ts js/operators                   # runs the web exercises in Chrome
```

Arguments are the beginnings of lesson ids. Never loosen a test to get past the checker. Fix the lesson.

The checker can't read. So read each lesson twice more yourself: once as a beginner who's tired, once as an expert who's picky. For every sentence ask: is it true, always? Is a word used before it's explained? Does the explanation match the code above it? Under an exercise, is every other option really wrong? If you're not sure of a fact, run it or look it up in an official source, and add that source to `content/sources.json`.
