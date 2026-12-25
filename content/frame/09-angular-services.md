---
title: Angular services and forms
goal: Share state through injected services, validate a form, and say when Angular redraws.
min: 16
needs: frame/angular-components, react/forms
---
@predict js What does this print?
class Basket {
  items = [];
  add(item) { this.items.push(item); }
}
const header = new Basket();
const menu = new Basket();
menu.add('soup');
console.log(header.items.length, menu.items.length);
== options
0 1
1 1
0 0
== output
0 1
== why
Each `new` makes its own basket, so the header never hears of the soup. Both need the **same** object, and somebody has to hand it to them.
@end

In Angular that somebody is **dependency injection**: you ask for a class with `inject()`, and Angular gives you the instance. A shared class of this kind is a **service**. Mark it `@Service()` and there's one for the whole app. You'll meet `@Injectable({ providedIn: 'root' })` in code written before Angular 22, and it does the same.

@web angular One basket for everyone
The header and the menu need the same basket. Move the items into `BasketService` and have both components inject it.
== file src/app.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-header',
  template: `<header>Basket: {{ items().length }}</header>`,
})
export class Header {
  items = signal<string[]>([]);
}

@Component({
  selector: 'app-menu',
  template: `<button (click)="add('soup')">Add soup</button>`,
})
export class Menu {
  items = signal<string[]>([]);
  add(item: string) { this.items.update((list) => [...list, item]); }
}

@Component({
  selector: 'app-root',
  imports: [Header, Menu],
  template: `<app-header /><app-menu />`,
})
export class App {}
== file src/basket.service.ts
import { Service, signal } from '@angular/core';

export class BasketService {}
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((e) => console.error(e));
== solve src/basket.service.ts
import { Service, signal } from '@angular/core';

@Service()
export class BasketService {
  private readonly list = signal<string[]>([]);
  readonly items = this.list.asReadonly();

  add(item: string) {
    this.list.update((l) => [...l, item]);
  }
}
== solve src/app.ts
import { Component, inject } from '@angular/core';
import { BasketService } from './basket.service';

@Component({
  selector: 'app-header',
  template: `<header>Basket: {{ basket.items().length }}</header>`,
})
export class Header {
  basket = inject(BasketService);
}

@Component({
  selector: 'app-menu',
  template: `<button (click)="basket.add('soup')">Add soup</button>`,
})
export class Menu {
  basket = inject(BasketService);
}

@Component({
  selector: 'app-root',
  imports: [Header, Menu],
  template: `<app-header /><app-menu />`,
})
export class App {}
== wrong src/app.ts | creating a new service in each component with new
import { Component } from '@angular/core';
import { BasketService } from './basket.service';

@Component({
  selector: 'app-header',
  template: `<header>Basket: {{ basket.items().length }}</header>`,
})
export class Header {
  basket = new BasketService();
}

@Component({
  selector: 'app-menu',
  template: `<button (click)="basket.add('soup')">Add soup</button>`,
})
export class Menu {
  basket = new BasketService();
}

@Component({
  selector: 'app-root',
  imports: [Header, Menu],
  template: `<app-header /><app-menu />`,
})
export class App {}
== tests
test('the basket starts empty', async () => {
  await screen.findByText('Basket: 0');
});
test('adding from the menu shows in the header', async () => {
  await screen.findByText('Basket: 0');
  await user.click(screen.getByRole('button', { name: 'Add soup' }));
  await user.click(screen.getByRole('button', { name: 'Add soup' }));
  await screen.findByText('Basket: 2');
});
== hint
Put `@Service()` above the class, and give it a signal and an `add` method.
== hint
In each component: `basket = inject(BasketService);`, with `inject` imported from `@angular/core`.
== why
`asReadonly` lets others read the list but not set it, so every change goes through `add`.
@end

## Angular redraws when it's told

Since version 21, new Angular apps are **zoneless**: nothing watches your timers and requests. Angular draws again after a template event, or when a signal the template read changes. Since 22, components also use the `OnPush` strategy by default, which skips a component nobody has marked.

@demo angular A clock that looks stuck
`plain` changes after half a second, and `live` a second later. Watch when each one reaches the screen.
== file src/app.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p id="plain">{{ plain }}</p>
    <p id="signal">{{ live() }}</p>
  `,
})
export class App {
  plain = 'waiting';
  live = signal('waiting');

  constructor() {
    setTimeout(() => {
      this.plain = 'arrived';
      console.log('plain is', this.plain);
    }, 500);
    setTimeout(() => this.live.set('arrived'), 1500);
  }
}
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((e) => console.error(e));
== tests
test('the plain field changes without reaching the screen until a signal does', async () => {
  await waitFor(() => expect($('#plain')).toHaveTextContent('waiting'));
  await waitFor(() => expect(logs()).toContain('plain is arrived'), { timeout: 1200 });
  await wait(100);
  await waitFor(() => expect($('#plain')).toHaveTextContent('waiting'));
  await waitFor(() => expect($('#signal')).toHaveTextContent('arrived'), { timeout: 2500 });
  await waitFor(() => expect($('#plain')).toHaveTextContent('arrived'));
});
== why
The plain field did change. Nothing told Angular. When the signal later causes a redraw, the template is read again and both show up, which makes this kind of bug look random. Keep anything the screen shows in signals.
@end

@quiz In a zoneless app, which change reaches the screen without anything else happening?
- A class field assigned after `await fetch(...)` | Nothing tells Angular the field changed.
+ A signal set after `await fetch(...)` | Right. The template read the signal, so Angular knows to redraw it.
- A plain array that a `setInterval` pushes into | Same problem: no signal and no template event.

@end

## Forms

Angular has several form styles. **Reactive forms** describe the form in the class and are common in existing apps. **Signal Forms**, stable since Angular 22, build the form on a signal:

```ts
import { form, FormField, required, email } from '@angular/forms/signals';

model = signal({ email: '' });
f = form(this.model, (p) => { required(p.email); email(p.email); });
// in the component: imports: [FormField]
// in the template: <input [formField]="f.email">
// and f.email().invalid() says whether it passes
```

That part doesn't run in this page. Reactive forms do.

@web angular A sign-up desk
Add an email field to the form. It's required and must look like an email. Keep **Join** disabled until the form is valid, and show **Welcome, the address** after joining.
== file src/app.ts
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form>
      <button>Join</button>
    </form>
  `,
})
export class App {}
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((e) => console.error(e));
== solve src/app.ts
import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="join()">
      <label>Email <input type="email" formControlName="email"></label>
      <button [disabled]="form.invalid">Join</button>
    </form>
    @if (joined()) {
      <p>Welcome, {{ joined() }}</p>
    }
  `,
})
export class App {
  form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
  });
  joined = signal('');

  join() {
    this.joined.set(this.form.controls.email.value);
  }
}
== wrong src/app.ts | requiring a value but not checking that it is an email
import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="join()">
      <label>Email <input type="email" formControlName="email"></label>
      <button [disabled]="form.invalid">Join</button>
    </form>
    @if (joined()) { <p>Welcome, {{ joined() }}</p> }
  `,
})
export class App {
  form = new FormGroup({ email: new FormControl('', { nonNullable: true, validators: [Validators.required] }) });
  joined = signal('');
  join() { this.joined.set(this.form.controls.email.value); }
}
== tests
test('Join starts disabled', async () => {
  await screen.findByLabelText('Email');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Join' })).toBeDisabled());
});
test('a half-typed address stays disabled', async () => {
  await user.type(await screen.findByLabelText('Email'), 'mira');
  await wait(30);
  await waitFor(() => expect(screen.getByRole('button', { name: 'Join' })).toBeDisabled());
});
test('a full address can join', async () => {
  await user.type(await screen.findByLabelText('Email'), 'mira@example.com');
  const button = screen.getByRole('button', { name: 'Join' });
  await waitFor(() => expect(button).toBeEnabled());
  await user.click(button);
  await screen.findByText('Welcome, mira@example.com');
});
== hint
Make a `FormGroup` in the class with one `FormControl` and two validators.
== hint
In the template: `[formGroup]="form"`, `formControlName="email"` and `(ngSubmit)="join()"`.
== hint
`[disabled]="form.invalid"` on the button, and a signal for who joined.
== why
Checking in the browser helps the person typing. The server must check again, because anyone can send it a request without your form.
@end

Two more things you'll meet. `HttpClient` makes requests and returns an **Observable**, a stream you subscribe to, and `httpResource` wraps a request as signals. The **router** takes a list of paths and components, shows the current one in `<router-outlet />` and links with `routerLink`.

@ask
? Why inject instead of importing an object from a file?
You can swap what's provided, for example a fake in a test, and give one part of the app its own instance with `providers`.
? Do I need to learn RxJS?
Signals cover much of everyday state now. Existing Angular code uses Observables heavily, so you should be able to read them.
? Do I need to turn zoneless on?
Not from version 21. Older apps run with Zone.js, which redraws after timers and requests, and moving them over is a task of its own.
@end

@card How does a component get a shared service? :: With `inject(TheService)`. A `@Service()` class has one instance for the app.
@card In a zoneless app, a plain field changes in `setTimeout`. Why is the screen stale? :: Nothing told Angular. A signal would.
