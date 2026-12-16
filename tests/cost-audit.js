// Every activated ability in the library whose cost the game does not pay itself: the part the player is told to
// pay by hand ("also pay: …" on a mana ability, or "Pay that part by hand first" on any other ability).
window.addEventListener('load', () => setTimeout(() => {
  const out = [];
  try {
    const real = (window.__real || []);
    G = buildGame([0, 1].map(i => ({ name: 'P' + i, bot: true, entries: [{ card: real[0], n: 10, cmdr: false }] })), 40, false);
    const pat = s => s.replace(/\{[WUBRGCSX0-9/]+\}/g, '{M}').replace(/\b(one|two|three|four|five|six|\d+|X)\b/gi, 'N').replace(/~/g, '~').trim();
    const groups = new Map(), add = (kind, key, card, full) => { const k = kind + ' | ' + key; if (!groups.has(k)) groups.set(k, { n: 0, ex: [] }); const g = groups.get(k); g.n++; if (g.ex.length < 6) g.ex.push(card.name + (full ? '  «' + full + '»' : '')); };
    let cards = 0, manaNoted = 0, actNoted = 0;
    for (const c0 of real) {
      cards++;
      const card = { ...c0, id: 'audit-' + cards };
      const x = { uid: 'a' + cards, card, counters: {} };
      let mas = []; try { mas = manaAbilities(card); } catch (e) { add('ERR', 'manaAbilities ' + e.message, card); }
      for (const a of mas) {
        if (!a.extra || a.vary) continue;
        if (/^max speed|^the amount varies|^this mana can only|^any mix of colours/i.test(a.extra)) continue;
        if (manaExtraCost(a, x)) continue;
        manaNoted++;
        const co = parseAbilityCost(a.extra.split(card.name.split(' // ')[0]).join('~'));
        const bits = [co.mana ? 'mana ' + pat(co.mana) : '', co.tap ? '{T}' : '', co.untap ? '{Q}' : '', co.ctr ? 'remove counters' : '', ...co.other.map(pat)].filter(Boolean);
        add('MANA', bits.join(', ') || pat(a.extra), card, a.extra);
      }
      let abs = []; try { abs = abilitiesOf(card); } catch (e) { add('ERR', 'abilitiesOf ' + e.message, card); }
      for (const ab of abs) {
        const o = (ab.cost && ab.cost.other) || []; if (!o.length) continue;
        actNoted++;
        for (const t of o) add(ab.mana ? 'ACT-MANA' : 'ACT', pat(t), card, t);
      }
    }
    out.push(`cards ${cards}; mana abilities with a cost left to pay by hand: ${manaNoted}; other abilities: ${actNoted}`);
    const rows = [...groups.entries()].sort((a, b) => b[1].n - a[1].n);
    for (const [k, g] of rows) out.push(`${String(g.n).padStart(5)}  ${k}\n         ${g.ex.join('\n         ')}`);
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + e.stack); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.join('\n')) + '\nEND</pre>');
}, 1500));
