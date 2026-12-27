#!/bin/zsh
# 1. Blender renders the continuous flight and exports tracking data.  2. Remotion runs over it and exports the film.
# Usage: ./render.sh [work-folder]   (default: ./work)
set -e
cd "${0:a:h}"
W=${1:-$PWD/work}
B=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
mkdir -p $W ../out
$B -b --factory-startup -P blender/flight.py -- --track src/track.json --track-only > $W/track.log 2>&1
pids=()
for p in 0 1 2 3; do
  $B -b --factory-startup -P blender/flight.py -- --out $W/flight --part $p/4 > $W/part$p.log 2>&1 &
  pids+=$!
done
for p in $pids; do wait $p; done
ffmpeg -v error -y -framerate 30 -i $W/flight/f%04d.png -c:v libx264 -preset medium -crf 10 -g 15 -pix_fmt yuv420p \
  -vf scale=out_color_matrix=bt709 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart public/backdrop.mp4
cd ..
npx remotion render version-hybrid-continuous/src/index.ts HybridContinuous out/video_hybrid_continuous.mp4 \
  --public-dir=version-hybrid-continuous/public --crf=20 --concurrency=6 --log=error
echo done
