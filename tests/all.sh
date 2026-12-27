#!/bin/bash
# Runs every tests*.js offline, then (with "server" as the first word) the suites that need server.ps1.
#   bash all.sh            bash all.sh server
HERE="$(cd "$(dirname "$0")" && pwd)"; cd "$HERE" || exit 1
# A file whose checks stop half way (the test body threw: "THREW …") or that passes fewer checks than counts.txt records
# is a problem too: a check that never ran has not passed. After a clean run with new checks: bash all.sh counts
fails=0; total=0; COUNTS="$HERE/counts.txt"; NOW="${TEMP:-/tmp}/arcane-table-tests/all-counts.txt"; mkdir -p "$(dirname "$NOW")"; : > "$NOW"
for f in tests*.js; do
  r=$(bash run.sh "$f" 150000 2>&1 | grep -v "^' + esc(out")
  bad=$(echo "$r" | grep -cE "^FAIL|^ERROR|^EXCEPTION|^THREW"); p=$(echo "$r" | grep -o 'passed: [0-9]*' | grep -o '[0-9]*')
  want=$([ -f "$COUNTS" ] && grep "^$f " "$COUNTS" | cut -d' ' -f2 | tr -d '\r')
  short=0; if [ "${p:-0}" -eq 0 ] || { [ -n "$want" ] && [ "${p:-0}" -lt "$want" ]; }; then short=1; fi
  total=$((total + ${p:-0})); fails=$((fails + bad + short)); echo "$f ${p:-0}" >> "$NOW"
  [ "$bad" -gt 0 ] && printf "%-12s %4s <<< %s\n" "$f" "$p" "$(echo "$r" | grep -E '^FAIL|^ERROR|^EXCEPTION|^THREW' | head -4 | cut -c1-300)"
  [ "$short" -gt 0 ] && printf "%-12s %4s <<< only %s of %s checks ran\n" "$f" "${p:-0}" "${p:-0}" "${want:-its}"
done
echo "offline: $total passed, problems: $fails"
if [ "$1" = "counts" ]; then if [ "$fails" -eq 0 ]; then cp "$NOW" "$COUNTS"; echo "counts.txt updated"; else echo "counts.txt left alone: there are problems"; fi; fi
if [ "$1" = "server" ]; then for t in tests9.js tests19.js tests27.js tests41.js tests104.js tests105.js tests106.js tests140.js tests141.js tests143.js tests145.js tests161.js tests178.js tests313.js tests316.js tests318.js tests330.js; do echo "server $t: $(bash run-server.sh $t 2>&1 | grep -E '^FAIL|^ERROR|^EXCEPTION|^passed' | tr '\n' ' ' | cut -c1-300)"; done; fi
