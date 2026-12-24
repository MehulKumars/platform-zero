#!/bin/sh
# Films the product demo again: public/film/demo.mp4 and docs/media/demo.webp.
# Needs a build (npm run build), Chrome, ffmpeg, and Python with numpy and scipy. Takes about ten minutes.
# To rehearse without rendering: FPS=10 DRY=1,3.5 node scripts/film/scenes.mjs studio, then look in .film/
set -e
cd "$(dirname "$0")/../.."
node scripts/film/opening.mjs
for scene in courses solve studio git mission wall phone end; do node scripts/film/scenes.mjs $scene; done
python3 scripts/film/music.py
mkdir -p public/film docs/media && cd .film
for clip in a b1 b2 b3 b4 b5 c1 c2 c3; do echo "file '$clip.mp4'"; done > list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -c copy silent.mp4
ffmpeg -y -loglevel error -i silent.mp4 -i music.wav -map 0:v -map 1:a -af volume=-2dB -c:v libx264 -preset slow -crf 24 -tune animation -pix_fmt yuv420p -g 120 -c:a aac -b:a 192k -shortest -movflags +faststart ../public/film/demo.mp4
ffmpeg -y -loglevel error -i silent.mp4 -filter_complex "[0:v]split=5[a][b][c][d][e];[a]trim=1.5:4.1,setpts=PTS-STARTPTS[a1];[b]trim=23.6:26.6,setpts=PTS-STARTPTS[b1];[c]trim=37.2:40.4,setpts=PTS-STARTPTS[c1];[d]trim=62.0:64.8,setpts=PTS-STARTPTS[d1];[e]trim=71.4:74.2,setpts=PTS-STARTPTS[e1];[a1][b1][c1][d1][e1]concat=n=5:v=1,fps=20,scale=960:-1:flags=lanczos" -c:v libwebp_anim -quality 72 -compression_level 5 -loop 0 -an ../docs/media/demo.webp
