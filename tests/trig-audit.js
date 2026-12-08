// Reads every card handed in as window.__real and checks each triggered ability ("When…", "Whenever…", "At the beginning…")
// against the patterns the game itself uses, read straight out of the game's own code so the two can't drift apart.
window.addEventListener('load', () => setTimeout(() => {
  const out = [], tally = (m, k, c) => { const e = m.get(k) || { n: 0, top: 0, eg: c.name }; e.n++; if (c.rank && c.rank <= 3000) e.top++; m.set(k, e); };
  try {
    const src = [...document.scripts].map(s => s.textContent).join('\n');
    const pats = [...Object.values(TRIG), CAST_RE];
    for (const m of src.matchAll(/\/(\^(?:whenever|when|at the|at end)(?:\\.|[^\/\\\n])*)\/i/g)) { if (/casts\?\\b|^\^whenever you cast$/.test(m[1])) continue; try { pats.push(new RegExp(m[1], 'i')); } catch (e) {} }
    const phraseOK = raw => { let sub = ''; let ph = raw.replace(/\b([A-Z][a-z]+)\b/g, w => { if (SPEC_TYPES.includes(w.toLowerCase()) || SPEC_ADJ.includes(w.toLowerCase())) return w; sub = w; return ''; }).replace(/\s+/g, ' ').trim(); if (sub && !SPEC_TYPES.some(t => new RegExp('\\b' + t + 's?\\b', 'i').test(ph))) ph = 'permanent ' + ph; const sp = parseSpec(ph); return !(sp.bad || sp.loose); };
    const PHRASE = /^whenever (?:an?|another|one or more(?: other)?|(?:~|this creature) or another) (.+?) (?:enters?|attacks?|dies|die|deals? combat damage)\b/i;
    const cards = (window.__real || []).map(c => ({ ...c, img: '', sm: '', back: '' }));
    G = buildGame([0, 1].map(i => ({ name: 'P' + i, bot: true, entries: [{ card: cards[0], n: 10, cmdr: false }] })), 40, false);
    const noCond = new Map(), badPhrase = new Map(), manual = new Map();
    let total = 0, condOK = 0, full = 0, topTotal = 0, topFull = 0, topCond = 0, cardsWith = 0, cardsFull = 0;
    for (const c of cards) {
      if (/\b(Instant|Sorcery)\b/.test((c.type || '').split(' // ')[0])) continue;
      let any = false, all = true, lines;
      try { lines = linesOf({ card: c, chosen: /the chosen type/i.test(c.text || '') ? 'Elf' : undefined }); } catch (e) { continue; }      // as in a game: a type has been chosen
      for (const line of lines) {
        if (!/^(when|whenever|at the beginning|at end) /i.test(line)) continue;
        any = true; total++; const top = c.rank && c.rank <= 3000; if (top) topTotal++;
        let eff = null;
        for (const re of pats) { const m = line.match(re); if (m) { eff = m[m.length - 1]; break; } }
        if (eff == null) { all = false; tally(noCond, line.split(/, /)[0].replace(/~/g, 'this').replace(/\d+/g, 'N').slice(0, 95), c); continue; }
        const pm = line.match(PHRASE);
        if (pm && !/^(~|this )/i.test(pm[1]) && !phraseOK(pm[1]) && !phraseOK(pm[1].replace(/s you control$/, ' you control').replace(/s$/, ''))) { all = false; tally(badPhrase, line.split(/, /)[0].replace(/\d+/g, 'N').slice(0, 95), c); continue; }
        condOK++; if (top) topCond++;
        if (/ (?:is tapped|taps? an? [a-z ]+) for mana, (?:(?:its controller|that player|you) adds?|add) /i.test(line)) { full++; if (top) topFull++; continue; }      // extra mana: added as the land is tapped, no effect to parse
        // in a game "that much" / "that many" has been replaced by the real number before the effect is read
        const e2 = (eff.includes(' •') ? eff.split(/\s*•\s*/).slice(1).join('\n') : eff.replace(/ unless that player pays \{\d+\}.*$/i, '')).replace(/\bthat (much|many)\b/gi, '2');
        let prog; try { prog = effectProgram(e2); } catch (e) { prog = { manual: ['(error) ' + e.message] }; }
        if (prog.manual.length) { all = false; prog.manual.forEach(s => tally(manual, s.replace(/\d+/g, 'N').slice(0, 95), c)); } else { full++; if (top) topFull++; }
      }
      if (any) { cardsWith++; if (all) cardsFull++; }
    }
    const pc = (a, b) => b ? Math.round(1000 * a / b) / 10 + '%' : '-';
    const N = +(new URLSearchParams(location.search).get('n') || 120);
    const top = (map, n) => [...map.entries()].sort((a, b) => b[1].top - a[1].top || b[1].n - a[1].n).slice(0, n).map(([k, v]) => `${v.n}× (${v.top} popular) ${k}   [${v.eg}]`);
    out.push(`TRIGGERS cards=${cards.length} cardsWithTriggers=${cardsWith} cardsAllTriggersPlayed=${cardsFull} (${pc(cardsFull, cardsWith)})`);
    out.push(`ALL CARDS: triggers=${total} whenItHappensKnown=${condOK} (${pc(condOK, total)}) playedInFull=${full} (${pc(full, total)})`);
    out.push(`POPULAR (top 3000): triggers=${topTotal} whenItHappensKnown=${topCond} (${pc(topCond, topTotal)}) playedInFull=${topFull} (${pc(topFull, topTotal)})`);
    out.push(`patterns read from the game: ${pats.length}`);
    out.push(`WHEN-IT-HAPPENS the game does not watch for (${noCond.size} kinds):`, ...top(noCond, N));
    out.push(`WATCHED but the "which permanent" words are not understood (${badPhrase.size} kinds):`, ...top(badPhrase, Math.round(N / 2)));
    out.push(`TRIGGER EFFECTS left by hand (${manual.size} kinds):`, ...top(manual, N));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + e.stack); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.join('\n')) + '\nEND</pre>');
}, 1500));
