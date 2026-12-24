const ch = { hasSubscribers: false, publish() {}, subscribe() {}, unsubscribe() {} };
const trace = { hasSubscribers: false, start: ch, end: ch, asyncStart: ch, asyncEnd: ch, error: ch, traceSync: (f, _c, t, ...a) => f.apply(t, a), tracePromise: (f, _c, t, ...a) => f.apply(t, a), traceCallback: (f, _p, _c, t, ...a) => f.apply(t, a), subscribe() {}, unsubscribe() {} };
export const channel = () => ch, hasSubscribers = () => false, tracingChannel = () => trace;
export default { channel, hasSubscribers, tracingChannel };
