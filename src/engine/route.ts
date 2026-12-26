/** Routes: which courses they pass through, and the ones learners make themselves. */
import { stops } from './progress.ts';
import type { ContentIndex, LessonMeta, RouteDef, StageDef } from './types.ts';

export interface Leg { line: string; ls: LessonMeta[] }
export type OwnRoute = { id: string; name: string; stops: string[] };

/** One entry per course, in the order the route first reaches them. */
export function courses(list: LessonMeta[]): Leg[] {
  const m = new Map<string, LessonMeta[]>(); for (const l of list) m.set(l.line, [...(m.get(l.line) ?? []), l]);
  return [...m].map(([line, ls]) => ({ line, ls }));
}
/** A route the way you travel it. A course you leave and come back to is there twice. */
export function legs(list: LessonMeta[]): Leg[] {
  const out: Leg[] = []; for (const l of list) if (out.at(-1)?.line === l.line) out.at(-1)!.ls.push(l); else out.push({ line: l.line, ls: [l] });
  return out;
}
/** Back to the short form a route is saved in. "py/*" means whatever the course has, so it also gets lessons we add later. */
export function toStops(way: Leg[], idx: ContentIndex): string[] {
  const had = new Set<string>();
  return way.flatMap((g) => {
    const rest = idx.lessons.filter((l) => l.line === g.line && !had.has(l.id)); for (const l of g.ls) had.add(l.id);
    return rest.length > 1 && rest.every((l) => had.has(l.id)) ? [`${g.line}/*`] : g.ls.map((l) => l.id);
  });
}
/** A route with everything its lessons need, each just before the first lesson that needs it. */
export function complete(r: RouteDef, lessons: LessonMeta[]): string[] {
  const idx = { lessons } as ContentIndex, by = new Map(lessons.map((l) => [l.id, l])), known = new Set(r.knows ? stops({ ...r, stops: r.knows }, idx).map((l) => l.id) : []), out: LessonMeta[] = [];
  const put = (l?: LessonMeta) => { if (!l || out.includes(l)) return; for (const n of l.needs) if (!known.has(n)) put(by.get(n)); out.push(l); };
  for (const l of stops(r, idx)) put(l); return toStops(legs(out), idx);
}
/** "web/{lists,links}" is short for two lessons. */
export const spread = (list: string[]) => list.flatMap((x) => { const m = /^(.*)\{(.+)\}$/.exec(x); return m ? m[2].split(',').map((y) => m[1] + y.trim()) : [x]; });
export interface Stage extends StageDef { n: number; ls: LessonMeta[] }
/** The lessons of each stage. What had to be put in for a later lesson belongs to the stage of that lesson. */
export function stages(r: RouteDef, idx: ContentIndex): Stage[] {
  if (!r.stages) return []; const out = r.stages.map((s, i): Stage => ({ ...s, n: i + 1, ls: [] })), at = new Map<string, number>();
  r.stages.forEach((s, i) => { for (const l of stops({ ...r, stops: spread(s.stops) }, idx)) if (!at.has(l.id)) at.set(l.id, i); });
  let wait: LessonMeta[] = []; for (const l of stops(r, idx)) { const k = at.get(l.id); wait.push(l); if (k !== undefined) { out[k].ls.push(...wait); wait = []; } }
  if (wait.length) out.at(-1)!.ls.push(...wait); return out.filter((s) => s.ls.length);
}
/** Lessons of a course that aren't on the route yet. */
export const left = (way: Leg[], line: string, idx: ContentIndex) => { const on = new Set(way.flatMap((g) => g.ls)); return idx.lessons.filter((l) => l.line === line && !on.has(l)); };

/** What comes before what, and what goes together, as written down in content/map.json with a reason for each. */
export function leans(idx: Pick<ContentIndex, 'lines' | 'links'>) {
  const direct = new Map<string, string[]>(idx.lines.map((l) => [l.id, []])), beside = new Map<string, string[]>(idx.lines.map((l) => [l.id, []]));
  for (const x of idx.links) if (x.first) direct.get(x.to)!.push(x.from); else { beside.get(x.from)!.push(x.to); beside.get(x.to)!.push(x.from); }
  const up = (id: string, seen = new Set<string>()): Set<string> => { for (const a of direct.get(id) ?? []) if (!seen.has(a)) { seen.add(a); up(a, seen); } return seen; };
  const why = (a: string, b: string) => idx.links.find((x) => (x.from === a && x.to === b) || (x.from === b && x.to === a))?.why ?? '';
  return { direct, beside, up, why };
}
type Tree = ReturnType<typeof leans>;
/** The courses this stretch leans on that you wouldn't have met yet, and where they come instead, if at all. */
export function early(way: Leg[], i: number, tree: Tree): { line: string; at: number }[] {
  const before = new Set(way.slice(0, i).map((g) => g.line));
  return (tree.direct.get(way[i].line) ?? []).filter((x) => !before.has(x)).map((line) => ({ line, at: way.findIndex((g, k) => k > i && g.line === line) }));
}
/** Same courses, with everything a course leans on in front of it. Nothing moves that doesn't have to. */
export function inOrder(way: Leg[], tree: Tree): Leg[] {
  const rest = [...way], out: Leg[] = [];
  while (rest.length) { const k = rest.findIndex((g) => { const up = tree.up(g.line); return !rest.some((h) => h !== g && h.line !== g.line && up.has(h.line)); }); out.push(...rest.splice(Math.max(0, k), 1)); }
  return out;
}

/** Your own routes come first, and from here on they're routes like any other. */
export const withOwn = (idx: ContentIndex, own: OwnRoute[] = []): ContentIndex =>
  own.length ? { ...idx, routes: [...own.map((o): RouteDef => ({ ...o, about: 'A route you made yourself.', basis: '' })).filter((r) => stops(r, idx).length), ...idx.routes] } : idx;
export const isOwn = (id: string) => id.startsWith('own-');
/** Accepts only what a saved route can look like. */
export const reviveOwn = (x: unknown): OwnRoute[] =>
  Array.isArray(x) ? x.filter((o): o is OwnRoute => !!o && typeof o.id === 'string' && /^own-[a-z0-9]{1,16}$/.test(o.id) && typeof o.name === 'string' && Array.isArray(o.stops) && o.stops.every((s: unknown) => typeof s === 'string')).slice(0, 40).map((o) => ({ id: o.id, name: o.name.slice(0, 60), stops: o.stops.slice(0, 600) })) : [];
