#!/bin/bash
# Final film: QA gate, then Remotion frames -> h264_nvenc with the mix muxed in -> out/mponeng_mine_2min.mp4. Log: mponeng/render-final.log
cd "$(dirname "$0")/.." || exit 1
export PATH="$PATH:/c/Program Files/nodejs"
LOG=mponeng/render-final.log; FR=$(cygpath -m "$LOCALAPPDATA")/mponeng-frames/final; OUT=out/mponeng_mine_2min.mp4
say() { echo "[$(date +%T)] $*" | tee -a $LOG; }
t0=$SECONDS; say "start"
node templates/qa/qa.mjs mponeng/qa.json >> $LOG 2>&1 || { say "BLOCKED by the QA gate"; exit 1; }
t1=$SECONDS; mkdir -p "$FR"
npx remotion render mponeng/src/index.ts Mponeng "$FR" --sequence --image-format=jpeg --jpeg-quality=95 --image-sequence-pattern='[frame].[ext]' --public-dir=mponeng/public --concurrency=${CONC:-6} --log=error >> $LOG 2>&1 || { say "FAILED frames"; exit 1; }
t2=$SECONDS; n=$(ls "$FR" | grep -c '\.jpeg$'); say "$n frames in $((t2 - t1))s"
ffmpeg -v error -y -framerate 30 -i "$FR/%04d.jpeg" -i mponeng/public/mix.wav -vf "scale=out_color_matrix=bt709:out_range=tv" -c:v h264_nvenc -preset p6 -tune hq -rc vbr -cq 21 -b:v 0 -maxrate 30M -bufsize 60M -pix_fmt yuv420p \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart $OUT >> $LOG 2>&1 || { say "FAILED encode"; exit 1; }
python scripts/thumbnail.py $OUT --qa mponeng/qa.json 2>&1 | tee -a $LOG
say "done: encode $((SECONDS - t2))s, total $((SECONDS - t0))s, $(du -h $OUT | cut -f1)"
