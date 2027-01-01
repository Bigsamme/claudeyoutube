#!/bin/bash
# plate.sh island|house SHOT FRAMECOUNT OUTDIR : renders a shot to OUTDIR/SHOT.mp4 (frames kept in OUTDIR/SHOT/, so it can resume). Queue it with render-queue.sh.
BL=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}; [[ -x $BL ]] || BL="/c/Program Files/Blender Foundation/Blender 5.0/blender.exe"
H=$(cd "$(dirname "$0")" && pwd); F=$4/$2; mkdir -p "$F" || exit 1
[[ $1 == island ]] && export ANCHORS=$(cd "$4" && pwd)/anchors-$2.json
SHOT=$2 OUT=$F FRAMES=0-$(($3-1)) "$BL" -b --factory-startup --python-exit-code 1 -P "$H/$1.py" || exit 1
ffmpeg -v error -y -framerate 30 -i "$F/%04d.jpg" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset fast -crf 13 -g 15 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "$4/$2.mp4"
