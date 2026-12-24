---
kind: capstone
title: Stock room
pitch: Spare parts for a repair workshop, with reservations that stop two mechanics promising the same bearing.
line: frame
kit: angular
level: 2
hours: 6
skills: Angular signals, services, computed state, forms, validation, accessible tables
needs: frame/signals
stretch: Keep reservations after a reload; Sort the table by any column; Record who took stock off the shelf and when
---
Meera manages a bicycle repair workshop with four mechanics. Spares are counted on two clipboards and a mechanic's memory.

> Sunil promises a customer new brake pads, walks to the shelf, and Jo has already put the last set aside for another bike. And we find out we're out of chains on the day we need one. I want to see what we have, what's spoken for, and what to order.

She has sent you the stock sheet as it was typed, in `src/parts.ts`. Look closely before you trust it. Somebody counted the same box twice under `BRK-014` and `brk-014`, both boxes real, and one shelf has a count below zero.

"Done" means a list she can search, reservations tied to a job number, new parts added without breaking the data, and a reorder list she can read at a glance.

@start
== file src/app.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <main>
      <h1>Stock room</h1>
    </main>
  `,
})
export class App {}
== file src/style.css
:root {
  color-scheme: light dark;
  --bg: light-dark(#f4f5f7, #15171a);
  --card: light-dark(#ffffff, #1e2125);
  --ink: light-dark(#1d2430, #e7e9ec);
  --muted: light-dark(#566072, #a2abb9);
  --line: light-dark(#dde1e7, #333940);
  --accent: light-dark(#2a5f9e, #8cbcf0);
  --accent-ink: light-dark(#ffffff, #0c2038);
  --warn: light-dark(#8a4b00, #f0b35e);
  --bad: light-dark(#a11d2a, #ff9aa2);
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 1rem/1.5 system-ui, sans-serif; }
main { max-width: 52rem; margin: 0 auto; padding: 1.5rem 1rem; }
section, .card { background: var(--card); border: 1px solid var(--line); border-radius: 0.8rem; padding: 0 1rem 1rem; margin-top: 1rem; }
input, select, button { font: inherit; color: inherit; min-height: 2.75rem; border: 1px solid var(--line); border-radius: 0.5rem; background: var(--card); padding: 0.4rem 0.7rem; max-width: 100%; }
input[type='checkbox'] { min-height: 0; width: 1.2rem; height: 1.2rem; }
button { cursor: pointer; }
button[type='submit'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
[aria-invalid='true'] { border-color: var(--bad); }
.error { color: var(--bad); margin: 0.25rem 0 0; }
.low { color: var(--warn); font-weight: 600; }
.fields { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: end; }
.fields label { display: grid; gap: 0.25rem; }
.scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; }
caption { text-align: left; font-weight: 600; padding: 0.75rem 0; }
th, td { text-align: left; padding: 0.5rem 0.75rem 0.5rem 0; border-bottom: 1px solid var(--line); }
.num { text-align: right; font-variant-numeric: tabular-nums; }
== lock src/parts.ts
// Typed in from two clipboards. Treat it the way you'd treat any stock sheet.
export interface Part {
  code: string;
  name: string;
  shelf: string;
  qty: number;
  min: number;
}

export const sheet: Part[] = [
  { code: 'BRK-014', name: 'Brake pads, disc ', shelf: 'A', qty: 12, min: 4 },
  { code: 'CHN-009', name: 'Chain, 9 speed', shelf: 'A', qty: 3, min: 5 },
  { code: 'TUB-700', name: '  Inner tube 700c', shelf: 'B', qty: 20, min: 10 },
  { code: 'CAB-001', name: 'Gear cable', shelf: 'B', qty: 8, min: 3 },
  { code: 'BRG-608', name: 'Bearing 608', shelf: 'C', qty: -2, min: 6 },
  { code: 'brk-014', name: 'Brake pads, disc', shelf: 'A', qty: 2, min: 4 },
  { code: 'VLV-002', name: 'Valve cap', shelf: 'C', qty: 40, min: 0 },
];
== lock src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';
import './style.css';

bootstrapApplication(App).catch((error) => console.error(error));
@end

@milestone The list
Make a `StockService` in `src/stock.service.ts` that holds the parts in signals, and show them in a table captioned **Spare parts** with the columns **Code**, **Name**, **Shelf**, **In stock** and **Available** (the same number for now).

Clean the sheet on the way in: codes in capitals, names without stray spaces, counts below zero become 0, and two rows with one code become one part with the counts added.
== tests
{
const table = () => screen.getByRole('table', { name: 'Spare parts' });
const headers = () => within(table()).getAllByRole('columnheader').map((h) => h.textContent.trim());
const bodyRows = () => Array.from(table().querySelectorAll('tr')).filter((r) => r.querySelector('td'));
const cell = (code, column) => {
  const i = headers().indexOf(column);
  if (i < 0) throw new Error(`The table has no column called ${column}.`);
  const row = bodyRows().find((r) => r.children[headers().indexOf('Code')].textContent.trim() === code);
  if (!row) throw new Error(`The table has no row for ${code}.`);
  return row.children[i].textContent.replace(/\s+/g, ' ').trim();
};
const codes = () => bodyRows().map((r) => r.children[headers().indexOf('Code')].textContent.trim());
const fill = async (label, value) => {
  const box = screen.getByLabelText(label);
  await user.clear(box);
  if (value !== '') await user.type(box, String(value));
};
const reserve = async (code, qty, job) => {
  const select = screen.getByRole('combobox', { name: 'Part' });
  await user.selectOptions(select, Array.from(select.options).find((o) => o.textContent.includes(code)));
  await fill('Quantity', qty);
  await fill('Job number', job);
  await user.click(screen.getByRole('button', { name: 'Reserve' }));
};
const addPart = async (values) => {
  for (const [label, value] of Object.entries(values)) await fill(label, value);
  await user.click(screen.getByRole('button', { name: 'Add part' }));
};

test('one row for each part', () => {
  expect(codes().sort()).toEqual(['BRG-608', 'BRK-014', 'CAB-001', 'CHN-009', 'TUB-700', 'VLV-002']);
});
test('the two counts of the brake pads are added', () => {
  expect(cell('BRK-014', 'In stock')).toBe('14');
  expect(cell('BRK-014', 'Available')).toBe('14');
});
test('names are tidy and no count is below zero', () => {
  expect(cell('TUB-700', 'Name')).toBe('Inner tube 700c');
  expect(cell('BRG-608', 'In stock')).toBe('0');
});
}
== hint
Start with `@Injectable({ providedIn: 'root' }) export class StockService`, hold the cleaned sheet in a `signal`, and get it in the component with `inject(StockService)`.
== hint
To merge the two counts of one part, collect them in a `Map` whose key is the code in capitals.
== hint
`@for (part of stock.parts(); track part.code) { <tr>...</tr> }`. Put the word `Spare parts` in a `<caption>`, which gives the table its name.
== solve src/stock.service.ts
import { computed, Injectable, signal } from '@angular/core';
import { Part, sheet } from './parts';

function clean(rows: Part[]): Part[] {
  const byCode = new Map<string, Part>();
  for (const row of rows) {
    const code = row.code.trim().toUpperCase();
    const qty = Math.max(0, row.qty);
    const seen = byCode.get(code);
    if (seen) seen.qty += qty;
    else byCode.set(code, { ...row, code, name: row.name.trim(), qty });
  }
  return [...byCode.values()];
}

@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly stock = signal(clean(sheet));

  readonly parts = computed(() => this.stock().map((part) => ({ ...part, available: part.qty })));
}
== solve src/app.ts
import { Component, computed, inject } from '@angular/core';
import { StockService } from './stock.service';

@Component({
  selector: 'app-root',
  template: `
    <main>
      <h1>Stock room</h1>
      <div class="scroll">
        <table>
          <caption>Spare parts</caption>
          <thead>
            <tr><th>Code</th><th>Name</th><th>Shelf</th><th class="num">In stock</th><th class="num">Available</th></tr>
          </thead>
          <tbody>
            @for (part of stock.parts(); track part.code) {
              <tr>
                <td>{{ part.code }}</td>
                <td>{{ part.name }}</td>
                <td>{{ part.shelf }}</td>
                <td class="num">{{ part.qty }}</td>
                <td class="num">{{ part.available }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </main>
  `,
})
export class App {
  readonly stock = inject(StockService);
}
== wrong src/stock.service.ts | keeping only the first of two rows with one code
import { computed, Injectable, signal } from '@angular/core';
import { Part, sheet } from './parts';

function clean(rows: Part[]): Part[] {
  const byCode = new Map<string, Part>();
  for (const row of rows) {
    const code = row.code.trim().toUpperCase();
    const qty = Math.max(0, row.qty);
    const seen = byCode.get(code);
    if (seen) continue;
    else byCode.set(code, { ...row, code, name: row.name.trim(), qty });
  }
  return [...byCode.values()];
}

@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly stock = signal(clean(sheet));

  readonly parts = computed(() => this.stock().map((part) => ({ ...part, available: part.qty })));
}
== why
The service owns the data and the component only shows it. When the sheet is replaced by a server next year, the table doesn't change. Cleaning happens once, at the door, so nothing further in has to wonder whether `brk-014` and `BRK-014` are the same thing.
@end

@milestone Find a part
Add a search box labelled **Search parts** (matching code or name, ignoring capitals) and a select labelled **Shelf** with `All shelves` and one option per shelf. They work together.

Above the table show `Showing 2 of 6 parts`. When nothing matches, show `No parts match.`
== tests
{
const table = () => screen.getByRole('table', { name: 'Spare parts' });
const headers = () => within(table()).getAllByRole('columnheader').map((h) => h.textContent.trim());
const bodyRows = () => Array.from(table().querySelectorAll('tr')).filter((r) => r.querySelector('td'));
const cell = (code, column) => {
  const i = headers().indexOf(column);
  if (i < 0) throw new Error(`The table has no column called ${column}.`);
  const row = bodyRows().find((r) => r.children[headers().indexOf('Code')].textContent.trim() === code);
  if (!row) throw new Error(`The table has no row for ${code}.`);
  return row.children[i].textContent.replace(/\s+/g, ' ').trim();
};
const codes = () => bodyRows().map((r) => r.children[headers().indexOf('Code')].textContent.trim());
const fill = async (label, value) => {
  const box = screen.getByLabelText(label);
  await user.clear(box);
  if (value !== '') await user.type(box, String(value));
};
const reserve = async (code, qty, job) => {
  const select = screen.getByRole('combobox', { name: 'Part' });
  await user.selectOptions(select, Array.from(select.options).find((o) => o.textContent.includes(code)));
  await fill('Quantity', qty);
  await fill('Job number', job);
  await user.click(screen.getByRole('button', { name: 'Reserve' }));
};
const addPart = async (values) => {
  for (const [label, value] of Object.entries(values)) await fill(label, value);
  await user.click(screen.getByRole('button', { name: 'Add part' }));
};

test('search matches names and codes', async () => {
  await user.type(screen.getByLabelText('Search parts'), 'CHN');
  expect(codes()).toEqual(['CHN-009']);
  await user.clear(screen.getByLabelText('Search parts'));
  await user.type(screen.getByLabelText('Search parts'), 'brake');
  expect(codes()).toEqual(['BRK-014']);
});
test('the shelf filter works with the search', async () => {
  const shelf = screen.getByRole('combobox', { name: 'Shelf' });
  await user.selectOptions(shelf, 'B');
  expect(codes().sort()).toEqual(['CAB-001', 'TUB-700']);
  await user.type(screen.getByLabelText('Search parts'), 'tube');
  expect(codes()).toEqual(['TUB-700']);
  await user.selectOptions(shelf, 'All shelves');
  expect(codes()).toEqual(['TUB-700']);
});
test('it says how many are showing', async () => {
  expect(screen.getByText('Showing 6 of 6 parts')).toBeVisible();
  await user.selectOptions(screen.getByRole('combobox', { name: 'Shelf' }), 'A');
  expect(screen.getByText('Showing 2 of 6 parts')).toBeVisible();
});
test('an empty result says so', async () => {
  await user.type(screen.getByLabelText('Search parts'), 'saddle');
  expect(codes()).toEqual([]);
  expect(screen.getByText('No parts match.')).toBeVisible();
});
}
== hint
Keep the search text and the chosen shelf in two signals, and make the visible list a `computed` from them and the service's parts.
== hint
`(input)="query.set($any($event.target).value)"` feeds a signal from a box. `$any` stops the template type checker complaining.
== hint
Give the first option `value=""`, and treat an empty shelf as "don't filter".
== solve src/app.ts
import { Component, computed, inject, signal } from '@angular/core';
import { StockService } from './stock.service';

@Component({
  selector: 'app-root',
  template: `
    <main>
      <h1>Stock room</h1>
      <div class="fields">
        <label>Search parts <input type="search" [value]="query()" (input)="query.set($any($event.target).value)"></label>
        <label>Shelf
          <select (change)="shelf.set($any($event.target).value)">
            <option value="">All shelves</option>
            @for (s of shelves(); track s) {
              <option [value]="s">{{ s }}</option>
            }
          </select>
        </label>
      </div>
      <p>Showing {{ shown().length }} of {{ stock.parts().length }} parts</p>
      <div class="scroll">
        <table>
          <caption>Spare parts</caption>
          <thead>
            <tr><th>Code</th><th>Name</th><th>Shelf</th><th class="num">In stock</th><th class="num">Available</th></tr>
          </thead>
          <tbody>
            @for (part of shown(); track part.code) {
              <tr>
                <td>{{ part.code }}</td>
                <td>{{ part.name }}</td>
                <td>{{ part.shelf }}</td>
                <td class="num">{{ part.qty }}</td>
                <td class="num">{{ part.available }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      @if (!shown().length) {
        <p>No parts match.</p>
      }
    </main>
  `,
})
export class App {
  readonly stock = inject(StockService);
  readonly query = signal('');
  readonly shelf = signal('');
  readonly shelves = computed(() => [...new Set(this.stock.parts().map((p) => p.shelf))].sort());
  readonly shown = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.stock
      .parts()
      .filter(
        (p) =>
          (!this.shelf() || p.shelf === this.shelf()) &&
          `${p.code} ${p.name}`.toLowerCase().includes(q),
      );
  });
}
== wrong src/app.ts | searching names only
import { Component, computed, inject, signal } from '@angular/core';
import { StockService } from './stock.service';

@Component({
  selector: 'app-root',
  template: `
    <main>
      <h1>Stock room</h1>
      <div class="fields">
        <label>Search parts <input type="search" [value]="query()" (input)="query.set($any($event.target).value)"></label>
        <label>Shelf
          <select (change)="shelf.set($any($event.target).value)">
            <option value="">All shelves</option>
            @for (s of shelves(); track s) {
              <option [value]="s">{{ s }}</option>
            }
          </select>
        </label>
      </div>
      <p>Showing {{ shown().length }} of {{ stock.parts().length }} parts</p>
      <div class="scroll">
        <table>
          <caption>Spare parts</caption>
          <thead>
            <tr><th>Code</th><th>Name</th><th>Shelf</th><th class="num">In stock</th><th class="num">Available</th></tr>
          </thead>
          <tbody>
            @for (part of shown(); track part.code) {
              <tr>
                <td>{{ part.code }}</td>
                <td>{{ part.name }}</td>
                <td>{{ part.shelf }}</td>
                <td class="num">{{ part.qty }}</td>
                <td class="num">{{ part.available }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      @if (!shown().length) {
        <p>No parts match.</p>
      }
    </main>
  `,
})
export class App {
  readonly stock = inject(StockService);
  readonly query = signal('');
  readonly shelf = signal('');
  readonly shelves = computed(() => [...new Set(this.stock.parts().map((p) => p.shelf))].sort());
  readonly shown = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.stock
      .parts()
      .filter(
        (p) =>
          (!this.shelf() || p.shelf === this.shelf()) &&
          p.name.toLowerCase().includes(q),
      );
  });
}
== why
The filtered list is never stored. It's worked out from three signals, so adding a part or changing a count shows up in a filtered table by itself. A second copy of the list would need updating in every place that changes stock.
@end

@milestone Reserve parts for a job
Add a form with a select labelled **Part** (each option shows the code and name), a number box labelled **Quantity**, a box labelled **Job number** and a button **Reserve**. Reserving lowers **Available**, never **In stock**.

Refuse, with a message with `role="alert"`, when no part is chosen, the job is blank, the quantity isn't a whole number of 1 or more, or it's more than is available. Show reservations in a list named **Reservations**, such as `J-41: 2 of BRK-014`, each with a button named `Release J-41 BRK-014`.
== tests
{
const table = () => screen.getByRole('table', { name: 'Spare parts' });
const headers = () => within(table()).getAllByRole('columnheader').map((h) => h.textContent.trim());
const bodyRows = () => Array.from(table().querySelectorAll('tr')).filter((r) => r.querySelector('td'));
const cell = (code, column) => {
  const i = headers().indexOf(column);
  if (i < 0) throw new Error(`The table has no column called ${column}.`);
  const row = bodyRows().find((r) => r.children[headers().indexOf('Code')].textContent.trim() === code);
  if (!row) throw new Error(`The table has no row for ${code}.`);
  return row.children[i].textContent.replace(/\s+/g, ' ').trim();
};
const codes = () => bodyRows().map((r) => r.children[headers().indexOf('Code')].textContent.trim());
const fill = async (label, value) => {
  const box = screen.getByLabelText(label);
  await user.clear(box);
  if (value !== '') await user.type(box, String(value));
};
const reserve = async (code, qty, job) => {
  const select = screen.getByRole('combobox', { name: 'Part' });
  await user.selectOptions(select, Array.from(select.options).find((o) => o.textContent.includes(code)));
  await fill('Quantity', qty);
  await fill('Job number', job);
  await user.click(screen.getByRole('button', { name: 'Reserve' }));
};
const addPart = async (values) => {
  for (const [label, value] of Object.entries(values)) await fill(label, value);
  await user.click(screen.getByRole('button', { name: 'Add part' }));
};

test('reserving lowers what is available, not what is on the shelf', async () => {
  await reserve('BRK-014', 2, 'J-41');
  expect(cell('BRK-014', 'Available')).toBe('12');
  expect(cell('BRK-014', 'In stock')).toBe('14');
  expect(within(screen.getByRole('list', { name: 'Reservations' })).getByRole('listitem')).toHaveTextContent('J-41: 2 of BRK-014');
});
test('you cannot reserve more than is available', async () => {
  await reserve('CHN-009', 2, 'J-42');
  await reserve('CHN-009', 2, 'J-43');
  expect(screen.getByRole('alert')).toBeVisible();
  expect(cell('CHN-009', 'Available')).toBe('1');
});
test('a blank job, a zero or a fraction is refused', async () => {
  for (const [qty, job] of [[1, ''], [0, 'J-1'], [1.5, 'J-1'], ['', 'J-1']]) {
    await reserve('CAB-001', qty, job);
    expect(screen.getByRole('alert')).toBeVisible();
    expect(cell('CAB-001', 'Available')).toBe('8');
  }
});
test('a good reservation clears the message', async () => {
  await reserve('CAB-001', 99, 'J-1');
  await reserve('CAB-001', 1, 'J-1');
  expect(screen.queryByRole('alert')).toBeNull();
});
test('releasing gives the parts back', async () => {
  await reserve('BRK-014', 2, 'J-41');
  await reserve('BRK-014', 3, 'J-50');
  await user.click(screen.getByRole('button', { name: 'Release J-41 BRK-014' }));
  expect(cell('BRK-014', 'Available')).toBe('11');
  expect(screen.queryByRole('button', { name: 'Release J-41 BRK-014' })).toBeNull();
});
}
== hint
Keep reservations in their own signal. `available` is then `qty` minus the reserved sum for that code, inside a `computed`.
== hint
Put the rules in the service, as `reserve(code, qty, job)` returning a message or an empty string. The form only shows it.
== hint
A number box gives you text. `Number('')` is 0 and `Number.isInteger(1.5)` is false, so one check covers blank, zero and fractions. Call `event.preventDefault()` in the submit handler.
== solve src/stock.service.ts
import { computed, Injectable, signal } from '@angular/core';
import { Part, sheet } from './parts';

export interface Reservation {
  id: number;
  job: string;
  code: string;
  qty: number;
}

function clean(rows: Part[]): Part[] {
  const byCode = new Map<string, Part>();
  for (const row of rows) {
    const code = row.code.trim().toUpperCase();
    const qty = Math.max(0, row.qty);
    const seen = byCode.get(code);
    if (seen) seen.qty += qty;
    else byCode.set(code, { ...row, code, name: row.name.trim(), qty });
  }
  return [...byCode.values()];
}

@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly stock = signal(clean(sheet));
  private readonly held = signal<Reservation[]>([]);
  private nextId = 1;

  readonly reservations = this.held.asReadonly();
  readonly parts = computed(() =>
    this.stock().map((part) => {
      const reserved = this.held()
        .filter((r) => r.code === part.code)
        .reduce((sum, r) => sum + r.qty, 0);
      return { ...part, available: part.qty - reserved };
    }),
  );

  /** Gives back what went wrong, or an empty string. */
  reserve(code: string, qty: number, job: string): string {
    const part = this.parts().find((p) => p.code === code);
    if (!part) return 'Choose a part.';
    if (!job.trim()) return 'Say which job it is for.';
    if (!Number.isInteger(qty) || qty < 1) return 'Quantity must be a whole number, 1 or more.';
    if (qty > part.available) return `Only ${part.available} available.`;
    this.held.update((all) => [...all, { id: this.nextId++, job: job.trim(), code, qty }]);
    return '';
  }

  release(id: number) {
    this.held.update((all) => all.filter((r) => r.id !== id));
  }
}
== solve src/reserve-form.ts
import { Component, inject, signal } from '@angular/core';
import { StockService } from './stock.service';

@Component({
  selector: 'app-reserve-form',
  template: `
    <section aria-labelledby="reserve-title">
      <h2 id="reserve-title">Reserve for a job</h2>
      <form class="fields" (submit)="reserve($event)" novalidate>
        <label>Part
          <select (change)="code.set($any($event.target).value)">
            <option value="">Choose a part</option>
            @for (p of stock.parts(); track p.code) {
              <option [value]="p.code">{{ p.code }} {{ p.name }}</option>
            }
          </select>
        </label>
        <label>Quantity <input type="number" min="1" [value]="qty()" (input)="qty.set($any($event.target).value)"></label>
        <label>Job number <input [value]="job()" (input)="job.set($any($event.target).value)"></label>
        <button type="submit">Reserve</button>
      </form>
      @if (error()) {
        <p class="error" role="alert">{{ error() }}</p>
      }
      <ul aria-label="Reservations">
        @for (r of stock.reservations(); track r.id) {
          <li>
            {{ r.job }}: {{ r.qty }} of {{ r.code }}
            <button type="button" [attr.aria-label]="'Release ' + r.job + ' ' + r.code" (click)="stock.release(r.id)">Release</button>
          </li>
        }
      </ul>
    </section>
  `,
})
export class ReserveForm {
  readonly stock = inject(StockService);
  readonly code = signal('');
  readonly qty = signal('');
  readonly job = signal('');
  readonly error = signal('');

  reserve(event: Event) {
    event.preventDefault();
    this.error.set(this.stock.reserve(this.code(), Number(this.qty()), this.job()));
    if (!this.error()) this.qty.set('');
  }
}
== solve src/app.ts
import { Component, computed, inject, signal } from '@angular/core';
import { StockService } from './stock.service';
import { ReserveForm } from './reserve-form';

@Component({
  selector: 'app-root',
  imports: [ReserveForm],
  template: `
    <main>
      <h1>Stock room</h1>
      <div class="fields">
        <label>Search parts <input type="search" [value]="query()" (input)="query.set($any($event.target).value)"></label>
        <label>Shelf
          <select (change)="shelf.set($any($event.target).value)">
            <option value="">All shelves</option>
            @for (s of shelves(); track s) {
              <option [value]="s">{{ s }}</option>
            }
          </select>
        </label>
      </div>
      <p>Showing {{ shown().length }} of {{ stock.parts().length }} parts</p>
      <div class="scroll">
        <table>
          <caption>Spare parts</caption>
          <thead>
            <tr><th>Code</th><th>Name</th><th>Shelf</th><th class="num">In stock</th><th class="num">Available</th></tr>
          </thead>
          <tbody>
            @for (part of shown(); track part.code) {
              <tr>
                <td>{{ part.code }}</td>
                <td>{{ part.name }}</td>
                <td>{{ part.shelf }}</td>
                <td class="num">{{ part.qty }}</td>
                <td class="num">{{ part.available }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      @if (!shown().length) {
        <p>No parts match.</p>
      }
      <app-reserve-form />
    </main>
  `,
})
export class App {
  readonly stock = inject(StockService);
  readonly query = signal('');
  readonly shelf = signal('');
  readonly shelves = computed(() => [...new Set(this.stock.parts().map((p) => p.shelf))].sort());
  readonly shown = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.stock
      .parts()
      .filter(
        (p) =>
          (!this.shelf() || p.shelf === this.shelf()) &&
          `${p.code} ${p.name}`.toLowerCase().includes(q),
      );
  });
}
== wrong src/stock.service.ts | comparing with the shelf count, so the same part is promised twice
import { computed, Injectable, signal } from '@angular/core';
import { Part, sheet } from './parts';

export interface Reservation {
  id: number;
  job: string;
  code: string;
  qty: number;
}

function clean(rows: Part[]): Part[] {
  const byCode = new Map<string, Part>();
  for (const row of rows) {
    const code = row.code.trim().toUpperCase();
    const qty = Math.max(0, row.qty);
    const seen = byCode.get(code);
    if (seen) seen.qty += qty;
    else byCode.set(code, { ...row, code, name: row.name.trim(), qty });
  }
  return [...byCode.values()];
}

@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly stock = signal(clean(sheet));
  private readonly held = signal<Reservation[]>([]);
  private nextId = 1;

  readonly reservations = this.held.asReadonly();
  readonly parts = computed(() =>
    this.stock().map((part) => {
      const reserved = this.held()
        .filter((r) => r.code === part.code)
        .reduce((sum, r) => sum + r.qty, 0);
      return { ...part, available: part.qty - reserved };
    }),
  );

  /** Gives back what went wrong, or an empty string. */
  reserve(code: string, qty: number, job: string): string {
    const part = this.parts().find((p) => p.code === code);
    if (!part) return 'Choose a part.';
    if (!job.trim()) return 'Say which job it is for.';
    if (!Number.isInteger(qty) || qty < 1) return 'Quantity must be a whole number, 1 or more.';
    if (qty > part.qty) return `Only ${part.available} available.`;
    this.held.update((all) => [...all, { id: this.nextId++, job: job.trim(), code, qty }]);
    return '';
  }

  release(id: number) {
    this.held.update((all) => all.filter((r) => r.id !== id));
  }
}
== why
Reserving could have lowered the count instead. It's less code and it's wrong for Meera: the pads are still on the shelf, and a stock take would disagree with the screen. Keeping **what exists** and **what's promised** apart, and subtracting, also makes releasing safe: you delete the promise and nothing has to be added back.
@end

@milestone Add a part
A form with boxes labelled **Part code**, **Part name**, **On shelf**, **Count** and **Minimum**, and a button **Add part**.

All are needed. **Count** and **Minimum** are whole numbers, 0 or more. A code already in stock is refused, whatever its capitals. A wrong box gets `aria-invalid="true"` and a message linked to it with `aria-describedby`. Nothing is added until all are right, and then the boxes empty.
== tests
{
const table = () => screen.getByRole('table', { name: 'Spare parts' });
const headers = () => within(table()).getAllByRole('columnheader').map((h) => h.textContent.trim());
const bodyRows = () => Array.from(table().querySelectorAll('tr')).filter((r) => r.querySelector('td'));
const cell = (code, column) => {
  const i = headers().indexOf(column);
  if (i < 0) throw new Error(`The table has no column called ${column}.`);
  const row = bodyRows().find((r) => r.children[headers().indexOf('Code')].textContent.trim() === code);
  if (!row) throw new Error(`The table has no row for ${code}.`);
  return row.children[i].textContent.replace(/\s+/g, ' ').trim();
};
const codes = () => bodyRows().map((r) => r.children[headers().indexOf('Code')].textContent.trim());
const fill = async (label, value) => {
  const box = screen.getByLabelText(label);
  await user.clear(box);
  if (value !== '') await user.type(box, String(value));
};
const reserve = async (code, qty, job) => {
  const select = screen.getByRole('combobox', { name: 'Part' });
  await user.selectOptions(select, Array.from(select.options).find((o) => o.textContent.includes(code)));
  await fill('Quantity', qty);
  await fill('Job number', job);
  await user.click(screen.getByRole('button', { name: 'Reserve' }));
};
const addPart = async (values) => {
  for (const [label, value] of Object.entries(values)) await fill(label, value);
  await user.click(screen.getByRole('button', { name: 'Add part' }));
};

const good = { 'Part code': 'sdl-100', 'Part name': ' Saddle ', 'On shelf': 'd', Count: 2, Minimum: 1 };

test('a good part joins the list and the form empties', async () => {
  await addPart(good);
  expect(cell('SDL-100', 'Name')).toBe('Saddle');
  expect(cell('SDL-100', 'Available')).toBe('2');
  expect(screen.getByLabelText('Part code')).toHaveValue('');
});
test('each wrong box is marked and explained', async () => {
  await user.click(screen.getByRole('button', { name: 'Add part' }));
  for (const label of ['Part code', 'Part name', 'On shelf', 'Count', 'Minimum']) {
    const box = screen.getByLabelText(label);
    expect(box).toHaveAttribute('aria-invalid', 'true');
    const note = document.getElementById(box.getAttribute('aria-describedby'));
    expect(note?.textContent.trim().length > 0, `${label} needs a message linked with aria-describedby`).toBe(true);
  }
  expect(codes()).toHaveLength(6);
});
test('a code already in stock is refused', async () => {
  await addPart({ ...good, 'Part code': 'brk-014' });
  expect(screen.getByLabelText('Part code')).toHaveAttribute('aria-invalid', 'true');
  expect(codes()).toHaveLength(6);
});
test('counts must be whole and not negative', async () => {
  await addPart({ ...good, Count: -1, Minimum: 2.5 });
  expect(screen.getByLabelText('Count')).toHaveAttribute('aria-invalid', 'true');
  expect(screen.getByLabelText('Minimum')).toHaveAttribute('aria-invalid', 'true');
  expect(codes()).toHaveLength(6);
});
test('fixing a box clears its mark', async () => {
  await addPart({ ...good, 'Part name': '' });
  expect(screen.getByLabelText('Part name')).toHaveAttribute('aria-invalid', 'true');
  expect(screen.getByLabelText('Part code')).not.toHaveAttribute('aria-invalid', 'true');
  await addPart({ ...good });
  expect(codes()).toHaveLength(7);
  expect(screen.getByLabelText('Part name')).not.toHaveAttribute('aria-invalid', 'true');
});
}
== hint
Keep one signal for the typed values and one for the errors. On submit, build a fresh errors object and stop if it has any keys.
== hint
`[attr.aria-invalid]="errors().code ? 'true' : null"` removes the attribute when the value is `null`.
== hint
`/^\d+$/` accepts digits only, so it rejects blanks, minus signs and decimals in one go. Let the service answer "do we have this code?".
== solve src/stock.service.ts
import { computed, Injectable, signal } from '@angular/core';
import { Part, sheet } from './parts';

export interface Reservation {
  id: number;
  job: string;
  code: string;
  qty: number;
}

function clean(rows: Part[]): Part[] {
  const byCode = new Map<string, Part>();
  for (const row of rows) {
    const code = row.code.trim().toUpperCase();
    const qty = Math.max(0, row.qty);
    const seen = byCode.get(code);
    if (seen) seen.qty += qty;
    else byCode.set(code, { ...row, code, name: row.name.trim(), qty });
  }
  return [...byCode.values()];
}

@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly stock = signal(clean(sheet));
  private readonly held = signal<Reservation[]>([]);
  private nextId = 1;

  readonly reservations = this.held.asReadonly();
  readonly parts = computed(() =>
    this.stock().map((part) => {
      const reserved = this.held()
        .filter((r) => r.code === part.code)
        .reduce((sum, r) => sum + r.qty, 0);
      return { ...part, available: part.qty - reserved };
    }),
  );

  /** Gives back what went wrong, or an empty string. */
  reserve(code: string, qty: number, job: string): string {
    const part = this.parts().find((p) => p.code === code);
    if (!part) return 'Choose a part.';
    if (!job.trim()) return 'Say which job it is for.';
    if (!Number.isInteger(qty) || qty < 1) return 'Quantity must be a whole number, 1 or more.';
    if (qty > part.available) return `Only ${part.available} available.`;
    this.held.update((all) => [...all, { id: this.nextId++, job: job.trim(), code, qty }]);
    return '';
  }

  release(id: number) {
    this.held.update((all) => all.filter((r) => r.id !== id));
  }

  has(code: string): boolean {
    return this.stock().some((p) => p.code === code.trim().toUpperCase());
  }

  add(part: Part) {
    this.stock.update((all) => [...all, { ...part, code: part.code.trim().toUpperCase(), name: part.name.trim() }]);
  }
}
== solve src/part-form.ts
import { Component, inject, signal } from '@angular/core';
import { StockService } from './stock.service';

const empty = { code: '', name: '', shelf: '', qty: '', min: '' };
type Field = keyof typeof empty;

@Component({
  selector: 'app-part-form',
  template: `
    <section aria-labelledby="add-title">
      <h2 id="add-title">Add a part</h2>
      <form class="fields" (submit)="save($event)" novalidate>
        @for (f of fields; track f.key) {
          <div>
            <label>{{ f.label }}
              <input
                [type]="f.type"
                [value]="values()[f.key]"
                (input)="set(f.key, $any($event.target).value)"
                [attr.aria-invalid]="errors()[f.key] ? 'true' : null"
                [attr.aria-describedby]="errors()[f.key] ? f.key + '-error' : null"
              >
            </label>
            @if (errors()[f.key]) {
              <p class="error" [id]="f.key + '-error'">{{ errors()[f.key] }}</p>
            }
          </div>
        }
        <button type="submit">Add part</button>
      </form>
    </section>
  `,
})
export class PartForm {
  private readonly stock = inject(StockService);
  readonly fields: { key: Field; label: string; type: string }[] = [
    { key: 'code', label: 'Part code', type: 'text' },
    { key: 'name', label: 'Part name', type: 'text' },
    { key: 'shelf', label: 'On shelf', type: 'text' },
    { key: 'qty', label: 'Count', type: 'number' },
    { key: 'min', label: 'Minimum', type: 'number' },
  ];
  readonly values = signal({ ...empty });
  readonly errors = signal<Partial<Record<Field, string>>>({});

  set(key: Field, value: string) {
    this.values.update((v) => ({ ...v, [key]: value }));
  }

  save(event: Event) {
    event.preventDefault();
    const v = this.values();
    const errors: Partial<Record<Field, string>> = {};
    const whole = (text: string) => /^\d+$/.test(text.trim());
    if (!v.code.trim()) errors.code = 'Enter a code.';
    else if (this.stock.has(v.code)) errors.code = 'That code is already in stock.';
    if (!v.name.trim()) errors.name = 'Enter a name.';
    if (!v.shelf.trim()) errors.shelf = 'Enter a shelf.';
    if (!whole(v.qty)) errors.qty = 'Enter a whole number, 0 or more.';
    if (!whole(v.min)) errors.min = 'Enter a whole number, 0 or more.';
    this.errors.set(errors);
    if (Object.keys(errors).length) return;
    this.stock.add({ code: v.code, name: v.name, shelf: v.shelf.trim().toUpperCase(), qty: Number(v.qty), min: Number(v.min) });
    this.values.set({ ...empty });
  }
}
== solve src/app.ts
import { Component, computed, inject, signal } from '@angular/core';
import { StockService } from './stock.service';
import { ReserveForm } from './reserve-form';
import { PartForm } from './part-form';

@Component({
  selector: 'app-root',
  imports: [ReserveForm, PartForm],
  template: `
    <main>
      <h1>Stock room</h1>
      <div class="fields">
        <label>Search parts <input type="search" [value]="query()" (input)="query.set($any($event.target).value)"></label>
        <label>Shelf
          <select (change)="shelf.set($any($event.target).value)">
            <option value="">All shelves</option>
            @for (s of shelves(); track s) {
              <option [value]="s">{{ s }}</option>
            }
          </select>
        </label>
      </div>
      <p>Showing {{ shown().length }} of {{ stock.parts().length }} parts</p>
      <div class="scroll">
        <table>
          <caption>Spare parts</caption>
          <thead>
            <tr><th>Code</th><th>Name</th><th>Shelf</th><th class="num">In stock</th><th class="num">Available</th></tr>
          </thead>
          <tbody>
            @for (part of shown(); track part.code) {
              <tr>
                <td>{{ part.code }}</td>
                <td>{{ part.name }}</td>
                <td>{{ part.shelf }}</td>
                <td class="num">{{ part.qty }}</td>
                <td class="num">{{ part.available }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      @if (!shown().length) {
        <p>No parts match.</p>
      }
      <app-reserve-form />
      <app-part-form />
    </main>
  `,
})
export class App {
  readonly stock = inject(StockService);
  readonly query = signal('');
  readonly shelf = signal('');
  readonly shelves = computed(() => [...new Set(this.stock.parts().map((p) => p.shelf))].sort());
  readonly shown = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.stock
      .parts()
      .filter(
        (p) =>
          (!this.shelf() || p.shelf === this.shelf()) &&
          `${p.code} ${p.name}`.toLowerCase().includes(q),
      );
  });
}
== wrong src/stock.service.ts | comparing codes with their capitals
import { computed, Injectable, signal } from '@angular/core';
import { Part, sheet } from './parts';

export interface Reservation {
  id: number;
  job: string;
  code: string;
  qty: number;
}

function clean(rows: Part[]): Part[] {
  const byCode = new Map<string, Part>();
  for (const row of rows) {
    const code = row.code.trim().toUpperCase();
    const qty = Math.max(0, row.qty);
    const seen = byCode.get(code);
    if (seen) seen.qty += qty;
    else byCode.set(code, { ...row, code, name: row.name.trim(), qty });
  }
  return [...byCode.values()];
}

@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly stock = signal(clean(sheet));
  private readonly held = signal<Reservation[]>([]);
  private nextId = 1;

  readonly reservations = this.held.asReadonly();
  readonly parts = computed(() =>
    this.stock().map((part) => {
      const reserved = this.held()
        .filter((r) => r.code === part.code)
        .reduce((sum, r) => sum + r.qty, 0);
      return { ...part, available: part.qty - reserved };
    }),
  );

  /** Gives back what went wrong, or an empty string. */
  reserve(code: string, qty: number, job: string): string {
    const part = this.parts().find((p) => p.code === code);
    if (!part) return 'Choose a part.';
    if (!job.trim()) return 'Say which job it is for.';
    if (!Number.isInteger(qty) || qty < 1) return 'Quantity must be a whole number, 1 or more.';
    if (qty > part.available) return `Only ${part.available} available.`;
    this.held.update((all) => [...all, { id: this.nextId++, job: job.trim(), code, qty }]);
    return '';
  }

  release(id: number) {
    this.held.update((all) => all.filter((r) => r.id !== id));
  }

  has(code: string): boolean {
    return this.stock().some((p) => p.code === code);
  }

  add(part: Part) {
    this.stock.update((all) => [...all, { ...part, code: part.code.trim().toUpperCase(), name: part.name.trim() }]);
  }
}
== why
The same rule that cleaned the sheet, capitals for codes, has to guard the front door, or the duplicates come straight back. A message next to the box, tied to it by `aria-describedby`, is read out when someone lands on the box, so it works for a screen reader as well as for the eye.
@end

@milestone Know what to order
A part is **low** when what's **available** is below its minimum. Add a **Status** column saying `Low` or `OK` (colour may help, the word has to be there), and a checkbox labelled **Low stock only**.

At the top add a section with a list named **To reorder**, such as `CHN-009: order 2` (enough to get back to the minimum), and a line with `role="status"`: `2 parts need reordering`, `1 part needs reordering` or `Nothing needs reordering`.
== tests
{
const table = () => screen.getByRole('table', { name: 'Spare parts' });
const headers = () => within(table()).getAllByRole('columnheader').map((h) => h.textContent.trim());
const bodyRows = () => Array.from(table().querySelectorAll('tr')).filter((r) => r.querySelector('td'));
const cell = (code, column) => {
  const i = headers().indexOf(column);
  if (i < 0) throw new Error(`The table has no column called ${column}.`);
  const row = bodyRows().find((r) => r.children[headers().indexOf('Code')].textContent.trim() === code);
  if (!row) throw new Error(`The table has no row for ${code}.`);
  return row.children[i].textContent.replace(/\s+/g, ' ').trim();
};
const codes = () => bodyRows().map((r) => r.children[headers().indexOf('Code')].textContent.trim());
const fill = async (label, value) => {
  const box = screen.getByLabelText(label);
  await user.clear(box);
  if (value !== '') await user.type(box, String(value));
};
const reserve = async (code, qty, job) => {
  const select = screen.getByRole('combobox', { name: 'Part' });
  await user.selectOptions(select, Array.from(select.options).find((o) => o.textContent.includes(code)));
  await fill('Quantity', qty);
  await fill('Job number', job);
  await user.click(screen.getByRole('button', { name: 'Reserve' }));
};
const addPart = async (values) => {
  for (const [label, value] of Object.entries(values)) await fill(label, value);
  await user.click(screen.getByRole('button', { name: 'Add part' }));
};

const order = () => within(screen.getByRole('list', { name: 'To reorder' })).queryAllByRole('listitem').map((li) => li.textContent.replace(/\s+/g, ' ').trim()).sort();

test('low parts are marked and listed', () => {
  expect(cell('CHN-009', 'Status')).toBe('Low');
  expect(cell('CAB-001', 'Status')).toBe('OK');
  expect(order()).toEqual(['BRG-608: order 6', 'CHN-009: order 2']);
  expect(screen.getByRole('status')).toHaveTextContent('2 parts need reordering');
});
test('reserving can make a part low, and releasing undoes it', async () => {
  await reserve('CAB-001', 6, 'J-7');
  expect(cell('CAB-001', 'Status')).toBe('Low');
  expect(order()).toContain('CAB-001: order 1');
  expect(screen.getByRole('status')).toHaveTextContent('3 parts need reordering');
  await user.click(screen.getByRole('button', { name: 'Release J-7 CAB-001' }));
  expect(cell('CAB-001', 'Status')).toBe('OK');
});
test('exactly at the minimum is not low', async () => {
  await reserve('CAB-001', 5, 'J-8');
  expect(cell('CAB-001', 'Status')).toBe('OK');
});
test('the list can show only low parts', async () => {
  await user.click(screen.getByRole('checkbox', { name: 'Low stock only' }));
  expect(codes().sort()).toEqual(['BRG-608', 'CHN-009']);
});
test('it fits a phone', async () => {
  await viewport(390);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390);
});
}
== hint
`toOrder` is a `computed` in the service: filter the parts where `available < min` and work out `min - available`.
== hint
The status line is another `computed`, with a branch each for none, one and many.
== hint
A wide table can scroll inside its own box: wrap it in an element with `overflow-x: auto`, so the page itself doesn't scroll sideways.
== solve src/stock.service.ts
import { computed, Injectable, signal } from '@angular/core';
import { Part, sheet } from './parts';

export interface Reservation {
  id: number;
  job: string;
  code: string;
  qty: number;
}

function clean(rows: Part[]): Part[] {
  const byCode = new Map<string, Part>();
  for (const row of rows) {
    const code = row.code.trim().toUpperCase();
    const qty = Math.max(0, row.qty);
    const seen = byCode.get(code);
    if (seen) seen.qty += qty;
    else byCode.set(code, { ...row, code, name: row.name.trim(), qty });
  }
  return [...byCode.values()];
}

@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly stock = signal(clean(sheet));
  private readonly held = signal<Reservation[]>([]);
  private nextId = 1;

  readonly reservations = this.held.asReadonly();
  readonly parts = computed(() =>
    this.stock().map((part) => {
      const reserved = this.held()
        .filter((r) => r.code === part.code)
        .reduce((sum, r) => sum + r.qty, 0);
      return { ...part, available: part.qty - reserved };
    }),
  );

  /** Gives back what went wrong, or an empty string. */
  reserve(code: string, qty: number, job: string): string {
    const part = this.parts().find((p) => p.code === code);
    if (!part) return 'Choose a part.';
    if (!job.trim()) return 'Say which job it is for.';
    if (!Number.isInteger(qty) || qty < 1) return 'Quantity must be a whole number, 1 or more.';
    if (qty > part.available) return `Only ${part.available} available.`;
    this.held.update((all) => [...all, { id: this.nextId++, job: job.trim(), code, qty }]);
    return '';
  }

  release(id: number) {
    this.held.update((all) => all.filter((r) => r.id !== id));
  }

  has(code: string): boolean {
    return this.stock().some((p) => p.code === code.trim().toUpperCase());
  }

  add(part: Part) {
    this.stock.update((all) => [...all, { ...part, code: part.code.trim().toUpperCase(), name: part.name.trim() }]);
  }

  readonly toOrder = computed(() =>
    this.parts()
      .filter((p) => p.available < p.min)
      .map((p) => ({ code: p.code, count: p.min - p.available })),
  );
}
== solve src/app.ts
import { Component, computed, inject, signal } from '@angular/core';
import { StockService } from './stock.service';
import { ReserveForm } from './reserve-form';
import { PartForm } from './part-form';

@Component({
  selector: 'app-root',
  imports: [ReserveForm, PartForm],
  template: `
    <main>
      <h1>Stock room</h1>
      <section aria-labelledby="order-title">
        <h2 id="order-title">To reorder</h2>
        <p role="status">{{ summary() }}</p>
        <ul aria-label="To reorder">
          @for (item of stock.toOrder(); track item.code) {
            <li>{{ item.code }}: order {{ item.count }}</li>
          }
        </ul>
      </section>
      <div class="fields">
        <label>Search parts <input type="search" [value]="query()" (input)="query.set($any($event.target).value)"></label>
        <label>Shelf
          <select (change)="shelf.set($any($event.target).value)">
            <option value="">All shelves</option>
            @for (s of shelves(); track s) {
              <option [value]="s">{{ s }}</option>
            }
          </select>
        </label>
        <label class="check"><input type="checkbox" (change)="lowOnly.set($any($event.target).checked)"> Low stock only</label>
      </div>
      <p>Showing {{ shown().length }} of {{ stock.parts().length }} parts</p>
      <div class="scroll">
        <table>
          <caption>Spare parts</caption>
          <thead>
            <tr><th>Code</th><th>Name</th><th>Shelf</th><th class="num">In stock</th><th class="num">Available</th><th>Status</th></tr>
          </thead>
          <tbody>
            @for (part of shown(); track part.code) {
              <tr>
                <td>{{ part.code }}</td>
                <td>{{ part.name }}</td>
                <td>{{ part.shelf }}</td>
                <td class="num">{{ part.qty }}</td>
                <td class="num">{{ part.available }}</td>
                <td [class.low]="part.available < part.min">{{ part.available < part.min ? 'Low' : 'OK' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      @if (!shown().length) {
        <p>No parts match.</p>
      }
      <app-reserve-form />
      <app-part-form />
    </main>
  `,
})
export class App {
  readonly stock = inject(StockService);
  readonly query = signal('');
  readonly shelf = signal('');
  readonly lowOnly = signal(false);
  readonly shelves = computed(() => [...new Set(this.stock.parts().map((p) => p.shelf))].sort());
  readonly shown = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.stock
      .parts()
      .filter(
        (p) =>
          (!this.shelf() || p.shelf === this.shelf()) &&
          (!this.lowOnly() || p.available < p.min) &&
          `${p.code} ${p.name}`.toLowerCase().includes(q),
      );
  });
  readonly summary = computed(() => {
    const n = this.stock.toOrder().length;
    return n === 0 ? 'Nothing needs reordering' : n === 1 ? '1 part needs reordering' : `${n} parts need reordering`;
  });
}
== wrong src/stock.service.ts | judging by the shelf count and ignoring what is promised
import { computed, Injectable, signal } from '@angular/core';
import { Part, sheet } from './parts';

export interface Reservation {
  id: number;
  job: string;
  code: string;
  qty: number;
}

function clean(rows: Part[]): Part[] {
  const byCode = new Map<string, Part>();
  for (const row of rows) {
    const code = row.code.trim().toUpperCase();
    const qty = Math.max(0, row.qty);
    const seen = byCode.get(code);
    if (seen) seen.qty += qty;
    else byCode.set(code, { ...row, code, name: row.name.trim(), qty });
  }
  return [...byCode.values()];
}

@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly stock = signal(clean(sheet));
  private readonly held = signal<Reservation[]>([]);
  private nextId = 1;

  readonly reservations = this.held.asReadonly();
  readonly parts = computed(() =>
    this.stock().map((part) => {
      const reserved = this.held()
        .filter((r) => r.code === part.code)
        .reduce((sum, r) => sum + r.qty, 0);
      return { ...part, available: part.qty - reserved };
    }),
  );

  /** Gives back what went wrong, or an empty string. */
  reserve(code: string, qty: number, job: string): string {
    const part = this.parts().find((p) => p.code === code);
    if (!part) return 'Choose a part.';
    if (!job.trim()) return 'Say which job it is for.';
    if (!Number.isInteger(qty) || qty < 1) return 'Quantity must be a whole number, 1 or more.';
    if (qty > part.available) return `Only ${part.available} available.`;
    this.held.update((all) => [...all, { id: this.nextId++, job: job.trim(), code, qty }]);
    return '';
  }

  release(id: number) {
    this.held.update((all) => all.filter((r) => r.id !== id));
  }

  has(code: string): boolean {
    return this.stock().some((p) => p.code === code.trim().toUpperCase());
  }

  add(part: Part) {
    this.stock.update((all) => [...all, { ...part, code: part.code.trim().toUpperCase(), name: part.name.trim() }]);
  }

  readonly toOrder = computed(() =>
    this.parts()
      .filter((p) => p.qty < p.min)
      .map((p) => ({ code: p.code, count: p.min - p.qty })),
  );
}
== why
The warning follows **available**, so Meera hears about the shortage when the part is promised, not when the shelf is bare. That can order early if a job is cancelled. For a workshop where a missing chain means a bike stays another day, early is the cheaper mistake.
@end
