# Interface research (24 Dec 2026)

Cited pages opened via a summarising fetcher. "Our call" marks judgement rather than evidence.

## 1. Reading comfort
- Light mode usually reads better for normal vision, more so at small sizes; some low-vision readers do better in dark. Offer both ([NN/g](https://www.nngroup.com/articles/dark-mode/)). Apple prefers following the system over an app-only switch ([HIG](https://developer.apple.com/design/human-interface-guidelines/dark-mode.md)). Keep auto as default, with override.
- Contrast: Apple sets 4.5:1 minimum and suggests 7:1 for small custom text (same page). APCA prefers Lc 90 for body text, 75 minimum at 18px, and says extra contrast stops helping ([APCA](https://git.apcacontrast.com/documentation/APCAeasyIntro)).
- Dark: avoid pure black and pure white; Material uses #121212, 87% white, lighter surfaces for elevation, desaturated accents ([codelab](https://codelabs.developers.google.com/codelabs/design-material-darktheme)).
- Tint: a 40-person study found a light green background enlarged pupils (read as less fatigue) but did not improve speed or accuracy ([Frontiers 2025](https://www.frontiersin.org/articles/10.3389/fpsyg.2025.1627013)). Weak evidence. Our call: a very faint warm neutral.
- Saturated text in the dark: a study of light-on-black reading ranked red most fatiguing ([Sensors 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11175232/)).
- Line length 50–75 characters ([Baymard](https://baymard.com/blog/line-length-readability)); WCAG AAA caps at 80 with 1.5 line spacing ([1.4.8](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html)).
- Size: comprehension improved up to 18pt in a 104-person study; line spacing mattered less ([summary of Rello et al.](https://editingresearch.byu.edu/?p=10398)). iOS default is 17pt ([HIG](https://developer.apple.com/design/human-interface-guidelines/accessibility.md)).
- Code: highlighting sped comprehension in a small study (10 people), less so for experts ([Sarkar](https://advait.org/files/sarkar_2015_syntax_colouring.pdf)). I found no solid evidence favouring one code font.

## 2. System
- Ramps in OKLCH: lightness is perceptually predictable ([Evil Martians](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)). Linear generates themes from base, accent and contrast ([Linear](https://linear.app/now/how-we-redesigned-the-linear-ui)).
- Give each step a job: background, component states, borders, solid, two text strengths ([Radix](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)). Components use semantic tokens, never raw values ([Primer](https://primer.style/product/getting-started/foundations/color-usage/)).
- State layers: hover 8%, focus 10%, pressed 10%, dragged 16% ([Material values](https://flutter.googlesource.com/mirrors/flutter/+/c83f80b2367baf0560fd9c73553a10b2fc51df5b/dev/tools/gen_defaults/data/state.json)).
- Targets 24×24 CSS px or spaced equivalently ([2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)); iOS recommends 44pt ([HIG](https://developer.apple.com/design/human-interface-guidelines/accessibility.md)).
- Focus: 2px indicator with 3:1 change ([2.4.13](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html)), never fully hidden by sticky bars ([2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)).
- Motion: about 100ms feedback, 200–300ms large changes, exits shorter ([NN/g](https://www.nngroup.com/articles/animation-duration/)); 70–400ms token steps and easing curves ([Carbon](https://carbondesignsystem.com/elements/motion/overview/)). Honour reduced motion.
- Errors: message beside the field; on form submit, a focused summary that links to it ([GOV.UK](https://design-system.service.gov.uk/components/error-summary/)). Avoid disabled buttons where possible ([GOV.UK](https://design-system.service.gov.uk/components/button/)).

## 3. Pitfalls
- Scroll hijacking disorients, worst for task-focused and mobile users ([NN/g](https://www.nngroup.com/articles/scrolljacking-101/)).
- Modals only for irreversible risk or required input ([NN/g](https://www.nngroup.com/articles/modal-nonmodal-dialog/)).
- Hidden navigation is used less and slows tasks ([NN/g](https://www.nngroup.com/articles/hamburger-menus/)).
- Feedback: 0.1s feels instant, 1s keeps flow, 10s is the attention limit ([NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/)). Show progress past 1s, percent past 10s, offer Stop, avoid bare "Loading…" ([NN/g](https://www.nngroup.com/articles/progress-indicators/)).
- Layout shift: CLS ≤0.1; shifts later than 500ms after input count ([web.dev](https://web.dev/articles/cls)).
- Keyboard traps: binding Tab in CodeMirror needs a documented escape ([CodeMirror](https://codemirror.net/examples/tab/)).
- Mobile keyboards: iOS Safari and Chrome Android shrink only the visual viewport, so fixed and bottom items get covered. `interactive-widget=resizes-content` helps Chrome, not iOS ([Chrome](https://developer.chrome.com/blog/viewport-resize-behavior)); use `visualViewport` there.
- Celebration noise: Duolingo users complained about tapping through post-lesson screens; an opt-out was tested ([Android Authority](https://www.androidauthority.com/duolingo-event-screen-opt-out-3737299/)).
- Waiting for someone else's feedback drove Exercism dropouts; v3 let learners continue ([retrospective](https://exercism.org/blog/was-exercism-v2-worth-it), [rationale](https://github.com/exercism/v3/blob/master/docs/rationale-for-v3.md)).

## 4. Transferable decisions
- **Linear:** dim navigation so content leads; fewer, softer borders; fewer, smaller icons; warmer, less saturated greys ([refresh](https://linear.app/now/behind-the-latest-design-refresh)).
- **Stripe:** language choice carries through samples ([Mintlify on Stripe](https://mintlify.com/blog/stripe-docs)).
- **react.dev:** editable examples in place, optional "Challenge 1 of 2", solution on request, visible search shortcut ([React](https://react.dev/blog/2023/03/16/introducing-react-dev)).
- **Brilliant:** attempt before explanation, manipulable models, feedback while fresh, graded help that fades ([Brilliant](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)); game elements kept from breaking focus ([ustwo](https://ustwo.com/work/brilliant)).
- **Raycast:** one Enter for the primary action, shortcuts shown beside actions, Esc steps back ([manual](https://manual.raycast.com/action-panel)).

## 5. Looking templated
Reported tells: indigo/purple gradients, default Inter, hero plus three equal cards, everything boxed with identical radius and shadow, **coloured left borders**, eyebrow labels, pill badges, sparkles, emoji icons, glass, glow, low-contrast dark, generic copy ([Supercharge](https://supercharge.design/blog/60-signs-of-ai-slop-in-ui-design), [925](https://www.925studios.co/blog/ai-slop-design-tells)). (Opinion pieces.) The antidote is choices that follow from the railway concept: line colour means "which course", station shapes mean state, and nothing is decorative.

## Recommendation

### Colour tokens
Script-computed (WCAG 2; APCA 0.0.98G Lc), against `surface` unless noted.

| token | light hex / oklch | ratio | dark hex / oklch | ratio |
|---|---|---|---|---|
| bg | #f6f5f2 / .970 .004 95 | – | #14171d / .205 .012 260 | – |
| surface | #fdfcfb / .992 .002 95 | – | #1d2127 / .245 .014 260 | – |
| sunken, code-bg* | #efeeeb / .950 .005 95 | – | #0e1217 / .180 .012 260 | – |
| ink | #212833 / .275 .022 260 | 14.47 (Lc100) | #dce0e5 / .905 .008 260 | 12.19 (Lc85) |
| ink-2 | #545b67 / .470 .022 260 | 6.68 | #b9bec7 / .800 .014 260 | 8.66 (Lc65) |
| ink-3 | #646b75 / .525 .018 260 | 5.25 (4.64 sunken) | #a2a8b2 / .730 .016 260 | 6.76 (Lc53, meta only) |
| rule (decorative) | #d9dce2 / .895 .008 260 | 1.34 | #31363e / .330 .016 260 | 1.33 |
| border (controls) | #868d97 / .640 .018 260 | 3.27 (3.07 bg) | #6b727e / .550 .020 260 | 3.34 |
| act / on-act | #233147 / #fbfaf8 | 12.57 | #f4ca5d / #151d2b | 10.83 |
| sign / on-sign | #fac840 / #192230 | 10.21 | #f4ca5d / #151d2b | 10.83 |
| focus | #1a68cb / .530 .170 257 | 5.27 | #74b2f8 / .750 .120 252 | 7.29 |
| ok / ok-bg | #1f6f3d / #dff3e3 | 5.31 | #77d199 / #1a3424 | 7.28 |
| bad / bad-bg | #ac312c / #fce9e6 | 5.55 | #f4928a / #442321 | 6.18 |
| warn / warn-bg | #7f5714 / #faeed1 | 5.56 | #eabc6e / #3c2e14 | 7.48 |

*code-bg in light is #eef0f4 (.955 .005 260); ink on it 13.00.

Syntax (ratio on code-bg): light kw #703ba1 6.51, str #05684b 5.96, num #9a490f 5.52, fn #195daa 5.77, com #626975 4.85. Dark kw #c7a6ee 9.05, str #80d1af 10.43, num #eaab78 9.48, fn #85b9ef 9.11, com #a2a8b2 7.86.

Line colours (light L .52 C .13; dark L .76 C .11; work and quant muted), light/dark: py #2e69b2/#81b4f6, js #8d5e05/#daa75d, web #9b467a/#e394c1 (new), sql #087970/#4dc8ba, go #03758e/#52c1e1, cpp #6f57ab/#b6a3f0, work #5e6a77/#a6b3c1, dsa #a7463e/#ef958b, sys #257c3a/#7fc489, ai #8d4b92/#d599d8, fde #a34d16/#ea9b72, quant #72543b/#c5a388. All are ≥5.09 on light surface and ≥6.90 on dark. Label text on them: light #fbfaf8 (≥5.00), dark #14171d (≥7.67). Always pair with the line's short code (colour blindness).

Sign yellow is 1.44:1 on light bg: use it only as a fill with dark text or a dark outline, never as the sole state cue.

### Type
*Superseded in December 2026 by the choices in [design.md](../design.md). Kept as a record.*

Keep Overpass and Overpass Mono (the signage heritage suits the concept). Body 17px/1.6; small 15/1.45; meta 13/1.4 (floor); h3 18/1.35; h2 22/1.3; h1 28→36/1.15; hero 34→52/1.05. Weights 400, 600, 750. Prose max 34rem (check it renders 60–75 characters). Code default 15px on desktop, 16px minimum on touch, line height 1.6.

### Space, shape, depth
Space 4, 8, 12, 16, 24, 32, 48, 64. Radius 6 (controls), 10 (panels), full (stations). Depth by surface and rule; one shadow, for overlays only. Page gutter 16 phone, 24+ wide.

### Motion
`--t-press:70ms; --t-fast:110ms; --t-med:150ms; --t-enter:240ms; --t-exit:160ms; --t-big:320ms`. Standard `cubic-bezier(.2,0,.38,.9)`, enter `(0,0,.38,.9)`, exit `(.2,0,1,.9)`. No overshoot, loops only while waiting.

### 30-point screen checklist
1. Body ≥4.5:1 (aim 7:1) in both themes.
2. Control borders, icons, state marks ≥3:1.
3. No pure black/white large fills in dark.
4. Saturated colour only for meaning, small areas.
5. State never by colour alone.
6. Prose ≤75 characters a line.
7. Text ≥13px; reading text ≥17px.
8. Spacing and type from the scales.
9. Only semantic tokens.
10. One primary action per view.
11. Few boxes; no nesting; no coloured left stripes.
12. Targets ≥24px; main touch targets 44px.
13. 2px+ focus ring, 3:1 on every background.
14. Sticky bars never cover focus.
15. All actions work by keyboard.
16. Editor exit visible to sighted users; Esc closes popups first.
17. Hover, pressed, selected, disabled all distinct.
18. Disabled controls explain why, or stay enabled and explain on press.
19. Response within 0.1s; progress after 1s; Stop for long runs.
20. No shift that moves what the reader is using.
21. No typed work lost on navigate, reload or reset.
22. Destructive actions confirm or undo.
23. Save failures shown where the work is.
24. Back restores scroll and position.
25. Current place and progress visible.
26. Main navigation visible.
27. Keyboard open: caret, Run and symbol keys visible.
28. No page-level horizontal scroll at 320px; no scroll traps.
29. Errors beside the cause, say how to fix, announced.
30. Celebration never blocks the next action; reduced motion honoured.

## Audit of the current UI
Source reading only; verify layout and device items in a browser.

| File | Problem (check) | Fix |
|---|---|---|
| pages.tsx Interview | Clock and session live in component state; tapping a nav link or reloading ends it silently (21) | Persist session; warn or show a "return to interview" bar |
| blocks.tsx Fill, Order, Chat, Terminal; pages.tsx Interview ticks | Answers in progress are not saved (21) | Persist per step id |
| pages.tsx Playground; blocks.tsx "Start this over"; designlab.tsx "Start over" | Reset destroys work at once (22) | Undo toast |
| store.tsx `storageOk` | Save failure is mentioned only on Me (23) | Global persistent banner; re-render on change |
| app.tsx, pages.tsx | Every route change scrolls to top, including Back (24) | Store scroll per history entry; resume lesson at current step |
| editor.tsx keymap | Esc with the search panel open and focus in code likely blurs instead of closing it (16); exit hint is only in aria-label | Put blur after other Escape handlers; show "Esc, then Tab to leave" on focus |
| editor.tsx, state.ts | Code defaults to 15px; iOS tends to zoom focused fields under 16px (27) | 16px under `pointer:coarse` |
| editor.tsx `.keys`, index.html | Symbol row sits under a 62vh editor; nothing handles the keyboard (27) | `interactive-widget=resizes-content`; pin keys with `visualViewport` on iOS |
| map.tsx stations | `tabIndex={-1}`: not keyboard reachable; open by double-click (15) | Roving tabindex, arrows, Enter opens |
| map.tsx hover | `onMouseEnter` selects, so moving to the card can cross stations and change it (20) | Hover highlights; click selects |
| style.css `.map{min-width:860px}` | Phone map scrolls sideways, stations about 20px (12, 28) | Vertical line list or per-line diagram on phones |
| style.css `--rule` | Inputs, quiet and option buttons bordered at 1.56:1 on white (2) | Use `--border` |
| style.css `--com` | 4.39:1 on code background (1) | #626975 |
| style.css `--focus` | #1f66d1 on navy `.board` is 2.90:1 (13) | Light ring on dark panels |
| style.css button:hover | `brightness(1.12)` does little on white `.opt`, `.seg`, `.routes`; no `:active` or transitions (17) | State layers and motion tokens |
| style.css `button:disabled` opacity .45; pages.tsx Welcome "Start", blocks.tsx Run/Check | Faint, unexplained (18) | Short reason beside it |
| style.css `.block`, `.hints`, `.note` | 6px coloured stripe on boxed blocks, a template tell (11) | Unboxed steps on a station rail |
| style.css `.sign`, `.board` | Large saturated yellow and navy slabs (4) | Neutral surface, thin line-colour band |
| style.css tokens | Ad hoc sizes (.76–1.7rem), radii (2–12px), hex values in `.screen`, `.clock`, `.board` (8, 9) | Scales above |
| style.css `.page{max-width:820px}` | Paragraphs on Me, Routes, Labs can exceed 80 characters (6) | `p{max-width:34rem}` in prose |
| app.tsx Ping; blocks.tsx attempt | "+N km" toast on every success, one line with ellipsis (30) | Quiet counter; toast only for station done |
| app.tsx, pages.tsx Loading | Bare "Loading …" replaces the page (19, 20) | Delayed skeleton matching layout |
| style.css `.stamp` animation | Overshoot and 1.7× zoom (30) | Fade and settle, 240ms |
