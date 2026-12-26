# Architecture

Platform Zero is a static website. There's no server of ours, no database and no account. Everything a learner does, from compiling C++ to calling an Express API, happens inside their own browser. This page explains how that works and why it was built this way.

- [The big picture](#the-big-picture)
- [From a text file to a lesson](#from-a-text-file-to-a-lesson)
- [Running a program](#running-a-program)
- [Running a web project](#running-a-web-project)
- [The pages](#the-pages)
- [What's remembered, and where](#whats-remembered-and-where)
- [From a change to the live site](#from-a-change-to-the-live-site)
- [Where things are](#where-things-are)
- [Decisions, and what they cost](#decisions-and-what-they-cost)

## The big picture

In all diagrams, blue is our own code, amber is code that runs or checks a learner's program, green is something stored, and grey is where things start.

```mermaid
flowchart LR
  subgraph repo["This repository"]
    md["Lessons, problems, projects<br/>Markdown in content/"]
    src["The app<br/>React + TypeScript in src/"]
    tool["Build scripts<br/>scripts/"]
  end
  subgraph build["Building, on GitHub"]
    json["Lessons as JSON"]
    kits["Kits: React, Vue,<br/>Express and others"]
    tc["Compilers and SQLite<br/>as WebAssembly"]
    app["The app, bundled by Vite"]
  end
  pages[("GitHub Pages<br/>static files")]
  subgraph browser["The learner's browser"]
    ui["The page"]
    worker["Web workers<br/>run programs"]
    frame["Sealed frames<br/>run web projects"]
    store[("localStorage<br/>progress")]
    sw["Service worker<br/>works offline"]
  end
  md --> json
  src --> app
  tool --> json & kits & tc
  json & kits & tc & app --> pages
  pages --> sw --> ui
  ui <--> worker
  ui <--> frame
  ui <--> store
  classDef ours fill:#2559bf,stroke:#8fb0f5,color:#ffffff
  classDef runs fill:#fbbe3a,stroke:#b57f08,color:#2a1c07
  classDef keeps fill:#0a693c,stroke:#6cc598,color:#ffffff
  classDef plain fill:#4d5260,stroke:#a3a9b8,color:#ffffff
  class app,ui,sw ours
  class worker,frame,kits,tc runs
  class pages,store,json keeps
  class md,src,tool plain
  style repo fill:none,stroke:#8b93a5,stroke-dasharray:4 4
  style build fill:none,stroke:#8b93a5,stroke-dasharray:4 4
  style browser fill:none,stroke:#8b93a5,stroke-dasharray:4 4
```

Three things follow from "no server":

- **It's free to run and hard to break.** A static host can't run out of database connections.
- **It's private by construction.** There's nowhere for your data to go.
- **The browser has to do the heavy work.** That's why compilers are downloaded, cached and run in workers, and only when a lesson needs them.

## From a text file to a lesson

A lesson is one Markdown file with blocks such as `@see`, `@quiz` and `@web`. [authoring.md](authoring.md) describes the format.

```mermaid
flowchart TD
  a["A lesson<br/>10-box-model.md"] --> b["parse.ts<br/>text and blocks become steps"]
  b --> c["highlight.ts, figures.ts<br/>colours, formulas, diagrams"]
  v["== draw sections in Python"] --> w["frames.py<br/>runs the real algorithm,<br/>saves every step"] --> d
  c --> d["load-content.ts<br/>all lessons, pictures and sources together"]
  d --> e["route.ts<br/>routes get everything their lessons need"]
  d --> g["glossary.ts<br/>words taught earlier get a meaning"]
  e & g --> f["build-content.ts<br/>one small JSON file per lesson"]
  f --> h["lesson.tsx<br/>shows one part at a time"]
  d -.-> x["order.ts<br/>is anything used<br/>before it's explained?"]
  d -.-> y["verify-content.ts<br/>does every program do<br/>what the lesson says?"]
  d -.-> z["verify-web.ts<br/>does every web exercise<br/>work in Chrome?"]
  classDef ours fill:#2559bf,stroke:#8fb0f5,color:#ffffff
  classDef runs fill:#fbbe3a,stroke:#b57f08,color:#2a1c07
  classDef keeps fill:#0a693c,stroke:#6cc598,color:#ffffff
  classDef plain fill:#4d5260,stroke:#a3a9b8,color:#ffffff
  class b,c,d,e,g,f,w ours
  class x,y,z runs
  class h keeps
  class a,v plain
```

Solid lines make the site. Dotted lines are checks: if one fails, nothing is published.

A few details worth knowing:

- **The answer in the lesson is run.** Output shown in a lesson is compared with what the program really prints. A starting point that already passes, or a known wrong answer that gets through, stops the build.
- **Pictures of algorithms come from real runs.** `frames.py` executes the algorithm in Python and records each step. Nobody types in what it "would" do.
- **Each lesson is its own small file**, loaded when it's opened, and fetched ahead of time when you point at a link to it.

## Running a program

Python, JavaScript, TypeScript, SQL, Go and C++ run in a web worker, a thread of its own that can't touch the page.

```mermaid
sequenceDiagram
  actor L as Learner
  participant P as Page
  participant W as Worker
  participant T as Compiler or interpreter
  L->>P: Run
  P->>W: code, checks, language
  opt the first time
    W->>T: download it once, then keep it in the cache
  end
  W->>T: compile and run
  T-->>W: what it printed, errors, check results
  W-->>P: result
  P->>L: output, and what each check wanted
  Note over P,W: Past the time limit the page ends the worker<br/>and starts a fresh one. An endless loop can't freeze anything.
```

| Language | What runs it |
|---|---|
| Python | CPython, compiled to WebAssembly by [Pyodide](https://pyodide.org) |
| JavaScript | the browser itself, inside the worker |
| TypeScript | TypeScript's own checker, then the browser |
| SQL | [SQLite](https://sqlite.org), through [sql.js](https://sql.js.org) |
| Go | Go's own compiler and linker, compiled to WebAssembly |
| C++ | Clang from [YoWASP](https://yowasp.org), with a small WASI layer |

The same runners (`src/run/runners.ts`) are used by the page and by the checks in CI, so a lesson can't pass here and fail there.

## Running a web project

Web lessons have several files: HTML, CSS, components, sometimes a server. They run in an iframe with an **opaque origin**, a page that belongs to nobody.

```mermaid
sequenceDiagram
  actor L as Learner
  participant P as Page (host.ts)
  participant C as Compile worker
  participant F as Sealed frame (frame.ts)
  L->>P: types in src/App.jsx
  P->>C: files, kit, checks
  C-->>P: modules a browser can run
  P->>F: boot message with the modules
  F->>F: loads React, Express, SQLite …
  F-->>P: console, network calls, database rows
  P->>L: the live page and the panels
  L->>P: Check it
  loop every check, in a fresh frame
    P->>F: run one check against the learner's code
    F-->>P: passed, or what was expected and what was there
  end
```

- React, Vue, Svelte, Angular, Express, Hono, Zod, TanStack Query and others are **the real packages**, bundled into single files by `build-kits.ts`.
- `node:http`, `node:fs`, `node:sqlite` and WebSockets are **small stand-ins** inside the frame. A `fetch('/api/…')` in a lesson reaches the learner's own server code without leaving the page.
- Next.js is **our own small model** of the App Router (`src/web/next.ts`) on top of React's real server components. It isn't Next.js. Projects you download use the real one.

## The pages

```mermaid
flowchart LR
  start(("Front<br/>page")) --> today
  subgraph nav["Always one click away"]
    today["Today<br/>what to do now"]
    courses["Courses"]
    practice["Practice"]
    buildp["Build"]
    me["Me<br/>progress, settings, saving"]
  end
  today --> lesson
  courses --> line["One course"] --> lesson["Lesson<br/>one part at a time"]
  courses --> routes["Routes"] --> route["One route<br/>in stages"] --> lesson
  routes --> own["Make your own"]
  courses --> notes["Notes"]
  practice --> problems["Problems"] --> problem["One problem<br/>editor, tests, picture"]
  practice --> screens["Screens to build"] --> project
  practice --> review["Spaced review"]
  practice --> interview["Mock interview"]
  buildp --> project["Project<br/>in milestones"]
  buildp --> portfolio["Design portfolio"]
  buildp --> labs["Benches<br/>studio, playground, terminal,<br/>system design, simulations"]
  lesson --> review
  classDef ours fill:#2559bf,stroke:#8fb0f5,color:#ffffff
  classDef runs fill:#fbbe3a,stroke:#b57f08,color:#2a1c07
  classDef keeps fill:#0a693c,stroke:#6cc598,color:#ffffff
  classDef plain fill:#4d5260,stroke:#a3a9b8,color:#ffffff
  class today,courses,practice,buildp,me ours
  class lesson,problem,project,labs,interview,review runs
  class start,line,routes,route,own,notes,problems,screens,portfolio plain
  style nav fill:none,stroke:#8b93a5,stroke-dasharray:4 4
```

Addresses live behind a `#` (`#/learn/web/box-model/3` is the third part of a lesson), because a static host can't send every address to the same page.

## What's remembered, and where

Everything is one JSON value in `localStorage`, defined in `src/engine/state.ts`.

| What | Holds |
|---|---|
| steps | every question and exercise you tried: right in the end, right the first time, how many tries, hints |
| lessons | which ones are finished, and when |
| cards | what comes back for review, when, and how well you know it |
| problems and projects | solved or not, hints used, the milestone you're at |
| code, drafts and notes | what you wrote, so nothing is lost when you leave |
| routes | the ones you made yourself |
| days | on which days you learned, for the calendar on **Me** |
| settings | your route, days a week, theme, text size, language |

- Review dates come from [FSRS](https://github.com/open-spaced-repetition/ts-fsrs), a published spaced repetition algorithm.
- **Me > Save my progress** writes the same JSON to a file. Loading a file goes through `revive()`, which accepts only the shape it knows.
- When a course is rewritten, its steps get new names, so an answer to an old question can't tick off a new one. Finished lessons stay finished.

## From a change to the live site

```mermaid
flowchart LR
  push["Push to a branch"] --> pr["Pull request"]
  pr --> plan{"ci-plan.ts:<br/>what changed?"}
  plan -- "only documents" --> none["nothing to check"]
  plan -- "some lessons" --> some["those lessons, plus<br/>the shape of the course"]
  plan -- "the app" --> all["everything, on 24<br/>machines side by side"]
  none & some & all --> merge["Merge to main"]
  merge --> same{"same files as<br/>the checked ones?"}
  same -- yes --> pub["Build and publish"]
  same -- no --> plan
  pub --> live[("GitHub Pages")]
  classDef ours fill:#2559bf,stroke:#8fb0f5,color:#ffffff
  classDef runs fill:#fbbe3a,stroke:#b57f08,color:#2a1c07
  classDef keeps fill:#0a693c,stroke:#6cc598,color:#ffffff
  classDef plain fill:#4d5260,stroke:#a3a9b8,color:#ffffff
  class plan,same ours
  class none,some,all runs
  class live keeps
  class push,pr,merge,pub plain
```

| Check | What it refuses |
|---|---|
| `verify-content.ts` | a program that prints something else than the lesson says, a solution that fails, a wrong answer that passes |
| `verify-web.ts` | the same for web exercises and projects, in real Chrome |
| `order.ts` | a word, tag, property or method used before it's explained |
| `cases.py` | problems whose hidden tests don't catch planted bugs or slow solutions |
| `e2e.ts` | a robot learner can't get through a lesson by clicking |
| `a11y.ts` | accessibility problems, on a phone and a laptop, light and dark |
| `fit.ts` | text that overlaps, is cut off or sticks out, on three sizes of screen |
| unit tests | the engine, the terminal, the simulator, colour contrast |

## Where things are

```
content/        lessons, problems and projects as text, plus map.json (courses, links, routes) and sources.json
docs/           this page, how to write lessons, the plan of every course, the research
public/         icons, fonts, the film, pictures of finished projects
scripts/        building the content, the kits and the toolchains; all the content checks
src/engine/     no interface in here: parsing lessons, progress, routes, spaced review
src/run/        running programs in workers, and judging them
src/web/        compiling and running web projects in sealed frames
src/sims/       the terminal with git, and the system design simulator
src/studio/     the page studio's model and its critic
src/ui/         every page and component, and the styles
tests/          unit tests, the robot learner, accessibility, "does it fit"
```

## Decisions, and what they cost

| Decision | Why | What it costs |
|---|---|---|
| No server at all | free, private, nothing to keep alive | no syncing between devices, no accounts, no shared leaderboards |
| Real compilers in the browser | learners meet real error messages | a first download of several megabytes per language, then cached |
| Lessons as Markdown in git | anyone can read, compare and correct them | a format of our own to learn, and checks to write for it |
| Every answer is run before publishing | a broken exercise is the fastest way to lose a beginner | a full check needs many machines for several minutes |
| React for the app, no router or state library | few pages, one small store, less to load and to update | some code that a library would have given us |
| Our own small model of Next.js | the real one needs a server | it has to be labelled honestly, and kept in step with new versions |
| Formulas become MathML, colours become CSS while building | nothing to load to show them | building takes a little longer |
| Addresses behind `#` | any static host works, with no settings | addresses are a bit less pretty |
