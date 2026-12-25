---
title: "Angular: requests, streams and routes"
goal: Load data with all its states, read RxJS code and see how Angular moves between pages.
min: 30
needs: frame/angular-services
checkpoint: yes
---
A promise gives you one value, once. A search box produces many: a new one with every key. Angular code handles that second kind with **Observables**, from a library called RxJS, and you'll meet them in most existing Angular projects.

An Observable is a description of values that may arrive over time. You start it by calling `subscribe` with a function, and that function runs once per value.

@predict js A tiny Observable made by hand. What prints?
const ticket = (start) => ({ subscribe: start });

const numbers = ticket((next) => {
  console.log('producer runs');
  next(1);
  next(2);
});

console.log('made');
numbers.subscribe((n) => console.log('A got ' + n));
numbers.subscribe((n) => console.log('B got ' + n));
== options
producer runs\nmade\nA got 1\nB got 1\nA got 2\nB got 2
made\nproducer runs\nA got 1\nA got 2\nproducer runs\nB got 1\nB got 2
made\nproducer runs\nA got 1\nA got 2\nB got 1\nB got 2
== output
made
producer runs
A got 1
A got 2
producer runs
B got 1
B got 2
== why
Creating it runs nothing. Each `subscribe` runs the producer again, from the start, for that subscriber. This is called a **cold** Observable.
@end

@rule Observables
1. Nothing happens until something subscribes.
2. After that it can deliver any number of values, then either complete or fail with an error.
3. Each subscription to a cold Observable starts its own run.
4. `subscribe` returns a `Subscription`. Calling its `unsubscribe()` stops the values.
5. `source.pipe(a, b)` makes a new Observable in which each value passes through `a`, then `b`. These steps are **operators**.
@end

## Reading a pipe

`filter` drops values that fail a test, and `map` replaces each value with another. `debounceTime(300)` waits for 300 milliseconds of quiet and passes on only the latest value. `distinctUntilChanged()` drops a value equal to the one before it.

@fill js Keep searches of two letters or more, trimmed and in lower case. These are hand-made operators that work like RxJS ones.
== code
const map = (change) => (source) => ({ subscribe: (next) => source.subscribe((v) => next(change(v))) });
const filter = (test) => (source) => ({ subscribe: (next) => source.subscribe((v) => test(v) && next(v)) });
const typed = { subscribe: (next) => [' K', ' Ka ', 'KAY'].forEach(next) };

const searches = [[filter]](text => text.trim().length >= 2)(
  [[map]](text => text.toLowerCase())(typed)
);
searches.subscribe((text) => console.log(text.trim()));
== output
ka
kay
== why
The inner step runs first: `map` lowers each value, then `filter` drops `' k'`. In RxJS you'd write it left to right, as `typed.pipe(map(...), filter(...))`.
@end

A request is a promise, and `from(promise)` turns it into an Observable. When each keystroke starts a request, you have Observables inside an Observable. `switchMap` handles that: for each new value it **unsubscribes from the previous inner stream** and subscribes to the new one.

@walk text Three keystrokes through switchMap
The user types `k`, `ka`, `kay`. The answer for `ka` is slow.
== step
| row In flight: k
`k` arrives. `switchMap` calls your function and subscribes to the request it returns.
== step
| row In flight: ka
| row Ignored: k
`ka` arrives before `k` has answered. The `k` subscription is dropped, so its answer can't reach you.
== step
| row In flight: kay
| row Ignored: k | ka
The same again. Only the newest request is being listened to.
== step
| row In flight:
| row Shown: results for kay
`kay` answers, and the screen shows it.
== step
| ask: Now the slow answer for ka arrives. What does the screen show? :: results for kay | results for ka | both lists
| row Shown: results for kay
Nobody is listening to it. With `mergeMap`, which keeps all inner streams, `ka` would have overwritten `kay`.
@end

Dropping the subscription ignores the answer. It doesn't by itself cancel a promise, which carries on. Angular's own `HttpClient` returns Observables that do abort the request.

@why Why not promises everywhere
A promise can't be told "never mind", and it can't deliver a second value. Keys, clicks and live prices happen repeatedly, and newer ones often make older work pointless. Streams were built to express that. The cost is a lot of operators to learn, so Angular uses signals for values that only need to be current and leaves streams for timing and events.
@end

@web angular Search that can't go stale
The box should search as you type. Wait for 150 ms of quiet, and never let an older answer replace a newer one.
== file src/app.ts
import { Component, signal } from '@angular/core';
import { from, Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { search } from './api';

@Component({
  selector: 'app-root',
  template: `
    <label>Search <input #box (input)="typed(box.value)"></label>
    <ul>
      @for (name of results(); track name) { <li>{{ name }}</li> }
    </ul>
  `,
})
export class App {
  results = signal<string[]>([]);

  typed(text: string) {
    search(text).then((names) => this.results.set(names));
  }
}
== lock src/api.ts
const tours = ['Kayak caves', 'Kayak dawn', 'Kite school', 'Puffin walk'];

export function search(text: string): Promise<string[]> {
  console.log('search ' + text);
  const found = tours.filter((t) => t.toLowerCase().startsWith(text.toLowerCase()));
  const delay = text.length < 3 ? 600 : 50;
  return new Promise((done) => setTimeout(() => done(found), delay));
}
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((e) => console.error(e));
== solve src/app.ts
import { Component, signal } from '@angular/core';
import { from, Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { search } from './api';

@Component({
  selector: 'app-root',
  template: `
    <label>Search <input #box (input)="typed(box.value)"></label>
    <ul>
      @for (name of results(); track name) { <li>{{ name }}</li> }
    </ul>
  `,
})
export class App {
  results = signal<string[]>([]);
  private readonly texts = new Subject<string>();

  constructor() {
    this.texts
      .pipe(debounceTime(150), distinctUntilChanged(), switchMap((text) => from(search(text))))
      .subscribe((names) => this.results.set(names));
  }

  typed(text: string) {
    this.texts.next(text);
  }
}
== wrong src/app.ts | mergeMap keeps every request, so a slow old answer wins
import { Component, signal } from '@angular/core';
import { from, Subject, debounceTime, mergeMap } from 'rxjs';
import { search } from './api';

@Component({
  selector: 'app-root',
  template: `
    <label>Search <input #box (input)="typed(box.value)"></label>
    <ul>@for (name of results(); track name) { <li>{{ name }}</li> }</ul>
  `,
})
export class App {
  results = signal<string[]>([]);
  private readonly texts = new Subject<string>();
  constructor() {
    this.texts.pipe(debounceTime(150), mergeMap((t) => from(search(t)))).subscribe((n) => this.results.set(n));
  }
  typed(text: string) { this.texts.next(text); }
}
== tests
test('typing quickly searches once', async () => {
  await user.type(await screen.findByLabelText('Search'), 'kayak');
  await wait(400);
  expect(logs().filter((l) => l.startsWith('search '))).toEqual(['search kayak']);
});
test('a slow old answer does not replace a newer one', async () => {
  const box = await screen.findByLabelText('Search');
  await user.type(box, 'k');
  await wait(250);
  await user.type(box, 'ay');
  await wait(900);
  expect($$('li').map((li) => li.textContent.trim())).toEqual(['Kayak caves', 'Kayak dawn']);
});
== hint
A `Subject` is an Observable you push values into with `next`. Make one, and have `typed` push the text.
== hint
In the constructor: `this.texts.pipe(debounceTime(150), switchMap(...)).subscribe(...)`.
== why
The debounce saves requests, and `switchMap` keeps the order right. You need both: a pause in typing can still leave a slow request behind.
@end

## When the value only needs to be current

To load "the tours for the chosen area" you don't need operators. A **resource** takes a `params` function that reads signals, and a `loader` that fetches. It runs the loader again whenever the params change.

```ts
tours = resource({
  params: () => this.area(),
  loader: ({ params }) => loadTours(params),
});
```

@rule What a resource tells you
| Call | Gives |
|---|---|
| `isLoading()` | `true` while the loader is running |
| `error()` | the error from the last run, or `undefined` |
| `hasValue()` | whether there's a value to show |
| `value()` | the data. It throws if the resource failed, so check `error()` first |
| `reload()` | runs the loader again with the same params |
@end

A screen has to cover each state. Loading, failed, empty and full all look different to a person.

@web angular Every state of a request
Show **Loading...** while the tours load, **Could not load** with a **Retry** button if it fails, **No tours here** for an empty list, and the list otherwise. The south area fails the first time.
== file src/app.ts
import { Component, resource, signal } from '@angular/core';
import { loadTours } from './api';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="area.set('north')">North</button>
    <button (click)="area.set('south')">South</button>
    <button (click)="area.set('east')">East</button>
  `,
})
export class App {
  area = signal('north');
}
== lock src/api.ts
let southTries = 0;

export async function loadTours(area: string): Promise<string[]> {
  await new Promise((done) => setTimeout(done, 200));
  if (area === 'south' && ++southTries === 1) throw new Error('network');
  return { north: ['Sea caves'], south: ['Estuary dawn'], east: [] }[area] as string[];
}
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((e) => console.error(e));
== solve src/app.ts
import { Component, resource, signal } from '@angular/core';
import { loadTours } from './api';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="area.set('north')">North</button>
    <button (click)="area.set('south')">South</button>
    <button (click)="area.set('east')">East</button>

    @if (tours.isLoading()) {
      <p>Loading...</p>
    } @else if (tours.error()) {
      <p>Could not load</p>
      <button (click)="tours.reload()">Retry</button>
    } @else {
      <ul>
        @for (tour of tours.value(); track tour) { <li>{{ tour }}</li> }
        @empty { <li>No tours here</li> }
      </ul>
    }
  `,
})
export class App {
  area = signal('north');
  tours = resource({
    params: () => this.area(),
    loader: ({ params }) => loadTours(params),
  });
}
== wrong src/app.ts | showing only loading and data, so a failure leaves nothing useful
import { Component, resource, signal } from '@angular/core';
import { loadTours } from './api';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="area.set('north')">North</button>
    <button (click)="area.set('south')">South</button>
    <button (click)="area.set('east')">East</button>
    @if (tours.isLoading()) { <p>Loading...</p> }
    @if (tours.hasValue()) {
      <ul>@for (tour of tours.value(); track tour) { <li>{{ tour }}</li> } @empty { <li>No tours here</li> }</ul>
    }
  `,
})
export class App {
  area = signal('north');
  tours = resource({ params: () => this.area(), loader: ({ params }) => loadTours(params) });
}
== tests
test('the north tours show, and a new area says it is loading', async () => {
  await screen.findByText('Sea caves');
  await user.click(screen.getByRole('button', { name: 'East' }));
  await screen.findByText('Loading...');
});
test('a failure can be retried', async () => {
  await screen.findByText('Sea caves');
  await user.click(screen.getByRole('button', { name: 'South' }));
  await screen.findByText('Could not load');
  await user.click(screen.getByRole('button', { name: 'Retry' }));
  await screen.findByText('Estuary dawn');
});
test('an empty area says so', async () => {
  await screen.findByText('Sea caves');
  await user.click(screen.getByRole('button', { name: 'East' }));
  await screen.findByText('No tours here');
});
== hint
Declare the resource as a field, with `params` reading `this.area()`.
== hint
In the template: `@if (tours.isLoading())`, `@else if (tours.error())`, `@else`, and `@empty` inside the `@for`.
== why
The resource also drops the older load when the area changes, so you get the `switchMap` behaviour without writing it.
@end

## Stopping what you started

A subscription outlives its component unless someone ends it. A timer keeps ticking and holds the destroyed component in memory, which is a **leak**. In your own projects, put `takeUntilDestroyed()` from `@angular/core/rxjs-interop` in the pipe. The same package has `toSignal(stream)`, which subscribes, gives you the latest value as a signal and unsubscribes for you. This preview doesn't include that package, so here you use `DestroyRef`, an object you `inject` that runs a function when the component goes away.

@web angular A leak and a stale price
Two bugs. The ticker keeps logging after you close the panel. And choosing the **slow** tour, then the **fast** one, ends up showing the slow tour's price.
== file src/app.ts
import { Component, signal } from '@angular/core';
import { Prices } from './prices';

@Component({
  selector: 'app-root',
  imports: [Prices],
  template: `
    <button (click)="open.set(!open())">Toggle panel</button>
    @if (open()) { <app-prices /> }
  `,
})
export class App {
  open = signal(true);
}
== file src/prices.ts
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { from, interval, Subject, mergeMap } from 'rxjs';
import { priceOf } from './api';

@Component({
  selector: 'app-prices',
  template: `
    <button (click)="choose('slow')">Slow tour</button>
    <button (click)="choose('fast')">Fast tour</button>
    <p>{{ price() }}</p>
  `,
})
export class Prices {
  price = signal('');
  private readonly chosen = new Subject<string>();

  constructor() {
    interval(100).subscribe(() => console.log('tick'));
    this.chosen.pipe(mergeMap((id) => from(priceOf(id)))).subscribe((p) => this.price.set(p));
  }

  choose(id: string) {
    this.chosen.next(id);
  }
}
== lock src/api.ts
export function priceOf(id: string): Promise<string> {
  const delay = id === 'slow' ? 500 : 50;
  return new Promise((done) => setTimeout(() => done(id === 'slow' ? '€90' : '€45'), delay));
}
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((e) => console.error(e));
== solve src/prices.ts
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { from, interval, Subject, switchMap } from 'rxjs';
import { priceOf } from './api';

@Component({
  selector: 'app-prices',
  template: `
    <button (click)="choose('slow')">Slow tour</button>
    <button (click)="choose('fast')">Fast tour</button>
    <p>{{ price() }}</p>
  `,
})
export class Prices {
  price = signal('');
  private readonly chosen = new Subject<string>();

  constructor() {
    const ticks = interval(100).subscribe(() => console.log('tick'));
    inject(DestroyRef).onDestroy(() => ticks.unsubscribe());
    this.chosen.pipe(switchMap((id) => from(priceOf(id)))).subscribe((p) => this.price.set(p));
  }

  choose(id: string) {
    this.chosen.next(id);
  }
}
== wrong src/prices.ts | fixing the price order but leaving the timer running
import { Component, signal } from '@angular/core';
import { from, interval, Subject, switchMap } from 'rxjs';
import { priceOf } from './api';

@Component({
  selector: 'app-prices',
  template: `
    <button (click)="choose('slow')">Slow tour</button>
    <button (click)="choose('fast')">Fast tour</button>
    <p>{{ price() }}</p>
  `,
})
export class Prices {
  price = signal('');
  private readonly chosen = new Subject<string>();
  constructor() {
    interval(100).subscribe(() => console.log('tick'));
    this.chosen.pipe(switchMap((id) => from(priceOf(id)))).subscribe((p) => this.price.set(p));
  }
  choose(id: string) { this.chosen.next(id); }
}
== tests
test('the last tour chosen wins', async () => {
  await user.click(await screen.findByRole('button', { name: 'Slow tour' }));
  await user.click(screen.getByRole('button', { name: 'Fast tour' }));
  await wait(800);
  expect(document.body).toHaveTextContent('€45');
});
test('closing the panel stops the ticking', async () => {
  await screen.findByRole('button', { name: 'Slow tour' });
  await user.click(screen.getByRole('button', { name: 'Toggle panel' }));
  await wait(150);
  const count = logs().filter((l) => l === 'tick').length;
  await wait(400);
  expect(logs().filter((l) => l === 'tick').length).toBe(count);
});
== hint
Keep what `subscribe` returns, and unsubscribe it in `inject(DestroyRef).onDestroy(...)`.
== hint
For the price, which operator drops the older inner stream?
== why
Ask two things of every subscription: when does it end, and what happens if a newer value arrives first.
@end

## Requests and routes in a real app

This preview has no `HttpClient` or router, so read these and try them on your machine. `inject(HttpClient).get<Tour[]>('/api/tours')` returns a cold Observable: no request is sent until you subscribe, and two subscribers send two. An **interceptor** is a function every `HttpClient` request passes through, registered with `provideHttpClient(withInterceptors([...]))`, for jobs such as adding a header.

```ts
export const routes: Routes = [
  { path: '', component: Home },
  { path: 'tours/:id', component: TourPage },
  { path: 'account', component: Account, canActivate: [signedIn] },
];
// template: <a routerLink="/tours/2">Dawn</a>  <router-outlet />
```

`router-outlet` is where the component for the current address appears, and `routerLink` moves there without reloading. A component reads `:id` from the `ActivatedRoute` service, or as an input if the router is set up with `withComponentInputBinding()`. A **guard** such as `signedIn` returns whether the visitor may go there.

@quiz A route has a guard that only lets admins open `/admin`. Is the admin data safe?
- Yes, others can't reach the page | The guard runs in the visitor's browser, where they control the code.
+ No, the server must check each request | Right. Anyone can call the API without your app. A guard only spares honest visitors a dead end.
- Yes, if an interceptor adds a token | Adding a token helps the server check. The safety comes from the server doing that check.
@end

@ask
? Signals or RxJS for new code?
Signals and `resource` for current values. RxJS when timing matters: debouncing, combining events, sockets.
? Why did my HTTP call never happen?
Most likely nothing subscribed. Subscribe, use `toSignal`, or use `httpResource`, a resource that makes the request itself.
@end

@card What makes an Observable start? :: Subscribing to it.
@card Which operator fits a search box, and why? :: <code>switchMap</code>. It drops the older request's stream when a newer value arrives.
@card What must happen to a subscription that never completes, when its component is destroyed? :: It must be unsubscribed.
