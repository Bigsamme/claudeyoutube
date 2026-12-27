#!/bin/zsh
# Queues the whole GPS film, one render at a time: 3 Blender shots, 6 chapters, final join. Log: out/render_log.txt
#   gps/render.sh [shots] [chapters] [final]     default: all.  Then: ./render-queue.sh start
#   SHOTS="b:760" gps/render.sh shots            one shot only
# Before it: python3 gps/scripts/timing.py && node gps/scripts/sound.mjs
cd ${0:a:h}/..
Q=./render-queue.sh; R=gps/scripts/logged.sh; B=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}; P=out/gps_parts
mkdir -p gps/frames $P public/gps
(( $# )) || set -- shots chapters final
CH=($(python3 -c "import json;print(*(f\"{c['id']}:{c['start']}-{c['start']+c['frames']-1}\" for c in json.load(open('gps/src/timing.json'))['chapters']))"))
for step in $@; do case $step in
  shots) for x in ${=SHOTS:-a:900 b:760 c:700}; do n=${x%:*}
    $Q add gps-shot-$n -- $R shot-$n env FMT=PNG OUT=gps/frames/$n $B -b --factory-startup -P gps/blender/shot_$n.py --python-exit-code 1
    $Q add gps-plate-$n -- $R plate-$n gps/scripts/plate.sh $n ${x#*:}
  done ;;
  chapters) for c in $CH; do
    $Q add gps-part-${c%:*} -- $R part-${c%:*} npx remotion render gps/src/index.tsx Film $P/${c%:*}.mp4 --frames=${c#*:} --muted --codec=h264 --crf=16 --color-space=bt709 --concurrency=${CONCURRENCY:-6}
  done ;;
  final) $Q add gps-final -- $R final gps/scripts/join.sh ;;
esac; done
