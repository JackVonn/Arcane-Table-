const E4 = ['all', 'e4'].some(n => String(process.argv[5 + (process.argv[4] === 'crlf' || process.argv[4] === 'lf' ? 0 : -1)] || 'all').split(',').includes(n));
module.exports = [
  // steps of an effect: what they set off is carried out before the next step
  ["    BATCH = newBatch();                                      // what one step does happens together", "    if (OX.s3.more()) await OX.s3.drain();\n    await OX.s3.step(s, c);\n    BATCH = newBatch();                                      // what one step does happens together"],
  // damage
  ["function dmgChange(n, sx, sp, tgt, combat) {", "function dmgChange(n, sx, sp, tgt, combat) { return OX.s3.dmg(n, sx, sp, tgt, combat, dmgChange0); }\nfunction dmgChange0(n, sx, sp, tgt, combat) {"],
  ["function unpreventable(src, combat) {\n  if (!G.rules || !src || !src.card || src.faceDown) return false;", "function unpreventable(src, combat) {\n  if (!G.rules || !src || !src.card || src.faceDown) return false;\n  if (OX.s3.unprev(src)) return true;"],
  ["    if (!ev.length) continue;\n    log(anyFirst", "    if (G.rules && ev.length) OX.s3.combat(ev);\n    if (!ev.length) continue;\n    log(anyFirst"],
  ["en = prevLeft(f.x, e.n, f.x.card.name, e.s.x, true);", "en = prevLeft(f.x, dmgChange(e.n, e.s.x, e.s.p, { k: 'perm', p: f.p, x: f.x }, true), f.x.card.name, e.s.x, true);"],
  ["    set: nv => {", "    set: nv => {\n      if (typeof nv === 'number' && nv !== v && G && G.rules) nv = OX.s3.lifeSet(pl, v, nv);"],
  // the older reader answers for itself only: a line it reads in part must not count as carried out by it
  // drawing, milling, scrying, coins, dice, copies, extra turns, countering: asked just before it happens
  ["function draw(p, n = 1) {\n", "function draw(p, n = 1) {\n  if (G.rules && !DEALING && OX.s3.draws(p, n)) return;\n"],
  ["  const pl = G.players[i]; if (!pl || n <= 0) return 0;\n", "  const pl = G.players[i]; if (!pl || n <= 0) return 0;\n  if (G.rules) n = OX.s3.mill(i, n);\n"],
  ["  n = Math.min(n, pl.z.library.length);\n  if (n <= 0) return;\n  if (G.rules) eachLine((y, q, line) => { const m = line.match(/^whenever you (scry|surveil", "  if (G.rules && !sv) n = await OX.s3.scry(p, n);\n  n = Math.min(n, pl.z.library.length);\n  if (n <= 0) return;\n  if (G.rules) eachLine((y, q, line) => { const m = line.match(/^whenever you (scry|surveil"],
  ...(E4 ? [] : [["const r = 1 + Math.floor(Math.random() * n); rolled = r;", "const r = OX.s3.roll(c.p, 1, n)[0]; rolled = r;"]]),      // e4 rolls with its own function, which page.js wraps
  ["  while (G.rules && G.extra && G.extra.length && G.players[G.extra[G.extra.length - 1]].lost) G.extra.pop();", "  while (G.rules && G.extra && G.extra.length && (G.players[G.extra[G.extra.length - 1]].lost || OX.s3.noExtra(G.extra[G.extra.length - 1]))) G.extra.pop();"],
  ["  log(`${name} counters ${f.x.card.name}`, 't');\n", "  if (G.rules && OX.s3.guile(f)) return true;\n  log(`${name} counters ${f.x.card.name}`, 't');\n"],
  // on the way to a graveyard, about to be destroyed
  ["  let gyRep = null; ", "  let s3r = null; if (G.rules && toZone === 'graveyard' && !x.abil && (s3r = OX.s3.gone(x, fromP, fromZone))) { toZone = s3r.to; pos = s3r.pos; toP = x.owner; }\n  let gyRep = null; "],
  ["  if (x.token && toZone !== 'battlefield') {\n    if (mutRest)", "  if (x.token && toZone !== 'battlefield') {\n    if (s3r) OX.s3.went(x, s3r);\n    if (mutRest)"],
  ["  if (gyRep) {\n    log(", "  if (s3r) OX.s3.went(x, s3r);\n  if (gyRep) {\n    log("],
  ["  for (let i = 0; i < G.players.length; i++) for (const y of G.players[i].z.battlefield) if (y.att === x.uid && !y.faceDown && (kws(y, i).has('umbra armor')", "  if (G.rules && OX.s3.spared(x, p, noRegen)) return true;\n  for (let i = 0; i < G.players.length; i++) for (const y of G.players[i].z.battlefield) if (y.att === x.uid && !y.faceDown && (kws(y, i).has('umbra armor')"],
  ["else if (ab.kind === 'cycling') { const cx = findInst(uid); moveInst(uid, p, 'graveyard');", "else if (ab.kind === 'cycling') { const cx = findInst(uid); if (cx) cx.x.s3Cy = turnKey(); moveInst(uid, p, 'graveyard'); if (cx) { delete cx.x.s3Cy; cx.x.s3cyd = turnKey(); }"],
  // poison, counters on players and permanents, losing the game
  ["function lifeWatch(pl) {\n", "function lifeWatch(pl) {\n  OX.s3.poiWatch(pl);\n"],
  ["function ctrBoost(x, p, n, kind, by, how) {\n", "function ctrBoost(x, p, n, kind, by, how) { return ctrBoost0(x, p, G.rules ? OX.s3.ctr(x, p, n, kind) : n, kind, by, how); }\nfunction ctrBoost0(x, p, n, kind, by, how) {\n"],
  ["      const safe = why ? cantLose(pi) : '';\n", "      if (why && G.rules && !cantLose(pi) && OX.s3.lose(pi)) continue;\n      const safe = why ? cantLose(pi) : '';\n"],
  ["can't lose the game (${safe})`); continue; } q.lost = true; log(`${q.n", "can't lose the game (${safe})`); continue; } if (OX.s3.lose(i)) continue; q.lost = true; log(`${q.n"],
  // untapping, exploring, conniving, searching, tokens, attacking, the draw step
  ["case 'explore': for (const f of perms(s)) {", "case 'explore': for (const f of await OX.s3.explore(perms(s))) {"],
  ["case 'connive': for (const f of perms(s)) {", "case 'connive': for (const f of await OX.s3.connive(perms(s))) {"],
  ["    const pool = [...lib, ...(s.gy ?", "    const pool = [...OX.s3.seek(p, lib), ...(s.gy ?"],
  ["function attackWhyNot(x, p, def) {\n", "function attackWhyNot(x, p, def) {\n  { const q = OX.s3.noAtk(x, p, def); if (q) return q; }\n"],
  ["else { G.phase = 'draw'; draw(G.active, 1);", "else { G.phase = 'draw'; if (!G.rules || !OX.s3.dstep(G.active)) draw(G.active, 1);"],
  // the lines of a card
  ["    lines = lines.map(l => l.replace(/^(When|Whenever) ~ (enter|attack|die|deal|become|block|leave)(?= |,)/, '$1 ~ $2s'));", "    lines = s3Lines(lines, card);\n    lines = lines.map(l => l.replace(/^(When|Whenever) ~ (enter|attack|die|deal|become|block|leave)(?= |,)/, '$1 ~ $2s'));"],
  ["function effectProgram(text) {\n", "function effectProgram(text) {\n  text = s3Rows(text);\n"],
  ["  if (toZone === 'library' && pos === 'top') dest.unshift(x); else dest.push(x);\n", "  if (toZone === 'library' && pos === 'top') dest.unshift(x); else dest.push(x);\n  if (fromZone === 'battlefield' || toZone === 'battlefield') G.seq = (G.seq || 0) + 1;      // what lasting abilities say may have changed\n"],
  ["  if (G.rules && (made.length || also.length)) watchTokens(p, [...made, ...also]);\n", "  if (made.length || also.length) G.seq = (G.seq || 0) + 1;\n  if (G.rules && (made.length || also.length)) watchTokens(p, [...made, ...also]);\n"],
  // "• Khans — …" of a card that chose Khans or Dragons as it entered: linesOf() gives the chosen one
  // entering the battlefield
  ["  if (fromP === toP && fromZone === toZone && toZone !== 'library') return;\n","  if (G.rules && toZone === 'battlefield' && fromZone !== 'battlefield') { const r = OX.s3.entTo(x, toP, fromZone); if (r) { if (r.to) toZone = r.to; toP = r.p; } }      // another player's control, or not entering at all\n  if (fromP === toP && fromZone === toZone && toZone !== 'library') return;\n"],
  ["if (G.rules && cloneSpecOf(x.card)) await cloneAsk(x, p); putOnto(x, p, tapped, flipped); }","if (G.rules && cloneSpecOf(x.card)) await cloneAsk(x, p); if (G.rules) await OX.s3.entAsk(x, p); putOnto(x, p, tapped, flipped); }"],
  ["x.ent = ent; x.wasCast = String(ent.from || 'hand');","x.ent = ent; if (G.rules) await OX.s3.entAsk(x, f.p); x.wasCast = String(ent.from || 'hand');"],
  ["  if (f) entersWithCounters(x, f.p);","  if (f) { entersWithCounters(x, f.p); OX.s3.enter(x, f.p); }"],
  ["chooseOnEnter(x, f.p, t); }","chooseOnEnter(x, f.p, OX.s3.entTxt(x, t)); }"],
  ["x.chosenAny != null)) log(`Trigger check:","x.chosenAny != null || OX.s3.entL(x).length)) log(`Trigger check:"],
  ["'wasCf', 'kickN'","'wasCf', 's3n', 's3side', 'chosenPs', 'chosenNames', 'chosenName', 's3e', 's3at', 's3harn', 's3cw', 's3bst', 's3bb', 's3band', 's3hb', 's3disc', 'kickN'"],
  ["    if (isTrigLine(l) || /^[^:.]+: /.test(l)) continue;\n    for (const q of l.split(/(?<=\\.)\\s+/)) {\n      let sent = ","    if (isTrigLine(l) || /^[^:.]+: /.test(l) || OX.s3.own(l, x.card)) continue;\n    for (const q of l.split(/(?<=\\.)\\s+/)) {\n      let sent = "],
  ["if (isTrigLine(l) || /^[^:.]+: /.test(l)) continue; for (const q of l.split(/(?<=\\.)\\s+/)) sents.push(","if (isTrigLine(l) || /^[^:.]+: /.test(l) || OX.s3.own(l, x.card)) continue; for (const q of l.split(/(?<=\\.)\\s+/)) sents.push("],
  ["  log(`${was} ${lay === 'flip' ? 'flips' : 'transforms'} into ${x.card.name.split(' // ')[0]}`, 't');\n","  log(`${was} ${lay === 'flip' ? 'flips' : 'transforms'} into ${x.card.name.split(' // ')[0]}`, 't');\n  if (G.rules) OX.s3.flip(x, p);\n"],
  ["    if (G.rules) stateTriggers();\n","    if (G.rules) OX.s3.look();\n    if (G.rules) stateTriggers();\n"],
  ["  const plan = planPayment(f.p, cost);\n  if (!plan) {\n    const [ready, total] = manaReady(f.p);","  if (G.rules) { const more = await OX.s3.castPay(f.p, c, cost, cf, { opt, pays, x: f.x, bot, altSel }); if (more == null) return; note += more; }\n  const plan = planPayment(f.p, cost);\n  if (!plan) {\n    const [ready, total] = manaReady(f.p);"],
  ["function cloneSpecOf(card) {\n", "function cloneSpecOf(card) {\n  if (card && G && G.rules && /as a copy of/i.test(card.text || '') && OX.s3.ownCl(card)) return null;\n"],
  ["    const left = pl.pool || {}, cols = ", "    OX.s3.spent(cf, pool0, made, pl.pool || {}, spentMana, plan);\n    const left = pl.pool || {}, cols = "],
  ["G.diedN = { k: G.diedT,", "OX.s3.died(p); G.diedN = { k: G.diedT,"],
  ["case 'flip': { ", "case 'flip': { const Math = { random: () => (OX.s3.coin(c.p) ? 0 : 1) }; "],
  ["(G.players[f.p].landsPlayed || 0) + 1; const landBy = f.p;\n", "(G.players[f.p].landsPlayed || 0) + 1; const landBy = f.p; if (G.rules) await OX.s3.entAsk(f.x, f.p);\n"],
  // a trigger that does not trigger at all, or once more
  ["  if (extra.kind === 'trig' && G.rules && !extra.zc && ifFalseNow(", "  if (extra.kind === 'trig' && G.rules && !extra.zc && OX.s3.noTrig(src, q)) return null;\n  if (extra.kind === 'trig' && G.rules && !extra.zc && ifFalseNow("],
  ["for (const by of extraTriggers(src, q)) {", "for (const by of [...extraTriggers(src, q), ...OX.s3.xtrig(src, q, text, extra)]) {"],
  ["  if (G.rules && fromZone === 'hand' && (toZone === 'graveyard' || mad)) {", "  if (G.rules && fromZone === 'hand' && (toZone === 'graveyard' || mad || gyRep || s3r)) {"],
  ["|| [])[1]) || '';\nconst hasKwLine = ", "|| [])[1]) || OX.s3.kwc(c, kw);\nconst hasKwLine = "],
  ["const kwKnown = part => { const t = part.trim(); let cm; ", "const kwKnown = part => { const t = part.trim(); let cm; if (OX.s3.kwPart(t)) return true; "],
  // attacking bands, and who divides the damage when a creature with banding is in the fight
  ["    { const at0 = attackers(); if (at0.length === 1 && combatOn(", "    if (OX.s3.bandWait()) return;\n    { const at0 = attackers(); if (at0.length === 1 && combatOn("],
  ["    if (ask.length && !busyHere(assigning)) {", "    if ((ask.length || OX.s3.bandAsks().length) && !busyHere(assigning)) {"],
  // web-slinging: how much the creature returned for it cost ("X is the mana value of the returned creature")
  ["if (sn) cf.sneakDef = y.atkP;", "if (sn) cf.sneakDef = y.atkP; cf.s3ret = cmcOf(y);"],
  // hideaway: the card is "the exiled card" for the rest of its text (Watcher for Tomorrow)
  ["pick.hidBy = c.srcUid != null ? c.srcUid : c.src ? c.src.uid : -1;", "pick.hidBy = c.srcUid != null ? c.srcUid : c.src ? c.src.uid : -1; OX.s3.hid(pick);"],
  // Ascend on an instant or sorcery: looked at first, as it resolves
  ["      else { log(`${c.name} resolves`, 't'); if (cfx.gift != null)", "      else { log(`${c.name} resolves`, 't'); if (G.rules) OX.s3.spellGo(f); if (cfx.gift != null)"],
  // … and shown next to the player's name
  ["    (pl.story ? '<span class=\"mp\"", "    (pl.blessing ? '<span class=\"mp\" title=\"This player has the city\\'s blessing (ascend)\">🏛</span>' : '') +\n    (pl.story ? '<span class=\"mp\""],
  // "~ deals X damage …, where X is …. You gain X life.": X keeps its value for the sentences after it (it was 0 there)
  ["    if (s.xroll) cx = { ...c, x: rolled || 0 };", "    if ((s.xq || s.xa) && !(c.x > 0)) { c.x = cx.x; c.s3k = 1; }\n    if (s.xroll) cx = { ...c, x: rolled || 0 };"],
  // "Create X 1/1 … tokens. …, destroy all other creatures." (Martial Coup): not the ones it has just made
  ["          if (s.noCmdr && f.x.cmdr) continue;", "          if (s.noCmdr && f.x.cmdr) continue;\n          if (s.all && (s.all.adj || []).includes('other') && OX.s3.justMade(f, c)) continue;"],
];
