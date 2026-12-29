#!/bin/bash
# bash shard.sh <k> <n> <outdir>: every n-th test file from the k-th, in a TEMP of its own
K=$1; N=$2; OUT=$3; HERE="$(cd "$(dirname "$0")" && pwd)"; cd "$HERE/tests" || exit 1
export TEMP="$OUT/tmp$K" TMP="$OUT/tmp$K"; mkdir -p "$TEMP"; : > "$OUT/r$K.txt"
i=0
for f in tests*.js; do
  if [ $((i % N)) -eq "$K" ]; then
    r=$(HARD=${HARD:-900} bash run.sh "$f" 150000 2>&1 | grep -v "^' + esc(out")
    p=$(echo "$r" | grep -o 'passed: [0-9]*' | grep -o '[0-9]*'); want=$(grep "^$f " counts.txt | cut -d' ' -f2 | tr -d '\r')
    echo "$f ${p:-0} of ${want:-?}" >> "$OUT/r$K.txt"
    echo "$r" | grep -E '^FAIL|^ERROR|^EXCEPTION|^THREW' | cut -c1-600 | sed "s/^/    $f :: /" >> "$OUT/r$K.txt"
  fi
  i=$((i+1))
done
echo finished >> "$OUT/r$K.txt"
