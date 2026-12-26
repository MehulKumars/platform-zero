/** One symbol per course, drawn on a 48 px grid. Each has a single small movement, played when its card is pointed at (see glyphs.css). */
import type { CSSProperties, ReactNode } from 'react';

const at = (d: number) => ({ '--i': d }) as CSSProperties;
/* f: full colour, s: soft, l: line, ls: soft line. "m" parts move. */
const G: Record<string, ReactNode> = {
  /* Indentation gives Python its shape. */
  py: [
    [7, 8, 20, 'f'],
    [15, 18, 26, 's'],
    [23, 28, 18, 'f'],
    [15, 38, 14, 's'],
  ].map(([x, y, w, c], i) => (
    <rect key={i} className={`m in ${c}`} style={at(i)} x={x} y={(y as number) - 3} width={w} height="6" rx="3" />
  )),
  /* The event loop. */
  js: (
    <>
      <circle className="ls" cx="24" cy="24" r="15" />
      <rect className="s" x="18" y="18" width="12" height="12" rx="4" />
      <g className="m lap">
        <circle className="f" cx="24" cy="9" r="5" />
      </g>
    </>
  ),
  /* A shape that only fits one place. */
  ts: (
    <>
      <path
        className="s"
        d="M6 25a3 3 0 0 1 3-3h7v7a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-7h7a3 3 0 0 1 3 3v13a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z"
      />
      <rect className="m drop f" x="18" y="7" width="12" height="13" rx="3" />
    </>
  ),
  sql: (
    <>
      <rect className="f" x="7" y="7" width="34" height="8" rx="3" />
      {[18, 26, 34].map((y) => (
        <g key={y} className="s">
          <rect x="7" y={y} width="10" height="6" rx="2" />
          <rect x="19" y={y} width="22" height="6" rx="2" />
        </g>
      ))}
      <rect className="m scan l" x="5.5" y="16.5" width="37" height="9" rx="4" />
    </>
  ),
  /* Many things at once. */
  go: [11, 24, 37].map((y, i) => (
    <g key={y}>
      <path className="ls" d={`M8 ${y}h32`} />
      <circle className="m lane f" style={at(i)} cx={[12, 20, 15][i]} cy={y} r="5" />
    </g>
  )),
  /* Memory, and something pointing into it. */
  cpp: (
    <>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} className="s" x={6 + i * 9.4} y="28" width="7.8" height="12" rx="2.5" />
      ))}
      <g className="m point">
        <rect className="f" x="6" y="28" width="7.8" height="12" rx="2.5" />
        <path className="l" d="M9.9 9v13M6 18.5l3.9 4 3.9-4" />
      </g>
    </>
  ),
  /* The same two blocks on a wide and a narrow page. */
  web: (
    <>
      <rect className="l" x="6" y="7" width="36" height="34" rx="6" />
      <path className="ls" d="M6 16h36" />
      <rect className="m side f" x="11" y="21" width="11" height="15" rx="3" />
      <rect className="m main s" x="25" y="21" width="12" height="15" rx="3" />
    </>
  ),
  /* An event travelling up the tree. */
  dom: (
    <>
      <path className="ls" d="M24 11v13M24 24L11 37M24 24l13 13" />
      <circle className="s" cx="24" cy="10" r="5" />
      <circle className="s" cx="11" cy="37" r="5" />
      <circle className="s" cx="37" cy="37" r="5" />
      <circle className="m bubble f" cx="37" cy="37" r="5" />
    </>
  ),
  /* State changes, one component redraws. */
  react: (
    <>
      <rect className="ls" x="6" y="6" width="36" height="36" rx="9" />
      <rect className="m state f" x="12" y="12" width="11" height="11" rx="4" />
      <rect className="s" x="25.5" y="12" width="10.5" height="11" rx="4" />
      <rect className="s" x="12" y="25.5" width="24" height="10.5" rx="4" />
    </>
  ),
  /* Half on the server, half in the browser. */
  next: (
    <g className="m half">
      <path className="f" d="M22.5 8v32a16 16 0 0 1 0-32z" />
      <path className="l" d="M27 9.5a15 15 0 0 1 0 29z" />
    </g>
  ),
  frame: (
    <>
      <circle className="m turn f" style={at(0)} cx="15" cy="15" r="7.5" />
      <rect className="m turn s" style={at(1)} x="26.5" y="8" width="14" height="14" rx="3.5" />
      <path className="m turn s" style={at(2)} d="M15 26.5l8 13.5H7z" strokeLinejoin="round" />
      <path className="m turn f" style={at(3)} d="M33.5 25.5l8 8-8 8-8-8z" strokeLinejoin="round" />
    </>
  ),
  /* A question goes in, an answer comes out. */
  api: (
    <>
      <rect className="s" x="28" y="8" width="14" height="32" rx="5" />
      <path className="m ask l" d="M6 17h14M15 12l5 5-5 5" />
      <path className="m answer l" d="M22 31H8M13 26l-5 5 5 5" />
    </>
  ),
  /* Scattered, then aligned. */
  ux: (
    <>
      <path className="ls" d="M7 41h34" />
      <circle className="m align s" style={at(0)} cx="15" cy="21" r="8" />
      <rect className="m align f" style={at(1)} x="26" y="9" width="15" height="15" rx="4" />
    </>
  ),
  /* From idea up to release. */
  ship: (
    <>
      <rect className="s" x="6" y="33" width="11" height="8" rx="3" />
      <rect className="s" x="18.5" y="26" width="11" height="15" rx="3" />
      <rect className="s" x="31" y="19" width="11" height="22" rx="3" />
      <rect className="m climb f" x="7" y="22" width="9" height="9" rx="3" />
    </>
  ),
  work: (
    <>
      <path className="l" d="M8 13l9 9-9 9" />
      <rect className="m type f" x="21" y="28" width="9" height="5" rx="2" />
      <path className="ls" d="M8 41h32" />
    </>
  ),
  /* Out of order, then in order. */
  dsa: (
    <>
      <rect className="s" x="6" y="31" width="7" height="10" rx="2.5" />
      <rect className="m swap-r f" x="15.3" y="13" width="7" height="28" rx="2.5" />
      <rect className="m swap-l s" x="24.6" y="23" width="7" height="18" rx="2.5" />
      <rect className="s" x="34" y="7" width="7" height="34" rx="2.5" />
    </>
  ),
  sys: (
    <>
      <path className="ls" d="M12 24h8M20 24c6 0 4-14 12-14M20 24h12M20 24c6 0 4 14 12 14" />
      <circle className="f" cx="11" cy="24" r="5.5" />
      {[10, 24, 38].map((y, i) => (
        <rect key={y} className="m load s" style={at(i)} x="31" y={y - 5} width="11" height="10" rx="3" />
      ))}
    </>
  ),
  /* Attention: which earlier word does this one look at? */
  ai: (
    <>
      <path className="m look l" pathLength="1" d="M38 27C36 10 12 10 10 27" />
      <path className="m look ls" style={at(1)} pathLength="1" d="M38 27c-2-9-14-9-14 0" />
      <rect className="s" x="5" y="31" width="10" height="9" rx="3" />
      <rect className="s" x="19" y="31" width="10" height="9" rx="3" />
      <rect className="f" x="33" y="31" width="10" height="9" rx="3" />
    </>
  ),
  /* Two sides meeting. */
  fde: (
    <>
      <path className="m meet-l f" d="M20 10v7a7 7 0 0 1 0 14v7H11a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z" />
      <path className="m meet-r s" d="M28 10v7a7 7 0 0 0 0 14v7h9a4 4 0 0 0 4-4V14a4 4 0 0 0-4-4z" />
    </>
  ),
  /* A lock with a keyhole. */
  sec: (
    <>
      <path className="m ls" d="M16 21v-5a8 8 0 0 1 16 0v5" />
      <rect className="s" x="10" y="20" width="28" height="20" rx="5" />
      <path className="m f" d="M24 26a3 3 0 0 1 1.6 5.5V35h-3.2v-3.500A3 3 0 0 1 24 26z" />
    </>
  ),
  /* Points, and the line that fits them. */
  ml: (
    <>
      <path className="m ls" d="M8 37L40 11" />
      {[
        [12, 27],
        [18, 34],
        [23, 19],
        [30, 26],
        [36, 9],
        [38, 20],
      ].map(([x, y], i) => (
        <circle key={i} className={i % 2 ? 'f' : 's'} cx={x} cy={y} r="3.4" />
      ))}
    </>
  ),
  /* A flag on the higher of two hills. */
  lead: (
    <>
      <path className="m s" d="M5 41l13-19a3 3 0 0 1 5 0l5 7 3-4a3 3 0 0 1 5 0l8 16z" />
      <path className="ls" d="M20.500 20V7" />
      <path className="m f" d="M20.500 7l11 4.500-11 4.500z" />
    </>
  ),
  /* A door that stands open. */
  hire: (
    <>
      <rect className="m s" x="11" y="7" width="26" height="34" rx="3" />
      <path className="m f" d="M15 7l13 5a2 2 0 0 1 1 2v27l-13-4a2 2 0 0 1-1-2z" />
      <circle className="s" cx="25" cy="26" r="1.800" />
    </>
  ),
  /* Two speech bubbles, one answering the other. */
  pair: (
    <>
      <path className="m s" d="M12 8h17a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5H17l-6 6v-6.500A5 5 0 0 1 7 20v-7a5 5 0 0 1 5-5z" />
      <path className="m f" d="M38 21a4 4 0 0 1 3 4v7a5 5 0 0 1-4 4.900V42l-5.500-5H22a4 4 0 0 1-4-4v-4h12a8 8 0 0 0 8-8z" />
    </>
  ),
  quant: [
    [11, 24, 12, 's'],
    [24, 15, 16, 'f'],
    [37, 9, 13, 's'],
  ].map(([x, y, hh, c], i) => (
    <g key={i} className="m tickup" style={at(i)}>
      <path className="ls" d={`M${x} ${(y as number) - 5}v${(hh as number) + 10}`} />
      <rect className={c as string} x={(x as number) - 4.5} y={y} width="9" height={hh} rx="2.5" />
    </g>
  )),
};
export const Glyph = ({ id, s = 48 }: { id: string; s?: number }) => (
  <svg className={`glyph l-${id}`} width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
    {G[id]}
  </svg>
);
/** The symbol on its tile. `name` lets the tile glide from a card to the page it opens. */
export const Tile = ({ id, s = 56, name }: { id: string; s?: number; name?: boolean }) => (
  <span
    className={`tile l-${id}`}
    style={{ '--s': `${s}px`, ...(name ? { viewTransitionName: `tile-${id}` } : {}) } as CSSProperties}
    aria-hidden="true"
  >
    <Glyph id={id} s={Math.round(s * 0.66)} />
  </span>
);
