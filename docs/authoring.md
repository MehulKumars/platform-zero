# Writing for Platform Zero

Learners here **do** things. A lesson is a chain of small actions with just enough words between them. Everything you claim is run by a checker before it ships.

Read these first, they set the bar: `content/react/02-state.md`, `content/ux/01-parts-of-a-page.md`, `content/projects/star-rating.md`, `content/js/04-event-loop.md`, `content/work/08-code-review.md`.
Facts about versions and what changed: `docs/research/web-stack.md`. Check anything you're unsure about in the official docs. Never write a version-dependent claim from memory.

## How to teach something

For every lesson, work out these five things before you write:

1. **What will they be able to do afterwards?** That's the `goal`: one line, starting with a verb.
2. **What do people get wrong here?** Pick the two or three misunderstandings that bite most. Build the lesson around them. Each becomes a `predict`, a `spot`, a wrong answer in a quiz, or a `== wrong` file.
3. **What can they try before you explain it?** Open with a guess, a broken thing or a live example. Explain after they've committed to an answer.
4. **What will they ask next?** Put the real questions in `@ask`, near the end.
5. **How do they use it at work?** Use believable situations (a clinic, a café, a bike rental, a support team), and vary them across lessons.

A good shape: hook (guess or broken example) → the idea in a few sentences → a small guided step → the misunderstanding, met head on → an exercise that needs the idea without help → `@ask` → cards. Move from reading, to changing, to writing from scratch.

Size: 5 to 9 activities per lesson, 8 to 16 minutes, 250 to 600 words of prose in total. Use at least 4 different kinds of activity. At least 2 must be hands-on (`web`, `code`, `studio`, `term`), except in lessons that are only about judgement, where `chat`, `sort`, `inspect`, `open` and `studio` take that place. The last lesson of a line (`capstone: yes`, title starts with "Terminus: ") combines the whole line in 2 to 4 larger steps.

## Voice

- Plain words, short sentences, contractions, "you". Explain every technical word the first time, in passing.
- Say the thing. No "In this lesson we will", no summary at the end, no cheering, no exclamation marks, no jokes at the reader's expense.
- **No em dashes or en dashes** in prose. Use a full stop, a comma or "and". Write ranges as "10 to 20".
- Never use: delve, dive in, leverage, seamless, robust, powerful, under the hood, simply, just (as in "just do"), obviously, easy, game-changer, "it's important to note".
- No metaphors stretched over a paragraph, no "Think of X as a Y" openers. A concrete example beats a comparison.
- `##` headings are sentences or plain names, in sentence case. Use 0 to 3 per lesson. No emoji.
- Vary how you open. Don't start two lessons in the same way.
- All content is original. Don't copy text, exercises or examples from docs, courses or books.

## File layout

`content/<line>/NN-slug.md`. The id is `<line>/<slug>`; the number only sorts. Front matter:

```
---
title: Short name
goal: Verb first, one line.
min: 12
needs: react/state, js/async      (optional, ids that really are needed)
capstone: yes                     (only the last lesson)
---
```

Blocks start with `@kind` and end with `@end` on its own line. `== name` starts a section inside a block. Text outside blocks is Markdown. Fenced code can be `js ts jsx tsx html css json vue svelte sql py go cpp`; other languages show without colours.

## Activities

**`@quiz Question`** then lines `- wrong | why it's wrong, kindly` and `+ right | why`. Every option needs feedback that teaches. Several `+` make it "choose all". Make wrong options plausible and similar in length.

**`@predict js What does this print?`** code, then `== options` (one per line, `\n` for a new line inside an option), `== output`, `== why`. Languages: `py js ts sql go cpp`. It's really run, in a plain worker: no DOM, no React. Without `== options` they type the answer.

**`@fill js Prompt`** then `== code` with blanks `[[answer||also accepted]]`, `== output`, `== why`. The filled code is run.

**`@order js Prompt`** then `== lines`, `== extra` (distractors), `== output`, `== why`. Only one order may work.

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

## Check your work

```
cd /home/claude/platform-zero
node scripts/verify-content.ts react/state projects/star-rating    # structure, prose, code in six languages
node scripts/verify-web.ts react/state projects/star-rating        # web, demo, studio, inspect and web projects, in Chrome
```

Arguments are id prefixes. Ignore "unknown stop" lines about routes and "needs unknown lesson" for lessons someone else is writing now. Everything about your own files must be clean. Never loosen a test to get past the checker. Fix the lesson.
Then read each lesson once more as a beginner who's tired, and as an expert who's picky.

Only touch your own files. If the checker or a kit has a bug, don't change `src/` or `scripts/`: work around it and report it.
