import { useSyncExternalStore } from 'react';
/** One quiet message at the bottom. It can carry an Undo, and never blocks anything. */
interface Toast {
  text: string;
  undo?: () => void;
  n: number;
}
let cur: Toast | null = null,
  timer: ReturnType<typeof setTimeout> | undefined;
const subs = new Set<() => void>();
const tell = () => subs.forEach((f) => f());
export function toast(text: string, undo?: () => void) {
  cur = { text, undo, n: (cur?.n ?? 0) + 1 };
  clearTimeout(timer);
  timer = setTimeout(
    () => {
      cur = null;
      tell();
    },
    undo ? 8000 : 4000,
  );
  tell();
}
export function Toasts() {
  const t = useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => cur,
  );
  return (
    <div className="toasts" role="status">
      {t && (
        <div key={t.n} className="toast">
          <span>{t.text}</span>
          {t.undo && (
            <button
              onClick={() => {
                t.undo!();
                cur = null;
                tell();
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
