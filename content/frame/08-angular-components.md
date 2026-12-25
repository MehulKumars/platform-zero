---
title: Angular components
goal: Build standalone Angular components with signals, inputs, outputs and template blocks.
min: 30
needs: frame/signals, react/lists, ts/shapes
---
A React component is a function. An Angular component is a **class**, so start with what a class does.

@predict ts What does this print?
class Counter {
  count = 0;

  add() {
    this.count = this.count + 1;
  }
}

const door = new Counter();
const gate = new Counter();
door.add();
door.add();
gate.add();
console.log(door.count, gate.count);
== options
2 1
3 3
1 1
== output
2 1
== why
A class is a recipe for objects, and `new` makes one. Each object gets its own `count`. Inside `add`, `this` is whichever object you called it on, the one before the dot.
== step 9 10
`new Counter()` makes two separate objects, both with `count` at 0.
== step 11 12
Both calls are on `door`, so `this` is `door`. Its count goes to 2.
== step 13
Here `this` is the other object. Its count goes to 1.
@end

A value stored on the object, like `count`, is a **field**. A function that belongs to it, like `add`, is a **method**. Inside a method you reach the object's own fields through `this`. Writing `count` alone would look for an ordinary variable called `count`, and there isn't one.

To turn a class into a component, Angular needs to know its tag name and what to draw. You say so with a **decorator**: a function call starting with `@`, written just above the class, that attaches information to it.

```ts
@Component({
  selector: 'app-badge',        // used as <app-badge />
  template: `<p>{{ name }}</p>`, // what to draw
})
export class Badge {
  name = 'Visitor';
}
```

Angular creates the object for you, one for each tag on the page. These components are **standalone**: each lists in `imports` the other components its template uses.

@demo angular Gym class places
Book a place. Look at where the template calls `()`.
== file src/app.ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <h1>{{ name }}</h1>
    <p>{{ left() }} places left</p>
    <button (click)="book()" [disabled]="left() === 0">Book</button>
  `,
})
export class App {
  name = 'Spin class';
  booked = signal(0);
  left = computed(() => 3 - this.booked());

  book() {
    this.booked.update((n) => n + 1);
  }
}
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((e) => console.error(e));
== tests
test('the places go down to zero', async () => {
  await screen.findByText('3 places left');
  const button = screen.getByRole('button');
  await user.click(button);
  await user.click(button);
  await user.click(button);
  await screen.findByText('0 places left');
  await waitFor(() => expect(button).toBeDisabled());
});
== why
`(click)` listens to an event, `[disabled]` sets a property and `{{ }}` prints. A signal is read by **calling** it, and changed with `set` or `update`.
@end

@rule What a template can say
| You write | Direction | Meaning |
|---|---|---|
| `{{ expression }}` | class to page | print the value |
| `[disabled]="expression"` | class to page | set a property of the element or component |
| `(click)="statement"` | page to class | run this when the event happens; `$event` holds what it sent |
| `[(value)]="draft"` | both | keep the two equal |

Inside a template you name fields and methods without `this.`. A signal is read by calling it, `left()`.
@end

A template may look like an ordinary string, but Angular's compiler reads what's inside, so it knows which element depends on which expression, and with TypeScript it can report a misspelled field before the app runs.

@walk ts One press of Book
== code
template: `
  <p>{{ left() }} places left</p>
  <button (click)="book()">Book</button>
`
booked = signal(0);
left = computed(() => 3 - this.booked());
book() { this.booked.update((n) => n + 1); }
== step 3
| booked = 0
| page = 3 places left
You press the button. The `(click)` binding calls `book()` on the component.
== step 7
| booked = 1
`update` hands the current value, 0, to your function and stores what comes back.
== step 6
| left = out of date
| ask: Has the text on the page changed yet? :: No, Angular hasn't checked the template yet | Yes, update writes to the page | Yes, computed writes to the page
The signal tells whatever read it. `left` is marked out of date, and so is the view, because its template read `left()`. Angular **schedules** a check, meaning it will run it very shortly.
== step 2
| left = 2
| page = 2 places left
The check runs. Reading `left()` works it out again, Angular sees the text differs from last time and writes that one piece.
@end

@quiz In a component class, someone writes `left = computed(() => 3 - booked());`. `booked` is a field of the same class. What's wrong?
- Nothing, fields are in scope inside their own class | That's true in some languages. In JavaScript a field is only reachable through an object.
+ It needs `this.booked()` | Right. `booked` alone is looked up as an ordinary variable, and there isn't one. TypeScript reports it, and the `this.` rule applies in methods and in field values alike.
- `computed` can't read other fields | It can, and that's its usual job.

@end

@rule Signals in Angular
1. `count = signal(0)` makes one. Read with `count()`.
2. `count.set(5)` replaces the value. `count.update((n) => n + 1)` works it out from the old one.
3. If the new value is the same as the old by `Object.is`, nothing happens. For arrays and objects that means the very same one, whatever is inside.
4. `computed(fn)` is **lazy** (runs when read), **memoised** (remembers its answer until something it read changes) and **dynamic** (depends only on what it read the last time).
@end

@spot ts The page prints something odd where the total belongs. Which line?
== code
@Component({
  selector: 'app-root',
  template: `
    <p>Total: {{ total }}</p> //!!
    <button (click)="add()">Add</button>
  `,
})
export class App {
  items = signal(1);
  total = computed(() => this.items() * 4);  ~~ A computed reads other signals by calling them, as here.
  add() { this.items.update((n) => n + 1); }  ~~ `update` receives the current value and returns the next.
}
== why
`total` is the signal itself, which is a function, so the page prints a description of it. The value is `total()`. The signal's name without brackets is the object you pass around, and calling it gives what's inside.
@end

@predict ts A model of computed. What does it print?
type Cell = { value: any; version: number };
let reading: Cell[] | null = null;

function signal(value: any) {
  const cell = { value, version: 0 };
  const get = () => { reading?.push(cell); return cell.value; };
  get.set = (next: any) => {
    if (!Object.is(next, cell.value)) { cell.value = next; cell.version++; }
  };
  return get;
}
function computed(fn: () => any) {
  let seen: [Cell, number][] | null = null, value: any;
  return () => {
    if (!seen || seen.some(([cell, v]) => cell.version !== v)) {
      reading = [];
      value = fn();
      seen = reading.map((cell) => [cell, cell.version]);
      reading = null;
    }
    return value;
  };
}

const express = signal(false);
const weight = signal(2);
const price = computed(() => {
  console.log('working out');
  return express() ? weight() * 5 : 4;
});
console.log('ready');
console.log(price());
weight.set(3);
console.log(price());
express.set(true);
console.log(price());
console.log(price());
== output
ready
working out
4
4
working out
15
15
== why
Nothing is worked out until the first read, so `ready` comes first. With `express` false, `weight` is never read, so changing it costs nothing. Once `express` changes, the next read works it out again, using the weight of 3, and the read after that reuses the answer.
== step 27 28 29 30
Creating a computed runs nothing.
== step 32
The first read runs the function. It reads only `express`.
== step 33 34
`weight` isn't in the list, so the answer 4 is reused without running anything.
== step 35 36
`express` has a new version, so the function runs and now reads both.
== step 37
Nothing changed since, so 15 comes straight from memory.
@end

## Blocks in the template

Logic in a template uses blocks that start with `@`.

@rule @if, @for and @switch
1. `@if (cond) { } @else if (other) { } @else { }`. Write `@if (winner(); as w)` to keep the value under the name `w` inside the block.
2. `@for (item of items(); track item.id) { } @empty { }` works on arrays and other iterables. `track` is **required** and says which item is which, as React's `key` does.
3. Inside `@for` you have `$index` (from 0), `$count`, `$first` and `$last`.
4. `@switch (state()) { @case ('done') { } @default { } }` compares with `===`. There's no fallthrough, so no `break`. Two `@case` lines in a row can share one block.
@end

Older code uses `*ngIf` and `*ngFor` on elements for the same jobs.

@quiz A to-do list is drawn with `track $index`, and each row has a text box for a note. You type a note on the first row, then delete the first task. What happens to the note?
- It's deleted with its task | Angular is matching rows by position, so it doesn't know which task left.
+ It now sits beside the second task | Right. The first position still exists, so its row and box are kept and given the next task's text. The last row is what gets removed.
- All the boxes are cleared | Rows that stay at a position are reused, not rebuilt.

@end

Use `$index` only for a list where no item ever moves or is removed. Otherwise track an id.

@web angular A delivery list
Show one row per parcel, each with a **Delivered** button that removes it. When none are left, show **All delivered**. The heading counts what's left.
== file src/app.ts
import { Component, signal } from '@angular/core';

interface Parcel { id: number; street: string; }

@Component({
  selector: 'app-root',
  template: `
    <h1>Parcels</h1>
    <ul></ul>
  `,
})
export class App {
  parcels = signal<Parcel[]>([
    { id: 1, street: 'Elm Road' },
    { id: 2, street: 'Quay Street' },
  ]);
}
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((e) => console.error(e));
== solve src/app.ts
import { Component, computed, signal } from '@angular/core';

interface Parcel { id: number; street: string; }

@Component({
  selector: 'app-root',
  template: `
    <h1>{{ left() }} parcels</h1>
    <ul>
      @for (p of parcels(); track p.id) {
        <li>{{ p.street }} <button (click)="deliver(p.id)">Delivered</button></li>
      }
    </ul>
    @if (left() === 0) {
      <p>All delivered</p>
    }
  `,
})
export class App {
  parcels = signal<Parcel[]>([
    { id: 1, street: 'Elm Road' },
    { id: 2, street: 'Quay Street' },
  ]);
  left = computed(() => this.parcels().length);

  deliver(id: number) {
    this.parcels.update((list) => list.filter((p) => p.id !== id));
  }
}
== wrong src/app.ts | changing the array in place, so the signal is never told
import { Component, computed, signal } from '@angular/core';

interface Parcel { id: number; street: string; }

@Component({
  selector: 'app-root',
  template: `
    <h1>{{ left() }} parcels</h1>
    <ul>
      @for (p of parcels(); track p.id) {
        <li>{{ p.street }} <button (click)="deliver(p.id)">Delivered</button></li>
      }
    </ul>
    @if (left() === 0) {
      <p>All delivered</p>
    }
  `,
})
export class App {
  parcels = signal<Parcel[]>([
    { id: 1, street: 'Elm Road' },
    { id: 2, street: 'Quay Street' },
  ]);
  left = computed(() => this.parcels().length);

  deliver(id: number) {
    const list = this.parcels();
    list.splice(list.findIndex((p) => p.id === id), 1);
    this.parcels.set(list);
  }
}
== tests
test('one row for each parcel, and the count', async () => {
  await waitFor(() => expect($('h1')).toHaveTextContent(/\b2\b/));
  expect($$('li')).toHaveLength(2);
});
test('Delivered removes that parcel', async () => {
  await waitFor(() => expect($('h1')).toHaveTextContent(/\b2\b/));
  await user.click(within($$('li')[0]).getByRole('button', { name: 'Delivered' }));
  await waitFor(() => expect($('h1')).toHaveTextContent(/\b1\b/));
  expect($$('li')).toHaveLength(1);
  expect($('li')).toHaveTextContent('Quay Street');
});
test('the last delivery shows All delivered', async () => {
  await waitFor(() => expect($('h1')).toHaveTextContent(/\b2\b/));
  await user.click(screen.getAllByRole('button', { name: 'Delivered' })[0]);
  await waitFor(() => expect($('h1')).toHaveTextContent(/\b1\b/));
  await user.click(screen.getByRole('button', { name: 'Delivered' }));
  await screen.findByText('All delivered');
});
== hint
`@for (p of parcels(); track p.id) { <li>...</li> }` inside the list.
== hint
Make `left = computed(() => this.parcels().length)`, and print `{{ left() }} parcels`.
== hint
Give the signal a **new** array: `update((list) => list.filter(...))`.
== why
A signal compares the old and new value with `Object.is`. The same array, edited, counts as unchanged, so `computed` keeps its old answer. `filter` makes a new array.
@end

A version that edits the array in place behaves strangely: the parcel's row disappears and the number doesn't move. Here it is, so you can watch it.

@demo angular Half a screen updates
Press **Ship one** and compare the heading with the list.
== file src/app.ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <h1>{{ count() }} boxes</h1>
    <ul>
      @for (box of boxes(); track box) {
        <li>{{ box }}</li>
      }
    </ul>
    <button (click)="ship()">Ship one</button>
  `,
})
export class App {
  boxes = signal(['Lamps', 'Books', 'Cups']);
  count = computed(() => this.boxes().length);

  ship() {
    const list = this.boxes();
    list.pop();
    this.boxes.set(list);
  }
}
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((e) => console.error(e));
== tests
test('the row goes and the count stays', async () => {
  await screen.findByText('3 boxes');
  await user.click(screen.getByRole('button'));
  await waitFor(() => expect($$('li')).toHaveLength(2));
  expect($('h1')).toHaveTextContent('3 boxes');
});
== why
The click itself makes Angular check the template, and `@for` looks through the array again and finds two items. `count` was never told anything, because `set` got the same array, so it hands out its remembered 3. To fix it, change `ship` to `this.boxes.update((l) => l.slice(0, -1))`.
@end

## Passing values in and out

A child component declares what it accepts and what it announces, as fields.

| In the child | In the parent | Use |
|---|---|---|
| `name = input('')` | `[name]="value"` | data coming in, read with `name()` |
| `name = input.required<string>()` | the same, and leaving it out is a build error | data with no sensible default |
| `picked = output<number>()` then `this.picked.emit(7)` | `(picked)="choose($event)"` | news going out |
| `value = model(0)` | `[(value)]="food"` | a value the child may change too |

An `input` is read-only inside the child. With `[(value)]` you hand over the parent's signal itself, `food`, with no brackets after it.

@web angular A rating row
Finish `Stars` so it takes a `label`, shows the current `value` and raises it with the **+** button, up to 5. The parent already binds both.
== file src/stars.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-stars',
  template: `<p><button>+</button></p>`,
})
export class Stars {}
== lock src/app.ts
import { Component, signal } from '@angular/core';
import { Stars } from './stars';

@Component({
  selector: 'app-root',
  imports: [Stars],
  template: `
    <app-stars label="Food" [(value)]="food" />
    <p>The parent sees {{ food() }}</p>
  `,
})
export class App {
  food = signal(3);
}
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((e) => console.error(e));
== solve src/stars.ts
import { Component, input, model } from '@angular/core';

@Component({
  selector: 'app-stars',
  template: `
    <p>
      {{ label() }}: {{ value() }}
      <button (click)="more()">+</button>
    </p>
  `,
})
export class Stars {
  label = input.required<string>();
  value = model(0);

  more() {
    this.value.update((n) => Math.min(5, n + 1));
  }
}
== wrong src/stars.ts | keeping the value in the child's own signal, so the parent never hears
import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-stars',
  template: `<p>{{ label() }}: {{ value() }} <button (click)="more()">+</button></p>`,
})
export class Stars {
  label = input.required<string>();
  value = signal(3);
  more() { this.value.update((n) => Math.min(5, n + 1)); }
}
== tests
test('the child shows its label and the value', async () => {
  await waitFor(() => expect($('app-stars')).toHaveTextContent(/Food\D*3/));
});
test('+ changes the child and the parent', async () => {
  await waitFor(() => expect($('app-stars')).toHaveTextContent(/Food\D*3/));
  await user.click(screen.getByRole('button', { name: '+' }));
  await waitFor(() => expect($('app-stars')).toHaveTextContent(/Food\D*4/));
  await screen.findByText('The parent sees 4');
});
test('the value stops at 5', async () => {
  await waitFor(() => expect($('app-stars')).toHaveTextContent(/Food\D*3/));
  const plus = screen.getByRole('button', { name: '+' });
  await user.click(plus);
  await user.click(plus);
  await user.click(plus);
  await screen.findByText('The parent sees 5');
});
== hint
Import `input` and `model` from `@angular/core`.
== hint
`label = input.required<string>();` and `value = model(0);`, both read by calling them.
== why
`[(value)]="food"` is short for an input named `value` plus an output named `valueChange`. You pass the signal `food` itself, without calling it.
@end

@sort The same job in React and Angular. Which Angular tool does it?
== buckets
input()
output()
computed()
== items
1 A `title` prop | Data coming down from the parent.
2 An `onClose` callback prop | News going up from the child.
3 A total worked out while drawing | A value derived from other values.
1 An `items` array the child only reads | It comes from the parent.
2 Calling `onPick(id)` when a row is clicked | The child announces, and the parent decides.
3 `useMemo` around a filtered list | `computed` remembers until what it read changes.
== why
The design questions haven't changed: who owns the data, and who needs to hear about it.
@end

## State that resets

Sometimes a value should be editable and still start over when something else changes. A quantity box should go back to 1 when you pick another product. `computed` can't be set, and a plain `signal` never resets. `linkedSignal` does both:

```ts
quantity = linkedSignal(() => {
  this.product();   // read it, so a new product resets the quantity
  return 1;
});
```

It works itself out from what it reads, like `computed`, and you can also `set` and `update` it. Your value stays until one of those things changes.

@why Why not copy it in an effect
You could keep a plain signal and have an effect overwrite it whenever the product changes. For a moment the screen could then show the new product with the old quantity, and the link would be hidden in a second place. `linkedSignal` states the rule where the value is declared.
@end

@web angular A recipe book
The page lists recipes and shows one of them. The first is selected at the start. `app.ts` needs a button per recipe, named after it, and passes the chosen one to `<app-recipe [recipe]="..." />`.

The child shows the name as a heading, **Serves: N**, buttons **More** and **Fewer** (never below 1), and **Rice: X g**, where each person gets `rice` grams. Picking another recipe starts from that recipe's own `serves`.
== file src/app.ts
import { Component, signal } from '@angular/core';
import { RecipeView } from './recipe';

export interface Recipe { id: number; name: string; serves: number; rice: number; }

@Component({
  selector: 'app-root',
  imports: [RecipeView],
  template: `<app-recipe />`,
})
export class App {
  recipes: Recipe[] = [
    { id: 1, name: 'Risotto', serves: 4, rice: 80 },
    { id: 2, name: 'Rice pudding', serves: 6, rice: 30 },
  ];
}
== file src/recipe.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-recipe',
  template: ``,
})
export class RecipeView {}
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((e) => console.error(e));
== solve src/app.ts
import { Component, signal } from '@angular/core';
import { RecipeView } from './recipe';

export interface Recipe { id: number; name: string; serves: number; rice: number; }

@Component({
  selector: 'app-root',
  imports: [RecipeView],
  template: `
    @for (r of recipes; track r.id) {
      <button (click)="selected.set(r)">{{ r.name }}</button>
    }
    <app-recipe [recipe]="selected()" />
  `,
})
export class App {
  recipes: Recipe[] = [
    { id: 1, name: 'Risotto', serves: 4, rice: 80 },
    { id: 2, name: 'Rice pudding', serves: 6, rice: 30 },
  ];
  selected = signal(this.recipes[0]);
}
== solve src/recipe.ts
import { Component, computed, input, linkedSignal } from '@angular/core';
import type { Recipe } from './app';

@Component({
  selector: 'app-recipe',
  template: `
    <h2>{{ recipe().name }}</h2>
    <p>Serves: {{ serves() }}</p>
    <button (click)="change(-1)">Fewer</button>
    <button (click)="change(1)">More</button>
    <p>Rice: {{ grams() }} g</p>
  `,
})
export class RecipeView {
  recipe = input.required<Recipe>();
  serves = linkedSignal(() => this.recipe().serves);
  grams = computed(() => this.serves() * this.recipe().rice);

  change(by: number) {
    this.serves.update((n) => Math.max(1, n + by));
  }
}
== wrong src/recipe.ts | a plain signal, which never resets when the recipe changes
import { Component, computed, input, signal } from '@angular/core';
import type { Recipe } from './app';

@Component({
  selector: 'app-recipe',
  template: `
    <h2>{{ recipe().name }}</h2>
    <p>Serves: {{ serves() }}</p>
    <button (click)="change(-1)">Fewer</button>
    <button (click)="change(1)">More</button>
    <p>Rice: {{ grams() }} g</p>
  `,
})
export class RecipeView {
  recipe = input.required<Recipe>();
  serves = signal(4);
  grams = computed(() => this.serves() * this.recipe().rice);
  change(by: number) { this.serves.update((n) => Math.max(1, n + by)); }
}
== wrong src/recipe.ts | keeping the difference from the default, which carries over to the next recipe
import { Component, computed, input, signal } from '@angular/core';
import type { Recipe } from './app';

@Component({
  selector: 'app-recipe',
  template: `
    <h2>{{ recipe().name }}</h2>
    <p>Serves: {{ serves() }}</p>
    <button (click)="change(-1)">Fewer</button>
    <button (click)="change(1)">More</button>
    <p>Rice: {{ grams() }} g</p>
  `,
})
export class RecipeView {
  recipe = input.required<Recipe>();
  extra = signal(0);
  serves = computed(() => Math.max(1, this.recipe().serves + this.extra()));
  grams = computed(() => this.serves() * this.recipe().rice);
  change(by: number) { this.extra.update((n) => n + by); }
}
== tests
const click = (name) => user.click(screen.getByRole('button', { name }));
const shows = (text) => waitFor(() => expect($('app-recipe')).toHaveTextContent(text));
test('the first recipe is shown with its amounts', async () => {
  await screen.findByRole('heading', { name: 'Risotto' });
  await shows('Serves: 4');
  await shows('Rice: 320 g');
});
test('More and Fewer change the rice too', async () => {
  await screen.findByRole('heading', { name: 'Risotto' });
  await click('More');
  await shows('Serves: 5');
  await shows('Rice: 400 g');
  await click('Fewer');
  await click('Fewer');
  await shows('Serves: 3');
});
test('Fewer stops at 1', async () => {
  await screen.findByRole('heading', { name: 'Risotto' });
  for (let i = 0; i < 5; i++) await click('Fewer');
  await click('More');
  await shows('Serves: 2');
});
test('another recipe starts from its own number', async () => {
  await screen.findByRole('heading', { name: 'Risotto' });
  await click('More');
  await click('Rice pudding');
  await shows('Serves: 6');
  await shows('Rice: 180 g');
  await click('Risotto');
  await shows('Serves: 4');
});
== hint
In `App`, keep the chosen recipe in a signal, and set it from each button.
== hint
In the child: `recipe = input.required<Recipe>()`, and the rice is a `computed`.
== hint
`serves = linkedSignal(() => this.recipe().serves);` resets whenever a different recipe arrives.
== why
The parent owns which recipe is chosen. The child owns how many you're cooking for, and that fact has a rule for starting over. The grams are worked out, so they can't disagree with it.
@end

@ask
? Why a class, when React uses functions?
It's Angular's design. Fields hold state, methods handle events, and shared helpers are requested in the class, which is the next lesson.
? Where do styles go?
In the component's `styles` or `styleUrl`. They apply to that component's template only, unless you ask otherwise.
? What happened to NgModules?
They grouped components and declared what each could use. Standalone components made them optional, and you'll meet them in older apps.
@end

@card How do you read and change an Angular signal? :: Read it by calling it, <code>count()</code>. Change it with <code>set</code> or <code>update</code>.
@card When does setting a signal do nothing? :: When the new value is the old one by <code>Object.is</code>, such as the same array after mutating it.
@card What must every <code>@for</code> block have? :: A <code>track</code> expression, which identifies each item as a React <code>key</code> does.
@card What is <code>linkedSignal</code> for? :: A value you can set that starts over when something it was worked out from changes.
