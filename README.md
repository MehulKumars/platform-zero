# Platform Zero

Learn to build software by doing it, with real compilers in your browser.

> **Status:** the courses, problems, code runners and simulators are in and tested. The interface is being built right now, so there's nothing to open yet.

- 104 lessons on 11 lines: Python, JavaScript and TypeScript, SQL, Go, C++, workshop skills, interview patterns, system design, AI engineering, forward deployed engineering and quant
- 52 interview problems with original wording
- Python, JavaScript, TypeScript, SQL, Go and C++ run inside the browser. There's no server, and your code never leaves your device

## Check the content yourself

You need Node 22, Go 1.27 and Python 3.13.

```sh
npm install
npm run toolchains   # builds Go's compiler for the browser and packs the others
npm test             # engine, runners, git simulator, design simulator
npm run verify       # runs every answer in every lesson and problem
python3 scripts/cases.py --check   # proves the problem test cases
```

## Licence

MIT
