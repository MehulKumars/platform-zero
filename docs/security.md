# Security

People run code here that they've just written, and sometimes code that somebody sent them as a link. This page says what we protect, how, and what we don't.

To report a problem, see [SECURITY.md](../SECURITY.md).

## What could go wrong

| Someone wants to | How they might try | What stops them |
|---|---|---|
| read or change a learner's progress | send a link with code that opens `localStorage` | shared code runs in a frame with an opaque origin, which has storage of its own and can't see ours |
| act as the site | put a script into a lesson, a note or a shared project | the page's content security policy only runs our own files, and notes are shown as text |
| surprise somebody with running code | a link that starts something when it's opened | code from a link never starts until **Run it** is pressed |
| freeze the browser | an endless loop | programs run in a worker, which the page ends when the time is up |
| slip something into a dependency | a new version of a package | versions are locked, `npm audit` runs on every change, and the published site loads nothing from other hosts |
| publish through our pipeline | a pull request that changes the workflow | pull requests get read access only, and only `main` can publish |

## The walls

```mermaid
flowchart TB
  subgraph site["The site's own origin"]
    page["The page<br/>progress, notes, settings"]
    cw["Compile worker"]
    pw["Program workers<br/>Python, Go, C++, SQL, TypeScript"]
  end
  subgraph sealed["Opaque origin: belongs to nobody"]
    frame["Preview frame<br/>learner's web project and its little server"]
  end
  link["A shared link"] -- "code only, after Run it" --> frame
  page -- "messages" --> frame
  frame -- "messages, checked for source and id" --> page
  page <-- "messages" --> pw & cw
  frame -. "no access" .-x page
  pw -. "no document, no storage" .-x page
  classDef ours fill:#2559bf,stroke:#8fb0f5,color:#ffffff
  classDef runs fill:#fbbe3a,stroke:#b57f08,color:#2a1c07
  classDef keeps fill:#0a693c,stroke:#6cc598,color:#ffffff
  classDef plain fill:#4d5260,stroke:#a3a9b8,color:#ffffff
  class page ours
  class cw,pw,frame runs
  class link plain
  style site fill:none,stroke:#8b93a5,stroke-dasharray:4 4
  style sealed fill:none,stroke:#8b93a5,stroke-dasharray:4 4
```

### The page

Its [content security policy](../index.html) allows scripts, styles, fonts, pictures and connections from the site itself, and nothing else:

```
default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:;
style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:;
connect-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'
```

`'wasm-unsafe-eval'` is there for the compilers, which are WebAssembly. `'unsafe-inline'` for styles is there because the editor and our own components set sizes and colours on elements. It doesn't allow scripts.

### The preview frame

Web exercises, projects and the playground run in an iframe with `sandbox="allow-scripts allow-forms"` and **without** `allow-same-origin`. The browser gives such a page an opaque origin: it can't read our storage, our cookies (there are none) or our document, and it can't open windows or move the page around it.

Pictures of a result inside a lesson are shown in a frame that isn't allowed to run scripts at all.

The page listens only to messages that come from that frame's own window and carry the number of the current run.

Without a connection, a small page of ours (`kits/shell.html`) holds the sealed frame inside itself, because the browser won't let a page without an origin use our offline cache.

### Workers

Programs run in web workers. A worker has no document and no `localStorage`. The page sets a time limit for every language and ends the worker when it's reached.

A worker does belong to the site's origin, so a program could in theory make a request to the site itself. There's nothing there but public files.

### What's saved

- Progress stays in `localStorage`. It's never sent anywhere: the site has no server to send it to.
- A loaded progress file is treated as untrusted. `revive()` in `src/engine/state.ts` keeps the fields it knows, checks their type and range, and drops the rest.
- In portfolio pieces only `http` and `https` addresses are kept, so a typed link can't run code.

### The pipeline

- GitHub Actions get `contents: read`. Only the publishing job may write to Pages, and only on `main`. Checkouts don't keep the token.
- Every action is pinned to one commit, so a moved tag can't change what runs. Dependabot proposes newer versions once a month, after they've been out for a week.
- CodeQL reads the code and the workflows after every merge and once a week.
- Dependencies are installed with `npm ci` from the lock file. `npm audit --omit=dev --audit-level=high` stops the build on a known serious problem in what we ship.
- Names of changed files are never put into a command unless they match a strict pattern (see `scripts/ci-plan.ts`).

## What we don't protect against

- **Somebody who uses your computer.** Progress isn't encrypted.
- **Losing your browser data.** Clearing it deletes your progress. Save it to a file now and then: **Me > Save my progress**.
- **What code in the preview shows you.** A shared project can draw anything inside its frame, also something that looks like a login page. The frame is labelled as shared code, and nothing here ever asks for a password.
- **Browser bugs.** The walls above are the browser's. Keep it up to date.

## No tracking

No analytics, no cookies, no third-party request while you learn. Fonts, compilers and pictures all come from the site. Links to sources and to GitHub open only when you click them, without telling the other site where you came from.
