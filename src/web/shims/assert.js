const str = (x) => { try { return typeof x === 'string' ? JSON.stringify(x) : x instanceof Error ? String(x) : (JSON.stringify(x, (_k, v) => (typeof v === 'bigint' ? `${v}n` : v instanceof Map || v instanceof Set ? [...v] : v)) ?? String(x)); } catch { return String(x); } };
export class AssertionError extends Error { constructor(o) { super(typeof o === 'object' ? o.message : o); this.name = 'AssertionError'; this.code = 'ERR_ASSERTION'; if (typeof o === 'object') Object.assign(this, o); } }
const stop = (m, d, actual, expected) => { throw m instanceof Error ? m : new AssertionError({ message: m ?? d, actual, expected }); };
const isObj = (x) => x !== null && typeof x === 'object';
/** Deep equality in Node's way: key order doesn't matter; the strict version also compares types and prototypes. */
const same = (a, b, strict, seen = new Map()) => {
  if (strict ? Object.is(a, b) : a == b || (a !== a && b !== b)) return true;
  if (!isObj(a) || !isObj(b)) return false;
  if (strict && Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (seen.get(a) === b) return true;
  seen.set(a, b);
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (a instanceof RegExp && b instanceof RegExp) return String(a) === String(b);
  if (a instanceof Error && b instanceof Error && (a.message !== b.message || a.name !== b.name)) return false;
  if (a instanceof Map && b instanceof Map) return a.size === b.size && [...a].every(([k, v]) => b.has(k) && same(v, b.get(k), strict, seen));
  if (a instanceof Set && b instanceof Set) return a.size === b.size && [...a].every((x) => b.has(x) || [...b].some((y) => same(x, y, strict, seen)));
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => Object.hasOwn(b, k) && same(a[k], b[k], strict, seen));
};
/** Does an error fit what was asked for: a class, a pattern, an object of properties, or a function? */
const fits = (e, want) => {
  if (want === undefined || typeof want === 'string') return;
  if (want instanceof RegExp) { if (!want.test(String(e))) stop(undefined, `The error ${str(e)} doesn't match ${want}`, e, want); return; }
  if (typeof want === 'function') { if (want.prototype !== undefined && e instanceof want) return; if (Error.isPrototypeOf(want) || want === Error) throw e; if (want.call({}, e) !== true) stop(undefined, 'The check function did not return true for the error', e, want); return; }
  for (const k of Object.keys(want)) if (!(want[k] instanceof RegExp && typeof e?.[k] === 'string' ? want[k].test(e[k]) : same(e?.[k], want[k], true))) stop(undefined, `Expected the error's ${k} to be ${str(want[k])}, got ${str(e?.[k])}`, e, want);
};
const note = (want, m) => (typeof want === 'string' ? want : m);

export const ok = (v, m) => { if (!v) stop(m, `Expected a truthy value, got ${str(v)}`, v, true); };
export const fail = (m = 'Failed') => stop(m);
export const strictEqual = (a, b, m) => { if (!Object.is(a, b)) stop(m, `Expected ${str(b)}, got ${str(a)}`, a, b); };
export const notStrictEqual = (a, b, m) => { if (Object.is(a, b)) stop(m, `Expected a value other than ${str(b)}`, a, b); };
export const equal = (a, b, m) => { if (!(a == b || (a !== a && b !== b))) stop(m, `Expected ${str(b)}, got ${str(a)}`, a, b); };
export const notEqual = (a, b, m) => { if (a == b || (a !== a && b !== b)) stop(m, `Expected a value other than ${str(b)}`, a, b); };
export const deepStrictEqual = (a, b, m) => { if (!same(a, b, true)) stop(m, `Expected ${str(b)}, got ${str(a)}`, a, b); };
export const notDeepStrictEqual = (a, b, m) => { if (same(a, b, true)) stop(m, `Expected something different from ${str(b)}`, a, b); };
export const deepEqual = (a, b, m) => { if (!same(a, b, false)) stop(m, `Expected ${str(b)}, got ${str(a)}`, a, b); };
export const notDeepEqual = (a, b, m) => { if (same(a, b, false)) stop(m, `Expected something different from ${str(b)}`, a, b); };
export const match = (s, r, m) => { if (typeof s !== 'string' || !r.test(s)) stop(m, `Expected ${str(s)} to match ${r}`, s, r); };
export const doesNotMatch = (s, r, m) => { if (typeof s === 'string' && r.test(s)) stop(m, `Expected ${str(s)} not to match ${r}`, s, r); };
export const throws = (f, want, m) => { let e, threw = false; try { f(); } catch (x) { e = x; threw = true; } if (!threw) stop(note(want, m), 'Expected the function to throw'); fits(e, want); };
export const doesNotThrow = (f, want, m) => { try { f(); } catch (e) { stop(note(want, m), `Expected no error, got ${str(e)}`, e); } };
export const rejects = async (p, want, m) => { let e, threw = false; try { await (typeof p === 'function' ? p() : p); } catch (x) { e = x; threw = true; } if (!threw) stop(note(want, m), 'Expected the promise to reject'); fits(e, want); };
export const doesNotReject = async (p, want, m) => { try { await (typeof p === 'function' ? p() : p); } catch (e) { stop(note(want, m), `Expected no rejection, got ${str(e)}`, e); } };
export const ifError = (v) => { if (v !== null && v !== undefined) throw v; };

const all = { ok, fail, throws, doesNotThrow, rejects, doesNotReject, match, doesNotMatch, ifError, strictEqual, notStrictEqual, deepStrictEqual, notDeepStrictEqual, AssertionError };
/** node:assert/strict, where equal means strictEqual. */
export const strict = Object.assign((v, m) => ok(v, m), all, { equal: strictEqual, notEqual: notStrictEqual, deepEqual: deepStrictEqual, notDeepEqual: notDeepStrictEqual });
strict.strict = strict;
const assert = Object.assign((v, m) => ok(v, m), all, { equal, notEqual, deepEqual, notDeepEqual, strict });
export default assert;
