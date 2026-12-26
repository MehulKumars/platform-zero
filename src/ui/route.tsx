/** Routes: the line that shows one, the page that lists them, the page of a single one, and the place to make your own. */
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { nextLesson, stops } from "../engine/progress.ts";
import {
  courses,
  early,
  inOrder,
  isOwn,
  leans,
  left,
  legs,
  stages,
  toStops,
  type Leg,
  type Stage,
} from "../engine/route.ts";
import type { LessonMeta, RouteDef } from "../engine/types.ts";
import { Tile } from "./glyphs.tsx";
import { Icon } from "./icons.tsx";
import {
  Head,
  hours,
  LINE,
  Missing,
  Tabs,
  useTitle,
  type X,
} from "./shared.tsx";
import { Dot, Ring, STATE_NAME, useStations } from "./stations.tsx";
import { go, setSettings, useStore } from "./store.tsx";
import { toast } from "./toast.tsx";

export const COURSE_TABS: [string, string][] = [
  ["/courses", "Courses"],
  ["/routes", "Routes"],
  ["/notes", "Notes"],
];
const count = (n: number) => `${n} ${n === 1 ? "lesson" : "lessons"}`,
  time = (ls: LessonMeta[]) => {
    const m = ls.reduce((a, l) => a + l.min, 0);
    return m < 60 ? `${m} min` : hours(m);
  },
  lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** A route as a line you read from left to right: every course by name, how much of it, and where you are. */
export function RouteLine({
  idx,
  list,
  next,
  to,
  slim,
}: X & {
  list: LessonMeta[];
  next?: LessonMeta;
  to: (line: string) => string;
  slim?: boolean;
}) {
  const done = useStore((s) => s.lessons),
    here = useRef<HTMLLIElement>(null);
  /* On a phone the line scrolls sideways, so it starts at the course you're on. */
  useEffect(() => {
    const li = here.current,
      ol = li?.parentElement;
    if (li && ol && ol.scrollWidth > ol.clientWidth)
      ol.scrollLeft = li.offsetLeft - 20;
  }, [next?.line]);
  return (
    <ol
      className={`rline ${slim ? "slim" : ""}`}
      aria-label="Courses, in order"
    >
      {courses(list).map(({ line, ls }) => {
        const n = ls.filter((l) => done[l.id]).length,
          on = next?.line === line;
        return (
          <li
            key={line}
            ref={on ? here : undefined}
            className={`l-${line} ${n === ls.length ? "all" : ""} ${on ? "here" : ""}`}
          >
            <a href={`#${to(line)}`} aria-current={on ? "step" : undefined}>
              <Ring v={n / ls.length} s={48}>
                {n === ls.length ? (
                  <Icon n="check" s={20} />
                ) : (
                  <Tile id={line} s={34} />
                )}
              </Ring>
              <b>{LINE(idx, line).name}</b>
              <small>
                {n ? `${n} of ${ls.length} done` : count(ls.length)}
              </small>
              {on && <em>You're here</em>}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

const take = (route: string) => {
  setSettings({ route });
  go("/");
};
export function RoutesPage({ idx }: X) {
  useTitle("Routes");
  const cur = useStore((s) => s.settings.route),
    s = useStore((x) => x),
    all = [...idx.routes].sort((a, b) => +(b.id === cur) - +(a.id === cur));
  return (
    <div className="page">
      <Head
        title="Routes"
        side={
          <a className="btn quiet" href="#/routes/new">
            <Icon n="plus" s={18} />
            Make your own
          </a>
        }
      >
        A route puts lessons from several courses in the right order for one
        goal. What you've done counts on every route.
      </Head>
      <Tabs now="/routes" list={COURSE_TABS} />
      <ul className="routecards">
        {all.map((r) => {
          const ls = stops(r, idx),
            mine = cur === r.id;
          return (
            <li key={r.id} className={mine ? "on" : ""}>
              <header>
                <div>
                  <h2>
                    <a href={`#/route/${r.id}`}>{r.name}</a>
                  </h2>
                  <p>{r.about}</p>
                  <p className="meta">
                    {count(ls.length)}, about {time(ls)}
                  </p>
                </div>
                <div className="routego">
                  <a href={`#/route/${r.id}`}>
                    See every lesson<span className="sr"> of {r.name}</span>
                  </a>
                  {mine ? (
                    <span className="good">
                      <Icon n="check" s={18} />
                      Your route
                    </span>
                  ) : (
                    <button className="quiet" onClick={() => take(r.id)}>
                      Take this route<span className="sr">: {r.name}</span>
                    </button>
                  )}
                </div>
              </header>
              <RouteLine
                idx={idx}
                list={ls}
                next={mine ? nextLesson(s, idx, r) : undefined}
                to={(line) => `/route/${r.id}/${line}`}
              />
            </li>
          );
        })}
      </ul>
      {cur && (
        <button className="quiet" onClick={() => take("")}>
          Explore without a route
        </button>
      )}
    </div>
  );
}

/** One route, lesson by lesson, in the order you'd take them. */
export function RoutePage({
  idx,
  id,
  line,
}: X & { id: string; line?: string }) {
  const r = idx.routes.find((x) => x.id === id),
    s = useStore((x) => x),
    st = useStations(idx),
    list = useMemo(() => (r ? stops(r, idx) : []), [r, idx]),
    way = useMemo(() => legs(list), [list]),
    parts = useMemo(() => (r ? stages(r, idx) : []), [r, idx]),
    box = useRef<HTMLOListElement>(null);
  useTitle(r?.name);
  const next = r && nextLesson(s, idx, r),
    rows: { ls: LessonMeta[] }[] = parts.length ? parts : way,
    fits = (g: { ls: LessonMeta[] }, open: boolean) =>
      g.ls.some((l) =>
        line
          ? l.line === line && (!open || !s.lessons[l.id])
          : l.id === next?.id,
      ),
    /* The part of a course you haven't done yet, or its beginning. */
    first = Math.max(
      0,
      rows.some((g) => fits(g, true))
        ? rows.findIndex((g) => fits(g, true))
        : rows.findIndex((g) => fits(g, false)),
    );
  useEffect(() => {
    if (!line) return;
    const el = box.current?.children[first]?.querySelector("details");
    if (!el) return;
    el.open = true;
    el.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [line, id]);
  if (!r) return <Missing what="route" />;
  const cur = s.settings.route === id,
    n = list.filter((l) => s.lessons[l.id]).length,
    own = isOwn(id);
  const drop = () => {
    const was = s.settings;
    setSettings({
      own: was.own?.filter((o) => o.id !== id),
      route: cur ? "" : was.route,
    });
    go("/routes");
    toast(`${r.name} is deleted.`, () =>
      setSettings({ own: was.own, route: was.route }),
    );
  };
  return (
    <div className="page routepage">
      <a className="crumb" href="#/routes">
        <Icon n="back" s={16} />
        Routes
      </a>
      <Head title={r.name}>{r.about}</Head>
      <p className="meta">
        {n ? `${n} of ${count(list.length)} done` : count(list.length)}, about{" "}
        {time(list.filter((l) => !s.lessons[l.id]))}
        {n ? " to go" : ""}. {r.basis}
      </p>
      <div className="row">
        {cur ? (
          next && (
            <a className="btn" href={`#/learn/${next.id}`}>
              {n ? "Continue" : "Start"}: {next.title}
            </a>
          )
        ) : (
          <button onClick={() => take(id)}>Take this route</button>
        )}
        {own ? (
          <>
            <a className="btn quiet" href={`#/routes/edit/${id}`}>
              Change it
            </a>
            <button className="quiet" onClick={drop}>
              Delete
            </button>
          </>
        ) : (
          <a className="btn quiet" href={`#/routes/new/${id}`}>
            Make it your own
          </a>
        )}
      </div>
      {!parts.length && (
        <RouteLine
          idx={idx}
          list={list}
          next={cur ? next : undefined}
          to={(l) => `/route/${id}/${l}`}
        />
      )}
      <h2 className="legshead">
        {parts.length
          ? `${parts.length} stages, in order`
          : "Every lesson, in order"}
      </h2>
      <ol className="legs" ref={box}>
        {parts.map((g, i) => (
          <StageRow
            key={g.name}
            idx={idx}
            g={g}
            open={i === first}
            st={st}
            next={cur ? next : undefined}
          />
        ))}
        {(parts.length ? [] : way).map((g, i) => (
          <Stretch
            key={`${g.line}${g.ls[0].id}`}
            idx={idx}
            g={g}
            again={way.slice(0, i).some((h) => h.line === g.line)}
            open={i === first}
            st={st}
            next={cur ? next : undefined}
          />
        ))}
      </ol>
    </div>
  );
}
/** One stage of a long route: what you can do afterwards, the lessons, and what to build with them. */
function StageRow({
  idx,
  g,
  open,
  st,
  next,
}: X & {
  g: Stage;
  open: boolean;
  st: ReturnType<typeof useStations>;
  next?: LessonMeta;
}) {
  const n = g.ls.filter((l) =>
      ["done", "solid"].includes(st.get(l.id)!),
    ).length,
    all = n === g.ls.length,
    here = g.ls.some((l) => l.id === next?.id),
    lines = [...new Set(g.ls.map((l) => l.line))],
    build = (g.build ?? [])
      .map((id) => idx.projects.find((p) => p.id === id))
      .filter((p) => !!p);
  return (
    <li>
      <details
        className={`leg stage ${here ? "here" : ""}`}
        open={open || undefined}
      >
        <summary>
          <Ring v={n / g.ls.length} s={48}>
            {all ? <Icon n="check" s={20} /> : <b className="num">{g.n}</b>}
          </Ring>
          <span className="what">
            <b>{g.name}</b>
            <span>{g.can}</span>
          </span>
          <span className="howmuch">
            {here ? (
              <em>You're here</em>
            ) : (
              <span className="names">
                {lines.map((l) => LINE(idx, l).name).join(", ")}
              </span>
            )}
            <span>
              {n
                ? `${n} of ${count(g.ls.length)} done`
                : `${count(g.ls.length)}, ${time(g.ls)}`}
            </span>
          </span>
          <Icon n="down" s={20} />
        </summary>
        {lines.map((line) => (
          <section key={line} className={`stageline l-${line}`}>
            <h3>
              <Tile id={line} s={30} />
              {LINE(idx, line).name}
            </h3>
            <Lessons
              ls={g.ls.filter((l) => l.line === line)}
              st={st}
              next={next}
            />
          </section>
        ))}
        {build.length > 0 && (
          <section className="stageline builds">
            <h3>
              <span
                className="tile plaintile"
                style={{ "--s": "30px" } as CSSProperties}
              >
                <Icon n="build" s={18} />
              </span>
              Build with it
            </h3>
            <ul>
              {build.map((p) => (
                <li key={p.id}>
                  <a href={`#/project/${p.id}`}>
                    <span>
                      <b>{p.title}</b> {p.pitch}
                    </span>
                    <small>
                      {p.hours < 1
                        ? `${p.hours * 60} min`
                        : p.hours === 1
                          ? "1 hour"
                          : `${p.hours} hours`}
                    </small>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </details>
    </li>
  );
}
const Lessons = ({
  ls,
  st,
  next,
}: {
  ls: LessonMeta[];
  st: ReturnType<typeof useStations>;
  next?: LessonMeta;
}) => (
  <ul>
    {ls.map((l) => (
      <li key={l.id}>
        <a href={`#/learn/${l.id}`} className={l.id === next?.id ? "next" : ""}>
          <Dot st={st.get(l.id)!} cap={l.capstone} here={l.id === next?.id} />
          <span>
            {l.title}
            <span className="sr">, {STATE_NAME[st.get(l.id)!]}</span>
          </span>
          <small>{l.min} min</small>
        </a>
      </li>
    ))}
  </ul>
);
/** On Today: the stage you're in, what it's for, and how far along the whole route that is. */
export function StageNow({
  idx,
  r,
  next,
}: X & { r: RouteDef; next?: LessonMeta }) {
  const done = useStore((s) => s.lessons),
    all = useMemo(() => stages(r, idx), [r, idx]),
    k = Math.max(
      0,
      all.findIndex((g) => g.ls.some((l) => l.id === next?.id)),
    ),
    g = all[k],
    n = g.ls.filter((l) => done[l.id]).length;
  return (
    <div className="stagenow">
      <a href={`#/route/${r.id}`}>
        <small>
          Stage {g.n} of {all.length}
        </small>
        <b>{g.name}</b>
        <span>{g.can}</span>
      </a>
      <ol aria-label="Stages">
        {all.map((x, i) => {
          const m = x.ls.filter((l) => done[l.id]).length;
          return (
            <li key={x.name} className={i === k ? "here" : ""} title={x.name}>
              <i style={{ "--v": m / x.ls.length } as CSSProperties} />
              <span className="sr">
                {x.name}, {m} of {x.ls.length} done
              </span>
            </li>
          );
        })}
      </ol>
      <p>
        {n
          ? `${n} of ${g.ls.length} lessons done in this stage.`
          : `${count(g.ls.length)} in this stage, about ${time(g.ls)}.`}
        {all[k + 1] && ` Then: ${all[k + 1].name}.`}
      </p>
    </div>
  );
}
function Stretch({
  idx,
  g,
  again,
  open,
  st,
  next,
}: X & {
  g: Leg;
  again: boolean;
  open: boolean;
  st: ReturnType<typeof useStations>;
  next?: LessonMeta;
}) {
  const line = LINE(idx, g.line),
    n = g.ls.filter((l) => ["done", "solid"].includes(st.get(l.id)!)).length,
    units = line.units
      .map((u) => ({
        ...u,
        ls: g.ls.filter((l) => u.lessons.includes(l.id.split("/")[1])),
      }))
      .filter((u) => u.ls.length);
  return (
    <li>
      <details className={`leg l-${g.line}`} open={open || undefined}>
        <summary>
          <Tile id={g.line} s={44} />
          <span className="what">
            <b>{line.name}</b>
            <span>
              {n
                ? `${n} of ${count(g.ls.length)} done`
                : again
                  ? `${g.ls.length} more ${g.ls.length === 1 ? "lesson" : "lessons"}`
                  : count(g.ls.length)}
              , {time(g.ls)}
            </span>
          </span>
          <Icon n="down" s={20} />
        </summary>
        <div className="legunits">
          {units.map((u) => (
            <section key={u.name}>
              <h3>{u.name}</h3>
              <Lessons ls={u.ls} st={st} next={next} />
            </section>
          ))}
        </div>
        {g.ls.some((l) => l.capstone) && (
          <p className="legend">
            You finish by building {lower(line.terminus)}.
          </p>
        )}
      </details>
    </li>
  );
}

/* ---------- your own ---------- */
/** Put courses in your order. It tells you when something leans on a course you haven't met yet, and never stops you. */
export function RouteEditor({ idx, from }: X & { from?: string }) {
  const base = idx.routes.find((r) => r.id === from),
    mine = !!from && isOwn(from),
    s = useStore((x) => x.settings),
    tree = useMemo(() => leans(idx), [idx]);
  const copy = (r?: RouteDef) => (r ? courses(stops(r, idx)) : []);
  const [name, setName] = useState(
      base ? (mine ? base.name : `${base.name}, my way`) : "",
    ),
    [way, setWay] = useState<Leg[]>(() => copy(base)),
    [say, setSay] = useState(""),
    box = useRef<HTMLOListElement>(null),
    focus = useRef("");
  useTitle(mine ? "Change your route" : "Make your own route");
  /* A moved course keeps the keyboard's place, so you can press the same key again. */
  useEffect(() => {
    if (!focus.current) return;
    const b = box.current?.querySelector<HTMLButtonElement>(focus.current);
    focus.current = "";
    if (b && !b.disabled) b.focus();
    else
      b?.parentElement
        ?.querySelector<HTMLButtonElement>("button:not(:disabled)")
        ?.focus();
  }, [way]);
  if (from && !base) return <Missing what="route" />;
  const put = (i: number, to: number, key?: string) => {
    const w = [...way];
    w.splice(to, 0, ...w.splice(i, 1));
    if (key) focus.current = `[data-at="${to}"] ${key}`;
    setSay(`${LINE(idx, way[i].line).name} is now number ${to + 1}.`);
    setWay(w);
  };
  const add = (line: string, at = way.length) => {
    setWay([
      ...way.slice(0, at),
      { line, ls: left(way, line, idx) },
      ...way.slice(at),
    ]);
    setSay(`${LINE(idx, line).name} is number ${at + 1}.`);
  };
  const ls = way.flatMap((g) => g.ls),
    odd = way.map((_, i) => early(way, i, tree)),
    tidy = odd.some((x) => x.some((y) => y.at >= 0));
  const save = () => {
    const id = mine ? from! : `own-${Date.now().toString(36)}`,
      r = { id, name: name.trim() || "My route", stops: toStops(way, idx) };
    setSettings({
      own: mine
        ? s.own?.map((o) => (o.id === id ? r : o))
        : [r, ...(s.own ?? [])],
      route: id,
    });
    go("/");
    toast(`You're on ${r.name}.`);
  };
  return (
    <div className="page routeedit">
      <a className="crumb" href="#/routes">
        <Icon n="back" s={16} />
        Routes
      </a>
      <Head title={mine ? "Change your route" : "Make your own route"}>
        Choose what to learn and in what order. If something needs a course you
        haven't had yet, you'll see it here.
      </Head>
      <div className="editcols">
        <section aria-labelledby="mineh">
          <label className="editname">
            <span id="mineh">Name</span>
            <input
              value={name}
              maxLength={60}
              placeholder="My route"
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          {way.length ? (
            <ol className="editlist" ref={box}>
              {way.map((g, i) => {
                const l = LINE(idx, g.line),
                  more = left(way, g.line, idx);
                return (
                  <li key={g.ls[0].id} data-at={i} className={`l-${g.line}`}>
                    <Tile id={g.line} s={40} />
                    <span className="what">
                      <b>{l.name}</b>
                      <span>
                        {more.length
                          ? `${g.ls.length} of ${count(g.ls.length + more.length)}`
                          : count(g.ls.length)}
                        <span className="hrs">, {time(g.ls)}</span>
                        {more.length > 0 && (
                          <>
                            {". "}
                            <button
                              className="linkish"
                              aria-label={`Take all of ${l.name}`}
                              onClick={() =>
                                setWay(
                                  way.map((h, k) =>
                                    k === i
                                      ? {
                                          ...h,
                                          ls: [...h.ls, ...more].sort(
                                            (a, b) => a.n - b.n,
                                          ),
                                        }
                                      : h,
                                  ),
                                )
                              }
                            >
                              Take all
                            </button>
                          </>
                        )}
                      </span>
                    </span>
                    <span className="editmove">
                      <button
                        className="quiet up"
                        disabled={!i}
                        aria-label={`Move ${l.name} up`}
                        onClick={() => put(i, i - 1, ".up")}
                      >
                        <Icon n="up" s={18} />
                      </button>
                      <button
                        className="quiet down"
                        disabled={i === way.length - 1}
                        aria-label={`Move ${l.name} down`}
                        onClick={() => put(i, i + 1, ".down")}
                      >
                        <Icon n="down" s={18} />
                      </button>
                      <button
                        className="quiet"
                        aria-label={`Take ${l.name} off the route`}
                        onClick={() => {
                          setWay(way.filter((_, k) => k !== i));
                          setSay(`${l.name} is off the route.`);
                        }}
                      >
                        <Icon n="close" s={18} />
                      </button>
                    </span>
                    {odd[i].length > 0 && (
                      <div className="editsay">
                        {odd[i].map((x) => (
                          <p key={x.line}>
                            {tree.why(g.line, x.line)} {LINE(idx, x.line).name}{" "}
                            {x.at >= 0 ? "comes later" : "isn't on your route"}.{" "}
                            <button
                              className="linkish"
                              onClick={() =>
                                x.at >= 0 ? put(x.at, i) : add(x.line, i)
                              }
                            >
                              {x.at >= 0
                                ? "Move it in front"
                                : "Add it in front"}
                            </button>
                          </p>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="editempty">
              <p>
                Add a course from the list, or start from one of our routes and
                change it.
              </p>
              <div className="row">
                {idx.routes
                  .filter((r) => !isOwn(r.id))
                  .map((r) => (
                    <button
                      key={r.id}
                      className="quiet"
                      onClick={() => {
                        setWay(copy(r));
                        if (!name) setName(`${r.name}, my way`);
                      }}
                    >
                      {r.name}
                    </button>
                  ))}
              </div>
            </div>
          )}
          <p className="sr" role="status">
            {say}
          </p>
          <div className="editfoot">
            <button onClick={save} disabled={!way.length}>
              Save and take this route
            </button>
            {tidy && (
              <button
                className="quiet"
                onClick={() => {
                  setWay(inOrder(way, tree));
                  setSay("Your courses are in an order that works.");
                }}
              >
                Put it in a good order
              </button>
            )}
            {way.length > 0 && (
              <span>
                {count(ls.length)}, about {time(ls)}
              </span>
            )}
          </div>
        </section>
        <section className="editadd" aria-labelledby="addh">
          <h2 id="addh">Add a course</h2>
          {idx.areas.map((a) => (
            <div key={a.id}>
              <h3>{a.name}</h3>
              <ul>
                {idx.lines
                  .filter((l) => l.area === a.id)
                  .map((l) => {
                    const n = left(way, l.id, idx).length,
                      on = way.some((g) => g.line === l.id);
                    return (
                      <li key={l.id} className={`l-${l.id}`}>
                        <Tile id={l.id} s={36} />
                        <span className="what">
                          <b>{l.name}</b>
                          <span>{on ? "On your route" : count(n)}</span>
                        </span>
                        {!on && (
                          <button
                            className="quiet"
                            onClick={() => add(l.id)}
                            aria-label={`Add ${l.name}`}
                          >
                            <Icon n="plus" s={18} />
                          </button>
                        )}
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
