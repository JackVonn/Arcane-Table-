// Tiny edits of the core reader (all of them only add a line; the anchor stays as it is, so others can use it too)
module.exports = [
  ['p5', "    switch (p.p) {\n", "    switch (p.p) {\n      case 'e4': l = e4Seats(X, p); break;\n"],
  ['p5', "    switch (o.q) {\n      case 'self':", "    switch (o.q) {\n      case 'e4': return e4Refs(X, o, R);\n      case 'self':"],
  ['p5', "    switch (m.m) {\n", "    switch (m.m) {\n      case 'e4': v = e4Mod(X, m, r); break;\n"],
  ['p5', "    switch (q.q) {\n", "    switch (q.q) {\n      case 'e4': return e4Num(X, q, r);\n"],
  ['p5', "    switch (c.c) {\n", "    switch (c.c) {\n      case 'e4': return inv(e4Cond(X, c));\n"],
  // "…all other nonland permanents they control": not the ones just chosen to be kept
  ['p5', "return o.other ? l.filter(r => r.uid !== src &&", "return o.other ? l.filter(r => r.uid !== src && !(X.e4Keep || []).includes(r.uid) &&"],
  // "that library", "her owner's library"
  ['p1', "    if (s === 'your') return { p: 'you' };\n", "    if (s === 'your') return { p: 'you' };\n    if (s === 'that' || s === \"her owner's\" || s === \"his owner's\") return { p: 'ownx' };\n"],
  // "each opponent who drew a card this way" is asked of each of them, not of all together
  ['p1', "who = m[2].toLowerCase(); if (!b) return null;\n", "who = m[2].toLowerCase(); if (!b) return null;\n      if (who === 'who' && rx(' this way$').test(m[3])) { const q = XT('p:*', s0.trim()); if (q) return q; }\n"],
  // a text of its own ("When you do, …", a mode) may also be one only this reader knows
  ['p4', "return !effectProgram(s).manual.length ? s : null;", "return !effectProgram(s).manual.length || e4Ok(s) ? s : null;"],
  ['p4', "  const TEXTN = text => {\n", "  const TEXTN = text => {\n    text = e4Pre(String(text));\n"],
  ['p5', "      case 'rest': if (X.piles)", "      case 'rest': { const q = e4Rest(X); if (q) return R(q); } if (X.piles)"],
  // "the exiled card": what this effect has exiled, if it exiled something itself; otherwise what the permanent has exiled before
  ['p5', "const k = o.tag === 'exiled' ? heldBy(X) :", "const k = o.tag === 'exiled' ? e4Exiled(X) :"],
  ['p5', "for (let i = X.hist.length - 1; i >= 0; i--) { const l = R(X.hist[i]).filter(isT);", "for (let i = X.hist.length - 1; i >= 0; i--) { if (w === 'card' && (!X.hist[i].length || X.hist[i][0] === -2)) return []; const l = R(X.hist[i]).filter(isT);"],
  ['p6', "if (!l.length) { X.did = false; X.n = 0; mention(X, []); return done; }", "if (!l.length) { X.did = false; X.n = 0; mention(X, []); X.it = [-2]; return done; }"],
  ['p6', "    await putOntoA(x, p, !!to.tap, !!to.flip);\n    const g = findInst(x.uid); if (!g || g.zone !== 'battlefield') return null;\n", "    const e4H = !to.att && !to.flip && f.zone !== 'battlefield' ? await e4AuraHost(X, x, p) : undefined; if (e4H === null) { say(X, x.card.name + ': there is nothing it can enchant, so it stays where it is'); return null; }\n    await putOntoA(x, p, !!to.tap, !!to.flip);\n    const g = findInst(x.uid); if (!g || g.zone !== 'battlefield') return null;\n    if (e4H) { if (e4H.pl != null) g.x.attP = e4H.pl; else g.x.att = e4H.u; delete g.x.orphan; }\n"],
  ['p4', "    if (!b) return null; let m;\n", "    if (!b) return null; { const q = e4Pair(a, b); if (q) return q; } let m;\n"],
  // "If you don't put the card …": not "If you don't," followed by something to do
  ['p4', "if they can't|if that player can't|if the player can't),? (.+)$", "if they can't|if that player can't|if the player can't), (.+)$"],
  // "until the end of your next turn": not over as that turn begins
  ['p9', "x.oxTill.d !== 'eot' && x.oxTill.p === p && x.oxTill.k", "x.oxTill.d !== 'eot' && x.oxTill.d !== 'e4nextEnd' && x.oxTill.p === p && x.oxTill.k"],
  ['p5', "if (z === 'stack') l = l.filter(r => !r.x.abil);", "if (z === 'stack' && !f.mods.some(m => m.k === 'loyab')) l = l.filter(r => !r.x.abil);"],
  // an action that found nothing: "it" and "that card" then mean nothing (not the source, not an older card)
  ['p5', "if (!isSelf) { X.those = us.slice(); X.hist.push(us.slice());", "if (us.length || !isSelf) X.none = us.length ? 0 : 1; if (!isSelf) { X.those = us.slice(); X.hist.push(us.slice());"],
  ['p5', "case 'it': return R(X.it.length ? X.it : X.those.length ? X.those :", "case 'it': return R(X.it.length ? X.it : X.those.length ? X.those : X.none ? [] :"],
  ['p5', "if (c.oxf) { for (const k of ['thatP',", "if (c.oxf) { for (const k of ['none', 'thatP',"],
  ['p5', "const o = {}; for (const k of ['thatP',", "const o = {}; for (const k of ['none', 'thatP',"],
  // "all cards exiled with it" are looked for in exile
  ['p5', "let z = f.z === 'card' ? z0 || 'hand' : f.z, l;", "let z = f.z === 'card' ? (f.mods.some(m => m.k === 'held') ? 'exile' : z0 || 'hand') : f.z, l;"],
  // a list of modes is remembered per heading: two cards with the same heading shared (and mixed) their modes
  ['x1', "const MODEH = memo(h => {", "const MODEH = (h => {"],
  // nothing dies before "if it would die this turn, exile it instead" is known
  ['p6', "for (const n of st.l) { await doit(X, n); if (X.stop) break; }", "await e4Run(X, st.l);"],
  // targets that belong to "if this spell was kicked, …" are chosen only then
  ['p4', "      if (n.a === 'eachP' && !PER) {", "      if (n.a === 'if' && n.c && n.c.c === 'is' && n.c.o && n.c.o.q === 'self' && n.c.t && n.c.t.m === 'fact' && n.c.t.f === 'kicked') { const t0 = T.length; walk(n.s); const t1 = T.length; walk(n.els); if (t1 > t0 || T.length === t0) for (let i = t0; i < T.length; i++) T[i] = { ...T[i], [(i < t1) === !n.c.not ? 'paid' : 'unpaid']: 'kicked' }; return; }\n      if (n.a === 'eachP' && !PER) {"],
  // "up to four target cards from a single graveyard"
  ['p9', "const L = sp.ox && sp.ox.f ? limits(sp.ox.f) : null;", "if (sp.ox && sp.ox.f && sp.ox.f.zw && sp.ox.f.zw.single && c.uid != null && out.some((t, j) => t && t.uid != null && prog.T[j].ox && prog.T[j].ox.f === sp.ox.f && t.p !== c.p)) return false;\n    const L = sp.ox && sp.ox.f ? limits(sp.ox.f) : null;"],
  // "Destroy target creature if it has mana value 2 or less.": "it" is the target, although nothing has been done with it yet
  ['p6', "const out = {}, way0 = (WAY || []).length, p = opt.p != null ? opt.p : X.by;", "e4NoteFor(X, st, opt); const out = {}, way0 = (WAY || []).length, p = opt.p != null ? opt.p : X.by;"],
  ['p4', "if (VERBW(f)) out.push(lw[0] + ' ' + r);", "if (VERBW(f)) out.push(lw[0] + ' ' + r); const e4L = () => { const w3 = (r.split(' ')[0] || '').toLowerCase(); if (out.length > 1 && VERBW(w3) && VERBW(w3) !== w3) out.push(out.shift()); return out; };"],
  ['p4', "out.push(subj + ' ' + lw[i] + ' ' + r); break; } }\n    return out;", "out.push(subj + ' ' + lw[i] + ' ' + r); break; } }\n    return e4L();"],
  // "Draw a card for each card you've discarded this turn" is something to do, not a rule that stands for the turn: as such a rule nothing happened
  ['p4', "!rx('~').test(line) && emblemReads(line)", "!rx('~').test(line) && e4Rule(line) && emblemReads(line)"],
  ['p4', ".test(noQ(line)) && emblemReads(line)", ".test(noQ(line)) && e4Rule(line) && emblemReads(line)"],
  ['p4', "LINK(l, T); return { T, l }; };", "LINK(l, T); e4TrailIf(text, l, T); return { T, l }; };"],
  // "target creature with power X or less, where X is …": X is worked out for the choice, and again when it is asked whether the target is still legal
  ['p9', "src && src.xv != null ? src.xv : null; return X; };", "src && src.xv != null ? src.xv : null; if (sp && sp.ox && sp.ox.xl) { try { X.x = Math.max(0, num(X, sp.ox.xl)); } catch (e) { X.x = 0; } } return X; };"],
  // "If it's a creature card, you may put it onto the battlefield. If you don't put it onto the battlefield, …": also when they may and don't want to
  ['p4', "        if (pv && (m = s.match(rx(\"^(?:otherwise|if not|", "        { const q = pv ? e4IfNot(s, pv, out, setPv, SQ) : -1; if (q === 1) continue; if (q === 0) { bad.push(s); ok = false; continue; } }\n        if (pv && (m = s.match(rx(\"^(?:otherwise|if not|"],
  // "You may cast target …, and mana of any type can be spent to cast that spell", cast at once
  ['p6', "{ alt: String(f.x.card.mana || '').split(' // ')[0] || '{0}' }), ...(n.ex ? { fb: true } : {}), now: true }", "{ alt: (X.anyM ? anyManaCost : String)(String(f.x.card.mana || '').split(' // ')[0] || '{0}'), kw: X.anyM ? 'mana of any type' : 'allowed by ' + X.c.name }), ...(n.ex ? { fb: true } : {}), now: true }"],
  ['p4', "if (r.a === 'if' && r.ins) { ok = false;", "if (r.a === 'if' && r.ins && !r.e4solo) { ok = false;"],
  // "… 3 more damage to that player or planeswalker at the beginning of your next upkeep": the delayed part still knows the target
  ['p6', "const X = newX(c, prog); X.steps = 0;", "const X = newX(c, prog); { const l = X.snap.e4 && X.snap.e4.ltg; if (l && !(c.tg || []).length && !prog.T.length) { X.c = c = { ...c, tg: l }; X.T = l.map(() => ({ oxAny: 1 })); } } X.steps = 0;"],
  // "… that was put there from the battlefield this turn", "… that died this turn": the page never set the marks these asked for
  ['p5', "case 'gyT': v = x.gyT === turnKey(); break; case 'gyBfT': v = x.gyT === turnKey() && x.gyBf === 1; break;", "case 'gyT': v = e4GyT(r); break; case 'gyBfT': v = e4GyT(r, 'battlefield'); break; case 'gyLbT': v = e4GyT(r, 'library'); break;"],
  ['p1', "(?:from (anywhere|the battlefield|their library|your library) )?this turn$\", m => [{ m: 'fact', f: rx('battlefield').test(m[1] || '') ? 'gyBfT' : 'gyT' }]]", "(?:from (anywhere|the battlefield|their library|your library) )?this turn$\", m => [{ m: 'fact', f: rx('battlefield').test(m[1] || '') ? 'gyBfT' : rx('library').test(m[1] || '') ? 'gyLbT' : 'gyT' }]]"],
  ['p5', "case 'dealt': v = x.dealtT === turnKey() || x.dmgDealtT === turnKey(); break;", "case 'dealt': { const l = x.e4Dt && x.e4Dt.k === turnKey() ? x.e4Dt.l : []; v = m.w ? seatsOf(X, m.w).some(q => l.includes(q)) : l.length > 0 || x.dealtT === turnKey(); } break;"],
  ['p1', "this turn$\", m => [{ m: 'fact', f: 'dealt' }]],", "this turn$\", m => [{ m: 'fact', f: rx('^that ').test(m[0]) ? 'dealt' : 'hurt', ...(m[1] ? { w: m[1] === 'you' ? { p: 'you' } : rx('^that').test(m[1]) ? { p: 'that' } : { p: 'opps' } } : {}) }]],"],
  ['p5', "    switch (q.q) {\n", "    if (q.q === 'count' && q.o && q.o.q === 'all') { const d = e4Died(X, q.o); if (d != null) return d; }\n    switch (q.q) {\n"],
  // "Put one of them into your hand, one of them on the bottom, and exile one of them": "them" are the cards looked at each time (Expressive Iteration)
  ['p5', "let l = refsOf(X, o.from).filter(r => !X.taken[r.uid]);", "let l = refsOf(X, o.from).filter(r => !X.taken[r.uid]); if (!l.length && ['those', 'it'].includes(o.from.q) && X.pile.length && refsOf(X, o.from).length && refsOf(X, o.from).every(r => X.pile.includes(r.uid))) l = refsOf(X, { q: 'pile0' });"],
  // "with the chosen name" on a permanent (Declaration of Naught)
  ['p5', "(ref(X.src) && ref(X.src).x.chosenName)", "(ref(X.src) && (ref(X.src).x.chosenName || ref(X.src).x.chosenAny))"],
  // "that damage", "the amount of damage dealt" in a trigger
  ['p5', "    if (c.oxf) { for", "    if (+c.dmgN > 0) X.dealt = +c.dmgN;\n    if (c.oxf) { for"],
  ['p9', "lk: c.lk, oxf: c.oxf, tg: [] }", "lk: c.lk, oxf: c.oxf, dmgN: c.dmgN, tg: [] }"],
  // "gains control of it until end of combat"
  ['p9', "const holds = e => { ", "const holds = e => { if (e.d === 'eoc') return ['attack', 'block', 'damage'].includes(G.phase); "],
];
