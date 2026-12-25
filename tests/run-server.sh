#!/bin/bash
# Like run.sh, but the page is served by a real server.ps1 on port 8799, so rooms can be tested.
#   bash run-server.sh tests9.js
# It starts the server, opens the test page in headless Edge, prints the result and stops the server.
# The internet link ("Open to online players") is never opened by the tests.
HERE=$(cygpath -m "$(cd "$(dirname "$0")" && pwd)")
ROOT=$(cygpath -m "$(cd "$(dirname "$0")/.." && pwd)")
WORK=$(cygpath -m "${TEMP:-/tmp}")/arcane-table-tests
# PORT=8811 bash run-server.sh tests9.js   uses another port. Two sessions that test rooms on one PC at the same moment
# would otherwise load each other's test page, and each would stop the other's server when it tidies up.
T="$HERE/${1:-tests9.js}"; PORT="${PORT:-8799}"
mkdir -p "$WORK" && cd "$WORK" || exit 1
awk -v t="$T" '
/^<script>$/ && !d { print "<script>addEventListener(\"DOMContentLoaded\",function(){var c=document.getElementById(\"autoStep\");if(c&&!window.__autoStep)c.checked=false;var o=document.getElementById(\"oppStop\");if(o&&!window.__oppStop)o.checked=false;var t=document.getElementById(\"trigAsk\");if(t&&!window.__trigAsk)t.checked=false;});window.__errs=[];window.__listTargets=true;addEventListener(\"error\",e=>__errs.push(e.message+\" @\"+e.lineno));addEventListener(\"unhandledrejection\",e=>__errs.push(\"rejection: \"+(e.reason&&(e.reason.stack||e.reason.message))));</script>"; d=1 }
/^<\/body>/ { print "<script>"; while ((getline l < t) > 0) print l; print "</script>" }
{ print }' "$ROOT/arcane-table.html" > "$ROOT/zz-test-page.html"
powershell -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w "$ROOT/server.ps1")" -Port $PORT > "$WORK/server.log" 2>&1 &
SRV=$!
# A test that plays against a second computer's game says so with a line "// @host <port>": a second server stands in for it
HPORT=$(grep -o '^// @host [0-9]*' "$T" | grep -o '[0-9]*$')
if [ -n "$HPORT" ]; then
  powershell -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w "$ROOT/server.ps1")" -Port $HPORT > "$WORK/server-host.log" 2>&1 &
  for i in $(seq 1 40); do curl -s -o /dev/null "http://localhost:$HPORT/info" && break; sleep 0.5; done
fi
for i in $(seq 1 40); do curl -s -o /dev/null "http://localhost:$PORT/info" && break; sleep 0.5; done
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
rm -rf "$WORK/profS"
"$EDGE" --headless --disable-gpu --user-data-dir="$(cygpath -w "$WORK/profS")" --use-fake-device-for-media-stream --use-fake-ui-for-media-stream --autoplay-policy=no-user-gesture-required --timeout=90000 --virtual-time-budget=90000 --dump-dom "http://localhost:$PORT/zz-test-page.html" 2>/dev/null > out-server.html
RES=$(tr '\n' '\001' < out-server.html | grep -o '<pre id="testout">[^<]*END</pre>' | tr '\001' '\n' | sed 's/<pre id="testout">//; s/&#39;/'"'"'/g; s/&quot;/"/g; s/&gt;/>/g; s/&lt;/</g; s/&amp;/\&/g')
echo "$RES" | grep -v "^PASS\|^END"
echo "passed: $(echo "$RES" | grep -c '^PASS')"
# stop the server (the PowerShell process listening on the test port) and tidy up
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='powershell.exe'\" | Where-Object { \$_.CommandLine -match 'server\.ps1' -and (\$_.CommandLine -match '-Port $PORT' -or ('$HPORT' -and \$_.CommandLine -match '-Port $HPORT')) } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force }" 2>/dev/null
kill $SRV 2>/dev/null
rm -f "$ROOT/zz-test-page.html"
ls "$ROOT/cache/rooms" 2>/dev/null | wc -l | sed 's/^/room files on disk: /'
