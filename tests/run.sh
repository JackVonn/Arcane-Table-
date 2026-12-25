#!/bin/bash
# Runs one test file against ../arcane-table.html in headless Edge (Git Bash). No network is used.
#   bash run.sh tests2.js          (tests.js = rules, tests2.js = spells / targets / priority, tests4.js = page and menus)
# Prints every line that is not a PASS, then the number of passes.
HERE=$(cygpath -m "$(cd "$(dirname "$0")" && pwd)")
WORK=$(cygpath -m "${TEMP:-/tmp}")/arcane-table-tests
T="$HERE/${1:-tests2.js}"; MS="${2:-90000}"
mkdir -p "$WORK" && cd "$WORK" || exit 1
NOIDB=$(grep -c "@memory-storage" "$T")
awk -v t="$T" -v noidb="$NOIDB" '
/^<script>$/ && !d { print "<script>addEventListener(\"DOMContentLoaded\",function(){var c=document.getElementById(\"autoStep\");if(c&&!window.__autoStep)c.checked=false;var o=document.getElementById(\"oppStop\");if(o&&!window.__oppStop)o.checked=false;var t=document.getElementById(\"trigAsk\");if(t&&!window.__trigAsk)t.checked=false;});window.__errs=[];window.__listTargets=true;addEventListener(\"error\",e=>__errs.push(e.message+\" @\"+e.lineno));addEventListener(\"unhandledrejection\",e=>__errs.push(\"rejection: \"+(e.reason&&(e.reason.stack||e.reason.message))));</script>"; if (noidb+0 > 0) print "<script>Object.defineProperty(window,\"indexedDB\",{get(){throw new Error(\"switched off for this test\")}});</script>"; d=1 }
/^<\/body>/ { print "<script>"; while ((getline l < t) > 0) print l; print "</script>" }
{ print }' "$HERE/../arcane-table.html" > t.html
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
rm -rf "$WORK/prof"
# A page that loops without ever waiting never uses up its virtual time: the browser is stopped after HARD real seconds
# (the file then reports "passed: 0", which all.sh counts as a problem).
timeout "${HARD:-300}" "$EDGE" --headless --disable-gpu --user-data-dir="$(cygpath -w "$WORK/prof")" --host-resolver-rules="MAP * ~NOTFOUND" --virtual-time-budget="$MS" --dump-dom "file:///$WORK/t.html" 2>/dev/null > out.html
RES=$(tr '\n' '\001' < out.html | grep -o '<pre id="testout">[^<]*END</pre>' | tr '\001' '\n' | sed 's/<pre id="testout">//; s/&#39;/'"'"'/g; s/&quot;/"/g; s/&gt;/>/g; s/&lt;/</g; s/&amp;/\&/g')
echo "$RES" | grep -v "^PASS\|^END"
echo "passed: $(echo "$RES" | grep -c '^PASS')"
