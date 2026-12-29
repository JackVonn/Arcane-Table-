module.exports = [
 [
  "const l = MERGE(TIDY(clone(r.l))), T = [];",
  "const l = v1Who(MERGE(TIDY(clone(r.l)))), T = [];",
  "\"If you do, each opponent may …. For each opponent who doesn't, …\" (Braids): the last sentence belongs to the \"if you do\", and it means each one's own answer"
 ],
 [
  "function planPayment0(p, cost) {\n",
  "function planPayment0(p, cost) {\n  if (!cost.v1u && v1UncPay(p, cost)) { const r = planPayment0(p, { ...cost, v1u: 1 }); if (r) return r; }      // Cavern of Souls: the mana that makes the spell uncounterable first\n",
  "the payment is planned with the mana that makes the spell uncounterable first"
 ],
 [
  ".sort((a, b) => a.opts.length - b.opts.length || a.opts[0].o.length - b.opts[0].o.length);\n  const use = [];",
  ".sort((a, b) => (cost.v1u ? v1Unc(b.opts) - v1Unc(a.opts) : 0) || a.opts.length - b.opts.length || a.opts[0].o.length - b.opts[0].o.length);\n  if (cost.v1u) for (const s of sources) if (v1Unc(s.opts)) s.opts.sort((a, b) => v1Unc([b]) - v1Unc([a]));\n  const use = [];",
  "the same"
 ],
 [
  "{0,60}\\benters\\b/i.test(t.replace(/(?:^|",
  "{0,60}\\benters\\b(?! untapped| from a graveyard)/i.test(t.replace(/(?:^|",
  "“Trigger check: … has an enters ability” was said although the game does it (Witch's Cottage)"
 ],
 [
  "    if (a === 'face-up') return !x.faceDown;\n    if (a === 'attacking')",
  "    if (a === 'face-up') return !x.faceDown;\n    if (x.v1lk && a in x.v1lk) return x.v1lk[a];\n    if (a === 'attacking')",
  "…and asked for here"
 ],
 [
  "OX.zoneDone(x.uid); delete x.lkLn;",
  "OX.zoneDone(x.uid); delete x.v1lk; delete x.lkLn;",
  "…and forgotten with the rest"
 ],
 [
  "if (a === 'modified') return Object.values(x.counters || {}).some(v => v > 0) || G.players.some(q => q.z.battlefield.some(z => z.att === x.uid && /\\b(Aura|Equipment)\\b/.test(z.card.type || '')));",
  "if (a === 'modified') return v1Mod(x);",
  "an Aura makes a creature modified only if the creature's own controller controls that Aura (rule 700.9)"
 ],
 [
  "if (a === 'modified') return Object.values(x.lkCtr || x.counters || {}).some(v => v > 0) || G.players.some(pl => pl.z.battlefield.some(y => y.att === x.uid && /\\b(Aura|Equipment)\\b/.test(y.card.type || '')));",
  "if (a === 'modified') return v1Mod(x);",
  "the same in phrases"
 ],
 [
  "case 'modified': v = Object.values(x.counters || {}).some(k => k > 0) || G.players.some(pl => pl.z.battlefield.some(y => y.att === x.uid && rx('\\\\b(?:Aura|Equipment)\\\\b').test(typeOf(y)))); break;",
  "case 'modified': v = v1Mod(x); break;",
  "the same in the new reader"
 ],
 [
  "if (fromZone === 'battlefield') leaveBattlefield(x, toZone === 'battlefield'); else",
  "if (fromZone === 'battlefield') { if (toZone !== 'battlefield') x.v1was = x.v1lk = v1Lk(x, fromP); leaveBattlefield(x, toZone === 'battlefield'); } else if (toZone === 'battlefield' && delete x.v1was && 0); else",
  "\"Whenever an attacking creature dies\" (Kardur, Doomscourge) never triggered: a creature that has left is no longer attacking. What it was as it left is remembered (rule 603.10a)"
 ],
 [
  "(/^return it to the battlefield under your control at the beginning of the next end step/i.test(m[3])",
  "(/^return (?:it|that card) to /i.test(m[3])",
  "\"Whenever an attacking creature you control dies, return that card to its owner's hand\" (Ares, God of War) did not know which card"
 ],
 [
  "{ ctx: { ...(/^exile it\\b/i.test(eq[1]) ? { ent: x.uid }",
  "{ ctx: { ...(/^(?:exile|return) (?:it|that card)\\b/i.test(eq[1]) ? { ent: x.uid }",
  "\"When enchanted creature dies, return that card to its owner's hand\" (Demonic Vigor, Sword of the Realms) did not know which card"
 ],
 [
  "E2Q.aurasOn = X => { const u = X.it[0]; return ",
  "E2Q.aurasOn = X => { const u = X.it[0]; return (G.e1au || []).filter(e => e.t === turnKey() && e.u === u && e.p === X.me).length + ",
  "\"for each Aura you controlled that was attached to it\" was always 0: the Aura loses its creature before it is put into the graveyard (Hateful Eidolon)"
 ],
 [
  "that spell's|the card's|the exiled card's|that land's) owners?$\").test(s)) return { p: 'own' };",
  "that spell's|the card's|that land's) owners?$\").test(s)) return { p: 'own' };\n    if (rx(\"^the exiled cards?'s? owners?$\").test(s)) return { p: 'v1ex' };",
  "\"the exiled card's owner creates …\" went to the player of the permanent that had left, not to the owner of the exiled card (Skyclave Apparition, Severance Priest)"
 ],
 [
  "      case 'own': case 'ownx': l =",
  "      case 'v1ex': l = [...new Set(heldBy(X).map(v => findInst(v).x.owner))]; break;\n      case 'own': case 'ownx': l =",
  "…the owner of the card it holds in exile; none: nobody"
 ],
 [
  "function spellProgOf(x) { const st =",
  "function spellProgOf(x) { const v1e = v1Enc(x); if (v1e) return v1e; const st =",
  "the target of an Aura spell can be chosen anew too: for its copies (Amphibian Downpour) and by \"choose new targets\", which said \"by hand\""
 ],
 [
  "  if (x.e1na) { const e1n = OX.e1Off(x, isMana);",
  "  { const v = v1Abol(x, p); if (v) return v; }\n  if (x.e1na) { const e1n = OX.e1Off(x, isMana);",
  "\"your opponents can't activate abilities of artifacts, creatures, or enchantments\" is also about their mana abilities (Myrel, Grand Abolisher)"
 ],
 [
  "paidBy: plan.use.map(u => u.x.uid) }",
  "paidBy: [...plan.use.map(u => u.x.uid), ...V1BY] }",
  "\"using mana produced by ~\": also when that mana was tapped into the pool first (Tecutlan, Barracks of the Thousand, The Myriad Pools)"
 ],
 [
  "!abOnlyWhy(ab, x, p) && !ab.cost.loyX\n",
  "!abOnlyWhy(ab, x, p)\n",
  "\"−X\" loyalty abilities were not offered on a click: a click on Ugin, the Spirit Dragon used +2 at once, without asking"
 ],
 [
  "  const perms = s => {\n    if (s.all && s.all.ofTg)",
  "  const perms = s => {\n    if (s.all && s.all.mvX && !s.v1mv) { const X = Math.max(0, +amt('x', c) || 0); return perms({ ...s, v1mv: 1 }).filter(f => (s.all.mvX === 'le' ? cmcOf(f.x) <= X : cmcOf(f.x) === X)); }      // \"each … with mana value X or less\"\n    if (s.all && s.all.ofTg)",
  "\"Destroy / exile / return each … with mana value X or less\" took everything, whatever X was (Pernicious Deed, Ugin, Gaze of Granite, Karn's Sylex, Forced March …)"
 ],
 [
  "        if (fs.length) {\n          const what = f => d ?",
  "        if (s.all && fs.length) last = { k: 'perm', uid: fs[0].x.uid, uids: fs.map(f => f.x.uid), p: fs[0].p, pw: pt(fs[0].x, fs[0].p) };      // \"…those creatures\" afterwards\n        if (fs.length) {\n          const what = f => d ?",
  "\"Each creature … loses all abilities. Destroy those creatures.\" destroyed nothing (Day of Black Sun)"
 ],
 [
  "...(rx('^anywhere').test(m[3] || '') ? { nothand: 1 } : {}) });",
  "...(rx('^anywhere').test(m[3] || '') ? { nothand: 1 } : m[3] ? { v1fr: m[3].toLowerCase().replace('your ', '') } : {}) });",
  "\"The first spell you cast from exile each turn\": a spell cast from the hand before it was counted as the first (Wild-Magic Sorcerer)"
 ],
 [
  "!(m.nothand && e.fr === 'hand') && headOK",
  "!(m.nothand && e.fr === 'hand') && !(m.v1fr && e.fr !== m.v1fr) && headOK",
  "…only those from there count"
 ],
 [
  "!rx('\\\\bdefending player\\\\b').test(w.r.eff) ? d.p : a.x.atkP);",
  "!rx('\\\\b(?:defending|(?:the|that) attacking) player\\\\b').test(w.r.eff) ? d.p : a.x.atkP);",
  "\"Whenever a player attacks one of your opponents, … that attacking player … that opponent\": \"that opponent\" was the attacker (Breena, Combat Calligrapher, Ellie)"
 ],
 [
  "    if (alts.must) altSel = alts[0];",
  "    if (alts.must || (alts.length === 1 && v1NoCost(f0, opt))) altSel = alts[0];",
  "A card without a mana cost could be cast from the hand for nothing (Ancestral Vision, Lotus Bloom, Living End, Profane Tutor …): only its other costs count, and a click offers to suspend it"
 ],
 [
  "  // what it will do, and who it will do it to\n  let prog = ",
  "  if (!altSel && v1NoCost(f0, opt)) return v1Suspend(f0);\n  // what it will do, and who it will do it to\n  let prog = ",
  "…refused, or suspended"
 ],
 [
  "  if (!c.mana) return false;\n  if (castLock(p, c, zone)) return false; const fast",
  "  if (!c.mana) return v1Glow(x, p, zone, myMain);\n  if (castLock(p, c, zone)) return false; const fast",
  "…it glows when it can be suspended or cast in another way"
 ],
 [
  "    // its companion: {3} puts it into the hand (once per game)",
  "    { const y = pl.z.hand.find(y => !botSkip.has(y.uid) && v1Glow(y, p, 'hand', true) && suspendOf(y.card)); if (y) { botSkip.add(y.uid); return setAside(findInst(y.uid), 'suspend'); } }\n    { const y = v1BotPrep(p, pl); if (y) { botSkip.add(y.uid); return castPrepared(findInst(y.uid)); } }\n    // its companion: {3} puts it into the hand (once per game)",
  "Bots suspend a card that has no mana cost; and they cast the copy a prepared creature offers"
 ],
 [
  "  if (KW_NO_GAME.test(line)) return true;",
  "  if (KW_NO_GAME.test(line)) return true;\n  if (/^you may cast this spell as though it had flash if it targets an? [a-z ]+\\.?$/i.test(line)) return true;      // OX.e1Flash\n  if (/^as long as you've discarded a card this turn, you may pay (?:\\{[^}]+\\})+ to cast this spell\\.?$/i.test(line)) return true;      // altCosts",
  "Timely Ward: \"flash if it targets a commander\" was done and still announced as \"Not done by the game\""
 ],
 [
  "  if ((m = own.match(/(?:^|\\n)evoke ((?:\\{[^}]+\\})+)/i))) out.push(",
  "  if ((m = own.match(/(?:^|\\n)as long as (you've discarded a card this turn), you may pay ((?:\\{[^}]+\\})+) to cast this spell/i)) && (pl.e4Disc || {}).k === turnKey()) out.push({ mana: m[2], kind: 'own', label: `${m[2]} — ${m[1]}` });      // Asmoranomardicadaistinaculdacar\n  if ((m = own.match(/(?:^|\\n)evoke ((?:\\{[^}]+\\})+)/i))) out.push(",
  "\"As long as you've discarded a card this turn, you may pay {B/R} to cast this spell\" was not done"
 ],
 [
  "|| v0, w = m[4].trim(), neg = m[2] ? 1 : 0;",
  "|| v0, w = m[4].trim(), neg = m[2] ? 1 : 0, v1m = m[1].toLowerCase() === 'you' && ['sacrificed', 'discarded', 'milled'].includes(v) ? { mine: 1 } : {};",
  "\"Each player sacrifices a creature. If you sacrificed a creature this way\": true as soon as anybody did (Rise of the Witch-king, Deadly Brew, Garruk, Veiled Butcher)"
 ],
 [
  "return { c: 'way', v, f: null, op: '>=', n: 1, not: neg };",
  "return { c: 'way', v, f: null, op: '>=', n: 1, not: neg, ...v1m };",
  "…"
 ],
 [
  "return { c: 'way', v, f, op: c.op, n: c.n, not: neg, ...(rx(",
  "return { c: 'way', v, f, op: c.op, n: c.n, not: neg, ...v1m, ...(rx(",
  "…"
 ],
 [
  "wayL(X, c.v).filter(u => !c.oth || u !== X.src)",
  "wayL(X, c.v).filter(u => (!c.oth || u !== X.src) && (!c.mine || !X.snap[u] || X.snap[u].p === X.by))",
  "…only what you sacrificed / discarded / milled"
 ],
 [
  "if (o.other) l = l.filter(r => r.uid !== X.src && !X.itOther);",
  "if (o.other) l = l.filter(r => r.uid !== X.src && !X.itOther && !(o.f.z === 'graveyard' && wayL(X, 'sacrificed').includes(r.uid)));",
  "\"You may return another permanent card from your graveyard\": the one just sacrificed was offered (Rise of the Witch-king, Deadly Brew)"
 ],
 [
  "r.x.oxW = [...(r.x.oxW || []), { src: X.src, d, a: m[0], b: m[1] }];",
  "r.x.oxW = [...(r.x.oxW || []), { src: X.src, d, a: m[0], b: m[1], ...(ab.length ? { ab } : {}) }];",
  "An ability given \"for as long as you control ~\" (\"can't block for as long as …\") stayed for good (There and Back Again)"
 ],
 [
  "if (!x.bonP[0] && !x.bonP[1]) delete x.bonP; } if (keep.length) x.oxW = keep;",
  "if (!x.bonP[0] && !x.bonP[1]) delete x.bonP; } for (const e of gone) if (e.ab && x.abP) { for (const t of e.ab) { const i = x.abP.indexOf(t); if (i >= 0) x.abP = x.abP.filter((q, k) => k !== i); } if (!x.abP.length) delete x.abP; bandSync(x); G.seq++; } if (keep.length) x.oxW = keep;",
  "…it ends with the rest"
 ],
 [
  "    X.did = r.out.gate !== undefined ? !!r.out.gate : true;\n  };",
  "    X.did = r.out.gate !== undefined ? !!r.out.gate : !(prog.steps.length === 1 && ['edict', 'discard'].includes(op) && !r.way.length);\n  };",
  "\"Sacrifice an artifact. If you do, …\" / \"Discard a card. If you do, …\": the second half was done although there was nothing to sacrifice or discard (Daretti, Scrap Savant)"
 ],
 [
  "i && /^(gains|loses|draws|discards|mills|creates|puts|sacrifices|exiles|reveals|shuffles) /i.test(pt)",
  "i && /^(gets|gains|loses|draws|discards|mills|creates|puts|sacrifices|exiles|reveals|shuffles) /i.test(pt)",
  "\"Each opponent sacrifices a creature … and gets a poison counter\" / \"Target player draws three cards, loses 3 life, and gets three poison counters\": the caster got the poison (Vraska's Fall, Caress of Phyrexia)"
 ],
 [
  "moveInst(f.x.uid, o, 'library', s.bottom ? 'bottom' : 'top'); if (s.shuf) shuffle(G.players[o].z.library); break; }\n        }",
  "moveInst(f.x.uid, o, 'library', s.bottom || s.nth ? 'bottom' : 'top'); if (s.nth) nthFromTop(f.x.uid, o, s.nth); if (s.shuf) shuffle(G.players[o].z.library); break; }\n        }",
  "\"Put it into its owner's library third from the top\", said of the card itself, put it on top (the God-Eternals, Enigma Sphinx, Bookwurm)"
 ],
 [
  "ctx: d.e4 ? { ent: x.uid } : {}, kind: 'trig' });\n  }",
  "ctx: d.e4 || /^return (?:it|that card) to /i.test(d.text) ? { ent: x.uid } : {}, kind: 'trig' });\n  }",
  "\"When that creature dies this turn, return that card to its owner's hand\" returned nothing (Together Forever)"
 ],
 [
  "ks = [].concat(MATCH[ev](w, n, d) || []).filter(k => k && t1Quals(w, n, d, k));",
  "ks = [].concat(MATCH[ev](w, n, d) || []).filter(k => k && t1Quals(w, n, d, k)).map(k => (k.us && k.us.length && rx('\\\\b(?:opponent|player) owns\\\\b').test(w.r.head || '') && ref(k.us[0]) ? { ...k, p: ref(k.us[0]).x.owner } : k));",
  "\"Whenever a permanent an opponent owns enters under your control, they lose life …\": \"they\" is its owner (Brainstealer Dragon)"
 ],
 [
  "  const pays = [];                                             // what else is paid, once the mana is\n",
  "  const pays = [];                                             // what else is paid, once the mana is\n  if (G.rules && !bot && !cf.bought && await v1Buyback(c, f0, pays, cf) === false) return;\n",
  "\"Buyback—Sacrifice a land\", \"Buyback—Discard two cards\", \"Buyback—Pay 4 life\" were never offered (Constant Mists, Forbid, Slaughter …)"
 ],
 [
  "{ const m0 = A.may; A.may = async (X, n) => { const s = n.s; if (s && s.a === 'seq' && s.l.length > 1 && s.l[0].a === 'cast' && s.l[0].dur && s.l.slice(1).every(q => q.a === 'anymana')",
  "{ const m0 = A.may; A.may = async (X, n) => { const s = n.s; if (s && s.a === 'anymana' && !n.then && !n.els) return doit(X, s); if (s && s.a === 'seq' && s.l.length > 1 && s.l[0].a === 'cast' && s.l[0].dur && s.l.slice(1).every(q => q.a === 'anymana' || (q.a === 'may' && q.s.a === 'anymana'))",
  "\"You may play that card for as long as it remains exiled, and you may spend mana as though …\" is a permission, not two questions (Cunning Rhetoric, Covetous Urge, Author of Shadows …)"
 ],
 [
  "if (n == null) n = countEach(g.each, y, x, yp); if (n == null) n = countPhrase(g.each, yp, y);",
  "const y0 = g.group && x !== y && /^other /i.test(g.each) ? x : y; if (n == null) n = countEach(g.each, y0, x, yp); if (n == null) n = countPhrase(g.each, yp, y0);",
  "\"Each legendary creature you control gets +1/+1 for each other legendary creature you control\" counted the creature itself (Heroes' Podium)"
 ],
 [
  "if (re.test(l)) return l.replace(re, '~'); } return l; };",
  "if (re.test(l)) return v1Nick(l.replace(re, '~'), short); } return v1Nick(l, short); };",
  "a legend named \"X the Y\" / \"X of Y\" that its text calls X: \"Return Arcanis to its owner's hand\" returned the Changelings, \"Destroy all creatures except for Mageta\" destroyed Mageta, \"Regenerate Rhys\" …"
 ],
 [
  "|| r === 'its controller' || r === 'that player') return one({ op: 'damage', n: m[1], to: 'ctrl' });",
  "|| r === 'its controller' || r === 'that player') return one({ op: 'damage', n: m[1], to: 'ctrl', ...(r === 'that player' ? { v1p: 1 } : {}) });",
  "\"Whenever a Dragon you control becomes the target of a spell or ability an opponent controls, … deals 3 damage to that player\" hit the Dragon's controller (Thunderbreak Regent)"
 ],
 [
  "else if (s.to === 'ctrl') { if (last) hitP(last.p); else if",
  "else if (s.to === 'ctrl') { if (s.v1p && c.hitP != null && G.players[c.hitP] && !(last && last.k === 'player')) hitP(c.hitP); else if (last) hitP(last.p); else if",
  "“that player” is the player the trigger speaks of, not whoever controls the thing named last"
 ],
 [
  "/^return (?:this card|~) from your graveyard to /i.test(effect) ? 'graveyard' : 'battlefield';",
  "/^return (?:this card|~) from your graveyard to /i.test(effect) ? 'graveyard' : /^put ~ onto the battlefield from the command zone\\b/i.test(effect) ? 'command' : 'battlefield';",
  "\"{1}{G}{W}{U}: Put Derevi onto the battlefield from the command zone\" was offered on the battlefield only"
 ],
 [
  "one = !n.by && k.u != null;\n",
  "one = !n.by && k.u != null && !(n.o && t1N(n.o));\n",
  "\"Whenever one or more land cards are put into your graveyard for the first time each turn\" triggered every time (Crawling Sensation)"
 ],
 [
  "library(?: face down)?\\. (?:you",
  "library\\. (?:you",
  "\"exile … face down. You may look at and play those cards\" exiled them face up, for everybody to see (Expensive Taste): left to the new reader now"
 ],
 [
  "if (q.k === 'adj') switch (q.v) {",
  "const v1w = bf ? null : x.v1lk || (X.c && X.c.lk && X.c.lk.uid === r.uid && X.c.lk.v1) || (r.past && x.v1was) || null; if (q.k === 'adj' && v1w && q.v in v1w) v = v1w[q.v]; else if (q.k === 'adj') switch (q.v) {",
  "\"if it was attacking / blocking / tapped\" of a creature that has died or left was never true (Garna)"
 ],
 [
  "LEAVING = { uid: x.uid, p, pt",
  "LEAVING = { uid: x.uid, v1: x.v1lk, p, pt",
  "the same for tokens: what a creature was as it left stays with the ability"
 ],
 [
  "...(k.late ? { late: true } : {}),",
  "...(k.late ? { late: true } : {}), ...(k.v1 && typeof k.v1 === 'object' ? { v1: Object.fromEntries(Object.entries(k.v1).slice(0, 12).map(([w, v]) => [w, !!v])) } : {}),",
  "the same: kept when the ability resolves"
 ],
 [
  "text = r2q(text);\n  text = s3Rows(text);",
  "text = r2q(text);\n  text = s3Rows(v1Quote(text));",
  "an ability in an ability: … token with flying and '{R}: …' (Nesting Dragon, Reef Worm)"
 ],
 [
  "(Array.isArray(x.imprint) || /you may exile",
  "(Array.isArray(x.imprint) || /exiled cards' colors/i.test(x.card.text || '') || /you may exile",
  "\"one mana of any of the exiled cards' colors\" gave all five colours (Pit of Offerings)"
 ],
 [
  "for (const u of Array.isArray(x.imprint) ? x.imprint : []) {",
  "for (const u of Array.isArray(x.imprint) ? x.imprint : x.oxEx || []) {",
  "the same: the cards it exiled"
 ],
 [
  "function makeTok(p, card, n, tapped) {\n",
  "function makeTok(p, card, n, tapped) {\n  if (/'/.test(card.text || '')) card = { ...card, text: card.text.split('\\n').map(l => v1Quote(l, 1)).join('\\n') };\n",
  "\"this token\" in an ability in an ability took the name of the token that made it (Dragon Egg)"
 ],
 [
  "trig(y, q, m[3], { ent: x.uid, cnt: n });",
  "for (let i = v1Each(line, n); i > 0; i--) trig(y, q, m[3], { ent: x.uid, cnt: n });",
  "\"Whenever a -1/-1 (or +1/+1) counter is put on …\" triggers once for each counter, not once for all (Flourishing Defenses, Fathom Mage, Bloodcrazed Hoplite)"
 ],
 [
  "line.match(TRIG.ctrSelf); if (m) trig(x, p, sub(m[1])); }",
  "line.match(TRIG.ctrSelf); if (m) for (let i = v1Each(line, n); i > 0; i--) trig(x, p, sub(m[1])); }",
  "\"Whenever a -1/-1 (or +1/+1) counter is put on …\" triggers once for each counter, not once for all (Flourishing Defenses, Fathom Mage, Bloodcrazed Hoplite)"
 ],
 [
  "trig(y, q, sub(m[3]), { ent: x.uid });",
  "for (let i = v1Each(line, n); i > 0; i--) trig(y, q, sub(m[3]), { ent: x.uid });",
  "\"Whenever a -1/-1 (or +1/+1) counter is put on …\" triggers once for each counter, not once for all (Flourishing Defenses, Fathom Mage, Bloodcrazed Hoplite)"
 ],
 [
  "p.if.c === 'way' && X.didP && !p.if.f) return l.filter(i => X.didP.includes(i));",
  "p.if.c === 'way' && X.didP && !p.if.f) return l.filter(i => X.didP.includes(i)); if (p.if && !p.if.f && (p.if.c === 'did' ? X.didP : p.if.c === 'didnt' && X.didntP)) return l.filter(i => (p.if.c === 'did' ? X.didP : X.didntP).includes(i));",
  "\"each player may … Each opponent who does can't attack you\" held for every opponent once one of them had said yes (The Second Doctor)"
 ],
 [
  "case 'eng': return amountOf(q.t, X.me, X.c.src, lastFor(X)) || 0;",
  "case 'eng': return v1Gone(q.t, X) ?? (amountOf(q.t, X.me, X.c.src, lastFor(X)) || 0);",
  "the counters on something that has left the battlefield (\"When this land is put into a graveyard, for each hatchling counter on it, create …\") were counted after they were gone"
 ],
 [
  "if (zone === 'graveyard' && flashbackCost(c)) add.push(",
  "if (zone === 'graveyard') v1Dredge(add, f, c); if (zone === 'graveyard' && flashbackCost(c)) add.push(",
  "a land with dredge was never offered: the menu line stood among those for spells (Dakmor Salvage; the lands of The Necrobloom)"
 ],
 [
  "case 'is': { const l = refsOf(X, c.o); const past = c.o.q !== 'self'; return inv(",
  "case 'is': { const l = refsOf(X, c.o); const past = c.o.q !== 'self', v1s = v1Spell(c.t); if (v1s && l.length && l.every(r => r.zone !== 'stack')) return inv(c.o.q === 'those' ? l.every(r => modOK(X, v1s, { ...r, past })) : l.some(r => modOK(X, v1s, { ...r, past }))); return inv(",
  "\"you may cast it if it's a creature spell\" was asked of the card in exile, which is no spell yet: nothing could ever be cast (Vivien, Champion of the Wilds; Nivix, Aerie of the Firemind)"
 ],
 [
  "async if(X, n) { if (n.post || (n.alt && n.els))",
  "async if(X, n) { if (v1Later(n)) { X.granted = []; await doit(X, n.s); for (const u of X.granted || []) { const f = findInst(u); if (f && f.x.mp) f.x.mp = { ...f.x.mp, e1if: 'v1' + JSON.stringify(n.c) }; } G.seq++; return; } if (n.post || (n.alt && n.els))",
  "\"for as long as that card remains exiled, you may play it if you control a Kavu\": the \"if\" was asked once, as the card was exiled, and never again (Possibility Technician, Flameshape)"
 ],
 [
  "if (w === 'my') return p === G.active; return false; };",
  "if (w === 'my') return p === G.active; if (String(w).slice(0, 2) === 'v1') return cond(newX({ p, src: null, srcUid: -1, name: '', x: 0, tg: [] }, { T: [] }), JSON.parse(String(w).slice(2))); return false; };",
  "the same"
 ],
 [
  "const c0 = y.ovS && y.ovS.includes('\"tg\":1') ? bandCardNow(y, 'plain') : y.card",
  "const c0 = y.ovS && (y.ovS.includes('\"tg\":1') || (!y.v1not && y.ovS.includes('\"subSet\":\"land\"'))) ? bandCardNow(y, 'plain') : y.card",
  "\"This land is the chosen type.\" took itself away: a land of a set basic type loses its text, and with it the line that set the type; so the type came and went with every look at the table (Multiversal Passage)"
 ],
 [
  "const l = [], gs = [], left = src.filter(e => (e.k === 's' ? e.y === x",
  "delete x.v1not; const l = [], gs = [], left = src.filter(e => (e.k === 's' ? e.y === x",
  "\"This land is the chosen type.\" took itself away: a land of a set basic type loses its text, and with it the line that set the type; so the type came and went with every look at the table (Multiversal Passage)"
 ],
 [
  "const rs = (e.g.be || []).map(d => s1Rec(d, e.y, e.q, x)).filter(Boolean); if (!rs.length) continue;",
  "const rs = (e.g.be || []).map(d => s1Rec(d, e.y, e.q, x)).filter(Boolean); if (!rs.length) continue; if (e.k !== 's' && rs.some(r => r.subSet)) x.v1not = 1;      // its type is set by something else (Blood Moon): then its own line is really gone",
  "\"This land is the chosen type.\" took itself away: a land of a set basic type loses its text, and with it the line that set the type; so the type came and went with every look at the table (Multiversal Passage)"
 ]
];
