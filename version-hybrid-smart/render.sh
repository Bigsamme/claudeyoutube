#!/bin/zsh
# 1. Blender renders its shots.  2. Remotion renders its scenes, labels the brain, and assembles the film.
# Usage: ./render.sh [work-folder]   (default: ./work)
set -e
cd "${0:a:h}"
W=${1:-$PWD/work}
B=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
mkdir -p $W ../out
R=($B -b --factory-startup -P blender/render.py --)
if [[ ! -e $W/raw/f0899.png ]]; then
  pids=()
  $R --out $W/tmp --raw $W/raw --frames 0-119 > $W/a.log 2>&1 & pids+=$!
  $R --out $W/tmp --raw $W/raw --frames 120-239 > $W/b.log 2>&1 & pids+=$!
  $R --out $W/tmp --raw $W/raw --frames 600-719 > $W/c.log 2>&1 & pids+=$!
  $R --out $W/tmp --raw $W/raw --frames 840-899 > $W/d.log 2>&1 & pids+=$!
  for p in $pids; do wait $p; done
fi
if [[ ! -e $W/brain/f0419.png ]]; then
  $R --out $W/tmp --raw $W/brain --frames 240-419 --no-type --spots $PWD/src/spots.json > $W/brain.log 2>&1
fi
clip() {
  ffmpeg -v error -y -framerate 30 -start_number $3 -i $W/$2/f%04d.png -frames:v $4 -c:v libx264 -preset medium -crf 10 -g 15 -pix_fmt yuv420p \
    -vf scale=out_color_matrix=bt709 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart public/$1.mp4
}
clip 1-hook raw 0 60; clip 2-molecule raw 60 60; clip 3-lock raw 120 120; clip 4-brain brain 240 180; clip 7-body raw 600 120; clip 9-close raw 840 60
cd ..
npx remotion render version-hybrid-smart/src/index.ts HybridSmart out/video_hybrid_smart.mp4 \
  --public-dir=version-hybrid-smart/public --crf=20 --concurrency=6 --log=error
echo done
