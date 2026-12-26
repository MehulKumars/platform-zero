#!/bin/sh
# Makes the product film again: public/film/demo.mp4, its subtitles, and docs/media/demo.webp. About ten minutes.
# Needs a build (npm run build), Chrome, ffmpeg, "npm install --no-save sharp", and Python with numpy, scipy, soundfile,
# kokoro-onnx, sherpa-onnx and tinysoundfont.
#   VOICE      a folder with kokoro.onnx and voices.bin (github.com/thewh1teagle/kokoro-onnx) and sherpa-onnx-whisper-base.en
#   SOUNDFONT  GeneralUser-GS.sf2 (github.com/mrbumpy409/GeneralUser-GS)
# To rehearse one scene as pictures: FPS=30 DRY=1,3.5 node scripts/film/scenes.mjs lesson, then look in .film/
set -e
cd "$(dirname "$0")/../.."
mkdir -p .film public/film docs/media
python3 scripts/film/voice.py
node scripts/shots.ts --film museum-site recipe-box help-desk
for scene in hook lesson run code path work kinds end; do node scripts/film/scenes.mjs $scene; done
python3 scripts/film/sound.py
python3 scripts/film/subtitles.py
cd .film
for clip in 0*.mp4; do echo "file '$clip'"; done > list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -c copy silent.mp4
ffmpeg -y -loglevel error -i silent.mp4 -i mix.wav -i ../public/film/demo.vtt -map 0:v -map 1:a -map 2:s -af "volume=1.6dB,alimiter=limit=0.84:level=false" -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -g 120 -c:a aac -b:a 192k -c:s mov_text -metadata:s:s:0 language=eng -movflags +faststart -metadata title="Platform Zero" ../public/film/demo.mp4
ffmpeg -y -loglevel error -i silent.mp4 -vf "fps=15,scale=1200:-1:flags=lanczos" -c:v libwebp_anim -quality 72 -compression_level 5 -loop 0 -an ../docs/media/demo.webp
