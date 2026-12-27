#!/bin/zsh
# Queues the five showcase stills. Usage: showcase/render.sh && ./render-queue.sh start
cd ${0:a:h}/..
B=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}; O=out/progress_showcase; P=showcase/public; Q=./render-queue.sh
mkdir -p $O $P
blend() { $Q add $1 -- sh -c "$B -b --factory-startup -P showcase/blender/$2.py -o /tmp/showcase_$2_#### --render-frame 1 && mv /tmp/showcase_$2_0001.png $3"; }
still() { $Q add $1 -- npx remotion still showcase/src/index.tsx $2 $O/$3.png --public-dir=$P --log=error; }
blend show-01 01_ocean $O/01.png
blend show-02 02_watch $O/02.png
still show-03 Daylight 03
blend show-04a 04_engine $P/engine.png
still show-04b Engine 04
blend show-05a 05_volcano $P/volcano.png
still show-05b Volcano 05
