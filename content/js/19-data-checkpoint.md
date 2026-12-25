---
title: "Checkpoint: library desk"
goal: Model a small set of records and change it by building new data.
min: 30
checkpoint: yes
---
This unit gave you functions, arrays, objects, references, array methods and patterns. Nothing new here: you'll use them together to run the desk of a small library.

Most programs that handle records do a few things over and over: find one, list some, add up, and replace one with a changed version. Two decisions come first.

@rule Choosing a shape, and changing it
1. A list you go through in order, or filter and sort, is an **array**.
2. Something with named parts is an **object**.
3. Looking things up by an id, again and again, calls for an object used as an **index**: the ids are the keys.
4. To change one record without touching the old data, make a new object for the record, a new array that holds it, and a new outer object that holds that array. Everything else is reused.
@end

```js
const byId = Object.fromEntries(books.map((b) => [b.id, b]));
byId["b2"]; // the book, found in one step
```

Building `byId` walks the list once. After that each lookup is one step, while `books.find(...)` walks the list again every time it's called.

@walk js Find one, copy it, put the copy back
== code
const shelf = { books: [{ id: "b1", loanedTo: null }, { id: "b2", loanedTo: null }] };
const found = shelf.books.find((b) => b.id === "b2");
const changed = { ...found, loanedTo: "m1" };
const books = shelf.books.map((b) => (b.id === "b2" ? changed : b));
const next = { ...shelf, books };
console.log(found.loanedTo, next.books[1].loanedTo);
console.log(next.books[0] === shelf.books[0]);
== step 1
| shelf.books = [b1, b2]
Two books, both on the shelf. `null` says "nobody has it", on purpose.
== step 2
| found = b2
`find` gives back the object itself, not a copy. Writing to `found.loanedTo` here would change `shelf`.
== step 3
| changed = b2 copy, loanedTo "m1"
A new object with the same properties, except the one written after the spread.
== step 4
| books = [b1, b2 copy]
`map` builds a new array. The changed book takes b2's place, and b1 goes across as it is.
== step 5
| next.books = [b1, b2 copy]
| shelf.books = [b1, b2]
A new outer object holds the new array. The old `shelf` still describes the desk as it was.
== step 6
| ask: What does line 6 print? :: null m1 | m1 m1 | null null
| out: null m1
The old book is untouched and the new data has the loan.
== step 7
| out: true
The book nobody changed is shared by both. That's safe as long as nobody writes into it.
@end

@quiz The library has members with an id, a name and a phone number. The desk looks a member up by id each time a card is scanned, thousands of times a day. What should hold them?
- An array, using `find` on each scan | It gives the right answer, but each scan walks the list. With 5,000 members that's thousands of checks every time.
+ An object with member ids as keys and member objects as values | One step per lookup, and `Object.values` still gives you a list when you need one.
- An object with names as keys | Two members can share a name, and the second would replace the first. The scanner gives an id, too.
- One array of ids, one of names, one of phone numbers | The three have to be kept in step by hand. One record per member can't drift apart.
@end

@predict js Follow the references
const book = { title: "Emma", tags: ["classic"] };
const desk = [book];
const copy = [...desk];
copy[0].tags.push("lent");
copy.push({ title: "Ulysses", tags: [] });
copy[0] = { ...book, title: "Persuasion" };
console.log(desk.length, book.title);
console.log(book.tags);
console.log(copy[0].tags.length);
== options
1 Emma\n[ "classic" ]\n1
1 Emma\n[ "classic", "lent" ]\n2
2 Persuasion\n[ "classic", "lent" ]\n2
1 Persuasion\n[ "classic", "lent" ]\n2
== output
1 Emma
[ "classic", "lent" ]
2
== why
`copy` is a second array holding the same book. The book's `tags` were changed through it, so `book` sees two tags. Pushing and replacing a slot only change the array `copy`. The new object at `copy[0]` has its own `title`, but its `tags` is still the same array.
== step 3
| desk = [book]
| copy = [book]
Two arrays, one book object.
== step 4
| book.tags = ["classic", "lent"]
`copy[0]` **is** `book`, so this writes into the tags that `desk` also reaches.
== step 5
| copy = [book, Ulysses]
| desk = [book]
Only the copied array gets longer.
== step 6
| copy = [Persuasion, Ulysses]
| book.title = "Emma"
A new object goes into slot 0. The spread copied the reference to `tags`, not the tags.
@end

@spot js Returning a book should leave the old data alone, but the old data says the book is back too. Which line is to blame?
== code
function giveBack(books, id) {
  const next = [...books];  ~~ a new array is a good start, and this line does no harm
  const book = next.find((b) => b.id === id);  ~~ reading is fine, though it gives the original object
  book.loanedTo = null;  //!!
  return next;  ~~ it returns the new array, as intended
}
== why
`next` is a new array, but `book` is the same object the old array holds. Writing to it changes both. Replace the object instead: `books.map((b) => (b.id === id ? { ...b, loanedTo: null } : b))`.
@end

## Run the desk

From here the data looks like this. Days are counted as plain numbers, so day 20 is 6 days after day 14.

```js
const library = {
  members: { m1: { name: "Dana" }, m2: { name: "Arjun" } },
  books: [
    { id: "b1", title: "Dune", loanedTo: null, due: null },
    { id: "b2", title: "Kim", loanedTo: "m2", due: 30 },
  ],
};
```

@code js Lend and give back
Write two functions. Neither may change what it's given.

`lend(library, bookId, memberId, today)` returns a library where that book's `loanedTo` is the member and `due` is `today + 14`. If the book doesn't exist, is already lent, or the member doesn't exist, return the **same** `library` object.

`giveBack(library, bookId)` returns a library where that book's `loanedTo` and `due` are `null`. If the book doesn't exist or isn't lent, return the same `library`.
== starter
function lend(library, bookId, memberId, today) {
  return library;
}

function giveBack(library, bookId) {
  return library;
}
== solution
function replaceBook(library, bookId, changes) {
  const books = library.books.map((b) => (b.id === bookId ? { ...b, ...changes } : b));
  return { ...library, books };
}

function lend(library, bookId, memberId, today) {
  const book = library.books.find((b) => b.id === bookId);
  if (!book || book.loanedTo !== null || !Object.hasOwn(library.members, memberId)) return library;
  return replaceBook(library, bookId, { loanedTo: memberId, due: today + 14 });
}

function giveBack(library, bookId) {
  const book = library.books.find((b) => b.id === bookId);
  if (!book || book.loanedTo === null) return library;
  return replaceBook(library, bookId, { loanedTo: null, due: null });
}
== tests
const lib = {
  members: { m1: { name: "Dana" }, m2: { name: "Arjun" } },
  books: [
    { id: "b1", title: "Dune", loanedTo: null, due: null },
    { id: "b2", title: "Kim", loanedTo: "m2", due: 30 },
  ],
};
const before = JSON.stringify(lib);
const lent = lend(lib, "b1", "m1", 100);
check("the book is lent", lent.books[0], { id: "b1", title: "Dune", loanedTo: "m1", due: 114 });
check("the members are still there", lent.members.m2.name, "Arjun");
check("other books are reused", lent.books[1] === lib.books[1], true);
check("a lent book can't be lent", lend(lib, "b2", "m1", 100) === lib, true);
check("an unknown member can't borrow", lend(lib, "b1", "m9", 100) === lib, true);
check("an unknown book changes nothing", lend(lib, "b9", "m1", 100) === lib, true);
const back = giveBack(lib, "b2");
check("the book is back", back.books[1], { id: "b2", title: "Kim", loanedTo: null, due: null });
check("returning a book that isn't out changes nothing", giveBack(lib, "b1") === lib, true);
check("returning an unknown book changes nothing", giveBack(lib, "b9") === lib, true);
check("the original library is untouched", JSON.stringify(lib), before);
== wrong
function lend(library, bookId, memberId, today) {
  const book = library.books.find((b) => b.id === bookId);
  if (!book || book.loanedTo !== null || !library.members[memberId]) return library;
  book.loanedTo = memberId;
  book.due = today + 14;
  return { ...library };
}
function giveBack(library, bookId) {
  const book = library.books.find((b) => b.id === bookId);
  if (!book || book.loanedTo === null) return library;
  book.loanedTo = null;
  book.due = null;
  return { ...library };
}
== wrong
function lend(library, bookId, memberId, today) {
  const books = library.books.map((b) => (b.id === bookId ? { ...b, loanedTo: memberId, due: today + 14 } : b));
  return { ...library, books };
}
function giveBack(library, bookId) {
  const books = library.books.map((b) => (b.id === bookId ? { ...b, loanedTo: null, due: null } : b));
  return { ...library, books };
}
== hint
Deal with the refusals first: find the book, and return `library` early if anything is wrong.
== hint
Both functions replace one book. Write a helper that takes the changes: `{ ...b, ...changes }`.
== hint
`Object.hasOwn(library.members, memberId)` tells you whether the member exists.
== why
Returning the same object when nothing happened lets the caller check `result === library` to see whether the loan went through.
@end

@code js The overdue report
Write `overdue(library, today)`. A book is overdue when it's lent and `due` is **less than** `today`. Return one entry per member who has overdue books:

```js
[{ name: "Arjun", titles: ["Kim", "Emma"] }]
```

Members go in alphabetical order by name. Each member's titles go from the oldest due day to the newest. Don't change the library.
== starter
function overdue(library, today) {
  return [];
}
== solution
function overdue(library, today) {
  const late = library.books
    .filter((b) => b.loanedTo !== null && b.due < today)
    .toSorted((a, b) => a.due - b.due);
  const byMember = Object.groupBy(late, (b) => b.loanedTo);
  return Object.entries(byMember)
    .map(([id, books]) => ({ name: library.members[id].name, titles: books.map((b) => b.title) }))
    .toSorted((a, b) => a.name.localeCompare(b.name));
}
== tests
const lib = {
  members: { m1: { name: "Dana" }, m2: { name: "Arjun" }, m3: { name: "Bo" } },
  books: [
    { id: "b1", title: "Dune", loanedTo: "m1", due: 9 },
    { id: "b2", title: "Emma", loanedTo: "m2", due: 12 },
    { id: "b3", title: "Kim", loanedTo: "m2", due: 5 },
    { id: "b4", title: "Ubik", loanedTo: null, due: null },
    { id: "b5", title: "Solaris", loanedTo: "m3", due: 20 },
  ],
};
const before = JSON.stringify(lib);
check("grouped and sorted", overdue(lib, 20), [{ name: "Arjun", titles: ["Kim", "Emma"] }, { name: "Dana", titles: ["Dune"] }]);
check("a book due today isn't overdue yet", overdue(lib, 9), [{ name: "Arjun", titles: ["Kim"] }]);
check("nothing is overdue", overdue(lib, 1), []);
check("the library is untouched", JSON.stringify(lib), before);
== wrong
function overdue(library, today) {
  return library.books
    .filter((b) => b.loanedTo !== null && b.due < today)
    .map((b) => ({ name: library.members[b.loanedTo].name, titles: [b.title] }))
    .toSorted((a, b) => a.name.localeCompare(b.name));
}
== wrong
function overdue(library, today) {
  const late = library.books.filter((b) => b.due < today).toSorted((a, b) => a.due - b.due);
  const byMember = Object.groupBy(late, (b) => b.loanedTo);
  return Object.entries(byMember)
    .map(([id, books]) => ({ name: library.members[id]?.name, titles: books.map((b) => b.title) }))
    .toSorted((a, b) => String(a.name).localeCompare(String(b.name)));
}
== hint
Plan it as a pipeline: keep the late books, sort them by due day, group them by member, turn each group into an entry, sort the entries.
== hint
`Object.groupBy(late, (b) => b.loanedTo)` gives an object with one array of books per member id, in the order they had.
== hint
`null < 20` is `true`, because `null` becomes 0. Check `loanedTo` as well as `due`.
== why
Sorting the books **before** grouping means each group is already in order. The members need their own sort at the end, because the group keys are ids and you want names.
@end

@quiz A report runs `loans.map((loan) => members.find((m) => m.id === loan.memberId).name)` with 3,000 loans and 3,000 members in arrays. It feels slow. Why, and what helps?
- `map` is slow, so write it as a `for` loop | The loop would still call `find` 3,000 times. The cost is in the searching.
+ Each loan searches the members again. Build an index by id once, then look up | Up to 3,000 × 3,000, which is 9 million checks, becomes 3,000 steps to build the index and 3,000 lookups.
- Sort the members by id first | `find` doesn't know the array is sorted. It still starts at the front each time.
- Copy the members before searching | A copy is more work, and searching it takes as long as searching the original.
@end

@ask
? Isn't copying everything on each change wasteful?
Only the parts on the path to the change are new: one book, the array of books and the outer object. The other books are shared. Copying an array of a few thousand references is quick.
? When is it fine to change data in place?
When you built it yourself inside the function and nobody else has seen it yet, like the accumulator in a `reduce`. Data that was passed in belongs to the caller.
@end

@card How do you change one record in a list without touching the old data? :: <code>map</code> over the list, returning <code>{ ...item, ...changes }</code> for the match and the same item for the rest.
@card When should you build an index by id? :: When you look things up by id again and again. One pass builds it, and each lookup is then one step.
