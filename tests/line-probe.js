// Which effects that match a pattern are still left to the players, over every real card.
//   bash with-cards.sh line-probe.js 600000 "look%20at%20the%20top"      (q is a regular expression, tested on the effect text)
// Prints the effects (numbers and mana symbols evened out) with how many cards have them, the heaviest first, and
// after "::" the sentences of each that the game does not carry out.
window.addEventListener('load', () => setTimeout(() => {
  const out = [];
  try {
    const q = new RegExp(new URLSearchParams(location.search).get('q') || '.', 'i');
    const norm = t => t.replace(/\{[^}]+\}/g, '{m}').replace(/(\{m\})+/g, '{m}').replace(/\b\d+\b/g, 'N').replace(/\b(two|three|four|five|six|seven|eight|nine|ten)\b/gi, 'N').toLowerCase();
    const agg = new Map(); let total = 0, hit = 0;
    const see = (card, eff) => {
      if (!eff || !q.test(eff)) return;
      total++;
      const man = effectProgram(eff).steps.filter(s => s.op === 'manual').map(s => s.text);
      if (!man.length) return;
      hit++;
      const k = norm(eff), e = agg.get(k) || { n: 0, eg: card.name, man: man.map(norm).join(' | ') };
      e.n++; agg.set(k, e);
    };
    for (const c0 of window.__real || []) {
      const faces = layoutOf(c0) ? [faceCard(c0, 0), faceCard(c0, 1)] : [c0];
      for (const c of faces) {
        const spell = /\b(Instant|Sorcery)\b/.test((c.type || '').split(' // ')[0]);
        let lines = [];
        try { lines = trigLines(c); } catch (e) { continue; }
        if (spell) { const st = spellText(c); for (const l of [...st.pre, ...(st.modes || [])]) see(c0, l); continue; }
        for (const l of lines) {
          if (isTrigLine(l)) { see(c0, trigEffectOf(l)); continue; }
          const m = l.match(/^[^:."]+: (.+)$/);
          if (m) see(c0, m[1]);
        }
      }
    }
    out.push(`effects matching: ${total}, with a part left by hand: ${hit}, kinds: ${agg.size}`);
    for (const [k, e] of [...agg.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 90)) out.push(`${e.n} | ${k.slice(0, 230)} :: ${e.man.slice(0, 160)} [${e.eg}]`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
