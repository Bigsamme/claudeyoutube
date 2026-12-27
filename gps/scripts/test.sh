#!/bin/zsh
# Shares the machine while several builders test at once.
#   gps/scripts/test.sh stills COMP OUT_DIR FRAME...        Remotion test frames (at most two at a time)
#   gps/scripts/test.sh blender SCRIPT.py                   Blender test frames, one at a time. Env: OUT, FRAMES, PREVIEW
cd ${0:a:h}/../..
case $1 in
  stills) shift; exec lockf -k /tmp/gps-stills-$((RANDOM % 2)).lock node gps/scripts/stills.mjs "$@" ;;
  blender) exec env FMT=PNG lockf -k /tmp/gps-blender.lock nice -n 5 ${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender} -b --factory-startup -P $2 --python-exit-code 1 ;;
esac
