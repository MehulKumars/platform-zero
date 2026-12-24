import { describe, expect, it } from 'vitest';
import { evaluate, KNOBS, MISSIONS, simulate, type Plan } from '../src/sims/design.ts';
const ok = (m: (typeof MISSIONS)[0], p: Plan) => evaluate(m, p).checks;
describe.each(MISSIONS)('$id', (m) => {
  it('can be solved within budget', () => expect(ok(m, m.solution).filter((c) => !c.ok)).toEqual([]));
  it('starts out failing', () => expect(ok(m, m.start).some((c) => !c.ok)).toBe(true));
  it('cannot be solved by buying everything', () => { const p = { ...m.start } as Record<string, unknown>; for (const k of m.allow) p[k] = typeof p[k] === 'boolean' ? true : KNOBS[k].max; expect(ok(m, p as unknown as Plan)[0].ok).toBe(false); });
  it('the solution only uses allowed parts', () => { for (const k of Object.keys(KNOBS) as (keyof Plan)[]) if (!m.allow.includes(k)) expect(m.solution[k]).toBe(m.start[k]); });
});
describe('the model points the right way', () => {
  const t = MISSIONS[1].traffic, base = MISSIONS[1].solution;
  it('replicas help reads, not writes', () => { const w = { ...t, writes: 3000 }; expect(simulate({ ...base, replicas: 6 }, w).writeP99).toBeGreaterThan(500); expect(simulate({ ...base, shards: 5 }, w).writeP99).toBeLessThan(simulate(base, w).writeP99); });
  it('more cache means a higher hit rate, with shrinking gains', () => { const h = [4, 8, 16, 32].map((c) => simulate({ ...base, cache: c }, t).hit); expect(h[1] - h[0]).toBeGreaterThan(h[3] - h[2]); expect([...h].sort()).toEqual(h); });
  it('extra servers do nothing without a load balancer', () => expect(simulate({ ...base, lb: false }, t).errors).toBeCloseTo(simulate({ ...base, lb: false, app: 1 }, t).errors));
});
