cd "$(dirname "$0")/../../.."; F=$(cygpath -m "$LOCALAPPDATA")/night1-frames/darvaza-test; rm -f $F/crater/*.jpg $F/dawn/*.jpg
for s in crater dawn; do SLOT=blender OUT=$F/$s FRAMES=0,60,200 PREVIEW=0.5 bash night1/pipeline/one.sh "/c/Program Files/Blender Foundation/Blender 5.0/blender.exe" -b --factory-startup --python-exit-code 1 -P night1/darvaza/blender/$s.py 2>&1 | grep -E "Error|error|line" ; done
ffmpeg -v error -y -i $F/crater/0000.jpg -i $F/crater/0060.jpg -i $F/crater/0200.jpg -i $F/dawn/0000.jpg -i $F/dawn/0060.jpg -i $F/dawn/0200.jpg -filter_complex hstack=6 $F/s.jpg
