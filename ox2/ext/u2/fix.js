module.exports = [
 [
  "if (n.nth) { if (n.yt && G.active !== p) return false; if (T().cast.filter(c => c.p === p && (",
  "if (n.kick && !(S2.now && S2.now.kicked)) return false; if (n.nth) { if (n.yt && G.active !== p) return false; if (T().cast.filter(c => c.p === p && (!n.kick || c.kick) && (",
  "Vine Gecko: the first kicked spell"
 ],
 [
  "alt: cf.alt || '', ...(g.x.faceDown",
  "alt: cf.alt || '', ...(g.x.kicked ? { kick: 1 } : {}), ...(g.x.faceDown",
  "kicked spells are noted as such"
 ],
 [
  "      if (planPayment(f0.p, both)) {",
  "      if (u2KickPlan(f0, both, opt)) {",
  "a kicker can be paid when the spell costs less"
 ],
 [
  "kick: true } };\n    if (/(?:^|\\n)multikicker /i",
  "kick: true } }; both.u2k = [f0, opt];\n    if (/(?:^|\\n)multikicker /i",
  "the kicker is judged with reductions, taxes and mana of any color (planPayment, wrapped in page.js)"
 ],
 [
  "if (planPayment(f0.p, b2) && await",
  "if (u2KickPlan(f0, b2, opt) && await",
  "the same"
 ],
 [
  "plans.find(q => planPayment(f0.p, q))",
  "plans.find(q => u2KickPlan(f0, q, opt))",
  "the same"
 ],
 [
  "alt: (c.mana || '').split(' // ')[0] + flashFee(c) };",
  "alt: (c.mana || '').split(' // ')[0] + flashFee(c), u2fee: 1 };",
  "flash for {2} more: taxes and reductions still count"
 ],
 [
  "  if (opt.alt == null || opt.fb || opt.free || opt.kw || opt.nocost) {   //",
  "  if (opt.alt == null || opt.fb || opt.free || opt.kw || opt.nocost || opt.u2fee) {   //",
  "the same"
 ],
 [
  "  const teamAsk = async () => {",
  "  if (G.rules && !altSel && opt.alt == null && !opt.free && OX.u2.noCost(c, f0.x)) { if (!bot) toast(`${c.name} has no mana cost, so it can't be cast this way`, 3400); return; }\n  const teamAsk = async () => {",
  "a card without a mana cost can't be cast for nothing"
 ],
 [
  "  if (tax) { cost.generic += tax; note += ` + ${tax} commander tax`; }",
  "  if (tax && G.rules && OX.u2.tax(c)) { const n = tax / 2 * OX.u2.tax(c); if (pl0.life < n || OX.payWhy(f.p, { life: n })) { if (!bot) toast(`${c.name} can't be cast: you can't pay ${n} life`, 3400); return; } note += ` + ${n} life instead of commander tax`; pays.push(() => { pl0.life -= n; oxEv('paylife', { p: f.p, n }); log(`${name} pays ${n} life for ${c.name} (life → ${pl0.life})`, 't'); }); }\n  else if (tax) { cost.generic += tax; note += ` + ${tax} commander tax`; }",
  "Liesa"
 ],
 [
  "  if (zone === 'command') cost.generic += 2 *",
  "  if (zone === 'command' && !(G && G.rules && OX.u2.tax(c))) cost.generic += 2 *",
  "Liesa"
 ],
 [
  "const n = S2.cost1(s.replace(rx('\\\\.$'), '')); if (n) l.push(...[].concat(n).filter(q => q.self)); }",
  "const cp = s.match(rx(\"^this effect can't reduce the amount of mana this spell costs by more than \\\\{(\\\\d+)\\\\}\")); if (cp && l.length) l[l.length - 1] = { ...l[l.length - 1], max: +cp[1] }; const n = S2.cost1(s.replace(rx('\\\\.$'), '')); if (n) l.push(...[].concat(n).filter(q => q.self)); }",
  "Valiant Changeling: at most {5} less"
 ],
 [
  "g = (n.g || 0) * times + (n.x ? Math.max(0, num(X, n.xq)) : 0), cols",
  "g = Math.min(n.max != null ? n.max : Infinity, (n.g || 0) * times + (n.x ? Math.max(0, num(X, n.xq)) : 0)), cols",
  "the same"
 ],
 [
  "if (n.ab && !(ab && ab.x.uid === e.x.uid)) continue; rules.push(n); }",
  "if (n.ab && !(ab && ab.x.uid === e.x.uid)) continue; if (n.nown && !EXP.u2.notMine(p, card, ab)) continue; rules.push(n); }",
  "Nathan Drake"
 ],
 [
  "const land = isLandC(x), want = land ? n.land : n.cast; if (!want",
  "const land = isLandC(x), want = land ? n.land : n.cast; if (n.by && x.s3By !== p) return ''; if (!want",
  "Shared Fate: the cards that player exiled"
 ],
 [
  "    EXP.s2use(use);\n",
  "    EXP.s2use(use); if (n.then) pushAbility(e.x, p, n.then, { kind: 'trig', ctx: {} });\n",
  "The Fourth Doctor"
 ],
 [
  "    if (w.kind === 'land') { const why = EXP.landWhy(w.x, p, w.z); if (why) { if (!pl.bot) toast(why, 3400); return false; } }",
  "    if (w.n.u2) return EXP.u2.way(w, p);\n    if (w.kind === 'land') { const why = EXP.landWhy(w.x, p, w.z); if (why) { if (!pl.bot) toast(why, 3400); return false; } }",
  "sneak from the graveyard, plot from the library, beam me up"
 ],
 [
  "    const x = w.x, c = x.card, pl = G.players[p], myMain = p === G.active && rx('^main')",
  "    if (w.n.u2) return EXP.u2.can(w, p);\n    const x = w.x, c = x.card, pl = G.players[p], myMain = p === G.active && rx('^main')",
  "the same"
 ],
 [
  "const wayLabel = (w, p) => { const c = wayCost(w, p),",
  "const wayLabel = (w, p) => { if (w.n.u2) return EXP.u2.label(w, p) + ' (' + byOf(w) + ')'; const c = wayCost(w, p),",
  "the same"
 ],
 [
  "if (botSkip.has(w.uid)) return false; const n = w.n; if (n.co ||",
  "if (botSkip.has(w.uid)) return false; const n = w.n; if (n.u2 || n.co ||",
  "the same"
 ],
 [
  "  if (f.zone !== 'hand' || !G.rules) return;\n  const myTurn",
  "  if ((f.zone !== 'hand' && !(kind === 'plot' && G.rules && OX.u2.plotMana(f))) || !G.rules) return;\n  const myTurn",
  "Fblthp: plot from the top of the library"
 ],
 [
  "mana = OX.wordCost(kwCost(c, 'plot'), 'plot', p, c);",
  "mana = OX.wordCost(OX.u2.plotMana(f) || kwCost(c, 'plot'), 'plot', p, c);",
  "the same"
 ],
 [
  "      const opts = pl0.z.battlefield.filter(y => isCreature(y));\n      if (!opts.length) { toast(`${c.name}: you have no creature to return",
  "      const opts = pl0.z.battlefield.filter(y => isCreature(y) && !(G.rules && OX.u2.noBeam(y, opt)));\n      if (!opts.length) { toast(`${c.name}: you have no creature to return",
  "Scotty, Marooned"
 ],
 [
  "if (G.rules && !bot && cost.generic > 0 && hasKwLine(c, 'assist')) {",
  "if (G.rules && !bot && cost.generic > 0 && (hasKwLine(c, 'assist') || OX.u2.assist(f.p))) {",
  "Yume"
 ],
 [
  "|| 'mana from the pool'; cost.generic -= v; note += ` − ${v} paid by",
  "|| 'mana from the pool'; cost.generic -= v; cf.u2as = +o; note += ` − ${v} paid by",
  "Yume: who paid"
 ],
 [
  "  if (hit && (pl.bot || (canControl(q)",
  "  if (G.rules) await OX.u2.casc(q, seen);\n  if (hit && (pl.bot || (canControl(q)",
  "Averna"
 ],
 [
  "x.exh['a' + strHash(ab.label)]) return 'That ability can be used only once (exhaust)",
  "x.exh['a' + strHash(ab.label)] && !OX.u2.refuel(q, ab, x)) return 'That ability can be used only once (exhaust)",
  "Elvish Refueler"
 ],
 [
  "    return null;\n  };\n  const s1Combat = (p, st) => {",
  "    if (rx('^taps? an untapped creature (?:you|they) control not declared as an attacking or blocking creature this combat$').test(t)) return { tap: 1 };\n    if ((m = t.match(rx('^pays? (\\\\d+) life(?: for each blocking creature they control)?$')))) return { life: +m[1] };\n    return null;\n  };\n  const s1Combat = (p, st) => {",
  "Hollow Warrior, Heat Wave: other things to pay for an attack or a block"
 ],
 [
  "    if ((m = p.match(rx(\"^can't be blocked unless defending player pays",
  "    if ((m = p.match(rx(\"^can't block (.+?) unless (?:its controller|their controller|you) (.+)$\"))) && (f = s1Fee(m[2]))) { const g = G1('all ' + m[1]); return g ? [{ k: 'feeBlk', fee: f, of: g }] : null; }\n    if ((m = p.match(rx(\"^can't be blocked unless defending player pays",
  "Hipparion, Heat Wave: only some attackers have to be paid for"
 ],
 [
  "EXP.s1fee = async (x, p, kind, what) => {",
  "EXP.s1fee = async (x, p, kind, what, a, ap) => {",
  "the same"
 ],
 [
  "      const f = r.fee, nm = r.y.card.name; if (f.sac || f.ret) {",
  "      if (a && !EXP.s1of(r, a, ap)) continue; if (r.fee.tap || r.fee.life) { if (!(await EXP.u2.fee(x, p, r, what))) return false; continue; }\n      const f = r.fee, nm = r.y.card.name; if (f.sac || f.ret) {",
  "the same"
 ],
 [
  "if (!(await EXP.s1fee(b, bp, 'feeBlk', 'block'))) return false; const p2 =",
  "if (!(await EXP.s1fee(b, bp, 'feeBlk', 'block', a, ap))) return false; const p2 =",
  "the same"
 ],
 [
  "else if (!(await EXP.s1fee(b, bp, 'feeBlk', 'block'))) return false; b.feeOK",
  "else if (!(await EXP.s1fee(b, bp, 'feeBlk', 'block', a, ap))) return false; b.feeOK",
  "the same"
 ],
 [
  "    if ((ask.length || OX.s3.bandAsks().length) && !busyHere(assigning)) {",
  "    if ((ask.length || OX.s3.bandAsks().length || OX.u2.cbAsks().length) && !busyHere(assigning)) {",
  "Cunning Giant, Butcher Orgg: their player is asked"
 ],
 [
  "        let rem = strikeOf(a.x, a.p);\n        if (rem && (!blocked",
  "        let rem = strikeOf(a.x, a.p);\n        { const u2 = rem ? OX.u2.div(a, rem, face) : null; if (u2) { ev.push(...u2); rem = 0; } }\n        if (rem && (!blocked",
  "the same"
 ],
 [
  "    if (G.rules) OX.e2cmb(ev);",
  "    if (G.rules) { OX.e2cmb(ev); OX.u2.cmb(ev); }",
  "Cover of Winter"
 ],
 [
  "const readyCreatures = i => G.players[i].z.battlefield.filter(y => isCreature(y) && !y.tapped);",
  "const readyCreatures = i => G.players[i].z.battlefield.filter(y => isCreature(y) && (!y.tapped || OX.u2.canBlk(y, i)));",
  "Masako: tapped creatures may block"
 ],
 [
  "  if (x.tapped) return toast(`${x.card.name} is tapped and can't block`);",
  "  if (!OX.u2.canBlk(x, p)) return toast(`${x.card.name} is tapped and can't block`);",
  "the same"
 ],
 [
  "  const able = (b, d, a) => isCreature(b) && !b.tapped && !cantBlock(b, d, a.x, a.p) && !OX.s1blkNeeds",
  "  const able = (b, d, a) => isCreature(b) && OX.u2.canBlk(b, d) && !cantBlock(b, d, a.x, a.p) && !OX.s1blkNeeds",
  "the same"
 ],
 [
  "      if (!isCreature(b) || b.tapped || !(b.mustBlkT === turnKey()",
  "      if (!isCreature(b) || !OX.u2.canBlk(b, d) || !(b.mustBlkT === turnKey()",
  "the same"
 ],
 [
  "const mustBeBlockedOn = (a, ap) => a.mbbT === turnKey() ||",
  "const mustBeBlockedOn = (a, ap) => a.mbbT === turnKey() || OX.u2.two(a) ||",
  "Gorm"
 ],
 [
  "must be blocked if able (${b.card.name} can block it)`;\n    }",
  "must be blocked if able (${b.card.name} can block it)`;\n    }\n    { const w = OX.u2.twoMiss(a, able); if (w) return w; }",
  "Gorm: two blockers if able"
 ],
 [
  "      if (pick) assign(pick.b, a);\n    }\n    OX.e3BotBlk(d);",
  "      if (pick) assign(pick.b, a);\n      if (pick && OX.u2.two(a.x)) { const c2 = can.find(c => c !== pick); if (c2) assign(c2.b, a); }\n    }\n    OX.e3BotBlk(d);",
  "Gorm: a bot blocks with two"
 ],
 [
  "    const w = G.e3Bl; if (!w || w.k !== turnKey()",
  "    const w = G.e3Bl && G.e3Bl.k === turnKey() ? G.e3Bl : EXP.u2.plans(); if (!w || w.k !== turnKey()",
  "Invasion Plans"
 ],
 [
  "    if (!human(w.p)) { done(); return true; }\n    e3Busy++;",
  "    if (!human(w.p)) { if (w.must) EXP.u2.botPlan(w, defs); done(); return true; }\n    e3Busy++;",
  "the same"
 ],
 [
  "a.x.atkP === d && !cantBlock(b, d, a.x, a.p)); if (!l.length) continue; const i = await ask.option(X, w.p, 'what does '",
  "a.x.atkP === d && !cantBlock(b, d, a.x, a.p) && !(w.must && EXP.s1blkNeeds(b, d, a.x, a.p))); if (!l.length) continue; const u2no = w.must && EXP.u2.mustBlk(b, d) ? 1 : 0, i = u2no + await ask.option(X, w.p, 'what does '",
  "the same"
 ],
 [
  "') block?', ['nothing', ...l.map(",
  "') block?', [...(u2no ? [] : ['nothing']), ...l.map(",
  "the same"
 ],
 [
  "!at.some(a => s3Band(a.x, a.p) && at.some(b => b !== a",
  "!at.some(a => (s3Band(a.x, a.p) || EXP.u2.bwo(a.x)) && at.some(b => b !== a",
  "bands with other legendary creatures"
 ],
 [
  "if (l.length < 2 || !l.some(r => s3Band(r.x, r.p))) break;",
  "if (l.length < 2 || !l.some(r => s3Band(r.x, r.p) || EXP.u2.bwo(r.x))) break;",
  "the same"
 ],
 [
  "and you say how it deals its damage among them.', 'low', s => !s.length || (s.length > 1 && s.filter(r => !s3Band(r.x, r.p)).length <= 1));",
  "and you say how it deals its damage among them.' + (l.some(r => EXP.u2.bwo(r.x)) ? ' With a creature that bands with others of its kind, any number of that kind can be a band.' : ''), 'low', s => !s.length || (s.length > 1 && s.filter(r => !s3Band(r.x, r.p)).length <= 1) || EXP.u2.bandOK(s));",
  "the same"
 ],
 [
  "if (bl.length > 1 && (bl.some(b => s3Band(b.x, b.p)) ||",
  "if (bl.length > 1 && (bl.some(b => s3Band(b.x, b.p)) || EXP.u2.bandSide(bl) ||",
  "the same"
 ],
 [
  "const to = blocksOf(b.x).map(u => at.find(q => q.x.uid === u)).filter(Boolean); ",
  "const to = blocksOf(b.x).map(u => at.find(q => q.x.uid === u)).filter(Boolean); if (to.length > 1 && !to.some(q => s3Band(q.x, q.p)) && EXP.u2.bandSide(to)) { out.push({ s: b, by: a.p, to }); continue; } ",
  "the same"
 ],
 [
  "if (c > 1 && v >= c) { const e = S3.st('pwFloor')",
  "if (c > 0 && v >= c) { const e = S3.st('pwFloor')",
  "Deification: the last loyalty counter stays as well"
 ],
 [
  "((x.dmg || 0) >= OX.s1leth(x, p) || x.dt) && !kws",
  "(OX.u2.lethal(x, p) || x.dt) && !kws",
  "Ogre Enforcer"
 ],
 [
  "prot = c.src && !x.faceDown ? protectedFrom(x, f.p, c.src) : '';",
  "prot = c.src && !x.faceDown ? protectedFrom(x, f.p, OX.u2.asSrc(c.src)) : '';",
  "Ghostly Flame: colourless sources of damage"
 ],
 [
  "    if (!f.x.faceDown && protectedFrom(f.x, f.p, sx)) { log(",
  "    if (!f.x.faceDown && protectedFrom(f.x, f.p, EXP.u2.asSrc(sx))) { log(",
  "the same"
 ],
 [
  "        if (t.k === 'perm' && protectedFrom(t.x, t.p, sx)) break;",
  "        if (t.k === 'perm' && protectedFrom(t.x, t.p, EXP.u2.asSrc(sx))) break;",
  "the same"
 ],
 [
  "const pr = protectedFrom(f.x, f.p, x); if (pr) {",
  "const pr = protectedFrom(f.x, f.p, EXP.u2.asSrc(x)); if (pr) {",
  "the same"
 ],
 [
  "          const prot = protectedFrom(e.to.x, e.to.p, e.s.x);",
  "          const prot = protectedFrom(e.to.x, e.to.p, OX.u2.asSrc(e.s.x));",
  "the same"
 ],
 [
  "    if (!s3SrcFit(X, s.src, sx, sp) || !s3TgtFit",
  "    if (!s3SrcFit(X, s.src, EXP.u2.asSrc(sx), sp) || !s3TgtFit",
  "the same"
 ],
 [
  "(COL[qual] ? colorsOf(x.card).has(COL[qual]) : qual === 'colorless' ? colorsOf(x.card).size === 0",
  "(COL[qual] ? colorsOf(OX.u2.asSrc(x).card).has(COL[qual]) : qual === 'colorless' ? colorsOf(OX.u2.asSrc(x).card).size === 0",
  "the same"
 ],
 [
  "e2fits(w, { ...f, src: 1 }, r));\n        if (!l.length) { say(X, 'there is no such source to choose')",
  "e2fits(w, { ...f, src: 1 }, EXP.u2.refSrc(r)));\n        if (!l.length) { say(X, 'there is no such source to choose')",
  "the same"
 ],
 [
  "  const able = readyCreatures(p).filter(x => { const k = kws(x, p);",
  "  const able = readyCreatures(p).filter(x => !x.tapped).filter(x => { const k = kws(x, p);",
  "Masako: a bot still attacks only with untapped creatures"
 ],
 [
  "try { await S3.drain(); } finally { s3Run = false; s3Idle(g); }",
  "try { await S3.drain(); } finally { s3Run = false; if (BATCH) { BATCH = null; EXP.flushTrig(); } s3Idle(g); }",
  "what is done instead of combat damage no longer leaves the page in the middle of an event (Immortal Coil's last line was never looked at)"
 ],
 [
  "log(x.card.name + \": what it asks for was not sacrificed, so it is put",
  "log(x.card.name + ': what it asks for was not ' + (E.gyT || 'sacrificed') + \", so it is put",
  "Frankenstein's Monster: said rightly"
 ],
 [
  "      else continue;\n      let known = [cda.p, cda.t]",
  "      else if (OX.u2.liege(line)) cda = { p: { q: 's3v', w: 'u2liege' }, t: { q: 's3v', w: 'u2liege' }, plus: 0 };\n      else continue;\n      let known = [cda.p, cda.t]",
  "Gaea's Liege: its size depends on whether it attacks"
 ],
 [
  "  else { if (!sus) return; mana = sus.mana; if (!fast",
  "  else { if (!sus) return; mana = sus.mana; if (sus.x && (fast || myMain)) { const n = await OX.u2.susX(p, mana, c); if (!n) return; mana = mana.replace('{X}', '{' + n + '}'); sus.n = n; } if (!fast",
  "suspend X"
 ],
 [
  "`${name} exiles ${names.join(', ')} from their graveyard (escape)`, 't');",
  "`${name} exiles ${names.join(', ')} from their graveyard (escape)`, 't'); { const h = findInst(uid); if (h) h.x.s3cx = uids.slice(); }",
  "Skyway Robber: the cards exiled for the escape cost are exiled with it"
 ],
 [
  "  if (raw != null && typeof raw !== 'string') return OX.s1num(raw, src, p);",
  "  if (raw != null && typeof raw !== 'string') return src || typeof raw === 'number' ? OX.s1num(raw, src, p) : 0;",
  "Gaea's Liege: its size asked without an object"
 ],
 [
  "pl.life -= co.life; oxEv('paylife'",
  "if (OX.u2.payLife(pl, co.life)) oxEv('paylife'",
  "Ashiok, Wicked Manipulator: life that is paid (line 5689)"
 ],
 [
  "pl.life -= plan.life; oxEv('paylife'",
  "if (OX.u2.payLife(pl, plan.life)) oxEv('paylife'",
  "Ashiok, Wicked Manipulator: life that is paid (line 5788)"
 ],
 [
  " false; pl.life -= n; log",
  " false; OX.u2.payLife(pl, n); log",
  "Ashiok, Wicked Manipulator: life that is paid (line 5977)"
 ],
 [
  "pl.life -= need;",
  "OX.u2.payLife(pl, need);",
  "Ashiok, Wicked Manipulator: life that is paid (line 12401)"
 ],
 [
  "   if (co.life) pl.life -= co.life;",
  "   if (co.life) OX.u2.payLife(pl, co.life);",
  "Ashiok, Wicked Manipulator: life that is paid (line 12898)"
 ],
 [
  "pl.life -= 4;",
  "OX.u2.payLife(pl, 4);",
  "Ashiok, Wicked Manipulator: life that is paid (line 13430)"
 ],
 [
  "q.life -= k.life;",
  "OX.u2.payLife(q, k.life);",
  "Ashiok, Wicked Manipulator: life that is paid (line 14869)"
 ],
 [
  "pl.life -= 1;",
  "OX.u2.payLife(pl, 1);",
  "Ashiok, Wicked Manipulator: life that is paid (line 17322)"
 ],
 [
  "G.players[p].life -= 2;",
  "OX.u2.payLife(G.players[p], 2);",
  "Ashiok, Wicked Manipulator: life that is paid (line 17910)"
 ],
 [
  "return; pl.life -= k; X.l",
  "return; OX.u2.payLife(pl, k); X.l",
  "Ashiok, Wicked Manipulator: life that is paid (line 21685)"
 ],
 [
  "e), 0); pl.life -= k; X.n",
  "e), 0); OX.u2.payLife(pl, k); X.n",
  "Ashiok, Wicked Manipulator: life that is paid (line 21686)"
 ],
 [
  "G.players[p].life -= n;",
  "OX.u2.payLife(G.players[p], n);",
  "Ashiok, Wicked Manipulator: life that is paid (line 22619)"
 ],
 [
  "pl.life -= n.life;",
  "OX.u2.payLife(pl, n.life);",
  "Ashiok, Wicked Manipulator: life that is paid (line 23144)"
 ],
 [
  "pl.life -= o.k;",
  "OX.u2.payLife(pl, o.k);",
  "Ashiok, Wicked Manipulator: life that is paid (line 23288)"
 ],
 [
  "pl.life -= n.n;",
  "OX.u2.payLife(pl, n.n);",
  "Ashiok, Wicked Manipulator: life that is paid (line 24420)"
 ],
 [
  "G.players[q].life -= c.life;",
  "OX.u2.payLife(G.players[q], c.life);",
  "Ashiok, Wicked Manipulator: life that is paid (line 24503)"
 ],
 [
  "G.players[p].life -= co.life;",
  "OX.u2.payLife(G.players[p], co.life);",
  "Ashiok, Wicked Manipulator: life that is paid (line 24552)"
 ],
 [
  "G.players[p].life -= s.co.life;",
  "OX.u2.payLife(G.players[p], s.co.life);",
  "Ashiok, Wicked Manipulator: life that is paid (line 24555)"
 ],
 [
  "pl.life -= mv;",
  "OX.u2.payLife(pl, mv);",
  "Ashiok, Wicked Manipulator: life that is paid (line 25002)"
 ],
 [
  "    pays.push(() => { if (co.life) pl0.life -= co.life; const said = extraC",
  "    pays.push(() => { if (co.life) OX.u2.payLife(pl0, co.life); const said = extraC",
  "Ashiok, Wicked Manipulator: life that is paid (line 30648)"
 ],
 [
  " '')})`; pays.push(() => { if (co.life) pl0.life -= co.life; const said = extraC",
  " '')})`; pays.push(() => { if (co.life) OX.u2.payLife(pl0, co.life); const said = extraC",
  "Ashiok, Wicked Manipulator: life that is paid (line 30690)"
 ],
 [
  "          pays.push(async () => { if (co.life) pl0.life -= co.life; if (co.discard) await c",
  "          pays.push(async () => { if (co.life) OX.u2.payLife(pl0, co.life); if (co.discard) await c",
  "Ashiok, Wicked Manipulator: life that is paid (line 30702)"
 ],
 [
  "    pays.push(async () => { if (co.life) pl0.life -= co.life; if (co.discard) await chooseDiscard(f0.p, 1, false, `${c.name} (additional cost)`); const said = picked.length ? extraCostPay(picked, f.x, ",
  "    pays.push(async () => { if (co.life) OX.u2.payLife(pl0, co.life); if (co.discard) await chooseDiscard(f0.p, 1, false, `${c.name} (additional cost)`); const said = picked.length ? extraCostPay(picked, f.x, ",
  "Ashiok, Wicked Manipulator: life that is paid (line 30774)"
 ],
 [
  "sh(() => { if (co.life) pl0.life -= co.life; if (co.pois",
  "sh(() => { if (co.life) OX.u2.payLife(pl0, co.life); if (co.pois",
  "Ashiok, Wicked Manipulator: life that is paid (line 30786)"
 ],
 [
  "pl0.life -= cc.life;",
  "OX.u2.payLife(pl0, cc.life);",
  "Ashiok, Wicked Manipulator: life that is paid (line 30848)"
 ],
 [
  "pl.life -= ad.life; oxEv('paylife'",
  "if (OX.u2.payLife(pl, ad.life)) oxEv('paylife'",
  "Ashiok, Wicked Manipulator: life that is paid (line 30932)"
 ],
 [
  "ors(q); pl.life -= n; sai",
  "ors(q); OX.u2.payLife(pl, n); sai",
  "Ashiok, Wicked Manipulator: life that is paid (line 31172)"
 ],
 [
  "pl.life -= wc.life;",
  "OX.u2.payLife(pl, wc.life);",
  "Ashiok, Wicked Manipulator: life that is paid (line 31452)"
 ],
 [
  "G.players[p].life -= e.n;",
  "OX.u2.payLife(G.players[p], e.n);",
  "Ashiok, Wicked Manipulator: life that is paid (line 32018)"
 ],
 [
  "\n  if (co.discard) await chooseDiscard(q, 1, false, name);",
  "\n  if (co.life) { pl.life += co.life; OX.u2.payLife(pl, co.life); }\n  if (co.discard) await chooseDiscard(q, 1, false, name);",
  "Ashiok, Wicked Manipulator: life that is paid (line 11753)"
 ],
 [
  "  if (co.life) pl.life -= co.life;\n  const loyPlus",
  "  if (co.life) OX.u2.payLife(pl, co.life);\n  const loyPlus",
  "Ashiok, Wicked Manipulator: life that is paid (line 31465)"
 ],
 [
  "const r0 = S3.roll(X.by, Math.max(1, num(X, n.n)), n.d), k",
  "const r0 = await EXP.u2.dice(X.by, S3.roll(X.by, Math.max(1, num(X, n.n)), n.d), n.d), k",
  "dice may be changed after the roll (Xenosquirrels, Night Shift, Monitor Monitor, Squirrel-Whacker)"
 ],
 [
  "const r = S3.roll(X.by, 1, 6)[0], q = S3.roll(X.by, 1, 6)[0];",
  "const [r, q] = await EXP.u2.dice(X.by, [S3.roll(X.by, 1, 6)[0], S3.roll(X.by, 1, 6)[0]], 6);",
  "the same for a die rolled as a creature enters"
 ],
 [
  "const r = S3.roll(X.by, 2, 6), one",
  "const r = await EXP.u2.dice(X.by, S3.roll(X.by, 2, 6), 6), one",
  "the same for Celebr-8000"
 ],
 [
  "if (G.rules && !sv) n = await OX.s3.scry(p, n);",
  "if (G.rules) n = await (sv ? OX.u2.surv(p, n) : OX.s3.scry(p, n));",
  "Enhanced Surveillance"
 ],
 [
  "' (free)'}</button></div>`,",
  "' (free)'}</button>${OX.u2.powder(seat) ? `<button id=\"mlPow\" style=\"font-size:15px;padding:8px 22px\">Serum Powder: exile this hand, draw ${hand.length}</button>` : ''}</div>`,",
  "Serum Powder: a third button at the opening hand"
 ],
 [
  "$('#mlMull').onclick = () => say('mull');",
  "$('#mlMull').onclick = () => say('mull'); if ($('#mlPow')) $('#mlPow').onclick = () => say('pow');",
  "Serum Powder"
 ],
 [
  "    if (choice === 'mull') {",
  "    if (choice === 'pow') u2Powder(seat);\n    else if (choice === 'mull') {",
  "Serum Powder"
 ],
 [
  "    if (lands < 2 || lands > 5) {",
  "    if ((lands < 2 || lands > 5) && !u2PowderBot(i)) {",
  "Serum Powder in a bot's hand"
 ],
 [
  "(?=[,:]| this turn))\", 'g');",
  "(?=[,:]| this turn)|(?<=\\\\b(?:untap|tap|sacrifice|exile|return|transform|regenerate|put|on|control|with|to|destroy|attach|blocks?|by|from|than|if|except for|remove|deals|targets?|goad|exert) \" + pre.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&') + \")(?![A-Za-z'’-]| [A-Z]))\", 'g');",
  "a legend's short name after a verb or preposition (\"untap Hivis\", \"a +1/+1 counter on Karlov\", \"exile Norin\")"
 ]
];
