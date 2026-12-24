// Enough for request context: the value is visible until the callback (or its promise) finishes.
export class AsyncLocalStorage { run(v, f, ...a) { const old = this.v; this.v = v; let r; try { r = f(...a); } catch (e) { this.v = old; throw e; } if (r?.then) return r.finally(() => { this.v = old; }); this.v = old; return r; } getStore() { return this.v; } enterWith(v) { this.v = v; } exit(f, ...a) { return this.run(undefined, f, ...a); } }
export class AsyncResource { constructor() {} runInAsyncScope(f, t, ...a) { return f.apply(t, a); } emitDestroy() { return this; } bind(f) { return f; } static bind(f) { return f; } }
export default { AsyncLocalStorage, AsyncResource };
