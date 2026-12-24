/** A small expect(). Messages say what was wanted and what was there, in words a beginner can act on. */
type Any = any; // eslint-disable-line
/** Stands in for a value inside toEqual and friends: expect.any(Number), expect.stringMatching(/x/). */
class Like {
  test: (v: Any) => boolean;
  constructor(test: (v: Any) => boolean) {
    this.test = test;
  }
}
export const LIKE = {
  anything: () => new Like((v) => v !== null && v !== undefined),
  any: (c: Any) => new Like((v) => (v !== null && v !== undefined && Object(v) instanceof c) || v?.constructor === c),
  stringContaining: (s: string) => new Like((v) => typeof v === 'string' && v.includes(s)),
  stringMatching: (r: RegExp | string) => new Like((v) => typeof v === 'string' && new RegExp(r).test(v)),
  arrayContaining: (xs: Any[]) => new Like((v) => Array.isArray(v) && xs.every((x) => v.some((y) => same(y, x)))),
  objectContaining: (o: Any) => new Like((v) => partial(v, o)),
};
export function same(a: Any, b: Any): boolean {
  if (b instanceof Like) return b.test(a);
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (a instanceof Date && b instanceof Date) return +a === +b;
  if (a instanceof Set && b instanceof Set) return a.size === b.size && [...a].every((x) => b.has(x));
  if (a instanceof Map && b instanceof Map) return a.size === b.size && [...a].every(([k, v]) => same(v, b.get(k)));
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a).filter((k) => a[k] !== undefined),
    kb = Object.keys(b).filter((k) => b[k] !== undefined);
  return ka.length === kb.length && ka.every((k) => same(a[k], b[k]));
}
const partial = (a: Any, b: Any): boolean =>
  b instanceof Like
    ? b.test(a)
    : b && typeof b === 'object' && !Array.isArray(b)
      ? !!a && typeof a === 'object' && Object.keys(b).every((k) => partial(a[k], b[k]))
      : Array.isArray(b)
        ? Array.isArray(a) && a.length === b.length && b.every((x, i) => partial(a[i], x))
        : same(a, b);
const visible = (e: Any) => {
  if (!(e instanceof Element) || !e.isConnected) return false;
  for (let x: Element | null = e; x; x = x.parentElement) {
    const c = getComputedStyle(x);
    if (
      c.display === 'none' ||
      (x === e && (c.visibility === 'hidden' || c.visibility === 'collapse')) ||
      c.opacity === '0' ||
      (x as HTMLElement).hidden
    )
      return false;
    if (x instanceof HTMLDetailsElement && !x.open && e !== x && !e.closest('summary')) return false;
  }
  return true;
};
const txt = (e: Any) =>
  String(e?.textContent ?? '')
    .replace(/\s+/g, ' ')
    .trim();
export function makeExpect(
  show: (v: Any, d?: number) => string,
  nameOf: (e: Any) => string = (e) => e?.getAttribute?.('aria-label') ?? e?.textContent ?? '',
) {
  const s = (v: Any) => show(v, 1);
  const expect = (got: Any, note?: string) => {
    const build = (not: boolean) => {
      const say = (ok: boolean, m: string) => {
        if (ok === not) throw new Error(note ?? (not ? m.replace('Expected ', 'Did not expect ') : m));
      };
      const has = (v: Any, w: Any) =>
        typeof v === 'string'
          ? w instanceof RegExp
            ? w.test(v)
            : v.includes(String(w))
          : v instanceof Set || v instanceof Map
            ? v.has(w)
            : v?.classList && v.contains
              ? v.contains(w)
              : Array.from(v ?? []).some((x) => same(x, w));
      return {
        toBe: (w: Any) => say(Object.is(got, w), `Expected ${s(w)}, got ${s(got)}`),
        toEqual: (w: Any) => say(same(got, w), `Expected ${s(w)}, got ${s(got)}`),
        toMatchObject: (w: Any) => say(partial(got, w), `Expected an object with ${s(w)}, got ${s(got)}`),
        toBeTruthy: () => say(!!got, `Expected something truthy, got ${s(got)}`),
        toBeFalsy: () => say(!got, `Expected something falsy, got ${s(got)}`),
        toBeNull: () => say(got === null, `Expected null, got ${s(got)}`),
        toBeUndefined: () => say(got === undefined, `Expected undefined, got ${s(got)}`),
        toBeDefined: () => say(got !== undefined, 'Expected a value, got undefined'),
        toContain: (w: Any) => say(has(got, w), `Expected ${s(got)} to contain ${s(w)}`),
        toMatch: (w: Any) => say(has(String(got), w), `Expected ${s(got)} to match ${String(w)}`),
        toHaveLength: (n: number) => say(got?.length === n, `Expected ${n} items, got ${got?.length}`),
        toBeGreaterThan: (n: number) => say(got > n, `Expected more than ${n}, got ${s(got)}`),
        toBeGreaterThanOrEqual: (n: number) => say(got >= n, `Expected at least ${n}, got ${s(got)}`),
        toBeLessThan: (n: number) => say(got < n, `Expected less than ${n}, got ${s(got)}`),
        toBeLessThanOrEqual: (n: number) => say(got <= n, `Expected at most ${n}, got ${s(got)}`),
        toBeCloseTo: (n: number, d = 2) => say(Math.abs(got - n) < 10 ** -d / 2, `Expected about ${n}, got ${s(got)}`),
        toBeInstanceOf: (c: Any) => say(got instanceof c, `Expected ${c.name}, got ${s(got)}`),
        toThrow: (w?: Any) => {
          let e: Any;
          try {
            got();
          } catch (x) {
            e = x;
          }
          say(
            !!e && (w === undefined || has(String(e.message), w)),
            e ? `Expected an error matching ${String(w)}, got "${e.message}"` : 'Expected an error, but nothing was thrown',
          );
        },
        toBeInTheDocument: () =>
          say(
            got instanceof Element && got.isConnected,
            got ? `Expected ${s(got)} to be on the page` : 'Expected an element on the page, but nothing matched',
          ),
        toBeVisible: () => say(visible(got), got ? `Expected ${s(got)} to be visible` : 'Expected a visible element, but nothing matched'),
        toHaveTextContent: (w: Any) => say(has(txt(got), w), `Expected the text ${w instanceof RegExp ? w : s(w)}, got ${s(txt(got))}`),
        toHaveAttribute: (n: string, v?: Any) =>
          say(
            !!got?.hasAttribute?.(n) &&
              (v === undefined ||
                (v instanceof RegExp
                  ? v.test(got.getAttribute(n))
                  : v instanceof Like
                    ? v.test(got.getAttribute(n))
                    : got.getAttribute(n) === String(v))),
            `Expected ${n}${v === undefined ? '' : `=${s(v)}`}, got ${got?.hasAttribute?.(n) ? s(got.getAttribute(n)) : 'no such attribute'}`,
          ),
        toHaveValue: (v: Any) =>
          say(
            same(got?.type === 'number' ? (got.value === '' ? null : +got.value) : got?.value, v),
            `Expected the value ${s(v)}, got ${s(got?.value)}`,
          ),
        toBeChecked: () => say(got?.checked === true || got?.getAttribute?.('aria-checked') === 'true', `Expected ${s(got)} to be checked`),
        toBeDisabled: () =>
          say(!!got?.matches?.(':disabled') || got?.getAttribute?.('aria-disabled') === 'true', `Expected ${s(got)} to be disabled`),
        toBeEnabled: () => say(!got?.matches?.(':disabled'), `Expected ${s(got)} to be enabled`),
        toHaveFocus: () => say(document.activeElement === got, `Expected focus on ${s(got)}, but it's on ${s(document.activeElement)}`),
        toHaveClass: (...c: string[]) =>
          say(
            c.every((x) => got?.classList?.contains(x)),
            `Expected the class ${c.join(' ')}, got ${s(got?.className)}`,
          ),
        toHaveStyle: (o: Record<string, string>) => {
          const c = getComputedStyle(got) as Any;
          for (const [k, v] of Object.entries(o))
            say(c[k] === v || c.getPropertyValue(k) === v, `Expected ${k} to be ${v}, got ${c[k] ?? c.getPropertyValue(k)}`);
        },
        toBeInvalid: () =>
          say(
            got?.getAttribute?.('aria-invalid') === 'true' || got?.checkValidity?.() === false,
            `Expected ${s(got)} to be marked invalid`,
          ),
        toHaveAccessibleName: (w: Any) =>
          say(
            got instanceof Element && has(nameOf(got).trim(), w),
            `Expected the name ${String(w)}, got ${s(got instanceof Element ? nameOf(got) : got)}`,
          ),
      };
    };
    return { ...build(false), not: build(true) };
  };
  return Object.assign(expect, LIKE);
}
