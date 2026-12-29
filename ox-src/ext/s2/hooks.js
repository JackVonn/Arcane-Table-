module.exports = [
  // "As long as C, S", "During your turn, S" and lines of several sentences: the old reader has them only when it has each part itself (the new reader's word for S would leave the line to nobody)
  ["grantCondKnown(am[1].toLowerCase()) && staticRead(am[2], card)) return true; }", "grantCondKnown(am[1].toLowerCase()) && staticRead0(am[2], card)) return true; }"],
  ["if (dm && staticRead(dm[2][0].toUpperCase()", "if (dm && staticRead0(dm[2][0].toUpperCase()"],
  ["parts.length > 1 && parts.every(one => staticRead(one, card))) return true; }", "parts.length > 1 && parts.every(one => staticRead0(one, card))) return true; }"],
  ["function staticRead(line, card) { return staticRead0(line, card) ||", "function staticRead(line, card) { return staticRead0(line, card) || !!OX.parts(line, card) ||"],
  // a spell's own words about its cost are read by the new reader when it can: conditions, amounts and colours the page could not count
  ["    const s = raw.replace(/\\.$/, ''); let m, n = 0;\n    if ((m = s.match(/^if (.+), (?:this spell|~) costs", "    const s = raw.replace(/\\.$/, ''); let m, n = 0;\n    if (G && G.rules && OX.ownCost(s)) continue;\n    if ((m = s.match(/^if (.+), (?:this spell|~) costs"],
  ["  const m = costCut(c, p, [], true, zone);\n  cost.generic = Math.max(0, cost.generic + m.more - m.cut);\n  return cost;", "  const m = costCut(c, p, [], 1, zone);\n  cost.generic = Math.max(0, cost.generic + m.more - m.cut); OX.costFix(cost, m);\n  return cost;"],
  ["  if (generic === base.generic) return null;\n  return { now: costText({ ...base, generic }), was: costText(base),", "  const s2c = { ...base, colored: base.colored.slice(), generic }; OX.costFix(s2c, m);      // coloured mana more or less, \"costs three mana\"\n  if (OX.costMoves(m)) return costText(s2c) === costText(base) ? null : { now: costText(s2c), was: costText(base), cut: Math.max(0, base.generic + base.colored.length - s2c.generic - s2c.colored.length), more: Math.max(0, s2c.generic + s2c.colored.length - base.generic - base.colored.length) };\n  if (generic === base.generic) return null;\n  return { now: costText({ ...base, generic }), was: costText(base),"],
  ["    const alts = altCosts(c, f0.p, f0.zone);\n    if (alts.length) {", "    const alts = OX.altsNow(altCosts(c, f0.p, f0.zone), c, f0.p, f0.zone, myMain || opt.now || /\\bInstant\\b/.test(type));\n    if (alts.must) altSel = alts[0];      // it can be cast now only in that way\n    else if (alts.length) {"],
  ["  if (altSel) cf.alt = altSel.kind;", "  if (altSel) cf.alt = altSel.kind;\n  if (altSel && altSel.s2) cf.s2 = altSel.s2;"],
  ["  let f = again(); if (!f) return;\n  const tax = f.zone === 'command'", "  if (G.rules) { const more = await OX.addl({ c, f: f0, p: f0.p, bot, cost, cf, pays, canAdd, fb: !!opt.fb }); if (!more) return; note += more.note; }      // what lines on permanents ask for as well\n  let f = again(); if (!f) return;\n  const tax = f.zone === 'command'"],
  ["    const cc = costCut(c, f.p, tg, false, f0.zone);", "    OX.castNow({ x: f.x, cf, kicked, fb: !!opt.fb });\n    const cc = costCut(c, f.p, tg, false, f0.zone); OX.castNow(null);"],
  ["    if (off > 0) { cost.generic -= off; note += ` − ${off} less: ${cc.why}`; }\n  }", "    if (off > 0) { cost.generic -= off; note += ` − ${off} less: ${cc.why}`; }\n    if (OX.costMoves(cc)) { const was = costText(cost); note += OX.costFix(cost, cc); if (!off && costText(cost) !== was) note += `, now ${costText(cost)}${cc.why || cc.whyMore ? ': ' + [cc.why, cc.whyMore].filter(Boolean).join(', ') : ''}`; }\n    if (cc.life) { if (pl0.life < cc.life) { if (!bot) toast(`${c.name} can't be cast: you can't pay ${cc.life} life`, 3400); return; } pays.push(() => { pl0.life -= cc.life; log(`${name} pays ${cc.life} life for ${c.name} (life → ${pl0.life})`, 't'); }); }\n  }"],
  ["    if ((k = kwCost(c, 'buyback')) && canAdd(k)", "    if ((k = OX.wordCost(kwCost(c, 'buyback'), 'buyback', f0.p, c)) && canAdd(k)"],
  ["  if (kind === 'foretell') { if (!myTurn) why =", "  if (kind === 'foretell') { mana = OX.wordCost(mana, 'foretell', p, c); if (!myTurn && !OX.anyTurn('foretell', p)) why ="],
  ["  else if (kind === 'plot') { mana = kwCost(c, 'plot');", "  else if (kind === 'plot') { mana = OX.wordCost(kwCost(c, 'plot'), 'plot', p, c);"],
  ["const extraCostWord = part => part.k === 'mill'", "const extraCostWord = part => part.k === 's2' ? part.t : part.k === 'mill'"],
  // cards that lie elsewhere and may be played: next to the hand, glowing, double-click and drag
  ["  return hand + ex + gy + top + cmd + comp;", "  return hand + ex + gy + (G.rules ? OX.mayShelf(p) : '') + top + cmd + comp;"],
  ["  if (!canControl(f.p)) return notYours(f.p);\n  if (f.zone === 'companion')", "  if (G.rules && OX.mayDbl(f)) return;\n  if (!canControl(f.p)) return notYours(f.p);\n  if (f.zone === 'companion')"],
  ["  if (!canControl(moving.p)) return notYours(moving.p);\n  const holder = d.closest('[data-p]');", "  if (G.rules && d.dataset.zone === 'battlefield' && OX.mayDbl(moving)) return;\n  if (!canControl(moving.p)) return notYours(moving.p);\n  const holder = d.closest('[data-p]');"],
  ["if (tc && tc.play && playableNow(tc.x, seat, 'library')) HINT.play.add(tc.x.uid); } catch (e) { }", "if (tc && tc.play && playableNow(tc.x, seat, 'library')) HINT.play.add(tc.x.uid); } catch (e) { }\n    OX.mayHint(seat, HINT.play);"],
  ["  let note = ((opt.alt != null ? opt.alt : altSel ? altSel.mana : c.mana) || 'no mana cost')", "  cost.s2c = c; let note = ((opt.alt != null ? opt.alt : altSel ? altSel.mana : c.mana) || 'no mana cost')"],
  // loyalty abilities more often, or on another player's turn
  ["const loyMax = p => 1 + (", "const loyMax = (p, x) => 1 + OX.loyMore(p, x) + ("],
  ["if (loyDone(x0) >= loyMax(p)) return", "if (loyDone(x0) >= loyMax(p, x0)) return"],
  ["(loyDone(x) < loyMax(p) &&", "(loyDone(x) < loyMax(p, x) &&"],
  ["if (loyDone(x) >= loyMax(p) ||", "if (loyDone(x) >= loyMax(p, x) ||"],
  ["loyalty abilities any time you could cast an instant\\.?$/i.test(l)));", "loyalty abilities any time you could cast an instant\\.?$/i.test(l))) || !!(G.rules && OX.loyInst(x, p));"],
  ["    OX.cleanup();\n", "    OX.cleanSac(); OX.cleanup();\n"],
  // what an ability costs
  ["  const mana = parseCost(co.mana); let xv = 0;", "  const mana = parseCost(OX.abBase(x0, p, ab)); let xv = 0; mana.s2a = { x: x0, ab };"],
  ["  if (ab.lessColors && tg[0] && tg[0].uid != null) {", "  { const s2n = OX.abFix(mana, x0, p, ab, tg); if (s2n) log(c.name + ': this ability ' + s2n, 't'); }\n  if (ab.lessColors && tg[0] && tg[0].uid != null) {"],
  ["!parseCost(ab.cost.mana).xs && !!planPayment(p, parseCost(ab.cost.mana));", "!parseCost(ab.cost.mana).xs && !!planPayment(p, OX.abEst(x, p, ab));"],
  ["  if (ab.kind === 'scavenge' || ab.kind === 'encore') {\n    const plan = planPayment(p, parseCost(co.mana));", "  if (ab.kind === 'scavenge' || ab.kind === 'encore') {\n    const plan = planPayment(p, OX.abEst(x0, p, ab));"],
  ["return to your hand');\n    const plan = planPayment(p, parseCost(co.mana));", "return to your hand');\n    const plan = planPayment(p, OX.abEst(x0, p, ab));"],
  ["  if (ab.kind === 'eternalize' || ab.kind === 'embalm') {\n    const plan = planPayment(p, parseCost(co.mana));", "  if (ab.kind === 'eternalize' || ab.kind === 'embalm') {\n    const plan = planPayment(p, OX.abEst(x0, p, ab));"],
  ["if (ab && planPayment(p, parseCost(ab.cost.mana))) { const f = findInst(x.uid);", "if (ab && planPayment(p, OX.abEst(x, p, ab))) { const f = findInst(x.uid);"],
  ["        if (!planPayment(p, parseCost(co.mana))) return false;", "        if (!planPayment(p, OX.abEst(x, p, a)) || OX.abExtra(x, p, a).length) return false;"],
  // what is forbidden, required, or done as though it were otherwise
  ["x.atkP == null && !k.has(\"can't attack\") && !(k.has('defender') && !defenderFree(x, p)) && !(x.sick && !k.has('haste')); };","x.atkP == null && !k.has(\"can't attack\") && !(k.has('defender') && !defenderFree(x, p)) && !(x.sick && !k.has('haste') && !(G.rules && OX.atkHaste(x, p))); };"],
  ["&& !(x.sick && !k.has('haste')) && pt(x, p)[0] > 0; });","&& !(x.sick && !k.has('haste') && !(G.rules && OX.atkHaste(x, p))) && pt(x, p)[0] > 0; });"],
  [": (x.sick && !k.has('haste')) ? 'it is summoning sick' : held ?",": (x.sick && !k.has('haste') && !(G.rules && OX.atkHaste(x, p))) ? 'it is summoning sick' : held ?"],
  ["    toggleAttack(x, p, def); sent++;\n","    { const al = G.rules ? attackLimit() : null; if (al && Math.max(sent, attackers().length) >= al.n) break; const d2 = G.rules && attackWhyNot(x, p, def) ? opp.find(d => !attackWhyNot(x, p, d)) : def; if (d2 == null) continue; toggleAttack(x, p, d2); sent++; }\n"],
  ["    { const at0 = attackers(); if (at0.length === 1 && combatOn(at0[0].x","    if (G.rules && OX.mustOne()) return;      // \"each opponent must attack with at least one creature if able\"\n    { const at0 = attackers(); if (at0.length === 1 && combatOn(at0[0].x"],
  ["  let tax = 0; const taxNames = [], other = [];\n","  if (G.rules) { const no = attackWhyNot(x, p, seat); if (no) { if (!G.players[p].bot) toast(`${x.card.name} can't attack: ${no}`, 3200); return; } }      // before anything is paid\n  let tax = 0; const taxNames = [], other = [], s2col = [];\n  if (G.rules) { const s2 = OX.atkTax(x, p, seat); if (s2.n || s2.col.length) { tax += s2.n; s2col.push(...s2.col); taxNames.push(...s2.by); } }\n"],
  ["\\bunless\\b.*\\bpays?\\b/i.test(t)) other.push(y.card.name); continue; }","\\bunless\\b.*\\bpays?\\b/i.test(t) && !t.startsWith('Each creature with one or more counters') && !OX.wrongRead(t)) other.push(y.card.name); continue; }"],
  ["    if (!skipStep(G.active, 'untap')) ap.z.battlefield.slice().forEach(x => untapOne(x, G.active));","    if (!skipStep(G.active, 'untap')) { if (G.rules) OX.untapAll(ap, G.active); else ap.z.battlefield.slice().forEach(x => untapOne(x, G.active)); }"],
  ["    G.active = G.extra.pop(); G.xturn = (G.xturn || 0) + 1;","    G.active = G.extra.pop(); G.xturn = (G.xturn || 0) + 1; G.s2xt = 1;"],
  ["    const limit = landLimit(f0.p);\n    const why = !myMain ?","    const limit = landLimit(f0.p), s2no = G.rules ? OX.landWhy(f0.x, f0.p, f0.zone) : '';\n    const why = s2no ? s2no : !myMain ?"],
  ["filter(x => /\\bLand\\b/.test(tOf(x)) && !botSkip.has(x.uid));","filter(x => /\\bLand\\b/.test(tOf(x)) && !botSkip.has(x.uid) && !(G.rules && OX.landWhy(x, p, pl.z.hand.includes(x) ? 'hand' : 'exile')));"],
  ["  if (ab.kind === 'crew') {  ","  if (ab.kind === 'crew') { const pt = OX.crewPt('crew');  "],
  ["  if (ab.kind === 'saddle') {  ","  if (ab.kind === 'saddle') { const pt = OX.crewPt('saddle');  "],
  ["  if (ab.kind === 'station') {  ","  if (ab.kind === 'station') { const pt = OX.crewPt('station');  "],
  ["let opts = q.z.battlefield.filter(x => specMatch({ ...s.spec, ctrl: '' }, x, i, i, -1));","if (G.rules && OX.noEdict(i, c.p)) { say(`${q.name} can't be made to sacrifice that way`); break; } let opts = q.z.battlefield.filter(x => specMatch({ ...s.spec, ctrl: '' }, x, i, i, -1) && !(G.rules && OX.noSac(x, i)));"],
  ["for (const i of seats(s.who)) for (const x of G.players[i].z.battlefield.filter(y => specMatch({ ...s.spec, ctrl: '' }, y, i, i, -1) && !(s.colored","for (const i of seats(s.who)) if (!(G.rules && OX.noEdict(i, c.p))) for (const x of G.players[i].z.battlefield.filter(y => specMatch({ ...s.spec, ctrl: '' }, y, i, i, -1) && !(G.rules && OX.noSac(y, i)) && !(s.colored"],
  ["    const opts = pl0.z.battlefield.filter(y => !y.faceDown && specMatch({ ...ad.sac, ctrl: '' }, y, f0.p, f0.p, -1)).sort(","    const opts = pl0.z.battlefield.filter(y => !y.faceDown && specMatch({ ...ad.sac, ctrl: '' }, y, f0.p, f0.p, -1) && !(G.rules && OX.noSac(y, f0.p, 1))).sort("],
  ["const wardTax = (tg, p) => (tg || []).reduce(","const wardTax = (tg, p) => (G && G.rules ? OX.wardOff(tg || []) : tg || []).reduce("],
  ["/^no more than one creature can attack this planeswalker each combat$/i); if (lp &&","/^no more than one creature can attack this planeswalker each combat$/i) || (G.rules && OX.atkOne(pw.x)); if (lp &&"],
  ["&& !kws(x, p).has('haste') && !abilHaste(p));","&& !kws(x, p).has('haste') && !abilHaste(p) && !(G.rules && OX.abHaste(x, p)));"],
  ["if (x.counters && x.counters.stun > 0) { x.counters.stun--; log(`${cname(x, 'battlefield')} stays tapped: a stun counter comes off instead (rule 122.1d)`); return; }","if (x.counters && x.counters.stun > 0) { if (OX.stunStay(x, p)) return; x.counters.stun--; log(`${cname(x, 'battlefield')} stays tapped: a stun counter comes off instead (rule 122.1d)`); return; }"],
  ["  if (!bot && (/(?:^|\\n)convoke\\b/i.test(c.text || '')","  if (G.rules && OX.noMana(c) && !(await OX.noManaPay({ c, p: f.p, bot, cost, pays }))) return;      // \"You can't spend mana to cast this spell.\"\n  if (!bot && (/(?:^|\\n)convoke\\b/i.test(c.text || '')"],
  ["      if (opts && human) Promise.resolve(pickOption(`${nm}: choose ${what}`, opts.map(esc)))","      if (!opts && G.rules && OX.asEnter(x, p, lw)) { /* asked there */ }\n      else if (opts && human) Promise.resolve(pickOption(`${nm}: choose ${what}`, opts.map(esc)))"],
  ["q.z.graveyard.forEach(x => { if (s.other && x.uid === (c.srcUid != null","q.z.graveyard.forEach(x => { if (G.rules && OX.gyNo(x, i, c.p, c.src, s.text)) return; if (s.other && x.uid === (c.srcUid != null"],
  ["q.z.graveyard.forEach(x => { if (!gfit || fitsCard(gfit, x.card)) pool.push({ x, i }); }); });","q.z.graveyard.forEach(x => { if ((!gfit || fitsCard(gfit, x.card)) && !(G.rules && OX.gyNo(x, i, c.p, c.src, s.text))) pool.push({ x, i }); }); });"],
  ["case 'discard': c.disc = []; for (const i of seats(s.who)) { await","case 'discard': c.disc = []; for (const i of seats(s.who)) { if (G.rules && OX.noEdict(i, c.p, 1)) { say(`${G.players[i].name} can't be made to discard that way`); continue; } await"],
  ["case 'discardHand': for (const i of seats(s.who)) { const q = G.players[i], k = q.z.hand.length; if (!k)","case 'discardHand': for (const i of seats(s.who)) { if (G.rules && OX.noEdict(i, c.p, 1)) { say(`${G.players[i].name} can't be made to discard that way`); continue; } const q = G.players[i], k = q.z.hand.length; if (!k)"],
  ["      case 'discardHand': for (const i of seats(s.who)) {\n        const q","      case 'discardHand': for (const i of seats(s.who)) {\n        if (G.rules && OX.noEdict(i, c.p, 1)) { say(`${G.players[i].name} can't be made to discard that way`); continue; }\n        const q"],
  // X of an ability can come from what is paid
  ["    if (xv - loyExtra(p) > have) return no(`${c.name} doesn't have ${xv} loyalty`);\n  }\n", "    if (xv - loyExtra(p) > have) return no(`${c.name} doesn't have ${xv} loyalty`);\n  }\n  const s2x = picked && picked.x != null ? OX.wayX(ab, picked.x) : null; if (s2x != null) { xv = s2x; if (mana.xs) { addX(mana, xv * mana.xs, ab.effect); mana.xs = 0; } }      // the price itself says what X is (\"Sacrifice X creatures\")\n"],
  ["  if (co.ctr && co.ctr.x) {                                    // \"Remove X charge counters", "  if (ab.s2min && (mana.xs || s2x != null) && xv < 1) return no(\"X can't be 0\");\n  if (co.ctr && co.ctr.x) {                                    // \"Remove X charge counters"],
  // ~ goes back to hand, to the bottom of the library or into exile as the price
  ["if (selfPart.k === 'selfDiscard') moveInst(uid, p, 'graveyard'); else moveInst(uid, x0.owner, 'exile');", "if (selfPart.k === 'selfDiscard') moveInst(uid, p, 'graveyard'); else OX.selfGo(selfPart, uid, x0); if (co.sac) { watchSac(x0, p); toGrave(x0); }"],
  // the same for a mana ability
  ["    if (co.sac) { watchSac(x0, p); toGrave(x0); }\n    if (co.loyalty != null) watchLoyAct(", "    if (co.sac) { watchSac(x0, p); toGrave(x0); } OX.selfGo((co.parts || []).find(q => /^self(?:Hand|Tuck|ExileBf)$/.test(q.k)), uid, x0);\n    if (co.loyalty != null) watchLoyAct("],
  // what was paid with, for the effect
  ["    await runProgram(prog, { p, src: x0, name: c.name, x: xv, tg: [] });\n    render(); return true;", "    await runProgram(prog, { p, src: x0, name: c.name, x: xv, tg: [], s2t: OX.S2.paid });\n    render(); return true;"],
  // the same for an ability from the stack
  ["await runProgram(prog, { p: q, src, srcUid: a.src, name,", "await runProgram(prog, { p: q, src, s2t: a.s2t || null, srcUid: a.src, name,"],
  // "a creature that fought this turn"
  ["const A = perms(s.A)[0], B = perms(s.B)[0]; if (!A || !B) break;", "const A = perms(s.A)[0], B = perms(s.B)[0]; if (!A || !B) break; A.x.s2ft = B.x.s2ft = turnKey();"],
  // an effect that is read only once X is a number
  ["  const prog = effectProgram(ab.effect);\n  if (!here()) return false;\n  { const gc = prog.steps", "  ab = OX.abSub(ab, xv); const prog = effectProgram(ab.effect);\n  if (!here()) return false;\n  { const gc = prog.steps"],
  // Underworld Breach: a card without the word escape glows and answers the double-click too
  ["/flashback|jump-start|retrace|escape|harmonize|mayhem|beam me up|aftermath|disturb|graveyard/i.test(c.text || '')", "escapeOf(c, p) || /flashback|jump-start|retrace|escape|harmonize|mayhem|beam me up|aftermath|disturb|graveyard/i.test(c.text || '')"],
  // these ways out of the graveyard are offered by the new reader
  ["const gl = trigLines(c).map(l => l.match(/^you may cast (?:this card|~) from your graveyard", "const gl = trigLines(c).map(l => (OX.wrongRead(l) ? '' : l).match(/^you may cast (?:this card|~) from your graveyard"],
  // "As long as this creature is tapped, …": the condition was ignored
  ["        if (!m || (zone === 'command' && !m[1])) continue;\n        const who = m[5].toLowerCase();", "        if (!m || OX.wrongRead(line) || (zone === 'command' && !m[1])) continue;\n        const who = m[5].toLowerCase();"],
  // the price may have coloured symbols
  ["  if (tax) {\n    const plan = planPayment(p, { colored: [], generic: tax, xs: 0 });\n    if (!plan) { if (!G.players[p].bot) toast(`${x.card.name} can't attack ${G.players[seat].name}: you would have to pay {${tax}} (", "  if (tax || s2col.length) {\n    const s2pay = (tax || !s2col.length ? `{${tax}}` : '') + s2col.map(q => `{${q.filter(k => k !== 'C').join('/')}${q.phy ? '/P' : ''}}`).join('');\n    const plan = planPayment(p, { colored: s2col, generic: tax, xs: 0 });\n    if (!plan) { if (!G.players[p].bot) toast(`${x.card.name} can't attack ${G.players[seat].name}: you would have to pay ${s2pay} ("],
  // 
  ["    log(`${G.players[p].name} pays {${tax}} so ${x.card.name} can attack", "    log(`${G.players[p].name} pays ${s2pay} so ${x.card.name} can attack"],
  // 
  ["  if (altSel) cf.alt = altSel.kind;", "  if (altSel) cf.alt = altSel.kind; else if (opt.s2kw) cf.alt = opt.s2kw;      // \"You may cast this card from your graveyard using its blitz ability\""],
  // {E} spent this turn
  ["else if (part.k === 'energy') { pl.energy = (pl.energy || 0) - part.n;", "else if (part.k === 'energy') { OX.nrgSpent(G.players.indexOf(pl), part.n); pl.energy = (pl.energy || 0) - part.n;"],
  // Fumiko: a bushido with a number to be counted
  ["        more.push(l);\n        const kl = ", "        more.push(l);\n        { const bx = l.match(/^[^:]+ has bushido x, where x is (.+?)\\.?$/i); if (bx) more.push(`Whenever ~ blocks, ~ gets +X/+X until end of turn, where X is ${bx[1]}.`, `Whenever ~ becomes blocked, ~ gets +X/+X until end of turn, where X is ${bx[1]}.`); }\n        const kl = "],
  // two colours are asked for by the new reader, once
  ["  if (gm) {\n    const what = gm[1].trim(), lw", "  if (gm && !(G.rules && /^two colors$/i.test(gm[1].trim()))) {\n    const what = gm[1].trim(), lw"],
  // Archon of Valor's Reach: "choose artifact, enchantment, instant, sorcery, or planeswalker" is a list to pick from
  ["opts = lists[lw] || (two && !/^an?$/i.test(two[1]) ? [two[1], two[2]] : null);", "opts = lists[lw] || (two && !/^an?$/i.test(two[1]) ? [two[1], two[2]] : /^[a-z]+(?:, [a-z]+)+,? or [a-z]+$/i.test(what) ? what.split(/,? or |, /) : null);"],
];
