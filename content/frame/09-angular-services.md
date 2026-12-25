---
title: Angular services and forms
goal: Share state through injected services, say when Angular redraws, and validate a form.
min: 30
needs: frame/angular-components, react/forms
---
Two components need one basket. First, what goes wrong when each makes its own.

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

In Angular that somebody is **dependency injection**. A component says which class it depends on, and Angular hands it an object of that class. You ask with `inject(BasketService)`, and you never write `new`.

A shared class of this kind is a **service**. Mark it with the `@Service()` decorator and there's one for the whole app. Code written before Angular 22 says `@Injectable({ providedIn: 'root' })`, which does the same.

@rule Asking for a service
1. Call `inject(TheClass)` while the object is being built: as a field's starting value, or in the `constructor`, the special method that runs when `new` makes the object. A few places Angular calls for you, such as route guards, work too.
2. Calling it later, in a click handler or after an `await`, throws an error.
3. `@Service()` gives the whole app one shared object, made the first time somebody asks.
@end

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
Both components ask for the same class, neither provides its own, so both reach the app-wide object.
@end

Inside the service, `private` stops other classes touching the writable signal, and `asReadonly()` gives them a view they can read and can't set. Every change then goes through a method, so there's one place to look when the basket is wrong.

@quiz A component has a method `save() { const api = inject(ApiService); api.send(); }`, bound to a button. What happens on the first click?
- It works, and the service is made on demand | The service is made on demand, but `inject` itself only works while something is being built.
+ Angular throws an error | Right. By the time of a click the component was built long ago. Move it to a field: `api = inject(ApiService);`.
- A second copy of the service is made | No copy is made. The call fails before it gets that far.

@end

## Which object do you get?

Sometimes one shared object is wrong. Two order forms on one page shouldn't fill the same basket. A component can list a class in `providers`, and then it and everything inside it get a fresh one.

@rule How Angular finds the object
1. Look at the component that asked: does it list the class in `providers`?
2. If not, ask its parent component, then the parent's parent, up to the top.
3. If none of them does, use the app-wide one that `@Service()` set up.
4. The first one found wins. An object made through `providers` lives as long as that component.
@end

@walk ts Three askers
`Header` sits outside the stalls. Each `Stall` provides its own `Basket`, and each contains a button that asks for one.
== code
@Service() class Basket {}

// App template:
//   <app-header />
//   <app-stall />   <app-stall />
@Component({ selector: 'app-stall', providers: [Basket], template: `<app-add />` })
class Stall {}

class Header { basket = inject(Basket); }
class Add    { basket = inject(Basket); }
== step 9
| row Header asks: Header | App
| Header gets = the app-wide basket
Neither `Header` nor `App` lists `Basket` in `providers`, so the search reaches the app-wide one.
== step 6
| row First Add asks: Add | first Stall
| First Add gets = basket number 2
`Add` provides nothing. Its parent, the first stall, does, so the search stops there.
== step 10
| ask: What does the button in the second stall get? :: a third basket, made by the second stall | the same basket as the first button | the app-wide basket
| row Second Add asks: Add | second Stall
| Second Add gets = basket number 3
`providers` is on the component, and there are two `Stall` components on the page, so there are two baskets. The header sees neither of them.
@end

@spot ts The header stays at 0 however often you add soup. Which line?
== code
@Service()
export class BasketService { /* a list signal and add() */ }

@Component({ selector: 'app-header', template: `{{ basket.items().length }}` })
export class Header {
  basket = inject(BasketService);  ~~ Asking with inject is right.
}

@Component({
  selector: 'app-menu',
  providers: [BasketService], //!!
  template: `<button (click)="basket.add('soup')">Add soup</button>`,
})
export class Menu {
  basket = inject(BasketService);  ~~ Same call as the header. What differs is where the search ends.
}
== why
The menu provides its own basket, so its search stops at itself and the soup goes into a second object. Remove the line. `providers` is for when you want a separate copy.
@end

## Angular redraws when it's told

Since version 21, new Angular apps are **zoneless**. Nothing watches your timers and requests to guess that something changed. Older apps used a library called Zone.js for that.

@rule What makes Angular check the screen
1. An event listener in a template runs, such as `(click)`.
2. A signal that a template read gets a new value.
3. Code calls `markForCheck()` on a component's `ChangeDetectorRef`, an object you get with `inject`.
4. Code that created a component sets one of its inputs with `setInput`.

Assigning a plain field is **not** on the list.
@end

Since Angular 22 components are also `OnPush` unless you say otherwise: a check skips a component that nothing has marked, and whose inputs are the same objects as before.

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

A form has more state than its values: which fields are filled in wrongly, and which the person has already visited. **Reactive forms** keep all of that in objects in your class. A `FormControl` is one field, and a `FormGroup` is a set of them by name.

```ts
form = new FormGroup({
  name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
});
```

In the template, `[formGroup]="form"` goes on the `<form>`, `formControlName="name"` on the input and `(ngSubmit)="save()"` handles sending. Put `ReactiveFormsModule` in `imports`. A **validator** is a function that checks a value. `nonNullable` means a reset returns the field to its starting text instead of `null`.

@web angular A sign-up desk
Add an email field to the form. It's required and must look like an email. Keep **Join** disabled until the form is valid, and show **Welcome,** followed by the address after joining.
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

@rule What a control knows
| Property | True when |
|---|---|
| `invalid`, `valid` | a validator fails, or none does |
| `touched` | the person has been in the field and left it |
| `dirty` | the person has changed the value |
| `errors` | not a boolean: `null`, or an object such as `{ required: true }` |

A group is invalid if any control in it is.
@end

A form that shows five red messages before anyone has typed is rude. So show a message when the control is invalid **and** touched:

```ts
@if (form.controls.name.invalid && form.controls.name.touched) {
  <p>Enter your name</p>
}
```

On submit, `form.markAllAsTouched()` brings out every message at once, including for fields the person never visited.

@quiz The only check is `[disabled]="form.invalid"` on the Join button. What's true?
- Invalid data can't reach the server now | Anyone can send a request without your page, or enable the button in the browser's tools.
+ The server must still check, and the person may not know why the button is dead | Right. A disabled button explains nothing. Many teams leave it enabled and show the messages on submit.
- The form's validators stop running while the button is disabled | They run whenever a value changes, whatever the button does.

@end

## Your own rules

A validator is a function that takes a control and returns `null` when all is well, or an object naming the problem:

```ts
function notBlank(control: AbstractControl): ValidationErrors | null {
  return control.value.trim() ? null : { blank: true };
}
```

A rule about **two** fields can't belong to either one. Put it on the group, which receives the whole form, and look for the error on the group, with `form.hasError('...')`.

```ts
form = new FormGroup({ /* controls */ }, { validators: endsAfterStart });
```

@web angular Book a workshop
Finish the form. Rules, each with the message to show:

- **Name**: something other than spaces. **Enter your name**
- **Seats**: 1 to 6. **Choose 1 to 6 seats**
- **Children**: can't be more than seats. **Children can't outnumber seats**

No message shows before a field has been visited. **Book** stays enabled. Pressing it with mistakes shows every message and books nothing. When all is well, show **Booked N seats for NAME**.
== file src/app.ts
import { Component, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form>
      <label>Name <input></label>
      <label>Seats <input type="number"></label>
      <label>Children <input type="number"></label>
      <button>Book</button>
    </form>
  `,
})
export class App {
  booked = signal('');
}
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((e) => console.error(e));
== solve src/app.ts
import { Component, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';

function notBlank(control: AbstractControl): ValidationErrors | null {
  return control.value.trim() ? null : { blank: true };
}

function childrenFit(group: AbstractControl): ValidationErrors | null {
  const { seats, children } = group.value;
  return children > seats ? { tooMany: true } : null;
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="book()">
      <label>Name <input formControlName="name"></label>
      @if (form.controls.name.invalid && form.controls.name.touched) {
        <p>Enter your name</p>
      }
      <label>Seats <input type="number" formControlName="seats"></label>
      @if (form.controls.seats.invalid && form.controls.seats.touched) {
        <p>Choose 1 to 6 seats</p>
      }
      <label>Children <input type="number" formControlName="children"></label>
      @if (form.hasError('tooMany') && form.controls.children.touched) {
        <p>Children can't outnumber seats</p>
      }
      <button>Book</button>
    </form>
    @if (booked()) {
      <p>{{ booked() }}</p>
    }
  `,
})
export class App {
  form = new FormGroup(
    {
      name: new FormControl('', { nonNullable: true, validators: [notBlank] }),
      seats: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.max(6)] }),
      children: new FormControl(0, { nonNullable: true }),
    },
    { validators: childrenFit },
  );
  booked = signal('');

  book() {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.booked.set('');
      return;
    }
    const { name, seats } = this.form.getRawValue();
    this.booked.set(`Booked ${seats} seats for ${name.trim()}`);
  }
}
== wrong src/app.ts | Validators.required accepts a name made of spaces
import { Component, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';

function childrenFit(group: AbstractControl): ValidationErrors | null {
  const { seats, children } = group.value;
  return children > seats ? { tooMany: true } : null;
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="book()">
      <label>Name <input formControlName="name"></label>
      @if (form.controls.name.invalid && form.controls.name.touched) { <p>Enter your name</p> }
      <label>Seats <input type="number" formControlName="seats"></label>
      @if (form.controls.seats.invalid && form.controls.seats.touched) { <p>Choose 1 to 6 seats</p> }
      <label>Children <input type="number" formControlName="children"></label>
      @if (form.hasError('tooMany') && form.controls.children.touched) { <p>Children can't outnumber seats</p> }
      <button>Book</button>
    </form>
    @if (booked()) { <p>{{ booked() }}</p> }
  `,
})
export class App {
  form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    seats: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.max(6)] }),
    children: new FormControl(0, { nonNullable: true }),
  }, { validators: childrenFit });
  booked = signal('');
  book() {
    this.form.markAllAsTouched();
    if (this.form.invalid) { this.booked.set(''); return; }
    const { name, seats } = this.form.getRawValue();
    this.booked.set(`Booked ${seats} seats for ${name.trim()}`);
  }
}
== wrong src/app.ts | looking for the two-field error on the children control, where it never appears
import { Component, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';

function notBlank(control: AbstractControl): ValidationErrors | null {
  return control.value.trim() ? null : { blank: true };
}
function childrenFit(group: AbstractControl): ValidationErrors | null {
  const { seats, children } = group.value;
  return children > seats ? { tooMany: true } : null;
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="book()">
      <label>Name <input formControlName="name"></label>
      @if (form.controls.name.invalid && form.controls.name.touched) { <p>Enter your name</p> }
      <label>Seats <input type="number" formControlName="seats"></label>
      @if (form.controls.seats.invalid && form.controls.seats.touched) { <p>Choose 1 to 6 seats</p> }
      <label>Children <input type="number" formControlName="children"></label>
      @if (form.controls.children.hasError('tooMany') && form.controls.children.touched) { <p>Children can't outnumber seats</p> }
      <button>Book</button>
    </form>
    @if (booked()) { <p>{{ booked() }}</p> }
  `,
})
export class App {
  form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [notBlank] }),
    seats: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.max(6)] }),
    children: new FormControl(0, { nonNullable: true }),
  }, { validators: childrenFit });
  booked = signal('');
  book() {
    this.form.markAllAsTouched();
    if (this.form.invalid) { this.booked.set(''); return; }
    const { name, seats } = this.form.getRawValue();
    this.booked.set(`Booked ${seats} seats for ${name.trim()}`);
  }
}
== tests
const fill = async (label, text) => {
  const box = await screen.findByLabelText(label);
  await user.clear(box);
  if (text) await user.type(box, text);
  await user.tab();
};
const book = () => user.click(screen.getByRole('button', { name: 'Book' }));
const says = (text) => waitFor(() => expect(document.body).toHaveTextContent(text));
const lacks = (text) => expect(document.body.textContent).not.toContain(text);
test('no messages before anything is touched', async () => {
  await screen.findByLabelText('Name');
  await wait(50);
  lacks('Enter your name');
  lacks('Choose 1 to 6 seats');
  lacks('outnumber');
});
test('Book on an empty form shows the message and books nothing', async () => {
  await screen.findByLabelText('Name');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Book' })).toBeEnabled());
  await book();
  await says('Enter your name');
  lacks('Booked');
});
test('a name of spaces is refused', async () => {
  await fill('Name', '   ');
  await says('Enter your name');
  await book();
  await wait(30);
  lacks('Booked');
});
test('seats must be 1 to 6', async () => {
  await fill('Seats', '9');
  await says('Choose 1 to 6 seats');
});
test('children cannot outnumber seats', async () => {
  await fill('Name', 'Ruta');
  await fill('Seats', '2');
  await fill('Children', '3');
  await says("Children can't outnumber seats");
  await book();
  await wait(30);
  lacks('Booked');
});
test('a good form books', async () => {
  await fill('Name', 'Ruta');
  await fill('Seats', '3');
  await fill('Children', '2');
  await book();
  await says('Booked 3 seats for Ruta');
});
== hint
Make the `FormGroup` first, with `nonNullable` controls, and connect the three inputs with `formControlName`.
== hint
`Validators.min(1)` and `Validators.max(6)` cover the seats. The name and the children rule need functions of your own.
== hint
The children rule goes on the group, so test for it with `form.hasError('tooMany')`. Call `markAllAsTouched()` first thing on submit.
== why
Each rule sits at the smallest place that can see what it needs: one control, or the group. The `touched` checks control when a message appears, and `invalid` on submit controls whether anything is saved.
@end

## Signal Forms

Angular 22 also has **Signal Forms**, stable since that version, where your data is a signal and the form is built on top of it. New projects may well use them. This page can't run them, so try it on your own machine:

```ts
import { form, FormField, required, email } from '@angular/forms/signals';

model = signal({ email: '' });
f = form(this.model, (p) => {
  required(p.email, { message: 'Enter your email' });
  email(p.email);
});
// imports: [FormField]
// template: <input [formField]="f.email">
// f.email().touched(), f.email().errors()
```

The ideas carry over: controls with state, validators, and messages shown after touch.

@deep Why reactive forms don't always redraw
`form.controls.name.touched` is a plain property, not a signal. Your messages update because typing and leaving a field are events Angular already listens to. If **code** calls `setValue` or `patchValue`, for instance after a request, nothing schedules a check. Call `markForCheck()` after it, or keep what the screen shows in a signal.
@end

@ask
? Why inject instead of importing an object from a file?
You can swap what's provided, such as a fake in a test, and give one part of the app its own instance with `providers`.
? Do I need to turn zoneless on?
Not from version 21. Older apps run with Zone.js, and moving them over is a task of its own.
? Should a component's own state go in a service?
Only if something else needs it. A field in the component is simpler and disappears with it.
@end

@card How does a component get a shared service? :: With <code>inject(TheService)</code> while it's being built. A <code>@Service()</code> class has one instance for the app.
@card What does <code>providers</code> on a component do? :: Gives that component and everything inside it a new instance.
@card In a zoneless app, a plain field changes in <code>setTimeout</code>. Why is the screen stale? :: Nothing told Angular. A signal would.
@card Where does a validator for two fields go? :: On the group, and its error is found on the group too.
