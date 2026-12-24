/** Days are local calendar days, written YYYY-MM-DD, so "today" means the learner's today. */
export const dayKey = (d: Date = new Date()): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromKey = (k: string): Date => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (k: string, n: number): string => { const d = fromKey(k); d.setDate(d.getDate() + n); return dayKey(d); };
/** The Monday of the week a day falls in. */
export const weekOf = (k: string): string => { const d = fromKey(k); return addDays(k, -((d.getDay() + 6) % 7)); };
export const weekDays = (k: string): string[] => { const m = weekOf(k); return Array.from({ length: 7 }, (_, i) => addDays(m, i)); };
