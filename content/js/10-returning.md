---
title: Getting an answer back
goal: Use return so that a function hands you a value you can work with.
min: 15
v: 2
---
A bike hire shop charges 6 an hour. Here's a function for the price. Watch what arrives in `price`.

@predict js Guess both lines
function showCost(hours) {
  console.log(hours * 6);
}
const price = showCost(2);
console.log(price);
== options
12\n12
12\nundefined
12
== output
12
undefined
== why
The function put 12 on the screen but handed nothing back, so `price` got `undefined`. That's what JavaScript gives you when there's no value.
@end

@pic Where the 12 went
<svg viewBox="0 0 460 134">
  <rect class="main" x="150" y="50" width="160" height="50" rx="8"/>
  <text class="code" x="230" y="81">showCost(2)</text>
  <path class="open" d="M310 75H361"/>
  <path class="solid" d="M361 69l9 6-9 6z"/>
  <rect class="box" x="370" y="50" width="80" height="50" rx="8"/>
  <text class="big" x="410" y="81">12</text>
  <text class="soft" x="410" y="122">screen</text>
  <path class="open" d="M150 75H119"/>
  <path class="solid" d="M119 69l-9 6 9 6z"/>
  <rect class="bad" x="10" y="50" width="100" height="50" rx="8"/>
  <text x="60" y="81">nothing</text>
  <text class="code" x="60" y="122">price</text>
  <text class="soft" x="230" y="28">prints, hands nothing back</text>
</svg>
== alt
showCost sends 12 to the screen. Nothing goes back to price.
@end

Showing a number and giving a number back are two different things. Once 12 is on the screen, your program can't add to it or compare it.

@word undefined :: The value that means "nothing here". A function that hands nothing back gives you `undefined`.

## return hands a value back

To give a value back, write `return` and then the value.

@anatomy js A function that answers
function rentalPrice(hours) {
  return hours * 6;
}
const price = rentalPrice(2);
== part return :: Hand back | Ends the function and sends a value to the place that called it.
== part hours * 6 :: The value | Worked out first, then sent. Here it's 12.
== part const price = :: Catch it | Stores what came back, so you can use it later.
== part rentalPrice(2) :: Call | When the function is done, this stands for 12.
@end

This time `price` holds 12. Nothing shows on the screen until you ask for it with `console.log`.

@pic In goes a value, out comes an answer
<svg viewBox="0 0 460 116">
  <rect class="box" x="10" y="30" width="70" height="50" rx="8"/>
  <text class="big" x="45" y="61">2</text>
  <text class="soft" x="45" y="104">goes in</text>
  <path class="open" d="M80 55H131"/>
  <path class="solid" d="M131 49l9 6-9 6z"/>
  <rect class="main" x="140" y="20" width="180" height="70" rx="8"/>
  <text class="code" x="230" y="50">rentalPrice</text>
  <text class="code" x="230" y="74">hours * 6</text>
  <path class="open" d="M320 55H371"/>
  <path class="solid" d="M371 49l9 6-9 6z"/>
  <rect class="good" x="380" y="30" width="70" height="50" rx="8"/>
  <text class="big" x="415" y="61">12</text>
  <text class="soft" x="415" y="104">comes back</text>
</svg>
== alt
2 goes into rentalPrice, the function works out hours times 6, and 12 comes back.
@end

### Fix a function that only shows

@code js Make the helmet price come back
Helmets cost 3 each. `helmetPrice` shows the price but doesn't give it back, so the total comes out as `NaN`, which means "not a number". Change the function so that it returns the price and shows nothing itself. The program should then show `Total: 18`.
== starter
function helmetPrice(count) {
  console.log(count * 3);
}
const total = 12 + helmetPrice(2);
console.log(`Total: ${total}`);
== solution
function helmetPrice(count) {
  return count * 3;
}
const total = 12 + helmetPrice(2);
console.log(`Total: ${total}`);
== tests
check("the program shows only the total", out(), "Total: 18");
check("helmetPrice gives the price back", helmetPrice(5), 15);
== wrong
function helmetPrice(count) {
  console.log(count * 3);
  return count * 3;
}
const total = 12 + helmetPrice(2);
console.log(`Total: ${total}`);
== wrong
function helmetPrice(count) {
  return 6;
}
const total = 12 + helmetPrice(2);
console.log(`Total: ${total}`);
== hint
One word changes what the line inside the function does.
== hint
`return count * 3;` sends the number back instead of showing it.
== why
Now the number can be added to 12. The function works out the price, and the code that called it decides what to do with it.
@end

## The call turns into the value

After a function returns, you can read the whole call as the value that came back. So a call can go wherever a value can go.

@walk js Two calls in one sum
== given
function rentalPrice(hours) { return hours * 6; }
== code
function rentalPrice(hours) {
  return hours * 6;
}
const total = rentalPrice(2) + rentalPrice(3);
console.log(total);
== step 4
| expr: rentalPrice(2) + rentalPrice(3)
Before anything can be added, the left call has to run.
== step 2
| hours = 2
Inside the first call. `return` sends back 12.
== step 4
| hours gone
| expr: «12» + rentalPrice(3)
The first call is now 12. Next, the second one.
== step 2
| hours = 3
A new call, with a new `hours`.
== step 4
| hours gone
| expr: 12 + «18»
| ask: What will total hold? :: 30 | 5 | 18
The second call is now 18.
== step 4
| total = 30
| expr: «30»
The sum is stored in `total`.
== step 5
| out: 30
Only now does something show.
@end

@fill js The deposit is 20. Ask the function for the price of 4 hours, and show what the customer pays
== code
function rentalPrice(hours) {
  [[return]] hours * 6;
}
const deposit = 20;
console.log(deposit + [[rentalPrice(4)]]);
== output
44
== why
`rentalPrice(4)` becomes 24, and 24 is added to the deposit.
@end

## return ends the function

As soon as a `return` runs, the function is over. Lines below it in the function don't run.

@predict js What shows?
function bikeSize(height) {
  if (height < 150) {
    return "small";
  }
  return "large";
}
console.log(bikeSize(140));
console.log(bikeSize(180));
== options
small\nlarge
large\nlarge
small\nsmall
== output
small
large
== why
For 140 the first `return` runs, and the function stops there. For 180 the `if` is skipped, so the computer reaches the second `return`. No `else` is needed.
@end

@pic Two ways out of one function
<svg viewBox="0 0 460 188">
  <rect class="mark" x="140" y="10" width="180" height="46" rx="8"/>
  <text class="code" x="230" y="39">height &lt; 150 ?</text>
  <path class="open" d="M185 56L117.6 99.1"/>
  <path class="solid" d="M110 104L114.3 94.1L120.8 104.2z"/>
  <path class="open" d="M275 56L342.4 99.1"/>
  <path class="solid" d="M350 104L339.2 104.2L345.7 94.1z"/>
  <text class="end soft" x="135" y="76">true</text>
  <text class="start soft" x="325" y="76">false</text>
  <rect class="main" x="20" y="104" width="180" height="46" rx="8"/>
  <text class="code" x="110" y="132">return "small";</text>
  <rect class="box" x="260" y="104" width="180" height="46" rx="8"/>
  <text class="code" x="350" y="132">return "large";</text>
  <text class="soft" x="110" y="176">stops here</text>
  <text class="soft" x="350" y="176">reached only if false</text>
</svg>
== alt
When height is under 150 the function returns small and stops. Otherwise it goes on and returns large.
@end

### Your turn

@code js The late fee
Write `lateFee(minutes)`. Bring a bike back up to 10 minutes late and the fee is 0. More than 10 and up to 60 minutes late, it's 5. Later than that, it's 15. Return the number.
== starter
function lateFee(minutes) {

}
== solution
function lateFee(minutes) {
  if (minutes <= 10) {
    return 0;
  }
  if (minutes <= 60) {
    return 5;
  }
  return 15;
}
== tests
check("on time", lateFee(0), 0);
check("exactly 10 minutes is free", lateFee(10), 0);
check("11 minutes costs 5", lateFee(11), 5);
check("exactly 60 minutes costs 5", lateFee(60), 5);
check("61 minutes costs 15", lateFee(61), 15);
== wrong
function lateFee(minutes) {
  if (minutes < 10) {
    return 0;
  }
  if (minutes < 60) {
    return 5;
  }
  return 15;
}
== wrong
function lateFee(minutes) {
  let fee = 15;
  if (minutes <= 60) {
    fee = 5;
  }
  if (minutes <= 10) {
    fee = 0;
  }
  console.log(fee);
}
== hint
Deal with the free case first. It can `return 0;` and be done.
== hint
After the first `if`, you already know the bike is more than 10 minutes late. So the second test only asks about 60.
== why
Each `return` leaves at once, so every test can rely on the ones above it having failed.
@end

## A value to fall back on

Most people hire a bike for one hour. You can give a parameter a **default value** with `=`. It's used when the call hands over nothing for it.

@see js With a value, and without
function rentalPrice(hours = 1) {
  return hours * 6;
}
console.log(rentalPrice(3));
console.log(rentalPrice());
== output
18
6
@end

@pic The default fills an empty place
<svg viewBox="0 0 460 154">
  <rect class="box" x="10" y="10" width="180" height="44" rx="8"/>
  <text class="code" x="100" y="38">rentalPrice(3)</text>
  <path class="open" d="M190 32H251"/>
  <path class="solid" d="M251 26l9 6-9 6z"/>
  <rect class="main" x="260" y="10" width="190" height="44" rx="8"/>
  <text class="code" x="355" y="38">hours = 3</text>
  <rect class="box" x="10" y="76" width="180" height="44" rx="8"/>
  <text class="code" x="100" y="104">rentalPrice()</text>
  <path class="open" d="M190 98H251"/>
  <path class="solid" d="M251 92l9 6-9 6z"/>
  <rect class="mark" x="260" y="76" width="190" height="44" rx="8"/>
  <text class="code" x="355" y="104">hours = 1</text>
  <text class="soft" x="355" y="142">the default</text>
</svg>
== alt
With rentalPrice(3), hours is 3. With rentalPrice() and nothing handed over, hours is 1, the default.
@end

@predict js Only one of the two parameters has a default
function greeting(name, shop = "Pedal Point") {
  return `${name}, welcome to ${shop}`;
}
console.log(greeting("Sana"));
console.log(greeting());
== options
Sana, welcome to Pedal Point\nundefined, welcome to Pedal Point
Sana, welcome to Pedal Point\n, welcome to Pedal Point
Sana, welcome to undefined\nundefined, welcome to Pedal Point
== output
Sana, welcome to Pedal Point
undefined, welcome to Pedal Point
== why
`shop` has a default, so it's filled in both times. `name` has none, so with nothing handed over it holds `undefined`. You get no error.
@end

## On your own

@flow One function asks another
== between Your line | bill | rideCost
== steps
1 > 2 bill("Sana", 3)
2 > 3 rideCost(3)
3 > 2 returns 18
2 > 1 returns "Sana pays 18"
1 . shows it
@end

@code js The whole bill
Write two functions.

`rideCost(hours)` returns 6 for each hour. With no hours given, it counts 1.

`bill(name, hours)` returns a line such as `Sana pays 18`. It uses `rideCost` for the number, and adds nothing to the screen.

Then show the bill for Sana, who rode for 3 hours.
== starter

== solution
function rideCost(hours = 1) {
  return hours * 6;
}
function bill(name, hours) {
  return `${name} pays ${rideCost(hours)}`;
}
console.log(bill("Sana", 3));
== tests
check("Sana's bill is shown once", out(), "Sana pays 18");
check("rideCost gives a number back", rideCost(4), 24);
check("no hours counts as 1", rideCost(), 6);
const before = out();
check("bill gives the line back", bill("Tomas", 2), "Tomas pays 12");
check("bill shows nothing by itself", out(), before);
== wrong
function rideCost(hours) {
  return hours * 6;
}
function bill(name, hours) {
  return `${name} pays ${rideCost(hours)}`;
}
console.log(bill("Sana", 3));
== wrong
function rideCost(hours = 1) {
  return hours * 6;
}
function bill(name, hours) {
  console.log(`${name} pays ${rideCost(hours)}`);
}
bill("Sana", 3);
== hint
Write `rideCost` first and try it with `console.log(rideCost(3));` before you write `bill`.
== hint
Inside `bill`, a template literal can hold a call: `${rideCost(hours)}`. Put `return` in front of the template literal.
== why
`bill` doesn't know the price per hour. It asks `rideCost`, so a new price is changed in one place.
@end

@deep Keep the value on the same line as return
This looks fine and gives back `undefined`:

```js
return
  hours * 6;
```

JavaScript adds a semicolon right after a `return` that ends its line. The sum below is never reached. Start the value on the same line as `return`.
@end

@ask
? Should a function show things or return them?
Return them, most of the time. A returned value can be shown, added up or compared. Showing is for the few places in a program whose job is to show.
? Can a function give back two values?
It gives back one. Later you'll meet ways of packing several into one.
? Do I have to store what comes back?
No. You can pass it straight on, as in `console.log(rentalPrice(2));`. If you neither store nor use it, it's thrown away.
@end

@card What's the difference between showing a value and returning it? :: <code>console.log</code> puts it on the screen. <code>return</code> hands it to the code that called, which can go on using it.
@card What does a call give you when the function has no <code>return</code>? :: <code>undefined</code>.
@card What happens to lines after a <code>return</code> that has run? :: They don't run. The function is over.
@card When is a parameter's default value used? :: When the call hands over nothing for it, or hands over <code>undefined</code>.
