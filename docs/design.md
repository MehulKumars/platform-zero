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

Every course has a level, units and what it ends with. Units live in `content/map.json`, and the checker refuses a course whose units leave out a lesson.

**The lines between courses** are in `content/map.json` under `links`, each with a one-sentence reason that learners can read. With `"first": true` one course comes before the other, and the map draws a full line. Without it they go well together, and the line is dotted. The checker refuses circles, courses linked to nothing, and a line that's missing although two or more lessons depend on it.

**Routes** are written short, such as `"api/*"`. When the site is built, everything those lessons need is put in front of them, so the number of lessons and hours is the real one. A route for people who already know something says so in `knows`.

## Nothing gets cut off

`tests/fit.ts` opens every kind of page on a phone, a laptop and a 2560 pixel wide screen. It fails when text lies on other text, is cut off, sticks out of its card or touches the edge, and when two fixed bars cover each other. `SHOTS=folder node tests/fit.ts` saves the pictures. Look at them after every change to the look: the test finds what's broken, not what's ugly. Sizes that hold text are in `rem`, because text grows on wide screens.

## No signs of a machine

No coloured strip down the left side of a card, no blurred glow, no small label above every heading. `tests/tokens.test.ts` keeps them out. An icon never stands alone where a name is needed, and text is never turned on its side.
