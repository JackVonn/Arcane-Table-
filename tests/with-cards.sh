#!/bin/bash
# Runs one script against ../arcane-table.html with the full list of real cards loaded as window.__real.
# No network is used: the card list is the one trig-audit.sh downloads (run that first if it has never been run).
#   bash with-cards.sh deck-audit.js [virtual-ms] [q]      q is handed to the page as ?q=…
# Prints everything the script wrote to <pre id="testout">.
HERE=$(cygpath -m "$(cd "$(dirname "$0")" && pwd)")
WORK=$(cygpath -m "${TEMP:-/tmp}")/arcane-table-tests
cd "$WORK" || exit 1
[ -s bulk/all-cards.js ] || { echo "Run  bash trig-audit.sh  once first: it downloads the card list."; exit 1; }
TAG=$(basename "$1" .js)
{ cat bulk/all-cards.js; echo; cat "$HERE/$1"; } > "wc-$TAG-all.js"
awk -v js="wc-$TAG-all.js" '
/^<script>$/ && !d { print "<script>addEventListener(\"DOMContentLoaded\",function(){var c=document.getElementById(\"autoStep\");if(c)c.checked=false;var o=document.getElementById(\"oppStop\");if(o)o.checked=false;var t=document.getElementById(\"trigAsk\");if(t)t.checked=false;});window.__errs=[];window.__listTargets=true;addEventListener(\"error\",e=>__errs.push(e.message+\" @\"+e.lineno));addEventListener(\"unhandledrejection\",e=>__errs.push(\"rejection: \"+(e.reason&&(e.reason.stack||e.reason.message||e.reason))));</script>"; d=1 }
/^<\/body>/ { print "<script src=\"" js "\"></script>" }
{ print }' "$HERE/../arcane-table.html" > "wc-$TAG.html"
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
rm -rf "$WORK/profW$TAG"
"$EDGE" --headless --disable-gpu --allow-file-access-from-files --user-data-dir="$(cygpath -w "$WORK/profW$TAG")" --host-resolver-rules="MAP * ~NOTFOUND" --virtual-time-budget="${2:-60000}" --dump-dom "file:///$WORK/wc-$TAG.html${3:+?q=$3}" 2>/dev/null > "wc-$TAG-out.html"
tr '\n' '\001' < "wc-$TAG-out.html" | grep -o '<pre id="testout">[^<]*END</pre>' | tr '\001' '\n' | sed 's/<pre id="testout">//; s/END<\/pre>//; s/&#39;/'"'"'/g; s/&quot;/"/g; s/&gt;/>/g; s/&lt;/</g; s/&amp;/\&/g'
