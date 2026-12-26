# Security policy

## Supported version

There's one version: the one on [the live site](https://mehulkumars.github.io/platform-zero/), built from `main`.

## Reporting a problem

Please **don't open a public issue** for something that could hurt people who use the site. [Report it privately](https://github.com/MehulKumars/platform-zero/security/advisories/new) instead, with the steps that show it and what somebody could do with it.

If that page doesn't open for you, open an issue that says only "I've found a security problem", with no details. You'll be asked how to reach you.

It's read by the maintainer, who does this in his own time, so an answer can take some days. When it's fixed, you're credited, if you want to be.

## What counts

Things we'd like to know at once:

- code in the preview or in a shared link that reaches the page, its storage or another site as if it were us
- a way to run a script on the site's own pages
- a progress file or a link that does harm when it's opened
- a way to publish something without a merge to `main`

Not a problem by itself: what your own code does inside its own preview, missing headers that GitHub Pages doesn't let us set, and reports from scanners without a way to use them.

How the site is protected, and what it doesn't protect against, is in [docs/security.md](docs/security.md).
