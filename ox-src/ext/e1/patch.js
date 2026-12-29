// Tiny edits of the reader's own files
module.exports = [
  // a card that a certain player puts onto the battlefield (to.p) is that player's
  ['p6', "seatsOf(X, to.w)[0]) : X.by; if (w == null) continue;", "seatsOf(X, to.w)[0]) : to.p != null ? to.p : X.by; if (w == null) continue;"],
  // "target card with mana value X or less, where X is …": the target is chosen with that X, not with none
  ['p4', "if (r) return { a: 'let', x: q, s: r }; const mm", "if (r) return { a: 'let', x: q, s: e1XT(r, q) }; const mm"],
  // "whenever a creature card is put into an opponent's graveyard …, that card": the page hands over its number alone
  ['p5', "if (Array.isArray(c.disc) && c.disc.length) mention(X,", "if (typeof c.disc === 'number') mention(X, [c.disc]); if (Array.isArray(c.disc) && c.disc.length) mention(X,"],
  // "They gain haste": creatures, never players
  ['p3', "e => e.K.kw.length && !e.K.ab.length ? { a: 'plKw'", "e => e.K.kw.length && !e.K.ab.length && e.K.kw.every(k => rx('hexproof|shroud|protection').test(k)) ? { a: 'plKw'"],
  // "you may cast spells / any number of spells / a creature spell from among them": the cards that could be cast, not what is on the stack
  ['p6', "async cast(X, n, may) {\n      const p = X.by; let l;", "async cast(X, n, may) {\n      const p = X.by; let l; n = e1CastSp(X, n);"],
  ['p6', "X.granted = l.map(r => r.uid); X.did = l.length > 0; if (l.length) say(X, nm(p) + ' may ' + (n.land", "const gn = n.e1one ? 1 : o && o.q === 'pick' && typeof o.hi === 'number' ? o.hi : 0; if (gn && l.length > gn) l.forEach(r => { r.x.mp.e1grp = 'o' + X.src + ':' + turnKey(); if (gn > 1) r.x.mp.e1gn = gn; }); X.granted = l.map(r => r.uid); X.did = l.length > 0; if (l.length) say(X, nm(p) + ' may ' + (n.land"],
  // "… X …, where X is the number of …. If X is 4 or more, …" "You gain X life.": X keeps its value for the sentences that follow
  ['p6', "async let(X, n) { const x = X.x; X.x = Math.max(0, num(X, n.x)); await doit(X, n.s); X.x = x; },", "async let(X, n) { const x = X.x, d = X.e1ld || 0; X.e1ld = d + 1; X.x = Math.max(0, num(X, n.x)); await doit(X, n.s); X.e1ld = d; if (d || +X.c.x) X.x = x; },"],
  // "seventh from the top": a spell goes there only when it has finished resolving
  ['p6', "move(r, 'bottom'); nthFromTop(r.uid, o, n); }", "move(r, 'bottom'); if (r.zone === 'stack') r.x.e1nth = n; nthFromTop(r.uid, o, n); }"],
  ['p3', "const EXC = s0 => {", "const EXC = s0 => EXC0(s0) || e1Exc(s0), EXC0 = s0 => {"],
  ['p4', "if (r.a === 'if' && r.ins && pv) { const { ins, ...q } = r; setPv({ ...q, els: pv, alt: 1 }); continue; }",
    "if (r.a === 'if' && r.ins && pv && e1Has(r.s, 'e1same')) { const { ins, ...q } = r, q3 = e1Alt({ ...q, els: pv, alt: 1 }); if (!q3) { ok = false; bad.push(s); continue; } setPv(q3); continue; }\n        if (r.a === 'if' && r.ins && pv) { const { ins, ...q } = r; setPv({ ...q, els: pv, alt: 1 }); continue; }"],
  ['p4', "        const pr = PAIR(s, s2); if (pr) {", "        { const r = s2 && e1Pair(s, s2); if (r) { out.push(r); i++; continue; } }\n        const pr = PAIR(s, s2); if (pr) {"],
  ['p4', "const post = (pv, r, setPv) => { if (r.k === 'np') { pv.np = 1; return true; }", "const post = (pv, r, setPv) => { if (r.k === 'np') { pv.np = 1; return true; } if (E1POST[r.k]) return E1POST[r.k](pv, r, setPv);"],
  ['p4', "    const top = []; let ok = true; const bad = [];\n    for (let line of String(text)", "    const top = []; let ok = true; const bad = [];  text = e1Text(text);\n    for (let line of String(text)"],
  // which targets are asked for depends on how the spell was cast: "If this spell was kicked, return up to three target cards instead"
  ['p4', "      if (n.prog && n.a) { if (n.a === 'eng') { n.off = T.length; T.push(...n.prog.T); }",
    "      if (n.a === 'if' && !n.e1w && e1CastC(n.c)) { n.e1w = 1; const mark = (k, no) => { const t0 = T.length; walk(n[k]); for (let i = t0; i < T.length; i++) T[i] = { ...T[i], e1c: [...(T[i].e1c || []), { c: n.c, no }] }; }, t0 = T.length, el = n.els; mark('s', 0); if (el) { if (T.length > t0) mark('els', 1); else { walk(el); n.e1back = 1; } } return; }\n      if (n.prog && n.a) { if (n.a === 'eng') { n.off = T.length; T.push(...n.prog.T); }"],
  ['p5', "case 'eng': return inv(condCheck(c.t, X.me, X.c.src, lastFor(X)));", "case 'e1': return inv(e1cond(X, c)); case 'eng': return inv(condCheck(c.t, X.me, X.c.src, lastFor(X)));"],
  ['p5', "      case 'eng': return amountOf(q.t, X.me, X.c.src, lastFor(X)) || 0;", "      case 'e1': return e1num(X, q);\n      case 'eng': return amountOf(q.t, X.me, X.c.src, lastFor(X)) || 0;"],
  ['p5', "    let z = f.z === 'card' ? z0 || 'hand' : f.z, l;\n", "    if (f.e1s) return e1SPool(X, f);\n    let z = f.z === 'card' ? z0 || 'hand' : f.z, l;\n"],
  ['p5', "      case 'choose': return pool(X, o.f, X.z0);\n    }\n    return [];", "      case 'choose': return pool(X, o.f, X.z0);\n      case 'e1': return e1refs(X, o);\n    }\n    return [];"],
  ['p5', "    const x = r.x, sn = X.snap[r.uid]; let v = true;\n", "    const x = r.x, sn = X.snap[r.uid]; let v = true;\n    if (m.m === 'kw' && m.ks[0] === 'mana') m = { m: 'e1', k: 'manaAb', not: m.not };      // \"with a mana ability\" is no keyword\n    if (m.m === 'e1') v = e1mod(X, m, r); else\n"],
  ['p6', "if (ex.noLeg) ty = ty.replace(rx('\\\\bLegendary '), '');", "if (ex.noLeg) ty = ty.replace(rx('\\\\bLegendary '), ''); if ((ex.leg || (ex.types || []).some(t => t.v === 'legendary')) && !rx('\\\\bLegendary\\\\b').test(ty)) ty = ty.replace(rx('^(Token )?'), (q, a) => (a || '') + 'Legendary '); if (ex.e1col != null) c.colSet = ex.add ? [...colorsOf(c0), ...ex.e1col].join('') : ex.e1col;"],
  ['p9', "if (n.a === 'eng') return i >= n.off", "if (n.a === 'e1x') return e1Pol(n, i);\n    if (n.a === 'eng') return i >= n.off"],
  ['p9', "const L = sp.ox && sp.ox.f ? limits(sp.ox.f) : null; if (!L) return true;", "if ((sp.e1t || (sp.ox && sp.ox.e1t)) && !e1Tog(prog, i, out, c, me, src)) return false; const L = sp.ox && sp.ox.f ? limits(sp.ox.f) : null; if (!L) return true;"],
  ['p4', "if (n.q === 'target') { add(n, { ox: { any: n.any, f: n.f, other: n.other, orP: n.orP },", "if (n.q === 'target') { add(n, { ox: { any: n.any, f: n.f, other: n.other, orP: n.orP }, ...(n.e1t ? { e1t: n.e1t } : {}),"],
  ['p4', "      line = line.replace(rx(ABWORD, ''), '');\n      const out = [];", "      line = line.replace(rx(ABWORD, ''), '');\n      { const e1l = e1Line(line); if (e1l) { top.push(row ? { a: 'row', lo: row[0], hi: row[1], s: e1l } : e1l); continue; } }\n      const out = [];"],
  ['p9', "  const turnBegins = () => {\n    const p = G.active;", "  const turnBegins = () => {\n    e1Tick();\n    const p = G.active;"],
  ['p5', "    if (c.spell != null) mention(X, [c.spell]);", "    e1PaidIn(X, c);\n    if (c.spell != null) mention(X, [c.spell]);"],
  ['p4', "add(n, { ox: { pl: 1, opp: n.opp, other: n.other, if: n.if }", "add(n, { ox: { pl: 1, opp: n.opp, other: n.other, if: n.if, ...(n.e1t ? { e1t: n.e1t } : {}) }"],
  ['p4', "c = COND(s.slice(i + 4)); if (!c) continue; let ins = 0, a2 = a;", "c = e1PostC(COND(s.slice(i + 4))); if (!c) continue; let ins = 0, a2 = a;"],
  ['p5', "      case 'chosen': { const s = ref(X.src); l = X.chosenP != null", "      case 'e1': l = e1_seats1(X, p); break;\n      case 'chosen': { const s = ref(X.src); l = X.chosenP != null"],
  ['p5', "if (X.snap.held) for (const v of X.snap.held) l.add(v);", "if (X.snap.held) for (const v of X.snap.held) l.add(v); if (s && Array.isArray(s.x.imprint)) for (const v of s.x.imprint) l.add(v);"],
  // a row of a table: "Create two of those tokens." means the tokens of a row above it
  ['p4', "      if (row) top.push({ a: 'row', lo: row[0], hi: row[1], s: { a: 'seq', l: out } });", "      if (row && e1Has(out, 'e1same') && !e1RowSame(top, out)) { ok = false; bad.push(line); }\n      if (row) top.push({ a: 'row', lo: row[0], hi: row[1], s: { a: 'seq', l: out } });"],
  // "target spell or permanent": both of them
  ['p5', "    if (z === 'stack') l = l.filter(r => !r.x.abil);\n", "    if (z === 'stack') l = l.filter(r => !r.x.abil);\n    if (z === 'stack' && f.h && f.h.mixed) l = l.concat(everyone('battlefield'));\n    if (z === 'graveyard' && f.h && f.h.mixed) l = l.concat(everyone('stack').filter(r => !r.x.abil), everyone('battlefield').filter(r => !typeIs(typeOf(r.x), 'land')));      // \"spell, nonland permanent, or card in a graveyard\"\n"],
];
