#!/bin/zsh
# plate.sh a 900: checks that every frame exists, then encodes gps/frames/a into public/gps/shot_a.mp4
cd ${0:a:h}/../..; n=$(ls gps/frames/$1 | grep -c '^[0-9]*.png$')
(( n == $2 )) || { print "Error: gps/frames/$1 has $n of $2 frames"; exit 1 }
ffmpeg -v error -y -framerate 30 -i gps/frames/$1/%04d.png -vf scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -crf 12 -preset slow -g 15 -pix_fmt yuv420p \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart public/gps/shot_$1.mp4
