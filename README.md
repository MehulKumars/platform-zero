# Platform Zero

Learn to build software by building it. Real compilers and real frameworks run in the page, so there's nothing to install, no account and no server. What you learn comes back just before you'd forget it.

**[Open the site](https://mehulkumars.github.io/platform-zero/)** or **[watch the film](https://mehulkumars.github.io/platform-zero/film/demo.mp4)** (78 seconds, with sound).

[![Rolling a number and watching the design change, the courses, picking a goal and seeing the path build itself, repairing a React component, and a wall of finished projects](docs/media/demo.webp)](https://mehulkumars.github.io/platform-zero/film/demo.mp4)

## What's in it

- **23 courses that start from nothing**: Python, JavaScript, TypeScript, SQL, Go and C++. HTML and CSS, the browser, React, Next.js, other frameworks (Vue, Svelte, Angular) and backend. Interface design, from idea to release, security, tools and teamwork, working with AI. Algorithms and system design. AI engineering, machine learning, forward deployed engineering and quant.
- **Lessons that answer "but why?"**: the exact rule, the reason it was made that way, and the working one step at a time. Pictures of algorithms come from real runs, and stop to ask you what happens next.
- **A design portfolio** in six pieces, from the first conversation to a tested design. You choose the subject, meet a quality bar at every stage, and your notes become the draft of a case study.
- **Routes** that put lessons in order for a goal, such as full-stack web developer, AI engineer or quant developer. Open one to see every lesson in it, or make your own.
- **A map of the courses** that shows what to learn first and what goes well together, with the reason for each line.
- **Projects** in milestones, each milestone checked, and web projects download as a folder you can run and put on GitHub.
- **Practice**: coding problems for every pattern interviews use, each with hidden tests and a picture of the solution at work, screens to build as in front-end interviews, spaced review, and a mock interview with a clock.
- **Benches**: a page studio where you drag elements and read the HTML and CSS they stand for, a web playground, a code playground, a terminal with git, and a system design simulator.

That's 518 lessons, 172 problems and 54 projects.

Every program in a lesson is run by a checker before it ships. A lesson can't be published if its own solution fails, its starting code already passes, or a known mistake gets through. The explanations are proofread by reading them, so mistakes are possible: lessons link to their sources, and every lesson and problem has a link for reporting something that's wrong.

## How code runs

| | How |
|---|---|
| Python | CPython through Pyodide |
| JavaScript, TypeScript | the browser, with TypeScript's own checker |
| SQL | SQLite |
| Go | Go's own compiler and linker, compiled to WebAssembly |
| C++ | Clang, compiled to WebAssembly |
| React, Vue, Svelte, Angular | the real packages, in a sealed frame |
| Express, Hono, `node:http`, `node:sqlite`, WebSockets | the real frameworks on small stand-ins for Node's modules |
| Next.js | React's real server components, inside **our own small model** of the App Router. It isn't Next.js itself. Downloaded projects use the real one. |

Not covered: Rust and Java don't run here. There are no accounts and no syncing between devices, so progress stays in your browser until you save it to a file. The simulations are teaching models, not measurements.

## Run it yourself

You need Node 22 or newer, and Go 1.27 for building the Go tools.

```sh
npm install
npm run toolchains   # once: prepares the compilers, about 60 MB
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build` | builds the site into `dist/` |
| `npm test` | unit tests: compilers, terminal, simulator, studio, spaced review, colour contrast |
| `npm run verify` | runs every answer in every lesson, problem and project (needs Chrome and a build) |
| `npm run workshop` | checks every kind of web workspace in Chrome |
| `npm run e2e` | a robot learner completes the whole site through its pages. `npm run e2e -- flows` runs only the journeys |
| `npm run a11y` | checks every main page for accessibility problems, on a laptop and a phone, in both themes |
| `sh scripts/film/make.sh` | makes the [product film](docs/film.md) again |
| `node scripts/shots.ts` | photographs the finished projects for the front page |
| `node tests/export.ts projects` | downloads finished web projects, then installs, builds and opens them like a learner would |

Any static host works. It must allow cross-origin requests for files in `kits/`, as GitHub Pages does.

## Publishing

Every push to `main` is checked and then published by [the workflow](.github/workflows/site.yml), once **Settings > Pages > Source** is set to **GitHub Actions**.

## Safety and privacy

- Your code runs in a web worker or in a frame that can't reach the site, your progress or other tabs. Code from a shared link never runs until you press **Run it**.
- The site loads only its own files. There's no tracking, no cookies and no third-party request.
- Progress is stored in your browser. **Me > Save my progress** writes it to a file.

## Writing lessons

Lessons are Markdown files in `content/`. [docs/authoring.md](docs/authoring.md) explains the format, how to teach something here, and how to check your work. The research behind the design is in [docs/research](docs/research).

## Licence

MIT. All lessons, problems and projects are original.
