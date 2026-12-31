# Working on Platform Zero

How it fits together is in [docs/architecture.md](docs/architecture.md), and how to change it in [CONTRIBUTING.md](CONTRIBUTING.md).

## Before every push

1. Once per copy of the project: `git config core.hooksPath .githooks`. It switches on the push guard.
2. Run `bash scripts/check.sh`. GitHub runs the same command. It takes about two minutes, and needs Go 1.27 the first time.
   `bash scripts/check.sh --all` then runs everything GitHub will run for your branch (Chrome, up to an hour).
   The push guard skips the check when only documents changed.
3. Push a branch and open a pull request. `main` is locked and takes nothing else.

Never use `git push --no-verify`.

## When GitHub fails

- Reproduce it here first, then push the fix. Do not push to find out whether something works.
- After two failed rounds on the same pull request, stop and tell Mehul what fails and why.

## Tests

- No test may depend on a live website, or fail because a machine is slow. Leave a wide margin on any time limit.
- Do not raise a limit, skip a test or add a retry to get a pass, unless you say so in the pull request.

## What you changed

The quick check does not run lessons or pages. GitHub does, for what a change touches, and `main` waits for it. Run the
same here first (`check.sh --all` runs all of it), or one thing:

- a lesson: `node scripts/verify-content.ts web/lists` and `node scripts/verify-web.ts web/lists`
- a problem: `python3 scripts/cases.py window-peaks`
- the app: `npm run build`, then `npm run e2e -- flows`

The robot learner goes through every lesson once a week. When it fails, a learner would be stuck there, so it is not noise.
