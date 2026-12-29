module.exports = [
 [
  "kind: 'act', cost, mana: isMana, sorcery:",
  "kind: 'act', cost, mana: isMana || v2ManaAb(m[2]), sorcery:",
  "Nykthos, Nyx Lotus, Metalworker: a mana ability that does not begin with \"Add\" doesn't use the stack either (rule 605.1a)"
 ],
 [
  "const out = [], text = faceText(card, false);\n    for (const m of text.matchAll(",
  "const out = [], text = faceText(card, false); if (v2EachRx.test(text)) out.push({ extra: '', opts: ['W'], pain: 0, vary: '', lim: 'v2each' });\n    for (const m of text.matchAll(",
  "Bloom Tender: one mana of each colour among your permanents, all at once"
 ],
 [
  "  if (a.lim === 'among') {",
  "  if (a.lim === 'v2each') return v2Each(f.p);\n  if (a.lim === 'among') {",
  "the same"
 ],
 [
  "const e1TopOf = p => { const e = G.players[p].e1top; return e && e.t === turnKey() ? e : null; };",
  "const v2CitRx = rx('^you may play lands and cast spells from the top of your library\\\\. if you cast a spell this way, pay life equal to its mana value rather than pay its mana cost'), e1TopOf = p => { const e = G.players[p].e1top; if (e && e.t === turnKey()) return e; const y = G.rules && G.players[p].z.battlefield.find(y => !y.faceDown && linesOf(y).some(l => v2CitRx.test(l))); return y ? { t: turnKey(), life: 1, name: y.card.name } : null; }; EXP.v2TopLife = p => { const e = e1TopOf(p); return !!(e && e.life); };",
  "Bolas's Citadel: the top card could never be played (\"left to the players\")"
 ],
 [
  "  if (zone === 'exile' && x.mp && x.mp.free) return !!planPayment(p, castCost(c, p, zone, '{0}'));",
  "  if (zone === 'library' && OX.v2TopLife(p)) return pl.life >= (c.cmc || 0);\n  if (zone === 'exile' && x.mp && x.mp.free) return !!planPayment(p, castCost(c, p, zone, '{0}'));",
  "and it is shown as playable when there is life enough"
 ],
 [
  "  return s.split(/,\\s*(?:or\\s+)?|\\s+or\\s+/).map(g => (g.match(",
  "  { const m = String(s).match(v2Rx('^([a-z]+|\\\\d+) (\\\\{[WUBRGC]\\\\})$')), n = m ? WORDN[m[1].toLowerCase()] || parseInt(m[1], 10) || 0 : 0; if (n > 1) return [m[2][1].repeat(n)]; }\n  return s.split(/,\\s*(?:or\\s+)?|\\s+or\\s+/).map(g => (g.match(",
  "\"Add six {G}\" made one {G} (Castle Garenbrig)"
 ],
 [
  "say(\"returns to its owner's hand\"); break; }      // the spell itself, once it has resolved\n",
  "say(\"returns to its owner's hand\"); break; }      // the spell itself, once it has resolved\n        if (s.it && last && last.k === 'spell') { const g = findInst(last.uid); if (g && g.zone === 'stack' && !g.x.abil) { bounceSpell(g.x.uid, c.name); break; } }\n",
  "\"Copy target instant or sorcery spell, then return it to its owner's hand\": the spell stayed on the stack and resolved (Narset's Reversal)"
 ],
 [
  "        if (times > 0) await copySpell(uid, c.p, c.name, times);\n      } break;",
  "        if (times > 0) await copySpell(uid, c.p, c.name, times);\n        if (t) last = t;\n      } break;",
  "the same: \"it\" is the spell that was copied"
 ],
 [
  "    const modes = modes0.map(t => t.replace(MODE_NAME, '')), hm =",
  "    if (v2MoRe.test(head)) { modes0 = v2ModesLeft(src, head, modes0); if (!modes0.length) { log(`${name} (${owner}): every mode has been chosen already`, 't'); skip = true; e = ''; } }\n    const modes = modes0.map(t => t.replace(MODE_NAME, '')), hm =",
  "\"choose one that hasn't been chosen this turn\" offered every mode every time (Monument to Endurance)"
 ],
 [
  "      e = pick.map(i => modes[i]).join('\\n');",
  "      v2ModesDone(src, head, pick.map(i => modes0[i]));\n      e = (pick.length ? v2ModesAlso(head) : '') + pick.map(i => modes[i]).join('\\n');",
  "the same: remembers what was chosen"
 ],
 [
  "'e4Nms', 'e4Toy', ",
  "'e4Nms', 'v2Mo', 'v2W', 'e4Toy', ",
  "the same: forgotten when it leaves the battlefield"
 ],
 [
  "sorcery: /activate only as a sorcery|may activate this ability and only as a sorcery/i.test(m[2])",
  "sorcery: v2SorcRe.test(m[2])",
  "\"Activate only if … and only as a sorcery\" could be used at any time (Temple of Civilization)"
 ],
 [
  "if (!skip) await runProgram(prog, { p: q, src, s2t: a.s2t || null,",
  "if (!skip) await runProgram(prog, { p: q, src, v2If: v2IfAll(a, e), s2t: a.s2t || null,",
  "the \"if\" of a trigger rules the whole ability (Ocelot Pride)"
 ],
 [
  "if (prog.r2iv && s === prog.steps[0]",
  "if (c.v2If && s0 === prog.steps[0] && !prog.steps.some(q => q.els)) break; if (prog.r2iv && s === prog.steps[0]",
  "a false “if” right after the trigger stops the whole ability (old reader)"
 ],
 [
  "uid = w3 ? w3.uid : uid0,",
  "lkU = !s.own && c.it == null && c.lk && !c.lk.self && c.lk.uid != null ? c.lk.uid : null, uid = w3 ? w3.uid : lkU != null && !(s.hand && last && last.k === 'perm') ? lkU : uid0,",
  "“return it to the battlefield”: “it” is what died, also when the trigger only knows it as what left (Luminous Broodmoth)"
 ],
 [
  "if (sp.without && !x.faceDown && kws(x, xp).has(sp.without)) return false;",
  "if (sp.without && !x.faceDown && v2HasKw(x, xp, sp.without)) return false;",
  "a creature that died with a flying counter, or with flying given to it, had flying (Luminous Broodmoth returned it again and again)"
 ],
 [
  "&& !kws(x, xp).has(sp.withs)) return false; }      // \"artifact, enchantment, or creature with flying\"",
  "&& !v2HasKw(x, xp, sp.withs)) return false; }      // \"artifact, enchantment, or creature with flying\"",
  "the same for \"with flying\""
 ],
 [
  "const v = pt(x, xp)[m[1] === 'power' ? 0 : 1]; if (m[3] === 'less' ? v > +m[2] : v < +m[2]) return false; }",
  "const v = (x.lkPT || pt(x, xp))[m[1] === 'power' ? 0 : 1]; if (m[3] === 'less' ? v > +m[2] : v < +m[2]) return false; }",
  "the same for its power and toughness (\"a creature with power 4 or greater dies\")"
 ],
 [
  "replace(/^(.+?[,:] )choose up to (one|two|three)\\b(?! target)/i, '$1you may choose $2')",
  "replace(/^(.+?[,:] )choose up to (one|two|three)\\b(?! target)(?=[^.]*(?:—|\\btarget\\b))/i, '$1you may choose $2')",
  "\"Choose up to two creatures, then destroy the rest\" was read as \"you may choose two\" (Mount Doom): only lists of modes are meant"
 ],
 [
  "gy.slice(0, v).map(y => y.uid).forEach(u => moveInst(u, f.p, 'exile')); cost.generic -= v;",
  "{ const us = gy.slice(0, v).map(y => y.uid); together(() => us.forEach(u => moveInst(u, f.p, 'exile'))); } cost.generic -= v;",
  "cards exiled for delve are exiled together: \"whenever one or more cards …\" triggers once (Laelia)"
 ],
 [
  "const uids = others.length === opt.exileGy ? others.map(y => y.uid) :",
  "const uids = others.length === opt.exileGy ? others.map(y => y.uid) :",
  "x"
 ],
 [
  "pays.push(() => { const names = []; for (const u of uids) { const g = findInst(u); if (g && g.zone === 'graveyard') { names.push(g.x.card.name); moveInst(u, f0.p, 'exile'); } } log(",
  "pays.push(() => { const names = []; together(() => { for (const u of uids) { const g = findInst(u); if (g && g.zone === 'graveyard') { names.push(g.x.card.name); moveInst(u, f0.p, 'exile'); } } }); log(",
  "the same for the cards exiled for escape"
 ],
 [
  "  const CMPQ = s => QTY(s);",
  "  const CMPQ = s => (rx('\\\\bcontrols? (?:from|in) (?:your|their|a) (?:hand|graveyard|library)$').test(s) ? null : QTY(s));",
  "\"a card with mana value less than or equal to the number of lands you control from your hand\": from your hand belongs to the card, not to the lands (Anticausal Vestige)"
 ],
 [
  "? { blk: e2all(o) } : { atkP: o }; t = m[1]; }",
  "? { blk: e2all(o) } : { atkP: o, tap: rx(' tapped and attacking ').test(t) ? 1 : 0 }; t = m[1]; }",
  "\"… that's tapped and attacking that player\": the token came in untapped (Ainok Strike Leader)"
 ],
 [
  "&& !(part.k === 'tapOther' && y.tapped) && !(co.sac &&",
  "&& !(part.k === 'tapOther' && (y.tapped || (co.tap && y.uid === x0.uid))) && !(co.sac &&",
  "\"{T}, Tap two untapped creatures you control\": the permanent itself is tapped for {T} already (Eladamri, Korvecdal)"
 ],
 [
  "const t0 = T.length, st = parseSentence(one1, T);\n      if (!st || !st.length || st.some(x => x.op === 'manual') || T.length !== t0 + 1) { T.length = keep; all.length = 0; break; }\n      T[t0] = { ...T[t0], opt: true, grp,",
  "const t0 = T.length, st = parseSentence(one1, T) || (isPl && v2EachV(one1, T));\n      if (!st || !st.length || st.some(x => x.op === 'manual') || T.length !== t0 + 1) { T.length = keep; all.length = 0; break; }\n      T[t0] = { ...T[t0], opt: true, grp,",
  "\"any number of target opponents each … and lose 3 life\": the second verb is theirs (Will of the Abzan)"
 ],
 [
  "m => [{ m: 'best', st: STAT[m[2].toLowerCase()], min: rx('least|lowest').test(m[1]), among: m[3] ? (FILT(m[3]) || undefined) : null }]]",
  "m => m[3] && rx(' and (?:loses?|gains?|draws?|puts?|creates?|discards?) ').test(m[3]) && !FILT(m[3]) ? null : [{ m: 'best', st: STAT[m[2].toLowerCase()], min: rx('least|lowest').test(m[1]), among: m[3] ? (FILT(m[3]) || undefined) : null }]]",
  "\"… with the greatest power among creatures you control and lose 3 life\": the second half was swallowed"
 ],
 [
  "const where = s.shuf ? 'into' : s.bottom ? 'on the bottom of' : 'on top of';",
  "const where = s.shuf ? 'into' : s.bottom ? 'on the bottom of' : s.nth ? `at place ${s.nth} from the top of` : 'on top of';",
  "the log says where"
 ],
 [
  "const w = (m[2] || '').trim().toLowerCase();\n    if (w === 'you' ?",
  "const w = (m[2] || '').trim().toLowerCase();\n    if (w === 'a player') { for (const d of new Set(fit.filter(a => a.x.atkPW == null && a.x.atkP != null).map(a => a.x.atkP))) { const g = fit.filter(a => a.x.atkP === d && a.x.atkPW == null); trig(y, q, m[3].replace(/\\bthat (much|many)\\b/gi, String(g.length)), { hitP: d, cnt: g.length }); } return; }\n    if (w === 'you' ?",
  "\"Whenever one or more … you control attack a player\": once for each player attacked, and \"that player\" is that one, not the attacker (Neyali, Gornog, Dollmaker's Shop)"
 ],
 [
  "max = Math.min(modes.length, w === 'one' ? 1 : w === 'two' ? 2 : w === 'three' ? 3 : w === 'one or both' ? 2 : w === 'up to x'",
  "max = Math.min(modes.length, v2MaxP(head, modes, q), w === 'one' ? 1 : w === 'two' ? 2 : w === 'three' ? 3 : w === 'one or both' ? 2 : w === 'up to x'",
  "“Each mode must target a different player”: no more modes than players"
 ],
 [
  "if (thatP != null && prog.T.some(sp => sp.ctrl === 'that')) prog = {",
  "if (prog.T.length > 1 && v2Rx('each mode must target a different player').test(a.text || '')) prog = { ...prog, T: prog.T.map(sp => ({ ...sp, e4g: 'v2dp' })) };\n    if (thatP != null && prog.T.some(sp => sp.ctrl === 'that')) prog = {",
  "\"Each mode must target a different player\" was only said, not enforced (Shadrix Silverquill, Vindictive Lich, Balor)"
 ],
 [
  "return g && g.length && !g.some(q => q.op === 'manual' || q.op === 'ox') ? { T, steps: g.map(q => ({ may: false,",
  "return g && g.length && !g.some(q => q.op === 'manual' || q.op === 'ox' || q.onlyCouldnt) ? { T, steps: g.map(q => ({ may: false,",
  "\"Each opponent who doesn't loses …\": the old reader's step for it, alone, knows nobody who did not (Fandaniel, Wernog: nothing happened)"
 ],
 [
  "if (p.if && p.if.c === 'way' && X.didP && !p.if.f) return l.filter(i => X.didP.includes(i));",
  "if (p.if && p.if.c === 'way' && X.didP && !p.if.f) return l.filter(i => X.didP.includes(i));\n    if (p.if && (p.if.c === 'didnt' || p.if.c === 'did') && X.didP && X.didntP) return l.filter(i => (p.if.c === 'did' ? X.didP : X.didntP).includes(i));      // \"each opponent who doesn't\": looked at for each of them",
  "\"Each opponent who doesn't loses 2 life\": was asked once for all together"
 ],
 [
  "if (p) { const a = VP(vp); if (a) return p.p === 'you' ? { a: 'by', p, s: a } : { a: 'by', p, s: a };",
  "if (p) { const a = VP(vp); if (a && a.a === 'eng' && p.p !== 'you' && rx('\\\\byour?\\\\b').test(noQ(vp))) { const d = DELEG(s); if (d && d.a === 'engP') return d; } if (a) return p.p === 'you' ? { a: 'by', p, s: a } : { a: 'by', p, s: a };",
  "\"Each opponent who doesn't loses 2 life for each instant card in your graveyard\": 'your' was that player's own graveyard"
 ],
 [
  "if (c.it == null && !c.lk) X.those = s.map(e => e.u); } }",
  "if (c.it == null && !c.lk && !(!(c.paid && c.paid.oxSac) && c.src && (findInst(c.src.uid) || {}).zone === 'battlefield')) X.those = s.map(e => e.u); } }",
  "\"When this creature enters, put a counter on it\": 'it' was what had been sacrificed to cast it (Rottenmouth Viper)"
 ],
 [
  "r.uid !== ev && !(X.tags.chosen || []).includes(r.uid)",
  "r.uid !== ev && !((X.tags.created || []).includes(r.uid) && (rx('\"v\":\"token\"').test(JSON.stringify(o.f.h)) || (findInst(X.src) || {}).zone !== 'battlefield')) && !(X.tags.chosen || []).includes(r.uid)",
  "\"Create a token …. Then exile all other Nightmare tokens you control\": the new token was exiled too (Abyssal Harvester)"
 ],
 [
  "case 'playWay': {                                        // the cards this effect exiled (or milled) may be played",
  "case 'playWay': {                                        // the cards this effect exiled (or milled) may be played\n        if (s.next === 'es') s = { ...s, next: G.active !== c.p || phase() === 'end' };",
  "the same"
 ],
 [
  "case 'impulse': {                                        // \"Exile the top card of your library. You may play it this turn.\"",
  "case 'impulse': {                                        // \"Exile the top card of your library. You may play it this turn.\"\n        if (s.next === 'es') s = { ...s, next: G.active !== c.p || phase() === 'end' };",
  "the same"
 ],
 [
  "if (rx(\"^until (?:the )?end of your next turn$|^until your next end step$\").test(s)) return 'nextEnd';",
  "if (rx(\"^until (?:the )?end of your next turn$\").test(s)) return 'nextEnd'; if (rx('^until your next end step$').test(s)) return 'nextES';",
  "the same, in the other reader (Questing Druid, Ob Nixilis, Riveteers Charm)"
 ],
 [
  "const m = n.dur === 'nextEnd' && rx('until your next end step', 'i').test(X.e4Tx || '') && G.active === X.by && phase() !== 'end' ? { ...n, dur: 'eot' } : n;",
  "const m = n.dur === 'nextES' || (n.dur === 'nextEnd' && rx('until your next end step', 'i').test(X.e4Tx || '')) ? { ...n, dur: G.active === X.by && phase() !== 'end' ? 'eot' : 'nextEnd' } : n;",
  "the same"
 ],
 [
  "case 'dealt': return X.dealt; case 'excess'",
  "case 'dealt': return v2OneHit(X) ? Math.max(X.dealt || 0, N({ q: 'e3hit' })) : X.dealt; case 'excess'",
  "\"Whenever one or more Dragons you control deal combat damage to a player … that damage\": all of it together, not the first Dragon's (Broodcaller Scourge)"
 ],
 [
  "type: bf ? (x.faceDown ? 'Creature' : typeOf(x)) : c.type || '', pt: c.pt || '' }, ...(x.token ? { tk: 1 } : {})",
  "type: bf ? (x.faceDown ? 'Creature' : typeOf(x)) : c.type || '', pt: c.pt || '', ...(!x.faceDown && rx('(?:^|\\\\n)changeling\\\\b').test(c.text || '') ? { text: 'Changeling' } : {}) }, ...(x.token ? { tk: 1 } : {})",
  "what happened this turn forgot that a changeling is every creature type (Anowon: damage of Rogues)"
 ],
 [
  "      const bigger = m[2].match(/ (?:each )?with power greater than (?:its|their) base power$/i);",
  "      const bp = m[2].match(/ with base power (\\d+)$/i); if (bp) { if (printedBasePower7b(x, p) !== +bp[1]) continue; m[2] = m[2].slice(0, bp.index); }      // Primo, the Unbounded\n      const bigger = m[2].match(/ (?:each )?with power greater than (?:its|their) base power$/i);",
  "\"one or more creatures you control with base power 0 deal combat damage\" never triggered (Primo, the Unbounded)"
 ],
 [
  "if (G.rules) t.inT = turnKey(); if (G.rules && /\\bPlaneswalker\\b/.test(card.type || '')",
  "if (G.rules) { t.inT = turnKey(); noteEnter(t, p); } if (G.rules && /\\bPlaneswalker\\b/.test(card.type || '')",
  "tokens were not among \"what entered the battlefield under your control this turn\" (Hobgoblin Bandit Lord)"
 ],
 [
  "const t = inst(e.card, p, true); if (G.rules) t.inT = turnKey();",
  "const t = inst(e.card, p, true); if (G.rules) { t.inT = turnKey(); noteEnter(t, p); }",
  "the same"
 ],
 [
  "const l = turnList(pl, 'entL'); if (l.length < 60) l.push({ uid: x.uid,",
  "const l = turnList(pl, 'entL'); if (l.length < 300) l.push({ uid: x.uid, ...v2Chl(x),",
  "a changeling that entered is every creature type"
 ],
 [
  "if (l.length < 80) l.push({ p, nm: String(x.card.name || ''),",
  "if (l.length < 80) l.push({ p, ...v2Chl(x), nm: String(x.card.name || ''),",
  "the same for what died"
 ],
 [
  "const l = turnList(G.players[p], 'castL'); if (l.length < 400) l.push({ uid: x.uid,",
  "const l = turnList(G.players[p], 'castL'); if (l.length < 400) l.push({ uid: x.uid, ...v2Chl(x),",
  "the same for what was cast"
 ],
 [
  "card: { name: e.nm || '', type: e.ty || '', text: '', mana: '', col: e.col || '', cmc: 0 } } });",
  "card: { name: e.nm || '', type: e.ty || '', text: e.ch ? 'Changeling' : '', mana: '', col: e.col || '', cmc: 0 } } });",
  "the same"
 ],
 [
  "E3C.e3gt = (X, c) => { const a = refsOf(X, { q: 'it' })[0], b = ref(X.src); return",
  "E3C.e3gt = (X, c) => { let a = refsOf(X, { q: 'it' })[0]; const b = ref(X.src), g = (X.c.tg || []).find(q => q && q.uid != null); if (a && b && a.uid === b.uid && g && ref(g.uid)) a = ref(g.uid); if (a && b) X.diff = Math.max(0, statOf(X, a, c.l[0]) - statOf(X, b, c.l[0])); return",
  "\"If that creature has greater power than this creature, … counters equal to the difference\": compared it with itself, and the difference was 0 (Conformer Shuriken)"
 ],
 [
  "type: e.ty || '', colSet: e.col || '', text: '' }, counters: {}, token: !!e.tk } });",
  "type: e.ty || '', colSet: e.col || '', text: e.ch ? 'Changeling' : '' }, counters: {}, token: !!e.tk } });",
  "the same for changelings"
 ],
 [
  "return a + (t && (t.k === turnKey() || t.key === turnKey()) ? t.n || 0 : 0); }, 0);",
  "return a + (t && (t.k === turnKey() || t.key === turnKey()) ? t.n || 0 : 0) + v2LifeNow(p, q.q); }, 0);",
  "life gained or lost earlier in the same resolution counts for \"this turn\" (Blossoming Bogbeast)"
 ],
 [
  "if (s.may && human && !(await qYes(c.p, `${c.name}: ${s.text}?`))) {",
  "if (s.may && human && !(await qYes(c.p, `${c.name}: ${v2MayQ(c, s)}?`))) {",
  "the question showed an inner mark (Spinner of Souls)"
 ],
 [
  "say(`${pl.name} chooses not to ${oneLine(s.text, 100)}`);",
  "say(`${pl.name} chooses not to ${oneLine(v2MayQ(c, s), 100)}`);",
  "the same"
 ],
 [
  "      case 'that': {\n        if (o.ty && rx(",
  "      case 'that': { const v2u = v2SpellTg(X, o); if (v2u != null) return R([v2u]);\n        if (o.ty && rx(",
  "“Whenever you cast a spell that targets … creature, … that creature” is the creature it targets (Vesuvan Duplimancy, Loki)"
 ],
 [
  "  const atk = attackers(); if (!atk.length) return;\n  if (G.fog === turnKey()",
  "  const v2G = G.fsGo; delete G.fsGo;      // the second damage step, after what the first one set off has resolved\n  const atk = attackers(); if (!atk.length) return;\n  if (G.fog === turnKey()",
  "what first-strike damage sets off resolves before the regular damage (rule 510.4): it waited until all damage was dealt (Glissa Sunslayer, double strike with a +1/+1 counter)"
 ],
 [
  "  const anyFirst = all.some(strikesFirst);",
  "  const anyFirst = !!v2G || all.some(strikesFirst);",
  "the same"
 ],
 [
  "  for (const step of anyFirst ? ['first', 'regular'] : ['regular']) {",
  "  for (const step of v2G ? ['regular'] : anyFirst ? ['first', 'regular'] : ['regular']) {",
  "the same"
 ],
 [
  "    const deals =c => step === 'first' ? strikesFirst(c) : (",
  "    const deals =c => step === 'first' ? strikesFirst(c) : v2G ? (K.get(c.x.uid).has('double strike') || !v2G.hit.includes(c.x.uid)) : (",
  "the same"
 ],
 [
  "    } finally { sbaBusy = false; }\n    checkState();\n  }\n  delete G.assign; delete G.thru;",
  "    } finally { sbaBusy = false; }\n    checkState();\n    if (step === 'first' && G.rules && stackItems().length) { G.fsGo = { hit: all.filter(strikesFirst).map(c => c.x.uid) }; return; }\n  }\n  delete G.assign; delete G.thru;",
  "the same: stop here, go on when the stack is empty"
 ],
 [
  "    if (G.blkGo && G.rules && phase() === 'block' && !stackItems().length && seatMine(G.active)) {",
  "    if (((G.blkGo && phase() === 'block') || (G.fsGo && phase() === 'damage')) && G.rules && !stackItems().length && seatMine(G.active)) {",
  "the same: the stack is empty again"
 ],
 [
  "    if (G.blkGo && ph === 'block' && seatMine(G.active)) { delete G.blkGo; nextPhase(); return; }",
  "    if (((G.blkGo && ph === 'block') || (G.fsGo && ph === 'damage')) && seatMine(G.active)) { delete G.blkGo; nextPhase(); return; }",
  "the same"
 ],
 [
  "delete G.dmgOk; delete G.blkGo; delete G.blocked;",
  "delete G.dmgOk; delete G.blkGo; delete G.fsGo; delete G.blocked;",
  "the same: every combat starts without it"
 ],
 [
  "  // A block is checked as it is declared, once. What happens to a blocker afterwards",
  "  if (cur === 'damage' && G.fsGo) { emptyPools(); combatDamageStep(); render(); return; }\n  // A block is checked as it is declared, once. What happens to a blocker afterwards",
  "the same"
 ]
];
