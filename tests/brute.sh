#!/bin/bash
# Brute force: really plays EVERY Commander-legal card in a small game of its own (see brute.js) and lists what breaks.
#   bash brute.sh                 all cards, in 8 browsers side by side (several minutes)
#   bash brute.sh 0 500           only cards 0-499 of the list, in one browser
# The card list is the one trig-audit.sh downloads (run that first if it has never been run). No network is used here.
HERE=$(cygpath -m "$(cd "$(dirname "$0")" && pwd)")
WORK=$(cygpath -m "${TEMP:-/tmp}")/arcane-table-tests
cd "$WORK" || exit 1
[ -s bulk/all-cards.js ] || { echo "Run  bash trig-audit.sh  once first: it downloads the card list."; exit 1; }
{ cat bulk/all-cards.js; echo; cat "$HERE/brute.js"; } > brute-all.js
awk '
/^<script>$/ && !d { print "<script>addEventListener(\"DOMContentLoaded\",function(){var c=document.getElementById(\"autoStep\");if(c)c.checked=false;var o=document.getElementById(\"oppStop\");if(o)o.checked=false;var t=document.getElementById(\"trigAsk\");if(t)t.checked=false;});window.__errs=[];window.__listTargets=true;addEventListener(\"error\",e=>__errs.push(e.message+\" @\"+e.lineno));addEventListener(\"unhandledrejection\",e=>__errs.push(\"rejection: \"+(e.reason&&(e.reason.message||e.reason))));</script>"; d=1 }
/^<\/body>/ { print "<script src=\"brute-all.js\"></script>" }
{ print }' "$HERE/../arcane-table.html" > brute.html
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
one() {   # one <from> <to> <tag>
  rm -rf "$WORK/profB$3"
  "$EDGE" --headless --disable-gpu --allow-file-access-from-files --user-data-dir="$(cygpath -w "$WORK/profB$3")" --host-resolver-rules="MAP * ~NOTFOUND" --virtual-time-budget=200000000 --enable-logging=stderr --v=0 --dump-dom "file:///$WORK/brute.html?from=$1&to=$2&only=$ONLY" 2> "brute-log$3.txt" > "brute-out$3.html"
  tr '\n' '\001' < "brute-out$3.html" | grep -o '<pre id="testout">[^<]*END</pre>' | tr '\001' '\n' | sed 's/<pre id="testout">//; s/&#39;/'"'"'/g; s/&quot;/"/g; s/&gt;/>/g; s/&lt;/</g; s/&amp;/\&/g' > "brute-res$3.txt"
}
if [ -n "$1" ]; then one "$1" "${2:-999999}" X; cat brute-resX.txt > brute-res.txt
else
  N=8
  for i in $(seq 0 $((N - 1))); do one "c$i" "$N" "$i" & done; wait      # c3 of 8 = the fourth eighth of the list
  cat brute-res[0-7].txt > brute-res.txt
fi
echo "--- each browser's own count (DONE = it got through all of its cards) ---"
grep '^STAT' brute-res.txt
echo "--- what went wrong, most common first: count, kind, step, what, [first card] ---"
awk -F'\t' '$1 == "EXC" || $1 == "STUCK" || $1 == "BAD" { k = $1 "\t" $2 "\t" $3; n[k]++; if (!(k in eg)) eg[k] = $4 } END { for (k in n) printf "%d\t%s\t[%s]\n", n[k], k, eg[k] }' brute-res.txt | sort -rn | head -${LINES_MAX:-80}
echo "--- cards that could not be cast or played, by reason ---"
awk -F'\t' '$1 == "NOCAST" { k = $3; n[k]++; if (!(k in eg)) eg[k] = $4 } END { for (k in n) printf "%d\t%s\t[%s]\n", n[k], k, eg[k] }' brute-res.txt | sort -rn | head -40
