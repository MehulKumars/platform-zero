#!/bin/sh
# Makes the product film again: public/film/demo.mp4, its subtitles, and docs/media/demo.webp. About fifteen minutes.
# Needs a build (npm run build), Chrome, ffmpeg, "npm install --no-save sharp", and Python with numpy, scipy, soundfile,
# kokoro-onnx, sherpa-onnx and tinysoundfont.
#   VOICE      a folder with kokoro.onnx and voices.bin (github.com/thewh1teagle/kokoro-onnx) and sherpa-onnx-whisper-base.en
#   SOUNDFONT  GeneralUser-GS.sf2 (github.com/mrbumpy409/GeneralUser-GS)
# To rehearse one scene: FPS=30 DRY=1,3.5 node scripts/film/scenes.mjs touch, then look in .film/
set -e
cd "$(dirname "$0")/../.."
python3 scripts/film/voice.py
for scene in hook name touch path code design keep work end; do node scripts/film/scenes.mjs $scene; done
python3 scripts/film/sound.py
python3 scripts/film/subtitles.py
mkdir -p public/film docs/media && cd .film
for clip in 0*.mp4; do echo "file '$clip'"; done > list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -c copy silent.mp4
ffmpeg -y -loglevel error -i silent.mp4 -i mix.wav -i ../public/film/demo.vtt -map 0:v -map 1:a -map 2:s -vf gradfun=2.2:18 -af "volume=2.2dB,alimiter=limit=0.84:level=false" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -g 120 -c:a aac -b:a 160k -c:s mov_text -metadata:s:s:0 language=eng -t 78 -movflags +faststart -metadata title="Platform Zero" ../public/film/demo.mp4
ffmpeg -y -loglevel error -i silent.mp4 -filter_complex "[0:v]split=5[a][b][c][d][e];[a]trim=3.3:6.7,setpts=PTS-STARTPTS[a1];[b]trim=7.05:8.9,setpts=PTS-STARTPTS[b1];[c]trim=25.2:27.6,setpts=PTS-STARTPTS[c1];[d]trim=36.7:40.1,setpts=PTS-STARTPTS[d1];[e]trim=62.2:65.2,setpts=PTS-STARTPTS[e1];[a1][b1][c1][d1][e1]concat=n=5:v=1,fps=18,scale=880:-1:flags=lanczos" -c:v libwebp_anim -quality 66 -compression_level 5 -loop 0 -an ../docs/media/demo.webp
