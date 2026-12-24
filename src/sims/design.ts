/** A small capacity model of a web system. Each tick is one minute of traffic; every number below is a stated teaching assumption. */
export interface Plan { cdn: boolean; lb: boolean; app: number; cache: number; replicas: number; shards: number; queue: boolean; workers: number; limiter: boolean; zones: 1 | 2 }
export type Knob = keyof Plan;
export const KNOBS: Record<Knob, { name: string; unit: string; max: number; cost: number; what: string }> = {
  cdn: { name: 'CDN', unit: '', max: 1, cost: 60, what: 'Serves images, scripts and other fixed files from near the user. About 95% of those requests never reach you.' },
  lb: { name: 'Load balancer', unit: '', max: 1, cost: 25, what: 'Spreads requests across app servers and skips dead ones. Without it, only one server gets traffic.' },
  app: { name: 'App servers', unit: '× 500 req/s', max: 40, cost: 50, what: 'Run your code. Each handles about 500 requests a second.' },
  cache: { name: 'Cache', unit: 'GB', max: 64, cost: 8, what: 'Keeps hot data in memory. More memory means more reads never reach the database.' },
  replicas: { name: 'Read replicas', unit: '× 3,000 reads/s', max: 8, cost: 180, what: 'Copies of the database that answer reads. They lag slightly behind, and they do not help with writes.' },
  shards: { name: 'Database shards', unit: '× 1,000 writes/s', max: 16, cost: 200, what: 'Split the data across primaries so each takes a share of the writes. Queries across shards get harder.' },
  queue: { name: 'Queue', unit: '', max: 1, cost: 40, what: 'Accepts writes instantly and hands them to workers later. It turns a spike into a backlog instead of errors.' },
  workers: { name: 'Workers', unit: '× 400 jobs/s', max: 20, cost: 40, what: 'Take jobs from the queue and write them to the database.' },
  limiter: { name: 'Rate limiter', unit: '', max: 1, cost: 15, what: 'Refuses clients that send too much, before they cost you anything.' },
  zones: { name: 'Zones', unit: '', max: 2, cost: 0, what: 'Runs everything in two data centres. It doubles the cost of servers and databases, and survives losing one.' },
};
export interface Traffic { fixed: number; reads: number; writes: number; abuse?: number; hotGB: number; curve: number[] }
export interface Targets { p99?: number; writeP99?: number; errors?: number; staleness?: number; budget: number; survive?: Failure[] }
export type Failure = 'app' | 'cache' | 'db' | 'zone';
export interface Mission { id: string; title: string; brief: string; traffic: Traffic; targets: Targets; start: Plan; solution: Plan; allow: Knob[] }
export interface Tick { p50: number; p99: number; writeP99: number; errors: number; backlog: number; appLoad: number; dbLoad: number; writeLoad: number; hit: number }
export interface Report { ticks: Tick[]; p99: number; writeP99: number; errors: number; staleness: number; cost: number; hit: number; worst: string; checks: { label: string; ok: boolean; got: string }[] }

const CAP = { app: 500, read: 3000, write: 1000, worker: 400 };
export function cost(p: Plan): number {
  const z = p.zones, on = (k: Knob) => (p[k] ? KNOBS[k].cost : 0);
  return on('cdn') + on('lb') + on('queue') + on('limiter') + p.app * KNOBS.app.cost + p.cache * KNOBS.cache.cost * z + p.replicas * KNOBS.replicas.cost + p.shards * KNOBS.shards.cost * z + (p.queue ? p.workers * KNOBS.workers.cost : 0);
}
const wait = (rho: number) => (rho < 0.98 ? 1 / (1 - rho) : 50);

export function simulate(plan: Plan, t: Traffic, fail?: Failure): Report {
  const p = { ...plan };
  let app = p.lb ? p.app : Math.min(1, p.app), cache = p.cache, replicas = p.replicas, dbUp = true, cacheUp = cache > 0;
  if (fail === 'app') app -= 1;
  if (fail === 'cache') { cacheUp = false; }
  if (fail === 'db') { if (replicas > 0) replicas -= 1; else if (p.zones === 1) dbUp = false; }
  if (fail === 'zone') { if (p.zones === 1) { app = 0; dbUp = false; } else { app = p.lb ? Math.floor(p.app / 2) : 0; replicas = Math.floor(replicas / 2); } }
  const hit = cacheUp ? 0.95 * (1 - Math.exp(-2.6 * (cache / t.hotGB))) : 0;
  let backlog = 0; const ticks: Tick[] = [];
  for (const k of t.curve) {
    const abuse = (t.abuse ?? 0) * k * (p.limiter ? 0.03 : 1);
    const fixed = t.fixed * k * (p.cdn ? 0.05 : 1), reads = t.reads * k + abuse, writes = t.writes * k;
    const all = fixed + reads + writes, appCap = Math.max(app, 0) * CAP.app, appLoad = appCap ? all / appCap : Infinity;
    const served = appLoad > 1 ? 1 / appLoad : 1;
    const miss = reads * served * (1 - hit), readers = (replicas > 0 ? replicas : 1) * p.shards;
    const accepted = writes * served; let dbWrites = accepted, workerCap = 0;
    if (p.queue) { workerCap = p.workers * CAP.worker; backlog += accepted * 60; dbWrites = Math.min(backlog / 60, workerCap, p.shards * CAP.write * 0.95); backlog -= dbWrites * 60; }
    const writeLoad = dbUp ? dbWrites / (p.shards * CAP.write) : Infinity;
    const dbLoad = dbUp ? miss / (readers * CAP.read) + (replicas > 0 ? 0 : writeLoad * 0.5) : Infinity;
    const readOk = dbLoad > 1 ? 1 / dbLoad : 1, writeOk = p.queue ? 1 : writeLoad > 1 ? 1 / writeLoad : 1;
    const okFixed = fixed * served + (p.cdn ? t.fixed * k * 0.95 : 0), okReads = reads * served * (hit + (1 - hit) * readOk), okWrites = accepted * writeOk;
    const total = t.fixed * k + reads + writes, errors = 1 - (okFixed + okReads + okWrites) / total;
    const a = 12 * wait(Math.min(appLoad, 1)), d = 9 * wait(Math.min(dbLoad, 1)), w = 14 * wait(Math.min(writeLoad, 1));
    ticks.push({ p50: 20 + a + (hit > 0.5 ? 1 : d), p99: 45 + a * 2.6 + (hit > 0.99 ? 2 : d * 2.6), writeP99: 45 + a * 2.6 + (p.queue ? 8 : w * 2.6), errors, backlog, appLoad, dbLoad, writeLoad, hit });
  }
  const mx = (f: (x: Tick) => number) => Math.max(...ticks.map(f));
  const p99 = mx((x) => x.p99), errors = ticks.reduce((s, x, i) => s + x.errors * t.curve[i], 0) / t.curve.reduce((a, b) => a + b, 0);
  const drain = p.queue ? Math.max(1, Math.min(p.workers * CAP.worker, p.shards * CAP.write * 0.95)) : 1;
  const loads: [string, number][] = [['app servers', mx((x) => x.appLoad)], ['database reads', mx((x) => x.dbLoad)], ['database writes', mx((x) => x.writeLoad)]];
  const worst = loads.sort((a, b) => b[1] - a[1])[0];
  return { ticks, p99, writeP99: mx((x) => x.writeP99), errors, staleness: mx((x) => x.backlog) / drain, cost: cost(p), hit, worst: worst[1] === Infinity ? 'everything: nothing is left running' : `${worst[0]}, at ${Math.round(worst[1] * 100)}% of capacity`, checks: [] };
}

const FAIL_NAME: Record<Failure, string> = { app: 'one app server dies', cache: 'the cache is wiped', db: 'a database node dies', zone: 'a whole zone goes dark' };
const pct = (x: number) => `${(x * 100).toFixed(x < 0.01 ? 2 : 1)}%`;
export function evaluate(m: Mission, plan: Plan): Report {
  const r = simulate(plan, m.traffic), t = m.targets, c = r.checks;
  c.push({ label: `Costs at most $${t.budget} a month`, ok: r.cost <= t.budget, got: `$${r.cost}` });
  if (t.p99) c.push({ label: `Slowest 1% of reads under ${t.p99} ms`, ok: r.p99 <= t.p99, got: `${Math.round(r.p99)} ms` });
  if (t.writeP99) c.push({ label: `Slowest 1% of writes under ${t.writeP99} ms`, ok: r.writeP99 <= t.writeP99, got: `${Math.round(r.writeP99)} ms` });
  c.push({ label: `Errors under ${pct(t.errors ?? 0.001)}`, ok: r.errors <= (t.errors ?? 0.001), got: pct(r.errors) });
  if (t.staleness) c.push({ label: `Queued work finishes within ${t.staleness} s`, ok: plan.queue ? r.staleness <= t.staleness : true, got: plan.queue ? `${Math.round(r.staleness)} s` : 'no queue' });
  for (const f of t.survive ?? []) { const x = simulate(plan, m.traffic, f); c.push({ label: `Still under 1% errors when ${FAIL_NAME[f]}`, ok: x.errors <= 0.01, got: pct(x.errors) }); }
  return r;
}
const day = [0.3, 0.3, 0.4, 0.5, 0.7, 0.9, 1, 1, 0.95, 0.8, 0.6, 0.4], spike = [0.05, 0.05, 0.05, 0.1, 1, 1, 0.7, 0.3, 0.1, 0.05, 0.05, 0.05];
const P = (o: Partial<Plan>): Plan => ({ cdn: false, lb: false, app: 1, cache: 0, replicas: 0, shards: 1, queue: false, workers: 0, limiter: false, zones: 1, ...o });
export const MISSIONS: Mission[] = [
  { id: 'first-crowd', title: 'The first crowd', brief: 'Your side project got shared in a big group chat. One server is melting.', traffic: { fixed: 1200, reads: 900, writes: 40, hotGB: 4, curve: day }, targets: { p99: 160, errors: 0.001, budget: 500, survive: ['app'] }, start: P({}), solution: P({ cdn: true, lb: true, app: 4 }), allow: ['cdn', 'lb', 'app', 'cache', 'replicas'] },
  { id: 'short-links', title: 'Short links', brief: 'A link shortener. Nearly every request is a read, and a few links get most of the clicks.', traffic: { fixed: 0, reads: 12000, writes: 120, hotGB: 16, curve: day }, targets: { p99: 190, errors: 0.001, budget: 3000, survive: ['app', 'cache'] }, start: P({ lb: true, app: 10 }), solution: P({ lb: true, app: 34, cache: 16, replicas: 5 }), allow: ['cdn', 'lb', 'app', 'cache', 'replicas', 'shards'] },
  { id: 'ticket-rush', title: 'Ticket rush', brief: 'Concert tickets go on sale at 10:00. Traffic jumps twentyfold in a minute, and every request wants to write. Bots are hammering the page too.', traffic: { fixed: 6000, reads: 2500, writes: 4500, abuse: 6000, hotGB: 2, curve: spike }, targets: { writeP99: 250, errors: 0.001, staleness: 180, budget: 2600 }, start: P({ lb: true, app: 8, shards: 1 }), solution: P({ cdn: true, lb: true, app: 20, cache: 4, shards: 3, queue: true, workers: 8, limiter: true }), allow: ['cdn', 'lb', 'app', 'cache', 'replicas', 'shards', 'queue', 'workers', 'limiter'] },
  { id: 'sensor-flood', title: 'Sensor flood', brief: 'Two hundred thousand meters report readings all day. Almost everything is a write, and nobody minds seeing data half a minute late.', traffic: { fixed: 0, reads: 300, writes: 5200, hotGB: 8, curve: [0.8, 0.8, 0.9, 1, 1, 1, 1, 1, 1, 0.9, 0.9, 0.8] }, targets: { errors: 0.001, writeP99: 200, staleness: 30, budget: 3000 }, start: P({ lb: true, app: 14, replicas: 3, shards: 1 }), solution: P({ lb: true, app: 14, shards: 6, queue: true, workers: 14 }), allow: ['lb', 'app', 'cache', 'replicas', 'shards', 'queue', 'workers'] },
  { id: 'never-down', title: 'Payments, never down', brief: 'A payments API. Traffic is modest, but losing a whole data centre must not stop people paying.', traffic: { fixed: 0, reads: 1500, writes: 600, hotGB: 4, curve: day }, targets: { p99: 180, writeP99: 220, errors: 0.001, budget: 1250, survive: ['app', 'db', 'zone'] }, start: P({ lb: true, app: 6, cache: 4, shards: 1 }), solution: P({ lb: true, app: 11, cache: 2, replicas: 1, shards: 1, zones: 2 }), allow: ['lb', 'app', 'cache', 'replicas', 'shards', 'zones'] },
];
