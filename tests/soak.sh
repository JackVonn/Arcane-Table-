#!/bin/bash
# Bots play whole games against each other with the real cards saved in ../cache/api.
#   bash soak.sh [games] [turns] [seed]        e.g.  bash soak.sh 3 36 7
# Prints how the games went, anything that got stuck or threw an error, and the card text the game
# most often left "by hand". No network is used.
HERE=$(cygpath -m "$(cd "$(dirname "$0")" && pwd)")
WORK=$(cygpath -m "${TEMP:-/tmp}")/arcane-table-tests
GAMES="${1:-3}"; TURNS="${2:-36}"; SEED="${3:-12345}"
mkdir -p "$WORK" && cd "$WORK" || exit 1
if [ ! -s real-cards.js ]; then
  powershell -NoProfile -Command "\$dir='$(cygpath -w "$HERE/../cache/api")'; \$seen=@{}; \$out=New-Object System.Collections.ArrayList; foreach (\$f in Get-ChildItem \$dir -Filter *.json) { try { \$j = Get-Content \$f.FullName -Raw -Encoding UTF8 | ConvertFrom-Json } catch { continue }; \$list=@(); if (\$j.object -eq 'list') { \$list=\$j.data } elseif (\$j.object -eq 'card') { \$list=@(\$j) } elseif (\$j.data) { \$list=\$j.data }; foreach (\$c in \$list) { if (-not \$c -or \$c.object -ne 'card' -or -not \$c.name -or \$seen.ContainsKey(\$c.name)) { continue }; \$seen[\$c.name]=1; \$text=\$c.oracle_text; \$mana=\$c.mana_cost; \$pw=\$c.power; \$tg=\$c.toughness; \$loy=\$c.loyalty; if (\$null -eq \$text -and \$c.card_faces) { \$text=(\$c.card_faces | ForEach-Object { \$_.name + ': ' + \$_.oracle_text }) -join \"\`n\`n\"; \$mana=\$c.card_faces[0].mana_cost; \$pw=\$c.card_faces[0].power; \$tg=\$c.card_faces[0].toughness; \$loy=\$c.card_faces[0].loyalty }; [void]\$out.Add([pscustomobject]@{ id=\$c.id; name=\$c.name; type=\$c.type_line; mana=\"\$mana\"; cmc=[double]\$c.cmc; text=\"\$text\"; pt=\$(if (\$null -ne \$pw) { \"\$pw/\$tg\" } else { '' }); loy=\"\$loy\"; ci=(@(\$c.color_identity) -join '') }) } }; [IO.File]::WriteAllText('$(cygpath -w "$WORK/real-cards.js")', 'window.__real = ' + (\$out | ConvertTo-Json -Compress -Depth 3) + ';', (New-Object Text.UTF8Encoding \$false))"
fi
{ cat real-cards.js; echo; cat "$HERE/soak.js"; } > soak-all.js
awk -v t="$WORK/soak-all.js" '
/^<script>$/ && !d { print "<script>addEventListener(\"DOMContentLoaded\",function(){var c=document.getElementById(\"autoStep\");if(c&&!window.__autoStep)c.checked=false;var o=document.getElementById(\"oppStop\");if(o&&!window.__oppStop)o.checked=false;var t=document.getElementById(\"trigAsk\");if(t&&!window.__trigAsk)t.checked=false;});window.__errs=[];window.__listTargets=true;addEventListener(\"error\",e=>__errs.push(e.message+\" @\"+e.lineno));addEventListener(\"unhandledrejection\",e=>__errs.push(\"rejection: \"+(e.reason&&(e.reason.stack||e.reason.message))));</script>"; d=1 }
/^<\/body>/ { print "<script>"; while ((getline l < t) > 0) print l; print "</script>" }
{ print }' "$HERE/../arcane-table.html" > soak.html
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
rm -rf "$WORK/profK"
"$EDGE" --headless --disable-gpu --user-data-dir="$(cygpath -w "$WORK/profK")" --host-resolver-rules="MAP * ~NOTFOUND" --virtual-time-budget=$((GAMES * 2400000)) --dump-dom "file:///$WORK/soak.html?games=$GAMES&turns=$TURNS&seed=$SEED" 2>/dev/null > soak-out.html
tr '\n' '\001' < soak-out.html | grep -o '<pre id="testout">[^<]*END</pre>' | tr '\001' '\n' | sed 's/<pre id="testout">//; s/&#39;/'"'"'/g; s/&quot;/"/g; s/&gt;/>/g; s/&lt;/</g; s/&amp;/\&/g'
