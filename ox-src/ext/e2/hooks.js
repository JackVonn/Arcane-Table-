// [what the page says, what it says afterwards]: where the page tells the reader's part e2 what is happening
module.exports = [
  // damage: shields, redirections and "double that damage" are applied; what gets through is written down
  ["function prevButOne(t, n, name, src, combat) {\n", "function prevButOne(t, n, name, src, combat) {\n  OX.e2dmg(t, n, src, combat);\n"],
  ["    if (!ev.length) continue;\n    log(anyFirst ?", "    if (G.rules) OX.e2cmb(ev);\n    if (!ev.length) continue;\n    log(anyFirst ?"],
  // things that move, enter, leave, attack, get counters
  ["  G.players[fromP].z[fromZone].splice(i, 1);\n  if (fromZone === 'battlefield') leaveBattlefield(", "  if (G.rules) OX.e2mv(x, fromP, fromZone, toP, toZone);\n  G.players[fromP].z[fromZone].splice(i, 1);\n  if (fromZone === 'battlefield') leaveBattlefield("],
  ["function leftTriggers(x, p, toZone) {\n", "function leftTriggers(x, p, toZone) {\n  if (G.rules) OX.e2left(x, p, toZone);\n"],
  ["function enterBattlefield(x) {\n", "function enterBattlefield(x) {\n  if (G.rules) OX.e2ent(x);\n"],
  ["function ctrPut(x, p, kind, n, by) {\n", "function ctrPut(x, p, kind, n, by) {\n  if (G.rules && n > 0) OX.e2ctr(x, p, kind, n, by);\n"],
  ["function noteBlocked(d) {\n", "function noteBlocked(d) {\n  if (G.rules) OX.e2blk(d);\n"],
  ["function watchSac(x, p) {\n  if (!G.rules) return;\n", "function watchSac(x, p) {\n  if (!G.rules) return;\n  OX.e2sac(x, p);\n"],
  ["async function castTriggers(uid, p, fromZone) {\n  const f = findInst(uid); if (!f || !G.rules) return;\n", "async function castTriggers(uid, p, fromZone) {\n  const f = findInst(uid); if (!f || !G.rules) return;\n  OX.e2cast(f.x, p, fromZone);\n"],
  // the end of a turn, the beginning of the next, the end of combat
  ["    OX.cleanup();\n", "    OX.e2clean();\n    OX.cleanup();\n"],
  ["  if (G.rules) OX.turnBegins();\n", "  if (G.rules) OX.e2turn();\n  if (G.rules) OX.turnBegins();\n"],
  ["  if (G.rules && ['attack', 'block', 'damage'].includes(G.phase)) OX.moment('eoc');\n", "  if (G.rules) OX.e2eoc();\n  if (G.rules && ['attack', 'block', 'damage'].includes(G.phase)) OX.moment('eoc');\n"],
  ["function regenerate(x, p) {\n", "function regenerate(x, p) {\n  if (G.rules) OX.e2regen(x, p);\n"],
  // a draw, a loss, a loss of life or a token that something else happens to this turn; permanents exiled instead of dying; cards playable in certain turns
  ["  while (left > 0) {\n    if (G.rules && !DEALING && ((G.draws", "  while (left > 0) {\n    if (G.rules && !DEALING && G.e2P && OX.e2draw(p)) { left--; continue; }\n    if (G.rules && !DEALING && ((G.draws"],
  ["      const safe = why ? cantLose(pi) : '';\n", "      if (why && G.rules && G.e2P && !cantLose(pi) && OX.e2lose(pi)) { delete pl.drewEmpty; continue; }\n      const safe = why ? cantLose(pi) : '';\n"],
  ["        if (d > 0 && !pl.lost) {                            // \"Players can't gain life.\"", "        if (d < 0 && !pl.lost && G.e2P && OX.e2noloss(i)) { lifeQuiet = true; pl.life -= d; lifeQuiet = false; log(`${pl.name} can't lose life this turn (life → ${pl.life})`, 't'); continue; }\n        if (d > 0 && !pl.lost) {                            // \"Players can't gain life.\""],
  ["function makeTok(p, card, n, tapped) {\n", "function makeTok(p, card, n, tapped) {\n  if (G.rules && G.e2P) p = OX.e2tokP(p);\n"],
  ["  const gyPow = gyRep && fromZone", "  if (G.rules && G.e2P && !gyRep && toZone === 'graveyard' && fromZone === 'battlefield' && !x.abil && OX.e2gy(x, fromP)) toZone = x.cmdr && !x.token ? 'command' : 'exile';\n  const gyPow = gyRep && fromZone"],
  ["const mayPlay = (x, p) => !!x.mp && ", "const mayPlay = (x, p) => !!x.mp && (!x.mp.e2c || OX.e2mp(x, p)) && "],
  ["function phaseIn(x, p) {\n", "function phaseIn(x, p) {\n  if (G.rules && x.e2G && OX.e2f(x, 'noPhase')) return false;\n"],
  // "can't be sacrificed", "as though they weren't blocked", "can't become untapped", a foretell cost of its own
  ["pl.z.battlefield.filter(x => specMatch({ ...k.sac, ctrl: '' }, x, c.p, c.p, -1) && ", "pl.z.battlefield.filter(x => specMatch({ ...k.sac, ctrl: '' }, x, c.p, c.p, -1) && !(x.e2G && OX.e2f(x, 'nosac')) && "],
  ["            if (s.top && opts.length) { const v = y => s.top === 'mana value'", "            if (opts.some(x => x.e2G)) opts = opts.filter(x => !OX.e2f(x, 'nosac'));\n            if (s.top && opts.length) { const v = y => s.top === 'mana value'"],
  ["!(part.k === 'tapOther' && y.tapped) && !(co.sac && y.uid === x0.uid", "!(part.k === 'sac' && y.e2G && OX.e2f(y, 'nosac')) && !(part.k === 'tapOther' && y.tapped) && !(co.sac && y.uid === x0.uid"],
  ["  if (co.tap && !canUseTap(x0, p)) return no(x0.tapped", "  if (co.sac && x0.e2G && OX.e2f(x0, 'nosac')) return no(`${c.name} can't be sacrificed`);\n  if (co.tap && !canUseTap(x0, p)) return no(x0.tapped"],
  // "Remove all elixir counters from ~:" as a cost; which creature was tapped for a cost; mana from a Treasure
  ["    else if (/^discard a card$/i.test(t)) cost.discard = 1;\n", "    else if ((m = t.match(new RegExp('^remove all ([a-z+/0-9-]+) counters from (?:~|this [a-z]+)$', 'i')))) cost.ctr = { n: 1, kind: m[1].toLowerCase(), x: true, all: true };\n    else if (/^discard a card$/i.test(t)) cost.discard = 1;\n"],
  ["if (!mana.xs) { if (bot) xv = have; else {", "if (!mana.xs) { if (bot || co.ctr.all) xv = have; else {"],
  ["else if (part.k === 'tapOther') { for (const y of xs) y.tapped = true;", "else if (part.k === 'tapOther') { x0.e2tc = xs.map(y => y.uid); for (const y of xs) y.tapped = true;"],
  ["  const thru = G.thru || {};\n", "  const thru = { ...(G.thru || {}) }; if (G.rules) for (const a of atk) if (a.x.e2G && OX.e2f(a.x, 'thru')) thru[a.x.uid] = true;\n"],
  ["for (const f of perms(s)) { const was = !!f.x.tapped; f.x.tapped = s.op === 'tap';", "for (const f of perms(s)) { const was = !!f.x.tapped; if (s.op === 'untap' && f.x.e2G && OX.e2f(f.x, 'stay')) { say(`${cname(f.x, 'battlefield')} can't become untapped`); continue; } f.x.tapped = s.op === 'tap';"],
  ["`▶ Cast for its foretell cost ${kwCost(c, 'foretell')}`", "`▶ Cast for its foretell cost ${x.e2fc || kwCost(c, 'foretell')}`"],
  ["if (a === 'x:forecast') return playCard(f, { alt: kwCost(c, 'foretell'), kw: 'foretell' });", "if (a === 'x:forecast') return playCard(f, { alt: f.x.e2fc || kwCost(c, 'foretell'), kw: 'foretell' });"],
  // somebody else makes a player's decisions; steps and phases skipped each time this turn
  ["(G.online ? !!NET && NET.me === p : !G.players[p].bot)", "(G.online ? !!NET && NET.me === (G.players[p].e2ctl ? G.players[p].e2ctl.by : p) : !G.players[p].bot)"],
  ["log('Combat: declare attackers', 't');\n", "log('Combat: declare attackers', 't'); OX.e2cph('attack');\n"],
  ["log('Additional combat phase: declare attackers', 't');\n", "log('Additional combat phase: declare attackers', 't'); OX.e2cph('attack');\n"],
  ["      log('Combat: declare blockers', 't');\n", "      log('Combat: declare blockers', 't'); OX.e2cph('block');\n"],
  ["function stepTriggers(mine, anyones) {\n", "function stepTriggers(mine, anyones) {\n  if (G.rules && G.e2P && OX.e2noMain()) return;\n  if (mine === 'upkeepMine') OX.e2upk();\n"],
  ["  else if (cur === 'main2') endStepBegins();\n  else return endTurn();\n  render();\n", "  else if (cur === 'main2') endStepBegins();\n  else return endTurn();\n  if (G.rules && G.e2od) OX.e2np();\n  if (G.rules && G.e2P && OX.e2noMain()) return nextPhase();\n  render();\n"],
  ["if (a.x.atkPend) { delete a.x.atkPend; a.x.tapped = true;", "if (a.x.atkPend) { delete a.x.atkPend; if (G.e2P && OX.e2notap(a)) continue; a.x.tapped = true;"],
  // adapt as though it had no counters; enlisted; mana of each colour spent; a limit on X; tokens and what made them; melded and face-down cards; cards exiled as a cost
  ["if (f.x.counters['+1/+1'] > 0) say(`${f.x.card.name} already has", "if (f.x.counters['+1/+1'] > 0 && !OX.e2ad(f.x)) say(`${f.x.card.name} already has"],
  ["f.x.monstrous : (f.x.counters['+1/+1'] || 0) > 0) {", "f.x.monstrous : (f.x.counters['+1/+1'] || 0) > 0 && !OX.e2ad(f.x)) {"],
  ["c.enlisted = Math.max(0, pt(y, c.p)[0]); say(", "c.enlisted = Math.max(0, pt(y, c.p)[0]); if (me) me.x.e2enl = turnKey() + '@' + (G.e2cb || 0); say("],
  ["    if (cols.length) cf.cols = cols;\n", "    if (cols.length) cf.cols = cols;\n    if (cols.length) cf.colN = Object.fromEntries(cols.map(ch => [ch, (pool0[ch] || 0) + (made[ch] || 0) - (left[ch] || 0)]));\n"],
  ["    xv = v; addX(cost, v * cost.xs, c.text); note", "    { const q = G.rules ? OX.e2cap(c, f0.p) : null; if (q != null && v > q) { toast(`${c.name}: X can't be greater than ${q}`, 3000); return; } }\n    xv = v; addX(cost, v * cost.xs, c.text); note"],
  ["  if (x.mut && !x.faceDown) c = mutCard(x, c); ", "  if (x.e2meld && !x.faceDown) c = x.e2meld; else if (x.mut && !x.faceDown) c = mutCard(x, c); "],
  ["if (how === 'copy' || x.faceDown) return '';", "if (how === 'copy' || (x.faceDown && !x.e2fd)) return '';"],
  // counters that can't be put on it
  ["  if (!G.rules || n <= 0) return n;\n  let add = 0, mult = 1, half = false;\n", "  if (!G.rules || n <= 0) return n;\n  if (x && x.e2G && OX.e2f(x, 'noCtr')) { log(`${x.card.name} can't have counters put on it`, 't'); return 0; }\n  let add = 0, mult = 1, half = false;\n"],
  // what a creature may or has to do for a while
  ["  if (x.suspected) out.push({ k: 'noBlock', y: x, q: p });", "  if (x.e2G) OX.e2cr(x, p, out);\n  if (x.abP && x.abP.length) for (const t of new Set(x.abP)) for (const g of OX.e2abc(t)) if (g.scope === 'self' && !(g.cond && !grantOn(g.cond, x, p, x, p))) for (const r of g.rules) out.push({ ...r, y: x, q: p });\n  if (x.e2na && x.e2na.k === turnKey()) out.push({ k: 'noAttack', you: true, y: x, q: x.e2na.p });\n  if (x.suspected) out.push({ k: 'noBlock', y: x, q: p });"],
  ["function attackWhyNot(x, p, def) {\n", "function attackWhyNot(x, p, def) {\n  if (G.rules && G.e2P) { const q = OX.e2aw(x, p, def); if (q) return q; }\n"],
  ["function strikeOf(x, p) {\n  const [pw, th] = pt(x, p);\n", "function strikeOf(x, p) {\n  const [pw, th] = pt(x, p);\n  if (x.e2G && OX.e2f(x, 'nodmg')) return 0;\n  if (x.e2G && OX.e2f(x, 'tough')) return Math.max(0, th);\n"],
  ["function staysTapped(x, p) {\n", "function staysTapped(x, p) {\n  if (x.e2G && OX.e2f(x, 'noUntap')) return 'an effect';\n"],
  ["function noLifeGain(i) {\n", "function noLifeGain(i) {\n  if (G.players[i].e2ng) return G.players[i].e2ng;\n"],
  ["function becomeMonarch(p, why) {\n  if (G.monarch === p) return;\n", "function becomeMonarch(p, why) {\n  if (G.monarch === p) return;\n  if (OX.e2nomon(p)) return log(G.players[p].name + \" can't become the monarch this turn\", 't');\n"],
  // Mechtitan Core: "{5}, Exile this Vehicle and four other artifact creatures and/or Vehicles you control"
  ["  if (/^exile (?:~|this (?:artifact|creature|land|enchantment|permanent))$/i.test(t)) return add({ k: 'selfExileBf' });\n", "  if (/^exile (?:~|this (?:artifact|creature|land|enchantment|permanent))$/i.test(t)) return add({ k: 'selfExileBf' });\n  if ((m = t.match(new RegExp('^exile (?:~|this \\\\w+) and ' + NW + ' other (.+?) you control$', 'i'))) && costThing(m[2])) { add({ k: 'e2xo', n: amt(m[1]) || 1, other: true, what: m[2] }); return add({ k: 'selfExileBf' }); }\n"],
  ["    if (part.k === 'sac' || part.k === 'tapOther' || part.k === 'bounce') {\n", "    if (part.k === 'sac' || part.k === 'tapOther' || part.k === 'bounce' || part.k === 'e2xo') {\n"],
  ["part.k === 'forage' ? 'forage' :", "part.k === 'forage' ? 'forage' : part.k === 'e2xo' ? 'exile ' + part.n + ' other ' + part.what :"],
  ["    if (part.k === 'mill') { millCards(q, part.n, x0.card.name);", "    if (part.k === 'e2xo') { x0.e2xc = xs.map(y => y.uid); together(() => { for (const y of xs) moveInst(y.uid, q, 'exile'); }); said.push('exiled ' + names); continue; }\n    if (part.k === 'mill') { millCards(q, part.n, x0.card.name);"],
  // "15+ | …" under "1—14 | …" is a row of a dice table, not a band of a Station card (Danse Macabre, Diviner's Portent, …)
  ["if (card.band || !/(?:^|\\n)(?:LEVEL \\d+(?:-\\d+|\\+)|\\d+\\+ \\| )/.test(text)) return null;", "if (card.band || !/(?:^|\\n)(?:LEVEL \\d+(?:-\\d+|\\+)|\\d+\\+ \\| )/.test(text) || new RegExp('\\\\d[^\\\\w\\\\s]\\\\d+ \\\\| ').test(text)) return null;"],
  // a permanent that had lost all its abilities has no "when this dies" either
  ["  if (G.rules && fromZone === 'battlefield' && toZone !== 'battlefield') leftTriggers(x, fromP, toZone);\n  if (wasFD)", "  if (G.rules && fromZone === 'battlefield' && toZone !== 'battlefield') leftTriggers(x, fromP, toZone);\n  if (x.e2no) { delete x.e2no; G.seq++; }\n  if (wasFD)"],
  // attacking and blocking rules it was given for longer than a turn ("attacks each combat if able until your next turn")
  ["  if (toZone === 'graveyard' && !x.faceDown) fire(x, p, 'dies');\n", "  if (toZone === 'graveyard' && !x.faceDown && !x.e2no) fire(x, p, 'dies');\n"],
  ["function linesOf(y) {\n", "function linesOf(y) {\n  if (y.e2no) return [];\n"],
  // how many cards were looked at while scrying
  ["(m[1].toLowerCase() === 'surveil') === sv)) trig(y, q, m[2]); });", "(m[1].toLowerCase() === 'surveil') === sv)) trig(y, q, m[2], { oxf: { n } }); });\n  if (G.rules && !sv) OX.e2scr(p, n);"],
  // a bot also keeps a card tapped while that holds something down or away
  ["y.pin && y.pin.src === x.uid && y.pin.mode === 'tapped'))) return;", "(y.pin && y.pin.src === x.uid && y.pin.mode === 'tapped') || OX.e2hold(x, y)))) return;"],
  // "When a spell or ability an opponent controls causes you to discard this card, …"
  ["x.discT = turnKey(); watchDiscard(fromP, x); }", "x.discT = turnKey(); watchDiscard(fromP, x); OX.e2dd(x, fromP); }"],
  // "Only your opponents may activate this ability", "no more times each turn than …", "costs {2} less to activate if …"
  ["function abilitiesOf(card) {\n", "function abilitiesOf(card) { return OX.e2abs(e2Abs0(card)); }\nfunction e2Abs0(card) {\n"],
  ["function abOnlyWhy(ab, x, q) {\n", "function abOnlyWhy(ab, x, q) {\n  if (ab.e2who || ab.e2max) { const w = OX.e2only(ab, x, q); if (w) return w; }\n"],
  ["  if (/\\bonce each turn\\b/i.test(ab.only || '')) { x0.onceT = x0.onceT || {};", "  if (ab.e2max) OX.e2used(ab, x0);\n  if (/\\bonce each turn\\b/i.test(ab.only || '')) { x0.onceT = x0.onceT || {};"],
  ["  let less = 0, more = 0, floor = false; const why = [];\n  if (!G.rules) return { less, more, floor, why: '' };\n", "  let less = 0, more = 0, floor = false; const why = [];\n  if (!G.rules) return { less, more, floor, why: '' };\n  if (ab.e2less) { const n = OX.e2less(ab, x, p); if (n) { less += n; why.push(x.card.name); } }\n"],
  // a creature made by an effect that is not over yet has not died: "create a 0/0 Ooze, then put X +1/+1 counters on it" (rule 704.4)
  ["else if (tough <= 0) dead.push([x, 'has 0 toughness']);", "else if (tough <= 0) { if (!(G.rules && OX.e2young(x))) dead.push([x, 'has 0 toughness']); }"],
  // which creatures convoked it
  ["pt(b, f.p)[0]).slice(0, v).forEach(y => { y.tapped = true; });", "pt(b, f.p)[0]).slice(0, v).forEach((y, i) => { if (!i) f.x.e2conv = []; y.tapped = true; f.x.e2conv.push(y.uid); });"],
];
