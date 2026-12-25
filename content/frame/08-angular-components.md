---
title: Angular components
goal: Build standalone Angular components with signals, inputs, outputs and template control flow.
min: 16
needs: frame/signals, react/lists, ts/shapes
---
An Angular component is a **TypeScript class** with a `@Component` label on top, called a decorator. The label gives its tag name (`selector`), its `template` and the other components it uses (`imports`). Components are standalone: each lists what it needs.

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
`total` is the signal itself, a function. The value is `total()`. React habits make this the most common first mistake, along with forgetting `this.` in the class.
@end

## Control flow in the template

Angular's templates have blocks of their own: `@if`, `@else`, `@for` and `@empty`. `@for` insists on `track`, which plays the part of React's `key`.

```ts
@for (job of jobs(); track job.id) {
  <li>{{ job.title }}</li>
} @empty {
  <li>Nothing to do</li>
}
```

Older code uses `*ngIf` and `*ngFor`. You'll read them, and new code doesn't need them.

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
A signal compares by identity, as React does. The same array, edited, looks unchanged.
@end

## Talking between components

A child declares `input()` for what comes in and `output()` for what goes out. The parent writes `[label]="..."` and `(picked)="..."`, and the event's value arrives as `$event`. `model()` is an input the child can also change, tied with `[(value)]`.

@web angular A rating row
Finish `Stars` so it takes a `label`, shows the current `value` and raises it with the **+** button. The parent already binds both.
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

@ask
? Where do styles go?
In the component's `styles` or a linked stylesheet. They apply to that component's template only, unless you ask otherwise.
? Why a class, when React uses functions?
It's Angular's design. The fields hold state, the methods handle events, and dependencies are asked for in the class, which is the next lesson.
? What happened to NgModules?
They grouped components and declared what they could use. Standalone components made them optional, and you'll meet them in older apps.
@end

@card How do you read and change an Angular signal? :: Read it by calling it, `count()`. Change it with `set` or `update`.
@card What must every `@for` block have? :: A `track` expression, which identifies each item as a React `key` does.
