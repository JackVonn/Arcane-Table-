#!/bin/bash
# Checks the triggered abilities of EVERY Commander-legal card against the game.   bash trig-audit.sh [how many lines to list]
# The card list is downloaded once from Scryfall (about 25 MB) into the temp folder; after that no network is used.
HERE=$(cygpath -m "$(cd "$(dirname "$0")" && pwd)")
WORK=$(cygpath -m "${TEMP:-/tmp}")/arcane-table-tests
N="${1:-120}"
mkdir -p "$WORK/bulk" && cd "$WORK" || exit 1
# The list is built again when it comes from an earlier version (it had only the front of a two-part card).
if [ -s bulk/all-cards.js ] && ! grep -q '"layout":' bulk/all-cards.js; then rm -f bulk/all-cards.js; fi
if [ ! -s bulk/all-cards.js ] && [ ! -s bulk/oracle.jsonl ]; then
  URL=$(curl -s -A "ArcaneTable/1.0" -H "Accept: application/json" https://api.scryfall.com/bulk-data/oracle-cards | grep -o '"jsonl_download_uri":"[^"]*"' | cut -d'"' -f4)
  curl -s -A "ArcaneTable/1.0" -o bulk/oracle.jsonl.gz "$URL" && gunzip -f bulk/oracle.jsonl.gz || exit 1
fi
if [ ! -s bulk/all-cards.js ]; then
  powershell -NoProfile -Command "\$dir='$(cygpath -w "$WORK/bulk")'; \$sw=New-Object IO.StreamWriter((Join-Path \$dir 'all-cards.js'),\$false,(New-Object Text.UTF8Encoding \$false)); \$sw.Write('window.__real = ['); \$n=0; foreach (\$line in [IO.File]::ReadLines((Join-Path \$dir 'oracle.jsonl'))) { if (\$line.Length -lt 10) { continue }; try { \$c = \$line | ConvertFrom-Json } catch { continue }; if (\$c.legalities.commander -ne 'legal') { continue }; \$f=\$c.card_faces; \$two=(\$null -ne \$f -and @(\$f).Count -gt 1); \$text=\$c.oracle_text; \$mana=\$c.mana_cost; \$pw=\$c.power; \$tg=\$c.toughness; \$loy=\$c.loyalty; \$def=\$c.defense; if (\$two) { if (\$null -eq \$text) { \$text=(\$f | ForEach-Object { \$_.name + ': ' + \$_.oracle_text }) -join \"\`n\`n\" }; if (\$null -eq \$mana) { \$mana=\$f[0].mana_cost }; if (\$null -eq \$pw) { \$pw=\$f[0].power; \$tg=\$f[0].toughness }; if (\$null -eq \$loy) { \$loy=\$f[0].loyalty }; if (\$null -eq \$def) { \$def=\$f[0].defense } }; \$o=[ordered]@{ id=\$c.id; name=\$c.name; type=\$c.type_line; mana=\"\$mana\"; cmc=[double]\$c.cmc; text=\"\$text\"; pt=\$(if (\$null -ne \$pw) { \"\$pw/\$tg\" } else { '' }); loy=\"\$loy\"; ci=(@(\$c.color_identity) -join ''); rank=[int]\$c.edhrec_rank }; if (\$two) { \$b=\$f[1]; \$o.layout=\"\$(\$c.layout)\"; \$o.bmana=\"\$(\$b.mana_cost)\"; \$o.bpt=\$(if (\$null -ne \$b.power) { \"\$(\$b.power)/\$(\$b.toughness)\" } else { '' }); \$o.bloy=\"\$(\$b.loyalty)\"; \$o.bcol=(@(\$(if (\$null -ne \$b.colors) { \$b.colors } else { \$b.color_indicator })) -join '') }; if (\$null -ne \$def) { \$o.def=\"\$def\" }; if (\$n) { \$sw.Write(',') }; \$sw.Write((\$o | ConvertTo-Json -Compress)); \$n++ }; \$sw.Write('];'); \$sw.Close()"
fi
{ cat bulk/all-cards.js; echo; cat "$HERE/trig-audit.js"; } > trig-all.js
awk -v t="$WORK/trig-all.js" '
/^<script>$/ && !d { print "<script>addEventListener(\"DOMContentLoaded\",function(){var c=document.getElementById(\"autoStep\");if(c&&!window.__autoStep)c.checked=false;var o=document.getElementById(\"oppStop\");if(o&&!window.__oppStop)o.checked=false;var t=document.getElementById(\"trigAsk\");if(t&&!window.__trigAsk)t.checked=false;});</script>"; d=1 }
/^<\/body>/ { print "<script src=\"trig-all.js\"></script>" }
{ print }' "$HERE/../arcane-table.html" > trig.html
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
rm -rf "$WORK/profA"
"$EDGE" --headless --disable-gpu --allow-file-access-from-files --user-data-dir="$(cygpath -w "$WORK/profA")" --host-resolver-rules="MAP * ~NOTFOUND" --virtual-time-budget=600000 --dump-dom "file:///$WORK/trig.html?n=$N" 2>/dev/null > trig-out.html
tr '\n' '\001' < trig-out.html | grep -o '<pre id="testout">[^<]*END</pre>' | tr '\001' '\n' | sed 's/<pre id="testout">//; s/&#39;/'"'"'/g; s/&quot;/"/g; s/&gt;/>/g; s/&lt;/</g; s/&amp;/\&/g'
