module.exports = [
 [
  "|^return |^unattach ",
  "|^put (?:a card from your hand on top|\\w+ cards from your graveyard on the bottom|a card exiled with ~|a card exiled with this)|^reveal (?:your hand|the player you chose)$|^return |^unattach ",
  "prices of activated abilities: a card from your hand on top, graveyard cards on the bottom, reveal your hand / the chosen player",
  null
 ],
 [
  "    // Animate Dead, Dance of the Dead, Necromancy: one paragraph that is really two abilities",
  "    lines = u1Lines(lines, card, short);\n    // Animate Dead, Dance of the Dead, Necromancy: one paragraph that is really two abilities",
  "rewording of printed lines before anybody reads them (page.js: u1Lines)",
  null
 ],
 [
  "if (k.rolls) e.rolls = [...(e.rolls || []), ...k.rolls];",
  "if (k.u1) e.u1 = [...(e.u1 || []), ...k.u1]; if (k.rolls) e.rolls = [...(e.rolls || []), ...k.rolls];",
  "a grouped trigger remembers every single event"
 ],
 [
  "if (e.rolls) { k.roll = e.n; k.rolls = e.rolls; }",
  "if (e.rolls) { k.roll = e.n; k.rolls = e.rolls; } if (e.u1) k.u1 = e.u1;",
  "same"
 ],
 [
  "|| k.keep || (lk && !LEAVING)) {",
  "|| k.keep || (lk && !LEAVING) || (k.u1 && EXP.u1ev(eff))) {",
  "same"
 ],
 [
  "if (k.rolls) X.rolls = k.rolls; }",
  "if (k.rolls) X.rolls = k.rolls; } if (k.u1) X.u1 = k.u1;",
  "same",
  null
 ],
 [
  "'chosenP', 'seats']) if (c.oxf[k] !== undefined)",
  "'chosenP', 'seats', 'u1', 'rolls']) if (c.oxf[k] !== undefined)",
  "the events, and the single results of several dice, go along with the ability"
 ],
 [
  "'chosenP', 'seats']) o[k] = X[k];",
  "'chosenP', 'seats', 'u1', 'rolls']) o[k] = X[k];",
  "same"
 ],
 [
  "  const holds = e => { if (e.d === 'eoc')",
  "  const holds = e => { if (e.d === 'u1att') return EXP.u1holds(e); if (e.d === 'eoc')",
  "control for as long as the Aura stays attached"
 ],
 [
  "const attackable = (f, p) => !!f && f.zone === 'battlefield' && ",
  "const attackable = (f, p) => !!f && f.zone === 'battlefield' && !(G.u1NA && OX.u1noAtk(f, p)) && ",
  "creatures can't attack that player's Jaces this turn"
 ],
 [
  "        OX.e3Life(Math.abs(d)); try {",
  "        if (d < 0 && !pl.lost) { const k = OX.u1curse(i); if (k) { const extra = -d * (2 ** k - 1); lifeQuiet = true; pl.life -= extra; lifeQuiet = false; d -= extra; log(`Selenia's Curse: ${pl.name} loses twice as much life (${extra} more, life → ${pl.life})`, 't'); } }\n        OX.e3Life(Math.abs(d)); try {",
  "a curse that doubles the loss of life"
 ],
 [
  "|up to three|one or both|one or more|one|two|three|four|five|x|any number|(?:four|five|x)(?=",
  "|up to three|up to four|one or both|one or more|one|two|three|four|five|x|any number|(?:four|five|x)(?=",
  "spells: choose up to four"
 ],
 [
  "w === 'up to three' ? [0, 3] : w === 'four' ? [4, 4]",
  "w === 'up to three' ? [0, 3] : w === 'up to four' ? [0, 4] : w === 'four' ? [4, 4]",
  "same"
 ],
 [
  "  const gyPow = gyRep && fromZone === 'battlefield'",
  "  if (gyRep && toZone === 'exile' && !x.token && gyRep.y) gyRep.y.oxEx = [...(gyRep.y.oxEx || []).filter(u => u !== x.uid), x.uid];\n  const gyPow = gyRep && fromZone === 'battlefield'",
  "\"If another creature would die, exile it instead\": the card is exiled with that permanent (Void Maw)",
  null
 ],
 [
  "if (!s.awaken) x.earth = true;",
  "if (!s.awaken) x.earth = true; if (!s.awaken) oxKw('earthbend', c.p, [f]);",
  "earthbending is told to what waits for it",
  "u1b2"
 ],
 [
  "case 'airbend': {",
  "case 'airbend': { oxKw('airbend', c.p);",
  "airbending is told to what waits for it",
  "u1b2"
 ],
 [
  "pays.push(() => say(X, nm(p) + ' waterbends '",
  "pays.push(() => oxKw('waterbend', p)); pays.push(() => say(X, nm(p) + ' waterbends '",
  "waterbending is told to what waits for it",
  "u1b2"
 ],
 [
  "case 'keepMana': if (s.combat) pl.keepCombat = turnKey();",
  "case 'keepMana': if (s.combat) oxKw('firebend', c.p); if (s.combat) pl.keepCombat = turnKey();",
  "firebending is told to what waits for it",
  "u1b2"
 ],
 [
  "const bill = parseCost(k.mana); if (planPayment(f.p, bill)",
  "const bill = parseCost(k.mana); if (s.per === 'age') { bill.e1p = { k: 'cum' }; await OX.u1cum(f.p, bill, f.x); } if (planPayment(f.p, bill)",
  "mana that may be spent only on cumulative upkeep (Snowfall)",
  "u1b2"
 ],
 [
  "if (w && (!alive(w.by) || !alive(w.p) || G.active !== w.p)) e3CtlOff();",
  "if (!(w && w.u1)) if (w && (!alive(w.by) || !alive(w.p) || G.active !== w.p)) e3CtlOff();",
  "Word of Command: control for the time a spell resolves, in anybody's turn",
  "u1b2"
 ],
 [
  "!x.detain && !abilitiesOff(x, p, true)",
  "!x.detain && !abilitiesOff(x, p, true) && !(G && G.u1wc != null && OX.u1land(x, p))",
  "Word of Command: only lands give mana",
  "u1b2"
 ],
 [
  "loyalty: parseInt(m[1].replace(/[−–]/, '-'), 10) }, sorcery: true, effect: m[2],",
  "loyalty: parseInt(m[1].replace(/[−–]/, '-'), 10) }, sorcery: true, effect: m[2], ...u1Only(m[2]),",
  "\"Activate only if …\" behind a loyalty ability",
  "u1b2"
 ],
 [
  "if (isMana && (cost.tap || cost.other.length)) continue;",
  "if (isMana && !m[2].includes('last noted type and amount of mana') && (cost.tap || cost.other.length)) continue;",
  "Ice Cauldron: its mana ability is carried out by its text",
  "u1b2"
 ],
 [
  "    delete x.s3spc;",
  "    if (x.s3spc && String(x.view || '').startsWith('spl|')) x.u1spl = x.s3spc.map(s => s.n); else delete x.u1spl;\n    delete x.s3spc;",
  "Minamo's Meddling: a spell remembers the names of the cards spliced onto it",
  "u1b2"
 ],
 [
  "cost.mana += m[1];      // paid with mana (tapping artifacts and creatures to help is not offered)",
  "{ cost.mana += m[1]; cost.wb = parseInt(m[1].slice(1), 10) || 0; }      // artifacts and creatures may be tapped to help (OX.u1wbTap)",
  "waterbend as an activation cost: artifacts and creatures can be tapped for it",
  "wbfix"
 ],
 [
  "  if (/^you may /i.test(t)) return null;\n  const or = t.match(",
  "  if (/^you may /i.test(t) || t.toLowerCase().startsWith('waterbend ')) return null;      // waterbend: the reader's own way, where artifacts and creatures can be tapped for it\n  const or = t.match(",
  "waterbend as an additional cost: artifacts and creatures can be tapped for it",
  "wbfix"
 ],
 [
  "  if (!co || co.sac || co.ctr) return null;\n  const oc = String(text)",
  "  if (!co || co.sac || co.ctr || co.wb) return null;\n  const oc = String(text)",
  "the same for \"you may waterbend\"",
  "wbfix"
 ],
 [
  "(!co.mana || !!planPayment(q, parseCost(co.mana))); });\n  if (!can.length) return false;",
  "(!co.mana || !!planPayment(q, parseCost(co.mana)) || (co.wb && parseCost(co.mana).generic <= OX.u1wbFree(q).length)); });\n  if (!can.length) return false;",
  "\"unless you waterbend {2}\"",
  "wbfix"
 ],
 [
  "  if (co.mana) { const plan = planPayment(q, parseCost(co.mana)); if (!plan) return false; applyPlan(q, plan); }",
  "  let u1wb = co.mana; if (co.wb) { const h = await OX.u1wbTap(q, co, name, null, m => !!planPayment(q, parseCost(m))); u1wb = h.mana; if (h.l.length) log(pl.name + ' taps ' + h.l.map(r => r.x.card.name).join(', ') + ' to waterbend', 't'); oxKw('waterbend', q); }\n  if (u1wb) { const plan = planPayment(q, parseCost(u1wb)); if (!plan) return false; applyPlan(q, plan); }",
  "the same, paid",
  "wbfix"
 ],
 [
  "    if (co.mana) addMana(co.mana);\n    note += w.tax",
  "    if (co.wb) pays.push(() => oxKw('waterbend', f0.p));\n    if (co.mana) addMana(co.mana);\n    note += w.tax",
  "Ward—Waterbend is waterbending",
  "wbfix"
 ],
 [
  "    if (wc.mana) { const b = parseCost(wc.mana);",
  "    if (wc.wb) wardPays.push(() => oxKw('waterbend', p));\n    if (wc.mana) { const b = parseCost(wc.mana);",
  "Ward—Waterbend is waterbending",
  "wbfix"
 ],
 [
  "return !!(addlParse(line) || optAddlParse(line));",
  "return !!(addlParse(line) || optAddlParse(line) || OX.u1addl(line));",
  "an additional cost of a permanent spell that the reader asks for counts as done (Benevolent River Spirit)",
  "wbfix"
 ],
 [
  "if (!x.faceDown && !pl.lost) { fire(x, p, now ? 'tapped' : 'untapped'); watchTap(x, p, now); }",
  "if (now && x.fdK === 'u1mask' && x.faceDown && !pl.lost) OX.u1maskT(x);\n      if (!x.faceDown && !pl.lost) { fire(x, p, now ? 'tapped' : 'untapped'); watchTap(x, p, now); }",
  "Illusionary Mask: turned face up as it becomes tapped",
  "u1b2"
 ]
];
