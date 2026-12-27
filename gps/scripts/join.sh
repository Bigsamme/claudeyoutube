#!/bin/zsh
# Joins the six chapter renders and adds the sound mix. The picture is re-encoded once (the moving paper grain makes the
# joined chapters about 7 GB; this caps it at 20 Mbps, above what YouTube asks for at 1080p). The chapter files stay as the masters.
cd ${0:a:h}/../..; set -e
for c in hook ch1 ch2 ch3 ch4 ch5; do [[ -s out/gps_parts/$c.mp4 ]] || { print "Error: out/gps_parts/$c.mp4 is missing"; exit 1 }; print "file '$PWD/out/gps_parts/$c.mp4'"; done > out/gps_parts/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/gps_parts/list.txt -i public/gps/mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 21 -maxrate 20M -bufsize 40M -pix_fmt yuv420p \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -t 600 -movflags +faststart out/gps_explainer_10min.tmp.mp4
mv out/gps_explainer_10min.tmp.mp4 out/gps_explainer_10min.mp4
