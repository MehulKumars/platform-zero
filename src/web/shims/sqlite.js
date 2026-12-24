// node:sqlite (DatabaseSync) on top of sql.js. The SQL engine is the real SQLite; only the way it's opened differs.
const fix = (v) => (typeof v === 'boolean' ? Number(v) : v === undefined ? null : typeof v === 'bigint' ? Number(v) : v);
const bind = (a) => { if (a.length && a[0] && typeof a[0] === 'object' && !(a[0] instanceof Uint8Array) && !Array.isArray(a[0])) { const o = {}; for (const [k, v] of Object.entries(a[0])) for (const p of /^[$:@]/.test(k) ? [k] : ['$' + k, ':' + k, '@' + k]) o[p] = fix(v); return o; } for (const v of a) if (v !== null && typeof v === 'object' && !(v instanceof Uint8Array)) throw new TypeError(`Provided value cannot be bound to SQLite parameter ${a.indexOf(v) + 1}.`); return a.map(fix); };
// Node gives rows without a prototype, which matters when they're handed to a Client Component.
const row = (o) => Object.assign(Object.create(null), o);
const err = (e, sql) => Object.assign(new Error(e.message), { code: 'ERR_SQLITE_ERROR', sql });
export class StatementSync {
  constructor(db, sql) { this.db = db; this.sourceSQL = sql; try { this.st = db._db.prepare(sql); } catch (e) { throw err(e, sql); } }
  _run(a, f) { try { this.st.reset(); this.st.bind(bind(a)); return f(); } catch (e) { throw e instanceof TypeError ? e : err(e, this.sourceSQL); } finally { this.st.reset(); this.db._note(this.sourceSQL, a); } }
  all(...a) { return this._run(a, () => { const r = []; while (this.st.step()) r.push(row(this.st.getAsObject())); return r; }); }
  get(...a) { return this._run(a, () => (this.st.step() ? row(this.st.getAsObject()) : undefined)); }
  *iterate(...a) { yield* this.all(...a); }
  run(...a) { return this._run(a, () => { this.st.step(); const q = this.db._db.exec('select changes(), last_insert_rowid()')[0].values[0]; return { changes: q[0], lastInsertRowid: q[1] }; }); }
}
export class DatabaseSync {
  constructor(path = ':memory:') { const S = globalThis.__pzSql; if (!S) throw new Error('The database engine is not loaded in this workspace.'); const all = (globalThis.__pzDbs ??= new Map()); this.name = String(path); this._db = all.get(this.name)?._db ?? new S.Database(); if (this.name !== ':memory:' && !all.has(this.name)) all.set(this.name, this); else if (this.name === ':memory:') all.set(':memory:' + all.size, this); this._db.exec('pragma foreign_keys = on'); }
  _note(sql, a) { globalThis.__pzQuery?.(sql, a); }
  exec(sql) { try { this._db.exec(sql); } catch (e) { throw err(e, sql); } this._note(sql, []); }
  prepare(sql) { return new StatementSync(this, sql); }
  get isOpen() { return true; } open() {} close() {}
  function(name, f) { this._db.create_function(name, f); }
}
export default { DatabaseSync, StatementSync };
