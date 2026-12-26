---
title: "Checkpoint: the lending desk"
goal: Run a book lending desk by building new data instead of changing the old.
min: 25
v: 2
checkpoint: yes
---
Mr Haddad lends books from a school reading room. He wants to know who has which book, what's late and what to charge. You'll write it in four steps.

Days are plain numbers here: day 20 is 6 days after day 14. A book on the shelf has an empty string as its borrower.

@see js The books he keeps
const books = [
  { id: 1, title: "Dune", borrower: "Lena", due: 12 },
  { id: 2, title: "Emma", borrower: "", due: 0 },
  { id: 3, title: "Kim", borrower: "Omar", due: 18 },
];
console.log(books.length);
== output
3
@end

@pic A list of books, each with four properties
<svg viewBox="0 0 460 170">
  <text class="start code" x="10" y="20">books</text>
  <rect class="box" x="10" y="32" width="136" height="126" rx="10"/>
  <rect class="box" x="162" y="32" width="136" height="126" rx="10"/>
  <rect class="box" x="314" y="32" width="136" height="126" rx="10"/>
  <text class="big" x="78" y="66">Dune</text>
  <text x="78" y="100">Lena</text>
  <text class="soft" x="78" y="130">due 12</text>
  <text class="big" x="230" y="66">Emma</text>
  <text x="230" y="100">on shelf</text>
  <text class="soft" x="230" y="130">no date</text>
  <text class="big" x="382" y="66">Kim</text>
  <text x="382" y="100">Omar</text>
  <text class="soft" x="382" y="130">due 18</text>
</svg>
== alt
Three records: Dune is with Lena and due on day 12, Emma is on the shelf, Kim is with Omar and due on day 18.
@end

Before you write anything, one question about arrows. It matters for step two.

@predict js What does find give back?
const books = [{ title: "Dune", borrower: "Omar" }];
const found = books.find((b) => b.title === "Dune");
found.borrower = "Lena";
console.log(books[0].borrower);
== options
Lena
Omar
== output
Lena
== why
`find` hands back a reference to the book in the list, not a copy. Writing to `found` writes into `books`.
@end

## Who has what

Start with reading. Nothing changes in this step, so nothing can go wrong with the data.

@pic From records to the lines you want
<svg viewBox="0 0 460 100">
  <rect class="box" x="10" y="26" width="120" height="46" rx="8"/>
  <text x="70" y="55">all books</text>
  <path class="open" d="M130 49H161"/>
  <path class="solid" d="M161 43l9 6-9 6z"/>
  <rect class="mark" x="170" y="26" width="120" height="46" rx="8"/>
  <text x="230" y="55">one person's</text>
  <path class="open" d="M290 49H321"/>
  <path class="solid" d="M321 43l9 6-9 6z"/>
  <rect class="main" x="330" y="26" width="120" height="46" rx="8"/>
  <text x="390" y="55">titles</text>
  <text class="soft" x="150" y="92">filter</text>
  <text class="soft" x="310" y="92">map</text>
</svg>
== alt
filter keeps one person's books, and map turns them into titles.
@end

@code js Titles for one reader
Write `titlesFor(books, name)`. It returns an array of the titles that person has.

For `"Lena"` that's `["Dune"]`.
== starter
function titlesFor(books, name) {

}
== solution
function titlesFor(books, name) {
  return books.filter((b) => b.borrower === name).map((b) => b.title);
}
== tests
const books = [
  { id: 1, title: "Dune", borrower: "Lena", due: 12 },
  { id: 2, title: "Emma", borrower: "", due: 0 },
  { id: 3, title: "Kim", borrower: "Lena", due: 18 },
];
check("both of Lena's books", titlesFor(books, "Lena"), ["Dune", "Kim"]);
check("someone with no books", titlesFor(books, "Omar"), []);
== wrong
function titlesFor(books, name) {
  return books.filter((b) => b.borrower === name);
}
== wrong
function titlesFor(books, name) {
  return [books.find((b) => b.borrower === name)?.title];
}
== hint
First keep the books whose `borrower` is `name`. Then turn each one into its title.
== hint
`books.filter(...)` then `.map(...)` on the result.
== why
`filter` chooses which records, and `map` chooses what to take from each.
@end

## Lend and take back

Now the data changes. Mr Haddad wants yesterday's list to stay as it was, so each function returns a **new** list.

@pic Only the changed book is new
<svg viewBox="0 0 460 170">
  <text class="start soft" x="10" y="20">old list</text>
  <rect class="box" x="10" y="30" width="130" height="40" rx="8"/>
  <text x="75" y="56">Dune, Lena</text>
  <rect class="box" x="160" y="30" width="130" height="40" rx="8"/>
  <text x="225" y="56">Emma, shelf</text>
  <text class="start soft" x="10" y="108">new list</text>
  <rect class="box" x="10" y="118" width="130" height="40" rx="8"/>
  <text x="75" y="144">Dune, Lena</text>
  <rect class="good" x="160" y="118" width="130" height="40" rx="8"/>
  <text x="225" y="144">Emma, Omar</text>
  <path class="dash open" d="M75 70V118"/>
  <text class="start soft" x="96" y="98">same object</text>
  <text class="start soft" x="304" y="144">new copy</text>
</svg>
== alt
Lending Emma makes a new list. Dune is the same object in both, and Emma is a new copy with a borrower.
@end

`map` builds a new list. For the book you want, return a changed copy with a spread. For every other book, return the book itself.

@code js Lend and return
`lend(books, id, name, today)` gives the book with that `id` to `name`, due 14 days after `today`.

`giveBack(books, id)` sets its `borrower` to `""` and `due` to `0`.

Both return a new list. Neither may change the old one.
== starter
function titlesFor(books, name) {
  return books.filter((b) => b.borrower === name).map((b) => b.title);
}

function lend(books, id, name, today) {

}

function giveBack(books, id) {

}
== solution
function titlesFor(books, name) {
  return books.filter((b) => b.borrower === name).map((b) => b.title);
}

function lend(books, id, name, today) {
  return books.map((b) => {
    if (b.id !== id) {
      return b;
    }
    return { ...b, borrower: name, due: today + 14 };
  });
}

function giveBack(books, id) {
  return books.map((b) => {
    if (b.id !== id) {
      return b;
    }
    return { ...b, borrower: "", due: 0 };
  });
}
== tests
const books = [
  { id: 1, title: "Dune", borrower: "Lena", due: 12 },
  { id: 2, title: "Emma", borrower: "", due: 0 },
];
const lent = lend(books, 2, "Omar", 20);
check("Emma is lent for 14 days", lent[1], { id: 2, title: "Emma", borrower: "Omar", due: 34 });
check("the other book is the same object", lent[0] === books[0], true);
check("the old list still has Emma on the shelf", books[1].borrower, "");
const back = giveBack(books, 1);
check("Dune is back", back[0], { id: 1, title: "Dune", borrower: "", due: 0 });
check("the old list still has Lena", books[0].borrower, "Lena");
== wrong
function lend(books, id, name, today) {
  const book = books.find((b) => b.id === id);
  book.borrower = name;
  book.due = today + 14;
  return [...books];
}
function giveBack(books, id) {
  const book = books.find((b) => b.id === id);
  book.borrower = "";
  book.due = 0;
  return [...books];
}
== wrong
function lend(books, id, name, today) {
  return books.filter((b) => b.id === id).map((b) => ({ ...b, borrower: name, due: today + 14 }));
}
function giveBack(books, id) {
  return books.filter((b) => b.id === id).map((b) => ({ ...b, borrower: "", due: 0 }));
}
== hint
Use `books.map(...)`. Inside, ask whether this is the book with that `id`.
== hint
If it isn't, return `b` as it is. If it is, return `{ ...b, borrower: name, due: today + 14 }`.
== why
Copying only the changed book is enough. Changing the found object would have rewritten the old list too.
@end

@spot js A friend wrote lending like this. The old list changes too. Which line is the cause?
== code
function lend(books, id, name) {
  const next = [...books];  ~~ a new list, and this line does no harm
  const book = next.find((b) => b.id === id);  ~~ reading is fine, though it hands back the shared object
  book.borrower = name;  //!!
  return next;  ~~ it returns the new list, as intended
}
== why
`next` is a new list holding arrows to the same book objects. Writing to `book` changes the one that both lists point to.
@end

## What's late, and the fine

A book is late when someone has it and `today` is past its due day. The fine is 25 cents for each late day.

@pic Days late
<svg viewBox="0 0 460 148">
  <path class="open" d="M40 70H420"/>
  <circle class="solid" cx="120" cy="70" r="7"/>
  <circle class="mark" cx="360" cy="70" r="9"/>
  <path class="open" d="M120 36H360M120 28V44M360 28V44"/>
  <text x="240" y="24">8 days late</text>
  <text class="big" x="120" y="108">12</text>
  <text class="big" x="360" y="108">20</text>
  <text class="soft" x="120" y="134">due</text>
  <text class="soft" x="360" y="134">today</text>
</svg>
== alt
A line of days. The book was due on day 12 and today is day 20, so it's 8 days late.
@end

`Math.max()` stops a book that isn't due yet from earning a negative fine. A book on the shelf has `due` 0, so check the borrower as well.

@code js Work out a fine
Write `fine(book, today)`. It returns the fine in cents. A book on the shelf, or one that isn't late, costs `0`.
== starter
function fine(book, today) {

}
== solution
function fine({ borrower, due }, today) {
  if (borrower === "") {
    return 0;
  }
  return Math.max(0, today - due) * 25;
}
== tests
check("8 days late", fine({ borrower: "Lena", due: 12 }, 20), 200);
check("due today", fine({ borrower: "Lena", due: 20 }, 20), 0);
check("due next week", fine({ borrower: "Omar", due: 27 }, 20), 0);
check("on the shelf", fine({ borrower: "", due: 0 }, 20), 0);
== wrong
function fine(book, today) {
  return Math.max(0, today - book.due) * 25;
}
== wrong
function fine(book, today) {
  if (book.borrower === "") return 0;
  return (today - book.due) * 25;
}
== hint
Deal with the shelf first, and return 0 straight away.
== hint
The late days are `Math.max(0, today - due)`. Multiply by 25.
== why
The sums stay in whole cents, so there's nothing for decimals to get wrong.
@end

## The evening summary

At closing time he wants two lines. The first names the late books, and the second adds up the fines.

@pic The two lines on his desk
<svg viewBox="0 0 460 120">
  <rect class="box" x="60" y="10" width="340" height="100" rx="10"/>
  <text class="code" x="230" y="52">Late: Dune, Kim</text>
  <text class="code" x="230" y="86">Fines: 3.75</text>
</svg>
== alt
The summary shows the late titles and the total fines.
@end

@code js Write the summary
Write `summary(books, today)`. It returns an array of two strings:

```
Late: Dune, Kim
Fines: 3.75
```

Titles are joined with `", "`. The fines are shown with two decimals. If nothing is late, the first string is `Late: none`. Your `fine` function is already there.
== starter
function fine({ borrower, due }, today) {
  if (borrower === "") {
    return 0;
  }
  return Math.max(0, today - due) * 25;
}

function summary(books, today) {

}
== solution
function fine({ borrower, due }, today) {
  if (borrower === "") {
    return 0;
  }
  return Math.max(0, today - due) * 25;
}

function summary(books, today) {
  const late = books.filter((b) => fine(b, today) > 0);
  let names = late.map((b) => b.title).join(", ");
  if (late.length === 0) {
    names = "none";
  }
  let cents = 0;
  for (const b of late) {
    cents += fine(b, today);
  }
  return [`Late: ${names}`, `Fines: ${(cents / 100).toFixed(2)}`];
}
== tests
const books = [
  { id: 1, title: "Dune", borrower: "Lena", due: 12 },
  { id: 2, title: "Emma", borrower: "", due: 0 },
  { id: 3, title: "Kim", borrower: "Omar", due: 13 },
];
const before = JSON.stringify(books);
check("two late books", summary(books, 20), ["Late: Dune, Kim", "Fines: 3.75"]);
check("nothing late", summary(books, 10), ["Late: none", "Fines: 0.00"]);
check("the books are unchanged", JSON.stringify(books), before);
== wrong
function summary(books, today) {
  const late = books.filter((b) => b.due < today);
  const cents = late.length * 25;
  return [`Late: ${late.map((b) => b.title).join(", ")}`, `Fines: ${(cents / 100).toFixed(2)}`];
}
== wrong
function summary(books, today) {
  const late = books.filter((b) => fine(b, today) > 0);
  let cents = 0;
  for (const b of late) cents += fine(b, today);
  return [`Late: ${late.map((b) => b.title).join(", ")}`, `Fines: ${cents / 100}`];
}
== hint
The late books are the ones whose `fine` is above 0. Use `filter`.
== hint
`map` to the titles, then `.join(", ")`. Add the cents with a `for...of` loop.
== hint
Show the money as `(cents / 100).toFixed(2)`, and use `none` when the list of late books is empty.
== why
You used the pieces from the whole unit: records, `filter` and `map`, a function of your own, cents and `toFixed`.
@end

@ask
? Why return a new list and leave the old one alone?
If something goes wrong, the old list is still there to compare with or go back to. And a function that changes nothing is easier to test.
? Is it wasteful to copy the list on every loan?
The new list holds arrows to the same book objects. Only the one book that changed is new.
@end

@card How do you change one record without touching the old data? :: <code>map</code> over the list, return <code>{ ...item, ...changes }</code> for the match and the same item for the others.
@card What does <code>find</code> give back from a list of objects? :: A reference to the object in the list, so writing to it changes the list.
