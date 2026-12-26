# JavaScript

**For:** nothing. Someone who knows only HTML and CSS, or not even that, can start at lesson 01.
**By the end:** read any piece of JavaScript and say what it does and why, step by step; work out any conversion or comparison from the rules; write programs with functions, data, classes, modules and errors; predict the order of asynchronous code; build interview classics (`bind`, `debounce`, `Promise.all`, deep clone, event emitter) from scratch.
**What was wrong:**
- `values` opens with `"5" + 3` and explains it as "one piece of text turns the whole thing into text". No rules, no order of evaluation, no conversion.
- Nothing teaches what a program, statement, variable, type, `if`, loop or function parameter is. `functions` starts at closures.
- `collections` is a method table: no indexes, no adding or reading object properties, no references.
- `event-loop` and `async` use promises and `await` before teaching what a promise is (`errors` and `modules` use them too).
- `objects-classes` needs `this` and prototypes that were never built up. `text-numbers-dates` packs four topics into 15 minutes.
- Types (four lessons) sit inside JavaScript and repeat the TypeScript course.

**Compared with:** [javascript.info][jsinfo] covers code structure, debugging, recursion, `var`, property flags, mixins, currying, BigInt, Unicode. [Eloquent JavaScript 4th ed.][eloq] starts from values and program structure and has whole-program projects (a robot, a language interpreter), higher-order functions as a chapter. [The Odin Project][odin] adds testing, linting, recursion, time and space complexity, JSON. [MDN][mdn-exec] and the [specification][spec-abs] give the exact algorithms we were missing. Testing belongs to `work/testing`, DOM to `dom`, complexity to `dsa`.

## Units
1. Your first programs | Show things, name things, choose, repeat. | first-program, variables, values, comparisons, decisions, logic, loops, basics-checkpoint
2. Functions and lists | Write your own instructions and handle real data. | functions, returning, arrays, arrows, collections, objects, records, strings, numbers, scope, references, destructuring, data-checkpoint
3. The exact rules | What JavaScript really does with mixed values, text, dates and collections. | conversion, operators, equality, array-methods, text-numbers-dates, maps-sets
4. What functions and objects really do | Closures, `this`, prototypes, classes. | closures, this, prototypes, objects-classes
5. Programs that hold up | Errors, many files, and handing out values one by one. | errors, stack-traces, debugging, debugger, modules, testing, iterators
6. Things that take time | What runs when, and how to wait. | event-loop, promises, async
7. Mastery | Memory, then build the classics that interviews ask for. | memory, metaprogramming, interview, reactive-store

**Writer notes (runner, read from `src/run/runners.ts`):** `js` blocks run in strict mode inside an async function. No sloppy mode, no `import`/`export`, no DOM, no `prompt`. An uncaught error is not a good `@predict` output: catch it and print `err.name`. `console.log` prints nested strings in double quotes. Show multi-file code with `@web html` or `@demo html`. For sloppy-mode behaviour use a fence or a `@demo html` classic script (verify it). Do not call `Map.getOrInsert` or `Temporal` in runnable code without checking the learner's browser has it. There is no step-through visualiser, so draw stacks, references and queues as text tables in fences and have learners `@order` or `@sort` the steps.

## Lessons

Units 1 and 2 are for people who have never programmed. The old lessons gave them the full rules of conversion, five kinds of nothing and `??` before the first `if`. Now they learn what they need to build something, and the exact rules come in unit 3, when they've met the problems those rules solve.

"Teaches" is the complete list of what may be new. "From" names the old lesson with material worth keeping. The old outlines below hold checked facts and sources.

### Unit 1: Your first programs
- **first-program** (done) `console.log`, strings in quotes, `+ - * /` on numbers, comma in `console.log`, order of lines, error messages, console, string.
- **variables** Give a value a name. Teaches `const`, `let`, `=` means "becomes", changing a value (`count = count + 1`, `count += 1`), good names, camelCase, comments `//`. Goes wrong: changing a `const`; a name used before it exists; a name in quotes. `@walk` that shows the value change. From: variables.
- **values** Text and numbers. Teaches joining text with template literals (`` `Table ${n}` ``), `+` joins when one side is text (one example, no rule table), number and string are different kinds of value, `typeof` in passing, `true` and `false` are coming next (don't). `Number("12")` for text that holds a number. Goes wrong: `"2" + 3`. From: values.
- **comparisons** Ask a yes-or-no question. Teaches `===`, `!==`, `<`, `>`, `<=`, `>=`, boolean, `true`, `false`, storing an answer in a variable, `=` against `===`. "Some old code uses `==`; use three" is enough.
- **decisions** Do this, or do that. Teaches `if`, `else`, `else if`, braces and what's inside them, the first match wins, indentation. `@walk` through an `else if` chain with two different values. Goes wrong: order of the tests (`> 10` before `> 100`), `=` inside `if`. From: decisions.
- **logic** And, or, not. Teaches `&&`, `||`, `!`, brackets, turning a sentence from a real rule into a condition ("free under 6 and over 65"). Goes wrong: `age > 6 && < 12`. From: decisions.
- **loops** Do it again. Teaches `for (let i = 0; i < 5; i++)` taken apart with `@anatomy`, `while` in one part, off by one, an endless loop (ours are stopped). `@walk` with the value of `i`. Counting up a total. From: loops.
- **basics-checkpoint** (checkpoint) A till for a small shop: total, discount, delivery, a receipt. Three or four steps on one growing program. From: basics-checkpoint.

### Unit 2: Functions and lists
- **functions** Your own instructions. Teaches `function name(parameter) {}`, calling, parameter and argument, several parameters, why: write once, use often, one name for an idea. Functions here only `console.log`. `@walk` that jumps into the function and back. From: functions.
- **returning** Get an answer back. Teaches `return`, using the result in an expression or variable, showing is not returning (the big misunderstanding, meet it on purpose), code after `return` doesn't run, `undefined` when nothing comes back, default value for a parameter. From: functions.
- **arrays** Many values, one name. Teaches `[ ]`, index from 0, `.length`, `.push()`, changing an entry, `for (const x of list)`, `undefined` past the end, `.includes()`. From: arrays.
- **arrows** Short functions, and handing one over. Teaches `(x) => x * 2`, a function is a value, passing a function to another (callback), `list.forEach(...)`. Only one form per part. Goes wrong: calling it instead of passing it.
- **collections** Change, pick, find. Teaches `.map()`, `.filter()`, `.find()`, chaining two of them, the original stays as it is, which one for which question. `@walk` or `@viz` that shows items going through. From: collections (leave `reduce`, `sort` and the table for array-methods).
- **objects** Things with properties. Teaches `{ name: "..." }`, `.name`, `["name"]` with a variable, changing and adding a property, an object in an object, `undefined` for a missing one, a function as a property (method) in one part. From: objects.
- **records** Lists of objects, the shape of real data. Teaches working with `[{...}, {...}]`: loop, find one, filter, map to text, count, a total with a loop; `?.` for something that may be missing. Real-looking data (orders, bookings). It adds almost no syntax: it's practice of the most common thing in web work.
- **strings** Work with text. Teaches `.length`, `.trim()`, `.toLowerCase()`, `.includes()`, `.slice()`, `.split()`, `.join()`, `.replaceAll()`, strings never change (a new one comes back). From: strings.
- **numbers** Rounding, money and "not a number". Teaches `%`, `Math.round()`, `Math.floor()`, `Math.max()`, `.toFixed()` gives text, `0.1 + 0.2`, count money in cents, `NaN` and `Number.isNaN()`. From: numbers.
- **scope** Where a name can be used. Teaches a variable lives inside its braces, inner code sees outer names, same name twice (shadowing), why not to put everything at the top, reading "is not defined". Hoisting, `var` and the call stack go in one part at the end or `@deep`. From: scope.
- **references** Two names for one thing. Teaches objects and arrays aren't copied by `=`, a function can change what you give it, `[...list]` and `{ ...user, city: "Oslo" }`, a copy is one level deep, `structuredClone()`, `===` on objects. `@walk` with rows that show who points where. From: references.
- **destructuring** Unpack what you need. Teaches `const { name, city } = user`, `const [first, second] = list`, in parameters, default values, `...rest`. From: destructuring.
- **data-checkpoint** (checkpoint) The desk of a small library: who has which book, what's late, a summary. Steps on one growing program. From: data-checkpoint.

### Unit 3: The exact rules
Now the reader has written real programs. These lessons may go deep, in small parts.
- **conversion**, **operators**, **equality** Keep their facts and best exercises, cut to the cases that happen in real code, exact tables in `@deep`. `??` and `||` belong in operators, truthy and falsy in conversion.
- **array-methods** (new) Sort, add up, ask about a list. Teaches `.toSorted()` and `.sort()` with a compare function, why numbers sort as text by default, `.reduce()`, `.some()`, `.every()`, `.flat()`, `.flatMap()`, which methods change the array, `Object.groupBy()`. From: collections.
- **text-numbers-dates**, **maps-sets** Same treatment.

### Unit 5
`stack-traces`, `debugging`, `debugger` and `testing` are the JavaScript versions of the lessons in `work`, which other routes use with Python.

### Units 4 to 7
Same facts, new form: small parts, pictures, `v: 2`, 20 minutes at most. `closures` is the model.

## Old outlines (checked facts and sources)


### 01 first-program (new) Your first program
- **Goal:** Run code, read its output and read an error.
- **Needs:** nothing.
- **Teach:** A program is a list of instructions the computer carries out top to bottom. JavaScript runs in every browser (console) and outside it (Node); here, the Run button. `console.log(value)` shows a value; several values separated by commas. A **statement** does something and ends at `;`. An **expression** produces a value (`2 + 3`, `"hi"`), and can sit inside a statement or another expression. Text needs quotes, numbers don't. Capital letters matter. Comments `//`, `/* */`. A syntax error stops the whole program before line 1 runs; a runtime error stops at that line, after earlier lines ran. Read the error's name, message, line. Semicolons: the language inserts some for you, with traps (a line starting with `(` or `[` can join the previous one; a value on the line after `return` is lost). We write them.
- **Why it's like this:** Netscape wanted a small, easy language for snippets inside web pages, next to Java; Brendan Eich built the first prototype in ten days in May 1995 and had to make it look like Java ([HOPL][hopl], [Eich][eich]).
- **Walk through:** three logs with `2 + 3 * 1` inside, naming statement and expression; one typo, syntax versus runtime.
- **People get wrong:** thinking output order can differ from line order; `"2 + 3"` versus `2 + 3`; thinking an error means nothing ran.
- **Practise:** @predict quotes or not; @order a greeting; @code print a three line ticket (check with `out()`); @spot the line that breaks syntax; @quiz which lines ran before a runtime error.
- **Sources:** [HOPL][hopl], [Eich][eich], [javascript.info][jsinfo]

### 02 variables (new) Names for values
- **Goal:** Store, change and reuse values with good names.
- **Needs:** statements, expressions.
- **Teach:** `let name = value;` creates a variable; `name = other;` reassigns (no `let`). The right side is evaluated first, then stored: `n = n + 1`. `const` must get a value at once and cannot be reassigned. Default to `const`, use `let` when it must change. A variable holds a value, not a formula: `b = a` copies what `a` holds now; changing `a` later leaves `b`. `let x;` holds `undefined`. Names: letters, digits, `_`, `$`, not starting with a digit, case-sensitive, not reserved words; camelCase. Redeclaring with `let` is a syntax error; reading an undeclared name is a `ReferenceError`; in strict mode so is assigning one. `var` is the old form: you will read it, you won't write it (why in `scope`). `+=`, `-=`, `*=`, `++`.
- **Why it's like this:** `var` came first, in 1995. `let` and `const` were added in ES2015 to give names that live only in their block, because `var` ignores blocks ([HOPL][hopl]).
- **Walk through:** swap two variables with a third, value table after each line.
- **People get wrong:** `=` as "is equal"; expecting `b` to follow `a`; thinking `const` means constant contents.
- **Practise:** @predict copy then change; @fill let or const; @order a running total; @code swap; @spot reassigned const; @code work out change from a bill in three named steps.
- **Sources:** [MDN let][mdn-let], [HOPL][hopl]

### 03 values (rewrite) Kinds of value
- **Goal:** Name the type of any value.
- **Needs:** variables.
- **Teach:** Eight types. Seven primitives: `number`, `string`, `boolean`, `undefined`, `null`, `bigint`, `symbol`; and `object` (arrays, functions, dates are all objects). Primitives cannot be changed, only replaced. Variables have no type, values do, so `let x = 1; x = "one";` is allowed. `typeof` returns text: `"number"`, `"string"`, `"boolean"`, `"undefined"`, `"bigint"`, `"symbol"`, `"object"`, and `"function"` for functions (which are objects). `typeof null` is `"object"`. `typeof []` is `"object"`; use `Array.isArray`. `typeof undeclared` gives `"undefined"` without an error. `undefined`: nothing was put there (the language's default). `null`: a person wrote "nothing". `bigint` literals `10n`. `symbol`: a unique label, more in `metaprogramming`.
- **Why it's like this:** `typeof null` comes from the first engine's internal type tag, which null shared with objects; it stayed because pages depended on behaviour ([HOPL][hopl]). Why two "nothings" exist: no source opened gives a firm reason, say so.
- **Walk through:** `typeof typeof 1` (inner gives `"number"`, outer `"string"`).
- **People get wrong:** `typeof null`; arrays as their own type; `"5"` as a number.
- **Practise:** @sort values into types; @predict typeof list; @quiz null or undefined; @code `kindOf(v)` returning `"null"`, `"array"` or typeof; @predict `typeof typeof`.
- **Sources:** [MDN types][mdn-data], [HOPL][hopl]

### 04 numbers (new) Numbers
- **Goal:** Calculate without being surprised by precision, division or NaN.
- **Needs:** values.
- **Teach:** One `number` type for whole and decimal: 64-bit floating point. `+ - * / % **`; brackets first. `%` is the remainder and takes the sign of the left side (`-7 % 3` is `-1`). `/` never truncates; `1/0` is `Infinity`, `-1/0` is `-Infinity`, `0/0` is `NaN`. `NaN` means "not a usable number", spreads through arithmetic, is not equal to itself; test with `Number.isNaN`. `-0` exists. Decimals are binary fractions, so `0.1 + 0.2` is `0.30000000000000004`: compare with a tolerance, keep money in whole cents. Integers are exact up to `Number.MAX_SAFE_INTEGER` (2^53 - 1). `BigInt` for larger; cannot mix with number in arithmetic (`TypeError`), division truncates. `Math.floor/ceil/round/trunc/max/min/random`. `toFixed(2)` returns a **string**.
- **Why it's like this:** officially one numeric type kept the language small ([HOPL][hopl]); the float format is the IEEE 754 standard most languages use.
- **Walk through:** minutes into hours and minutes with `/`, `Math.floor`, `%`.
- **People get wrong:** `0.1+0.2`; `Math.round(-2.5)` is `-2`; `toFixed` gives a number.
- **Practise:** @predict remainder signs; @fill seconds to `m:ss` parts; @code split a bill in cents so shares add up; @quiz safe integers; @spot adding to a `toFixed` result; @code last digit sum of a number with `%` only (no strings, loop-free for 4 digits).
- **Sources:** [MDN Number][mdn-num], [HOPL][hopl]

### 05 strings (new) Text
- **Goal:** Build, read and search text.
- **Needs:** variables, numbers.
- **Teach:** `'...'`, `"..."` are the same; backticks are template literals: `${expression}` inserts its value, lines can break. Escapes `\n \t \\ \'`. `+` joins two strings. `length`; positions start at 0; `s[0]`, `s.at(-1)`, past the end is `undefined`. Strings never change: every method returns a new one. `slice(start, end)` (end excluded, negatives count back), `indexOf`, `includes`, `startsWith`, `toUpperCase`, `trim`, `split`, `replace` (first only), `replaceAll`, `repeat`, `padStart`. Comparing `<` goes by UTF-16 code units, so `"Z" < "a"` and `"10" < "9"`; use `localeCompare` for people. `length` counts 16-bit code units: `"👍".length` is 2; `[..."👍"].length` is 1; what a person sees as one character may be several (`Intl.Segmenter`).
- **Why it's like this:** strings are UTF-16 sequences ([MDN][mdn-str]); Java made the same choice. State only that.
- **Walk through:** initials from a full name with `slice` and template literal.
- **People get wrong:** expecting `s.toUpperCase()` to change `s`; `replace` replacing all; `slice` end included.
- **Practise:** @predict immutability; @fill template; @code masked card number; @code username from a messy full name; @quiz emoji length; @code is it a palindrome ignoring spaces and case (`[...s].reverse().join("")`, show as a recipe).
- **Sources:** [MDN String][mdn-str]

### 06 conversion (new) How values convert
- **Goal:** Work out what any value becomes as a string, number or boolean.
- **Needs:** all five types so far; objects and arrays only as literals.
- **Teach:** Explicit: `String(x)`, `Number(x)`, `Boolean(x)`. **ToString:** `undefined`→`"undefined"`, `null`→`"null"`, booleans→words, numbers→digits (`-0`→`"0"`), arrays→items joined by commas (`[]`→`""`, `[1,2]`→`"1,2"`), plain object→`"[object Object]"`, symbol throws when converted implicitly. **ToNumber:** `undefined`→`NaN`, `null`→`0`, `true`→`1`, `false`→`0`; strings: trim spaces, empty→`0`, a whole valid literal (`"3.5"`, `"0x10"`, `"1e3"`, `"Infinity"`) else `NaN` (`"12px"`, `"1,000"`, `"1_000"`); symbol throws, `+1n` throws. `parseInt/parseFloat` read a leading number and stop (`parseInt("12px")` 12, `Number` NaN). **ToBoolean:** exactly `false, 0, -0, 0n, "", null, undefined, NaN` are false; everything else true, including `"0"`, `"false"`, `[]`, `{}`. **Objects (ToPrimitive):** if `[Symbol.toPrimitive]` exists, use it; else with hint "number" or default try `valueOf` then `toString`, with hint "string" the reverse; take the first result that is not an object, else `TypeError`. Arrays and plain objects have a `valueOf` that returns themselves, so `toString` wins.
- **Why it's like this:** automatic conversion was meant to lower the barrier for page authors and became a major source of bugs ([HOPL][hopl]).
- **Walk through:** `Number([])` (to `""`, to `0`); `Number(["7"])`; object with both `valueOf` and `toString` under `String`, `Number`, `+ ""`.
- **People get wrong:** `Number("")` is 0; `Boolean("false")`; `parseInt` versus `Number`.
- **Practise:** @sort truthy/falsy; @predict Number table; @predict String table; @code `toQty(text)` rejecting `""`; @spot `Boolean(input)`; @code predict-then-build: an object whose `valueOf`/`toString` produce given results.
- **Sources:** [spec][spec-abs], [MDN types][mdn-data], [MDN Number][mdn-num], [MDN String][mdn-str]

### 07 operators (new) Operators, order and the plus sign
- **Goal:** Trace any expression in the order JavaScript does.
- **Needs:** conversion.
- **Teach:** Two separate things. **Grouping** by precedence: member access and calls > `! typeof` and unary `+ -` > `**` > `* / %` > `+ -` > `< <= > >= in instanceof` > `== === != !==` > `&&` > `|| ??` > `?:` and `=`. **Associativity:** same level groups left to right; `**` and `=` right to left. **Evaluation:** operands are evaluated left to right whatever the precedence. **Binary `+`:** 1 evaluate left, then right; 2 ToPrimitive both; 3 if either is now a string, ToString the other and join; 4 else ToNumeric both and add (number with bigint throws). Each `+` only sees its two operands: `1 + 2 + "3"` is `"33"`, `"1" + 2 + 3` is `"123"`. **`- * / % **`:** always numeric, never join. Unary `+` converts to number. `x++` gives the old value, `++x` the new. `-2 ** 2` is a syntax error.
- **Why it's like this:** `+` was given two jobs (add, join) as in Java; no source opened states Eich's reason, so say only that the look of Java was required ([HOPL][hopl]). `-` has one job, so it can safely convert.
- **Walk through:** `"5" - "2" + 1 + "1"` one operator per line (`3`, `4`, `"41"`); `"Total: " + 2 * 3`; `[] + {}`.
- **People get wrong:** "a string anywhere makes the whole line text"; precedence decides what runs first; `+` with form input.
- **Practise:** @order evaluation steps; @predict mixed chains; @fill add brackets to get the sum; @spot `price + qty` from text boxes; @code `receiptLine`; @predict `+true + +"2" + null + "a" + undefined`; @predict with logging functions showing order versus precedence.
- **Sources:** [spec +][spec-expr], [MDN +][mdn-add], [precedence][mdn-prec]

### 08 equality (new) Comparing values
- **Goal:** Predict `===`, `==`, `<` and `Object.is` from their rules.
- **Needs:** conversion, operators.
- **Teach:** `===`: different types false; same type compare value; `NaN` never equal; `+0 === -0`; objects equal only if the very same object. `==`: (1) same type, as `===`; (2) `null == undefined` true, and neither equals anything else; (3) number and string: string to number; (4) bigint and string: string to bigint; (5) a boolean becomes a number, start again; (6) object and primitive: ToPrimitive the object, start again; (7) bigint and number compare mathematically; else false. `< > <= >=`: ToPrimitive both (number hint); two strings compare code units; otherwise numbers; any `NaN` gives false. So `null >= 0` is true but `null == 0` and `null > 0` are false. `Object.is`: like `===` but `NaN` equals `NaN` and `0`, `-0` differ. Use `===`; `== null` is the one accepted idiom.
- **Why it's like this:** Eich says the first version of `==` behaved like `===`; early users inside Netscape asked for conversion (HTTP status `"404" == 404`) and he agreed, which he regrets (seen only as text in a search listing of his post at x.com/brendaneich/status/1128839636501946369, which refused fetching: verify before quoting). Version 1.2 tried to remove the coercion and 1.3 restored it because pages broke; `===` came with the standard ([HOPL][hopl]).
- **Walk through:** `[] == false` rule by rule; `"0" == false` versus `"0" == ""`; `[] == ![]`.
- **People get wrong:** `==` means "truthy match"; `==` is transitive; objects with equal contents.
- **Practise:** @predict pairs; @quiz which are true; @sort by which rule applies; @code `sameValue` without `Object.is`; @spot `indexOf(NaN)`; @code `looseEquals` for primitives only, using `===` and `Number`.
- **Sources:** [spec][spec-abs], [MDN equality][mdn-eq], [HOPL][hopl]

### 09 decisions (new) Choosing what runs
- **Goal:** Branch with `if`, `switch`, `?:` and the logical operators.
- **Needs:** booleans, ToBoolean, equality.
- **Teach:** `if (cond) {...} else if {...} else {...}`: condition goes through ToBoolean; first true branch only. Braces always. `&&` returns the first falsy operand or the last; `||` the first truthy or the last; `??` the right side only when left is `null`/`undefined`; all short-circuit, so the right side may never run. `??` mixed with `||`/`&&` needs brackets (syntax error). `!x`, `!!x`. Ranges: `x >= 1 && x <= 5`, not `1 <= x <= 5` (which compares a boolean with 5). `cond ? a : b` is an expression. `switch` compares with `===`, runs on into the next case without `break`; one shared scope, so brace cases that declare. `&&=`, `||=`, `??=`. Early `return` comes later.
- **Why it's like this:** `&&`/`||` returning an operand enables the default-value idiom ([HOPL][hopl]); `??` exists because `||` also replaces `0` and `""`.
- **Walk through:** `"" || 0 || "x" && null`; a fee table as `else if`; `1 < x < 10` with `x = 50`.
- **People get wrong:** `if (x = 1)`; `x === "a" || "b"` always true; order of `else if` thresholds; `||` for defaults.
- **Practise:** @predict operand values; @spot missing break; @fill `??`; @code ticket price by age; @code safe volume (keep the current exercise, zero is a choice); @code leap year in one expression and with branches.
- **Sources:** [precedence][mdn-prec], [javascript.info][jsinfo]

### 10 loops (new) Doing it again
- **Goal:** Repeat work and trace a loop by hand.
- **Needs:** decisions, strings.
- **Teach:** `while (cond) {}`: test, run, test again. `do {} while` runs once first. `for (init; test; step)`: init once; test before each round; step after each body. `for (const ch of text)` walks characters. `break` leaves the loop, `continue` skips to the step. Accumulator pattern (sum, count, best so far), flag pattern. Nested loops: inner runs fully per outer round. Off by one: `<` versus `<=`. Infinite loops freeze the tab. `let i` gives each round its own `i` (matters in `closures`).
- **Why it's like this:** the three part `for` comes from C and Java ([HOPL][hopl] on the Java look).
- **Walk through:** table of `i`, test, `total` for a sum; a nested multiplication row.
- **People get wrong:** off by one; changing the step variable inside; `break` leaves all loops.
- **Practise:** @predict rounds; @order a countdown; @fill the test; @code count vowels; @code FizzBuzz variant for a bus timetable; @code draw a triangle of `#`; @code is a number prime, stopping at its square root.
- **Sources:** [javascript.info][jsinfo], [Eloquent][eloq]

### 11 basics-checkpoint (new) Checkpoint: a till that can't be fooled
- **Goal:** Combine conversion, choices and loops in one program.
- **Needs:** lessons 01 to 10.
- **Teach:** No new rules. A method: read the brief, list bad inputs, write examples, then code; trace with a table when stuck. Recap: conversion rules, `+` algorithm, falsy list.
- **Why it's like this:** user input arrives as text, so every program converts at its edge.
- **Walk through:** one input string `" 3 "` through trim, check, `Number`, arithmetic.
- **People get wrong:** converting after joining; accepting `""`; floating money.
- **Practise:** @quiz mixed rules; @predict a long expression; @spot three-line bug hunt; @code parse a quantity; @code total a `"2x450,1x120"` order string with `split` and loops, rejecting bad parts.
- **Sources:** [MDN Number][mdn-num]

### 12 functions (rewrite) Functions
- **Goal:** Write functions that take values and give one back.
- **Needs:** loops, decisions.
- **Teach:** `function name(a, b) { return a + b; }`: defining runs nothing; calling `name(1, 2)` runs it. Parameters are names, arguments are values. `return` ends at once; no `return` gives `undefined`. Logging is not returning. Missing arguments are `undefined`, extra ignored; default `(x = 1)` applies only for `undefined`, not `null`. Rest `...args` is an array. Function expression `const f = function () {}`; arrow `(a) => a * 2`, braces need `return`, `() => ({ ok: true })`. Functions are values: store, pass (`callback`), return. `f` is the function, `f()` calls it. Pure functions: same input, same output, no outside change.
- **Why it's like this:** first class functions were taken from Scheme, which Eich had been hired to bring to the browser ([Eich][eich]). Two forms exist because arrows (ES2015) are shorter and treat `this` differently (lesson `this`).
- **Walk through:** `shout(greet("Meera"))`, inside out; passing a function into `applyTwice`.
- **People get wrong:** `console.log` instead of `return`; `setTimeout(f(), 100)`; arrow with braces returns nothing.
- **Practise:** @predict undefined return; @fill arrow; @order; @code `clamp`; @code `applyTwice`; @spot passing a call; @code `compose(f, g)`.
- **Sources:** [Eich][eich], [javascript.info][jsinfo]

### 13 scope (new) Scope, hoisting and the call stack
- **Goal:** Say which variable a name means and when it exists.
- **Needs:** functions.
- **Teach:** Scopes: module, function, block `{}`. Lookup goes from the inner scope outward, decided by where code is **written**. Inner names shadow outer ones. Before a scope runs, its declarations are registered: function declarations usable at once; `var` exists as `undefined` and belongs to the whole function (ignores blocks); `let`, `const`, `class` exist but throw `ReferenceError` until their line (temporal dead zone), even `typeof`. Function expressions follow their variable. Call stack: each call gets its own frame with its own variables; return pops it. Recursion: a function calling itself needs a base case and progress toward it; too deep throws `RangeError`.
- **Why it's like this:** unlike C, blocks did not create scopes for `var`, and declarations were treated as moved to the top ([HOPL][hopl]); `let`/`const` fix this without breaking old pages.
- **Walk through:** `let x` shadowing with a TDZ error caught and named; stack frames of `sumTo(3)`.
- **People get wrong:** "let is not hoisted" (the name is reserved, unusable); scope decided by caller; recursion shares variables.
- **Practise:** @predict shadow; @predict var in block; @sort usable before its line; @order stack frames; @spot TDZ; @code recursive digit sum; @code `flatten` any depth with recursion.
- **Sources:** [MDN let][mdn-let], [HOPL][hopl]

### 14 arrays (new) Lists
- **Goal:** Keep an ordered list and change it.
- **Needs:** loops, functions.
- **Teach:** `[a, b]`, index from 0, `length`, last is `at(-1)`, out of range gives `undefined`. Assigning past the end leaves holes; avoid. `push/pop` at the end, `unshift/shift` at the front (renumbers every item). `indexOf` (strict), `includes` (finds `NaN`), `slice` copies a part, `splice(start, count, ...add)` changes the array and returns removed. `join`, `concat`, `reverse` (changes it). `for...of` for values; `for...in` gives index **strings** and inherited keys, don't use. Arrays of arrays for grids. `const` array can still change. `Array.from({ length: n })`.
- **Why it's like this:** array literals arrived in version 1.2, inspired by Python ([HOPL][hopl]); arrays are objects with number-like keys and a `length`.
- **Walk through:** `splice` removing and inserting, list after each step; grid `g[row][col]`.
- **People get wrong:** `slice` versus `splice`; `length - 1`; removing while looping forwards.
- **Practise:** @predict push/pop; @fill last item; @code largest without `Math.max`; @code remove all of a value without skipping; @code rotate a queue; @code sum of each row and column of a seat grid.
- **Sources:** [HOPL][hopl], [javascript.info][jsinfo]

### 15 objects (new) Records
- **Goal:** Group named values and walk through them.
- **Needs:** arrays.
- **Teach:** `{ name: "Ravi", age: 30 }`. Read `o.name` or `o["name"]`; brackets when the key is in a variable or not a valid name. Missing key gives `undefined`; reading from `undefined`/`null` throws `TypeError`; `?.` stops safely. Add, change, `delete`. Shorthand `{ name }`, computed `{ [key]: 1 }`, methods `{ greet() {} }`. Keys are strings or symbols (numbers become strings). `key in o` (includes inherited) versus `Object.hasOwn`. `Object.keys/values/entries`, `Object.fromEntries`. Order: integer-like keys ascending first, then other strings in insertion order. JSON: text format; `JSON.stringify` drops `undefined` and functions, turns `NaN` into `null`, throws on `bigint` and cycles; `JSON.parse` gives plain data, throws on bad text.
- **Why it's like this:** objects are the general record and dictionary of the language; JSON borrowed the literal syntax.
- **Walk through:** count letters into an object; a stringify/parse round trip showing a date become text.
- **People get wrong:** `o.key` with a variable; dot versus brackets; JSON is the same as an object.
- **Practise:** @predict missing key; @fill `?.` and `??`; @code tally votes; @code invert a lookup; @spot `o.field`; @code read a nested path `"a.b.c"` safely.
- **Sources:** [javascript.info][jsinfo], [MDN types][mdn-data]

### 16 references (new) Copies and references
- **Goal:** Predict what changes when you assign, pass or copy.
- **Needs:** arrays, objects, functions.
- **Teach:** A variable holds a primitive value, or a reference to an object. Assignment copies what the variable holds, so two names can reach one object. Arguments are passed the same way: mutating the object inside is seen outside; reassigning the parameter is not. `===` compares identity. `const` fixes the binding, `Object.freeze` fixes one level. Shallow copies: `{ ...o }`, `[...a]`, `slice`, `Object.assign`; nested objects are still shared. `structuredClone` copies deeply, handles cycles, throws `DataCloneError` on functions, loses class prototypes. JSON round trip loses types.
- **Why it's like this:** copying a large object on every assignment would cost time and memory; most languages with objects share by reference.
- **Walk through:** two-column table "names, objects" for `b = a`, `b.x = 2`, `b = {x:3}`.
- **People get wrong:** "objects are passed by reference so reassigning changes the caller"; spread is deep; `const` freezes.
- **Practise:** @predict two names; @predict function reassign versus mutate; @spot shallow copy bug; @code add item without mutating; @code update a nested address immutably; @quiz which copy fits.
- **Sources:** [structuredClone][mdn-clone], [javascript.info][jsinfo]

### 17 collections (deepen) Array methods
- **Goal:** Transform data with `map`, `filter`, `find`, `reduce` and sorting.
- **Needs:** arrays, callbacks, references.
- **Teach:** Callbacks get `(item, index, array)`, so `["1","2","3"].map(parseInt)` gives `[1, NaN, NaN]`. `forEach` returns nothing and can't `break`. `map` same length; `filter` items where callback is truthy; `find/findIndex/findLast`; `some/every` stop early (`every` of empty is `true`); `flat/flatMap`; `reduce(fn, start)`: without start uses the first item, throws on empty. Methods that mutate: `push pop shift unshift splice sort reverse fill`. Copying forms: `toSorted toReversed toSpliced with`. `sort` default converts to strings and compares code units (`[1,10,9]`); comparator returns negative, zero or positive; stable since ES2019; `undefined` goes last. `Object.groupBy`.
- **Why it's like this:** higher-order functions replace hand-written loops by naming the intent. Why default sort is textual: not found, say so (arrays may mix types).
- **Walk through:** `reduce` accumulator table; a filter then map then sort pipeline.
- **People get wrong:** `map` without return; `sort` on numbers; `reduce` without a start value.
- **Practise:** @predict sort; @fill comparator; @code totals by category (current); @code update cart immutably (current); @code build `map` and `filter` yourself; @code top three customers by spend with a tie rule.
- **Sources:** [MDN sort][mdn-sort], [Eloquent][eloq]

### 18 destructuring (new) Unpacking and spreading
- **Goal:** Pull values out and put them together concisely.
- **Needs:** objects, arrays, references.
- **Teach:** `const [a, , c = 0, ...rest] = list;` by position (works on any iterable). `const { id, name: title = "?", ...others } = user;` by key, renaming, defaults only on `undefined`. Nested patterns; a missing middle object throws, give it `= {}`. In parameters: `function f({ size = 1 } = {})`. Swap `[a, b] = [b, a]`. Spread `...` in array and call places needs an iterable; in object literals copies own enumerable properties, later keys win. Rest collects, spread expands: told apart by position. Shallow. Destructuring `null` throws.
- **Why it's like this:** added in ES2015 to replace repeated `user.x` lines and `arguments`/`apply` tricks.
- **Walk through:** an options object with defaults; merge order `{...defaults, ...chosen}` versus reversed.
- **People get wrong:** `:` renames, it is not a type; default ignores `null`; spread merges deeply.
- **Practise:** @fill patterns; @predict defaults with null; @spot merge order; @code `omit(obj, key)`; @code options function; @code pull five fields from a nested API reply that may miss parts.
- **Sources:** [javascript.info][jsinfo]

### 19 data-checkpoint (new) Checkpoint: library desk
- **Goal:** Model and transform a small dataset without mutating it.
- **Needs:** unit 3.
- **Teach:** No new rules. Choose array or object for each thing; index by id; keep functions pure.
- **Why it's like this:** most real code is reshaping lists of records.
- **Walk through:** one record through find, copy, replace.
- **People get wrong:** mutating nested items; `find` inside a loop over thousands.
- **Practise:** @quiz shape choice; @predict references; @spot mutation; @code `lend`, `giveBack` returning new data; @code overdue report grouped by member and sorted.
- **Sources:** [Eloquent][eloq]

### 20 closures (new) Closures
- **Goal:** Explain what a function remembers and use it on purpose.
- **Needs:** scope, functions.
- **Teach:** A function keeps a link to the scope it was **created** in, not a snapshot: it sees later changes to those variables. Each call makes new variables, so two counters are independent. Uses: private state, configured functions, `once`, memoise, callbacks. `for (let i ...)` creates a new `i` each round; `var` shares one. Captured data stays in memory while the function is reachable.
- **Why it's like this:** follows from functions being values plus lexical scope, the Scheme inheritance ([Eich][eich], [MDN][mdn-clos]): a returned function would otherwise refer to variables that no longer exist.
- **Walk through:** counter with a scope diagram (reuse current); the `var` loop printing 3, 3, 3.
- **People get wrong:** closures copy values; only returned functions close over things; all instances share state.
- **Practise:** @predict two counters; @predict changed outer variable; @spot var loop; @code `once` (current); @code `makeAccount` with private balance; @code `memoize`; @code `rateLimit(fn, n)` allowing n calls until reset.
- **Sources:** [MDN closures][mdn-clos]

### 21 this (new) `this`
- **Goal:** Say what `this` is at any call.
- **Needs:** objects with methods, closures.
- **Teach:** For `function`s, `this` is set by the call. In order: `new F()` gives the new object; `call/apply/bind` give the one you pass (a bound function can't be re-bound); `obj.f()` gives `obj` (the thing left of the dot, even for inherited methods); plain `f()` gives `undefined` in strict code (the global object in old sloppy scripts). Arrows have no `this`: they use the surrounding one, and `call/bind` cannot change it. A method handed over as a callback loses `obj`. `call(t, a, b)`, `apply(t, [a, b])`, `bind(t, a)` returns a new function. Don't use arrows as object methods.
- **Why it's like this:** every function has an implicit `this` so one function can serve many objects; the sloppy global fallback is called a source of confusion and bugs ([HOPL][hopl]).
- **Walk through:** same function four ways; `setTimeout(obj.tick)` fixed three ways.
- **People get wrong:** `this` means the object where it was written; arrows as methods; `bind` calls.
- **Practise:** @predict calls; @quiz arrow this; @code fix the lost timer (current); @fill `call`/`bind`; @spot arrow method; @code `borrow(method, target)`; @code chainable calculator returning `this`.
- **Sources:** [MDN this][mdn-this], [HOPL][hopl]

### 22 prototypes (new) Prototypes
- **Goal:** Follow where a property is found.
- **Needs:** `this`.
- **Teach:** Every object has a hidden `[[Prototype]]` link (`Object.getPrototypeOf`). Reading looks on the object, then up the chain to `null`; missing gives `undefined`. Writing normally creates an own property (setters intercept), shadowing the inherited one. `Object.create(p)`. A function used with `new` has a `.prototype` property: `new F()` makes an object linked to `F.prototype`, runs `F` with it as `this`, returns it unless `F` returns an object. `F.prototype` is not `F`'s prototype. `instanceof` checks the chain. Primitives borrow methods from wrapper prototypes. Shared mutable data on a prototype is shared. Don't extend built-in prototypes. `__proto__` accessor is deprecated; a user key named `__proto__` can cause prototype pollution (use `Map` or `Object.create(null)`).
- **Why it's like this:** Eich admired Self and chose delegation over classes ([Eich][eich], [HOPL][hopl]).
- **Walk through:** chain of an array: array, `Array.prototype`, `Object.prototype`, `null`.
- **People get wrong:** methods are copied into each object; writing changes the parent; `prototype` equals `[[Prototype]]`.
- **Practise:** @predict shared method (current); @predict shadowing; @spot shared array (current); @fill `Object.create`; @code constructor function with prototype method; @code write `myNew(F, ...args)` and `myInstanceof`.
- **Sources:** [MDN prototypes][mdn-proto]

### 23 objects-classes (deepen) Classes
- **Goal:** Build classes that protect their data, and use inheritance with care.
- **Needs:** prototypes, `this`.
- **Teach:** `class` sets up constructor and prototype: methods on `X.prototype`, fields on each instance, `static` on the class, `#private` fields and methods (enforced; `#x in obj`), `get/set`. Class bodies are strict; classes are in the TDZ before their line; calling without `new` throws. `extends` links both prototypes and statics; in a subclass call `super()` before `this`; `super.m()` runs the parent's with the same `this`. Arrow fields keep `this` but are made per instance. Spread and JSON drop the prototype. Prefer composition when the tree gets deep.
- **Why it's like this:** classes (ES2015) are mostly a tidier syntax over prototypes, not a second object model ([MDN][mdn-proto]); class proposals go back to 1996 ([HOPL][hopl]).
- **Walk through:** where each member lives, drawn as three boxes.
- **People get wrong:** methods per instance; `_name` is private; `this` before `super`.
- **Practise:** @predict shared method; @fill `#`; @spot missing super; @code bike dock (current); @code electric bike (current); @predict what survives JSON (current); @code a small shape hierarchy plus a composed version.
- **Sources:** [MDN prototypes][mdn-proto], [HOPL][hopl]

### 24 text-numbers-dates (rewrite) Patterns and dates
- **Goal:** Check text with regular expressions and handle moments in time.
- **Needs:** strings, objects, classes (`new`).
- **Teach:** Literal `/.../flags` or `new RegExp(s)` (double the backslashes; `RegExp.escape` for user text). `\d \w \s . [a-z] [^ ] ^ $ \b | ()`, quantifiers `* + ? {n,m}`, greedy, lazy with `?`. Groups `(?<name>)`. `test`, `match`, `matchAll` (needs `g`), `replace`, `split`. With `g` or `y`, `test/exec` remember `lastIndex`. Nested repeats like `(a+)+$` can hang on short input. **Dates:** `Date` stores milliseconds since 1970 UTC; months start at 0; out-of-range rolls over; `"2026-03-05"` parses as UTC but `"2026-03-05T00:00"` as local. Format with `Intl.DateTimeFormat` and `timeZone`; never add offsets by hand. `Temporal` is the newer API (finished, planned for ES2027); `Date` is legacy.
- **Why it's like this:** `Date` was transliterated from Java 1.0, bugs and all ([HOPL][hopl]).
- **Walk through:** build a booking-code pattern piece by piece; one instant in two zones.
- **People get wrong:** unanchored validation; `g` with `test`; month 1.
- **Practise:** @fill named groups; @spot `g` flag; @predict month rollover; @code parse price to cents (current); @code `dayIn(instant, zone)` (current); @code pull all `#tags`.
- **Sources:** [MDN regex][mdn-re], [MDN Date][mdn-date], [finished proposals][tc39]

### 25 errors (deepen) Errors on purpose
- **Goal:** Throw useful errors and catch only what you can handle.
- **Needs:** classes, JSON.
- **Teach:** Built-ins: `Error, TypeError, RangeError, ReferenceError, SyntaxError`, with `name, message, stack, cause`. `throw` unwinds the stack to the nearest `catch`; any value can be thrown, throw `Error`s. `try/catch/finally`; `catch {}` without a name; `finally` always runs, and a `return` inside it replaces the result or swallows the error (don't). Custom classes, `instanceof`, rethrow what you don't know, wrap with `{ cause }`. `Error.isError` (ES2026). A `try` does not catch errors thrown later by a callback. Expected outcomes may be returned instead. Debugging: read the stack top down.
- **Why it's like this:** exceptions arrived in ES3, allowing any value to be thrown ([HOPL][hopl]); before that errors stopped the script.
- **Walk through:** an error crossing three frames; `finally` with return.
- **People get wrong:** empty catch; one huge `try`; string throws lose the stack.
- **Practise:** @predict finally (current); @spot swallowed error (current); @quiz which catch (current); @code catch only BadInput (current); @code keep the cause (current); @code validator collecting every problem into one error.
- **Sources:** [HOPL][hopl], [javascript.info][jsinfo]

### 26 modules (deepen) Modules and packages
- **Goal:** Split a program into files with clear edges.
- **Needs:** functions, scope.
- **Teach:** Each module has its own scope and is strict. Named `export` and `export default`; `import { a as b }`, `* as ns`. Imports are **live read-only bindings**: the exporter can reassign, the importer cannot. Imports are hoisted; a module runs once; dependencies run first. Cycles can hit the TDZ. `import()` returns a promise (preview, taught in unit 6; keep the demo to a click). `import data from "./x.json" with { type: "json" }`. Top-level `await` delays importers. Browser needs `type="module"` and `./` paths; packages: npm, `package.json`, `^` ranges, lock file, dev dependencies, CommonJS `require` for reading old code; supply-chain care.
- **Why it's like this:** before ES2015 files shared one global scope; 1.2's `import/export` were for signed scripts and never adopted elsewhere ([HOPL][hopl]).
- **Walk through:** live binding with a counter across two files (`@demo`).
- **People get wrong:** braces with defaults; imports are copies; package paths versus `./`.
- **Practise:** @demo three files (current); @quiz default import (current); @web repair imports (current); @web load on click (current); @spot cycle (current); @sort dependencies (current); @web split one tangled file into three.
- **Sources:** [MDN modules][mdn-mod], [HOPL][hopl]

### 27 maps-sets (new) Map, Set and WeakMap
- **Goal:** Pick the right collection.
- **Needs:** objects, references. Takes the Set/Map part of `iterators`.
- **Teach:** `Map`: any key type, insertion order, `get/set/has/delete/size`, iterable; keys compared by SameValueZero (`NaN` matches, objects by identity). `map[key] =` sets an ordinary property instead. `Set`: unique values; dedupe `[...new Set(a)]`; `union, intersection, difference, isSubsetOf` (ES2025). `WeakMap/WeakSet`: keys are objects (or unregistered symbols), held weakly, no size or iteration. Object for fixed known fields, Map for keys that are data. `JSON.stringify(map)` gives `{}`. `Map.getOrInsert` is new in ES2026 (fence only).
- **Why it's like this:** object keys become strings and inherited names collide; Weak versions can't be listed because entries vanish when memory is reclaimed ([MDN][mdn-gc]).
- **Walk through:** same words counted with object and `Map`, using `"constructor"` as a word.
- **People get wrong:** `map.get({id:1})` finds an equal-looking key; `length` on a Set.
- **Practise:** @predict object keys; @quiz choose; @fill Set ops; @code dedupe by id; @code group with `Map`; @code two-way lookup; @code LRU cache using `Map` order.
- **Sources:** [MDN equality][mdn-eq], [MDN memory][mdn-gc], [finished proposals][tc39]

### 28 iterators (deepen) Iterators and generators
- **Goal:** Produce values only when needed.
- **Needs:** maps-sets, classes, errors.
- **Teach:** Iterable: has `[Symbol.iterator]()` returning an iterator with `next()` → `{ value, done }`. `for...of`, spread, destructuring use it; plain objects aren't iterable. `break` or early destructuring calls `return()`. `function*`: calling runs nothing; `next(v)` resumes to the next `yield`, and `v` becomes that `yield`'s value; `yield*` delegates. Iterators are used up once. Helpers `map, filter, take, drop, flatMap, toArray` (ES2025) are lazy. Async iteration is in `async`, so move the paging exercise there.
- **Why it's like this:** one protocol lets every loop-like syntax work with any data source.
- **Walk through:** interleaved logs of a generator (current); hand-written iterator for a range.
- **People get wrong:** `for...in` versus `of`; generator runs on call; reusing one iterator.
- **Practise:** @predict for in/of (current); @predict lazy body (current); @code make a class iterable; @code `take` (current); @spot used-up iterator (current); @code walk a folder tree with `yield*` and report sizes by type in a `Map` (unit pull-together).
- **Sources:** [MDN iteration][mdn-iter]

### 29 event-loop (rewrite) The event loop
- **Goal:** Predict the order of timers and callbacks.
- **Needs:** call stack, callbacks.
- **Teach:** One thread per agent: one stack, run to completion. Slow things are done by the host (browser, Node); when ready, their callbacks are queued as **tasks**. Loop: take a task, run it fully, run all **microtasks** (including new ones), maybe render. `setTimeout(f, ms)` means "not before ms"; nested timers have a minimum of about 4 ms. `queueMicrotask`. `clearTimeout`, `setInterval` drift. A long loop freezes input and drawing; split work or use a Web Worker. Promise callbacks are microtasks (preview via `queueMicrotask` so nothing is used early).
- **Why it's like this:** run-to-completion means handlers never interrupt each other, "a fundamental principle of JavaScript" ([HOPL][hopl]); the price is that one slow job blocks all.
- **Walk through:** stack, microtask and task columns for five lines.
- **People get wrong:** `0` ms runs now; timers run in parallel with your code; `try` around `setTimeout`.
- **Practise:** @predict timers order; @order loop steps; @predict microtask before timer; @quiz frozen page (current); @code `delayEach` with timers; @code debounce (current); @code throttle.
- **Sources:** [execution model][mdn-exec], [HOPL][hopl]

### 30 promises (new) Promises
- **Goal:** Create and chain promises and handle failure.
- **Needs:** event-loop, errors.
- **Teach:** A promise is pending, then fulfilled or rejected, once. `new Promise((resolve, reject) => ...)`: the executor runs immediately. `resolve(promise)` follows it. `then(onOk, onErr)` returns a **new** promise: a returned value fulfils it, a returned promise is waited for, a throw rejects it. `catch`, `finally` (passes the value through). Callbacks are always later, as microtasks. Rejection skips to the next handler; after `catch` the chain continues. Return inside `then` or the work floats. Unhandled rejections are reported. Promisify a callback API. Don't wrap a promise in `new Promise`.
- **Why it's like this:** nested callbacks repeated error handling at every level; a promise is a value you can return and combine ([MDN][mdn-prom]).
- **Walk through:** pyramid turned into a flat chain; values flowing down a chain with one throw.
- **People get wrong:** missing `return`; executor is deferred; `catch` ends the chain.
- **Practise:** @predict executor order; @predict chain values; @spot floating promise; @code `wait(ms)`; @code promisify; @code `timeout(promise, ms)` with `new Promise`; @predict mixed timers, thens and logs.
- **Sources:** [MDN promises][mdn-prom]

### 31 async (deepen) async and await
- **Goal:** Run work in sequence or together, with limits, retries and cancel.
- **Needs:** promises.
- **Teach:** `async` functions always return a promise. `await` pauses only that function, resumes as a microtask, throws on rejection; use `try/catch`, and `return await` inside `try`. Sequential versus `Promise.all`; `all` rejects on first failure but others keep running; `allSettled`, `race`, `any` (`AggregateError`). `forEach` ignores promises. Forgetting `await` makes checks always truthy. `fetch` rejects only on network failure; check `res.ok`. `AbortController`, `AbortSignal.timeout`. Async generators, `for await...of`, `Array.fromAsync`.
- **Why it's like this:** `await` lets asynchronous code read top to bottom with ordinary `try` while keeping the single thread free.
- **Walk through:** timeline of sequential against parallel (current predict).
- **People get wrong:** `await` blocks everything; `all` cancels the rest.
- **Practise:** @predict a/c/b (from current event-loop); @spot forgotten await; @code retry with backoff (current); @code pool with limit (current); @code read every page (from current iterators); @code `myAllSettled`.
- **Sources:** [MDN promises][mdn-prom], [execution model][mdn-exec]

### 32 memory (new) Memory and speed
- **Goal:** Find why a program holds memory or runs slowly.
- **Needs:** closures, maps-sets, async.
- **Teach:** Memory is freed when an object is no longer **reachable** from roots (globals, running stacks); mark and sweep, so cycles are fine. Leaks: growing caches, listeners and intervals never removed, closures holding large data, removed page nodes still referenced. `WeakMap` ties data to a key's life; `WeakRef` and `FinalizationRegistry` have no timing promise, avoid. Cost: `includes/find` scan the list, `Set/Map` lookup is near constant; `shift` renumbers; spreading inside `reduce` is quadratic. Measure with `performance.now()` and profiler before changing.
- **Why it's like this:** automatic collection removes a class of crashes; the cost is that you control lifetime only through references ([MDN][mdn-gc]).
- **Walk through:** reachability drawing; quadratic versus linear dedupe timed.
- **People get wrong:** `delete`/`= null` frees at once; cycles leak; micro-tweaks before algorithm.
- **Practise:** @quiz reachable; @spot leaking listener list; @predict closure retention; @code fix quadratic join of two lists; @code cache with a size limit; @open diagnose a dashboard that slows over a day.
- **Sources:** [MDN memory][mdn-gc]

### 33 metaprogramming (new) Code that shapes code
- **Goal:** Intercept and describe objects, and know when not to.
- **Needs:** prototypes, classes.
- **Teach:** Property flags `writable, enumerable, configurable` via `Object.defineProperty`/`getOwnPropertyDescriptor` (defaults false when defined this way); getters and setters; `freeze, seal`. Symbols as unique keys; well-known `Symbol.iterator`, `Symbol.toPrimitive`. Tagged templates receive string parts and values (safe HTML escaping). `Proxy(target, traps)`: `get, set, has, deleteProperty, ownKeys, apply, construct`; `set` returns true or strict code throws; invariants enforced; `Reflect` forwards default behaviour, pass `receiver`. `eval`/`new Function` run strings as code: never on user input. Decorators exist in TypeScript, out of scope.
- **Why it's like this:** libraries (reactivity, validation, mocking) need to observe property access; Reflect mirrors the traps one for one ([MDN][mdn-meta]).
- **Walk through:** logging proxy; tag function receiving its parts.
- **People get wrong:** Proxy changes the target itself; private `#` fields work through a proxy (they don't).
- **Practise:** @predict descriptor flags; @fill trap; @code read-only view; @code validating `set`; @code `html` escaping tag; @code `observable(obj, onChange)` for nested objects.
- **Sources:** [MDN metaprogramming][mdn-meta]

### 34 interview (new) Build the classics
- **Goal:** Implement standard utilities and defend the edge cases.
- **Needs:** closures, `this`, prototypes, recursion, promises, maps-sets.
- **Teach:** Method: state the contract, list edge cases, write tests, then code. `bind`: preserve `this`, prepend arguments, work with `new` (hard part). `debounce/throttle`: timers, latest args and `this`, cancel. `Promise.all`: results by index not finish order, count remaining, empty input resolves `[]`, accept non-promises via `Promise.resolve`, reject once. Deep clone: recursion, arrays, `Date`, `Map`, `Set`, cycles with `WeakMap`, keep prototype choice explicit. Emitter: `on/off/once/emit`, copy the listener list before looping.
- **Why it's like this:** each classic tests one rule from earlier lessons.
- **Walk through:** `myBind` in three versions, naming what each gets wrong.
- **People get wrong:** pushing results in completion order; arrow where `this` matters; infinite recursion on cycles.
- **Practise:** @quiz contracts; @code `myBind`; @code debounce with `cancel` and `this`; @code `promiseAll`; @code `deepClone` with cycles; @code emitter with `once`. min 25.
- **Sources:** [MDN this][mdn-this], [MDN promises][mdn-prom], [structuredClone][mdn-clone]

### 35 reactive-store (keep) Terminus: build a reactive store
- **Goal:** Build state that updates whatever depends on it.
- **Needs:** closures, maps-sets, errors (`finally`).
- **Teach:** Keep the current three steps (signal, effect, computed). Rewrite step 1 as `@code js` without types; optional stretch in the `ts` course. Explain dependency tracking with the shared `active` variable, copying the listener set, `Object.is`, restoring `active` in `finally`. Add a fourth step: `batch`, plus cleanup so an effect drops stale dependencies.
- **Why it's like this:** signals update only what read the value, instead of redrawing all.
- **Walk through:** read `get()`, listener recorded, `set()` reruns.
- **People get wrong:** forgetting same-value check; dependencies never removed.
- **Practise:** three current @code steps, @code batch and cleanup, current @open trade-off.
- **Sources:** [MDN equality][mdn-eq]

[spec-abs]: https://tc39.es/ecma262/multipage/abstract-operations.html
[spec-expr]: https://tc39.es/ecma262/multipage/ecmascript-language-expressions.html
[tc39]: https://github.com/tc39/proposals/blob/main/finished-proposals.md
[hopl]: https://www.wirfs-brock.com/allen/jshopl.pdf
[eich]: https://brendaneich.com/2008/04/popularity/
[jsinfo]: https://javascript.info/
[eloq]: https://eloquentjavascript.net/
[odin]: https://www.theodinproject.com/paths/full-stack-javascript/courses/javascript
[mdn-data]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures
[mdn-eq]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness
[mdn-add]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Addition
[mdn-prec]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence
[mdn-num]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number
[mdn-str]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String
[mdn-let]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let
[mdn-clos]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures
[mdn-this]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this
[mdn-proto]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain
[mdn-sort]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
[mdn-clone]: https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone
[mdn-re]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions
[mdn-date]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date
[mdn-mod]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules
[mdn-iter]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols
[mdn-exec]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model
[mdn-prom]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises
[mdn-gc]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management
[mdn-meta]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Meta_programming
