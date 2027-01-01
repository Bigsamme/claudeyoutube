#!/bin/bash
# Blender shots -> night1/SLUG/public/plates/NAME.mp4, one at a time:  bash night1/pipeline/plates.sh SLUG NAME=FRAMES [NAME=FRAMES...]
# Runs night1/SLUG/blender/NAME.py (kit.animate). Finished frames are kept, so it can be stopped and run again (delete the frame folder after changing a shot).
# Frames: %LOCALAPPDATA%/night1-frames/SLUG/NAME. Log: night1/SLUG/plates.log
cd "$(dirname "$0")/../.." || exit 1
B=${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.0/blender.exe}; S=$1; shift
FR=$(cygpath -m "$LOCALAPPDATA")/night1-frames/$S; LOG=night1/$S/plates.log; export STRATA_FILM=night1/$S; mkdir -p "night1/$S/public/plates"; bad=0
for a in "$@"; do
  s=${a%=*}; n=${a#*=}; t0=$SECONDS; mkdir -p "$FR/$s"
  for try in 1 2; do
    SLOT=blender OUT="$FR/$s" TOTAL=$n FRAMES="0-$((n - 1))" bash night1/pipeline/one.sh "$B" -b --factory-startup --python-exit-code 1 -P night1/$S/blender/$s.py > "$FR/$s.log" 2>&1 && break
  done
  ext=png; ls "$FR/$s" | grep -q '^[0-9]*\.jpg$' && ext=jpg
  have=$(ls "$FR/$s" | grep -c "^[0-9]*\.$ext$")
  if (( have != n )); then echo "[$(date +%T)] FAILED $s: $have/$n frames, see $FR/$s.log" | tee -a $LOG; bad=1; continue; fi
  ffmpeg -v error -y -framerate 30 -i "$FR/$s/%04d.$ext" -vf "scale=out_color_matrix=bt709:out_range=tv" -c:v h264_nvenc -preset p4 -tune hq -rc vbr -cq 16 -b:v 0 -g 15 -pix_fmt yuv420p \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "night1/$S/public/plates/$s.mp4" || { echo "FAILED encode $s" | tee -a $LOG; bad=1; continue; }
  dark=$(ffmpeg -hide_banner -i "night1/$S/public/plates/$s.mp4" -vf "scale=160:-2,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-" -f null - 2>/dev/null | awk -F= '/YAVG/{v=$2; if (NR>2 && (p-v>25 || v<18)) c++; p=v} END{print c+0}')
  echo "[$(date +%T)] done $s: $n frames in $((SECONDS - t0))s, sudden or dark frames: $dark" | tee -a $LOG
done
exit $bad
