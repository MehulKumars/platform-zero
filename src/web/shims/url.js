import u from 'url/';
export const parse = u.parse, resolve = u.resolve, format = (x, o) => (x instanceof globalThis.URL ? x.href : u.format(x, o)), Url = u.Url;
export const URL = globalThis.URL, URLSearchParams = globalThis.URLSearchParams;
export const fileURLToPath = (x) => new globalThis.URL(x).pathname, pathToFileURL = (p) => new globalThis.URL('file://' + p);
export default { parse, resolve, format, Url, URL, URLSearchParams, fileURLToPath, pathToFileURL };
