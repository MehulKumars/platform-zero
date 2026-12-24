# The product film

`public/film/demo.mp4`, 78 seconds, 1080p at 60 frames a second, with narration, music and subtitles. `sh scripts/film/make.sh` makes it again when the site changes.

**One promise:** you don't learn to build software by watching, you learn by building it. Every scene proves a part of that, or it isn't in the film.

| Seconds | Says | Shows |
|---|---|---|
| 0 | You don't learn to build software by watching. You learn by building it. | A number rolls, and a design changes |
| 7 | This is Platform Zero. | The name, and the 20 courses |
| 11 | Every lesson is something you can touch. | A search step by step, then a server under a crowd |
| 23 | Pick a goal, and twenty courses line up into one clear path. | The network, rearranging itself |
| 31 | Real code, real compilers, right in your browser. Every answer is checked. | Python, Go and C++ running, then a React component repaired |
| 44 | Drag a page together, and read the code behind it. | The page studio |
| 52 | Practise git where nothing can break. What you learn comes back. | The terminal and spaced review |
| 62 | You finish with projects you can show. | The finished projects |
| 68 | Free, open source, no account. Go build something. | The address |

## What's real

Everything on screen is the real site, run by the film's script: the pointer presses real buttons, the code really compiles, the checks really pass. Two things are helped along. Waiting is cut out, so a compile that takes a few seconds appears at once. And the project pictures are our own finished solutions, not learners' work.

## How it's made

- **Stage** (`stage.html`, `rig.mjs`): parts of the site float in 3D on colour. Time moves only when a frame is taken, so no frame is ever dropped, and quick moves are drawn at up to 16 moments and mixed into motion blur.
- **Scenes** (`scenes.mjs`): cuts are hidden in movement or in one flat colour, so scenes flow into each other. No fades to black.
- **Voice** (`voice.py`): the open Kokoro model, voice `af_heart`. Each line is transcribed back with Whisper to check that every word is clear, and again under the music.
- **Music and effects** (`sound.py`): written for the film and played on the GeneralUser GS instruments. It steps back while the voice speaks. The film sits at -15 LUFS.
