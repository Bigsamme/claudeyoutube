#!/bin/bash
# Windows (Git Bash): renders the four Blender shots one at a time, then encodes each to kola/public/plates/<shot>.mp4.
# Usage: bash kola/render-plates.sh [rig shaft cap earth]   Finished frames are kept, so it can be stopped and re-run.
# Frames go to %LOCALAPPDATA%/kola-frames (outside OneDrive). Log: kola/render-plates.log
cd "$(dirname "$0")/.." || exit 1
B=${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.0/blender.exe}
FR=$(cygpath -m "$LOCALAPPDATA")/kola-frames
LOG=kola/render-plates.log
declare -A N=([rig]=389 [shaft]=1055 [cap]=484 [earth]=586)
mkdir -p kola/public/plates
(( $# )) || set -- rig shaft cap earth
for s in "$@"; do
  t0=$SECONDS; mkdir -p "$FR/$s"
  echo "[$(date +%T)] start $s (${N[$s]} frames)" >> $LOG
  OUT="$FR/$s" TOTAL=${N[$s]} FRAMES="0-$((N[$s] - 1))" "$B" -b --factory-startup --python-exit-code 1 -P kola/blender/$s.py > "$FR/$s.log" 2>&1
  code=$?
  ext=jpg; have=$(ls "$FR/$s" | grep -c '^[0-9]*\.jpg$')
  if (( have == 0 )); then ext=png; have=$(ls "$FR/$s" | grep -c '^[0-9]*\.png$'); fi
  if (( code != 0 || have != N[$s] )); then echo "[$(date +%T)] FAILED $s: exit $code, $have/${N[$s]} frames, see $FR/$s.log" | tee -a $LOG; exit 1; fi
  # the wet half of the shaft is very dark: lift its midtones from frame 620 on
  vf="scale=out_color_matrix=bt709:out_range=tv"; [[ $s == shaft ]] && vf="eq=eval=frame:gamma='1+0.45*clip((n-600)/60,0,1)',$vf"
  if ffmpeg -hide_banner -encoders 2>/dev/null | grep -q h264_nvenc; then
    vcodec=(-c:v h264_nvenc -preset p4 -tune hq -rc vbr -cq 16 -b:v 0 -g 15)
  else
    vcodec=(-c:v libx264 -preset medium -crf 14 -g 15)
  fi
  ffmpeg -v error -y -framerate 30 -i "$FR/$s/%04d.$ext" -vf "$vf" "${vcodec[@]}" -pix_fmt yuv420p \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart kola/public/plates/$s.mp4 || { echo "FAILED encode $s" | tee -a $LOG; exit 1; }
  echo "[$(date +%T)] done $s in $((SECONDS - t0))s" | tee -a $LOG
done
