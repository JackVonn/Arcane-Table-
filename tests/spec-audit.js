// Every phrase of every card that names "which permanents / players / spells", and how the game reads it. The point is
// to look for phrases that are read WRONGLY, which the list of unread lines can never show.
//   bash with-cards.sh spec-audit.js 900000 spec     target and "each …" phrases: count, flags, phrase, reading, a card
//   bash with-cards.sh spec-audit.js 900000 group    the groups of lasting effects ("Other Elves you control")
//   bash with-cards.sh spec-audit.js 900000 cond     conditions ("if you control three or more artifacts")
//   bash with-cards.sh spec-audit.js 900000 count    amounts ("for each creature you control")
window.addEventListener('load', () => setTimeout(() => {
  const out = [];
  try {
    const Q = (new URLSearchParams(location.search).get('q') || 'spec');
    const real = (window.__real || []);
    G = buildGame([0, 1].map(i => ({ name: 'P' + i, bot: true, entries: [{ card: real[0], n: 10, cmdr: false }] })), 40, false);
    const seen = new Map(); let cur = '';
    const note = (raw, read) => { const k = String(raw); let e = seen.get(k); if (!e) seen.set(k, e = { n: 0, eg: cur, read, cards: new Set() }); if (!e.cards.has(cur)) { e.cards.add(cur); e.n++; } };
    const show = sp => !sp ? 'NULL' : (sp.bad ? 'BAD ' : '') + (sp.loose ? 'LOOSE ' : '') + (sp.groups || []).map((g, i) => g.join('+') + (sp.gReq && sp.gReq[i] ? '{' + [...sp.gReq[i].adj, ...(sp.gReq[i].any ? ['(' + sp.gReq[i].any.join('|') + ')'] : []), ...sp.gReq[i].non.map(n => '!' + n)].join(' ') + '}' : '')).join(' | ')
      + (sp.adj && sp.adj.length ? ' adj:' + sp.adj.join(',') : '') + (sp.adjAny && sp.adjAny.length ? ' any:' + sp.adjAny.map(a => a.join('|')).join(';') : '') + (sp.non && sp.non.length ? ' non:' + sp.non.join(',') : '')
      + (sp.ctrl ? ' ctrl:' + sp.ctrl : '') + (sp.withs ? ' with:' + sp.withs : '') + (sp.without ? ' without:' + sp.without : '') + (sp.lesser ? ' lesser' : '');
    const showG = g => !g ? 'NULL' : (g.alts || []).map(al => al.types.join('+') + (al.q.length ? '[' + al.q.map(q => q.a || q.s[0]).join(' ') + ']' : '') + (al.any ? '(' + al.any.map(q => q.a || q.s[0]).join('|') + ')' : '')).join(' | ') + (g.adj.length ? ' adj:' + g.adj.join(',') : '')
      + (g.non.length ? ' non:' + g.non.join(',') : '') + (g.ctrl ? ' ctrl:' + g.ctrl : '') + (g.other ? ' other' : '') + (g.every ? ' every' : '') + (g.withKw ? ' kw:' + g.withKw : '') + (g.withAny ? ' kwAny:' + g.withAny.join('|') : '') + (g.without ? ' without:' + g.without.join('|') : '') + (g.withCtr ? ' ctr:' + g.withCtr : '') + (g.pw ? ' pw:' + JSON.stringify(g.pw) : '') + (g.chosenOf ? ' chosen:' + g.chosenOf : '') + (g.plain ? ' plain' : '');
    if (Q === 'spec') { const f0 = parseSpec; parseSpec = function (raw) { const sp = f0.apply(this, arguments); note(raw, show(sp)); return sp; }; }
    if (Q === 'group') { const f0 = groupSpec; groupSpec = function (raw) { const g = f0.apply(this, arguments); note(raw, showG(g)); return g; }; }
    if (Q === 'cond') { const f0 = condCheck; condCheck = function (raw, p, src, last, dry) { const r = f0.apply(this, arguments); if (dry) note(String(raw).toLowerCase(), r == null ? 'NULL' : 'ok'); return r; }; }
    if (Q === 'count') { const f0 = countPhrase; countPhrase = function (raw, p, src, dry) { const r = f0.apply(this, arguments); if (dry) note(String(raw).toLowerCase(), r == null ? 'NULL' : 'ok'); return r; }; }
    for (const c0 of real) {
      const c = { ...c0, img: '', sm: '', back: '' }; cur = c.name;
      try {
        const lines = trigLines(c); unreadLines(c, lines); abilitiesOf(c); manaAbilities(c); cardGrants(c); printedKeywords(c);
        const st = spellText(c); effectProgram([...st.pre, ...(st.modes || [])].join('\n'));
        for (const l of lines) { const m = l.match(/^(?:when|whenever|at) [^,]+, (.+)$/i); if (m) effectProgram(m[1]); }
      } catch (e) { out.push('THREW\t' + c.name + '\t' + (e && e.message)); }
    }
    const rows = [...seen.entries()].sort((a, b) => b[1].n - a[1].n);
    out.push(`# ${rows.length} different phrases`);
    for (const [k, e] of rows) out.push([e.n, k, e.read, e.eg].join('\t'));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
