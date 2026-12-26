---
title: Destructuring
goal: Take the values you need out of an object or array in one line.
min: 15
v: 2
---
A rail company prints tickets from an object. The program starts by taking out what it needs, one line at a time.

@see js The long way
const ticket = { name: "Mina", seat: "14C", from: "Porto" };
const name = ticket.name;
const seat = ticket.seat;
console.log(name, seat);
== output
Mina 14C
@end

Each name is written twice. One line can do the same job: `const { name, seat } = ticket;`. This is called **destructuring**: you take the pieces out of a structure into their own variables.

@pic The pieces come out into variables
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="14" width="190" height="142" rx="10"/>
  <text class="code" x="105" y="46">name: "Mina"</text>
  <text class="code" x="105" y="86">seat: "14C"</text>
  <text class="code" x="105" y="126">from: "Porto"</text>
  <rect class="main" x="320" y="24" width="130" height="40" rx="8"/>
  <text class="code" x="385" y="50">name</text>
  <rect class="main" x="320" y="70" width="130" height="40" rx="8"/>
  <text class="code" x="385" y="96">seat</text>
  <path class="open" d="M200 42L311 44"/>
  <path class="solid" d="M320 44l-9 6v-12z"/>
  <path class="open" d="M200 82L311 88"/>
  <path class="solid" d="M320 89l-9 5 1-12z"/>
  <text class="soft" x="385" y="146">from stays put</text>
</svg>
== alt
The name and seat from the ticket go into two variables. from is not taken.
@end

@quiz After `const { name, seat } = ticket;`, what has happened to `ticket`?
+ Nothing, it still has all three properties | Right. Destructuring reads from it. It takes nothing away.
- `name` and `seat` are gone from it | The values are read and copied into variables. The object isn't changed.
- It's now called `name` | The object keeps its name. Two new variables are made beside it.
@end

@word destructuring :: Taking values out of an object or array into variables in one line, such as `const { name } = ticket;`.

## Curly braces pick by name

On the left of `=` you write braces with the names you want. Each name has to match a property.

@anatomy js An object taken apart
const { name, seat } = ticket;
== part { name, seat } :: What you want | Two new variables, named after two properties.
== part ticket :: Where from | The object to read.
@end

The order in the braces doesn't matter. A name the object doesn't have gets `undefined`.

@pic Matched by name, in any order
<svg viewBox="0 0 460 120">
  <rect class="box" x="20" y="14" width="110" height="36" rx="8"/>
  <text class="code" x="75" y="38">seat</text>
  <rect class="box" x="175" y="14" width="110" height="36" rx="8"/>
  <text class="code" x="230" y="38">gate</text>
  <rect class="box" x="330" y="14" width="110" height="36" rx="8"/>
  <text class="code" x="385" y="38">name</text>
  <path class="open" d="M75 50V75M230 50V75M385 50V75"/>
  <text x="75" y="100">"14C"</text>
  <text x="230" y="100">undefined</text>
  <text x="385" y="100">"Mina"</text>
</svg>
== alt
seat gets 14C, gate gets undefined because the ticket has none, and name gets Mina.
@end

@predict js Three names, one is missing
const ticket = { name: "Mina", seat: "14C" };
const { seat, gate, name } = ticket;
console.log(name, seat, gate);
== options
Mina 14C undefined
14C undefined Mina
Mina 14C
== output
Mina 14C undefined
== why
The names are matched to properties, wherever they're written. There's no `gate`, so that variable holds `undefined`.
@end

## Square brackets pick by place

For an array, use square brackets. There are no names to match, so the first variable gets the first value.

@see js The first two in line
const queue = ["Mina", "Luca", "Ade"];
const [first, second] = queue;
console.log(first, second);
== output
Mina Luca
@end

@pic Matched by position
<svg viewBox="0 0 460 130">
  <rect class="box" x="40" y="14" width="110" height="36" rx="8"/>
  <text x="95" y="38">"Mina"</text>
  <rect class="box" x="175" y="14" width="110" height="36" rx="8"/>
  <text x="230" y="38">"Luca"</text>
  <rect class="box" x="310" y="14" width="110" height="36" rx="8"/>
  <text x="365" y="38">"Ade"</text>
  <path class="open" d="M95 50V75M230 50V75"/>
  <path class="solid" d="M89 75h12l-6 9z"/>
  <path class="solid" d="M224 75h12l-6 9z"/>
  <rect class="main" x="40" y="86" width="110" height="36" rx="8"/>
  <text class="code" x="95" y="110">first</text>
  <rect class="main" x="175" y="86" width="110" height="36" rx="8"/>
  <text class="code" x="230" y="110">second</text>
  <text class="soft" x="365" y="110">not taken</text>
</svg>
== alt
Mina goes into first and Luca into second. Ade isn't taken.
@end

It works well with `.split()`, which hands back an array: the two ends of a route come out in one line.

@fill js Split the route into where it starts and ends
== code
const route = "Porto-Faro";
const [ [[start]], [[end]] ] = route.split("-");
console.log(`From ${start} to ${end}`);
== output
From Porto to Faro
== why
`split("-")` gives `["Porto", "Faro"]`. The first name takes the first item, the second takes the next.
@end

## A default for what's missing

Some tickets don't say how many bags there are. Write `=` and a value after a name, and it's used when nothing is there.

@see js One bag unless it says otherwise
const ticket = { name: "Mina" };
const { name, bags = 1 } = ticket;
console.log(name, bags);
== output
Mina 1
@end

The default is used only when the value is `undefined`. A 0 or an empty string is a real answer and is kept.

@pic When the default steps in
<svg viewBox="0 0 460 130">
  <rect class="box" x="10" y="20" width="130" height="40" rx="8"/>
  <text x="75" y="46">no bags</text>
  <path class="open" d="M140 40H221"/>
  <path class="solid" d="M221 34l9 6-9 6z"/>
  <rect class="mark" x="230" y="20" width="220" height="40" rx="8"/>
  <text class="code" x="340" y="46">bags = 1</text>
  <rect class="box" x="10" y="74" width="130" height="40" rx="8"/>
  <text class="code" x="75" y="100">bags: 0</text>
  <path class="open" d="M140 94H221"/>
  <path class="solid" d="M221 88l9 6-9 6z"/>
  <rect class="good" x="230" y="74" width="220" height="40" rx="8"/>
  <text class="code" x="340" y="100">bags = 0</text>
</svg>
== alt
With no bags property the default 1 is used. With bags set to 0, the 0 is kept.
@end

@predict js Which values come out?
const ticket = { bags: 0, note: "" };
const { bags = 1, note = "none", meal = "no" } = ticket;
console.log(bags, note === "", meal);
== options
0 true no
1 false no
0 false no
== output
0 true no
== why
`bags` and `note` are both there, holding 0 and an empty string, so their defaults are ignored. Only `meal` is missing.
@end

## Keep the rest

Three dots before the last name collect everything you didn't name.

@see js One name, and everyone else
const queue = ["Mina", "Luca", "Ade"];
const [first, ...others] = queue;
console.log(first);
console.log(others);
== output
Mina
[ "Luca", "Ade" ]
@end

With braces it collects the other properties into a new object.

@see js Everything except the name
const ticket = { name: "Mina", seat: "14C", from: "Porto" };
const { name, ...details } = ticket;
console.log(details);
== output
{ seat: "14C", from: "Porto" }
@end

### The same dots as spread

@pic Which side of = the dots are on
<svg viewBox="0 0 460 120">
  <rect class="main" x="10" y="12" width="210" height="96" rx="10"/>
  <text class="code" x="115" y="46">[first, ...others]</text>
  <text x="115" y="80">left of = collects</text>
  <rect class="box" x="240" y="12" width="210" height="96" rx="10"/>
  <text class="code" x="345" y="46">[...others, "Zed"]</text>
  <text x="345" y="80">right of = spreads</text>
</svg>
== alt
Left of the equals sign, three dots gather values. On the right, they pour values out.
@end

On the right of `=` the dots pour values out, as in your copies. On the left they gather what's left.

@fill js Take the lead passenger and keep the others
== code
const party = ["Ade", "Luca", "Mina"];
const [lead, [[...]]rest] = party;
console.log(lead, rest.length);
== output
Ade 2
== why
`lead` takes the first item. `...rest` gathers the two that are left into a new array.
@end

## Unpack in the brackets

A function that takes an object can take it apart right where the parameter is written.

@walk js A label from a ticket
== code
function label({ name, bags = 1 }) {
  return `${name}, bags: ${bags}`;
}
const ticket = { name: "Mina", seat: "14C" };
console.log(label(ticket));
== step 4
| ticket = { name: "Mina", seat: "14C" }
An ordinary object.
== step 5
The whole object is passed to `label`.
== step 1
| name = "Mina"
| ask: What is bags? :: 1 | undefined | "14C"
| bags = 1
The braces take `name` from the object. It has no `bags`, so the default is used. `seat` is left alone.
== step 2
| out: Mina, bags: 1
The function uses its two variables.
@end

Readers can see at a glance which properties the function needs.

@code js The platform card
Write `card`. It takes a ticket such as `{ name: "Mina", route: "Porto-Faro" }` and returns `Mina: Porto to Faro, bags: 1`. Unpack the ticket in the brackets, with 1 bag if none is given.
== starter
function card(ticket) {

}
== solution
function card({ name, route, bags = 1 }) {
  const [start, end] = route.split("-");
  return `${name}: ${start} to ${end}, bags: ${bags}`;
}
== tests
check("no bags given", card({ name: "Mina", route: "Porto-Faro" }), "Mina: Porto to Faro, bags: 1");
check("bags given", card({ name: "Luca", route: "Lyon-Nice", bags: 3 }), "Luca: Lyon to Nice, bags: 3");
check("no luggage at all", card({ name: "Ade", route: "Oslo-Bergen", bags: 0 }), "Ade: Oslo to Bergen, bags: 0");
== wrong
function card({ name, route, bags }) {
  const [start, end] = route.split("-");
  return `${name}: ${start} to ${end}, bags: ${bags}`;
}
== wrong
function card({ name, route, bags }) {
  const [start, end] = route.split("-");
  if (!bags) bags = 1;
  return `${name}: ${start} to ${end}, bags: ${bags}`;
}
== hint
Put `{ name, route, bags = 1 }` where `ticket` is now.
== hint
`route.split("-")` gives two items. Take them out with square brackets.
== why
Both kinds of brackets are in one function: braces for the object, square brackets for the array from `split`. The default keeps a 0 as 0.
@end

@ask
? Do the variable names have to match the properties?
With braces, yes, that's how they're found. With square brackets you pick any names, since only the position counts.
? What happens if the object itself is `undefined`?
The program stops with a `TypeError`, because there's nothing to read from.
@end

@card Braces or square brackets when destructuring? :: Braces for objects, matched by name. Square brackets for arrays, matched by position.
@card When is a default used in destructuring? :: Only when the value is <code>undefined</code>.
@card What does <code>...rest</code> do on the left of <code>=</code>? :: It collects everything not named into a new array or object.
