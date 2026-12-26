---
title: "Checkpoint: the plant shop till"
goal: Build a till that works out an order and prints the receipt.
min: 20
v: 2
checkpoint: yes
---
Nadia runs a plant shop called Green Corner. She adds up orders on paper and wants a small program to do it. You'll build it in four steps, on one program that grows.

@pic What the till does, in order
<svg viewBox="0 0 460 100">
  <rect class="box" x="8" y="20" width="96" height="60" rx="8"/>
  <text x="56" y="46">typed</text>
  <text x="56" y="66">text</text>
  <rect class="box" x="124" y="20" width="96" height="60" rx="8"/>
  <text x="172" y="46">turned into</text>
  <text x="172" y="66">numbers</text>
  <rect class="mark" x="240" y="20" width="96" height="60" rx="8"/>
  <text x="288" y="46">the shop's</text>
  <text x="288" y="66">rules</text>
  <rect class="main" x="356" y="20" width="96" height="60" rx="8"/>
  <text x="404" y="46">the</text>
  <text x="404" y="66">receipt</text>
  <path class="open" d="M104 50H115"/>
  <path class="solid" d="M115 44l9 6-9 6z"/>
  <path class="open" d="M220 50H231"/>
  <path class="solid" d="M231 44l9 6-9 6z"/>
  <path class="open" d="M336 50H347"/>
  <path class="solid" d="M347 44l9 6-9 6z"/>
</svg>
== alt
Typed text is turned into numbers, then the shop rules are applied, then the receipt is shown.
@end

The till reads what was typed in, and typed things arrive as text. Check that you remember what that means.

@predict js The box for the number of pots says 6
const typed = "6";
console.log(typed + 2);
console.log(Number(typed) + 2);
== options
62\n8
8\n8
62\n62
== output
62
8
== why
`typed` is text, so `+` joins it to the 2. `Number` makes a number out of the text first, and then `+` adds.
@end

## The goods

Nadia sells pots of basil and packets of seeds. Start with what the order costs before anything is taken off or added.

@pic Two amounts make the goods total
<svg viewBox="0 0 460 128">
  <rect class="box" x="10" y="10" width="190" height="44" rx="8"/>
  <text x="105" y="38">6 pots, 4 each</text>
  <path class="open" d="M200 32H231"/>
  <path class="solid" d="M231 26l9 6-9 6z"/>
  <rect class="box" x="240" y="10" width="70" height="44" rx="8"/>
  <text class="big" x="275" y="39">24</text>
  <rect class="box" x="10" y="74" width="190" height="44" rx="8"/>
  <text x="105" y="102">3 packets, 2 each</text>
  <path class="open" d="M200 96H231"/>
  <path class="solid" d="M231 90l9 6-9 6z"/>
  <rect class="box" x="240" y="74" width="70" height="44" rx="8"/>
  <text class="big" x="275" y="103">6</text>
  <path class="open" d="M310 32L361.6 52.7"/>
  <path class="solid" d="M370 56L359.4 58.2L363.9 47.1z"/>
  <path class="open" d="M310 96L361.6 75.3"/>
  <path class="solid" d="M370 72L363.9 80.9L359.4 69.8z"/>
  <rect class="main" x="370" y="42" width="80" height="44" rx="8"/>
  <text class="big" x="410" y="71">30</text>
  <text class="soft" x="410" y="110">goods</text>
</svg>
== alt
6 pots at 4 each make 24. 3 packets at 2 each make 6. Together the goods are 30.
@end

@code js Add up the goods
The two amounts arrive as text. Show these three lines, worked out from the values at the top:

```
Pots: 24
Seeds: 6
Goods: 30
```
== starter
const typedPots = "6";
const potPrice = 4;
const typedSeeds = "3";
const seedPrice = 2;

== solution
const typedPots = "6";
const potPrice = 4;
const typedSeeds = "3";
const seedPrice = 2;

const potTotal = Number(typedPots) * potPrice;
const seedTotal = Number(typedSeeds) * seedPrice;
const goods = potTotal + seedTotal;

console.log(`Pots: ${potTotal}`);
console.log(`Seeds: ${seedTotal}`);
console.log(`Goods: ${goods}`);
== tests
const till = (changes) => { let code = src; for (const [name, value] of Object.entries(changes)) code = code.replace(new RegExp("((?:const|let)\\s+" + name + "\\s*=\\s*)[^;\\n]+"), (m, start) => start + JSON.stringify(value)); const lines = []; new Function("console", code)({ log: (...a) => lines.push(a.join(" ")) }); return lines.join("\n"); };
check("the three lines for this order", out(), "Pots: 24\nSeeds: 6\nGoods: 30");
check("a different order gives different totals", till({ typedPots: "10", typedSeeds: "1" }), "Pots: 40\nSeeds: 2\nGoods: 42");
== wrong
const typedPots = "6";
const potPrice = 4;
const typedSeeds = "3";
const seedPrice = 2;
console.log("Pots: 24");
console.log("Seeds: 6");
console.log("Goods: 30");
== wrong
const typedPots = "6";
const potPrice = 4;
const typedSeeds = "3";
const seedPrice = 2;
const potTotal = typedPots * potPrice;
const seedTotal = typedSeeds * seedPrice;
console.log(`Pots: ${potTotal}`);
console.log(`Seeds: ${seedTotal}`);
console.log(`Goods: ${potTotal}${seedTotal}`);
== hint
Turn each typed amount into a number with `Number`, then multiply by its price.
== hint
Keep each result in a `const`, such as `const potTotal = ...`, so that you can add the two together for `Goods`.
== why
Converting where the text comes in means everything after it is ordinary arithmetic.
@end

## The discount

Nadia's rule: "5 off if the goods come to 30 or more, and members always get the 5 off." A customer never gets it twice.

@pic Nadia's discount rule
<svg viewBox="0 0 460 156">
  <rect class="mark" x="80" y="10" width="300" height="46" rx="8"/>
  <text x="230" y="39">30 or more, or a member?</text>
  <path class="open" d="M160 56L116.8 94.1"/>
  <path class="solid" d="M110 100L112.8 89.6L120.7 98.6z"/>
  <path class="open" d="M300 56L343.2 94.1"/>
  <path class="solid" d="M350 100L339.3 98.6L347.2 89.6z"/>
  <text class="end soft" x="115" y="76">yes</text>
  <text class="start soft" x="345" y="76">no</text>
  <rect class="good" x="40" y="100" width="140" height="46" rx="8"/>
  <text x="110" y="129">5 off</text>
  <rect class="box" x="280" y="100" width="140" height="46" rx="8"/>
  <text x="350" y="129">nothing off</text>
</svg>
== alt
If the goods are 30 or more, or the customer is a member, 5 comes off. If not, nothing comes off.
@end

@code js Take off the discount
Add two lines under the others. For this order they are:

```
Discount: 5
To pay: 25
```

When there's no discount, show `Discount: 0`.
== starter
const typedPots = "6";
const potPrice = 4;
const typedSeeds = "3";
const seedPrice = 2;
const isMember = false;

const potTotal = Number(typedPots) * potPrice;
const seedTotal = Number(typedSeeds) * seedPrice;
const goods = potTotal + seedTotal;

console.log(`Pots: ${potTotal}`);
console.log(`Seeds: ${seedTotal}`);
console.log(`Goods: ${goods}`);
== solution
const typedPots = "6";
const potPrice = 4;
const typedSeeds = "3";
const seedPrice = 2;
const isMember = false;

const potTotal = Number(typedPots) * potPrice;
const seedTotal = Number(typedSeeds) * seedPrice;
const goods = potTotal + seedTotal;

let discount = 0;
if (goods >= 30 || isMember) {
  discount = 5;
}
const toPay = goods - discount;

console.log(`Pots: ${potTotal}`);
console.log(`Seeds: ${seedTotal}`);
console.log(`Goods: ${goods}`);
console.log(`Discount: ${discount}`);
console.log(`To pay: ${toPay}`);
== tests
const till = (changes) => { let code = src; for (const [name, value] of Object.entries(changes)) code = code.replace(new RegExp("((?:const|let)\\s+" + name + "\\s*=\\s*)[^;\\n]+"), (m, start) => start + JSON.stringify(value)); const lines = []; new Function("console", code)({ log: (...a) => lines.push(a.join(" ")) }); return lines; };
check("goods of exactly 30 get 5 off", out().includes("Discount: 5") && out().includes("To pay: 25"), true);
check("a small order gets nothing off", till({ typedPots: "2", typedSeeds: "1" }).includes("Discount: 0"), true);
check("a member gets 5 off a small order", till({ typedPots: "5", typedSeeds: "0", isMember: true }).includes("To pay: 15"), true);
check("a member with a big order gets 5 off once", till({ typedPots: "10", isMember: true }).includes("Discount: 5"), true);
== wrong
const typedPots = "6";
const potPrice = 4;
const typedSeeds = "3";
const seedPrice = 2;
const isMember = false;
const goods = Number(typedPots) * potPrice + Number(typedSeeds) * seedPrice;
let discount = 0;
if (goods > 30 || isMember) {
  discount = 5;
}
console.log(`Discount: ${discount}`);
console.log(`To pay: ${goods - discount}`);
== wrong
const typedPots = "6";
const potPrice = 4;
const typedSeeds = "3";
const seedPrice = 2;
const isMember = false;
const goods = Number(typedPots) * potPrice + Number(typedSeeds) * seedPrice;
let discount = 0;
if (goods >= 30) {
  discount = 5;
}
if (isMember) {
  discount = discount + 5;
}
console.log(`Discount: ${discount}`);
console.log(`To pay: ${goods - discount}`);
== hint
Start with `let discount = 0;` and change it to 5 inside an `if`.
== hint
"30 or more" includes 30 itself. And either reason is enough, so which of `&&` and `||` do you need?
== why
One `if` with `||` means the 5 comes off once, however many reasons there are.
@end

## Delivery

Delivery costs 6. It's free when the amount to pay, after the discount, is 40 or more. Customers who collect their plants pay nothing for delivery.

@pic When delivery costs money
<svg viewBox="0 0 460 184">
  <rect class="box" x="10" y="10" width="200" height="46" rx="8"/>
  <text x="110" y="39">wants delivery</text>
  <text class="soft" x="230" y="39">and</text>
  <rect class="box" x="250" y="10" width="200" height="46" rx="8"/>
  <text x="350" y="39">under 40 to pay</text>
  <path class="open" d="M110 56L172.4 95.2"/>
  <path class="solid" d="M180 100L169.2 100.3L175.6 90.1z"/>
  <path class="open" d="M350 56L287.6 95.2"/>
  <path class="solid" d="M280 100L284.4 90.1L290.8 100.3z"/>
  <rect class="mark" x="150" y="100" width="160" height="46" rx="8"/>
  <text x="230" y="129">delivery is 6</text>
  <text class="soft" x="230" y="172">in every other case it is 0</text>
</svg>
== alt
Only when the customer wants delivery and has less than 40 to pay does delivery cost 6. In every other case it is 0.
@end

@quiz An order comes to 42 before the discount, and the customer wants delivery. What does delivery cost?
+ 6 | Right. 42 gets the discount, so 37 is left to pay, and that's under 40.
- Nothing | 42 is 40 or more, but the rule looks at the amount after the discount, which is 37.
- 1 | Delivery is 6 or nothing. The rule has no amount in between.
@end

@code js Add the delivery
Add these two lines at the end:

```
Delivery: 6
Total: 31
```

For a customer who collects, or whose order is large enough, show `Delivery: 0`.
== starter
const typedPots = "6";
const potPrice = 4;
const typedSeeds = "3";
const seedPrice = 2;
const isMember = false;
const wantsDelivery = true;

const potTotal = Number(typedPots) * potPrice;
const seedTotal = Number(typedSeeds) * seedPrice;
const goods = potTotal + seedTotal;

let discount = 0;
if (goods >= 30 || isMember) {
  discount = 5;
}
const toPay = goods - discount;

console.log(`Pots: ${potTotal}`);
console.log(`Seeds: ${seedTotal}`);
console.log(`Goods: ${goods}`);
console.log(`Discount: ${discount}`);
console.log(`To pay: ${toPay}`);
== solution
const typedPots = "6";
const potPrice = 4;
const typedSeeds = "3";
const seedPrice = 2;
const isMember = false;
const wantsDelivery = true;

const potTotal = Number(typedPots) * potPrice;
const seedTotal = Number(typedSeeds) * seedPrice;
const goods = potTotal + seedTotal;

let discount = 0;
if (goods >= 30 || isMember) {
  discount = 5;
}
const toPay = goods - discount;

let delivery = 0;
if (wantsDelivery && toPay < 40) {
  delivery = 6;
}

console.log(`Pots: ${potTotal}`);
console.log(`Seeds: ${seedTotal}`);
console.log(`Goods: ${goods}`);
console.log(`Discount: ${discount}`);
console.log(`To pay: ${toPay}`);
console.log(`Delivery: ${delivery}`);
console.log(`Total: ${toPay + delivery}`);
== tests
const till = (changes) => { let code = src; for (const [name, value] of Object.entries(changes)) code = code.replace(new RegExp("((?:const|let)\\s+" + name + "\\s*=\\s*)[^;\\n]+"), (m, start) => start + JSON.stringify(value)); const lines = []; new Function("console", code)({ log: (...a) => lines.push(a.join(" ")) }); return lines; };
check("this order pays 6 for delivery", out().includes("Delivery: 6") && out().includes("Total: 31"), true);
check("collecting costs nothing", till({ wantsDelivery: false }).includes("Delivery: 0"), true);
check("exactly 40 to pay is delivered free", till({ potPrice: 5, typedPots: "9", typedSeeds: "0" }).includes("Delivery: 0"), true);
check("free delivery looks at the amount after the discount", till({ typedPots: "9", typedSeeds: "3" }).includes("Delivery: 6"), true);
== wrong
const typedPots = "6";
const potPrice = 4;
const typedSeeds = "3";
const seedPrice = 2;
const isMember = false;
const wantsDelivery = true;
const goods = Number(typedPots) * potPrice + Number(typedSeeds) * seedPrice;
let discount = 0;
if (goods >= 30 || isMember) {
  discount = 5;
}
const toPay = goods - discount;
let delivery = 0;
if (wantsDelivery && goods < 40) {
  delivery = 6;
}
console.log(`Delivery: ${delivery}`);
console.log(`Total: ${toPay + delivery}`);
== wrong
const typedPots = "6";
const potPrice = 4;
const typedSeeds = "3";
const seedPrice = 2;
const isMember = false;
const wantsDelivery = true;
const goods = Number(typedPots) * potPrice + Number(typedSeeds) * seedPrice;
let discount = 0;
if (goods >= 30 || isMember) {
  discount = 5;
}
const toPay = goods - discount;
let delivery = 0;
if (wantsDelivery || toPay < 40) {
  delivery = 6;
}
console.log(`Delivery: ${delivery}`);
console.log(`Total: ${toPay + delivery}`);
== wrong
const typedPots = "6";
const potPrice = 4;
const typedSeeds = "3";
const seedPrice = 2;
const isMember = false;
const wantsDelivery = true;
const goods = Number(typedPots) * potPrice + Number(typedSeeds) * seedPrice;
let discount = 0;
if (goods >= 30 || isMember) {
  discount = 5;
}
const toPay = goods - discount;
let delivery = 0;
if (wantsDelivery && toPay <= 40) {
  delivery = 6;
}
console.log(`Delivery: ${delivery}`);
console.log(`Total: ${toPay + delivery}`);
== hint
Same shape as the discount: start at 0, and change it inside an `if`.
== hint
The customer pays 6 only when two things are both true: they want delivery, and `toPay` is under 40.
== why
It's shorter to say when delivery costs money than to list the two ways it can be free.
@end

## The receipt

Nadia wants a heading and a line of 20 dashes above and below the amounts. Under that, one label for every pot, to stick on it.

@pic The receipt, from top to bottom
<svg viewBox="0 0 460 252">
  <rect class="box" x="90" y="10" width="200" height="40" rx="8"/>
  <text x="190" y="36">the heading</text>
  <rect class="mark" x="90" y="58" width="200" height="40" rx="8"/>
  <text x="190" y="84">20 dashes</text>
  <text class="start soft" x="306" y="84">made once</text>
  <rect class="main" x="90" y="106" width="200" height="40" rx="8"/>
  <text x="190" y="132">the amounts</text>
  <rect class="mark" x="90" y="154" width="200" height="40" rx="8"/>
  <text x="190" y="180">20 dashes</text>
  <text class="start soft" x="306" y="180">used again</text>
  <rect class="box" x="90" y="202" width="200" height="40" rx="8"/>
  <text x="190" y="228">Pot 1 of 6, ...</text>
  <text class="start soft" x="306" y="228">a second loop</text>
</svg>
== alt
A heading, a line of dashes, the amounts, the same line of dashes, then one label for each pot.
@end

@code js Print the whole thing
The finished program shows this, then `Pot 3 of 6` and so on up to `Pot 6 of 6`:

```
GREEN CORNER
--------------------
Pots: 24
Seeds: 6
Goods: 30
Discount: 5
To pay: 25
Delivery: 6
Total: 31
--------------------
Pot 1 of 6
Pot 2 of 6
```

Build the 20 dashes with a loop: start with `""` and join one `"-"` to it in each round.
== starter
const typedPots = "6";
const potPrice = 4;
const typedSeeds = "3";
const seedPrice = 2;
const isMember = false;
const wantsDelivery = true;

const potTotal = Number(typedPots) * potPrice;
const seedTotal = Number(typedSeeds) * seedPrice;
const goods = potTotal + seedTotal;

let discount = 0;
if (goods >= 30 || isMember) {
  discount = 5;
}
const toPay = goods - discount;

let delivery = 0;
if (wantsDelivery && toPay < 40) {
  delivery = 6;
}

console.log(`Pots: ${potTotal}`);
console.log(`Seeds: ${seedTotal}`);
console.log(`Goods: ${goods}`);
console.log(`Discount: ${discount}`);
console.log(`To pay: ${toPay}`);
console.log(`Delivery: ${delivery}`);
console.log(`Total: ${toPay + delivery}`);
== solution
const typedPots = "6";
const potPrice = 4;
const typedSeeds = "3";
const seedPrice = 2;
const isMember = false;
const wantsDelivery = true;

const potTotal = Number(typedPots) * potPrice;
const seedTotal = Number(typedSeeds) * seedPrice;
const goods = potTotal + seedTotal;

let discount = 0;
if (goods >= 30 || isMember) {
  discount = 5;
}
const toPay = goods - discount;

let delivery = 0;
if (wantsDelivery && toPay < 40) {
  delivery = 6;
}

let divider = "";
for (let i = 0; i < 20; i++) {
  divider = divider + "-";
}

console.log("GREEN CORNER");
console.log(divider);
console.log(`Pots: ${potTotal}`);
console.log(`Seeds: ${seedTotal}`);
console.log(`Goods: ${goods}`);
console.log(`Discount: ${discount}`);
console.log(`To pay: ${toPay}`);
console.log(`Delivery: ${delivery}`);
console.log(`Total: ${toPay + delivery}`);
console.log(divider);

const pots = Number(typedPots);
for (let pot = 1; pot <= pots; pot++) {
  console.log(`Pot ${pot} of ${pots}`);
}
== tests
const till = (changes) => { let code = src; for (const [name, value] of Object.entries(changes)) code = code.replace(new RegExp("((?:const|let)\\s+" + name + "\\s*=\\s*)[^;\\n]+"), (m, start) => start + JSON.stringify(value)); const lines = []; new Function("console", code)({ log: (...a) => lines.push(a.join(" ")) }); return lines; };
check("the receipt and six labels", out(), "GREEN CORNER\n--------------------\nPots: 24\nSeeds: 6\nGoods: 30\nDiscount: 5\nTo pay: 25\nDelivery: 6\nTotal: 31\n--------------------\nPot 1 of 6\nPot 2 of 6\nPot 3 of 6\nPot 4 of 6\nPot 5 of 6\nPot 6 of 6");
check("two pots get two labels", till({ typedPots: "2" }).filter((line) => line.startsWith("Pot ")), ["Pot 1 of 2", "Pot 2 of 2"]);
check("an order of 12 pots gets 12 labels", till({ typedPots: "12" }).at(-1), "Pot 12 of 12");
== wrong
console.log("GREEN CORNER\n--------------------\nPots: 24\nSeeds: 6\nGoods: 30\nDiscount: 5\nTo pay: 25\nDelivery: 6\nTotal: 31\n--------------------\nPot 1 of 6\nPot 2 of 6\nPot 3 of 6\nPot 4 of 6\nPot 5 of 6\nPot 6 of 6");
== wrong
const typedPots = "6";
console.log("GREEN CORNER\n--------------------\nPots: 24\nSeeds: 6\nGoods: 30\nDiscount: 5\nTo pay: 25\nDelivery: 6\nTotal: 31\n--------------------");
for (let pot = 1; pot < Number(typedPots); pot++) {
  console.log(`Pot ${pot} of ${typedPots}`);
}
== hint
Make the line of dashes once, above the first `console.log`, and show it twice.
== hint
For the labels you need a second loop, from 1 up to the number of pots. Is it `<` or `<=`?
== why
The same `divider` is used in two places, and both loops say in their first line how many rounds they'll do. That's a whole program: values in, decisions, repeated work, and something to read at the end.
@end

@ask
? Do real tills work like this?
The order of work is the same: read what was typed, turn it into numbers, apply the shop's rules, show the result. A real one also has to cope with prices that have cents and with someone typing a word where a number goes.
? What if Nadia changes the delivery price?
Change the 6 in one line. It would be clearer still with a name at the top, such as `const deliveryPrice = 6;`.
@end

@card A typed amount is <code>"6"</code>. What do you do before adding to it? :: Turn it into a number with <code>Number</code>. Otherwise <code>+</code> joins text.
@card A rule says "30 or more". Which sign is that? :: <code>&gt;=</code>. A plain <code>&gt;</code> would leave out 30 itself.
