#!/bin/bash
# One heavy job of each kind at a time on this PC (SLOT=remotion, the default, or SLOT=blender). Waits for its turn, then runs:  [SLOT=blender] bash night1/pipeline/one.sh COMMAND...
cd "$(dirname "$0")/../.." || exit 1
export PATH="$PATH:/c/Program Files/nodejs"
L="${LOCALAPPDATA:-/tmp}/night1-slot-${SLOT:-remotion}"; L=$(cygpath -u "$L" 2>/dev/null || echo "$L")
while ! mkdir "$L" 2>/dev/null; do
  p=$(cat "$L/pid" 2>/dev/null); if [ -n "$p" ] && ! kill -0 "$p" 2>/dev/null; then rm -rf "$L"; fi; sleep 1
done
echo $$ > "$L/pid"; trap 'rm -rf "$L"' EXIT
"$@"
