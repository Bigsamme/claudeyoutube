#!/bin/zsh
# Runs one render step, writing start, progress, result and any errors to out/render_log.txt.
#   gps/scripts/logged.sh NAME COMMAND...
setopt pipe_fail
cd ${0:a:h}/../..; L=out/render_log.txt; N=$1; shift; mkdir -p out
print "[$(date '+%F %T')] START  $N" >> $L; t=$SECONDS
"$@" 2>&1 | tee >(tr '\r' '\n' | awk -v n="$N" -v l="$L" '
  tolower($0) ~ /error|exception|traceback|failed/ { print "    ! " n ": " substr($0,1,300) >> l; fflush(l) }
  /^FRAME / { c++; if (c % 100 == 0) { print "    " n ": " $0 >> l; fflush(l) } }
  /Rendered [0-9]+\/[0-9]+/ { r++; if (r % 60 == 0) { print "    " n ": " substr($0,1,120) >> l; fflush(l) } }')
c=${pipestatus[1]}; d=$((SECONDS - t))
print "[$(date '+%F %T')] $( ((c)) && echo "FAILED (exit $c)" || echo DONE )  $N  in $((d / 60))m$((d % 60))s" >> $L
exit $c
