// The buffer package, plus the url-safe base64 that Node has and it lacks.
import { Buffer as B, constants, kMaxLength, SlowBuffer } from 'buffer/';
const is = (e) => String(e).toLowerCase() === 'base64url';
const from = B.from, str = B.prototype.toString, enc = B.isEncoding, len = B.byteLength;
const plain = (s) => { const x = String(s).replace(/-/g, '+').replace(/_/g, '/'); return x + '='.repeat((4 - (x.length % 4)) % 4); };
if (!enc('base64url')) {
  B.from = (v, e, l) => (typeof v === 'string' && is(e) ? from(plain(v), 'base64') : from(v, e, l));
  B.prototype.toString = function (e, a, z) { return is(e) ? str.call(this, 'base64', a, z).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : str.call(this, e, a, z); };
  B.isEncoding = (e) => is(e) || enc(e);
  B.byteLength = (v, e) => (typeof v === 'string' && is(e) ? B.from(v, e).length : len(v, e));
}
export { B as Buffer, constants, kMaxLength, SlowBuffer };
export default { Buffer: B, constants, kMaxLength, SlowBuffer };
