#!/bin/bash
# quick look: bash night1/peigneur/blender/test.sh NAME FRAMES [SCALE] -> sheet in the scratch frames folder
cd "$(dirname "$0")/../../.."; T=$(cygpath -m "$LOCALAPPDATA")/night1-frames/peigneur-test; rm -rf "$T/$1"; mkdir -p "$T/$1"
OUT=$T/$1 FRAMES=$2 PREVIEW=${3:-0.4} SPP=16 SLOT=blender timeout 280 bash night1/pipeline/one.sh "/c/Program Files/Blender Foundation/Blender 5.0/blender.exe" -b --factory-startup --python-exit-code 1 -P night1/peigneur/blender/$1.py > $T/$1.log 2>&1 || grep -vE "^(Fra|Info|Saved)" $T/$1.log | tail -12
F=($T/$1/*.[jp][pn]g); n=${#F[@]}; I=(); a=""; b=""; l=""
for i in "${!F[@]}"; do I+=(-i "${F[$i]}"); a+="[$i]scale=360:640[a$i];"; b+="[a$i]"; l+="${l:+|}$((i%5*364))_$((i/5*644))"; done
ffmpeg -v error -y "${I[@]}" -filter_complex "$a${b}xstack=inputs=$n:fill=black:layout=$l" -frames:v 1 -update 1 $T/$1.jpg; echo $n frames
