/** The front page's twenty-second lesson. It's the first code many people ever read, so it needs no knowledge at all.
 *  Nothing runs on the front page. A test runs every one of these programs in real Python and compares what they show. */
export type Repair = 'none' | 'quotes' | 'answer';
export const first = (apples: number, fix: Repair) => {
  const q = fix === 'quotes' ? '' : '"';
  return `apples = ${q}${apples}${q}\npears = ${q}3${q}\nprint(${fix === 'answer' ? '8' : 'apples + pears'})`;
};
export const shows = (apples: number, fix: Repair) => (fix === 'answer' ? '8' : fix === 'quotes' ? String(apples + 3) : `${apples}3`);
export const later = { code: 'print("2" + "2")', shows: '22' };
/** Days between reviews while you keep knowing the answer. A test compares these with the real scheduler. */
export const GAPS = [2, 11, 46];
