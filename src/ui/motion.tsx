/** Movement used across the interface. Everything here goes still when the system asks for less motion. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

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
