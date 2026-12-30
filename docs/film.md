# The product film

`public/film/demo.mp4`, 36 seconds, 1080p at 60 frames a second, with narration, music and subtitles. `sh scripts/film/make.sh` makes it again when the site changes.

**One promise:** you learn to build software by building it. Every scene proves a part of that, or it isn't in the film.

| Seconds | On screen | What happens |
|---|---|---|
| 0 | Learn to build software by building it. | Two numbers roll, and a design changes |
| 4 | Every idea comes with a drawing. You change the code yourself. The page checks each requirement. | A real lesson: a drawing, three lines typed, five checks passed |
| 12 | Watch your code run, line by line. | Stepping through the call stack, and answering before it goes on |
| 16 | Runs in your browser: Python, Go, C++. | Three programs, run by their real compilers |
| 20 | The full-stack route, in 14 stages. | The 14 stages of the full-stack route |
| 24 | Most stages end with projects. | Three finished projects |
| 27 | 54 projects to build. | Capstones, interview screens and portfolio pieces, counted from the site's own index |
| 32 | Platform Zero | Free and open source, no account needed, and the address |

## Rules

- **Plain sentences.** A title says what is on screen, the way you'd tell a friend. No slogans, no three short words in a row.
- **Every window faces you.** Nothing is tilted, turned or floating. If something is worth showing, it can be read.
- **One layout.** One line at the top, one window under it, always in the same place. Only what's inside the window moves.
- **Close enough to read.** A scene shows one thing at a size that still works when the film is as wide as a README.
- **One way to change scenes.** The next sheet comes up over the last one.
- **Flat colour**, from the site itself: amber, blue, green and ink.

## What's real

Everything in the windows is the real site, run by the film's script: the pointer presses real buttons, the code really compiles, the checks really pass. Two things are helped along. Waiting is cut out, so a compile that takes a few seconds appears at once. And parts of the page around the thing being shown are sometimes hidden. The project pictures are our own finished solutions, not learners' work.

## How it's made

- **Stage** (`stage.html`, `rig.mjs`): windows with the site in them, and a camera that only looks around inside a window. Time moves only when a frame is taken, so no frame is ever dropped, and quick moves are drawn at several moments and mixed into motion blur.
- **Scenes** (`scenes.mjs`): what's typed, pressed and said, and when.
- **Voice** (`voice.py`): the open Kokoro model, voice `af_heart`. Each line is transcribed back with Whisper to check that every word is clear, and again under the music.
- **Music and effects** (`sound.py`): written for the film and played on the GeneralUser GS instruments. It steps back while the voice speaks.
