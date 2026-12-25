#!/bin/bash
# Like scan.sh, but reads the 1000 most-played Commander cards (downloaded once from Scryfall) instead of
# only the cards saved on this PC.    bash scan-top.sh [pages]
HERE=$(cygpath -m "$(cd "$(dirname "$0")" && pwd)")
WORK=$(cygpath -m "${TEMP:-/tmp}")/arcane-table-tests
PAGES="${1:-6}"
mkdir -p "$WORK/top" && cd "$WORK" || exit 1
for p in $(seq 1 "$PAGES"); do
  [ -s "top/p$p.json" ] || { curl -s -A "ArcaneTable/1.0" -H "Accept: application/json" "https://api.scryfall.com/cards/search?q=f%3Acommander+game%3Apaper&order=edhrec&page=$p" -o "top/p$p.json"; sleep 0.3; }
done
{
  echo 'window.__raw = [];'
  for p in $(seq 1 "$PAGES"); do printf 'window.__raw.push('; cat "top/p$p.json"; echo ');'; done
  cat <<'JS'
window.__real = __raw.flatMap(p => p.data || []).map(c => { const f = c.card_faces, two = c.oracle_text == null && f; return { id: c.id, name: c.name, type: c.type_line, mana: (two ? f[0].mana_cost : c.mana_cost) || '', cmc: c.cmc || 0, text: two ? f.map(x => x.name + ': ' + x.oracle_text).join('\n\n') : c.oracle_text || '', pt: (two ? f[0].power : c.power) != null ? (two ? f[0].power + '/' + f[0].toughness : c.power + '/' + c.toughness) : '', loy: String((two ? f[0].loyalty : c.loyalty) || ''), ci: (c.color_identity || []).join('') }; });
JS
  cat "$HERE/scan.js"
} > scan-top-all.js
awk -v t="$WORK/scan-top-all.js" '
/^<script>$/ && !d { print "<script>addEventListener(\"DOMContentLoaded\",function(){var c=document.getElementById(\"autoStep\");if(c&&!window.__autoStep)c.checked=false;var o=document.getElementById(\"oppStop\");if(o&&!window.__oppStop)o.checked=false;var t=document.getElementById(\"trigAsk\");if(t&&!window.__trigAsk)t.checked=false;});window.__errs=[];window.__listTargets=true;addEventListener(\"error\",e=>__errs.push(e.message+\" @\"+e.lineno));</script>"; d=1 }
/^<\/body>/ { print "<script>"; while ((getline l < t) > 0) print l; print "</script>" }
{ print }' "$HERE/../arcane-table.html" > scan-top.html
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
rm -rf "$WORK/profT"
"$EDGE" --headless --disable-gpu --user-data-dir="$(cygpath -w "$WORK/profT")" --host-resolver-rules="MAP * ~NOTFOUND" --virtual-time-budget=60000 --dump-dom "file:///$WORK/scan-top.html" 2>/dev/null > scan-top-out.html
tr '\n' '\001' < scan-top-out.html | grep -o '<pre id="testout">[^<]*END</pre>' | tr '\001' '\n' | sed 's/<pre id="testout">//; s/&#39;/'"'"'/g; s/&quot;/"/g; s/&gt;/>/g; s/&lt;/</g; s/&amp;/\&/g'
