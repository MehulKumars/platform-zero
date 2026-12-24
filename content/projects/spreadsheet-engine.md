---
kind: capstone
title: Spreadsheet engine
pitch: Build the part of a spreadsheet that does the thinking: formulas, ranges, loops that would never end, and recalculating only what changed.
line: js
kit: js
level: 3
hours: 6
skills: parsing, recursion, graphs, maps and sets, error handling
needs: js/collections, js/errors, js/objects-classes
stretch: Add IF and comparisons; Support absolute references such as $A$1 and copying a formula to another cell; Put a grid on top of it in React
---
Meera runs a catering business, and her ordering app has a "quote" screen that is really a spreadsheet: quantities, prices, a delivery fee, a total. It was built on a library nobody can maintain. You're replacing the engine underneath it. No screen, only the logic.

"People type all sorts of things," she says. "A heading in the middle of a column of numbers. A total that includes itself. Lower case `b2`. And the big quotes have hundreds of rows, so typing one digit can't make the whole thing think for a second."

Never use `eval` or `new Function`. A cell is text typed by a stranger, and `eval` would run it as a program.

@start
== starter
function createSheet() {
  return {
    set(ref, raw) {},
    get(ref) {
      return "";
    },
  };
}
@end

@milestone Cells and arithmetic
`createSheet()` returns `set(ref, raw)` and `get(ref)`.

- A reference is letters then a row number from 1, in any capitals. `set` throws for anything else.
- `get` gives a number for numeric text, the text itself for words, and `""` for an empty cell.
- Text starting with `=` is a formula with numbers, `+ - * /`, brackets and a minus in front.
- A formula that doesn't make sense shows `#ERROR!`. Division by zero shows `#DIV/0!`.

Store what was typed. Work out the answer when asked.
== tests
{
const s = createSheet();
s.set("A1", "12.5"); s.set("a2", "Cups"); s.set("A3", "=2+3*4"); s.set("A4", "=(2+3)*4");
s.set("A5", "=10-4-3"); s.set("A6", "=-(2+3)*2"); s.set("A7", "=100/8/5");
check("numbers become numbers, words stay words", [s.get("A1"), s.get("A2"), s.get("Z9")], [12.5, "Cups", ""]);
check("times before plus", [s.get("A3"), s.get("A4")], [14, 20]);
check("same precedence runs left to right", [s.get("A5"), s.get("A7")], [3, 2.5]);
check("minus in front", s.get("A6"), -10);
check("lower case references work", s.get("a3"), 14);
for (const [ref, raw] of [["B1", "=2+"], ["B2", "=(1"], ["B3", "=1 2"], ["B4", "=alert('hi')"], ["B5", "="]]) s.set(ref, raw);
check("bad formulas show #ERROR!", ["B1", "B2", "B3", "B4", "B5"].map((r) => s.get(r)), Array(5).fill("#ERROR!"));
s.set("B6", "=1/(2-2)");
check("dividing by zero", s.get("B6"), "#DIV/0!");
let threw = false; try { s.set("11", "1"); } catch { threw = true; }
check("a nonsense cell name is refused", threw, true);
}
== hint
Split the job in three: cut the text into tokens, turn the tokens into a tree, then walk the tree. `2+3*4` should become a plus whose right side is a times.
== hint
Write one function per level of precedence. `expression` adds and subtracts `term`s. `term` multiplies and divides `factor`s. A `factor` is a number, a minus, or a bracketed expression.
== hint
Each level is a loop: read one item from the level below, then while the next token is one of my operators, take it and read another. After the whole formula, leftover tokens mean `#ERROR!`.
== solution
class CellError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}
const REF = /^[A-Z]+[1-9]\d*$/;

function cleanRef(ref) {
  const name = String(ref).trim().toUpperCase();
  if (!REF.test(name)) throw new Error(`Not a cell reference: ${ref}`);
  return name;
}

// ---------- reading formulas ----------
function tokenize(text) {
  const pattern = /\s*(\d+(?:\.\d+)?|[A-Z]+\d*|[-+*/():,])/y;
  const tokens = [];
  const source = text.toUpperCase().trimEnd();
  while (pattern.lastIndex < source.length) {
    const found = pattern.exec(source);
    if (!found) throw new CellError("#ERROR!");
    tokens.push(found[1]);
  }
  return tokens;
}

// expression := term (+|- term)*
// term       := factor (*|/ factor)*
// factor     := -factor | ( expression ) | number
function parse(text) {
  const tokens = tokenize(text);
  let at = 0;
  const peek = () => tokens[at];
  const take = () => tokens[at++];
  const expect = (t) => { if (take() !== t) throw new CellError("#ERROR!"); };

  function chain(next, ops) {
    let node = next();
    while (ops.includes(peek())) node = { type: "op", op: take(), a: node, b: next() };
    return node;
  }
  const expression = () => chain(term, ["+", "-"]);
  const term = () => chain(factor, ["*", "/"]);

  function factor() {
    const t = take();
    if (t === "-") return { type: "neg", a: factor() };
    if (t === "(") {
      const inside = expression();
      expect(")");
      return inside;
    }
    if (/^\d/.test(t ?? "")) return { type: "num", value: Number(t) };
    throw new CellError("#ERROR!");
  }

  const tree = expression();
  if (at < tokens.length) throw new CellError("#ERROR!");
  return tree;
}

function evaluate(node) {
  switch (node.type) {
    case "num": return node.value;
    case "neg": return -evaluate(node.a);
    case "op": {
      const a = evaluate(node.a), b = evaluate(node.b);
      if (node.op === "+") return a + b;
      if (node.op === "-") return a - b;
      if (node.op === "*") return a * b;
      if (b === 0) throw new CellError("#DIV/0!");
      return a / b;
    }
  }
}

function plainValue(raw) {
  return raw.trim() !== "" && Number.isFinite(Number(raw)) ? Number(raw) : raw;
}

// ---------- the sheet ----------
function createSheet() {
  const cells = new Map();
  return {
    set(ref, raw) {
      cells.set(cleanRef(ref), String(raw));
    },
    get(ref) {
      const raw = cells.get(cleanRef(ref)) ?? "";
      if (!raw.startsWith("=")) return plainValue(raw);
      try {
        return evaluate(parse(raw.slice(1)));
      } catch (e) {
        if (e instanceof CellError) return e.code;
        throw e;
      }
    },
  };
}
== why
This is a **recursive descent parser**, and the grammar in the comment maps to one function per line. Precedence falls out of which function calls which, with no table to maintain. It also only understands what you taught it, so `=alert('hi')` is a typo here and not a program.
@end

@milestone References
Formulas can name cells: `=A1*B2`.

- An empty cell counts as 0.
- A cell holding words makes the formula `#VALUE!`.
- If a cell it reads shows an error, the formula shows the same error.
== tests
{
const s = createSheet();
s.set("A1", "40"); s.set("B1", "12"); s.set("C1", "=a1*b1"); s.set("D1", "=C1+100");
check("formulas read other cells", [s.get("C1"), s.get("D1")], [480, 580]);
s.set("A1", "50");
check("and follow their changes", s.get("D1"), 700);
s.set("E1", "=Z99+1");
check("an empty cell counts as 0", s.get("E1"), 1);
s.set("F1", "Guests"); s.set("G1", "=F1*2"); s.set("G2", "=F1");
check("words can't be used as numbers", [s.get("G1"), s.get("G2")], ["#VALUE!", "#VALUE!"]);
s.set("H1", "=1/0"); s.set("H2", "=H1+1");
check("an error spreads to whatever reads it", s.get("H2"), "#DIV/0!");
}
== hint
A reference is a new kind of `factor`. Let `evaluate` take a `read(ref)` function, so it doesn't need to know how cells are stored.
== hint
`get` can pass itself as `read`. One small function then turns what it returns into a number, or throws the right error.
== hint
Errors are values that travel: if `read` returns `"#DIV/0!"`, throw a `CellError` with that same code.
== solution
class CellError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}
const REF = /^[A-Z]+[1-9]\d*$/;

function cleanRef(ref) {
  const name = String(ref).trim().toUpperCase();
  if (!REF.test(name)) throw new Error(`Not a cell reference: ${ref}`);
  return name;
}

// ---------- reading formulas ----------
function tokenize(text) {
  const pattern = /\s*(\d+(?:\.\d+)?|[A-Z]+\d*|[-+*/():,])/y;
  const tokens = [];
  const source = text.toUpperCase().trimEnd();
  while (pattern.lastIndex < source.length) {
    const found = pattern.exec(source);
    if (!found) throw new CellError("#ERROR!");
    tokens.push(found[1]);
  }
  return tokens;
}

// expression := term (+|- term)*
// term       := factor (*|/ factor)*
// factor     := -factor | ( expression ) | number | ref
function parse(text) {
  const tokens = tokenize(text);
  let at = 0;
  const peek = () => tokens[at];
  const take = () => tokens[at++];
  const expect = (t) => { if (take() !== t) throw new CellError("#ERROR!"); };

  function chain(next, ops) {
    let node = next();
    while (ops.includes(peek())) node = { type: "op", op: take(), a: node, b: next() };
    return node;
  }
  const expression = () => chain(term, ["+", "-"]);
  const term = () => chain(factor, ["*", "/"]);

  function factor() {
    const t = take();
    if (t === "-") return { type: "neg", a: factor() };
    if (t === "(") {
      const inside = expression();
      expect(")");
      return inside;
    }
    if (/^\d/.test(t ?? "")) return { type: "num", value: Number(t) };
    if (REF.test(t ?? "")) return { type: "ref", ref: t };
    throw new CellError("#ERROR!");
  }

  const tree = expression();
  if (at < tokens.length) throw new CellError("#ERROR!");
  return tree;
}

const ERRORS = ["#ERROR!", "#DIV/0!", "#VALUE!"];

function asNumber(value) {
  if (value === "") return 0;
  if (typeof value === "number") return value;
  throw new CellError(ERRORS.includes(value) ? value : "#VALUE!");
}

function evaluate(node, read) {
  switch (node.type) {
    case "num": return node.value;
    case "neg": return -evaluate(node.a, read);
    case "ref": return asNumber(read(node.ref));
    case "op": {
      const a = evaluate(node.a, read), b = evaluate(node.b, read);
      if (node.op === "+") return a + b;
      if (node.op === "-") return a - b;
      if (node.op === "*") return a * b;
      if (b === 0) throw new CellError("#DIV/0!");
      return a / b;
    }
  }
}

function plainValue(raw) {
  return raw.trim() !== "" && Number.isFinite(Number(raw)) ? Number(raw) : raw;
}

// ---------- the sheet ----------
function createSheet() {
  const cells = new Map();
  function get(ref) {
    const raw = cells.get(cleanRef(ref)) ?? "";
    if (!raw.startsWith("=")) return plainValue(raw);
    try {
      return asNumber(evaluate(parse(raw.slice(1)), get));
    } catch (e) {
      if (e instanceof CellError) return e.code;
      throw e;
    }
  }
  return {
    get,
    set(ref, raw) {
      cells.set(cleanRef(ref), String(raw));
    },
  };
}
== why
Passing `read` in keeps the evaluator ignorant of the sheet. You're about to change how values are stored, twice, and the evaluator won't need to care.
@end

@milestone Ranges and functions
Add `SUM`, `AVERAGE`, `MIN`, `MAX` and `COUNT`. Each takes one or more arguments: expressions, or ranges such as `B1:C9`, which may be written from either corner.

- Inside a range, words and empty cells are skipped. That's Meera's heading in the middle of a column.
- Errors inside a range are **not** skipped.
- `AVERAGE` of no numbers is `#DIV/0!`. `MIN` and `MAX` of none are 0.
- An unknown function shows `#NAME?`. A range anywhere else is `#ERROR!`.
== tests
{
const s = createSheet();
["Price", "10", "20", "", "60"].forEach((v, i) => s.set("B" + (i + 1), v));
const value = (formula) => { s.set("D1", formula); return s.get("D1"); };
check("SUM skips the heading and the gap", value("=SUM(B1:B5)"), 90);
check("AVERAGE counts only numbers", value("=average(b1:b5)"), 30);
check("COUNT, MIN and MAX", [value("=COUNT(B1:B5)"), value("=MIN(B1:B5)"), value("=MAX(B1:B5)")], [3, 10, 60]);
check("several arguments mix with arithmetic", value("=SUM(B2, B3:B5, 2*5) / 4"), 25);
s.set("C2", "1"); s.set("C3", "2");
check("a range can be a rectangle, given backwards", value("=SUM(C3:B2)"), 33);
check("an unknown function", value("=TOTAL(B1:B5)"), "#NAME?");
check("built-in names are not functions", value("=CONSTRUCTOR(1)"), "#NAME?");
check("nothing to average", value("=AVERAGE(E1:E9)"), "#DIV/0!");
check("a range on its own is an error", value("=B1:B5+1"), "#ERROR!");
s.set("B4", "=1/0");
check("an error inside a range is not skipped", value("=SUM(B1:B5)"), "#DIV/0!");
}
== hint
A name followed by `(` is a call. Read one argument, then more while the next token is a comma.
== hint
An argument is a range when the token after a reference is `:`. Turn columns into numbers to walk from one corner to the other: `A` is 1, `Z` is 26, `AA` is 27.
== hint
Make every argument give a list of numbers: a range gives the numbers it finds, an expression gives a list of one. Then `flatMap` and hand the list to the function. Look names up with `Object.hasOwn`.
== solution
class CellError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}
const REF = /^[A-Z]+[1-9]\d*$/;

function cleanRef(ref) {
  const name = String(ref).trim().toUpperCase();
  if (!REF.test(name)) throw new Error(`Not a cell reference: ${ref}`);
  return name;
}

// ---------- reading formulas ----------
function tokenize(text) {
  const pattern = /\s*(\d+(?:\.\d+)?|[A-Z]+\d*|[-+*/():,])/y;
  const tokens = [];
  const source = text.toUpperCase().trimEnd();
  while (pattern.lastIndex < source.length) {
    const found = pattern.exec(source);
    if (!found) throw new CellError("#ERROR!");
    tokens.push(found[1]);
  }
  return tokens;
}

// expression := term (+|- term)*
// term       := factor (*|/ factor)*
// factor     := -factor | ( expression ) | number | ref | NAME( argument, ... )
// argument   := ref:ref | expression
function parse(text) {
  const tokens = tokenize(text);
  let at = 0;
  const peek = () => tokens[at];
  const take = () => tokens[at++];
  const expect = (t) => { if (take() !== t) throw new CellError("#ERROR!"); };

  function chain(next, ops) {
    let node = next();
    while (ops.includes(peek())) node = { type: "op", op: take(), a: node, b: next() };
    return node;
  }
  const expression = () => chain(term, ["+", "-"]);
  const term = () => chain(factor, ["*", "/"]);

  function factor() {
    const t = take();
    if (t === "-") return { type: "neg", a: factor() };
    if (t === "(") {
      const inside = expression();
      expect(")");
      return inside;
    }
    if (/^\d/.test(t ?? "")) return { type: "num", value: Number(t) };
    if (REF.test(t ?? "")) return { type: "ref", ref: t };
    if (/^[A-Z]+$/.test(t ?? "") && peek() === "(") return call(t);
    throw new CellError("#ERROR!");
  }

  function argument() {
    if (REF.test(peek() ?? "") && tokens[at + 1] === ":") {
      const from = take();
      take();
      const to = take();
      if (!REF.test(to ?? "")) throw new CellError("#ERROR!");
      return { type: "range", refs: expand(from, to) };
    }
    return expression();
  }
  function call(name) {
    take(); // the "("
    const args = [argument()];
    while (peek() === ",") {
      take();
      args.push(argument());
    }
    expect(")");
    return { type: "call", name, args };
  }

  const tree = expression();
  if (at < tokens.length) throw new CellError("#ERROR!");
  return tree;
}

const ERRORS = ["#ERROR!", "#DIV/0!", "#VALUE!", "#NAME?"];

function asNumber(value) {
  if (value === "") return 0;
  if (typeof value === "number") return value;
  throw new CellError(ERRORS.includes(value) ? value : "#VALUE!");
}

function split(ref) {
  const [, letters, row] = /^([A-Z]+)(\d+)$/.exec(ref);
  let column = 0;
  for (const ch of letters) column = column * 26 + ch.charCodeAt(0) - 64;
  return [column, Number(row)];
}
function columnName(n) {
  let name = "";
  for (; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
}
function expand(from, to) {
  const [c1, r1] = split(from), [c2, r2] = split(to);
  const refs = [];
  for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++)
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) refs.push(columnName(c) + r);
  return refs;
}

const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const FUNCTIONS = {
  SUM: sum,
  COUNT: (xs) => xs.length,
  AVERAGE: (xs) => {
    if (!xs.length) throw new CellError("#DIV/0!");
    return sum(xs) / xs.length;
  },
  MIN: (xs) => (xs.length ? xs.reduce((a, b) => Math.min(a, b)) : 0),
  MAX: (xs) => (xs.length ? xs.reduce((a, b) => Math.max(a, b)) : 0),
};

function numbersIn(arg, read) {
  if (arg.type !== "range") return [evaluate(arg, read)];
  const found = [];
  for (const ref of arg.refs) {
    const value = read(ref);
    if (ERRORS.includes(value)) throw new CellError(value);
    if (typeof value === "number") found.push(value);
  }
  return found;
}

function evaluate(node, read) {
  switch (node.type) {
    case "num": return node.value;
    case "neg": return -evaluate(node.a, read);
    case "ref": return asNumber(read(node.ref));
    case "call": {
      if (!Object.hasOwn(FUNCTIONS, node.name)) throw new CellError("#NAME?");
      return FUNCTIONS[node.name](node.args.flatMap((arg) => numbersIn(arg, read)));
    }
    case "op": {
      const a = evaluate(node.a, read), b = evaluate(node.b, read);
      if (node.op === "+") return a + b;
      if (node.op === "-") return a - b;
      if (node.op === "*") return a * b;
      if (b === 0) throw new CellError("#DIV/0!");
      return a / b;
    }
  }
}

function plainValue(raw) {
  return raw.trim() !== "" && Number.isFinite(Number(raw)) ? Number(raw) : raw;
}

// ---------- the sheet ----------
function createSheet() {
  const cells = new Map();
  function get(ref) {
    const raw = cells.get(cleanRef(ref)) ?? "";
    if (!raw.startsWith("=")) return plainValue(raw);
    try {
      return asNumber(evaluate(parse(raw.slice(1)), get));
    } catch (e) {
      if (e instanceof CellError) return e.code;
      throw e;
    }
  }
  return {
    get,
    set(ref, raw) {
      cells.set(cleanRef(ref), String(raw));
    },
  };
}
== why
Skipping words but not errors matches what people expect from a spreadsheet. A heading was never meant to be added. A broken price was, and a total that silently left it out would be a wrong quote sent to a customer.
@end

@milestone Loops that never end
A formula can read itself, directly or through other cells. Today that crashes. Every cell on such a loop, and every cell that reads from one, shows `#CIRC!`. Changing a cell to break the loop repairs them.

Reading the same cell twice, as in `=G1+G1`, is not a loop.
== tests
{
const s = createSheet();
s.set("A1", "=A1+1");
check("a cell that reads itself", s.get("A1"), "#CIRC!");
s.set("B1", "=C1"); s.set("C1", "=D1*2"); s.set("D1", "=B1"); s.set("E1", "=B1+1");
check("a longer loop", [s.get("B1"), s.get("C1"), s.get("D1")], ["#CIRC!", "#CIRC!", "#CIRC!"]);
check("a cell reading the loop is marked too", s.get("E1"), "#CIRC!");
s.set("F1", "5"); s.set("F6", "=SUM(F1:F6)");
check("a total that includes itself", s.get("F6"), "#CIRC!");
s.set("D1", "4");
check("breaking the loop repairs every cell", [s.get("B1"), s.get("C1"), s.get("E1")], [8, 8, 9]);
s.set("G1", "2"); s.set("H1", "=G1+G1*G1");
check("reading one cell twice is not a loop", s.get("H1"), 6);
}
== hint
While working out a cell, remember that you're inside it. If you're asked for it again before you've finished, you've gone in a circle.
== hint
Keep a set of cells being worked out. Add on the way in, and remove on the way out, including when an error is thrown.
== hint
That's `try` and `finally`. If you never remove the name, the second read in `=G1+G1` looks like a loop.
== solution
class CellError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}
const REF = /^[A-Z]+[1-9]\d*$/;

function cleanRef(ref) {
  const name = String(ref).trim().toUpperCase();
  if (!REF.test(name)) throw new Error(`Not a cell reference: ${ref}`);
  return name;
}

// ---------- reading formulas ----------
function tokenize(text) {
  const pattern = /\s*(\d+(?:\.\d+)?|[A-Z]+\d*|[-+*/():,])/y;
  const tokens = [];
  const source = text.toUpperCase().trimEnd();
  while (pattern.lastIndex < source.length) {
    const found = pattern.exec(source);
    if (!found) throw new CellError("#ERROR!");
    tokens.push(found[1]);
  }
  return tokens;
}

// expression := term (+|- term)*
// term       := factor (*|/ factor)*
// factor     := -factor | ( expression ) | number | ref | NAME( argument, ... )
// argument   := ref:ref | expression
function parse(text) {
  const tokens = tokenize(text);
  let at = 0;
  const peek = () => tokens[at];
  const take = () => tokens[at++];
  const expect = (t) => { if (take() !== t) throw new CellError("#ERROR!"); };

  function chain(next, ops) {
    let node = next();
    while (ops.includes(peek())) node = { type: "op", op: take(), a: node, b: next() };
    return node;
  }
  const expression = () => chain(term, ["+", "-"]);
  const term = () => chain(factor, ["*", "/"]);

  function factor() {
    const t = take();
    if (t === "-") return { type: "neg", a: factor() };
    if (t === "(") {
      const inside = expression();
      expect(")");
      return inside;
    }
    if (/^\d/.test(t ?? "")) return { type: "num", value: Number(t) };
    if (REF.test(t ?? "")) return { type: "ref", ref: t };
    if (/^[A-Z]+$/.test(t ?? "") && peek() === "(") return call(t);
    throw new CellError("#ERROR!");
  }

  function argument() {
    if (REF.test(peek() ?? "") && tokens[at + 1] === ":") {
      const from = take();
      take();
      const to = take();
      if (!REF.test(to ?? "")) throw new CellError("#ERROR!");
      return { type: "range", refs: expand(from, to) };
    }
    return expression();
  }
  function call(name) {
    take(); // the "("
    const args = [argument()];
    while (peek() === ",") {
      take();
      args.push(argument());
    }
    expect(")");
    return { type: "call", name, args };
  }

  const tree = expression();
  if (at < tokens.length) throw new CellError("#ERROR!");
  return tree;
}

const ERRORS = ["#ERROR!", "#DIV/0!", "#VALUE!", "#NAME?", "#CIRC!"];

function asNumber(value) {
  if (value === "") return 0;
  if (typeof value === "number") return value;
  throw new CellError(ERRORS.includes(value) ? value : "#VALUE!");
}

function split(ref) {
  const [, letters, row] = /^([A-Z]+)(\d+)$/.exec(ref);
  let column = 0;
  for (const ch of letters) column = column * 26 + ch.charCodeAt(0) - 64;
  return [column, Number(row)];
}
function columnName(n) {
  let name = "";
  for (; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
}
function expand(from, to) {
  const [c1, r1] = split(from), [c2, r2] = split(to);
  const refs = [];
  for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++)
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) refs.push(columnName(c) + r);
  return refs;
}

const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const FUNCTIONS = {
  SUM: sum,
  COUNT: (xs) => xs.length,
  AVERAGE: (xs) => {
    if (!xs.length) throw new CellError("#DIV/0!");
    return sum(xs) / xs.length;
  },
  MIN: (xs) => (xs.length ? xs.reduce((a, b) => Math.min(a, b)) : 0),
  MAX: (xs) => (xs.length ? xs.reduce((a, b) => Math.max(a, b)) : 0),
};

function numbersIn(arg, read) {
  if (arg.type !== "range") return [evaluate(arg, read)];
  const found = [];
  for (const ref of arg.refs) {
    const value = read(ref);
    if (ERRORS.includes(value)) throw new CellError(value);
    if (typeof value === "number") found.push(value);
  }
  return found;
}

function evaluate(node, read) {
  switch (node.type) {
    case "num": return node.value;
    case "neg": return -evaluate(node.a, read);
    case "ref": return asNumber(read(node.ref));
    case "call": {
      if (!Object.hasOwn(FUNCTIONS, node.name)) throw new CellError("#NAME?");
      return FUNCTIONS[node.name](node.args.flatMap((arg) => numbersIn(arg, read)));
    }
    case "op": {
      const a = evaluate(node.a, read), b = evaluate(node.b, read);
      if (node.op === "+") return a + b;
      if (node.op === "-") return a - b;
      if (node.op === "*") return a * b;
      if (b === 0) throw new CellError("#DIV/0!");
      return a / b;
    }
  }
}

function plainValue(raw) {
  return raw.trim() !== "" && Number.isFinite(Number(raw)) ? Number(raw) : raw;
}

// ---------- the sheet ----------
function createSheet() {
  const cells = new Map();
  const visiting = new Set();
  function get(ref) {
    const name = cleanRef(ref);
    const raw = cells.get(name) ?? "";
    if (!raw.startsWith("=")) return plainValue(raw);
    if (visiting.has(name)) return "#CIRC!";
    visiting.add(name);
    try {
      return asNumber(evaluate(parse(raw.slice(1)), get));
    } catch (e) {
      if (e instanceof CellError) return e.code;
      throw e;
    } finally {
      visiting.delete(name);
    }
  }
  return {
    get,
    set(ref, raw) {
      cells.set(cleanRef(ref), String(raw));
    },
  };
}
== why
The set holds the path you're on right now, not every cell you've ever visited. That difference is how a graph walk tells a loop apart from two routes to the same place.
@end

@milestone Recalculate only what changed
A 3,000 row quote can't recompute everything on every read. From now on, store each cell's **value** and update it when something it reads changes.

`set` returns the list of cells it recalculated, as names in capitals: the changed cell (even if it holds a plain number) and everything that depends on it now, each exactly once, inputs before the cells that read them. `get` only looks the value up. Long chains must not overflow the stack.
== tests
{
const s = createSheet();
s.set("A1", "1"); s.set("B1", "=A1+1"); s.set("C1", "=A1*10"); s.set("D1", "=B1+C1"); s.set("E1", "=5"); s.set("F1", "=A1+D1");
const touched = s.set("A1", "2");
check("set returns only the cells it recalculated", [...(touched ?? [])].sort(), ["A1", "B1", "C1", "D1", "F1"]);
const at = (r) => (touched ?? []).indexOf(r);
check("inputs come before the cells that read them", at("A1") < at("B1") && at("B1") < at("D1") && at("C1") < at("D1") && at("D1") < at("F1"), true);
check("with the right values", s.get("D1"), 23);
s.set("B1", "7");
check("old links are forgotten", s.set("A1", "3"), ["A1", "C1", "D1", "F1"]);
check("an unrelated cell", s.set("Z1", "1"), ["Z1"]);
const long = createSheet();
long.set("A1", "1");
for (let i = 2; i <= 3000; i++) long.set("A" + i, `=A${i - 1}+1`);
const t = performance.now();
const all = long.set("A1", "1000");
check("a chain of 3000 cells updates", [all?.length, long.get("A3000")], [3000, 3999]);
const wide = createSheet();
for (let i = 1; i <= 60; i++) wide.set("B" + i, i === 1 ? "1" : `=B${i - 1}+B${i - 1}`);
check("each cell is worked out once, however many paths reach it", wide.set("B1", "2")?.length, 60);
}
== hint
Keep a second map: for each cell, which cells read it. Update it on every `set`, removing the old links first.
== hint
Collect the affected cells by following that map outwards. For each, count how many of its inputs are also affected.
== hint
Recalculate any cell whose count is 0, then lower the count of its readers. Use a list you keep adding to, not recursion. Cells whose count never reaches 0 are on a loop or read from one.
== solution
class CellError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}
const REF = /^[A-Z]+[1-9]\d*$/;

function cleanRef(ref) {
  const name = String(ref).trim().toUpperCase();
  if (!REF.test(name)) throw new Error(`Not a cell reference: ${ref}`);
  return name;
}

// ---------- reading formulas ----------
function tokenize(text) {
  const pattern = /\s*(\d+(?:\.\d+)?|[A-Z]+\d*|[-+*/():,])/y;
  const tokens = [];
  const source = text.toUpperCase().trimEnd();
  while (pattern.lastIndex < source.length) {
    const found = pattern.exec(source);
    if (!found) throw new CellError("#ERROR!");
    tokens.push(found[1]);
  }
  return tokens;
}

// expression := term (+|- term)*
// term       := factor (*|/ factor)*
// factor     := -factor | ( expression ) | number | ref | NAME( argument, ... )
// argument   := ref:ref | expression
function parse(text) {
  const tokens = tokenize(text);
  let at = 0;
  const peek = () => tokens[at];
  const take = () => tokens[at++];
  const expect = (t) => { if (take() !== t) throw new CellError("#ERROR!"); };

  function chain(next, ops) {
    let node = next();
    while (ops.includes(peek())) node = { type: "op", op: take(), a: node, b: next() };
    return node;
  }
  const expression = () => chain(term, ["+", "-"]);
  const term = () => chain(factor, ["*", "/"]);

  function factor() {
    const t = take();
    if (t === "-") return { type: "neg", a: factor() };
    if (t === "(") {
      const inside = expression();
      expect(")");
      return inside;
    }
    if (/^\d/.test(t ?? "")) return { type: "num", value: Number(t) };
    if (REF.test(t ?? "")) return { type: "ref", ref: t };
    if (/^[A-Z]+$/.test(t ?? "") && peek() === "(") return call(t);
    throw new CellError("#ERROR!");
  }

  function argument() {
    if (REF.test(peek() ?? "") && tokens[at + 1] === ":") {
      const from = take();
      take();
      const to = take();
      if (!REF.test(to ?? "")) throw new CellError("#ERROR!");
      return { type: "range", refs: expand(from, to) };
    }
    return expression();
  }
  function call(name) {
    take(); // the "("
    const args = [argument()];
    while (peek() === ",") {
      take();
      args.push(argument());
    }
    expect(")");
    return { type: "call", name, args };
  }

  const tree = expression();
  if (at < tokens.length) throw new CellError("#ERROR!");
  return tree;
}

// Every cell a formula reads, ranges included.
function refsIn(node, found = new Set()) {
  if (node.type === "ref") found.add(node.ref);
  if (node.type === "range") node.refs.forEach((r) => found.add(r));
  if (node.a) refsIn(node.a, found);
  if (node.b) refsIn(node.b, found);
  node.args?.forEach((arg) => refsIn(arg, found));
  return found;
}

const ERRORS = ["#ERROR!", "#DIV/0!", "#VALUE!", "#NAME?", "#CIRC!"];

function asNumber(value) {
  if (value === "") return 0;
  if (typeof value === "number") return value;
  throw new CellError(ERRORS.includes(value) ? value : "#VALUE!");
}

function split(ref) {
  const [, letters, row] = /^([A-Z]+)(\d+)$/.exec(ref);
  let column = 0;
  for (const ch of letters) column = column * 26 + ch.charCodeAt(0) - 64;
  return [column, Number(row)];
}
function columnName(n) {
  let name = "";
  for (; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
}
function expand(from, to) {
  const [c1, r1] = split(from), [c2, r2] = split(to);
  const refs = [];
  for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++)
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) refs.push(columnName(c) + r);
  return refs;
}

const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const FUNCTIONS = {
  SUM: sum,
  COUNT: (xs) => xs.length,
  AVERAGE: (xs) => {
    if (!xs.length) throw new CellError("#DIV/0!");
    return sum(xs) / xs.length;
  },
  MIN: (xs) => (xs.length ? xs.reduce((a, b) => Math.min(a, b)) : 0),
  MAX: (xs) => (xs.length ? xs.reduce((a, b) => Math.max(a, b)) : 0),
};

function numbersIn(arg, read) {
  if (arg.type !== "range") return [evaluate(arg, read)];
  const found = [];
  for (const ref of arg.refs) {
    const value = read(ref);
    if (ERRORS.includes(value)) throw new CellError(value);
    if (typeof value === "number") found.push(value);
  }
  return found;
}

function evaluate(node, read) {
  switch (node.type) {
    case "num": return node.value;
    case "neg": return -evaluate(node.a, read);
    case "ref": return asNumber(read(node.ref));
    case "call": {
      if (!Object.hasOwn(FUNCTIONS, node.name)) throw new CellError("#NAME?");
      return FUNCTIONS[node.name](node.args.flatMap((arg) => numbersIn(arg, read)));
    }
    case "op": {
      const a = evaluate(node.a, read), b = evaluate(node.b, read);
      if (node.op === "+") return a + b;
      if (node.op === "-") return a - b;
      if (node.op === "*") return a * b;
      if (b === 0) throw new CellError("#DIV/0!");
      return a / b;
    }
  }
}

function plainValue(raw) {
  return raw.trim() !== "" && Number.isFinite(Number(raw)) ? Number(raw) : raw;
}

// ---------- the sheet ----------
function createSheet() {
  const cells = new Map();   // ref -> { value, tree, reads }
  const readers = new Map(); // ref -> set of cells whose formula reads it

  const read = (ref) => cells.get(ref)?.value ?? "";

  function compute(cell) {
    try {
      if (cell.broken) return cell.broken;
      return asNumber(evaluate(cell.tree, read));
    } catch (e) {
      if (e instanceof CellError) return e.code;
      throw e;
    }
  }

  function build(raw) {
    const cell = { value: "", tree: null, reads: new Set() };
    if (!raw.startsWith("=")) {
      cell.value = plainValue(raw);
      return cell;
    }
    try {
      cell.tree = parse(raw.slice(1));
      cell.reads = refsIn(cell.tree);
    } catch (e) {
      if (!(e instanceof CellError)) throw e;
      cell.tree = { type: "broken" };
      cell.broken = e.code;
    }
    return cell;
  }

  // The changed cell and everything that reads it, directly or not.
  function affectedBy(start) {
    const found = new Set([start]);
    for (const ref of found) for (const reader of readers.get(ref) ?? []) found.add(reader);
    return found;
  }

  function recalculate(start) {
    const affected = affectedBy(start);
    // How many of each cell's inputs still need recalculating.
    const waiting = new Map();
    for (const ref of affected) {
      let n = 0;
      for (const input of cells.get(ref)?.reads ?? []) if (affected.has(input)) n++;
      waiting.set(ref, n);
    }
    const ready = [...affected].filter((ref) => waiting.get(ref) === 0);
    for (const ref of ready) {
      const cell = cells.get(ref);
      if (cell?.tree) cell.value = compute(cell);
      for (const reader of readers.get(ref) ?? []) {
        waiting.set(reader, waiting.get(reader) - 1);
        if (waiting.get(reader) === 0) ready.push(reader);
      }
    }
    // Whatever never became ready is on a loop, or reads from one.
    const stuck = [...affected].filter((ref) => waiting.get(ref) > 0);
    for (const ref of stuck) cells.get(ref).value = "#CIRC!";
    return [...ready, ...stuck];
  }

  return {
    get: (ref) => read(cleanRef(ref)),
    set(ref, raw) {
      const name = cleanRef(ref);
      for (const input of cells.get(name)?.reads ?? []) readers.get(input).delete(name);
      const cell = build(String(raw));
      for (const input of cell.reads) {
        if (!readers.has(input)) readers.set(input, new Set());
        readers.get(input).add(name);
      }
      cells.set(name, cell);
      return recalculate(name);
    },
  };
}
== why
This is a **topological sort**, and the loop detection comes free. The trade: `get` is instant and `set` does the work, at the cost of remembering links. `=SUM(A1:A10000)` stores 10,000 of them. Real spreadsheets store the range as one object and search for which ranges contain a changed cell, which saves memory and costs more code. For quotes of a few hundred rows, the simple version is the right one.
@end
