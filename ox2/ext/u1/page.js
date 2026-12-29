
// printed lines put into words that are read (called by trigLines; written with strings: the page scans its source for regular expressions of card texts)
const U1LINES = [
  ['(\\d),(\\d{3})\\b', '$1$2'],
  ['^Whenever your opponents are dealt combat damage, if any of that damage was dealt by an? ([A-Z][a-z]+), ', (a, w) => 'Whenever one or more ' + w + 's deal combat damage to your opponents, '],
  ["^Whenever one or more counters are put on a creature you control, if it's the first time counters have been put on that creature this turn, ", 'Whenever one or more counters are put on a creature you control for the first time each turn, '],
  ['\\byou may draw cards equal to the number of opponents dealt damage this way\\. If you do, discard that many cards\\b', 'you may draw X cards, where X is the number of opponents dealt damage this way. If you do, discard a number of cards equal to the number of opponents dealt damage this way'],
  ['\\bdeals damage equal to the excess to any target other than that permanent\\b', 'deals that much damage to any target other than that permanent'],
  ['(\\bequal to the number of loyalty counters on )him( to a creature or player), then ', '$1~$2. Then '],
  ['^Whenever a spell or ability is put onto the stack, if it has a single target, ', 'Whenever a player chooses one or more targets, if that spell or ability has a single target, '],
  ['^Whenever you discard one or more cards at random, select one or more targets at random, choose one or more modes at random, flip one or more coins, or roll one or more dice, ', 'Whenever you do something at random or flip one or more coins or roll one or more dice, '],
  ["(deals combat damage to a player) who doesn't have a contract counter, they may ", '$1, if that player has no contract counter, that player may '],
  ['^Whenever one or more other (nontoken permanents with a name originally printed in the [A-Z][A-Za-z ]+ expansion) are on the battlefield, their controllers sacrifice them', 'When there are one or more other $1 on the battlefield, each player sacrifices all other $1'],
  ["^(Players can't cast spells) or play lands (with a name originally printed in the [A-Z][A-Za-z ]+ expansion\\.)$", "$1 $2\nPlayers can't play lands $2"],
  ['(\\bis tapped for mana, its controller )may add an additional \\{U\\}\\. If that Island is snow, its controller may add an additional \\{U\\}\\{U\\} instead\\. Spend this mana only to pay cumulative upkeep costs', '$1gets an additional {U}, or {U}{U} if that Island is snow, kept for cumulative upkeep costs'],
  ['\\bdiscover again for the same value\\b', 'discover that many'],
].map(([a, b]) => [new RegExp(a, 'g'), b]), U1OWN = new RegExp('\\b(an? (?:white|blue|black|red|green|colorless) )~( creature\\b)');
function u1Lines(lines, card, short) {
  return lines.flatMap(l => { for (const [re, to] of U1LINES) l = l.replace(re, to); return (card.type || '').includes(' ' + short) ? l.replace(U1OWN, (a, b, c) => b + short + c) : l.includes('\n') ? l.split('\n') : l; });      // Lizard, Connors's Curse: "becomes a green Lizard creature" is no name
}

// what colours the last payment took (cumulative upkeep: "for each {B} or {R} spent this way"; Illusionary Mask, Ice Cauldron)
{ const f = applyPlan; applyPlan = function (p, plan, ...r) {
  if (!G || !G.rules || !plan) return f(p, plan, ...r); const a = { ...poolOf(G.players[p]) }, res = {}; for (const e of G.players[p].rpool || []) a[e.c] = (a[e.c] || 0) + 1; for (const u of plan.use || []) for (const c of String(u.opt || '')) a[c] = (a[c] || 0) + 1;
  const T = w => { const t = G.players[p].e2tm; return t && t[w] && t.k === turnKey() + phase() ? Object.values(t[w]).reduce((a, b) => a + b, 0) : 0; }, tn = T('n'), ts = T('s');
  const v = f(p, plan, ...r), b = { ...poolOf(G.players[p]) }; OX.u1wait(tn - T('n'), ts - T('s')); /* Treasure and snow mana that waited in the pool */ for (const e of G.players[p].rpool || []) b[e.c] = (b[e.c] || 0) + 1; for (const c of 'WUBRGC') { const k = (a[c] || 0) - (b[c] || 0); if (k > 0) res[c] = k; } OX.u1spent(res); return v; }; }

// ----- second half -----
let U1ACT = 0;      // an ability is being activated or a spell cast (Peace Talks: triggered abilities may still choose targets)
function e4Voted(me, by) { if (G && G.rules) OX.u1voted(me, by); }
{ const f = activate; activate = async function (f0, ab, by) {
  const x = f0 && f0.x, t = String((ab && ab.effect) || '');
  if (x && x.emblem && x.u1sp && G && G.rules) {               // what a resolved spell lets its caster do for the rest of the turn: it works at once, without the stack
    const p = f0.p, plan = planPayment(p, parseCost((ab.cost && ab.cost.mana) || '{0}')); if (!plan) { toast(x.card.name + ": that can't be paid"); return false; } applyPlan(p, plan); G.seq++; await runProgram(effectProgram(t), { p, src: x, srcUid: x.uid, name: x.card.name, x: 0, tg: [] }); checkState(); render(); return true; }
  const was = U1ACT, wb = G && G.rules && ab && ab.cost && ab.cost.wb ? (by != null && ab.anyone ? by : f0.p) : null; let tp = null, a = ab;
  if (wb != null && G.players[wb]) { const est = m => !!planPayment(wb, OX.abEst(x, wb, { ...ab, cost: { ...ab.cost, mana: m, wb: 0 } })); tp = await OX.u1wbTap(wb, ab.cost, x.card.name, ab.cost.tap ? x.uid : null, est); if (tp.l.length) a = { ...ab, cost: { ...ab.cost, mana: tp.mana, wb: 0 } }; }
  U1ACT = 1; let v; try { v = await f(f0, a, by); } finally { U1ACT = was; }
  if (tp && v === false) { for (const r of tp.l) { const g = findInst(r.uid); if (g && g.zone === 'battlefield') g.x.tapped = false; } G.seq++; }
  if (tp && v !== false) { if (tp.l.length) log(G.players[wb].name + ' taps ' + tp.l.map(r => r.x.card.name).join(', ') + ' to waterbend', 't'); oxKw('waterbend', wb); }
  if (v !== false && G && G.rules && new RegExp('last noted type and amount of mana', 'i').test(t)) { const s = stackItems(), top = s[s.length - 1]; if (top && top.x.abil && top.x.abil.src === x.uid) await resolveTop(); }      // a mana ability
  return v; }; }
{ const f = playCard; playCard = async function (...a) { const was = U1ACT; U1ACT = 1; try { return await f(...a); } finally { U1ACT = was; } }; }
{ const f = pushAbility; pushAbility = function (...a) { const was = U1ACT; U1ACT = 0; try { return f(...a); } finally { U1ACT = was; } }; }
{ const f = candidates; candidates = function (...a) { const l = f(...a); return G && G.rules && l.length && OX.u1peace(U1ACT || (E1AB && E1AB.k === 'abil')) ? l.filter(c => c.k !== 'player' && c.k !== 'perm') : l; }; }
{ const f = chooseDiscard; chooseDiscard = async function (i, n, random, ...r) { const h = G.players[i].z.hand.length, v = await f(i, n, random, ...r); if (random && G && G.rules && G.players[i].z.hand.length < h) OX.u1rnd(i); return v; }; }
{ const f = nextPhase; nextPhase = function (...a) { if (G && G.rules && !G.over) { if (phase() === 'attack' && G.u1Nc && !stackItems().length && !attackers().length && OX.u1nc()) { render(); return; } if (phase() === 'block' && G.blkDone && !stackItems().length) OX.u1maskC(); } return f.apply(this, a); }; }
{ const f = combatDamageStep; combatDamageStep = function (...a) { if (G && G.rules) OX.u1maskC(); return f.apply(this, a); }; }
{ const f = resolveTop; resolveTop = async function (...a) { const s = G && G.rules ? stackItems() : [], t = s[s.length - 1], c = t && !t.x.abil && t.x.u1ctl; if (!c || c.by === t.p || !G.players[c.by] || G.players[c.by].lost || G.e3Ctl) return f(...a); const x = t.x; delete x.u1ctl; OX.u1ctlOn(c.by, t.p, c.name); try { return await f(...a); } finally { OX.u1ctlOff(); } }; }      // Word of Command: "you control the player while that spell is resolving"
function u1Card(x) { let c = x.base || x.card; if (x.orig && x.orig.id) c = x.orig; return Cards.byId.get(c.band || c.id) || c; }
function u1Deal(l, first, extra) { DEALING = true; try { for (const p of l) draw(p, 7 + (extra && p === first ? 1 : 0)); } finally { DEALING = false; } }
// "Activate only if …" behind a loyalty ability
const u1Only = t => { const m = String(t).match(new RegExp('^(.+?) Activate only ([^.]+)\\.$', 'i')); return m ? { effect: m[1], only: m[2] } : {}; };
