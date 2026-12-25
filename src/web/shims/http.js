// A small stand-in for Node's http module. Requests come from the page, not from a socket,
// but the request and response objects behave like Node's, so node:http and Express code runs unchanged.
import { EventEmitter } from 'events';
import { Buffer } from 'buffer';
import { Readable, Writable } from 'readable-stream';

export const METHODS = ['ACL', 'BIND', 'CHECKOUT', 'CONNECT', 'COPY', 'DELETE', 'GET', 'HEAD', 'LINK', 'LOCK', 'M-SEARCH', 'MERGE', 'MKACTIVITY', 'MKCALENDAR', 'MKCOL', 'MOVE', 'NOTIFY', 'OPTIONS', 'PATCH', 'POST', 'PROPFIND', 'PROPPATCH', 'PURGE', 'PUT', 'QUERY', 'REBIND', 'REPORT', 'SEARCH', 'SOURCE', 'SUBSCRIBE', 'TRACE', 'UNBIND', 'UNLINK', 'UNLOCK', 'UNSUBSCRIBE'];
export const STATUS_CODES = { 100: 'Continue', 101: 'Switching Protocols', 200: 'OK', 201: 'Created', 202: 'Accepted', 204: 'No Content', 206: 'Partial Content', 301: 'Moved Permanently', 302: 'Found', 303: 'See Other', 304: 'Not Modified', 307: 'Temporary Redirect', 308: 'Permanent Redirect', 400: 'Bad Request', 401: 'Unauthorized', 402: 'Payment Required', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 406: 'Not Acceptable', 408: 'Request Timeout', 409: 'Conflict', 410: 'Gone', 411: 'Length Required', 412: 'Precondition Failed', 413: 'Payload Too Large', 414: 'URI Too Long', 415: 'Unsupported Media Type', 416: 'Range Not Satisfiable', 418: "I'm a Teapot", 422: 'Unprocessable Entity', 425: 'Too Early', 426: 'Upgrade Required', 428: 'Precondition Required', 429: 'Too Many Requests', 500: 'Internal Server Error', 501: 'Not Implemented', 502: 'Bad Gateway', 503: 'Service Unavailable', 504: 'Gateway Timeout' };

const socket = () => Object.assign(new EventEmitter(), { remoteAddress: '127.0.0.1', encrypted: false, readable: true, writable: true, destroyed: false, setTimeout() { return this; }, destroy() { this.destroyed = true; return this; }, setNoDelay() { return this; }, setKeepAlive() { return this; } });

export function IncomingMessage(opt = {}) {
  Readable.call(this, { highWaterMark: 65536 });
  this.method = opt.method ?? 'GET'; this.url = opt.url ?? '/'; this.headers = opt.headers ?? {}; this.rawHeaders = Object.entries(this.headers).flat();
  this.httpVersion = '1.1'; this.httpVersionMajor = 1; this.httpVersionMinor = 1; this.complete = false; this.socket = this.connection = opt.socket ?? socket(); this._body = opt.body;
}
IncomingMessage.prototype = Object.create(Readable.prototype, { constructor: { value: IncomingMessage, writable: true, configurable: true } });
IncomingMessage.prototype._read = function () { if (this._body?.length) this.push(this._body); this._body = undefined; this.complete = true; this.push(null); };
IncomingMessage.prototype.setTimeout = function () { return this; };

const alreadySent = () => Object.assign(new Error('Cannot set headers after they are sent to the client'), { code: 'ERR_HTTP_HEADERS_SENT' });
export function ServerResponse(req) {
  Writable.call(this); this.req = req; this.statusCode = 200; this.statusMessage = ''; this.headersSent = false; this.sendDate = true; this.finished = false;
  this._h = new Map(); this._chunks = []; this.socket = this.connection = req.socket;
}
ServerResponse.prototype = Object.create(Writable.prototype, { constructor: { value: ServerResponse, writable: true, configurable: true } });
Object.assign(ServerResponse.prototype, {
  setHeader(k, v) { if (this.headersSent) throw alreadySent(); this._h.set(String(k).toLowerCase(), [k, v]); return this; },
  appendHeader(k, v) { const old = this.getHeader(k); return this.setHeader(k, old === undefined ? v : [].concat(old, v)); },
  setHeaders(h) { for (const [k, v] of h) this.setHeader(k, v); return this; },
  getHeader(k) { return this._h.get(String(k).toLowerCase())?.[1]; }, hasHeader(k) { return this._h.has(String(k).toLowerCase()); },
  removeHeader(k) { if (this.headersSent) throw alreadySent(); this._h.delete(String(k).toLowerCase()); },
  getHeaders() { return Object.fromEntries([...this._h].map(([k, [, v]]) => [k, v])); }, getHeaderNames() { return [...this._h.keys()]; },
  writeHead(code, msg, headers) { if (this.headersSent) throw alreadySent(); if (typeof msg === 'object') { headers = msg; msg = undefined; } this.statusCode = code; if (msg) this.statusMessage = msg; if (headers) for (const [k, v] of Object.entries(headers)) this.setHeader(k, v); this.headersSent = true; this._live(); return this; },
  flushHeaders() { if (!this.headersSent) this.headersSent = true; this._live(); }, writeContinue() {}, writeProcessing() {}, setTimeout() { return this; }, addTrailers() {}, assignSocket() {}, detachSocket() {},
  _live() { this.onhead?.(); this.onhead = undefined; },
  _write(chunk, enc, cb) { if (!this.headersSent) { this.headersSent = true; } this._live(); const b = typeof chunk === 'string' ? Buffer.from(chunk, enc === 'buffer' ? 'utf8' : enc) : chunk; this._chunks.push(b); this.ondata?.(b); cb(); },
  end(chunk, enc, cb) { if (typeof chunk === 'function') { cb = chunk; chunk = undefined; } if (typeof enc === 'function') { cb = enc; enc = undefined; } if (!this.headersSent) this.headersSent = true; this._live(); this.finished = true; return Writable.prototype.end.call(this, chunk ?? undefined, enc, cb); },
});

export class Server extends EventEmitter {
  constructor(opts, listener) { super(); const l = typeof opts === 'function' ? opts : listener; if (l) this.on('request', l); this.listening = false; this.running = new Set(); }
  listen(port, ...rest) {
    const cb = rest.find((x) => typeof x === 'function'); if (port && typeof port === 'object') port = port.port; this.port = Number(port) || 3000; this.listening = true;
    globalThis.__pzServe(this.port, (r) => this.inject(r)); queueMicrotask(() => { this.emit('listening'); cb?.(); }); return this;
  }
  address() { return { port: this.port, family: 'IPv4', address: '127.0.0.1' }; }
  close(cb) { this.listening = false; globalThis.__pzServe(this.port, null); if (cb) this.once('close', cb); this.closing = true; queueMicrotask(() => this.settle()); return this; }
  /* As in Node: no new requests, and 'close' comes when the last running one has been answered. */
  settle() { if (this.closing && !this.running.size) { this.closing = false; this.emit('close'); } }
  closeAllConnections() { for (const res of [...this.running]) res.emit('close'); } setTimeout() { return this; } ref() { return this; } unref() { return this; }
  inject({ method, url, headers, body }) {
    return new Promise((done) => {
      const buf = body === undefined || body === null ? undefined : Buffer.from(body), h = { host: 'localhost:' + this.port, ...headers }; if (buf && !h['transfer-encoding']) h['content-length'] ??= String(buf.length);
      const req = new IncomingMessage({ method, url, headers: h, body: buf }), res = new ServerResponse(req); this.running.add(res); res.on('close', () => { this.running.delete(res); this.settle(); });
      const head = () => { const out = []; for (const [k, v] of res._h.values()) for (const x of [].concat(v)) out.push([String(k), String(x)]); return { status: res.statusCode, statusText: res.statusMessage || STATUS_CODES[res.statusCode] || '', headers: out }; };
      let ctl; const stream = new ReadableStream({ start(c) { ctl = c; }, cancel() { req.emit('close'); res.emit('close'); } });
      res.onhead = () => done({ ...head(), stream }); res.ondata = (b) => { try { ctl.enqueue(new Uint8Array(b)); } catch { /* the page stopped listening */ } };
      res.on('finish', () => { try { ctl.close(); } catch { /* already closed */ } res.emit('close'); });
      if (this.listenerCount('upgrade') && String(h.upgrade).toLowerCase() === 'websocket') this.emit('upgrade', req, req.socket, Buffer.alloc(0)); else this.emit('request', req, res);
    });
  }
}
export const createServer = (...a) => new Server(...a);
export class Agent {} export const globalAgent = new Agent();
export default { METHODS, STATUS_CODES, IncomingMessage, ServerResponse, Server, createServer, Agent, globalAgent };
