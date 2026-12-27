#!/bin/zsh
# sparse.sh b DIR 760: stand-in footage from a few test frames (each held until the next), to check overlays before the full render.
cd ${0:a:h}/../..; fs=($(ls $2 | grep -E '^[0-9]+\.png$')); L=$2/list.txt; : > $L
n=(); for x in $fs; do n+=($((10#${x%.png} - 8))); done; n[1]=0; n+=($3)
for i in {1..$#fs}; do a=${n[i]}; b=${n[i+1]}; print "file '${2:a}/${fs[i]}'\nduration $(( (b - a) / 30.0 ))" >> $L; done
print "file '${2:a}/${fs[-1]}'" >> $L
ffmpeg -v error -y -f concat -safe 0 -i $L -vf "fps=30,scale=1920:1080" -frames:v $3 -c:v libx264 -crf 14 -g 15 -pix_fmt yuv420p public/gps/shot_$1.mp4
