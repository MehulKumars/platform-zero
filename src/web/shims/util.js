import util from 'util/';
export const { inspect, format, inherits, deprecate, isDeep, types, callbackify, debuglog } = util;
export const promisify = (f) => (...a) => new Promise((ok, no) => f(...a, (e, v) => (e ? no(e) : ok(v))));
export const isDeepStrictEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const TextEncoder = globalThis.TextEncoder, TextDecoder = globalThis.TextDecoder;
export const stripVTControlCharacters = (s) => s.replace(/\u001b\[[0-9;]*m/g, '');
export const styleText = (_f, s) => s;
export default { ...util, promisify, isDeepStrictEqual, TextEncoder: globalThis.TextEncoder, TextDecoder: globalThis.TextDecoder, stripVTControlCharacters, styleText };
