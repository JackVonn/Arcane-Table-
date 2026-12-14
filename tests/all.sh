#!/bin/bash
# Runs every tests*.js offline, then (with "server" as the first word) the suites that need server.ps1.
#   bash all.sh            bash all.sh server
HERE="$(cd "$(dirname "$0")" && pwd)"; cd "$HERE" || exit 1
fails=0; total=0
for f in tests*.js; do
  r=$(bash run.sh "$f" 150000 2>&1 | grep -v "^' + esc(out")
  bad=$(echo "$r" | grep -cE "^FAIL|^ERROR|^EXCEPTION"); p=$(echo "$r" | grep -o 'passed: [0-9]*' | grep -o '[0-9]*')
  total=$((total + ${p:-0})); fails=$((fails + bad))
  [ "$bad" -gt 0 ] && printf "%-12s %4s <<< %s\n" "$f" "$p" "$(echo "$r" | grep -E '^FAIL|^ERROR|^EXCEPTION' | head -4 | cut -c1-300)"
done
echo "offline: $total passed, problems: $fails"
if [ "$1" = "server" ]; then for t in tests9.js tests19.js tests27.js tests41.js; do echo "server $t: $(bash run-server.sh $t 2>&1 | grep -E '^FAIL|^ERROR|^EXCEPTION|^passed' | tr '\n' ' ' | cut -c1-300)"; done; fi
