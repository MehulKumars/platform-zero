export const setTimeout = (ms, v) => new Promise((r) => globalThis.setTimeout(() => r(v), ms)), setImmediate = (v) => new Promise((r) => globalThis.setTimeout(() => r(v), 0));
export async function* setInterval(ms, v) { for (;;) { await setTimeout(ms); yield v; } }
export default { setTimeout, setImmediate, setInterval };
