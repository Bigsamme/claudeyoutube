#!/bin/zsh
# Renders all 900 frames in Blender (4 processes), then joins them with the original soundtrack.
# Usage: ./render.sh [work-folder]   (default: ./frames)
set -e
cd "${0:a:h}"
W=${1:-$PWD/frames}
B=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
mkdir -p $W ../out
pids=()
for p in 0 1 2 3; do
  $B -b --factory-startup -P blender/render.py -- --out $W/final --raw $W/raw --part $p/4 > $W/part$p.log 2>&1 &
  pids+=$!
done
for p in $pids; do wait $p; done
ffmpeg -v error -y -framerate 30 -i $W/final/f%04d.png -i ../public/track.wav \
  -c:v libx264 -preset slow -crf 20 -maxrate 25M -bufsize 50M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf scale=out_color_matrix=bt709 \
  -c:a aac -b:a 256k -t 30 -movflags +faststart ../out/video_blender_only.mp4
echo done
