---
title: Copies and references
goal: Tell whether two names lead to one list or to two, and copy it when you need two.
min: 16
v: 2
---
Noor has a playlist. Sam wants to start from hers and add a song, so the program makes `samsList` and adds to that.

@see js Sam adds a song
const noorsList = ["Sunrise", "Harbour"];
const samsList = noorsList;
samsList.push("Night bus");
console.log(noorsList);
== output
[ "Sunrise", "Harbour", "Night bus" ]
@end

Noor's list has changed too. The second line didn't make a second list. It gave the same list a second name.

@pic Two names, one list
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="20" width="130" height="38" rx="8"/>
  <text class="code" x="75" y="45">noorsList</text>
  <rect class="box" x="10" y="92" width="130" height="38" rx="8"/>
  <text class="code" x="75" y="117">samsList</text>
  <rect class="main" x="240" y="30" width="210" height="90" rx="10"/>
  <text x="345" y="60">"Sunrise"</text>
  <text x="345" y="82">"Harbour"</text>
  <text x="345" y="104">"Night bus"</text>
  <path class="open" d="M140 39L231 62"/>
  <path class="solid" d="M240 64l-12 3 3-12z"/>
  <path class="open" d="M140 111L231 88"/>
  <path class="solid" d="M240 86l-9 9-3-12z"/>
</svg>
== alt
The names noorsList and samsList both point to the same list of three songs.
@end

@quiz How many arrays does the program make?
+ One | Right. There's one `[ ]` in the code. `samsList = noorsList` only adds a name.
- Two | Two names, but only one pair of square brackets ever made a list.
- Three | `push` adds to a list that's already there. It makes no new one.
@end

## Who points where

### Numbers and text are copied

With a number or a string, `=` gives the new name its own value.

@see js Two separate numbers
let a = 5;
let b = a;
b = 6;
console.log(a, b);
== output
5 6
@end

### Arrays and objects are pointed at

An array or object lives in its own place. The variable holds a **reference** to it, which is like an arrow saying where it is. `=` copies the arrow.

@pic Values in the name, or an arrow from it
<svg viewBox="0 0 460 170">
  <text class="soft" x="110" y="20">numbers</text>
  <rect class="box" x="20" y="34" width="180" height="40" rx="8"/>
  <text class="code" x="110" y="60">a  holds  5</text>
  <rect class="box" x="20" y="96" width="180" height="40" rx="8"/>
  <text class="code" x="110" y="122">b  holds  6</text>
  <text class="soft" x="350" y="20">objects</text>
  <rect class="box" x="240" y="34" width="70" height="40" rx="8"/>
  <text class="code" x="275" y="60">home</text>
  <rect class="box" x="240" y="96" width="70" height="40" rx="8"/>
  <text class="code" x="275" y="122">work</text>
  <rect class="main" x="370" y="62" width="80" height="44" rx="8"/>
  <text x="410" y="90">{ city }</text>
  <path class="open" d="M310 54L361 74"/>
  <path class="solid" d="M370 78l-12 2 4-11z"/>
  <path class="open" d="M310 116L361 96"/>
  <path class="solid" d="M370 92l-8 9-4-11z"/>
</svg>
== alt
Each number name holds its own number. home and work both point to one object.
@end

@word ~reference, references :: What a variable holds for an array or object: where to find it, not the thing itself.

@predict js Guess the line
const home = { city: "Surat" };
const work = home;
work.city = "Indore";
console.log(home.city, work.city);
== options
Surat Indore
Indore Indore
== output
Indore Indore
== why
There's one object. `home` and `work` both lead to it, so a change made through either name shows through both.
@end

### Changing is not replacing

A dot or `.push()` changes the thing at the end of the arrow. An `=` with a bare name on the left moves that name's arrow.

@walk js Moving one arrow
== code
const mine = ["Sunrise"];
let yours = mine;
yours.push("Harbour");
yours = ["Night bus"];
console.log(mine, yours);
== step 1
| mine = → list 1
| row list 1: "Sunrise"
One list, one arrow to it.
== step 2
| yours = → list 1
A second arrow to the same list.
== step 3
| row list 1: "Sunrise" | "Harbour"
`push` changes list 1. Both arrows still lead to it.
== step 4
| ask: What happens to mine? :: nothing, it still points to list 1 | it becomes ["Night bus"] | it's emptied
| yours = → list 2
| row list 2: "Night bus"
A new list is made and only the arrow of `yours` moves to it.
== step 5
| out: [ "Sunrise", "Harbour" ] [ "Night bus" ]
Now there are two lists.
@end

### What === asks

With two arrays or objects, `===` asks whether they're the **same one**. It doesn't look at what's inside.

@see js Same contents, different lists
const one = ["Sunrise"];
const two = ["Sunrise"];
console.log(one === two);
console.log(one === one);
== output
false
true
@end

## Functions get the arrow too

When you pass an array to a function, the parameter gets a copy of the arrow. The function reaches your array.

@pic The argument and the parameter share
<svg viewBox="0 0 460 130">
  <rect class="box" x="10" y="44" width="110" height="40" rx="8"/>
  <text class="code" x="65" y="69">basket</text>
  <rect class="mark" x="340" y="44" width="110" height="40" rx="8"/>
  <text class="code" x="395" y="69">cart</text>
  <rect class="main" x="180" y="30" width="100" height="68" rx="10"/>
  <text x="230" y="70">["rice"]</text>
  <path class="open" d="M120 64H171"/>
  <path class="solid" d="M171 58l9 6-9 6z"/>
  <path class="open" d="M340 64H289"/>
  <path class="solid" d="M289 58l-9 6 9 6z"/>
  <text class="soft" x="65" y="118">outside</text>
  <text class="soft" x="395" y="118">parameter</text>
</svg>
== alt
basket outside and the parameter cart inside the function point to one array.
@end

@predict js Two functions, one basket
function addTea(cart) {
  cart.push("tea");
}
function empty(cart) {
  cart = [];
}
const basket = ["rice"];
addTea(basket);
empty(basket);
console.log(basket);
== options
[ "rice" ]
[ "rice", "tea" ]
[]
== output
[ "rice", "tea" ]
== why
`addTea` changes the one array that `basket` points to. `empty` only moves its own `cart` to a new list, and `basket` never sees that.
@end

@sort Inside a function, `list` and `user` were passed in. Does the caller see the change?
== buckets
The caller sees it
Only the function's name moves
== items
1 `list.push("x")` | It changes the array both arrows point to.
1 `list[0] = "x"` | A slot in that same array gets a new value.
1 `user.city = "Oslo"` | A dot on the left changes the object itself.
2 `list = []` | A bare name on the left moves only the parameter.
2 `user = { city: "Oslo" }` | The parameter now points to a new object.
== why
Look at the left of the `=`. A dot or a bracket reaches into the thing. A bare name only moves an arrow.
@end

## Make a real copy

To get a second array or object, build a new one and pour the old one into it. The three dots, called **spread**, do the pouring.

@anatomy js Two kinds of copy
const songs2 = [...songs];
const user2 = { ...user, city: "Oslo" };
== part [...songs] :: New array | New square brackets, filled with everything in `songs`.
== part ...user :: Old properties | Puts everything from `user` into the new braces.
== part city: "Oslo" :: One change | Written after the spread, so it replaces the old city.
@end

@pic Spread makes a second list
<svg viewBox="0 0 460 140">
  <rect class="box" x="10" y="20" width="100" height="38" rx="8"/>
  <text class="code" x="60" y="45">songs</text>
  <rect class="box" x="10" y="82" width="100" height="38" rx="8"/>
  <text class="code" x="60" y="107">songs2</text>
  <rect class="main" x="180" y="20" width="160" height="38" rx="8"/>
  <text x="260" y="45">"Sunrise"</text>
  <rect class="good" x="180" y="82" width="160" height="38" rx="8"/>
  <text x="260" y="107">"Sunrise"</text>
  <path class="open" d="M110 39H171"/>
  <path class="solid" d="M171 33l9 6-9 6z"/>
  <path class="open" d="M110 101H171"/>
  <path class="solid" d="M171 95l9 6-9 6z"/>
  <text class="soft" x="400" y="76">two lists</text>
</svg>
== alt
songs and songs2 each point to their own list, with the same song in both.
@end

@see js The old list stays
const songs = ["Sunrise"];
const songs2 = [...songs];
songs2.push("Harbour");
console.log(songs);
console.log(songs2);
== output
[ "Sunrise" ]
[ "Sunrise", "Harbour" ]
@end

@code js Add a song without touching hers
`withSong(songs, song)` should return a new list with `song` at the end. The list passed in must stay as it was.
== starter
function withSong(songs, song) {
  songs.push(song);
  return songs;
}

const hers = ["Sunrise"];
console.log(withSong(hers, "Harbour"));
console.log(hers);
== solution
function withSong(songs, song) {
  const copy = [...songs];
  copy.push(song);
  return copy;
}

const hers = ["Sunrise"];
console.log(withSong(hers, "Harbour"));
console.log(hers);
== tests
const before = ["Sunrise"];
const after = withSong(before, "Harbour");
check("the new list has both songs", after, ["Sunrise", "Harbour"]);
check("the old list is unchanged", before, ["Sunrise"]);
== wrong
function withSong(songs, song) {
  const copy = songs;
  copy.push(song);
  return copy;
}
== hint
`const copy = songs;` wouldn't help. It only makes another arrow.
== hint
Make `const copy = [...songs];` and push to `copy`.
== why
The spread builds a second array. The one passed in is only read.
@end

## A copy goes one level deep

A spread copies what's in the first level. If that level holds an arrow to another array, the copy gets the same arrow.

@see js The songs are still shared
const mix = { name: "Road trip", songs: ["Sunrise"] };
const copy = { ...mix };
copy.songs.push("Harbour");
console.log(mix.songs);
== output
[ "Sunrise", "Harbour" ]
@end

@pic Two objects, one list of songs
<svg viewBox="0 0 460 140">
  <rect class="box" x="10" y="16" width="160" height="42" rx="8"/>
  <text class="code" x="90" y="43">mix.songs</text>
  <rect class="box" x="10" y="82" width="160" height="42" rx="8"/>
  <text class="code" x="90" y="109">copy.songs</text>
  <rect class="mark" x="260" y="46" width="190" height="48" rx="10"/>
  <text x="355" y="76">one array</text>
  <path class="open" d="M170 37L251 60"/>
  <path class="solid" d="M260 62l-12 3 3-12z"/>
  <path class="open" d="M170 103L251 80"/>
  <path class="solid" d="M260 78l-9 9-3-12z"/>
</svg>
== alt
The two objects are separate, but both songs properties point to one array.
@end

### Copy the inner one, or everything

You can copy the inner array as well: `{ ...mix, songs: [...mix.songs] }`. Or let `structuredClone()` copy every level for you.

@spot js Editing the draft also changes the saved mix. Which line is the cause?
== code
const saved = { name: "Gym", songs: ["Sunrise"] };  ~~ ordinary data
const draft = { ...saved };  //!!
draft.name = "Gym 2";  ~~ safe: name is on the new outer object
draft.songs.push("Harbour");  ~~ fine, if draft had songs of its own
console.log(saved.songs);  ~~ reading changes nothing
== why
The spread only made a new outer object. Use `structuredClone(saved)`, or write `{ ...saved, songs: [...saved.songs] }`.
@end

## Make a remix

Sam wants a new playlist built from Noor's: the same owner, a new name and one more song. Hers has to stay as it is.

@pic What should be new, and what stays
<svg viewBox="0 0 460 160">
  <text class="start soft" x="10" y="20">mix</text>
  <rect class="box" x="10" y="30" width="200" height="110" rx="10"/>
  <text x="110" y="58">name: Road trip</text>
  <text x="110" y="88">owner: Noor</text>
  <text x="110" y="118">songs: 1</text>
  <text class="start soft" x="250" y="20">remix</text>
  <rect class="main" x="250" y="30" width="200" height="110" rx="10"/>
  <text x="350" y="58">name: Night drive</text>
  <text x="350" y="88">owner: Noor</text>
  <text x="350" y="118">songs: 2</text>
</svg>
== alt
The original keeps its name and one song. The remix has a new name, the same owner and two songs.
@end

@code js Build the remix
Write `remix(playlist, name, song)`. It returns a new playlist with that `name`, the same `owner`, and the old songs plus `song`. Don't change `playlist`.
== starter
function remix(playlist, name, song) {

}
== solution
function remix(playlist, name, song) {
  return { ...playlist, name: name, songs: [...playlist.songs, song] };
}
== tests
const mix = { name: "Road trip", owner: "Noor", songs: ["Sunrise"] };
const made = remix(mix, "Night drive", "Night bus");
check("the remix", made, { name: "Night drive", owner: "Noor", songs: ["Sunrise", "Night bus"] });
check("the original keeps one song", mix.songs, ["Sunrise"]);
check("the original keeps its name", mix.name, "Road trip");
== wrong
function remix(playlist, name, song) {
  const copy = { ...playlist, name: name };
  copy.songs.push(song);
  return copy;
}
== wrong
function remix(playlist, name, song) {
  playlist.name = name;
  playlist.songs.push(song);
  return playlist;
}
== hint
Two things are being replaced: the name and the list of songs. The owner can come from the spread.
== hint
Inside square brackets you can spread the old songs and then write the new one: `[...playlist.songs, song]`.
== why
You made a new object and a new array for the parts that change. Everything else was carried over.
@end

@ask
? I made it with `const`, so why could it change?
`const` stops the name from being pointed somewhere else. What's at the end of the arrow can still change.
? Should I copy everything, to be safe?
No. Copy the parts you're about to change. `structuredClone()` is for when you want a whole separate set.
@end

@card What does <code>b = a</code> copy when <code>a</code> is an array or object? :: The reference. Both names then lead to the same thing.
@card How do you copy an array or object? :: <code>[...list]</code> or <code>{ ...user }</code>. It copies one level.
@card A function does <code>list = []</code> on its parameter. Does the caller see it? :: No. Only the parameter moves. A <code>push</code> would be seen.
