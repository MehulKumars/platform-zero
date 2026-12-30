# Contributing

Thank you for wanting to make this better. The most useful thing you can do takes a minute: **tell us where a lesson lost you.** Every lesson has a link at the bottom for that, and an issue with one sentence is enough.

## Something is wrong in a lesson

Use [Something is wrong in a lesson or problem](https://github.com/MehulKumars/platform-zero/issues/new?template=mistake.yml). Say where it is, what's wrong and, if you know, what's right. If you want to fix it yourself, every lesson is a text file in `content/`.

## Changing something

1. Fork the repository and make a branch.
2. Set it up as in the [README](README.md#run-it-yourself). For lessons you don't need Go or the compilers.
3. Make your change, and run the checks for what you touched:

   | You changed | Run |
   |---|---|
   | a lesson | `node scripts/order.ts web/lists`, `node scripts/verify-content.ts web/lists`, `node scripts/verify-web.ts web/lists` |
   | a problem | `python3 scripts/cases.py window-peaks` |
   | the app | `npm test`, `npm run build`, `npm run e2e -- flows`, `npm run a11y`, `node tests/fit.ts` |

4. Run `bash scripts/check.sh`: types, unit tests, pictures and the course map, about two minutes. It runs before every push once you have done `git config core.hooksPath .githooks`, unless only documents changed. `bash scripts/check.sh --all` also runs everything GitHub will run for your branch: it needs Chrome and can take an hour.
5. Open a pull request. The rest is checked there, in about five minutes. A change to documents only is done in under a minute.

Small pull requests are easier to say yes to. For something big, open an issue first, so you don't spend a weekend on something that doesn't fit.

## Writing lessons

Read [docs/authoring.md](docs/authoring.md) first, then one of the lessons it names. The rules that matter most:

- Nothing is used before it's explained.
- Small parts, each with something to look at and something to do.
- Plain words. If you wouldn't say it to a friend, don't write it.
- Everything is true, and you've looked it up. Sources go into `content/sources.json`.
- Everything is yours. Don't copy text, exercises or examples from anywhere, also not from sites with free licences.

## Code

TypeScript throughout, formatted by Prettier (`npm run format`). Comments say why, not what. No new dependency without a good reason: the site loads fast because it's small.

## Being here

Be kind and assume good intent. Beginners' questions are welcome. See the [code of conduct](CODE_OF_CONDUCT.md).
