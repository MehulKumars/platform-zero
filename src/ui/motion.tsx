/** Movement used across the interface. Everything here goes still when the system asks for less motion. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type KeyboardEvent } from 'react';

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Slides one marker (.glide) between the items of a row. Measures only when the choice or the size changes. */
export function useGlide<T extends HTMLElement>(key: unknown) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const place = () => {
      const on = box.querySelector<HTMLElement>(
        ':scope > [aria-current], :scope > [aria-pressed="true"], :scope > [aria-checked="true"], :scope > [aria-selected="true"]',
      );
      box.style.setProperty('--gx', `${on?.offsetLeft ?? 0}px`);
      box.style.setProperty('--gy', `${on?.offsetTop ?? 0}px`);
      box.style.setProperty('--gw', `${on?.offsetWidth ?? 0}px`);
      box.style.setProperty('--gh', `${on?.offsetHeight ?? 0}px`);
      box.dataset.glide = on ? 'on' : 'off';
    };
    place();
    /* The first placement shouldn't slide in from the corner. */
    const t = requestAnimationFrame(() => box.classList.add('settled'));
    const o = new ResizeObserver(place);
    o.observe(box);
    return () => {
      o.disconnect();
      cancelAnimationFrame(t);
    };
  }, [key]);
  return ref;
}
/** Counts to a new number instead of switching to it. */
export function useTween(to: number, ms = 520) {
  const [v, set] = useState(to),
    from = useRef(to);
  useEffect(() => {
    if (calm() || from.current === to) {
      from.current = to;
      set(to);
      return;
    }
    const a = from.current,
      t0 = performance.now();
    let raf = 0;
    const f = (t: number) => {
      const k = Math.min(1, (t - t0) / ms),
        e = 1 - (1 - k) ** 4;
      from.current = a + (to - a) * e;
      set(from.current);
      if (k < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return v;
}
/** True while the element is on screen, so nothing animates where nobody can see it. */
export function useSeen<T extends Element>(margin = '0px') {
  const ref = useRef<T>(null),
    [on, set] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: margin });
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [margin]);
  return [ref, on] as const;
}

/** A number inside code that you change by dragging it, or with the arrow keys. */
export function Scrub({
  label,
  value,
  min,
  max,
  step = 1,
  px = 5,
  show = String,
  onChange,
  hint,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  px?: number;
  show?: (v: number) => string;
  onChange: (v: number) => void;
  hint?: boolean;
}) {
  const at = useRef<{ x: number; v: number } | null>(null),
    fit = (v: number) => +Math.max(min, Math.min(max, Math.round(v / step) * step)).toFixed(4);
  const move = (e: PointerEvent) => {
    if (at.current) onChange(fit(at.current.v + Math.round((e.clientX - at.current.x) / px) * step));
  };
  const key = (e: KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key];
    const to = d ? value + d * step : e.key === 'Home' ? min : e.key === 'End' ? max : undefined;
    if (to === undefined) return;
    e.preventDefault();
    onChange(fit(to));
  };
  return (
    <span
      className={`scrub ${hint ? 'hint' : ''}`}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={show(value)}
      style={{ '--at': (value - min) / (max - min) } as CSSProperties}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        at.current = { x: e.clientX, v: value };
        e.currentTarget.dataset.held = '';
      }}
      onPointerMove={move}
      onPointerUp={(e) => {
        at.current = null;
        delete e.currentTarget.dataset.held;
      }}
      onPointerCancel={(e) => {
        at.current = null;
        delete e.currentTarget.dataset.held;
      }}
      onKeyDown={key}
    >
      {show(value)}
      {hint && <i className="hand" aria-hidden="true" />}
    </span>
  );
}
