#!/bin/bash
# Checks the built-in decks against the real card list and lets bots play them (see decks.js). No network is used:
# the card list is the one trig-audit.sh downloads (run that first if it has never been run).
#   bash decks.sh
HERE=$(cygpath -m "$(cd "$(dirname "$0")" && pwd)")
WORK=$(cygpath -m "${TEMP:-/tmp}")/arcane-table-tests
cd "$WORK" || exit 1
[ -s bulk/all-cards.js ] || { echo "Run  bash trig-audit.sh  once first: it downloads the card list."; exit 1; }
{ cat bulk/all-cards.js; echo; cat "$HERE/decks.js"; } > decks-all.js
awk '
/^<script>$/ && !d { print "<script>addEventListener(\"DOMContentLoaded\",function(){var c=document.getElementById(\"autoStep\");if(c)c.checked=false;var o=document.getElementById(\"oppStop\");if(o)o.checked=false;var t=document.getElementById(\"trigAsk\");if(t)t.checked=false;});window.__errs=[];window.__listTargets=true;window.__dump=!!location.search;addEventListener(\"error\",e=>__errs.push(e.message+\" @\"+e.lineno));addEventListener(\"unhandledrejection\",e=>__errs.push(\"rejection: \"+(e.reason&&(e.reason.stack||e.reason.message||e.reason))));</script>"; d=1 }
/^<\/body>/ { print "<script src=\"decks-all.js\"></script>" }
{ print }' "$HERE/../arcane-table.html" > decks.html
Q="${2:+?dump=1}"
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
rm -rf "$WORK/profD"
"$EDGE" --headless --disable-gpu --allow-file-access-from-files --user-data-dir="$(cygpath -w "$WORK/profD")" --host-resolver-rules="MAP * ~NOTFOUND" --virtual-time-budget="${1:-3000000}" --dump-dom "file:///$WORK/decks.html$Q" 2>/dev/null > decks-out.html
RES=$(tr '\n' '\001' < decks-out.html | grep -o '<pre id="testout">[^<]*END</pre>' | tr '\001' '\n' | sed 's/<pre id="testout">//; s/&#39;/'"'"'/g; s/&quot;/"/g; s/&gt;/>/g; s/&lt;/</g; s/&amp;/\&/g')
echo "$RES" | grep -v "^PASS\|^END"
echo "passed: $(echo "$RES" | grep -c '^PASS')"
