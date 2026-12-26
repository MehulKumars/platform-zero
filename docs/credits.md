# Credits

Platform Zero is made by [Mehul Kumar](https://github.com/MehulKumars). It stands on a lot of other people's work. Thank you to all of them.

## Software inside the site

These parts are downloaded and run in your browser.

| Part | For | Licence |
|---|---|---|
| [React](https://react.dev) | the app itself, and React lessons | MIT |
| [CodeMirror](https://codemirror.net) | the code editor | MIT |
| [Pyodide](https://pyodide.org) | Python in the browser | MPL-2.0 |
| [TypeScript](https://www.typescriptlang.org) | checking and running TypeScript | Apache-2.0 |
| [SQLite](https://sqlite.org) through [sql.js](https://sql.js.org) | SQL | public domain, MIT |
| [Go](https://go.dev) | Go's own compiler and linker, built to WebAssembly | BSD-3-Clause |
| [YoWASP Clang](https://yowasp.org) with [LLVM](https://llvm.org) | C++ | ISC, Apache-2.0 with LLVM exceptions |
| [browser_wasi_shim](https://github.com/bjorn3/browser_wasi_shim) | files and output for compiled programs | MIT or Apache-2.0 |
| [Vue](https://vuejs.org), [Svelte](https://svelte.dev), [Angular](https://angular.dev), [RxJS](https://rxjs.dev) | framework lessons | MIT, RxJS Apache-2.0 |
| [Express](https://expressjs.com), [Hono](https://hono.dev), [Zod](https://zod.dev) | server lessons | MIT |
| [React Router](https://reactrouter.com), [Zustand](https://zustand.docs.pmnd.rs), [TanStack Query](https://tanstack.com/query) | React lessons | MIT |
| [Tailwind CSS](https://tailwindcss.com) | styling lessons | MIT |
| [Testing Library](https://testing-library.com) | the checks in web exercises | MIT |
| [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) | when a review comes back | MIT |
| [Sucrase](https://sucrase.io), [Acorn](https://github.com/acornjs/acorn), [fflate](https://github.com/101arrowz/fflate) | compiling and zipping learners' projects | MIT |
| [buffer](https://github.com/feross/buffer), [readable-stream](https://github.com/nodejs/readable-stream) and other small packages, [noble-hashes](https://github.com/paulmillr/noble-hashes) | stand-ins for Node's modules | MIT |

## Software that builds and checks it

[Vite](https://vite.dev), [esbuild](https://esbuild.github.io), [Vitest](https://vitest.dev), [Marked](https://marked.js.org), [Temml](https://temml.org), [Prettier](https://prettier.io) (all MIT), [Playwright](https://playwright.dev) (Apache-2.0) and [axe-core](https://github.com/dequelabs/axe-core) (MPL-2.0).

Exact versions are in [package.json](../package.json) and the lock file.

## Fonts

| Font | Where | Licence |
|---|---|---|
| [Mona Sans](https://github.com/github/mona-sans) by GitHub, as "Zero Display" with a fixed width | headings | [OFL-1.1](../src/fonts/LICENSE-display.txt) |
| [Onest](https://github.com/simpals/onest) | text | OFL-1.1 |
| [JetBrains Mono](https://www.jetbrains.com/lp/mono/) | code | OFL-1.1 |

Course symbols, icons, drawings, the logo, the film and all pictures of projects are our own.

## Where the facts come from

Lessons, exercises, examples and stories are written for this site. Nothing is copied. The **facts** in them are checked against sources, and every lesson lists its own at the end, so you can check them too. All of them are in [content/sources.json](../content/sources.json): 630 pages by 142 publishers. The ones we lean on most:

**Standards and official documentation:** [MDN](https://developer.mozilla.org), [W3C](https://www.w3.org), [HTML Standard](https://html.spec.whatwg.org), [IETF](https://www.rfc-editor.org), [ECMAScript](https://tc39.es), [Python docs](https://docs.python.org), [Python](https://peps.python.org), [TypeScript](https://www.typescriptlang.org), [React](https://react.dev), [Next.js](https://nextjs.org), [Angular](https://angular.dev), [Vue](https://vuejs.org), [Svelte](https://svelte.dev), [Node.js](https://nodejs.org), [Express](https://expressjs.com), [SQLite](https://www.sqlite.org), [PostgreSQL](https://www.postgresql.org), [Go](https://go.dev), [cppreference](https://en.cppreference.com), [Git](https://git-scm.com), [Pro Git](https://git-scm.com), [Docker](https://docs.docker.com), [GitHub Docs](https://docs.github.com), [GitHub](https://github.com), [Visual Studio Code](https://code.visualstudio.com), [Tailwind CSS](https://tailwindcss.com), [Testing Library](https://testing-library.com), [Chrome for Developers](https://developer.chrome.com), [web.dev](https://web.dev), [Figma](https://help.figma.com), [Model Context Protocol](https://modelcontextprotocol.io), [scikit-learn](https://scikit-learn.org), [OpenAI](https://openai.com), [Anthropic](https://www.anthropic.com), [Claude docs](https://platform.claude.com), [Claude Code docs](https://code.claude.com).

**Security:** [OWASP](https://cheatsheetseries.owasp.org), [NIST](https://csrc.nist.gov), [PortSwigger](https://portswigger.net).

**Running software:** [Google SRE](https://sre.google), [Google SRE book](https://sre.google), [Google](https://research.google), [DORA](https://dora.dev), [Twelve-Factor App](https://12factor.net), [Amazon](https://www.allthingsdistributed.com), [Cloudflare](https://www.cloudflare.com), [Stripe](https://docs.stripe.com), [Martin Fowler](https://martinfowler.com), [USENIX](https://www.usenix.org).

**Design and usability:** [Nielsen Norman Group](https://www.nngroup.com), [Jon Yablonski](https://lawsofux.com).

**Universities and textbooks:** [Stanford CS231n](https://cs231n.github.io), [Stanford](https://web.stanford.edu), [Harvard](https://stat110.hsites.harvard.edu), [Harvard CS50](https://cs50.harvard.edu), [MIT Missing Semester](https://missing.csail.mit.edu), [MIT OpenCourseWare](https://ocw.mit.edu), [Princeton Algorithms](https://algs4.cs.princeton.edu), [CP-Algorithms](https://cp-algorithms.com), [CSES](https://cses.fi), [Use The Index, Luke](https://use-the-index-luke.com).

Names, prices and version numbers were checked when the lessons were written. If one has changed, [tell us](https://github.com/MehulKumars/platform-zero/issues/new?template=mistake.yml).

## What we learned from other courses

Before a course was planned, we looked at what good ones teach and in which order. We took ideas about order and scope, and no text or exercises. Thank you to [MDN Learn web development](https://developer.mozilla.org/en-US/docs/Learn_web_development), [The Odin Project](https://www.theodinproject.com), [web.dev](https://web.dev/learn), [javascript.info](https://javascript.info), [Eloquent JavaScript](https://eloquentjavascript.net), [freeCodeCamp](https://www.freecodecamp.org), [Harvard CS50](https://cs50.harvard.edu), [MIT's Missing Semester](https://missing.csail.mit.edu), [Software Carpentry](https://software-carpentry.org), [Tech Interview Handbook](https://www.techinterviewhandbook.org) and [CSS for JavaScript Developers](https://css-for-js.dev). Which course looked at what is in [docs/plan](plan).

## Learning research

The studies behind how lessons work, with their sizes and weaknesses, are in [research/learners.md](research/learners.md). How other interfaces solve the same problems is in [research/interface.md](research/interface.md).

## Names

Product names belong to their owners. Platform Zero isn't connected with any of them.
