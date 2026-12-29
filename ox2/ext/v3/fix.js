module.exports = [
 [
  "function parseAdd(s) {\n",
  "function parseAdd(s) {\n  { const v = v3Combo(s); if (v) return v; }\n",
  "\"two mana in any combination of {U}, {B}, and/or {R}\": every mix, of these colours only"
 ],
 [
  "const more = { ...(among ? { among } : {}),",
  "const more = { ...v3After(after, card, m[3]), ...(among ? { among } : {}),",
  "what a mana ability says after \"Add …\""
 ],
 [
  "use.push({ x: s.x, opt: op.o, pain: op.pain,",
  "use.push({ x: s.x, opt: op.o, o1: op.b, pain: op.pain,",
  "which mana ability a payment used"
 ],
 [
  "if (G.rules) plan.use.forEach(u => tapBonus(u.x, p, u.opt));",
  "if (G.rules) v3Paid(plan.use, p); if (G.rules) plan.use.forEach(u => tapBonus(u.x, p, u.opt));",
  "and what else it does"
 ],
 [
  "if (!a || !a.extra || a.vary || /^max speed\\b/i.test(a.extra)) return null;",
  "if (!a || !a.extra || /^max speed\\b/i.test(a.extra)) return null;",
  "Cabal Coffers: {2} was left to be paid by hand, because the amount of mana varies"
 ],
 [
  "vary = own(v[1]); extra = extra || 'any mix of colours is allowed: change some with the ◈ button if you want a mix'; }",
  "vary = own(v[1]); }",
  "the mix is asked for (v3Mix)"
 ],
 [
  "a.vary ? Math.max(0, amountOf(a.vary, cur.p, cur.x, null) || 0) : 1, o = o0.repeat(times) + more;",
  "a.vary ? Math.max(0, amountOf(a.vary, cur.p, cur.x, null) || 0) : 1, v3o = a.v3mix ? await v3Mix(a.v3mix, o0, times, cur.x) : o0.repeat(times), o = v3o + more;",
  "X mana in any combination of colors"
 ],
 [
  "pl.rpool = [...(pl.rpool || []), ...[...o0.repeat(times)].map(ch => ({ c: ch, only: a.spend }))];",
  "pl.rpool = [...(pl.rpool || []), ...[...v3o].map(ch => ({ c: ch, only: a.spend }))];",
  "the same"
 ],
 [
  "  render();\n}\nfunction parseCost(mana) {",
  "  if (a.v3do) { delete cur.x.mt; await v3Rider(cur.x, cur.p, a.v3do); }\n  render();\n}\nfunction parseCost(mana) {",
  "what the mana ability does besides (The Great Henge: you gain 2 life)"
 ],
 [
  "abil: /ability/i.test(m[2]) ? 'any' : '', opt: false });\n    return one({ op: 'retarget'",
  "abil: /ability/i.test(m[2]) ? 'any' : '', opt: false, ...(m[3] ? { sgl: 1 } : {}) });\n    return one({ op: 'retarget'",
  "\"with a single target\" is a condition on the target"
 ],
 [
  "out.push({ k: 'spell', uid: f.x.uid, p: f.p });",
  "if (sp.sgl && ((f.x.abil ? f.x.abil.tg : f.x.tg) || []).filter(Boolean).length !== 1) continue;\n      out.push({ k: 'spell', uid: f.x.uid, p: f.p });",
  "the same"
 ],
 [
  "{ say(`the targets of ${sx.card.name} can't be changed`); break; }",
  "{ await OX.v3Retarget(c, sx.uid, s.must); break; }",
  "new targets for an ability, and chosen by a person at another computer (Deflecting Swat)"
 ],
 [
  "if (t == null) t = human ? await qYes(c.p, `${c.name}: is this true right now?",
  "if (t == null) t = OX.e1Now(s.iffRaw, c.p, c.src); if (t == null) t = human ? await qYes(c.p, `${c.name}: is this true right now?",
  "Spinerock Knoll: the game knows whether an opponent was dealt 7 or more damage"
 ],
 [
  "if (s.xroll) cx = { ...c, x: rolled || 0 };",
  "if (s.xroll) cx = { ...c, x: rolled || c.v3roll || (c.oxf && +c.oxf.roll) || 0 };",
  "\"equal to the result\": in an ability that triggers from the roll (Vexing Puzzlebox), and when the other reader rolled the die (Bucknard's Everfull Purse)"
 ],
 [
  "if (m && !a.x.faceDown) log(`Check (blocking)",
  "if (m && !a.x.faceDown && !(G.rules && v3Read(m[0], a.x.card))) log(`Check (blocking)",
  "attacking: \"Check (blocking): …\" was written for the players to look after although the game itself applies the rule (Skrelv)"
 ],
 [
  "other: !!m[3] || (m[2] || '').trim() === 'another' }, m[1], (m[2] || 'one').trim() === 'another' ?",
  "other: !!m[3] || (m[2] || '').trim().toLowerCase() === 'another' }, m[1], (m[2] || 'one').trim().toLowerCase() === 'another' ?",
  "\"Another target creature …\" at the beginning of a sentence: the card itself could be chosen (Skrelv, Defector Mite)"
 ],
 [
  "if (k.has('toxic')) { const tx = +((x.card.text || '').match(/toxic (\\d+)/i) || [])[1] || 1;",
  "{ const tx = v3Tox(x, k); if (tx) {",
  "toxic: every toxic ability counts, also one it was given (Skrelv, Prosthetic Injector, Necrogen Communion): only the number printed on the card itself was looked at"
 ],
 [
  "log(`Toxic: ${tp.name} gets ${tx} poison (→ ${tp.poison})`); }",
  "log(`Toxic: ${tp.name} gets ${tx} poison (→ ${tp.poison})`); } }",
  "the same"
 ],
 [
  "E3N.e3tox = X => { const r = refsOf(X, { q: 'it' })[0]; if (!onBF(r) || !kws(r.x, r.p).has('toxic')) return 0; return [...String(r.x.card.text || '').toLowerCase().matchAll(rx('\\\\btoxic (\\\\d+)', 'g'))].reduce((a, m) => a + +m[1], 0) || 1; };",
  "E3N.e3tox = X => { const r = refsOf(X, { q: 'it' })[0]; return onBF(r) ? v3Tox(r.x, kws(r.x, r.p)) : 0; };",
  "the same"
 ],
 [
  "cnt: ((a.ctx || {}).cnt || 1) + 1 }",
  "cnt: ((a.ctx || {}).cnt || 1) + 1, ...(V3ENT != null ? { ents: [...((a.ctx || {}).ents || [(a.ctx || {}).ent]), V3ENT] } : {}) }",
  "\"Whenever one or more tokens … enter, for each of them …\" (Kambal): only the first of them was remembered"
 ],
 [
  "if (many && several(y, 'omEnt')) return; ",
  "V3ENT = many ? x.uid : null; { const v3s = many && several(y, 'omEnt'); V3ENT = null; if (v3s) return; } ",
  "the same"
 ],
 [
  "it: a.ctx ? a.ctx.ent : null, hitP: thatP, before:",
  "it: a.ctx ? a.ctx.ent : null, ents: a.ctx ? a.ctx.ents : null, hitP: thatP, before:",
  "the same"
 ],
 [
  "if (c.it != null) mention(X, [c.it]);\n    return X;",
  "if (c.it != null) mention(X, c.ents && c.ents.length > 1 ? c.ents : [c.it]);\n    return X;",
  "the same"
 ],
 [
  "try { for (const s0 of prog.steps) {\n    let s = s0;",
  "try { for (const s0 of prog.steps) {\n    let s = v3That(s0, last, c);",
  "\"… to each creature that player controls\" (Balefire Dragon) hit the creatures of every opponent"
 ],
 [
  "const newBatch = () => ({ id: (G.bseq = (G.bseq || 0) + 1), left: [] });",
  "const newBatch = () => (V3HOLD && BATCH ? BATCH : { id: (G.bseq = (G.bseq || 0) + 1), left: [] });",
  "\"for each of them, create a token that's a copy of it\": those tokens enter together, so \"one or more tokens\" triggers once"
 ],
 [
  "if (/^(?:~|this (?:creature|permanent|artifact|land|vehicle|enchantment|equipment|aura|planeswalker))$/i.test(subj)) scope = 'self';",
  "if (/^(?:~|this (?:creature|permanent|artifact|land|vehicle|enchantment|equipment|aura|planeswalker|spacecraft|saga|class|case|room|token|battle))$/i.test(subj)) scope = 'self';",
  "\"This Spacecraft gets +1/+0 for each artifact you control.\" (Uthros Research Craft) was read as a creature type"
 ],
 [
  "const grantCondKnown = c => grantCondKnown0(c)",
  "const grantCondKnown = c => V3BOB.test(c) || grantCondKnown0(c)",
  "\"has first strike as long as it's blocking or blocked by a Goblin or Orc\" (Sting, the Glinting Dagger)"
 ],
 [
  "const seen = new Map();\n  for (const a of manaNow(x)) for (const o of a.opts) {\n    const old = seen.get(o);",
  "const seen = new Map();\n  for (const a of manaNow(x)) for (const o1 of a.opts) {\n    const o = o1 + (a.vary ? '|' + a.vary : ''), old = seen.get(o);",
  "Crypt of Agadeem, tapped by hand: \"{T}: Add {B}\" hid \"{2}, {T}: Add {B} for each black creature card …\""
 ],
 [
  "  const choices = [...seen.entries()];\n  if (!choices.length) return;                                // nothing to tap it for",
  "  const choices = [...seen.entries()].map(([k, a]) => [k.split('|')[0], a]);\n  if (!choices.length) return;                                // nothing to tap it for",
  "the same"
 ],
 [
  "choices.map(([o, a]) => esc(manaStr(o)) + (a.extra ?",
  "choices.map(([o, a]) => esc(manaStr(o)) + (a.vary ? ' × ' + (amountOf(a.vary, p, x, null) || 0) : '') + (a.extra ?",
  "the same"
 ],
 [
  "/(?:^|\\n)cascade\\b/gi) || []).length + spellKwGivers(c, caster, 'cascade'",
  "/(?:^|\\n|, )cascade\\b(?=\\s*(?:,|\\n|$))/gi) || []).length + spellKwGivers(c, caster, 'cascade'",
  "\"Cascade, cascade\" (Call Forth the Tempest, Maelstrom Wanderer, Apex Devastator) was one cascade"
 ],
 [
  "(s, n, d1, d2, fr) => `§impulse:${/^card$/i.test(n) ? 'one' : n.split(' ')[0].toLowerCase()}:${/next/i.test(d1 || d2) ? 'n' : 't'}",
  "(s, n, d1, d2, fr) => `§impulse:${/^card$/i.test(n) ? 'one' : n.split(' ')[0].toLowerCase()}:${/next end step/i.test(d1 || d2) ? 'e' : /next/i.test(d1 || d2) ? 'n' : 't'}",
  "\"You may play that card until your next end step\" (Inti) lasted until the end of your next turn"
 ],
 [
  "/^§impulse:(\\w+):(t|n)(:f)?(:w)?$/))) return one({ op: 'impulse', n: m[1], next: m[2] === 'n',",
  "/^§impulse:(\\w+):(t|n|e)(:f)?(:w)?$/))) return one({ op: 'impulse', n: m[1], next: m[2] !== 't', es: m[2] === 'e',",
  "the same"
 ],
 [
  "(/next/i.test(m[3]) ? { next: true } : /as long/i.test(m[3]) ? { keep: true } : {}), may: false, cond, text }];",
  "(/next/i.test(m[3]) ? { next: true, ...(/end step/i.test(m[3]) ? { es: true } : {}) } : /as long/i.test(m[3]) ? { keep: true } : {}), may: false, cond, text }];",
  "the same"
 ],
 [
  "e.x.mp = { p: c.p, k: turnKey(), ...(s.next ? { next: 1 } : {}),",
  "e.x.mp = { p: c.p, k: turnKey(), ...v3Nx(s, c.p),",
  "the same"
 ],
 [
  "x.mp = { p: c.p, k: turnKey(), ...(s.next ? { next: 1 } : {}), ...(s.keep ? { keep: 1 } : {}), ...(s.cast ? { cast: 1 } : {}), ...(s.any",
  "x.mp = { p: c.p, k: turnKey(), ...v3Nx(s, c.p), ...(s.keep ? { keep: 1 } : {}), ...(s.cast ? { cast: 1 } : {}), ...(s.any",
  "the same"
 ],
 [
  "? 'they stay' : 'it stays'} exiled` : s.next ? `until the end of",
  "? 'they stay' : 'it stays'} exiled` : s.es ? `until ${you ? 'your' : 'their'} next end step` : s.next ? `until the end of",
  "the same"
 ],
 [
  "const mayPlay = (x, p) => !!x.mp &&",
  "const mayPlay = (x, p) => !!x.mp && !(x.mp.es && v3EsOver(x.mp)) &&",
  "the same"
 ],
 [
  "pro.forEach(y => { y.bonT = [(y.bonT ? y.bonT[0] : 0) + 1, (y.bonT ? y.bonT[1] : 0) + 1]; });",
  "pro.forEach(y => { const k = 1 + extraTriggers(y, p).length; y.bonT = [(y.bonT ? y.bonT[0] : 0) + k, (y.bonT ? y.bonT[1] : 0) + k]; if (k > 1) log(`${y.card.name}: prowess triggers ${k} times`, 't'); });",
  "prowess did not trigger an additional time (Wizard's Staff, Harmonic Prodigy)"
 ],
 [
  "(m = line.match(/^equip ([A-Z][a-z]+) (\\{[^\\s]+\\})/))",
  "(m = line.match(/^[Ee]quip ([A-Z][a-z]+|creature token|planeswalker) (\\{[^\\s]+\\})/))",
  "\"Equip Wizard {1}\" was not offered (the line begins with a capital)"
 ],
 [
  "  // what it will do, and who it will do it to\n  let prog = { T: [], steps: [], manual: [] }, modes = null, pol = 0,",
  "  if (G.rules && opt.alt == null && !altSel && !opt.free && !opt.nocost && v3NoMana(c)) { if (!bot && f0.zone === 'hand' && suspendOf(c)) return typeof v1Suspend === 'function' ? v1Suspend(f0) : setAside(f0, 'suspend'); if (!bot) toast(`${c.name} has no mana cost, so it can't be cast this way`, 3400); return; }\n  // what it will do, and who it will do it to\n  let prog = { T: [], steps: [], manual: [] }, modes = null, pol = 0,",
  "a card without a mana cost (Sol Talisman, Ancestral Vision) was cast from the hand for nothing; now it is suspended"
 ],
 [
  "— its mana cost${can(c.mana) ?",
  "— its mana cost${!v3NoMana(c) && can(c.mana) ?",
  "the same"
 ],
 [
  "        if (w === 'card') for (let i = X.hist.length - 1; i >= lo; i--) { const l = R(X.hist[i]).filter(r => r.zone !== 'battlefield' && r.zone !== 'stack'); if (l.length) return l; }",
  "        if (w === 'card' && X.hist.length > lo + 1) { const h = X.hist[X.hist.length - 1]; if (h.length === 1 && h[0] !== -2 && X.hist.slice(lo, -1).some(q => q.length > 1 && q.includes(h[0]))) return R(h); }      // \"Look at the top seven cards. You may put a creature card from among them onto the battlefield. If that card has mana value 3 or less, …\"\n        if (w === 'card') for (let i = X.hist.length - 1; i >= lo; i--) { const l = R(X.hist[i]).filter(r => r.zone !== 'battlefield' && r.zone !== 'stack'); if (l.length) return l; }",
  "\"that card\" after \"put a creature card from among them onto the battlefield\" was the other cards looked at (Turntimber Symbiosis)"
 ],
 [
  "if (got.length) last = { k: 'perm', uid: got[0].uid, p: c.p, pw: [0, 0] };\n        lastCond = got.length > 0;",
  "if (got.length) last = { k: 'perm', uid: got[0].uid, p: c.p, pw: [0, 0], ...(got.length > 1 ? { uids: got.map(x => x.uid) } : {}) };\n        lastCond = got.length > 0;",
  "\"untap those lands\" after several cards were put onto the battlefield untapped one (Animist's Awakening)"
 ],
 [
  "(c.srcUid != null ? c.srcUid : c.src ? c.src.uid : -1) : c.it, f = findInst(uid);\n        if (!f || (f.zone !== 'graveyard' && f.zone !== 'exile')) {",
  "(c.srcUid != null ? c.srcUid : c.src ? c.src.uid : -1) : c.it, w3 = s.own || s.hand ? null : (WAY || []).filter(e => e.to === 'exile' && !e.token).pop(), uid = w3 ? w3.uid : uid0, f = findInst(uid);\n        if (!f || (f.zone !== 'graveyard' && f.zone !== 'exile')) {",
  "\"Exile target nonland permanent, then return it to the battlefield tapped under its owner's control\" looked for the spell itself (Eldrazi Confluence)"
 ],
 [
  "const uid = s.hand ? (c.it != null ? c.it : last && last.k === 'perm' ? last.uid : -1) : s.own || c.it == null ?",
  "const uid0 = s.hand ? (c.it != null ? c.it : last && last.k === 'perm' ? last.uid : -1) : s.own || c.it == null ?",
  "the same"
 ],
 [
  "else if (s.to === 'ctrl') { if (last) hitP(last.p); }",
  "else if (s.to === 'ctrl') { if (last) hitP(last.p); else if (c.hitP != null && /\\bthat player\\b/i.test(s.text || '')) hitP(c.hitP); }",
  "\"this creature deals 2 damage to that player\" did nothing when the permanent was sacrificed for its ability (Harsh Mentor)"
 ],
 [
  "    const cands = candidates(sp, p, src).filter(c => !out.some(",
  "    const cands = candidates(sp, p, src).filter(c => !(c.k === 'player' && !sp.ox && !i && (sp.adj || []).includes('another') && c.p === (paid && paid.e4c && paid.e4c.hitP != null ? paid.e4c.hitP : paid && paid.e4c && paid.e4c.caster != null ? paid.e4c.caster : p))).filter(c => !out.some(",
  "\"choose another target player\" could be the player it speaks of (The Lord of Pain), or you (Splinter, Aging Champion)"
 ],
 [
  "for (const line of trigLines(x.card)) { const r = (T1.sh ? t1Any : t1Mine)(line); if (r) for (const n of r.l) if ((n.q || []).some(q => q.t === 'first')) s.add(n.ev); }\n    return s;",
  "for (const line0 of trigLines(x.card)) for (const line of [line0, ...(rx('for the first time').test(line0) ? (line0.match(rx('\"[^\"]+\"', 'g')) || []).map(t => t.slice(1, -1)) : [])]) { const r = (T1.sh ? t1Any : t1Mine)(line); if (r) for (const n of r.l) if ((n.q || []).some(q => q.t === 'first')) s.add(n.ev); }\n    return s;",
  "\"… for the first time each turn\" in an ability that is given to creatures was not limited (Danny Pink)"
 ],
 [
  "that much damage (plus|minus) (\\d+|X, where X is (?:~|this creature)['’]s power))",
  "that much damage (plus|minus) (\\d+|X, where X is (?:~|this creature)['’]s power|an amount of damage equal to the number of [a-z]+ counters on (?:~|this [a-z]+)))",
  "\"… that much damage plus an amount of damage equal to the number of fire counters on this enchantment\" was not read (Fated Firepower)"
 ],
 [
  "(/^\\d+$/.test(m[6]) ? +m[6] : Math.max(0, pt(y, i)[0]));",
  "(/^\\d+$/.test(m[6]) ? +m[6] : v3CtrOn(m[6], y) != null ? v3CtrOn(m[6], y) : Math.max(0, pt(y, i)[0]));",
  "the same"
 ],
 [
  "holder = [c.src, live0].find(o => o && Array.isArray(o.heldO) && o.heldO.length), ids = holder ? holder.heldO.slice() : [];\n        for (const o of [c.src, live0]) if (o) delete o.heldO;",
  "holder = [c.src, live0].find(o => o && Array.isArray(o.heldO) && o.heldO.length), holdN = holder ? null : [live0, c.src].find(o => o && Array.isArray(o.oxEx) && o.oxEx.length), ids = holder ? holder.heldO.slice() : holdN ? [...new Set(holdN.oxEx)] : [];\n        for (const o of [c.src, live0]) if (o) { delete o.heldO; if (holdN) delete o.oxEx; }",
  "\"Return the exiled card to its owner's hand\" did not find the card (Ugin's Labyrinth)"
 ],
 [
  "  else if (fromZone !== 'battlefield') {\n    const b0 = x.base || x.card, lay = layoutOf(b0);",
  "  else if (fromZone !== 'battlefield') {\n    if (V3ATK && V3ATK.u === x.uid) { x.atkP = V3ATK.d; x.atkTapped = true; }      // ninjutsu: it enters attacking, and what triggers as it enters sees that (Thousand-Faced Shadow)\n    const b0 = x.base || x.card, lay = layoutOf(b0);",
  "a card put in by ninjutsu was not attacking yet when its \"enters\" abilities looked (Thousand-Faced Shadow: \"if it's attacking\")"
 ],
 [
  "    putOnto(x0, p, true);\n    const cur = findInst(uid);\n    if (cur && cur.zone === 'battlefield') { cur.x.atkP = def;",
  "    V3ATK = { u: uid, d: def }; try { putOnto(x0, p, true); } finally { V3ATK = null; }\n    const cur = findInst(uid);\n    if (cur && cur.zone === 'battlefield') { cur.x.atkP = def;",
  "the same"
 ],
 [
  "if (s.cast) continue; e.x.mp = { p: c.p, k: turnKey(), gy: 1 }; }",
  "if (s.cast) continue; e.x.mp = { p: c.p, k: turnKey(), gy: 1, ...v3Nx(s, c.p) }; }",
  "\"Mill a card. You may play that card this turn.\" with a land was left by hand (Tablet of Discovery)"
 ],
 [
  "async function putOntoA(x, p, tapped, flipped) { if (G.rules && cloneSpecOf(x.card)) await cloneAsk(x, p); if (G.rules) await OX.s3.entAsk(x, p); putOnto(x, p, tapped, flipped); }",
  "async function putOntoA(x, p, tapped, flipped, hosted) { const h3 = G.rules && !hosted && !flipped && x.att == null ? await v3Aura(x, p) : undefined; if (h3 === null) return; if (G.rules && cloneSpecOf(x.card)) await cloneAsk(x, p); if (G.rules) await OX.s3.entAsk(x, p); if (h3 && h3.u != null) x.att = h3.u; putOnto(x, p, tapped, flipped); if (h3) v3AuraOn(x, h3); }",
  "an Aura put onto the battlefield without being cast was attached to nothing (Zur the Enchanter)"
 ],
 [
  "await putOntoA(x, p, !!to.tap, !!to.flip);\n",
  "await putOntoA(x, p, !!to.tap, !!to.flip, true);\n",
  "the same"
 ],
 [
  "? await e4AuraHost(X, x, p) : null; await putOntoA(x, me);",
  "? await e4AuraHost(X, x, p) : null; await putOntoA(x, me, false, false, true);",
  "the same"
 ],
 [
  "  got.forEach((x, i) => {\n    const dest = s.dest === 'split' ?",
  "  for (const [i, x] of got.entries()) {\n    const dest = s.dest === 'split' ?",
  "the same"
 ],
 [
  "    if (dest === 'top') return;\n    if (dest === 'grave') return void moveInst(x.uid, p, 'graveyard');\n    if (dest === 'hand') moveInst(x.uid, p, 'hand'); else putOnto(x, p, dest === 'bf-tapped');\n  });",
  "    if (dest === 'top') continue;\n    if (dest === 'grave') { moveInst(x.uid, p, 'graveyard'); continue; }\n    if (dest === 'hand') moveInst(x.uid, p, 'hand'); else await putOntoA(x, p, dest === 'bf-tapped');\n  }",
  "the same"
 ],
 [
  "  if (zone === 'graveyard' && /\\bLand\\b/.test(type) && G.rules && gyLands(p)) add.push(['▶ Play this land from your graveyard', 'x:play']);",
  "  if (zone === 'graveyard' && /\\bLand\\b/.test(type) && G.rules && gyLands(p)) add.push(['▶ Play this land from your graveyard', 'x:play']);\n  else if (zone === 'graveyard' && /\\bLand\\b/.test(type) && G.rules && x.mp && x.mp.gy && OX.gyMay(x, p)) add.push([OX.gyMayLabel(x, ''), 'x:gymp']);",
  "a land in the graveyard that one permission lets you play had no menu line and no glow (Tablet of Discovery, Wrenn and Realmbreaker)"
 ],
 [
  "(zone === 'graveyard' && gyLands(p)) || (zone === 'library' && topPlay(x, p))) && myMain",
  "(zone === 'graveyard' && (gyLands(p) || (!!x.mp && !!x.mp.gy && OX.gyMay(x, p)))) || (zone === 'library' && topPlay(x, p))) && myMain",
  "the same"
 ],
 [
  "if (land) { if (f.p !== G.active || (G.players[f.p].landsPlayed || 0) >= landLimit(f.p))",
  "if (land) { if (f.p !== G.active || !rx('^main').test(phase()) || stackItems().length || (G.players[f.p].landsPlayed || 0) >= landLimit(f.p))",
  "the same: only in a main phase with an empty stack"
 ],
 [
  "    else if (/^[A-Z][A-Za-z'-]+$/.test(w0)) {                                   // a subtype, maybe in the plural",
  "    else if (/^(?:goaded|suspected|unblocked|blocked|saddled|prepared|exerted)$/.test(w)) return null;      // v3: no kind of creature, though it stands first in the sentence with a capital: the new reader knows these words (Bothersome Quasit, Throatseeker)\n    else if (/^[A-Z][A-Za-z'-]+$/.test(w0)) {                                   // a subtype, maybe in the plural",
  "\"Goaded creatures your opponents control can't block.\" was taken for a kind of creature named Goaded, so the line did nothing (Bothersome Quasit); the same with \"Unblocked\" (Throatseeker)"
 ],
 [
  "|that have different names|each with a different name|",
  "|that (?:each )?have different names|each with a different name|",
  "\"Dragon cards not named ~ that each have different names, reveal them, put them into your hand\" was read as one long name: the cards were found and left in the library (Tiamat)"
 ],
 [
  "[\"not named (.+)$\", m =>",
  "[\"not named ((?:(?!, (?:reveal|put|then|exile|and put|shuffle|tap)\\\\b| that (?:each )?have (?:the same|different) ).)+)$\", m =>",
  "the same: a name does not go on with \", reveal them\""
 ],
 [
  "[\"named ((?:(?! in (?:your|all|their|a|each|any) (?:graveyards?|library|hand)).)+)$\"",
  "[\"named ((?:(?! in (?:your|all|their|a|each|any) (?:graveyards?|library|hand)|, (?:reveal|put|then|exile|and put|shuffle|tap)\\\\b).)+)$\"",
  "the same"
 ],
 [
  "        if (made.length) last = { k: 'perm', uid: made[0].uid, uids: made.map(t => t.uid), p: c.p, pw: [0, 0] };\n        say(`${pl.name} creates ${kN === 1 ? 'a token that\\'s a copy'",
  "        await v3AuraTok(made); if (made.length) last = { k: 'perm', uid: made[0].uid, uids: made.map(t => t.uid), p: c.p, pw: [0, 0] };\n        say(`${pl.name} creates ${kN === 1 ? 'a token that\\'s a copy'",
  "a token that is a copy of an Aura was attached to nothing (Yenna, Redtooth Regent)"
 ],
 [
  "us.push(...m.map(t => t.uid)); say(X, nm(X.by) + ' creates ' + (k === 1 ? 'a token copy'",
  "await v3AuraTok(m); us.push(...m.map(t => t.uid)); say(X, nm(X.by) + ' creates ' + (k === 1 ? 'a token copy'",
  "the same"
 ],
 [
  "const w = X.thatP; X.thatP = t.pl; const k = amount0(part.n); X.thatP = w; return k; });",
  "const w = X.thatP, w3 = X.v3E; X.thatP = t.pl; X.v3E = 1; const k = amount0(part.n); X.thatP = w; X.v3E = w3; return k; });",
  "\"damage to each opponent equal to the number of tapped creatures that opponent controls\": \"that opponent\" was the defending player for everybody (Mjölnir, Storm Hammer)"
 ],
 [
  "if (p.opp && X.c.hitP != null && X.c.hitP !== X.me &&",
  "if (p.opp && !X.v3E && X.c.hitP != null && X.c.hitP !== X.me &&",
  "the same"
 ],
 [
  "      case 'control': for (const f of perms(s)) { const from = f.p; if (from === c.p) continue; say(`${pl.name} gains control of ${f.x.card.name}${s.eot ? ' until end of turn' : ''}`); moveInst(f.x.uid, c.p, 'battlefield'); if (s.eot) f.x.ctrlBack = from; } break;",
  "      case 'control': { const l3 = []; for (const f of perms(s)) { const from = f.p; l3.push(f.x.uid); if (from === c.p) continue; say(`${pl.name} gains control of ${f.x.card.name}${s.eot ? ' until end of turn' : ''}`); moveInst(f.x.uid, c.p, 'battlefield'); if (s.eot) f.x.ctrlBack = from; } if (s.all && l3.length) last = { k: 'perm', uid: l3[0], uids: l3, p: c.p, pw: [0, 0] }; } break;",
  "\"Gain control of all nonland permanents. Untap them. They gain haste\": only the source was untapped and given haste (Dihada, Binder of Wills)"
 ],
 [
  "    const f = selfF(); return f ? [f] : [];\n  };\n  const seats = w => {",
  "    { const u3 = c.it != null ? c.it : c.lk && c.lk.uid != null && !c.lk.self && !c.lk.late ? c.lk.uid : null; if (s.it && (!last || last.k === 'player') && u3 != null && u3 !== c.srcUid && (findInst(u3) || {}).zone !== 'battlefield') return []; }      // v3: \"Whenever a creature an opponent controls dies, exile it\": the creature that died, not this one\n    const f = selfF(); return f ? [f] : [];\n  };\n  const seats = w => {",
  "\"Whenever a creature an opponent controls dies, exile it and put a +1/+1 counter on each Vampire you control\" exiled the source itself (Patron of the Vein)"
 ],
 [
  "oxOut: out, disc: null, hurt: [],",
  "oxOut: out, disc: null, hurt: [], v3roll: X.roll,",
  "the result of the die goes along to the older reader"
 ],
 [
  "if (k.n != null) X.n = k.n; if (k.roll != null) { X.roll = k.roll;",
  "{ const w3 = { mill: 'milled', discard: 'discarded', sac: 'sacrificed' }[n.ev]; if (w3 && us.length) tag(X, w3, us); } if (k.n != null) X.n = k.n; if (k.roll != null) { X.roll = k.roll;",
  "\"whenever one or more nonland cards are milled, … where X is the number of nonland cards milled this way\": what set the ability off is what was milled this way (The Wise Mothman)"
 ],
 [
  "if (o.ty === 'spell' && X.c.spell != null && !(X.it.length && (ref(X.it[0]) || {}).zone === 'stack'))",
  "if ((o.ty === 'spell' || o.ty === 'spell or ability') && X.c.spell != null && !(X.it.length && (ref(X.it[0]) || {}).zone === 'stack'))",
  "\"counter that spell or ability unless its controller pays {1}\": \"that spell or ability\" was the permanent it targets, so nothing was countered and the wrong player was asked (Unsettled Mariner, Frost Titan, Diffusion Sliver)"
 ],
 [
  "trig(f.x, f.p, m[4], { hitP: p });\n    }\n    eachLine((y, q, line) => {                               // \"When enchanted creature becomes",
  "trig(f.x, f.p, m[4], { hitP: p, ...(it ? { spell: it.uid } : {}) });\n    }\n    eachLine((y, q, line) => {                               // \"When enchanted creature becomes",
  "an ability that triggers from being targeted did not know by which spell or ability (Frost Titan)"
 ],
 [
  "if (m && y.att === f.x.uid && kindOK(m[1])) trig(y, q, m[2], { ent: f.x.uid, hitP: p });",
  "if (m && y.att === f.x.uid && kindOK(m[1])) trig(y, q, m[2], { ent: f.x.uid, hitP: p, ...(it ? { spell: it.uid } : {}) });",
  "the same for \"when enchanted creature becomes the target\""
 ],
 [
  "if (fitsPhrase(m[1], m[2], f.x, f.p, y, q)) trig(y, q, m[5], { ent: f.x.uid, hitP: p });",
  "if (fitsPhrase(m[1], m[2], f.x, f.p, y, q)) trig(y, q, m[5], { ent: f.x.uid, hitP: p, ...(it ? { spell: it.uid } : {}) });",
  "the same for \"whenever a creature becomes the target\""
 ],
 [
  "OX.selfGo((co.parts || []).find(q => /^self(?:Hand|Tuck|ExileBf)$/.test(q.k)), uid, x0);",
  "OX.selfGo((co.parts || []).find(q => /^self(?:Hand|Tuck|ExileBf|ExileHand|ExileGy)$/.test(q.k)), uid, x0);",
  "\"Exile this card from your hand: Add {R}\" gave the mana again and again: the card stayed in the hand (Simian Spirit Guide, Elvish Spirit Guide)"
 ],
 [
  "lo = o.q === 'all' ? l.length : 0, hi = o.q === 'all' ? 999 : num(X, o.hi);\n          const got = await ask.objs(X, p === X.by && EXP.r2agent(p) != null ? EXP.r2agent(p) : X.by, uniqN(l, hi), lo, hi, 'search for ' + (hi > 90 ? 'any number: ' : hi > 1 ? 'up to ' + hi + ': ' : '')",
  "hi = o.q === 'all' ? 999 : num(X, o.hi), any3 = o.q === 'choose' && n.z.length === 1 && n.z[0] === 'library' && o.f && !(o.f.mods || []).length && o.f.h && o.f.h.card && (o.f.h.alts || []).every(q => !q.length), lo = o.q === 'all' ? l.length : any3 && o.lo != null ? Math.min(l.length, hi, num(X, o.lo)) : 0;\n          const got = await ask.objs(X, p === X.by && EXP.r2agent(p) != null ? EXP.r2agent(p) : X.by, uniqN(l, hi), lo, hi, 'search for ' + (hi > 90 ? 'any number: ' : hi > 1 ? (lo === hi ? '' : 'up to ') + hi + ': ' : '')",
  "a search for \"two cards\" without a quality has to find that many (rule 701.23d): Final Parting let the player take fewer, and then nothing went to the graveyard"
 ]
];
