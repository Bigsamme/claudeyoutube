#!/bin/zsh
# Render queue: runs heavy Blender/Remotion jobs one at a time on this machine, and logs errors.
#
#   ./render-queue.sh add NAME -- COMMAND...    queue a job (runs from the project root)
#   ./render-queue.sh add NAME --upload VIDEO/qa.json out/FILM.mp4 --title "..." [upload options] -- COMMAND...
#                                               QA gate, render, thumbnail, then upload: private, public the next free morning at 09:00
#                                               unless --privacy or --publish-at says otherwise (scripts/upload_youtube.py)
#   ./render-queue.sh start                     work through the queue in the background, Mac kept awake
#   ./render-queue.sh run                       same, in the foreground
#   ./render-queue.sh status                    what is waiting, running, done and failed
#   ./render-queue.sh retry NAME                put a failed job back in the queue
#   ./render-queue.sh test ENTRY COMP PUBLIC_DIR F1 F2 F3 [F4 F5]
#                                               render 3-5 Remotion stills, then check them
#   ./render-queue.sh check IMAGE...            flag black/flat frames and build a contact sheet to look at
#
# One job = one video's render; a job may use several processes of its own (e.g. four Blender parts).
# Logs: render-queue/logs/NAME.log.  Phone: iCloud Drive > Render Queue > status.txt (RENDER_PHONE_DIR= turns it off).
setopt null_glob pipe_fail
zmodload zsh/datetime
ROOT=${0:a:h}
SELF=${0:a}
Q=${RENDER_QUEUE_DIR:-$ROOT/render-queue}
LOCK=${RENDER_LOCK:-/tmp/video-render-$UID.lock}   # shared by every checkout on this machine
ICLOUD="$HOME/Library/Mobile Documents/com~apple~CloudDocs"
if (( ! ${+RENDER_PHONE_DIR} )); then
  [[ -d $ICLOUD ]] && RENDER_PHONE_DIR="$ICLOUD/Render Queue" || RENDER_PHONE_DIR=
fi
mkdir -p $Q/{pending,running,done,failed,logs}

die() { print -u2 -- "$1"; exit 1 }
clean() { tr '\r' '\n' | sed $'s/\x1b\\[[0-9;?]*[A-Za-z]//g' | grep -v '^[[:space:]]*$' }

report() {
  local d f n j errs
  print "RENDER QUEUE   $(date '+%a %d %b, %H:%M:%S')"
  for d in running failed pending done; do
    f=($Q/$d/*.job(om))
    [[ $d == pending ]] && f=($Q/pending/*.job(n))
    print "\n${(U)d} (${#f})"
    for j in ${f[1,15]}; do
      n=${${j:t:r}#*-}
      print "  $n$(sed -n 's/^# result: /   /p' $j | tail -1)"
      if [[ $d == running || $d == failed ]] && [[ -f $Q/logs/$n.log ]]; then
        errs=$([[ $d == failed ]] && clean < $Q/logs/$n.log | grep -iE 'error|exception|traceback|failed|not found|no such' | tail -4)
        [[ -n $errs ]] && print -r -- "$errs" | cut -c1-220 | sed 's/^/      ! /'
        clean < $Q/logs/$n.log | tail -n $([[ $d == failed ]] && echo 6 || echo 1) | cut -c1-220 | sed 's/^/      | /'
      fi
    done
  done
}

publish() {
  report > $Q/status.txt
  [[ -n $RENDER_PHONE_DIR ]] && mkdir -p $RENDER_PHONE_DIR 2>/dev/null && cp $Q/status.txt $RENDER_PHONE_DIR/status.txt 2>/dev/null
  return 0
}

work() {   # holds the machine lock
  local j n t0 pid code r
  for j in $Q/running/*.job; do   # left over from a crash or reboot
    print "# result: interrupted" >> $j; mv $j $Q/failed/
  done
  while true; do
    j=($Q/pending/*.job(n[1]))
    [[ -n $j ]] || break
    n=${${j:t:r}#*-}
    mv $j $Q/running/ || continue
    j=$Q/running/${j:t}
    t0=$SECONDS
    print "[$(date '+%H:%M:%S')] start $n"
    (cd $ROOT && exec zsh $j) > $Q/logs/$n.log 2>&1 < /dev/null &
    pid=$!
    publish
    while kill -0 $pid 2>/dev/null; do
      sleep 1; (( (SECONDS - t0) % 20 == 0 )) && publish
    done
    wait $pid; code=$?
    r="$(( (SECONDS - t0) / 60 ))m$(( (SECONDS - t0) % 60 ))s"
    if (( code == 0 )); then
      print "# result: ok in $r" >> $j; mv $j $Q/done/
    else
      print "# result: exit $code after $r" >> $j; mv $j $Q/failed/
    fi
    print "[$(date '+%H:%M:%S')] $n: $( (( code == 0 )) && echo ok || echo "FAILED (exit $code)" ) in $r"
    publish
  done
}

check() {
  (( $# )) || die "check: no images"
  local f bad=0 s lo hi avg sheet=$Q/check.png a=() i fc=
  for f in $@; do
    [[ -s $f ]] || { print "MISSING  $f"; bad=1; continue }
    s=$(ffmpeg -v error -i $f -vf "format=gray,signalstats,metadata=print:file=-" -frames:v 1 -f null - 2>&1)
    lo=$(sed -n 's/.*YMIN=//p' <<< $s); hi=$(sed -n 's/.*YMAX=//p' <<< $s); avg=$(sed -n 's/.*YAVG=//p' <<< $s)
    [[ -n $hi ]] || { print "UNREADABLE  $f"; bad=1; continue }
    if (( hi < 60 )); then print "BLACK    $f (brightest $hi/255)"; bad=1
    elif (( hi - lo < 40 )); then print "FLAT     $f (range $lo-$hi: low contrast)"; bad=1
    else print "ok       $f (average $avg, range $lo-$hi)"; fi
    a+=(-i $f); fc+="[$(( ${#a} / 2 - 1 )):v]scale=-2:960,setsar=1[s$(( ${#a} / 2 - 1 ))];"
  done
  local n=$(( ${#a} / 2 ))
  if (( n > 1 )); then
    for (( i = 0; i < n; i++ )); do fc+="[s$i]"; done
    ffmpeg -v error -y $a -filter_complex "${fc}hstack=inputs=$n" -frames:v 1 $sheet && print "Look at $sheet for clipping, overlaps and unreadable text."
  fi
  return $bad
}

cmd=${1:-status}; (( $# )) && shift
case $cmd in
  add)
    name=$1; shift; up=()
    if [[ $1 == --upload ]]; then
      qa=$2 film=$3; [[ -f $ROOT/$qa && $film == out/*.mp4 ]] || die "add: --upload needs VIDEO/qa.json and out/FILM.mp4"
      shift 3
      while (( $# )) && [[ $1 != -- ]]; do up+=("$1"); shift; done
      [[ -n ${(M)up:#--title*} ]] || die "add: --upload needs --title"
      th="python3 scripts/thumbnail.py ${(q)film} --qa ${(q)qa} || echo 'WARNING: no thumbnail'"
      up=(python3 scripts/upload_youtube.py --morning-drop --qa $qa --file $film "${up[@]}")
    fi
    [[ $1 == -- && $# -ge 2 ]] || die "usage: add NAME [--upload VIDEO/qa.json out/FILM.mp4 --title T ...] -- COMMAND..."
    [[ $name =~ '^[A-Za-z0-9_][A-Za-z0-9_.-]*$' ]] || die "add: use letters, digits, . _ - in the name"
    for f in $Q/{pending,running}/*.job; do [[ ${${f:t:r}#*-} == $name ]] && die "add: $name is already queued"; done
    shift
    id=${EPOCHREALTIME/./}   # microseconds, so jobs run in the order they were added
    line="${(j: :)${(q)@}}"
    (( ${#up} )) && line="node templates/qa/qa.mjs ${(q)qa} && $line && { $th; } && ${(j: :)${(@q)up}}"
    print -r -- "$line" > $Q/$id.tmp && mv $Q/$id.tmp $Q/pending/$id-$name.job
    publish; print "queued $name" ;;
  start)
    nohup caffeinate -i $SELF run >> $Q/queue.log 2>&1 < /dev/null &!
    print "working in the background; see: ./render-queue.sh status" ;;
  run) lockf -k -s -t 0 $LOCK zsh $SELF __work; c=$?
    (( c == 75 )) && { print "Another render is running on this machine; it will pick up jobs queued here if it is this queue."; exit 0 }; exit $c ;;
  __work) work ;;
  status) report | tee $Q/status.txt ;;
  retry)
    f=($Q/failed/*-$1.job(om[1])); [[ -n $1 && -n $f ]] || die "retry: no failed job called '$1'"
    sed -i '' '/^# result: /d' $f && mv $f $Q/pending/ && publish && print "queued $1" ;;
  test)
    (( $# >= 6 && $# <= 8 )) || die "usage: test ENTRY COMP PUBLIC_DIR F1 F2 F3 [F4 F5]"
    lockf -k $LOCK zsh $SELF __test "$@" ;;
  __test)
    cd $ROOT; entry=$1 comp=$2 pub=$3; shift 3
    d=$Q/test/$comp; mkdir -p $d; imgs=()
    npx remotion bundle $entry --public-dir=$pub --out-dir=$d/bundle --log=error >/dev/null || die "bundle failed"
    for f in $@; do
      rm -f $d/$f.png
      npx remotion still $d/bundle $comp $d/$f.png --frame=$f --log=error >/dev/null; imgs+=$d/$f.png
    done
    check $imgs ;;
  check) check "$@" ;;
  *) die "$(sed -n '2,16p' $SELF)" ;;
esac
