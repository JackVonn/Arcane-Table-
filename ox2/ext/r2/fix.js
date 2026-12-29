module.exports = [
 [
  "(typeof TGT !== 'undefined' && !!TGT);",
  "(typeof TGT !== 'undefined' && !!TGT) || farBusy();",
  "the timers wait while a player at another computer chooses"
 ],
 [
  "x.noRegenT !== turnKey())",
  "x.noRegenT !== turnKey() && !r2noReg(x))",
  "Bone Shaman: creatures it damaged this turn cannot be regenerated"
 ],
 [
  "name: `Emblem (${from})`",
  "name: `Emblem (${String(from).split(' // ')[0]})`",
  "the emblem of a double-faced card stopped the game: its name was cut in the middle of the brackets"
 ],
 [
  "x.exLv && !x.abil)",
  "(x.exLv || r2exLv(x)) && !x.abil)",
  "\"If this creature would leave the battlefield, exile it instead\" as an ability a card was given (Geth, Realmbreaker, The Eighth Doctor, Elemental Expressionist)"
 ],
 [
  "(gyRep = gyGlobal(x, fromP, fromZone))) toZone = x.cmdr && !x.token ? 'command' : 'exile';",
  "(gyRep = gyGlobal(x, fromP, fromZone))) { toZone = x.cmdr && !x.token ? 'command' : 'exile'; if (toZone === 'exile' && gyRep.y && gyRep.y.uid >= 0 && !x.token) gyRep.y.oxEx = [...new Set([...(gyRep.y.oxEx || []), x.uid])]; }",
  "Void Maw: what it exiled is \"exiled with this creature\""
 ],
 [
  "=> !!x.mp && (",
  "=> !!x.mp && (!x.mp.r2pw || r2hasPw(p, x.mp.r2pw)) && (",
  "\"as long as you control a Lukka planeswalker\""
 ],
 [
  " y, i) => {\n    const m = t.match(DM",
  " y, i) => {\n    t = t.replace(/ plus an amount of damage equal to the number of ([a-z]+) counters on (?:~|this [a-z]+)/i, (_, k) => ' plus ' + (+(y.counters || {})[k.toLowerCase()] || 0));\n    const m = t.match(DM",
  "Fated Firepower"
 ],
 [
  "pl.z.battlefield.forEach(x => { delete x.atk;",
  "pl.z.battlefield.forEach(x => { if (G.rules && (x.atkP != null || x.blk != null)) x.r2cb = { k: turnKey(), atkP: x.atkP, blk: x.blk, blkX: x.blkX }; delete x.atk;",
  "who blocked whom is still known when an \"at end of combat\" ability resolves"
 ],
 [
  "return part.startsWith(nm) ? part.slice(nm.length) : part.replace(/^[^\\n:]{1,80}: /, '');",
  "return r2q(part.startsWith(nm) ? part.slice(nm.length) : part.replace(/^[^\\n:]{1,80}: /, ''));",
  "the same for a card's own text"
 ],
 [
  "return t;\n}\n/",
  "return r2q(t);\n}\n/",
  "the same"
 ],
 [
  "const cb = cardGrants(y.card).combat;",
  "let cb = cardGrants(y.card).combat; { const gv = givenTo(y); if (gv && gv.lines.length) { const l = gv.lines.flatMap(t => OX.e2abc(t)).filter(g => g.scope !== 'self'); if (l.length) cb = [...cb, ...l]; } }",
  "the same for rules about attacking and blocking"
 ],
 [
  "'s power is equal to (.+?)(?: and",
  "'s (?:base )?power is equal to (.+?)(?: and",
  "\"base power is equal to the number of cards in your hand\" (Ms. Marvel)"
 ],
 [
  "if (!BON.on || GIVEN.busy) return bonusesNow(x, p);",
  "if (GIVEN.busy) return bonusesNow(x, p);\n  if (!BON.on) { BON.on++; try { return bonusesNow(x, p); } finally { BON.on--; if (!BON.on) BON.map.clear(); } }      // what is asked about others on the way is worked out once (Escaped Shapeshifter asks eight times about every creature)",
  "one creature: what it asks about others is worked out once"
 ],
 [
  "    const gr = cardGrants(y.card); if ",
  "    const gr = cardGrants(GIVEN.busy ? y.card : cardNow(y)); if ",
  "an ability that was given (\"Equipped creature has lifelink\", \"Other creatures you control have indestructible\") works on others too"
 ],
 [
  "return OX.s1mana(x, manaNow0(x));",
  "const l = OX.s1mana(x, manaNow0(x)), mo = G && G.r2moon; return mo && mo.t === turnKey() && mo.even && typeIs(typeOf(x), 'Mountain') ? l.map(a => ({ ...a, opts: [...new Set(a.opts.map(o => 'C'.repeat(o.length)))] })) : l;",
  "Chaos Moon, an even number: Mountains make colorless mana"
 ],
 [
  "more = tapBonus(cur.x, cur.p, o0);",
  "more0 = tapBonus(cur.x, cur.p, o0), more = more0.includes('*') ? await r2pickStars(more0, cur.x, cur.p) : more0;",
  "tapping it oneself: which colour?"
 ],
 [
  "[...best].map(([o, pain]) => ({ o: o + tapBonus(x, p, o, true), pain, b: o, sp: e1sp.get(o) }))",
  "[...best].flatMap(([o, pain]) => r2stars(tapBonus(x, p, o, true)).map(b => ({ o: o + b, pain, b: o, sp: e1sp.get(o) })))",
  "paying: every colour the extra mana could be"
 ],
 [
  "x.pin.mode === 'tapped' ? h.x.tapped :",
  "x.pin.mode === 'tapped' ? h.x.tapped || (p === G.active && !!OXUNT && OXUNT.has(h.x.uid)) :",
  "what a permanent holds down for as long as it is tapped doesn't untap in the same untap step as that permanent (Kill Switch)"
 ],
 [
  "canControl(p)) Promise.resolve(confirmBox(",
  "canAsk(p)) Promise.resolve(qYes(p, ",
  "a player at another computer is asked"
 ],
 [
  ".bot && canControl(p);\n  if (OX.s",
  ".bot && canAsk(p);\n  if (OX.s",
  "a player at another computer is asked"
 ],
 [
  "Promise.resolve(askText(`${x",
  "Promise.resolve(qText(p, `${x",
  "a player at another computer is asked"
 ],
 [
  "[0];\n    if (human) Promise.resolve(pickOption(`${x.card.name}: cho",
  "[0];\n    if (human) Promise.resolve(qOpt(p, `${x.card.name}: cho",
  "a player at another computer is asked"
 ],
 [
  "[1];\n    if (human) Promise.resolve(pickOption(`${x.card.name}: cho",
  "[1];\n    if (human) Promise.resolve(qOpt(p, `${x.card.name}: cho",
  "a player at another computer is asked"
 ],
 [
  "Promise.resolve(pickPlayer(`${n",
  "Promise.resolve(qPlayer(p, `${n",
  "a player at another computer is asked"
 ],
 [
  "d]; Promise.resolve(pickOption(`${n",
  "d]; Promise.resolve(qOpt(p, `${n",
  "a player at another computer is asked"
 ],
 [
  "(human) Promise.resolve(pickOption(`${nm}: ",
  "(human) Promise.resolve(qOpt(p, `${nm}: ",
  "a player at another computer is asked"
 ],
 [
  " human) Promise.resolve(pickOption(`${nm}: ",
  " human) Promise.resolve(qOpt(p, `${nm}: ",
  "a player at another computer is asked"
 ],
 [
  "Promise.resolve(askText(`${n",
  "Promise.resolve(qText(p, `${n",
  "a player at another computer is asked"
 ],
 [
  "if (!TAPB.rows.length) return oxM;",
  "if (!TAPB.rows.length && !G.r2moon) { if (!dry) G.r2made = { u: x.uid, o: String(o || '') }; return oxM; }",
  "the same without such a card"
 ],
 [
  "return sy || (/chosen color/i.test(txt) && y.chosenCol && COLOR_WORD[y.chosenCol]) || o[0] || ''; };",
  "if (/^(?:an additional )?one mana of any color\\b/i.test(txt)) return '*'; if (/^two mana in any combination of colors/i.test(txt)) return '**'; const ea = txt.match(/ for each ([A-Z][a-z]+) on the battlefield/); return (sy || (/chosen color/i.test(txt) && y.chosenCol && COLOR_WORD[y.chosenCol]) || o[0] || '').repeat(ea ? G.players.reduce((n, q) => n + q.z.battlefield.filter(z => isSub(z, ea[1])).length, 0) : 1); };\n  const hurts = (txt, y, q) => { const d = dry ? null : txt.match(/(?:, and |\\. Then )(this enchantment|~|that land) deals (\\d+) damage to (?:the|that) player\\.?$/i); if (d) trig(/land/i.test(d[1]) ? x : y, q, (/land/i.test(d[1]) ? 'this land' : 'this enchantment') + ' deals ' + d[2] + ' damage to that player.', { hitP: p }); };",
  "any colour, two of any colours, one for each Elf, and the damage that comes with it"
 ],
 [
  "for (const [y, q, line] of TAPB.rows) {",
  "for (const [y, q, line0] of TAPB.rows) {\n    let line = line0; const ic = line0.match(/^(whenever [^,]+ for mana), if ([^,]+), ((?:add|that player adds|its controller adds) .+)$/i); if (ic) { const r = condCheck(ic[2], q, y); if (r === false) continue; if (r) line = ic[1] + ', ' + ic[3]; }",
  "an \"if\" in front of the extra mana (Rikala, Barbflare Gremlin)"
 ],
 [
  "if (whoFits(m[1], q, p) && fits(m[2])) add += mana(m[3], y); continue;",
  "if (whoFits(m[1], q, p) && fits(m[2])) { add += mana(m[3], y); hurts(m[3], y, q); } continue;",
  "Overabundance deals its damage"
 ],
 [
  "if (times > 1)",
  "{ const mo = G.r2moon; if (mo && mo.t === turnKey() && mo.odd && typeIs(tp, 'Mountain')) add += 'R'.repeat(mo.odd); } if (!dry) G.r2made = { u: x.uid, o: String(o || '') };\n  if (times > 1)",
  "Chaos Moon; what mana the land made (C.A.M.P.)"
 ],
 [
  "const isKwLine = l => !/[.:]/.test(l)",
  "const isKwLine = l => !/[.:]| (?:can't|doesn't|don't) /.test(l)",
  "a quoted ability without a full stop (\"Jumblebones can't block\") is no keyword"
 ],
 [
  "for each color of the creature it targets\\.?$/i",
  "for each (?:color of the creature it targets|other Equipment you control)\\.?$/i",
  "Plate Armor"
 ],
 [
  "(m = l0.match(DM",
  "(m = l0.replace(/ plus an amount of damage equal to the number of [a-z]+ counters on (?:~|this [a-z]+)/i, ' plus 1').match(DM",
  "Fated Firepower"
 ],
 [
  "canControl(p)) { const us = await pickCards(",
  "canAsk(p)) { const us = await qCards(p, ",
  "a player at another computer is asked"
 ],
 [
  "|| !canControl(p)) { x.cl",
  "|| !canAsk(p)) { x.cl",
  "a player at another computer is asked"
 ],
 [
  "; }\n  const i = await pickOption(`${x.card.name}:",
  "; }\n  const i = await qOpt(p, `${x.card.name}:",
  "a player at another computer is asked"
 ],
 [
  "const n = /*detect*/new RegExp('becomes? an? ' + n0 + ' in addition to ').test(card.text || '') || sub0.includes(' ' + n0 + ' ') && new RegExp('(?:other |non-?|each |another |an? |of )' + n0 + '(?:s|\\\\b)')",
  "const nx = n0.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&'), n = /*detect*/new RegExp('becomes? an? ' + nx + ' in addition to ').test(card.text || '') || sub0.includes(' ' + n0 + ' ') && new RegExp('(?:other |non-?|each |another |an? |of )' + nx + '(?:s|\\\\b)')",
  "names with brackets or a plus sign"
 ],
 [
  "You may exert (?:~|this creature) as it attacks\\.(?: When you do, (.+))?$/i); return e ? `Whenever ~ attacks, you may exert ~.${e[1] ? ' If you do, ' + e[1",
  "(If (?:~|this creature) hasn.t been exerted this turn, )?you may exert (?:~|this creature|it) as (?:it|he|she|they) attacks?\\.(?: When you do, (.+))?$/i); return e ? `Whenever ~ attacks, ${e[1] ? \"if ~ hasn't been exerted this turn, \" : ''}you may exert ~.${e[2] ? ' If you do, ' + e[2",
  "Combat Celebrant, Themberchaud"
 ],
 [
  "ap(l => { const b = ",
  "ap(l => l.replace(/^(Whenever an ability of [^,]+?) is activated, if it isn.t a mana ability, /i, \"$1 that isn't a mana ability is activated, \"));\n    lines = lines.map(l => { const b = ",
  "Illusionist's Bracers: the condition belongs to the moment"
 ],
 [
  "if (/^•/.test(l) && out.length &&",
  "if (/^•/.test(l) && out.length && !/^•/.test(out[out.length - 1]) &&",
  "a mode whose own words say 'Choose one of them' is no new list of modes (Heroes' Hangout)"
 ],
 [
  "function lureOn(a, ap) {",
  "function lureOn(a, ap, d) {\n  if (d != null && a.lureT === turnKey() && a.lureX && a.lureX.t === turnKey() && !opponentsOf(a.lureX.p).includes(d)) return !!OX.s1rule(a, ap, 'lure');",
  "\"creatures your opponents control able to block that creature\""
 ],
 [
  "lureOn(o.x, o.p) || ",
  "lureOn(o.x, o.p, o.x.atkP) || ",
  "\"creatures your opponents control able to block that creature\""
 ],
 [
  "lureOn(a.x, a.p)) {\n",
  "lureOn(a.x, a.p, d)) {\n",
  "\"creatures your opponents control able to block that creature\""
 ],
 [
  "lureOn(o.x, o.p); })",
  "lureOn(o.x, o.p, d); })",
  "\"creatures your opponents control able to block that creature\""
 ],
 [
  "g.xs.map(label));",
  "g.xs.map(label), { must: true });",
  "the legend rule is no choice to skip"
 ],
 [
  "lureOn(a.x, a.p)) fo",
  "lureOn(a.x, a.p, d)) fo",
  "\"creatures your opponents control able to block that creature\""
 ],
 [
  ".filter(c => !sp.mvX || xv == null || (() => {",
  ".filter(c => !(paid && paid.ab && c.uid != null && ((findInst(c.uid) || {}).x || {}).abil === paid.ab))      // an ability on the stack can't target itself (rule 115.5; Ertai Resurrected)\n      .filter(c => !sp.mvX || xv == null || (() => {",
  "an ability never targets itself"
 ],
 [
  "else if (pl.bot) pick",
  "else if (pl.bot || !canAsk(p)) pick",
  "a player at another computer is asked"
 ],
 [
  "else if (canControl(p)) pick = await pickTarget(",
  "else pick = await qTarget(p, ",
  "a player at another computer is asked"
 ],
 [
  "if ((m = t.match(new RegExp(`^(?:~|this [a-z]+) has ${NW} or more",
  "if ((m = t.match(new RegExp(`^there are ${NW} or more ([a-z+\\\\-\\\\/0-9]+) counters on (?:~|this [a-z]+)$`)))) { if (dry) return true; const f = src ? findInst(src.uid) : null; return !!f && f.zone === 'battlefield' && ((f.x.counters || {})[m[2]] || 0) >= num(m[1]); }      // Rikala, Homarid King\n  if (t === 'no opponent has more life than that player') { if (dry) return true; const d = src && typeof src.atkP === 'number' ? src.atkP : last && last.p != null ? last.p : null; return d != null && opponentsOf(p).every(q => G.players[q].lost || G.players[q].life <= G.players[d].life); }      // the Backgrounds of Baldur's Gate\n  if ((m = t.match(new RegExp(`^a source you controlled dealt ${NW} or more damage this turn$`)))) return dry ? true : OX.r2src(p, num(m[1]));      // Dragon Cultist\n  if ((m = t.match(/^any of that damage was dealt by an? ([a-z-]+)$/))) return dry ? true : OX.r2dmgBy(p, m[1]);      // Mindblade Render\n  if ((m = t.match(new RegExp(`^(?:~|this [a-z]+) has ${NW} or more",
  "\"there are three or more tide counters on ~\", \"no opponent has more life than that player\""
 ],
 [
  ".replace(/\\bthis token\\b/gi, '~')) })",
  ".replace(/^[\\s\\S]+$/, r2tok)) })",
  "\"this token\" inside a nested ability means the token made by it"
 ],
 [
  ".replace(/\\bthis token\\b/gi, '~')); r",
  ".replace(/^[\\s\\S]+$/, r2tok)); r",
  "\"this token\" inside a nested ability means the token made by it"
 ],
 [
  ".replace(/\\bthis token\\b/gi, '~') : q",
  ".replace(/^[\\s\\S]+$/, r2tok) : q",
  "\"this token\" inside a nested ability means the token made by it"
 ],
 [
  "/^all creatures able to block (it",
  "/^all creatures (?:your opponents control )?able to block (it",
  "\"creatures your opponents control able to block that creature\""
 ],
 [
  "else if (canControl(q)) { const i = await pickOption(",
  "else { const i = await qOpt(q, ",
  "a player at another computer is asked"
 ],
 [
  "  else { log(`${name}: ${pl.name} may ${can.map(a => a.text).join(' or ')} — that choice, and what follows from it, is left to ${pl.name}, by hand`, 't'); return null; }      // a player at another computer",
  "",
  "nothing is left by hand: the player is asked, or the game chooses"
 ],
 [
  "canControl(q)) re",
  "canAsk(q)) re",
  "a player at another computer is asked"
 ],
 [
  " !!(await confirmBox(`${n",
  " !!(await qYes(q, `${n",
  "a player at another computer is asked"
 ],
 [
  "function effectProgram(text) {",
  "function effectProgram(text) {\n  text = r2q(text);",
  "an ability inside a given ability stands in single quotes: once it is by itself it is an ordinary quoted ability"
 ],
 [
  "if (COST_KW.test(l) ||",
  "if (COST_KW.test(l) || /^(?:reinforce (?:\\d|X)|dredge \\d)/i.test(l) ||",
  "Reinforce and Dredge are abilities of the card, not part of what the spell does"
 ],
 [
  "return { pre, modes: pick && modes.length ? modes : null,",
  "{ const b = pre.findIndex(l => / and has the chosen base power and toughness\\.$/i.test(l)), h = b >= 0 && pre[b].match(/^(Until end of turn, target creature you control) (gains .+?) and has the chosen base power and toughness\\.$/i); if (h && modes.length && modes.every(q => /^\\d+\\/\\d+\\.$/.test(q))) { modes.forEach((q, i) => { modes[i] = h[1] + ' has base power and toughness ' + q.slice(0, -1) + ' and ' + h[2] + '.'; }); pre.splice(b, 1); } }\n    return { pre, modes: pick && modes.length ? modes : null,",
  "Vincent's Limit Break: the mode chosen says how big the creature is"
 ],
 [
  "  else log(`${name}: ${pl.name} was promised ${what} — give it by hand`, 't');",
  "  else if (what === 'an octopus') { makeTok(to, { id: 'tok-gift-octopus', name: 'Octopus', mana: '', cmc: 0, type: 'Token Creature — Octopus', text: '', pt: '8/8', col: 'U', loy: '', img: '', sm: '', back: '' }, 1); log(`${name}: ${pl.name} is given the promised gift, an 8/8 blue Octopus`, 't'); }\n  else if (what === 'an extra turn') OX.s3.giftTurn(to, name);",
  "every gift is given by the game"
 ],
 [
  "if (hasKwLine(x.card, 'unleash') && (",
  "if (false && (",
  "asked for before it enters, whichever way"
 ],
 [
  "const tb = kwText(x.card).match(/(?:^|\\n|, )tribute (\\d+)/i);",
  "const tb = null;",
  "the same"
 ],
 [
  "canControl(o) ? await confirmBox(",
  "canAsk(o) ? await qYes(o, ",
  "a player at another computer is asked"
 ],
 [
  "const am = kwText(x.card).match(/(?:^|\\n|, )amplify (\\d+)/i);",
  "const am = null;",
  "the same"
 ],
 [
  "const dv = kwText(x.card).match(/(?:^|\\n|, )devour (\\d+)/i);",
  "const dv = null;",
  "the same"
 ],
 [
  "else if (pl.bot) x = p",
  "else if (pl.bot || !canAsk(i)) x = p",
  "a player at another computer is asked"
 ],
 [
  "else if (canControl(i)) { const j = await pickOption(",
  "else { const j = await qOpt(i, ",
  "a player at another computer is asked"
 ],
 [
  "    else { log(`${name}: ${pl.name} discards ${n - k} card${n - k > 1 ? 's' : ''}, by hand`, 't'); return; }",
  "",
  "nothing is left by hand: the player is asked, or the game chooses"
 ],
 [
  "canControl(i) && lengOn(i) && await confirmBox(",
  "canAsk(i) && lengOn(i) && await qYes(i, ",
  "a player at another computer is asked"
 ],
 [
  "const pl = G.players[p], lib = pl.z.library, human = !pl.bot && canControl(p);",
  "const agt = OX.r2agent(p), wh = agt != null ? agt : p, pl = G.players[p], lib = pl.z.library, human = canAsk(wh);      // Opposition Agent: its controller chooses",
  "Opposition Agent"
 ],
 [
  "  if (!pl.bot && !human && !s.auto) return log(`${name}: ${pl.name} searches their library, by hand`, 't');      // (s.auto: the game searches for a player at another computer: the land they have most of)",
  "",
  "nothing is left by hand: the player is asked, or the game chooses"
 ],
 [
  "nst i = await pickOption(`${name}: pi",
  "nst i = await qOpt(wh, `${name}: pi",
  "a player at another computer is asked"
 ],
 [
  "}\n  got.",
  "}\n  const agE = got.length && await OX.r2take(p, got.map(x => x.uid));\n  if (agE) got.length = 0;\n  got.",
  "Opposition Agent: what is found is exiled"
 ],
 [
  ") : ' and ta",
  ") : agE ? '' : ' and ta",
  "Opposition Agent"
 ],
 [
  "canControl(p), sv",
  "canAsk(p), sv",
  "a player at another computer is asked"
 ],
 [
  "  if (!pl.bot && !human) return log(`${name}: ${pl.name} ${verb} ${n}, by hand`, 't');",
  "",
  "nothing is left by hand: the player is asked, or the game chooses"
 ],
 [
  "await arrangeCards(`${n",
  "await qArrange(p, `${n",
  "a player at another computer is asked"
 ],
 [
  "  const i = await pickOption(`${name}: ${",
  "  const i = await qOpt(p, `${name}: ${",
  "a player at another computer is asked"
 ],
 [
  "canControl(p), it",
  "canAsk(p), it",
  "a player at another computer is asked"
 ],
 [
  "  if (!pl.bot && !human) return log(`${name}: ${pl.name} proliferates, by hand`, 't');",
  "",
  "nothing is left by hand: the player is asked, or the game chooses"
 ],
 [
  "n = await pickMany(`${n",
  "n = await qMany(p, `${n",
  "a player at another computer is asked"
 ],
 [
  "human = !pl.bot && canControl(c.p);",
  "human = canAsk(c.p);      // here, or at their own computer; nobody to ask (a bot, somebody who is away): the game chooses\n  const none = s0 => { if (manual) { manual++; say(`do this part by hand: ${oneLine(s0.text, 160)}`); } else say(`there is nothing to do this with: ${oneLine(s0.text, 160)}`); };      // an earlier part found nothing",
  "a player at another computer is asked"
 ],
 [
  "return allMatching(s.all, c.p, c.src).map(o => findInst(o.x.uid)).filter(f => f && !oth.includes(f.x.uid) && !(fewSet && fewSet.has(f.x.uid))); }",
  "return r2grpOf(c, s, allMatching(s.all, c.p, c.src).map(o => findInst(o.x.uid)).filter(f => f && !oth.includes(f.x.uid) && !(fewSet && fewSet.has(f.x.uid)))); }",
  "“Untap all …. They gain …”: they are all of them, not the permanent that said it (Karlach, Najeela, Join Shields, Flying Crane Technique, Gideon)"
 ],
 [
  "    if (s.it && last && last.k !== 'player') {",
  "    if (s.it && c.r2grp && r2they(prog, s, c)) return c.r2grp.l.map(u => findInst(u)).filter(f => f && f.zone === 'battlefield');\n    if (s.it) { const tl = r2tgs(prog, s); if (tl) return tl.map(i => live(i)).filter(t => t && t.k === 'perm').map(t => findInst(t.uid)).filter(f => f && f.zone === 'battlefield'); }\n    if (s.it && last && last.k !== 'player') {",
  "the same; and “… 1 damage to each of up to three target creatures. Those creatures can't block”: all of them, not only the last (Wrap in Flames, Sparkmage's Gambit, Rowan)"
 ],
 [
  "if (s.op !== 'manual') say(`nothing happens (not true: ${oneLine(s.iff, 90)})`); continue; } }",
  "if (s.op !== 'manual') say(`nothing happens (not true: ${oneLine(s.iff, 90)})`); if (prog.r2iv && s === prog.steps[0] && !prog.steps.some(q => q.els)) break; continue; } }",
  "the \"if\" right after a trigger is asked for the whole ability, not only for its first sentence"
 ],
 [
  " human && !(await confirmBox(`${c.name}: ",
  " human && !(await qYes(c.p, `${c.name}: ",
  "a player at another computer is asked"
 ],
 [
  " 1) i = await pickOption(`${c.nam",
  " 1) i = await qOpt(c.p, `${c.nam",
  "a player at another computer is asked"
 ],
 [
  "canControl(gp) ? await confirmBox(",
  "canAsk(gp) ? await qYes(gp, ",
  "a player at another computer is asked"
 ],
 [
  " }\n        if (!pl.bot && !human) { say(`$",
  " }\n        if (!(!human) && !human) { say(`$",
  "a player at another computer is asked"
 ],
 [
  "    if (pl.bot) { if (co.l",
  "    if (!human) { if (co.l",
  "a player at another computer is asked"
 ],
 [
  "e if (!(await confirmBox(`${c.nam",
  "e if (!(await qYes(c.p, `${c.nam",
  "a player at another computer is asked"
 ],
 [
  "pl.bot, c.",
  "!human, c.",
  "a player at another computer is asked"
 ],
 [
  "{ const v = await askText(`${c.name}: you ",
  "{ const v = await qText(c.p, `${c.name}: you ",
  "a player at another computer is asked"
 ],
 [
  ".x && !(await confirmBox(`${c.nam",
  ".x && !(await qYes(c.p, `${c.nam",
  "a player at another computer is asked"
 ],
 [
  "await confirmBox(`${c.name}: sacrifice a ${k.what}?`))) { say(`${pl.name} doesn't sacrifice a ${k.what}`); break; } if (opts.length > 1) { const i = await pickOption(",
  "await qYes(c.p, `${c.name}: sacrifice a ${k.what}?`))) { say(`${pl.name} doesn't sacrifice a ${k.what}`); break; } if (opts.length > 1) { const i = await qOpt(c.p, ",
  "a player at another computer is asked"
 ],
 [
  "pl.bot) br",
  "!human) br",
  "a player at another computer is asked"
 ],
 [
  "      if (!(await confirmBox(`${c.name}: disc",
  "      if (!(await qYes(c.p, `${c.name}: disc",
  "a player at another computer is asked"
 ],
 [
  ".bot && canControl(i);\n          ",
  ".bot && canAsk(i);\n          ",
  "a player at another computer is asked"
 ],
 [
  "          if (!q.bot && !askMe) say(`${q.name} is on another computer, so the game chooses for them`);",
  "",
  "nothing is left by hand: the player is asked, or the game chooses"
 ],
 [
  "th > 1) { const j = await pickOption(`${c.name}: ${q.name}, c",
  "th > 1) { const j = await qOpt(i, `${c.name}: ${q.name}, c",
  "a player at another computer is asked"
 ],
 [
  "      if (!q.bot && canControl(i) && opts.length > 1) { const j = await pickOption(`${c.name}: ${q.name}, s",
  "      if (!q.bot && canAsk(i) && opts.length > 1) { const j = await qOpt(i, `${c.name}: ${q.name}, s",
  "a player at another computer is asked"
 ],
 [
  "onst uids = await pickCards(`${c.name}: choo",
  "onst uids = await qCards(c.p, `${c.name}: choo",
  "a player at another computer is asked"
 ],
 [
  "} else if (!pl.bot) { say(`${p",
  "} else if (!(!human)) { say(`${p",
  "a player at another computer is asked"
 ],
 [
  "say(`${pl.name} ${{ hand:",
  "{ const cur = findInst(got[0].x.uid); last = cur && cur.zone === 'battlefield' ? { ...snap(cur), ...(got.length > 1 ? { uids: got.map(o => o.x.uid) } : {}) } : { k: 'card', uid: got[0].x.uid, p: c.p, mv: cmcOf(got[0].x) }; }      // \"you gain life equal to its mana value\"\n          say(`${pl.name} ${{ hand:",
  "what follows can speak of the card that was taken"
 ],
 [
  "(human) { const i = await pickOption(`${c.name}: choose a ${s",
  "(human) { const i = await qOpt(c.p, `${c.name}: choose a ${s",
  "a player at another computer is asked"
 ],
 [
  "}\n        else if (!pl.bot) { say(`${pl.name} take",
  "}\n        else if (!(!human)) { say(`${pl.name} take",
  "a player at another computer is asked"
 ],
 [
  "uman) { const got = await pickCards(`${c.name}: put ${s.",
  "uman) { const got = await qCards(c.p, `${c.name}: put ${s.",
  "a player at another computer is asked"
 ],
 [
  "          else if (!pl.bot) { say(`${pl.name} may ",
  "          else if (!(!human)) { say(`${pl.name} may ",
  "a player at another computer is asked"
 ],
 [
  "th > 1) { const i = await pickOption(`${c.name}: put which ${",
  "th > 1) { const i = await qOpt(c.p, `${c.name}: put which ${",
  "a player at another computer is asked"
 ],
 [
  "else if (!human && !pl.bot) { say(`${pl.name} may ",
  "else if (!human && !(!human)) { say(`${pl.name} may ",
  "a player at another computer is asked"
 ],
 [
  "an) { const i = await pickOption(`${c.name}: exil",
  "an) { const i = await qOpt(c.p, `${c.name}: exil",
  "a player at another computer is asked"
 ],
 [
  "}\n        else if (!pl.bot) { say(`${pl.name} exil",
  "}\n        else if (!(!human)) { say(`${pl.name} exil",
  "a player at another computer is asked"
 ],
 [
  " if (!human) { if (!pl.bot) say(`${pl.name} may mo",
  " if (!human) { if (!(!human)) say(`${pl.name} may mo",
  "a player at another computer is asked"
 ],
 [
  "  const i = await pickOption(`${c.name}: move",
  "  const i = await qOpt(c.p, `${c.name}: move",
  "a player at another computer is asked"
 ],
 [
  "arseInt(await askText(`How many co",
  "arseInt(await qText(c.p, `How many co",
  "a player at another computer is asked"
 ],
 [
  "t();\n        if (!human && !pl.bot) { say(`${pl.name} ${s.reveal &",
  "t();\n        if (!human && !(!human)) { say(`${pl.name} ${s.reveal &",
  "a player at another computer is asked"
 ],
 [
  "ength > 1 ? await pickOption(`${c.name}: the ",
  "ength > 1 ? await qOpt(c.p, `${c.name}: the ",
  "a player at another computer is asked"
 ],
 [
  "{ const i = await pickOption(`${c.name}: top ",
  "{ const i = await qOpt(c.p, `${c.name}: top ",
  "a player at another computer is asked"
 ],
 [
  " const ix = await pickMany(`${c.name}: top ",
  " const ix = await qMany(c.p, `${c.name}: top ",
  "a player at another computer is asked"
 ],
 [
  "k; }\n        actSpent();\n        if (!human && !pl.bot) { say(`${pl.name} ${s.reveal ? 'reveals' : 'lo",
  "k; }\n        actSpent();\n        if (!human && !(!human)) { say(`${pl.name} ${s.reveal ? 'reveals' : 'lo",
  "a player at another computer is asked"
 ],
 [
  "uman || await confirmBox(`${c.nam",
  "uman || await qYes(c.p, `${c.nam",
  "a player at another computer is asked"
 ],
 [
  "|| (human ? await confirmBox(`${c.name}: ",
  "|| (human ? await qYes(c.p, `${c.name}: ",
  "a player at another computer is asked"
 ],
 [
  "ts) await confirmBox(`${c",
  "ts) await qYes(c.p, `${c",
  "a player at another computer is asked"
 ],
 [
  "ool.length > 1) { const i = await pickOption(`${c.name}: exile which card",
  "ool.length > 1) { const i = await qOpt(c.p, `${c.name}: exile which card",
  "a player at another computer is asked"
 ],
 [
  "et) await confirmBox(`${c",
  "et) await qYes(c.p, `${c",
  "a player at another computer is asked"
 ],
 [
  "le) { manual++; say(`do this part by hand: ${oneLine(s.text, 160)}`); break; }\n   ",
  "le) { none(s); break; }\n   ",
  "nothing was found: nothing happens, nobody has to do anything by hand"
 ],
 [
  "f = human ? await pickPlayer(`${c.name}: ${on",
  "f = human ? await qPlayer(c.p, `${c.name}: ${on",
  "a player at another computer is asked"
 ],
 [
  "  };\n        if (!human && !pl.bot) { manual++; say(`do this p",
  "  };\n        if (!human && !(!human)) { manual++; say(`do this p",
  "a player at another computer is asked"
 ],
 [
  "rest = (await arrangeCards(`${c.nam",
  "rest = (await qArrange(c.p, `${c.nam",
  "a player at another computer is asked"
 ],
 [
  "            while (left.length > 1) { const i = await pickOption(`${c.name}: which card goes ${order.length ? 'ne",
  "            while (left.length > 1) { const i = await qOpt(c.p, `${c.name}: which card goes ${order.length ? 'ne",
  "a player at another computer is asked"
 ],
 [
  "if (pl.bot) y = op",
  "if (!human) y = op",
  "a player at another computer is asked"
 ],
 [
  "{ const i = await pickOption(`${c.name}: ${he",
  "{ const i = await qOpt(c.p, `${c.name}: ${he",
  "a player at another computer is asked"
 ],
 [
  " = (await confirmBox(`${c",
  " = (await qYes(c.p, `${c",
  "a player at another computer is asked"
 ],
 [
  "{ const i = await pickOption(`${c.name}: ${se",
  "{ const i = await qOpt(c.p, `${c.name}: ${se",
  "a player at another computer is asked"
 ],
 [
  " = (await pickMany(`${c",
  " = (await qMany(c.p, `${c",
  "a player at another computer is asked"
 ],
 [
  "an) { const i = await pickOption(`${c.name}: which ex",
  "an) { const i = await qOpt(c.p, `${c.name}: which ex",
  "a player at another computer is asked"
 ],
 [
  "ool[i]; }\n        else if (!pl.bot) { say(`${pl.name} chooses ",
  "ool[i]; }\n        else if (!(!human)) { say(`${pl.name} chooses ",
  "a player at another computer is asked"
 ],
 [
  "an) { const i = await pickOption(`${c.name}: which op",
  "an) { const i = await qOpt(c.p, `${c.name}: which op",
  "a player at another computer is asked"
 ],
 [
  "await pickOption(`${c.name}: the top card of ${G.players[q].name}'s library`, [`${show} — leave it on top`, `${show} — put it on the bottom`])) === 1 : pl.bot",
  "await qOpt(c.p, `${c.name}: the top card of ${G.players[q].name}'s library`, [`${show} — leave it on top`, `${show} — put it on the bottom`])) === 1 : !human",
  "a player at another computer is asked"
 ],
 [
  "an) await pickOption(`${c",
  "an) await qOpt(c.p, `${c",
  "a player at another computer is asked"
 ],
 [
  "h ? await pickMany(`${c",
  "h ? await qMany(c.p, `${c",
  "a player at another computer is asked"
 ],
 [
  "}\n        else if (!pl.bot) { say(`${pl.name} sacr",
  "}\n        else if (!(!human)) { say(`${pl.name} sacr",
  "a player at another computer is asked"
 ],
 [
  "for (const uid of uids) { const f = findInst(uid); if (!f || f.zone !== 'battlefield') continue; await runProgram(pr, { ...c, tg: [], it: uid, way: WAY }); }",
  "const r2b4 = new Set(pl.z.battlefield.map(x => x.uid)); for (const uid of uids) { const f = findInst(uid); if (!f || f.zone !== 'battlefield') continue; await runProgram(pr, { ...c, tg: [], it: uid, way: WAY }); } { const nu = pl.z.battlefield.filter(x => x.token && !r2b4.has(x.uid)); if (nu.length) last = { k: 'perm', uid: nu[0].uid, uids: nu.map(x => x.uid), p: c.p }; }",
  "“For each creature you control …, create a token that's a copy of it. Those tokens gain haste. Exile them …”: they were forgotten (Kindred Charge)"
 ],
 [
  "\n          if (!pl.bot && !human) { sa",
  "\n          if (!(!human) && !human) { sa",
  "a player at another computer is asked"
 ],
 [
  "(human && !(await confirmBox(`${c.name}: ",
  "(human && !(await qYes(c.p, `${c.name}: ",
  "a player at another computer is asked"
 ],
 [
  "      let y = null;\n        if (pl.bot) y = pool.slice().sort((a, b) => cm",
  "      let y = null;\n        if (!human) y = pool.slice().sort((a, b) => cm",
  "a player at another computer is asked"
 ],
 [
  "(human) { const i = await pickOption(`${c.name}: cast which s",
  "(human) { const i = await qOpt(c.p, `${c.name}: cast which s",
  "a player at another computer is asked"
 ],
 [
  "|| (canControl(f.p) && await confirmBox(`${c",
  "|| (canAsk(f.p) && await qYes(f.p, `${c",
  "a player at another computer is asked"
 ],
 [
  "        else if (!q.bot && !canControl(f.p)) say(`${q.name} may draw a card, by hand`);",
  "",
  "nothing is left by hand: the player is asked, or the game chooses"
 ],
 [
  "p = pl.bot ? t",
  "p = !human ? t",
  "a player at another computer is asked"
 ],
 [
  "; const i = await pickOption(`${c.name}: ",
  "; const i = await qOpt(c.p, `${c.name}: ",
  "a player at another computer is asked"
 ],
 [
  " if (!human) { if (!pl.bot) say(`${pl.name} may dr",
  " if (!human) { if (!(!human)) say(`${pl.name} may dr",
  "a player at another computer is asked"
 ],
 [
  "      if (!(await confirmBox(`${c.name}: draw",
  "      if (!(await qYes(c.p, `${c.name}: draw",
  "a player at another computer is asked"
 ],
 [
  " k) { const i = await pickOption(`${c.name}: choo",
  " k) { const i = await qOpt(c.p, `${c.name}: choo",
  "a player at another computer is asked"
 ],
 [
  "await pickOption(`${e",
  "await qOpt(c.p, `${e",
  "a player at another computer is asked"
 ],
 [
  "\n        if (human) { const i = await pickOption(`${c.name}: which color?`, cols.",
  "\n        if (human) { const i = await qOpt(c.p, `${c.name}: which color?`, cols.",
  "a player at another computer is asked"
 ],
 [
  "ols[i]; }\n        else if (!pl.bot) { say(`${pl.name} chooses ",
  "ols[i]; }\n        else if (!(!human)) { say(`${pl.name} chooses ",
  "a player at another computer is asked"
 ],
 [
  " actSpent();\n        if (!human && !pl.bot) { say(`${pl.name} looks at the top car",
  " actSpent();\n        if (!human && !(!human)) { say(`${pl.name} looks at the top car",
  "a player at another computer is asked"
 ],
 [
  "{ const i = await pickOption(`${c.name}: the ",
  "{ const i = await qOpt(c.p, `${c.name}: the ",
  "a player at another computer is asked"
 ],
 [
  "{ const i = await pickOption(`${c.name}: look",
  "{ const i = await qOpt(c.p, `${c.name}: look",
  "a player at another computer is asked"
 ],
 [
  "else if (!human && !pl.bot) { say(`${pl.name} look",
  "else if (!human && !(!human)) { say(`${pl.name} look",
  "a player at another computer is asked"
 ],
 [
  "eak;\n        actSpent();\n        if (!human && !pl.bot) { say(`${pl.name} ${s.reveal ? 'reveals' : 'lo",
  "eak;\n        actSpent();\n        if (!human && !(!human)) { say(`${pl.name} ${s.reveal ? 'reveals' : 'lo",
  "a player at another computer is asked"
 ],
 [
  "s = await pickCards(title, o",
  "s = await qCards(c.p, title, o",
  "a player at another computer is asked"
 ],
 [
  " actSpent();\n        if (!human && !pl.bot) { say(`${pl.name} looks at the top ${l",
  " actSpent();\n        if (!human && !(!human)) { say(`${pl.name} looks at the top ${l",
  "a player at another computer is asked"
 ],
 [
  "  const i = await pickOption(`${c.name}: top ",
  "  const i = await qOpt(c.p, `${c.name}: top ",
  "a player at another computer is asked"
 ],
 [
  "     if (human) { const i = await pickOption(`${c.name}: protection from ",
  "     if (human) { const i = await qOpt(c.p, `${c.name}: protection from ",
  "a player at another computer is asked"
 ],
 [
  "canControl(i)) { const hand = q.z.hand.slice(), pk = await pickMany(",
  "canAsk(i)) { const hand = q.z.hand.slice(), pk = await qMany(i, ",
  "a player at another computer is asked"
 ],
 [
  "&& !/\\bLand\\b/.test((e.x.card.type || '').split(' // ')[0])) { e.x.gyT = turnKey(); got.push(e.x); }",
  ") { if (/\\bLand\\b/.test((e.x.card.type || '').split(' // ')[0])) { if (s.cast) continue; e.x.mp = { p: c.p, k: turnKey(), gy: 1 }; } else e.x.gyT = turnKey(); got.push(e.x); }",
  "nothing was found: nothing happens, nobody has to do anything by hand"
 ],
 [
  "{ manual++; say(`do this part by hand: ${oneLine(s.text, 160)}`); }",
  "none(s);",
  "nothing was found: nothing happens, nobody has to do anything by hand"
 ],
 [
  " 1) { const i = await pickOption(`${c.name}: which ${",
  " 1) { const i = await qOpt(c.p, `${c.name}: which ${",
  "a player at another computer is asked"
 ],
 [
  " if (!human && !pl.bot) { manual++; say(`$",
  " if (!human && !(!human)) { manual++; say(`$",
  "a player at another computer is asked"
 ],
 [
  "        if (ps.some(i => !G.players[i].bot && !canControl(i))) { manual++; say('do this part by hand: each player secretly chooses a number; the highest takes that much damage, and everyone but the lowest discards their hand and draws seven'); break; }",
  "",
  "nothing is left by hand: the player is asked, or the game chooses"
 ],
 [
  "if (q.bot) nums[i]",
  "if (q.bot || !canAsk(i)) nums[i]",
  "a player at another computer is asked"
 ],
 [
  "{ const v = await askText(`${c.name}: ${q.",
  "{ const v = await qText(i, `${c.name}: ${q.",
  "a player at another computer is asked"
 ],
 [
  ".bot && canControl(i);\n        co",
  ".bot && canAsk(i);\n        co",
  "a player at another computer is asked"
 ],
 [
  " const ix = await pickMany(`${c.name}: ${G.",
  " const ix = await qMany(splitter, `${c.name}: ${G.",
  "a player at another computer is asked"
 ],
 [
  "{ const i = await pickOption(`${c.name}: ${G.",
  "{ const i = await qOpt(chooser, `${c.name}: ${G.",
  "a player at another computer is asked"
 ],
 [
  "pe.\"\n        if (!human && !pl.bot) { manual++; say(`do this p",
  "pe.\"\n        if (!human && !(!human)) { manual++; say(`do this p",
  "a player at another computer is asked"
 ],
 [
  " v = String(await askText(`${c.name}: ",
  " v = String(await qText(c.p, `${c.name}: ",
  "a player at another computer is asked"
 ],
 [
  "rder = (await arrangeCards(`${c.nam",
  "rder = (await qArrange(c.p, `${c.nam",
  "a player at another computer is asked"
 ],
 [
  ";\n          while (left.length > 1) { const i = await pickOption(`${c.name}: which card goes ${order.length ? 'ne",
  ";\n          while (left.length > 1) { const i = await qOpt(c.p, `${c.name}: which card goes ${order.length ? 'ne",
  "a player at another computer is asked"
 ],
 [
  "        say(`${pl.name} ${s.from === 'all' ? 'puts' : 'returns'} ${xs.length ? (xs.length > 8",
  "        r2grpOf(c, s, xs.map(x => ({ x })));\n        say(`${pl.name} ${s.from === 'all' ? 'puts' : 'returns'} ${xs.length ? (xs.length > 8",
  "“Return all artifact cards from your graveyard to the battlefield. They gain haste” (Wake the Past)"
 ],
 [
  "{ const i = await pickOption(`${c.name}: bols",
  "{ const i = await qOpt(c.p, `${c.name}: bols",
  "a player at another computer is asked"
 ],
 [
  "canControl(who) && hosts.length > 1) { const i = await pickOption(",
  "canAsk(who) && hosts.length > 1) { const i = await qOpt(who, ",
  "a player at another computer is asked"
 ],
 [
  "(human) { const i = await pickOption(`${c.name}: cast which $",
  "(human) { const i = await qOpt(c.p, `${c.name}: cast which $",
  "a player at another computer is asked"
 ],
 [
  "}\n        else if (!pl.bot) { say(`${pl.name} may ",
  "}\n        else if (!(!human)) { say(`${pl.name} may ",
  "a player at another computer is asked"
 ],
 [
  "pl.bot) go = true; else if (human) go = (await pickOption(",
  "!human) go = true; else if (human) go = (await qOpt(c.p, ",
  "a player at another computer is asked"
 ],
 [
  "const got = await pickCards(`${c.name}: choo",
  "const got = await qCards(c.p, `${c.name}: choo",
  "a player at another computer is asked"
 ],
 [
  "      if (!q.bot && canControl(i) && opts.length > 1) { const j = await pickOption(`${c.name}: ${q.name}, b",
  "      if (!q.bot && canAsk(i) && opts.length > 1) { const j = await qOpt(i, `${c.name}: ${q.name}, b",
  "a player at another computer is asked"
 ],
 [
  "an) { const j = await pickOption(`${c.name}: choo",
  "an) { const j = await qOpt(c.p, `${c.name}: choo",
  "a player at another computer is asked"
 ],
 [
  "        if (!gq.bot && !canControl(gp)) { say(`${gq.name} may pay ${s.mana} to copy ${c.name}, by hand`); break; }",
  "",
  "nothing is left by hand: the player is asked, or the game chooses"
 ],
 [
  "gq.bot ? nth < 6 : await confirmBox(",
  "gq.bot || !canAsk(gp) ? !!gq.bot && nth < 6 : await qYes(gp, ",
  "a player at another computer is asked"
 ],
 [
  "canControl(o) ? !(await confirmBox(",
  "canAsk(o) ? !(await qYes(o, ",
  "a player at another computer is asked"
 ],
 [
  "e : await confirmBox(`${cpl.n",
  "e : await qYes(c.p, `${cpl.n",
  "a player at another computer is asked"
 ],
 [
  "{ say(`${pl.name} ${s.gain ? 'gains' : 'loses'} life equal to its mana value — do this part by hand`); break; }",
  "{ none(s); break; }",
  "nothing was found: nothing happens, nobody has to do anything by hand"
 ],
 [
  "canControl(q) && await confirmBox(`${q",
  "canAsk(q) && await qYes(q, `${q",
  "a player at another computer is asked"
 ],
 [
  "&& !canControl(q)) { say(",
  "&& !canAsk(q)) { say(",
  "a player at another computer is asked"
 ],
 [
  "l;\n        if (!pl.bot && !human) { sa",
  "l;\n        if (!(!human) && !human) { sa",
  "a player at another computer is asked"
 ],
 [
  "pl.bot) co",
  "!human) co",
  "a player at another computer is asked"
 ],
 [
  "lse { const j = await pickOption(`${c.name}: choo",
  "lse { const j = await qOpt(c.p, `${c.name}: choo",
  "a player at another computer is asked"
 ],
 [
  " {\n        if (!pl.bot && !human) { sa",
  " {\n        if (!(!human) && !human) { sa",
  "a player at another computer is asked"
 ],
 [
  "&& (pl.bot ? true : await confirmBox(`${c",
  "&& (!human ? true : await qYes(c.p, `${c",
  "a player at another computer is asked"
 ],
 [
  "     if (!human && !pl.bot) { say(`${pl.name} reve",
  "     if (!human && !(!human)) { say(`${pl.name} reve",
  "a player at another computer is asked"
 ],
 [
  "pl.bot ? pl.life <= 12 : !(await confirmBox(",
  "!human ? pl.life <= 12 : !(await qYes(c.p, ",
  "a player at another computer is asked"
 ],
 [
  "prog = sx.abil ? null : spellProgOf(sx), old = Array.isArray(sx.tg) ? sx.tg : []",
  "prog = sx.abil ? effectProgram(sx.abil.text) : spellProgOf(sx), tg0 = sx.abil ? sx.abil.tg : sx.tg, old = Array.isArray(tg0) ? tg0 : []",
  "new targets for an ability on the stack"
 ],
 [
  "pl.bot)) { say(`${pl.name} chooses new targets for ${sx.card.name} — do this part by hand`); break; }",
  "(!human))) { say(`the targets of ${sx.card.name} can't be changed`); break; }",
  "a player at another computer is asked"
 ],
 [
  "candidates(sp, f.p, sx)",
  "candidates(sp, f.p, sx.abil ? (findInst(sx.abil.src) || {}).x || sx : sx)",
  "new targets for an ability on the stack"
 ],
 [
  "k = await pickTarget(`${c",
  "k = await qTarget(c.p, `${c",
  "a player at another computer is asked"
 ],
 [
  "sx.tg = next;",
  "if (sx.abil) sx.abil.tg = next; else sx.tg = next;",
  "new targets for an ability on the stack"
 ],
 [
  "onst uids = await pickCards(`${c.name}: disc",
  "onst uids = await qCards(c.p, `${c.name}: disc",
  "a player at another computer is asked"
 ],
 [
  "lse if (pl.bot) { cons",
  "lse if (!human) { cons",
  "a player at another computer is asked"
 ],
 [
  "         if (human) { const i = await pickOption(`${c.name}: which color?`, cols.",
  "         if (human) { const i = await qOpt(c.p, `${c.name}: which color?`, cols.",
  "a player at another computer is asked"
 ],
 [
  "an) { const i = await pickOption(`${c.name}: which ba",
  "an) { const i = await qOpt(c.p, `${c.name}: which ba",
  "a player at another computer is asked"
 ],
 [
  "an ? String(await askText(`${c.name}: ",
  "an ? String(await qText(c.p, `${c.name}: ",
  "a player at another computer is asked"
 ],
 [
  "et) await pickOption(`${c",
  "et) await qOpt(c.p, `${c",
  "a player at another computer is asked"
 ],
 [
  "else if (human) { const i = await pickOption(`${c.name}: protection from ",
  "else if (human) { const i = await qOpt(c.p, `${c.name}: protection from ",
  "a player at another computer is asked"
 ],
 [
  "uman) { i = await pickOption(`${c.name}: whic",
  "uman) { i = await qOpt(c.p, `${c.name}: whic",
  "a player at another computer is asked"
 ],
 [
  "        if (f.x.cmdr) { say(`${f.x.card.name} is a commander: flicker it by hand`); continue; }",
  "",
  "a commander is flickered like any other permanent"
 ],
 [
  "an) { const i = await pickOption(`${c.name}: put ",
  "an) { const i = await qOpt(c.p, `${c.name}: put ",
  "a player at another computer is asked"
 ],
 [
  "          else if (!pl.bot) { say(`${pl.name} puts",
  "          else if (!(!human)) { say(`${pl.name} puts",
  "a player at another computer is asked"
 ],
 [
  "f = human ? await pickPlayer(`${c.name}: the ",
  "f = human ? await qPlayer(c.p, `${c.name}: the ",
  "a player at another computer is asked"
 ],
 [
  "{ const j = await pickOption(`${c.name}: retu",
  "{ const j = await qOpt(c.p, `${c.name}: retu",
  "a player at another computer is asked"
 ],
 [
  "{ manual++; say(`do this part by hand: it gains ${s.kw}`); break; }",
  "{ none(s); break; }",
  "nothing was found: nothing happens, nobody has to do anything by hand"
 ],
 [
  "g.x.kwT = [...new Set([...(g.x.kwT || []), s.kw])]",
  "g.x.kwP = [...new Set([...(g.x.kwP || []), s.kw])]",
  "\"That token gains haste.\" has no end (Helm of the Host, Desert Warfare)"
 ],
 [
  "canControl(q) && !(await confirmBox(",
  "canAsk(q) && !(await qYes(q, ",
  "a player at another computer is asked"
 ],
 [
  "n ? await pickOption(titl",
  "n ? await qOpt(c.p, titl",
  "a player at another computer is asked"
 ],
 [
  "else for (let j = 0; j < n; j++)",
  "else if (cols.length === 2 && n > 3) got = await r2split(c.name, cols, n, human);\n          else for (let j = 0; j < n; j++)",
  "one question instead of one for each mana"
 ],
 [
  "if (s.opts.length > 1) i = human ? await pickOption(",
  "if (s.each && s.handOf == null && s.opts.length > 1 && s.opts.every(o => o.length === 1)) { got = e1Dawn(c.p, await r2split(c.name, s.opts, Math.max(0, cnt(s.each) || 0), human)); for (const ch of got) po[ch]++; c.addedMana = got; say(got ? `${pl.name} adds ${manaStr(got)}` : 'adds no mana'); break; }\n          if (s.opts.length > 1) i = human ? await qOpt(c.p, ",
  "\"Add {B} or {G} for each …\": the colour is chosen for each of them (Culling Ritual, Muerra)"
 ],
 [
  " }\n        if (!pl.bot && !human) { say('t",
  " }\n        if (!(!human) && !human) { say('t",
  "a player at another computer is asked"
 ],
 [
  "{ const i = await pickOption(`${c.name}: time",
  "{ const i = await qOpt(c.p, `${c.name}: time",
  "a player at another computer is asked"
 ],
 [
  "k;\n        if (!pl.bot && !human) { sa",
  "k;\n        if (!(!human) && !human) { sa",
  "a player at another computer is asked"
 ],
 [
  " && human ? await pickPlayer(`${c.name}: fate",
  " && human ? await qPlayer(c.p, `${c.name}: fate",
  "a player at another computer is asked"
 ],
 [
  "{ const i = await pickOption(`${c.name}: fate",
  "{ const i = await qOpt(c.p, `${c.name}: fate",
  "a player at another computer is asked"
 ],
 [
  " && human ? await pickPlayer(`${c.name}: clas",
  " && human ? await qPlayer(c.p, `${c.name}: clas",
  "a player at another computer is asked"
 ],
 [
  "canControl(i) ? false : await confirmBox(",
  "canAsk(i) ? false : await qYes(i, ",
  "a player at another computer is asked"
 ],
 [
  "x])).values()];\n          const i = await pickOption(`${c.name}: pick the ${s.what} card that",
  "x])).values()];\n          const i = await qOpt(c.p, `${c.name}: pick the ${s.what} card that",
  "a player at another computer is asked"
 ],
 [
  "pl.bot || (human && await confirmBox(`${c",
  "!human || (human && await qYes(c.p, `${c",
  "a player at another computer is asked"
 ],
 [
  "uman) { i = await pickOption(`${c.name}: choo",
  "uman) { i = await qOpt(c.p, `${c.name}: choo",
  "a player at another computer is asked"
 ],
 [
  "ll) { manual++; say(`do this part by hand: ${oneLine(s.text, 160)}`); break; }    ",
  "ll) { none(s); break; }    ",
  "nothing was found: nothing happens, nobody has to do anything by hand"
 ],
 [
  "await confirmBox(`${f",
  "await qYes(c.p, `${f",
  "a player at another computer is asked"
 ],
 [
  "await pickPlayer(`${f",
  "await qPlayer(c.p, `${f",
  "a player at another computer is asked"
 ],
 [
  "x[s.f] = turnKey();",
  "x[s.f] = turnKey(); if (s.f === 'lureT') { if (/your opponents control/i.test(s.text || '')) x.lureX = { t: turnKey(), p: c.p }; else delete x.lureX; }",
  "\"creatures your opponents control able to block that creature\""
 ],
 [
  "length > 1) { const i = await pickOption(`${c.name}: which card gains",
  "length > 1) { const i = await qOpt(c.p, `${c.name}: which card gains",
  "a player at another computer is asked"
 ],
 [
  ".bot && canControl(i)) { const j = await pickOption(`${c.name} —",
  ".bot && canAsk(i)) { const j = await qOpt(i, `${c.name} —",
  "a player at another computer is asked"
 ],
 [
  "canControl(f.p) ? await confirmBox(",
  "canAsk(f.p) ? await qYes(f.p, ",
  "a player at another computer is asked"
 ],
 [
  "p = await confirmBox(`${c",
  "p = await qYes(c.p, `${c",
  "a player at another computer is asked"
 ],
 [
  "pl.bot) ta",
  "!human) ta",
  "a player at another computer is asked"
 ],
 [
  "pl.bot || !human ? true : await confirmBox(",
  "!human || !human ? true : await qYes(c.p, ",
  "a player at another computer is asked"
 ],
 [
  "pl.bot || (human && await confirmBox(`Dis",
  "!human || (human && await qYes(c.p, `Dis",
  "a player at another computer is asked"
 ],
 [
  "{ const i = await pickOption(`${c.name}: blig",
  "{ const i = await qOpt(c.p, `${c.name}: blig",
  "a player at another computer is asked"
 ],
 [
  " const ix = await pickMany(`${c.name}: whic",
  " const ix = await qMany(c.p, `${c.name}: whic",
  "a player at another computer is asked"
 ],
 [
  "      let y = null;\n        if (pl.bot) y = pool.slice().sort((a, b) => pt",
  "      let y = null;\n        if (!human) y = pool.slice().sort((a, b) => pt",
  "a player at another computer is asked"
 ],
 [
  "if (await confirmBox(`${c",
  "if (await qYes(c.p, `${c",
  "a player at another computer is asked"
 ],
 [
  "{ const i = await pickOption(`${c.name}: soul",
  "{ const i = await qOpt(c.p, `${c.name}: soul",
  "a player at another computer is asked"
 ],
 [
  "canControl(q) && await confirmBox(`${w",
  "canAsk(q) && await qYes(q, `${w",
  "a player at another computer is asked"
 ],
 [
  "{ const i = await pickOption(`${c.name}: enli",
  "{ const i = await qOpt(c.p, `${c.name}: enli",
  "a player at another computer is asked"
 ],
 [
  " 1) { const i = await pickOption(`${c.name}: which cr",
  " 1) { const i = await qOpt(c.p, `${c.name}: which cr",
  "a player at another computer is asked"
 ],
 [
  "else if (!human && !pl.bot) { say(`${pl.name} choo",
  "else if (!human && !(!human)) { say(`${pl.name} choo",
  "a player at another computer is asked"
 ],
 [
  "top.length > 1) { const i = await pickOption(`${c.name}: exile which card",
  "top.length > 1) { const i = await qOpt(c.p, `${c.name}: exile which card",
  "a player at another computer is asked"
 ],
 [
  "se if (!pl.bot && !hum",
  "se if (!(!human) && !hum",
  "a player at another computer is asked"
 ],
 [
  "t = human ? await confirmBox(`${c.name}: ",
  "t = human ? await qYes(c.p, `${c.name}: ",
  "a player at another computer is asked"
 ],
 [
  "pl.bot)) { manual++; say(`do this part by hand: ${oneLine(s.text, 160)}`); lastCond",
  "(!human))) { none(s); lastCond",
  "a player at another computer is asked"
 ],
 [
  "  const i = await pickOption(`${c.name}: ${es",
  "  const i = await qOpt(c.p, `${c.name}: ${es",
  "a player at another computer is asked"
 ],
 [
  "hp) { manual++; say(`do this part by hand: ${oneLine(s.text, 160)}`); break; }\n   ",
  "hp) { none(s); break; }\n   ",
  "nothing was found: nothing happens, nobody has to do anything by hand"
 ],
 [
  " 1) { const i = await pickOption(`${c.name}: choo",
  " 1) { const i = await qOpt(c.p, `${c.name}: choo",
  "a player at another computer is asked"
 ],
 [
  "th) { manual++; say(`do this part by hand: ${oneLine(s.text, 160)}`); break; }\n   ",
  "th) { none(s); break; }\n   ",
  "nothing was found: nothing happens, nobody has to do anything by hand"
 ],
 [
  "{ const i = await pickOption(`${c.name}: popu",
  "{ const i = await qOpt(c.p, `${c.name}: popu",
  "a player at another computer is asked"
 ],
 [
  "canControl(f.p); le",
  "canAsk(f.p); le",
  "a player at another computer is asked"
 ],
 [
  "|| (mine && await confirmBox(`${c.name}: ",
  "|| (mine && await qYes(f.p, `${c.name}: ",
  "a player at another computer is asked"
 ],
 [
  "0 : mine && await confirmBox(`${c.name}: ",
  "0 : mine && await qYes(f.p, `${c.name}: ",
  "a player at another computer is asked"
 ],
 [
  " && mine && await confirmBox(`${c.name}: ",
  " && mine && await qYes(f.p, `${c.name}: ",
  "a player at another computer is asked"
 ],
 [
  "r = await pickCards(`${c",
  "r = await qCards(c.p, `${c",
  "a player at another computer is asked"
 ],
 [
  "(human) { const i = await pickOption(`${c.name}: choose a ${q",
  "(human) { const i = await qOpt(c.p, `${c.name}: choose a ${q",
  "a player at another computer is asked"
 ],
 [
  "x])).values()];\n          const i = await pickOption(`${c.name}: pick the ${s.what} card to c",
  "x])).values()];\n          const i = await qOpt(c.p, `${c.name}: pick the ${s.what} card to c",
  "a player at another computer is asked"
 ],
 [
  "canControl(i) && cands.length > 1) { const k = await pickOption(",
  "canAsk(i) && cands.length > 1) { const k = await qOpt(i, ",
  "a player at another computer is asked"
 ],
 [
  "canControl(i)) sa",
  "canAsk(i)) sa",
  "a player at another computer is asked"
 ],
 [
  "{ const i = await pickOption(`${c.name}: draw",
  "{ const i = await qOpt(c.p, `${c.name}: draw",
  "a player at another computer is asked"
 ],
 [
  ") { const got = await pickCards(`${c.name}: put any ",
  ") { const got = await qCards(c.p, `${c.name}: put any ",
  "a player at another computer is asked"
 ],
 [
  "pl.bot) xs",
  "!human) xs",
  "a player at another computer is asked"
 ],
 [
  "> 1)) { const got = await pickCards(`${c.name}: put ${s.",
  "> 1)) { const got = await qCards(c.p, `${c.name}: put ${s.",
  "a player at another computer is asked"
 ],
 [
  ".bot && canControl(i)) { const j = await pickOption(`${c.name}: ",
  ".bot && canAsk(i)) { const j = await qOpt(i, `${c.name}: ",
  "a player at another computer is asked"
 ],
 [
  "th > 1) { const i = await pickOption(`${c.name}: put which co",
  "th > 1) { const i = await qOpt(c.p, `${c.name}: put which co",
  "a player at another computer is asked"
 ],
 [
  "if (!s) return null;\n   ",
  "if (!s || rx('\\\\b(?:creatures?|permanents?) (?:blocking|attacking) (?:enchanted|equipped)\\\\b|^blocking (?:enchanted|equipped)\\\\b').test(s)) return null;\n   ",
  "\"creatures blocking enchanted creature\" was read as creatures that are blocking and enchanted (Coils of the Medusa, Plasma Caster, Curse of Hospitality)"
 ],
 [
  "m => [{ m: 'same', of: 'type' }]",
  "m => [{ m: 'same', of: rx('land').test(m[0]) ? 'land type' : rx('card').test(m[0]) ? 'card type' : 'type' }]",
  "cards that share a land type or a card type are not compared by creature type (Myriad Landscape)"
 ],
 [
  "oth: c.oth || rx('^other ').test(q[2]) ? 1 : 0, not: neg ? 1 : 0 };",
  "oth: c.oth || rx('^other ').test(q[2]) ? 1 : 0, not: neg ? 1 : 0, ...(rx('^(?:your |all )?(?:opponents|players)(?: of yours)?$').test(m[1]) ? { tot: 1 } : rx('^each ').test(m[1]) ? { evr: 1 } : {}) };",
  "\"your opponents control no creatures\" is about all of them together, \"each opponent controls\" about every one (Kezzerdrix, Chevill, Erebos's Titan)"
 ],
 [
  "'^reveal the creature type you chose$').test(t)) return add(cost, { k: 's2', v: 'say', n: 0, t: 'reveal the creature type you chose'",
  "'^reveal the (?:creature type|player) you chose$').test(t)) return add(cost, { k: 's2', v: 'say', n: 0, t: t.toLowerCase()",
  "Guardian Archon: protection from the chosen player until end of turn"
 ],
 [
  "// cards in hand",
  "// cards in hand\n    if (rx('^reveal your hand$').test(t)) return add(cost, { k: 's2', v: 'say', n: 0, hand: 1, t: 'reveal your hand' });\n    if ((m = t.match(rx('^put (an?|\\\\w+) cards? from your (hand|graveyard) on (?:the )?(top|bottom) of your library$'))) && (a = nu(m[1]))) return own(cost, t, { v: 'lib', z: m[2].toLowerCase(), n: a, ...(rx('bottom').test(m[3]) ? { bot: 1 } : {}) });",
  "costs that start with \"Reveal\" or \"Put a card\" (Stalking Leonin, Penance, Leashling, Void Maw …)"
 ],
 [
  "|if this card is suspended|",
  "|if this card is suspended|if this card is exiled|",
  "an ability given to an exiled card (Q, Stacking the Deck)"
 ],
 [
  "[{ m: 'e3tag', t: 'died' }]",
  "[{ m: 'way', v: 'died' }]",
  "\"for each creature that died this way\" looked on the battlefield (Mogg Infestation, Reign of Terror, Hellfire)"
 ],
 [
  "[\"dealt damage by (?:~|this creature) this turn$\"",
  "[\"dealt damage this turn by an? ([a-z-]+) you controlled$\", m => ({ t: 'r2hb', v: m[1].toLowerCase() })],\n    [\"dealt damage by (?:~|this creature) this turn$\"",
  "Shelob: \"dealt damage this turn by a Spider you controlled\""
 ],
 [
  "TT(['{%} commits? a crime'], e => ({ ev: 'kw', k: 'crime', by: e['%'] }));",
  "TT(['{%} commits? a crime'], e => ({ ev: 'kw', k: 'crime', by: e['%'] })); TT(['{%} faces? a dilemma'], e => ({ ev: 'kw', k: 'dilemma', by: e['%'] }));",
  "trigger: whenever you face a dilemma"
 ],
 [
  "if (X.tags[v]) return X.tags[v];",
  "if (X.tags[v]) return X.tags[v]; if (v === 'died') return [...new Set([...(X.tags.destroyed || []), ...(X.tags.sacrificed || [])])].filter(u => { const f = findInst(u); return f ? f.zone === 'graveyard' : !!X.snap[u]; });",
  "the same"
 ],
 [
  "v = l.includes(x.blk) || (x.blkX || []).some(u => l.includes(u)); break; }",
  "const b = EXP.r2b(x); v = l.includes(b.blk) || (b.blkX || []).some(u => l.includes(u)); break; }",
  "who blocked whom, at end of combat too"
 ],
 [
  "v = l.some(o => o.x.blk === x.uid || (o.x.blkX || []).includes(x.uid)); break; }",
  "v = l.some(o => { const b = EXP.r2b(o.x); return b.blk === x.uid || (b.blkX || []).includes(x.uid); }); break; }",
  "who blocked whom, at end of combat too"
 ],
 [
  "v = l.some(o => o.x.blk === x.uid || (o.x.blkX || []).includes(x.uid) || x.blk === o.uid || (x.blkX || []).includes(o.uid)); break; }",
  "const d = EXP.r2b(x); v = l.some(o => { const b = EXP.r2b(o.x); return b.blk === x.uid || (b.blkX || []).includes(x.uid) || d.blk === o.uid || (d.blkX || []).includes(o.uid); }); break; }",
  "who blocked whom, at end of combat too"
 ],
 [
  ".map(ref).filter(Boolean).map(r => ({ ...r, past: 1 }))",
  ".map(u => ref(u) || (m && !m.not && !(f.h && f.h.card) ? ghost(X, u) : null)).filter(Boolean).map(r => ({ ...r, past: 1 }))",
  "tokens destroyed, exiled or sacrificed this way were not counted (Fumigate, Decree of Pain, Terastodon wordings)"
 ],
 [
  ".ty === 'spe",
  ".ty && rx('\\\\bability\\\\b').test(o.ty) && X.c.spell != null) { const s = ref(X.c.spell); if (s && s.zone === 'stack') return [s]; }\n        if (o.ty === 'spe",
  "\"copy that ability\", \"that spell or ability\": the one that set the trigger off (Rings of Brighthearth, Kurkesh)"
 ],
 [
  "return R(X.pile).filter(r => !X.taken[r.uid]);",
  "if (!X.pile.length && X.it.length === 1 && X.hist.length > 1) { const h = X.hist[X.hist.length - 2]; if (h.length > 1 && h.includes(X.it[0])) return R(h.filter(u => u !== X.it[0])); } return R(X.pile).filter(r => !X.taken[r.uid]);",
  "'the other' of two chosen creatures after one of them was used (Cannibalize)"
 ],
 [
  "return inv(P.some(p => OPS[c.op](s1Cn(X, c.f, l.filter(r => r.p === p)), num(X, c.n)))); }",
  "if (c.tot) return inv(OPS[c.op](s1Cn(X, c.f, l.filter(r => P.includes(r.p))), num(X, c.n))); return inv(P[c.evr ? 'every' : 'some'](p => OPS[c.op](s1Cn(X, c.f, l.filter(r => r.p === p)), num(X, c.n)))); }",
  "the same"
 ],
 [
  "case 'way': { const l = wayL(X, c.v)",
  "case 'way': { if (c.f && !c.not && EXP.r2way) EXP.r2way(X, c); const l = wayL(X, c.v)",
  "\"If you put a … card into your graveyard this way, put that card into your hand.\": that card was not known (Enlightened Confidant, Chandra, Chill of Compliance)"
 ],
 [
  "L.d.of === 'p' ? 'p' + r.p : L.d.of === 'name' ? nameOf(r) : L.d.of === 'type' ? subsIn(cardTy(X, r)).join(' ') : statOf(X, r, L.d.of)))).size === l.length) && (!L.s || l.length < 2 || l.every(r => L.s.of === 'p' ? r.p === l[0].p : shareOK(X, L.s.of === 'name' ? 'name' : 'creature type', r, l[0])))",
  "L.d.of === 'p' ? 'p' + r.p : L.d.of === 'r2ct' ? r.uid : L.d.of === 'name' ? nameOf(r) : L.d.of === 'type' ? subsIn(cardTy(X, r)).join(' ') : statOf(X, r, L.d.of)))).size === l.length) && (!L.d || L.d.of !== 'r2ct' || l.every((r, i) => l.slice(i + 1).every(o => !shareOK(X, 'creature type', r, o)))) && (!L.s || l.length < 2 || l.every(r => L.s.of === 'p' ? r.p === l[0].p : L.s.of === 'th' ? statOf(X, r, 'th') === statOf(X, l[0], 'th') : shareOK(X, L.s.of === 'type' ? 'creature type' : L.s.of, r, l[0])))",
  "creatures that share no creature type (Rivals' Duel)"
 ],
 [
  "['edict', 'destroy'].includes(q.op)",
  "['edict', 'destroy', 'sacAny'].includes(q.op)",
  "\"Sacrifice any number of …\": what was sacrificed this way"
 ],
 [
  "for (const p of l) { if (!alive(p)) continue; gt.start(); X.by = p;",
  "const r2n = X.n; for (const p of l) { if (!alive(p)) continue; if (l.length > 1 && n.s && EXP.r2half(n.s)) X.n = r2n; gt.start(); X.by = p;",
  "\"you and that player each draw half that many cards\": the same number for both (Sokrates)"
 ],
 [
  "async let(X, n) { ",
  "async let(X, n) { EXP.r2letP(X, n); ",
  "\"target opponent, where X is … that player's hand\": the target"
 ],
 [
  "const l = await resolveSeats(X, n.who || { p: 'you' }), b = X.by; let any = false;",
  "const any1 = !!n.who && n.who.p === 'one' && n.who.any === 1, l = any1 ? inOrder(G.players.map((_, i) => i).filter(i => alive(i) && (!n.who.opp || i !== X.me))).filter(i => { if (!n.who.if) return true; const w = X.thatP; X.thatP = i; const r = cond(X, n.who.if); X.thatP = w; return r; }) : await resolveSeats(X, n.who || { p: 'you' }), L1 = any1 ? 1 : l.length, b = X.by; let any = false;",
  "\"any opponent may …\": each of them is asked, in turn order, until one does"
 ],
 [
  "if (!alive(p)) continue; X.b",
  "if (!alive(p)) continue; if (any1) { if (any) break; X.oneP = { ...(X.oneP || {}), x: p }; } X.b",
  "\"any opponent may …\": each of them is asked, in turn order, until one does"
 ],
 [
  " && l.length > 1) aw",
  " && L1 > 1) aw",
  "\"any opponent may …\": each of them is asked, in turn order, until one does"
 ],
 [
  "if (l.length > 1 || ",
  "if (L1 > 1 || ",
  "\"any opponent may …\": each of them is asked, in turn order, until one does"
 ],
 [
  "l.length <= 1",
  "L1 <= 1",
  "\"any opponent may …\": each of them is asked, in turn order, until one does"
 ],
 [
  "const tg = (X.c.tg || [])",
  "if (n.prog.steps.some(s => s.op === 'aim')) tag(X, 'chosen', (X.c.tg || []).slice(n.off || 0, (n.off || 0) + n.prog.T.length).filter(t => t && t.k !== 'player').map(t => t.uid)); const tg = (X.c.tg || [])",
  "\"the chosen creatures\""
 ],
 [
  "const l = refsOf(X, n.o), k =",
  "const l = refsOf(X, n.o).filter(r => !(n.o.other && n.o.f && n.o.f.e1s && OX.T1.cause && r.uid === OX.T1.cause.sk)), k =",
  "\"copy all other … abilities you control\" copied the very ability that was resolving, for ever (Ulalek, Fused Atrocity)"
 ],
 [
  "(X, X.by, un",
  "(X, p === X.by && EXP.r2agent(p) != null ? EXP.r2agent(p) : X.by, un",
  "Opposition Agent"
 ],
 [
  "    us.f",
  "    if (us.length && w.includes(X.by) && await EXP.r2take(X.by, us.filter(u => (ref(u) || {}).p === X.by))) us.splice(0, us.length, ...us.filter(u => (ref(u) || {}).zone === 'library'));\n      us.f",
  "Opposition Agent"
 ],
 [
  "const s = n.s ? refsOf(X, n.s) : []",
  "const s = n.s ? EXP.r2src(X, n.s) : []",
  "\"it deals 1 damage\": the token that did it is gone (Splintering Wind)"
 ],
 [
  "rx('\"p\":\"that\"|\"seat\":1').test(JSON.stringify(q)); let am = T.map(t => { if (t.d != null) return t.d; if (t.pl == null || (T.length < 2 && !t.own) || !perP(part.n)) return N;",
  "rx('\"p\":\"(?:that|one)\"|\"seat\":1').test(JSON.stringify(q)); const oP0 = X.oneP; let am = T.map(t => { if (t.d != null) return t.d; if (t.pl == null || (T.length < 2 && !t.own) || !perP(part.n)) return N; X.oneP = { ...(oP0 || {}), x: t.pl };",
  "\"to each player equal to the number of artifacts they controlled …\" counted for the caster (Builder's Bane)"
 ],
 [
  "        if (part.div === 'even') am",
  "        X.oneP = oP0; if (part.div === 'even') am",
  "the same"
 ],
 [
  "async pump(X, n) {",
  "async pump(X, n) {\n      if (n.dur === 'ever' && n.kw && n.kw.ab && n.kw.ab.length && n.s) for (const r of refsOf(X, n.s)) if (r.zone === 'exile') EXP.r2give(X, r, n.kw.ab);",
  "an ability given to an exiled card (Q, Stacking the Deck)"
 ],
 [
  "t.replace(rx('\\\\bthis token\\\\b', 'g'), '~')) : ",
  "r2tok(t)) : ",
  "\"this token\" inside a nested ability means the token made by it"
 ],
 [
  "t.replace(rx('\\\\bthis token\\\\b', 'g'), '~'))]; ",
  "r2tok(t))]; ",
  "\"this token\" inside a nested ability means the token made by it"
 ],
 [
  "if (op === 'edict' && gone.length)",
  "if ((op === 'edict' || op === 'sacAny') && gone.length)",
  "the same"
 ],
 [
  "for (;;) { X.again = 0; EXP.anyFirst(X, st.l);",
  "{ const f0 = prog.r2iv && st.l.length > 1 ? st.l[0] : null; if (f0 && f0.a === 'if' && !f0.els && !f0.alt && !f0.post && !(f0.c && f0.c.e1t) && !TEST.force && !cond(X, f0.c)) { say(X, 'nothing happens (what the ability asks for is not true)'); return; } }\n    for (;;) { X.again = 0; EXP.anyFirst(X, st.l);",
  "the \"if\" right after a trigger is asked for the whole ability, not only for its first sentence"
 ],
 [
  "l.push({ uid: x.uid, ty:",
  "l.push({ ...(/\\bLand\\b/.test(typeOf(x)) ? { mk: [...new Set(manaNow(x).flatMap(a => a.opts.flatMap(o => [...o])))].join('') } : {}), uid: x.uid, ty:",
  "what mana a sacrificed land could make (Squandered Resources)"
 ],
 [
  "m.of === 'type' ? String(typeOf(r.x))",
  "m.of === 'card type' ? typesIn(typeOf(r.x)) : m.of === 'type' || m.of === 'land type' ? String(typeOf(r.x))",
  "the count follows the same words"
 ],
 [
  "case 'hand': s2Tog(",
  "case 'lib': { for (const g of live) moveInst(g.x.uid, g.x.owner, 'library', part.bot ? 'bottom' : 'top'); return 'put ' + (part.z === 'graveyard' ? names : live.length + ' card' + (live.length === 1 ? '' : 's') + ' from hand') + (part.bot ? ' on the bottom of the library' : ' on top of the library'); }\n      case 'hand': s2Tog(",
  "costs that start with \"Reveal\" or \"Put a card\" (Stalking Leonin, Penance, Leashling, Void Maw …)"
 ],
 [
  "case 'say': return ",
  "case 'say': return part.hand ? 'revealed the hand: ' + (pl.z.hand.map(y => y.card.name).join(', ') || 'no cards') : rx('player').test(part.t) ? 'revealed the player chosen: ' + (G.players[x0.chosenP] ? G.players[x0.chosenP].name : 'nobody') : ",
  "costs that start with \"Reveal\" or \"Put a card\" (Stalking Leonin, Penance, Leashling, Void Maw …)"
 ],
 [
  "if (has('if this card is suspended'))",
  "if (has('if this card is suspended') || has('if this card is exiled'))",
  "an ability given to an exiled card (Q, Stacking the Deck)"
 ],
 [
  "if (c.o === 'if this card is suspended') {",
  "if (c.o === 'if this card is exiled') { const f = findInst(x.uid); if (!f || f.zone !== 'exile') return 'That ability can be used only while the card is exiled'; }\n      if (c.o === 'if this card is suspended') {",
  "an ability given to an exiled card (Q, Stacking the Deck)"
 ],
 [
  "canControl(by) && await confirmBox(",
  "canAsk(by) && await qYes(by, ",
  "a player at another computer is asked"
 ],
 [
  "if (noRegen || x.noRegenT === turnKey()) continue;",
  "if (noRegen || x.noRegenT === turnKey() || r2noReg(x)) continue;",
  "Bone Shaman"
 ],
 [
  "    if (rx('^note your life total$').test(b))",
  "    if ((m = b.match(rx('^r2ent (unleash|tribute|amplify)(?: (\\\\d+))?$')))) return N({ a: 'r2ent', k: m[1].toLowerCase(), n: +m[2] || 1 });\n    if (rx('^note your life total$').test(b))",
  "the same"
 ],
 [
  "= 'room'",
  "= 'r2') v = EXP.r2xt(s, e, src, q, on, head, ctx); else if (s.ev === 'room'",
  "Veyran, Cloud, Panoptic Projektor"
 ],
 [
  "if ((m = l.match(rx('^Equip—(.+?)",
  "if (rx('^Equip—Pay 1 life for each card in your hand\\\\.?$').test(l)) return [s3AbOf({ mana: '', other: [], get life() { return G && G.players[G.active] ? G.players[G.active].z.hand.length : 0; } }, { label: 'Equip — Pay 1 life for each card in your hand' })];\n    if ((m = l.match(rx('^Equip—(.+?)",
  "Hand of Vecna"
 ],
 [
  "    if (rx('^Devour X, where X is the number of creatures devoured this way$').test(l)) return",
  "    if ((m = l.match(rx('^(?:[A-Za-z ]+, )?(devour|tribute|amplify) (\\\\d+)$')))) return [l, 'As ~ enters, ' + (rx('^devour$').test(m[1]) ? 's3devour creature ' : 'r2ent ' + m[1].toLowerCase() + ' ') + m[2] + '.']; if (rx('^(?:[A-Za-z ]+, )?unleash$').test(l)) return [l, 'As ~ enters, r2ent unleash.'];\n    if (rx('^Devour X, where X is the number of creatures devoured this way$').test(l)) return",
  "devour, tribute, amplify and unleash were only asked for when the creature had been cast (not when it was returned from the graveyard, put onto the battlefield or a token), and a 0/0 had died before"
 ],
 [
  "X.s3ent.set.devoured = k;",
  "X.s3ent.set.devoured = k; { const me = X.c.src && X.c.src.card ? X.c.src : null; if (me && EXP.e3Dev) for (const u of X.tags.sacrificed || []) { const f = findInst(u), g = f ? f.x : null; if (g) EXP.e3Dev(me, g); } }",
  "what it devoured is remembered"
 ],
 [
  "if (k === 'ctrl') return !(a && a.p !== c.p);",
  "if (k === 'ctrl') return !(a && a.p !== c.p); if (k === 'r2oth') return !(a && a.k === 'player' && c.k === 'player' && a.p === c.p);",
  "another target player: not the same one (Cultural Exchange)"
 ],
 [
  "if (x.mp && x.mp.e1more && p !== x.mp.e1by) o.addMana(x.mp.e1more);",
  "if (x.mp && x.mp.e1more && p !== x.mp.e1by) o.addMana(x.mp.e1more); if (x.mp && x.mp.r2less && cf) { cf.e1cut = (cf.e1cut || 0) + x.mp.r2less; cf.e1cutW = 'cast with this permission'; }",
  "spells cast this way cost less (Urianger Augurelt)"
 ],
 [
  "'can be spent only ' + n.v",
  "n.v.startsWith('for anything; if it is spent to ') ? 'has an effect when it is spent to ' + n.v.slice(31) : 'can be spent only ' + n.v",
  "the log line for mana with an extra effect reads as a sentence"
 ],
 [
  "{ mana: String(c.mana || '').split(' // ')[0], n: x.e1esc.n",
  "{ mana: x.e1esc.m || String(c.mana || '').split(' // ')[0], n: x.e1esc.n",
  "escape with a cost of its own (The Grim Captain's Locker)"
 ],
 [
  "const e2hist = (X, h) => {",
  "const e2hist = (X, h) => [...EXP.r2hist(X, h), ...e2hist0(X, h)], e2hist0 = (X, h) => {",
  "crimes, scrying and warped spells are not in the event list: asked elsewhere"
 ],
 [
  "const E2A = {};",
  "const E2A = {}; E2A.noPoison = X => { const pl = G.players[X.by], k = pl.poison || 0; pl.poison = 0; X.n = k; X.did = k > 0; G.seq++; say(X, nm(X.by) + ' loses ' + k + ' poison counter' + (k === 1 ? '' : 's')); };",
  "\"loses all poison counters\" was read but nobody did it (Leeches)"
 ],
 [
  "blocksOf(r.x).includes(o.uid) && r.x.blk != null) || (m.w !== 'blocking' && o.x.blk != null && blocksOf(o.x).includes(r.uid)",
  "blocksOf(EXP.r2b(r.x)).includes(o.uid) && EXP.r2b(r.x).blk != null) || (m.w !== 'blocking' && EXP.r2b(o.x).blk != null && blocksOf(EXP.r2b(o.x)).includes(r.uid)",
  "who blocked whom, at end of combat too"
 ],
 [
  "(q.x.blk === r.uid || (!!m.both && r.x.blk === u))",
  "(EXP.r2b(q.x).blk === r.uid || (!!m.both && EXP.r2b(r.x).blk === u))",
  "who blocked whom, at end of combat too"
 ],
 [
  ") + ' until end of turn'); };\n  E3T.p",
  ") + ' until end of turn'); if (n.me && COLOR_WORD[q[0]]) { G.players[X.me].e4ProtC = { k: turnKey(), c: COLOR_WORD[q[0]] }; G.e4PrevC = [...(G.e4PrevC || []).filter(e => e.t === turnKey()), { t: turnKey(), col: COLOR_WORD[q[0]], to: { pl: X.me }, by: 'protection from ' + q[0] }]; } };\n  E3T.p",
  "\"You and each permanent you control gain protection from the color\": the player too"
 ],
 [
  "'crime', 'connive', 'suspected']);",
  "'crime', 'connive', 'suspected', 'dilemma']);",
  "the page tells when a dilemma is faced"
 ],
 [
  "if (n.sp && n.sp.team || n.rnd || n.why) return false;",
  "if (n.rnd || (n.why && n.why !== 'teamwork')) return false;",
  "teamwork can be seen now"
 ],
 [
  "' is in your graveyard\\\\b')",
  "' is (?:the only creature card )?in your graveyard\\\\b')",
  "Nether Spirit never came back"
 ],
 [
  "case 'hurtBy': return",
  "case 'r2hb': return EXP.r2hurt(r.uid, q.v, w.p);\n      case 'hurtBy': return",
  "the same"
 ],
 [
  "(s.kick && !r.x.kicked) ||",
  "(s.kick && !r.x.kicked) || (s.team && !(r.x.cf && r.x.cf.team)) ||",
  "a spell cast using teamwork"
 ],
 [
  " } : d.r, d) && (!n.by || t1WhoOK(w, n.by, d.p, d)) ? { us: [d.r.uid]",
  " } : d.r, d) && (!n.by || t1WhoOK(w, n.by, d.p, d)) && (n.why !== 'teamwork' || r2teamTap(d.r.uid)) ? { us: [d.r.uid]",
  "tapped to pay a teamwork cost"
 ],
 [
  "(d.o[0] && d.o[0] !== 'C' ? d.o[0] : ['W', 'U', 'B', 'R', 'G'].find(c => colorsOf(w.x.card).has(c)) || 'G')",
  "'*'",
  "the player says which colour (Regal Behemoth)"
 ],
 [
  " && canControl(p);\n  dung",
  " && canAsk(p);\n  dung",
  "a player at another computer is asked"
 ],
 [
  "await pickOption((why",
  "await qOpt(p, (why",
  "a player at another computer is asked"
 ],
 [
  "await pickOption(pl.d",
  "await qOpt(p, pl.d",
  "a player at another computer is asked"
 ],
 [
  "&& !pl.e4ProtP &&",
  "&& !pl.e4ProtP && !pl.r2pp &&",
  "Guardian Archon: protection from the chosen player until end of turn"
 ],
 [
  "if (pl.e4ProtP && q != null",
  "if (!t.card && pl.r2pp && pl.r2pp.k === now && pl.r2pp.p === q) { E4PREV--; log('The damage to ' + name + ' is prevented (protection from ' + G.players[q].name + ')', 't'); return 0; }\n  if (pl.e4ProtP && q != null",
  "Guardian Archon: protection from the chosen player until end of turn"
 ],
 [
  "((G.players[i].e4ProtP || []).includes(q) ||",
  "((G.players[i].e4ProtP || []).includes(q) || (G.players[i].r2pp && G.players[i].r2pp.k === turnKey() && G.players[i].r2pp.p === q) ||",
  "Guardian Archon: protection from the chosen player until end of turn"
 ],
 [
  "d);\n  ox",
  "d);\n  if (sk && sk.abil) { sk.abil.aCost = String(co.mana || ''); if (+co.life > 0) sk.abil.aLife = +co.life; if (co.sac || (co.parts || []).some(q => /^sac/i.test(q.k || ''))) sk.abil.aSac = 1; }\n  ox",
  "what was paid for an ability stays known while it is on the stack (Unbound Flourishing, Verrak, Ashnod)"
 ],
 [
  "an);\n  o",
  "an); if (k === 'exert') for (const r of l) r.x.exT = turnKey();\n  o",
  "\"hasn't been exerted this turn\""
 ],
 [
  "text: nameIt(text, sc), pt: ''",
  "text: nameIt(r2show(text), sc), pt: ''",
  "marks meant for the program only (§keepCombat, §pair, §earthBack …) were shown on the stack and in the log"
 ],
 [
  "oneLine(nameIt(text, sc), 150)",
  "oneLine(nameIt(r2show(text), sc), 150)",
  "the same"
 ],
 [
  "G.players[q].bot || !canControl(q) || await confirmBox(",
  "!canAsk(q) || await qYes(q, ",
  "a player at another computer is asked"
 ],
 [
  "G.players[cp].bot ? true : await confirmBox(",
  "!canAsk(cp) ? true : await qYes(cp, ",
  "a player at another computer is asked"
 ],
 [
  "/(you may )?choose (one or both|one or more|one|two|three|any number)/i",
  "/(you may )?choose (one or both|one or more|up to x(?!, where)|one|two|three|any number)/i",
  "\"choose up to X —\" as a trigger"
 ],
 [
  "w === 'one or both' ? 2 : modes.length), min = hm[1] ? 0 :",
  "w === 'one or both' ? 2 : w === 'up to x' ? Math.max(0, Math.min(99, (src && (+src.xv || +src.wasX)) || (a.cfs && +a.cfs.x) || (a.ctx && +a.ctx.x) || 0)) : modes.length), min = hm[1] || w === 'up to x' ? 0 :",
  "\"choose up to X —\" as a trigger"
 ],
 [
  "qp.bot && !canControl(q)",
  "!canAsk(q) && !canAsk(q)",
  "a player at another computer is asked"
 ],
 [
  "qp.bot || await confirmBox(",
  "!canAsk(q) || await qYes(q, ",
  "a player at another computer is asked"
 ],
 [
  "qp.bot) pi",
  "!canAsk(q)) pi",
  "a player at another computer is asked"
 ],
 [
  "canControl(q)) {\n",
  "canAsk(q)) {\n",
  "a player at another computer is asked"
 ],
 [
  "k = await pickMany(`${n",
  "k = await qMany(q, `${n",
  "a player at another computer is asked"
 ],
 [
  "if (!prog.ox && /^(?:if [^,.]+, )?(?:you may have )?it deals?",
  "if (a.kind === 'trig' && /^if [^,]+, /i.test(e) && !/^if (?:you|they|that player|he|she) (?:do|does|don't|doesn't|can't)\\b/i.test(e)) prog = { ...prog, r2iv: 1 };\n    if (!prog.ox && /^(?:if [^,.]+, )?(?:you may have )?it deals?",
  "the \"if\" right after a trigger is asked for the whole ability, not only for its first sentence"
 ],
 [
  "if (!fast && !myMain && !opt.now && !sneakNow) return toast(",
  "if (!fast && !myMain && !opt.now && !sneakNow && !r2teamFl(c, f0.p)) return toast(",
  "as though it had flash if cast using teamwork"
 ],
 [
  "' (a different cost, chosen by hand)'",
  "' (not its printed cost)'",
  "the log said \"chosen by hand\" for a cost the game itself had worked out (Harbinger of the Tides with flash)"
 ],
 [
  "    await teamAsk();\n   ",
  "    await teamAsk(); if (!fast && !myMain && !opt.now && !sneakNow && !opt.free && !(teamXs && teamXs.length) && r2teamFl(c, f0.p)) return toast(`${c.name} can be cast now only by using teamwork`, 3200);\n   ",
  "without teamwork it has no flash"
 ],
 [
  "cf.team = true;",
  "cf.team = teamXs.map(y => y.uid);",
  "which creatures were tapped for teamwork"
 ],
 [
  "await askText(`${G",
  "await qText(+o, `${G",
  "a player at another computer is asked"
 ],
 [
  "ot) { const i = await pickOption(`${name}: remove",
  "ot) { const i = await qOpt(q, `${name}: remove",
  "a player at another computer is asked"
 ],
 [
  " 1) { const i = await pickOption(`${name}: remove",
  " 1) { const i = await qOpt(q, `${name}: remove",
  "a player at another computer is asked"
 ],
 [
  "t got = await pickMany(`${name}: co",
  "t got = await qMany(q, `${name}: co",
  "a player at another computer is asked"
 ],
 [
  "nst i = await pickOption(`${name}: fo",
  "nst i = await qOpt(q, `${name}: fo",
  "a player at another computer is asked"
 ],
 [
  "nst i = await pickOption(`${name}: sa",
  "nst i = await qOpt(q, `${name}: sa",
  "a player at another computer is asked"
 ],
 [
  "t got = await pickMany(`${name}: fo",
  "t got = await qMany(q, `${name}: fo",
  "a player at another computer is asked"
 ],
 [
  "{ const i = await pickOption(`${name}: ${extr",
  "{ const i = await qOpt(q, `${name}: ${extr",
  "a player at another computer is asked"
 ],
 [
  "t got = await pickMany(`${name}: ${",
  "t got = await qMany(q, `${name}: ${",
  "a player at another computer is asked"
 ],
 [
  "...(lc ? { lessColors: +lc[1] } : {})",
  "...(lc ? { lessColors: +lc[1] } : {}), ...(() => { const le = !lc && line.match(/This ability costs \\{(\\d+)\\} less to activate for each ([^.]+)\\./i); return le ? { lessEach: { n: +le[1], each: le[2] } } : {}; })()",
  "Plate Armor"
 ],
 [
  "|^collect evidence |",
  "|^collect evidence |^reveal the player you chose$|^reveal your hand$|^put (?:a|an|one|two|three|\\d+) cards? from your (?:hand|graveyard) on (?:the )?(?:top|bottom) |^put a card exiled with |",
  "costs that start with \"Reveal\" or \"Put a card\" (Stalking Leonin, Penance, Leashling, Void Maw …)"
 ],
 [
  "if (f && cost) pushAbility(f.x, d.p,",
  "if (cost) pushAbility(f ? f.x : { uid: -1, card: { id: 'pact', name: d.name } }, d.p,",
  "the price of a Pact is asked for even when the card itself is gone"
 ],
 [
  "parseCost(ab.cost.mana).xs && !!planPayment(p, OX.abEst(x, p, ab));",
  "!planPayment(p, OX.abEst(x, p, parseCost(ab.cost.mana).xs ? { ...ab, cost: { ...ab.cost, mana: String(ab.cost.mana).replace(/\\{X\\}/gi, '{1}') } } : ab));      // {X}: a click offers it when X = 1 can be paid",
  "a click on a permanent never offered an ability with {X} in its cost (Crypt Rats, Helix Pinnacle), only the right-click menu did, and the turn passed its controller by"
 ]
];
