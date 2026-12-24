# How it looks and moves

**The idea:** nothing on the front page is a picture of the product. It *is* the product: numbers you roll, a network that rearranges itself, a question you can get wrong.

| Part | Choice | Where |
|---|---|---|
| Headings | Zero Display (Mona Sans at a fixed, slightly wide width) | `src/fonts/` |
| Text | Onest | |
| Code | JetBrains Mono, ligatures off, so beginners see `=>` as two characters | |
| Colour | Written in OKLCH, so the 20 course colours share one lightness and strength. Amber means "go", or "you're here". Blue means chosen | `scripts/palette.py` writes `tokens.css` |
| Contrast | Every pair meets WCAG AA in both themes | `tests/tokens.test.ts` |
| Symbols | One per course, drawn on a 48 px grid, each with one small movement | `src/ui/glyphs.tsx`, `glyphs.css` |

## Motion

| Name | Time | For |
|---|---|---|
| `--fast` | 160 ms | colour |
| `--med` | 260 ms | hover, press |
| `--enter` | 420 ms | things that appear, markers that slide |
| `--travel` | 640 ms | things that cross the screen |

- `--out` for what arrives, `--inout` for what travels, `--spring` for small answers to a press. Nothing is linear except a flow that never ends.
- Pointing at something never moves the page. Details appear in space that was already there. `tests/e2e.ts` measures it.
- A number in code rolls like the wheel of a phone's clock (`src/ui/wheel.tsx`): scroll over it, drag it, press a key or type. Up is always more. It turns only when you pointed at it on purpose, so scrolling the page never changes a value.
- One marker slides between choices (`useGlide`). Numbers count to their new value (`useTween`). Pages cross-fade, and a course's symbol travels from its card to the page it opens.
- With "reduce motion" on, all of it stands still.

## Structure

Every course has a level, units, what it leans on, what it opens up, and what it ends with. Units live in `content/map.json`, and the checker refuses a course whose units leave out a lesson.
