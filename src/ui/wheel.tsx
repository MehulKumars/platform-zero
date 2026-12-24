/** A number inside code that you roll like the wheel of a phone's clock: scroll over it, drag it up or down, or use the keys.
 *  Up always means more. */
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { calm } from './motion.tsx';

const ROWS = [-3, -2, -1, 0, 1, 2, 3];

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  show?: (v: number) => string;
  onChange: (v: number) => void;
  /** Opens the drum when the value changes by itself, so a demonstration looks like the real thing. */
  demo?: boolean;
};

export function Wheel({ label, value, min, max, step = 1, show = String, onChange, demo }: Props) {
  const el = useRef<HTMLSpanElement>(null),
    drum = useRef<HTMLSpanElement>(null),
    [open, setOpen] = useState(false);
  const last = Math.round((max - min) / step),
    fit = (i: number) => Math.max(0, Math.min(last, i)),
    index = (v: number) => Math.round((v - min) / step),
    at = (i: number) => +(min + i * step).toFixed(4);
  /* pos is where the drum is, aim is where it's going. Both count steps from the minimum. */
  const m = useRef({ pos: index(value), aim: index(value), sent: value, raf: 0, shut: 0, typed: '', typedAt: 0 }).current,
    now = useRef({ fit, at, show, onChange, last });
  now.current = { fit, at, show, onChange, last };

  const draw = () => {
    const rows = drum.current?.children;
    if (!rows) return;
    const mid = Math.round(m.pos);
    ROWS.forEach((r, k) => {
      const i = mid + r,
        off = i - m.pos,
        turn = off * 0.42,
        e = rows[k] as HTMLElement;
      const text = i < 0 || i > now.current.last ? '' : now.current.show(now.current.at(i));
      if (e.textContent !== text) e.textContent = text;
      e.style.transform = `translateY(${(Math.sin(turn) * 3.25).toFixed(3)}em) rotateX(${(-turn).toFixed(3)}rad)`;
      e.style.opacity = String(Math.max(0, 1 - Math.abs(off) / 2.9) ** 1.3);
    });
  };
  const roll = () => {
    if (m.raf) return;
    let was = performance.now();
    const f = (t: number) => {
      const d = m.aim - m.pos;
      m.pos = calm() || Math.abs(d) < 0.004 ? m.aim : m.pos + d * (1 - Math.exp((was - t) / 62));
      was = t;
      draw();
      m.raf = m.pos === m.aim ? 0 : requestAnimationFrame(f);
    };
    m.raf = requestAnimationFrame(f);
  };
  const reveal = (ms: number) => {
    setOpen(true);
    clearTimeout(m.shut);
    m.shut = window.setTimeout(() => setOpen(false), ms);
  };
  /** Turns the drum to a place, which may lie between two values, and reports the nearest value. */
  const turn = (to: number) => {
    m.aim = now.current.fit(to);
    const v = now.current.at(Math.round(m.aim));
    if (v !== m.sent) {
      m.sent = v;
      now.current.onChange(v);
    }
    reveal(900);
    roll();
  };
  useEffect(() => {
    if (value === m.sent) return;
    m.sent = value;
    m.aim = index(value);
    if (demo) reveal(700);
    roll();
  }, [value]);
  useEffect(draw, [open]);
  useEffect(
    () => () => {
      cancelAnimationFrame(m.raf);
      clearTimeout(m.shut);
    },
    [],
  );

  /* Scrolling turns the number only if you pointed at it on purpose. If the page brought it under a resting pointer, the page keeps scrolling. */
  useEffect(() => {
    const e = el.current!;
    let meant = false,
      paged = -1e9,
      felt = -1e9,
      ours = false,
      sum = 0;
    const page = () => (paged = performance.now()),
      move = (x: PointerEvent) => {
        if (x.pointerType === 'mouse' && (x.movementX || x.movementY) && performance.now() - paged > 180) meant = true;
      },
      leave = () => (meant = false);
    const wheel = (x: WheelEvent) => {
      if (!meant || x.ctrlKey || !x.deltaY) return;
      const t = performance.now(),
        up = x.deltaY < 0;
      if (t - felt > 220) {
        /* A new movement. Already at the end of the drum? Then it's for the page. */
        ours = up ? m.aim < now.current.last : m.aim > 0;
        sum = 0;
      }
      felt = t;
      if (!ours) return;
      x.preventDefault();
      sum -= x.deltaY * (x.deltaMode === 1 ? 33 : 1);
      const per = 100 / Math.max(1, Math.round(now.current.last / 26)),
        n = Math.trunc(sum / per);
      if (!n) return;
      sum -= n * per;
      turn(Math.round(m.aim) + n);
    };
    addEventListener('scroll', page, { passive: true });
    e.addEventListener('pointermove', move);
    e.addEventListener('pointerleave', leave);
    e.addEventListener('wheel', wheel, { passive: false });
    return () => {
      removeEventListener('scroll', page);
      e.removeEventListener('pointermove', move);
      e.removeEventListener('pointerleave', leave);
      e.removeEventListener('wheel', wheel);
    };
  }, []);

  const held = useRef<{ y: number; from: number; vy: number; ly: number; lt: number } | null>(null),
    px = Math.max(4, Math.min(26, 240 / last));
  const drop = () => {
    const h = held.current;
    held.current = null;
    delete el.current!.dataset.held;
    /* Let go while moving and it rolls on a little. */
    if (h) turn(Math.round(m.aim + (performance.now() - h.lt < 60 ? (h.vy * 110) / px : 0)));
  };
  const key = (e: KeyboardEvent) => {
    if (/^[0-9.]$/.test(e.key)) {
      const t = performance.now();
      m.typed = t - m.typedAt < 900 ? m.typed + e.key : e.key;
      m.typedAt = t;
      const v = Array.from({ length: last + 1 }, (_, i) => i).find((i) => show(at(i)) === m.typed);
      if (v !== undefined) turn(v);
      return;
    }
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key];
    const to = d ? Math.round(m.aim) + d : e.key === 'Home' ? 0 : e.key === 'End' ? last : undefined;
    if (to === undefined) return;
    e.preventDefault();
    turn(to);
  };
  return (
    <span
      ref={el}
      className="wheel"
      data-open={open || undefined}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={show(value)}
      style={{ '--w': `${Math.max(...[min, max, value].map((v) => show(v).length))}ch` } as CSSProperties}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        held.current = { y: e.clientY, from: Math.round(m.aim), vy: 0, ly: e.clientY, lt: performance.now() };
        e.currentTarget.dataset.held = '';
        reveal(900);
      }}
      onPointerMove={(e) => {
        const h = held.current;
        if (!h) return;
        const t = performance.now();
        if (t > h.lt) h.vy = h.vy * 0.5 + ((h.ly - e.clientY) / (t - h.lt)) * 0.5;
        h.ly = e.clientY;
        h.lt = t;
        turn(h.from + (h.y - e.clientY) / px);
      }}
      onPointerUp={drop}
      onPointerCancel={drop}
      onKeyDown={key}
    >
      <span className="value">{show(value)}</span>
      {open && (
        <span className="drum" aria-hidden="true">
          <span ref={drum}>
            {ROWS.map((r) => (
              <i key={r} />
            ))}
          </span>
        </span>
      )}
    </span>
  );
}
