const str = (x) => { try { return typeof x === 'string' ? JSON.stringify(x) : JSON.stringify(x) ?? String(x); } catch { return String(x); } };
export class AssertionError extends Error { constructor(m) { super(m); this.name = 'AssertionError'; this.code = 'ERR_ASSERTION'; } }
const fail = (m, d) => { throw m instanceof Error ? m : new AssertionError(m ?? d); };
export const ok = (v, m) => { if (!v) fail(m, `Expected a truthy value, got ${str(v)}`); };
export const strictEqual = (a, b, m) => { if (!Object.is(a, b)) fail(m, `Expected ${str(b)}, got ${str(a)}`); }, equal = strictEqual;
export const notStrictEqual = (a, b, m) => { if (Object.is(a, b)) fail(m, `Expected a value other than ${str(b)}`); };
export const deepStrictEqual = (a, b, m) => { if (str(a) !== str(b)) fail(m, `Expected ${str(b)}, got ${str(a)}`); }, deepEqual = deepStrictEqual;
export const throws = (f, m) => { try { f(); } catch { return; } fail(typeof m === 'string' ? m : undefined, 'Expected the function to throw'); };
export const rejects = async (p, m) => { try { await (typeof p === 'function' ? p() : p); } catch { return; } fail(typeof m === 'string' ? m : undefined, 'Expected the promise to reject'); };
const assert = Object.assign((v, m) => ok(v, m), { ok, equal, strictEqual, notStrictEqual, deepEqual, deepStrictEqual, throws, rejects, AssertionError });
export const strict = assert; export default assert;
