#!/bin/zsh
# Queues the five 20 s films (about 7 hours on an M1 Max). Finished frames are kept, so it can be stopped and re-run.
#   node showcase/sound.mjs && showcase/films.sh [01 02 ...] && ./render-queue.sh start
cd ${0:a:h}/..
B=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}; Q=./render-queue.sh; F=showcase/frames; P=showcase/public/films; O=out/showcase_films
mkdir -p $O $P $F
X=(-c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart)
VF="scale=out_color_matrix=bt709:out_range=tv"
plate() { $Q add film-$1-frames -- env SPP=$3 OUT=$F/$1 $B -b --factory-startup -P showcase/film/$2.py --python-exit-code 1; }
full() { print "[ \$(ls $F/$1 | grep -cE '^[0-9]+\.(jpg|png)\$') = 600 ] || { echo 'Error: frames missing in $F/$1'; exit 1; }"; }
over() { $Q add film-$1-$4 -- npx remotion render showcase/src/index.tsx $2 $O/$3.mp4 --public-dir=$P/.. --codec=h264 --crf=15 --image-format=png --color-space=bt709 --log=error; }
srcpat() { print "\$(ls $F/$1/0000.jpg >/dev/null 2>&1 && echo $F/$1/%04d.jpg || echo $F/$1/%04d.png)"; }
(( $# )) || set -- 01 02 03 04 05
for n in $@; do case $n in
  01) plate 01 01_ocean 32; $Q add film-01-final -- sh -c "$(full 01); ffmpeg -v error -y -framerate 30 -i $(srcpat 01) -i $P/01.wav -vf $VF $X -c:a aac -b:a 256k -shortest $O/01-ocean.mp4" ;;
  02) plate 02 02_watch 48; $Q add film-02-final -- sh -c "$(full 02); ffmpeg -v error -y -framerate 30 -i $(srcpat 02) -i $P/02.wav -vf $VF $X -c:a aac -b:a 256k -shortest $O/02-watch.mp4" ;;
  03) over 03 DaylightFilm 03-daylight final ;;
  04) plate 04 04_engine 64; $Q add film-04-plate -- sh -c "$(full 04); ffmpeg -v error -y -framerate 30 -i $(srcpat 04) -vf $VF ${X/15/8} $P/04-plate.mp4"; over 04 EngineFilm 04-engine final ;;
  05) plate 05 05_volcano 32; $Q add film-05-plate -- sh -c "$(full 05); ffmpeg -v error -y -framerate 30 -i $F/05/%04d.png -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le $P/05-plate.mov"; over 05 VolcanoFilm 05-volcano final ;;
esac; done
