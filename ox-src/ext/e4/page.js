

/* ---------- e4: small things the page itself has to know ---------- */
{ const tb = OX.turnBegins, cu = OX.cleanup; OX.turnBegins = () => { tb(); OX.e4TurnBegins(); }; OX.cleanup = () => { cu(); OX.e4Cleanup(); }; }
function e4NoteDisc(p) { const pl = G.players[p]; if (pl) pl.e4Disc = { k: turnKey(), n: (pl.e4Disc && pl.e4Disc.k === turnKey() ? pl.e4Disc.n : 0) + 1 }; }
// "The next time they would draw a card this turn, instead …"
let e4SrcN = null;       // whose ability is being carried out
let e4DrawQ = [];      // what is done instead of a draw takes time (questions): the effect that drew waits for it, and the cards still to be drawn come after it
async function e4Drawn() { for (const w of e4DrawQ.splice(0)) await w; }
function e4DrawInstead(p, rest = 0) {
  const pl = G.players[p]; if (!Array.isArray(pl.e4Draw)) return false; const i = pl.e4Draw.findIndex(e => e.t === turnKey()); if (i < 0) { delete pl.e4Draw; return false; }
  if (pl.e4Draw[i].k === 'steal') { const s = pl.e4Draw[i]; if (!G.players[s.p] || G.players[s.p].lost) return false; log(s.by + ': ' + pl.name + ' skips that draw and ' + G.players[s.p].name + ' draws a card', 't'); draw(s.p, 1); return true; }
  const e = pl.e4Draw.splice(i, 1)[0]; if (!pl.e4Draw.length) delete pl.e4Draw;
  if (e.k === 'tome') { const s = findInst(e.src), l = ((s && s.x.oxEx) || []).filter(u => { const f = findInst(u); return f && f.zone === 'exile'; }); if (!l.length) { log(e.by + ': the exiled pile is empty, so nothing is drawn', 't'); return true; } const f = findInst(l[0]), o = f.x.owner; delete f.x.hidBy; log(e.by + ': the top card of the exiled pile goes to the hand of ' + G.players[o].name + ' instead of a draw', 't'); moveInst(f.x.uid, o, 'hand'); return true; }
  if (e.k === 'do') { const s = findInst(e.src), x = s ? s.x : { uid: -1, card: { id: 'e4', name: e.by } }; log((e.by || 'An effect') + ': instead of drawing a card, ' + pl.name + ': ' + e.text, 't');
    const w = Promise.resolve().then(async () => { e4DrawQ = e4DrawQ.filter(q => q !== w); await OX.e4Say(e.p, x, e.text, e.tg); if (rest > 0) { draw(p, rest); await e4Drawn(); render(); } }); e4DrawQ.push(w); return rest > 0 ? 'rest' : true; }
  if (e.k === 'exile' || e.k === 'play') { const x = pl.z.library[0]; if (x) { moveInst(x.uid, p, 'exile'); if (e.k === 'play') x.mp = { p, k: turnKey() }; } log((e.by || 'An effect') + ': ' + pl.name + ' exiles the top card of their library instead of drawing', 't'); }
  return true;
}
// "If a card would be put into your graveyard from anywhere this turn, exile it instead."
function e4GyAll(x) { const pl = G.players[x.owner]; return pl && pl.e4GyX && pl.e4GyX.t === turnKey() && !x.token ? { y: { uid: -1, card: { id: 'e4', name: pl.e4GyX.by } }, i: x.owner, ctr: '', then: '' } : null; }
// A face-down permanent that something says what it is
function e4FdCard(x) { const f = x.e4Fd; return memoize(FACEDOWN, 'e4fd-' + f.type + f.pt + (f.land || []).join(''), () => ({ ...FACEDOWN, id: 'e4fd-' + strHash(f.type + f.pt), type: f.type, pt: f.pt || '', text: (f.land || []).map(s => '{T}: Add {' + LAND_COLOR[s] + '}.').join('\n') })); }
// An additional beginning phase after this phase: untap, upkeep and draw once more, and then on with the turn where it was
function e4Phases(cur) {
  if (!G.rules) return false; const p = G.active, pl = G.players[p], b = G.e4Back && G.e4Back.k === turnKey() ? G.e4Back : null;
  if (b && (cur === 'draw' || (cur === 'upkeep' && !(G.extraUpk && G.extraUpk.k === turnKey() && G.extraUpk.n > 0) && (pl.z.battlefield.some(y => says(y, p, /^skip your draw step$/i)) || skipStep(p, 'draw'))))) {
    delete G.e4Back; if (b.to === 'main2') { G.phase = 'main2'; stepTriggers('main2Mine', 'main2Any'); } else if (b.to === 'attack') { G.phase = 'attack'; log('Combat: declare attackers', 't'); stepTriggers('combatMine', 'combatAny'); } else endStepBegins(); return true;
  }
  const e = G.e4Beg && G.e4Beg.k === turnKey() && G.e4Beg.n > 0 ? G.e4Beg : null; if (!e) return false;
  const at = ['attack', 'block', 'damage'].includes(e.at) ? 'damage' : e.at === 'main1' ? 'main1' : 'main2'; if (cur !== at) return false;
  e.n--; if (cur === 'damage') { endCombat(); delete G.blkDone; delete G.blkOk; delete G.atkPass; delete G.dmgOk; }
  G.e4Back = { k: turnKey(), to: at === 'damage' ? 'main2' : at === 'main1' ? 'attack' : 'end' }; log(pl.name + ' has an additional beginning phase', 't'); G.phase = 'upkeep';
  phaseStep(p); if (!skipStep(p, 'untap')) pl.z.battlefield.slice().forEach(x => untapOne(x, p)); stepTriggers('upkeepMine', 'upkeepAny'); return true;
}
// "There is an additional end step after this step."
function e4MoreEnd() { const e = G.e4EndX; if (!e || e.k !== turnKey() || !(e.n > 0)) return false; e.n--; log('An additional end step', 't'); endStepBegins(); return true; }


/* What changed zones this turn: "if a permanent was put into your hand from the battlefield this turn", "if two or more creatures died this turn" */
// one of the cards that may be played was played: when that was the last one allowed, the permission for the others is over
function e4UseG(x) { const g = x.mp.e4g; delete x.mp; for (const pl of G.players) for (const y of [...pl.z.exile, ...pl.z.graveyard]) if (y.mp && y.mp.e4g && y.mp.e4g.i === g.i) { if (g.n > 1) y.mp = { ...y.mp, e4g: { ...g, n: g.n - 1 } }; else delete y.mp; } }
function e4Moved(x, fp, from, tp, to) {
  if ((from === 'exile' || from === 'graveyard') && x.mp && x.mp.e4g && (to === 'stack' || to === 'battlefield')) e4UseG(x);
  if (!G || !G.rules || from === to || (from === 'library' && to === 'hand') || x.abil || x.emblem) return;
  if (to === 'battlefield' && e4SrcN != null && e4SrcN !== x.uid) x.e4By = e4SrcN;      // "the creature put onto the battlefield with this enchantment"
  const l = turnList(G, 'e4Mv'); if (l.length < 400) l.push({ u: x.uid, fp, o: x.owner, f: from, t: to, ty: String(x.card.type || '').split(' // ')[0], nm: String(x.card.name || ''), mn: String(x.card.mana || '').split(' // ')[0], tk: x.token ? 1 : 0, ...(/^(?:attack|block|damage)$/.test(String(G.phase)) ? { cb: 1 } : {}) });
  if (from === 'battlefield') e4BoxOff(x.uid);
  if (from === 'exile') { x.e4Lx = (x.e4Lx || 0) + 1; delete x.e4Look; if (x.e4Lag) { if (to === 'battlefield' && x.e4Lag.p === tp) { x.e4LagGo = 1; } delete x.e4Lag; } }
  if (x.e4Gy) e4GyOff(x);
  if (x.e4TxtC && to !== 'battlefield') e4TxtOff(x, true);
  if (from === 'library' && to === 'graveyard') e4FromLib(x);
  if (from === 'battlefield' && to === 'graveyard') e4Haunted(x.uid);
  if (to !== 'exile' && x.e4Ha != null) delete x.e4Ha;
  if (to === 'exile' && x.e4Hold != null) { const s = findInst(x.e4Hold); delete x.e4Hold; if (s && s.zone === 'battlefield') s.x.oxEx = [...(s.x.oxEx || []), x.uid]; }
}
function e4NoteCyc(x, p) { const pl = G.players[p]; if (!pl) return; const nm = String(x.card.name || '').split(' // ')[0]; pl.e4Cyc = { ...(pl.e4Cyc || {}), [nm]: ((pl.e4Cyc || {})[nm] || 0) + 1 }; pl.e4CycT = { k: turnKey(), n: (pl.e4CycT && pl.e4CycT.k === turnKey() ? pl.e4CycT.n : 0) + 1 }; }
function e4NoteHit(x, p, target, n) { e4HitDo(x, n); const l = turnList(G, 'e4Hit'); if (l.length < 300) l.push({ u: x.uid, p, t: target }); }      // which creatures dealt combat damage to which players this turn
function e4Dmgd(x, target) { const d = x.e4Dt && x.e4Dt.k === turnKey() ? x.e4Dt.l : []; if (!d.includes(target)) x.e4Dt = { k: turnKey(), l: [...d, target] }; }      // whom or what it dealt damage to this turn
{ const f0 = prevLeft; prevLeft = (t, n, name, src, combat) => { const r = f0(t, n, name, src, combat); if (r > 0 && src && src.uid != null && t && t.card) { const f = findInst(src.uid); if (f && f.zone === 'battlefield') e4Dmgd(f.x, 'o' + t.uid); } return r; }; }
function e4NoteSrc(src, target) { const f = src && src.uid != null && findInst(src.uid); if (f && f.zone === 'battlefield') { e4Dmgd(f.x, target); const l = f.x.e4Dealt || []; if (!l.includes(target)) f.x.e4Dealt = [...l, target]; } }      // whom it has dealt damage to this game (The Fallen)
const e4CastN = (p, k) => (G.casts && G.casts.key === turnKey() && G.casts.by[p] ? G.casts.by[p] : []).filter(e => String(e).split('|')[0].toLowerCase().includes(k)).length;
const e4Once = e => e.e4k == null || e4CastN(e.p, e.e4k) === e.e4n;      // "the next creature card you play this turn"
// "…can't play cards from their hands until your next turn" (Memory Vessel)
function e4HandLock(p, zone) { const e = G.e4NoHand; if (!e || (zone && zone !== 'hand')) return ''; return e.by + ' says ' + G.players[p].name + " can't play cards from their hand"; }
/* Phasing with strings attached: out until a permanent leaves the battlefield (Oubliette), or not at all for a while */
const e4NoPhase = x => !!x.e4NoPh;
function e4PhaseDone(p) { for (const pl of G.players) for (const x of pl.z.battlefield) if (x.e4NoPh && x.e4NoPh.p === p && x.e4NoPh.k !== turnKey()) delete x.e4NoPh; }
function e4Tick() { G.players.forEach((pl, p) => { for (const x of (pl.z.phased || []).slice()) if (x.phSrc != null) { const s = G.players.some(q => ['battlefield', 'phased'].some(z => (q.z[z] || []).some(y => y.uid === x.phSrc))); if (!s) { const tap = x.phTap; delete x.phSrc; delete x.phTap; phaseIn(x, p); if (tap) x.tapped = true; G.seq++; } } }); }
{ const tk = OX.tick; OX.tick = () => { tk(); e4Tick(); }; }
// As a permanent enters
function e4BoxOff(u) { for (const pl of G.players) for (const y of pl.z.battlefield) if (y.e4Txt && y.e4Txt.some(e => e.w === u)) { y.e4Txt = y.e4Txt.filter(e => e.w !== u); if (!y.e4Txt.length) delete y.e4Txt; bandSync(y); log('The text box of ' + y.card.name + ' is its own again', 't'); } }
function e4Enters(x, p) { if (G.rules) e4TwoCol(x, p); if (x.e4LagGo) { delete x.e4LagGo; if (isCreature(x) || G.rules) pushAbility(x, p, 'Put two +1/+1 counters on that creature.', { ctx: { ent: x.uid }, kind: 'trig' }); } if (x.mp && x.mp.e4t && /\bLand\b/.test(String(x.card.type || '').split(' // ')[0])) { x.tapped = true; log(x.card.name + ' enters tapped', 't'); } if (G.rules && trigLines(x.card).some(l => /^as (?:~|this [a-z]+) enters, note your life total\.?$/i.test(l))) { x.e4Life = G.players[p].life; log(x.card.name + ': ' + G.players[p].name + "'s life total is noted (" + x.e4Life + ')', 't'); } }
// A loyalty ability on the stack, and an amount that is fixed as the ability is activated ("where X is … as you activate this ability")
function e4Activated(a, x, p, loyal) {
  if (!a || !a.abil) return; if (loyal) a.abil.e4Loy = 1;
  for (const e of G.players[p].e4PwC || []) if (e.k === turnKey() && /\bPlaneswalker\b/.test(typeOf(x)) && isSub(x, e.t)) { log(e.by + ': that ability is copied', 't'); OX.e4CopyAb(p, a.uid, e.by); }
  const m = String(a.abil.text).match(/where X is (.+?) as you activate this ability/i); if (m) { const v = OX.e4Amount(p, x, m[1]); if (v != null) a.abil.text = a.abil.text.replace(m[0], () => 'where X is ' + v); }
}
// "You may reveal this card from your opening hand. If you do, …"
async function e4Opening(x, seat) { const l = trigLines(x.card).find(t => /^you may reveal (?:this card|~) from your opening hand\. if you do, /i.test(t)); if (!l) return false; await OX.e4Say(seat, x, l); return true; }



/* ---------- e4, fourth round: cards that do something from the graveyard, limits written on a card, damage turned aside ---------- */
// "When this card is put into your graveyard from your library, …" (Gaea's Blessing, Creeping Chill)
function e4FromLib(x) { if (x.token || x.faceDown) return; for (const l of trigLines(x.card)) { const m = l.match(/^when (?:~|this card) is put into (?:your|a) graveyard from your library, (.+)$/i); if (m) pushAbility(x, x.owner, m[1], { ctx: {}, kind: 'trig' }); } }
// "When you roll a natural 20, return this card from your graveyard to your hand." (Critical Hit)
function e4Nat(p, v, d) { if (!G || !G.rules || +d !== 20 || +v !== 20 || !G.players[p]) return; for (const x of G.players[p].z.graveyard.slice()) for (const l of trigLines(x.card)) { const m = l.match(/^when you roll a natural 20, (return this card from your graveyard to your hand\.?)$/i); if (m) pushAbility(x, p, m[1], { ctx: {}, kind: 'trig' }); } }
// "At the beginning of your upkeep, if you have more cards in hand than each opponent, you may return this card from your graveyard to your hand."
function e4GyUpkeep() {
  if (!G.rules) return; const p = G.active, me = G.players[p]; if (!me || me.lost) return; const os = opponentsOf(p).filter(i => !G.players[i].lost).map(i => G.players[i].z.hand.length);
  for (const x of me.z.graveyard.slice()) for (const l of trigLines(x.card)) { const m = l.match(/^at the beginning of your upkeep, (if (you have more cards in hand than each opponent|an opponent has no cards in hand), you may return this card from your graveyard to your hand\.?)$/i); if (m && (/^you have/i.test(m[2]) ? os.every(n => me.z.hand.length > n) : os.some(n => !n))) pushAbility(x, p, m[1], { ctx: {}, kind: 'trig' }); }
}
// "When you cast a Bolas planeswalker spell, exile this card from your graveyard. That planeswalker enters with an additional loyalty counter on it." (Dark Intimations)
function e4Cast(s, p) { if (!G.rules || !G.players[p]) return; const ty = String(s.card.type || '').split(' // ')[0]; for (const x of G.players[p].z.graveyard.slice()) for (const l of trigLines(x.card)) { const m = l.match(/^when you cast an? ([a-z]+) planeswalker spell, exile this card from your graveyard\. that planeswalker enters with an additional loyalty counter on it\.?$/i); if (m && /\bPlaneswalker\b/.test(ty) && new RegExp('\\b' + m[1] + '\\b', 'i').test(ty)) { moveInst(x.uid, p, 'exile'); s.e4Loy1 = (s.e4Loy1 || 0) + 1; log(x.card.name + ' is exiled from the graveyard: ' + s.card.name + ' will enter with an additional loyalty counter', 't'); } } }
/* Haunt on a spell (rule 702.55): once it has resolved it is exiled haunting a creature, and when that creature dies … */
function e4Resolved(uid, p) { const f = findInst(uid); if (!G.rules || !f || f.zone !== 'graveyard' || f.x.copy || !hasKwLine(f.x.card, 'haunt')) return; pushAbility(f.x, p, 'Exile this card haunting target creature.', { ctx: {}, kind: 'trig' }); }
function e4Haunted(uid) { for (const pl of G.players) for (const x of pl.z.exile) if (x.e4Ha === uid) { delete x.e4Ha; for (const l of trigLines(x.card)) { const m = l.match(/^when the creature this card haunts dies, (.+)$/i); if (m) pushAbility(x, x.owner, m[1], { ctx: {}, kind: 'trig' }); } } }
/* A keyword that a card in the graveyard has until end of turn (Araumi: encore; Cursecloth Wrappings: embalm; Songcrafter Mage: harmonize) */
function e4GyOn(x, k) { const c = x.card, cap = k[0].toUpperCase() + k.slice(1), cost = String(c.mana || '').split(' // ')[0], line = /^(?:jump-start|retrace)$/.test(k) ? cap : cost ? cap + ' ' + cost : ''; if (!line) return; if (!x.e4Gy) x.e4Gy = { t: turnKey(), c }; x.card = { ...c, id: c.id + '~gy' + strHash(line), band: c.band || c.id, text: (c.text ? c.text + '\n' : '') + line }; }
function e4GyOff(x) { if (!x.e4Gy) return; const c = x.e4Gy.c; delete x.e4Gy; if (c && c.id) x.card = c; }
/* Text changing (rule 612): one color word or basic land type for another */
function e4TxtCard(c, l) { const key = 'e4txt' + l.map(e => (e.ty ? 't:' + e.ty : e.nm ? 'n:' + e.nm : e.box != null ? 'b:' + strHash(e.box) : e.f + '>' + e.g)).join(); return memoize(c, key, () => { let t = String(c.text || ''), y = String(c.type || ''); const cap = w => w[0].toUpperCase() + w.slice(1); let nm = c.name; for (const e of l) { if (e.ty) { y = e.ty; continue; } if (e.nm) { nm = e.nm; continue; } if (e.box != null) { t = e.box; continue; } const lo = e.f.toLowerCase(), go = e.g.toLowerCase(); if (/^(?:white|blue|black|red|green)$/.test(lo)) t = t.replace(new RegExp('\\b(non)?' + lo + '\\b', 'g'), (_, n) => (n || '') + go).replace(new RegExp('\\b(Non)?' + cap(lo) + '\\b', 'g'), (_, n) => (n ? 'Non' + go : cap(go))); else { const r = new RegExp('\\b' + cap(lo) + '(s|walk)?\\b', 'g'), q = new RegExp('\\b' + lo + '(walk)\\b', 'g'), f = (_, s) => cap(go) + (s && !(s === 's' && /s$/.test(go)) ? s : ''); t = t.replace(r, f).replace(q, (_, s) => go + s); y = y.replace(r, f); } } return { ...c, id: c.id + '~' + strHash(key), band: c.band || c.id, name: nm, text: t, type: y }; }); }
function e4TxtOn(x, e) { x.e4Txt = [...(x.e4Txt || []), e]; const f = findInst(x.uid); if (f && f.zone === 'battlefield') bandSync(x); else { if (!x.e4TxtC) x.e4TxtC = x.card; x.card = e4TxtCard(x.e4TxtC, x.e4Txt); } }
function e4TxtOff(x, all) { if (!x.e4Txt) return; x.e4Txt = all ? [] : x.e4Txt.filter(e => !e.k || e.k === turnKey() + '+'); const f = findInst(x.uid); if (!x.e4Txt.length) delete x.e4Txt; if (x.e4TxtC) { x.card = x.e4Txt ? e4TxtCard(x.e4TxtC, x.e4Txt) : x.e4TxtC; if (!x.e4Txt) delete x.e4TxtC; } if (f && f.zone === 'battlefield') bandSync(x); }
/* What a card says about itself */
const e4Own = (c, w) => { const nm = String(c.name || '').split(' // ')[0], l = String(c.text || '').split('\n'); return l.some(t => t.replace(/\.$/, '') === nm + ' is ' + w || t.replace(/\.$/, '') === '~ is ' + w); };
function e4Flash(c, p) { for (const l of trigLines(c)) { const m = l.match(/^(?:~|this spell) has flash as long as (.+?)\.?$/i); if (m) { if (/^you(?:'ve| have) committed a crime this turn$/i.test(m[1])) { if (G.players[p] && G.players[p].e4Crime === turnKey()) return true; } else if (condCheck(m[1], p, null, null) === true) return true; } } return false; }
function e4XMax(c, v) { if (/\bx can't be greater than the number of players in the game\b/i.test(c.text || '')) { const n = G.players.filter(q => !q.lost).length; if (v > n) return c.name + ": X can't be greater than the number of players in the game (" + n + ')'; } return ''; }
const e4Limit = ab => { const m = String(ab.effect || '').match(/\bactivate no more than (twice|three times) each turn\b/i); return m ? (/^twice/i.test(m[1]) ? 2 : 3) : 0; };
function e4OnlyWhy(ab, x, q) {
  const n = e4Limit(ab); if (n && x.e4Act && x.e4Act.k === turnKey() && (x.e4Act['a' + strHash(ab.label)] || 0) >= n) return 'That ability can be used no more than ' + (n === 2 ? 'twice' : 'three times') + ' each turn';
  const m = (String(ab.effect || '') + ' ' + (ab.only ? 'Activate only ' + ab.only : '')).match(/\bactivate only if there are (\w+(?:-\w+)?|\d+) or more loyalty counters among (.+?) you control\b/i);
  if (m) { const W = { ten: 10, fifteen: 15, twenty: 20, 'twenty-five': 25, thirty: 30 }, need = W[m[1].toLowerCase()] || +m[1] || 25, sub = (String(x.card.type || '').split('—')[1] || '').trim().split(' ')[0], have = G.players[q].z.battlefield.filter(y => !y.faceDown && /\bPlaneswalker\b/.test(typeOf(y)) && (!sub || isSub(y, sub))).reduce((t, y) => t + (+(y.counters || {}).loyalty || 0), 0); if (have < need) return 'That ability can be used only with ' + need + ' or more loyalty counters among your ' + (sub || 'planeswalker') + 's (now ' + have + ')'; }
  return '';
}
function e4CountAct(ab, x) { if (!e4Limit(ab)) return; const k = 'a' + strHash(ab.label); if (!x.e4Act || x.e4Act.k !== turnKey()) x.e4Act = { k: turnKey() }; x.e4Act[k] = (x.e4Act[k] || 0) + 1; }
/* Loyalty abilities at instant speed for one type this turn, or not at all */
const e4LoyOK = (x, p) => !!(G && G.rules && G.players[p] && ((G.players[p].e4LoyAny || []).some(e => e.k === turnKey() && isSub(x, e.t)) || G.players[p].z.battlefield.some(y => y.emblem && /^you may activate loyalty abilities of planeswalkers you control on any player's turn any time you could cast an instant/i.test(String(y.card.text || '')))));
function e4NoLoyal(p) { const e = G.e4NoLoy; return e && e.k === turnKey() && e.p !== p ? e.by + " says opponents can't activate planeswalkers' loyalty abilities this turn" : ''; }
/* Dice: one more, and one that is ignored (Bamboozling Beeble) */
function e4DiceDone(p, e) { const pl = G.players[p]; pl.e4Dice = (pl.e4Dice || []).filter(q => q !== e && q.t === turnKey()); if (!pl.e4Dice.length) delete pl.e4Dice; }
async function e4Roll1(p, n) {
  const r = () => 1 + Math.floor(Math.random() * n), e = ((G.players[p] || {}).e4Dice || []).find(q => q.t === turnKey()); if (!e) return r(); e4DiceDone(p, e);
  const a = r(), b = r(), ig = await OX.e4Ask(e.p, e.by + ': ' + G.players[p].name + ' rolled ' + a + ' and ' + b + '. Which roll is ignored?', [String(a), String(b)], (e.p === p) === (a <= b) ? 0 : 1); log(e.by + ': ' + G.players[p].name + ' rolls ' + a + ' and ' + b + ', and the ' + (ig ? b : a) + ' is ignored', 't'); return ig ? a : b;
}
/* Only the nearest opponent to the left or right may be attacked (Teyo, Geometric Tactician) */
function e4DirWhy(p, def) { const e = G.e4Dir; if (!e || def === p) return ''; const N = G.players.length, s = e.d === 'right' ? N - 1 : 1; for (let k = 1; k < N; k++) { const q = (p + s * k) % N; if (!G.players[q].lost) return q === def ? '' : e.by + ': only the nearest opponent to the ' + e.d + ' (' + G.players[q].name + ') can be attacked'; } return ''; }
const e4PhLocked = x => !!x.phLock;
/* Damage that is prevented or dealt to something else */
function e4Hurt(to, n, src, by) {
  const sf = src && src.uid != null ? findInst(src.uid) : null, q = sf ? sf.p : src && src.owner != null ? src.owner : 0; if (!to || !(n > 0)) return;
  if (to.pl != null) { const pl = G.players[to.pl]; if (!pl || pl.lost) return; n = prevLeft(pl, n, pl.name, src); if (!(n > 0)) return; pl.life -= n; log(by + ' deals ' + n + ' damage to ' + pl.name + ' (life → ' + pl.life + ')', 't'); srcDamagePlayer(q, to.pl, n, src, false); return; }
  const f = findInst(to.u); if (!f || f.zone !== 'battlefield') return; const x = f.x; n = prevLeft(x, n, x.card.name, src); if (!(n > 0)) return; x.hurtT = turnKey();
  if (!isCreature(x) && x.counters.loyalty != null) x.counters.loyalty = Math.max(0, x.counters.loyalty - n); else if (isCreature(x)) { x.dmg = (x.dmg || 0) + n; dealtDamage(x, f.p, n); } else return;
  log(by + ' deals ' + n + ' damage to ' + x.card.name, 't');
}
let E4PREV = 0;
function e4Prevent1(t, n, name, src, combat) {
  if (E4PREV > 4) return null; const f = t.card ? findInst(t.uid) : null, seat = t.card ? (f ? f.p : -1) : G.players.indexOf(t), pl = G.players[seat]; if (!pl || (!pl.e4Prev && !pl.e4Shield && !pl.e4ProtP && !G.e4PrevC)) return null; const now = turnKey();
  const sf = src && src.uid != null ? findInst(src.uid) : null, q = sf ? sf.p : src && src.owner; E4PREV++;
  if (pl.e4ProtP && q != null && e4ProtFrom(seat, q) && (!t.card || /\bPlaneswalker\b/.test(typeOf(t)))) { E4PREV--; log('The damage to ' + name + ' is prevented (protection from ' + G.players[q].name + ')', 't'); return 0; }
  for (const e of G.e4PrevC || []) if (e.t === now && src && src.card && !src.faceDown && colorsOf(src.card).has(e.col) && (e.to.pl != null ? !t.card && e.to.pl === seat : !!t.card && t.uid === e.to.u)) { E4PREV--; log(e.by + ': the ' + n + ' damage to ' + name + ' is prevented', 't'); return 0; }
  try {
    if (!t.card || /\bPlaneswalker\b/.test(typeOf(t))) for (const e of pl.e4Prev || []) if (e.t === now && (!e.cb || combat) && (!e.foe || q !== seat)) {
      log(e.by + ': the ' + n + ' damage to ' + name + ' is prevented', 't');
      if (e.back && src) { const y = (findInst(e.src) || {}).x || { uid: -1, owner: e.p, card: { id: 'e4', name: e.by, type: 'Instant', mana: '', text: '' } }; if (sf && sf.zone === 'battlefield' && isCreature(src)) e4Hurt({ u: src.uid }, n, y, e.by); else if (q != null) e4Hurt({ pl: q }, n, y, e.by); }
      return 0;
    }
    const s = t.card ? null : (pl.e4Shield || []).find(e => e.t === now && e.n > 0); if (!s) return null; const k = Math.min(n, s.n); s.n -= k; log(s.by + ': ' + k + ' damage to ' + name + ' is prevented', 't');
    if (s.to) e4Hurt(s.to, k, (findInst(s.src) || {}).x || { uid: -1, owner: s.p, card: { id: 'e4', name: s.by, type: '', mana: '', text: '' } }, s.by); return n - k;
  } finally { E4PREV--; }
}
// "Whenever that creature deals combat damage to a player or planeswalker this turn, …" (Hunter's Insight), and which planeswalkers something has damaged (The Fallen)
function e4HitDo(x, n) { for (const e of x.e4Hits || []) if (e.k === turnKey() && n > 0) { const s = findInst(e.by), y = s ? s.x : x; pushAbility(y, e.p, String(e.t).replace(/\bthat many\b/gi, String(n)).replace(/\bDraw 1 cards\b/, 'Draw a card'), { ctx: {}, kind: 'trig' }); } }
function e4NotePw(src, y) { if (src && src.uid != null) e4NoteSrc(src, 'p' + y.uid); }
function e4EvidWatch(q) { if (G.rules) eachLine((y, i, line) => { const m = line.match(/^whenever you collect evidence, (.+)$/i); if (m && i === q) trig(y, i, m[1]); }); }
// A hand that is played open (Stromgald Spy): everybody is told what is in it whenever that changes
function e4OpenTick() { G.players.forEach(pl => { if (!pl.e4OpenBy) return; const l = pl.e4OpenBy.filter(e => { const f = findInst(e.u); return f && f.zone === 'battlefield'; }); if (!l.length) { delete pl.e4OpenBy; delete pl.e4OpenS; return; } if (l.length !== pl.e4OpenBy.length) pl.e4OpenBy = l; const s = pl.z.hand.map(x => x.uid).join(); if (pl.e4OpenS !== s) { pl.e4OpenS = s; log(l[0].by + ': the hand of ' + pl.name + ' is revealed: ' + (pl.z.hand.map(x => x.card.name).join(', ') || 'no cards'), 't'); } }); }
function e4GoadTick() { for (const pl of G.players) for (const x of pl.z.battlefield) if (x.goad && x.goad.e4s != null) { const f = findInst(x.goad.e4s); if (!f || f.zone !== 'battlefield') { delete x.goad; G.seq++; } } }
{ const tk = OX.tick; OX.tick = () => { tk(); if (G && G.rules) { e4OpenTick(); e4GoadTick(); } }; }
// The end of the turn (cleanup step)
function e4EndTurn() { const p = G.active; for (const pl of G.players) { for (const z of ['graveyard', 'battlefield', 'stack']) for (const x of (pl.z[z] || []).slice()) { if (x.e4Gy) e4GyOff(x); if (x.e4Txt) e4TxtOff(x); } for (const x of pl.z.phased || []) if (x.phLock && x.phLock.p === p && x.phLock.k !== turnKey()) delete x.phLock; } }






/* ---------- e4, fifth round ---------- */
// A card exiled face down: only somebody who may look at it, or play it, sees what it is
function e4FdHidden(x) {
  const f = findInst(x.uid); if (!f || f.zone !== 'exile') return false; const me = G.viewHand; if ((x.e4Look || []).includes(me) || (x.mp && mayPlay(x, me))) return false;
  const s = findInst(x.hidBy); return !(s && s.zone === 'battlefield' && s.p === me && /\bhideaway\b|\blook at\b/i.test(s.x.card.text || ''));
}
// "You can cast only one more spell this turn." (Irencrag Feat) "Until your next turn, your opponents can't cast spells with the chosen name." (Comply)
function e4CardLock(p, card) {
  if (!card || /\bLand\b/.test(String(card.type || '').split(' // ')[0])) return ''; const o = G.players[p].e4One, n = G.casts && G.casts.key === turnKey() && Array.isArray(G.casts.by[p]) ? G.casts.by[p].length : 0;
  if (o && o.k === turnKey() && n >= o.n) return o.by + ' says ' + G.players[p].name + ' can cast no more spells this turn';
  const e = (G.e4NmLk || []).find(q => q.p !== p && opponentsOf(q.p).includes(p) && String(card.name || '').toLowerCase().split(' // ').concat(String(card.name || '').toLowerCase()).includes(q.nm)); return e ? e.by + ' says ' + G.players[p].name + " can't cast spells named " + card.name : '';
}
const e4NoGain = (pl, v, nv) => typeof nv === 'number' && nv > v && !!G && !!G.rules && !!pl.e4NoG && (pl.e4NoG === 'ever' || pl.e4NoG === turnKey());
const e4NoSearch = (p, name) => { if (G.e4NoS !== turnKey()) return false; log(name + ': ' + G.players[p].name + " can't search a library this turn", 't'); return true; };



/* ---------- e4, sixth round ---------- */
const E4GC = (name, mana, cmc, type, text, pt, col) => ({ id: 'e4garth-' + name.toLowerCase().replace(/ /g, '-'), name, mana, cmc, type, text, pt: pt || '', col: col || '', loy: '', img: '', sm: '', back: '' });
const e4GARTH = {
  Disenchant: E4GC('Disenchant', '{1}{W}', 2, 'Instant', 'Destroy target artifact or enchantment.', '', 'W'), Braingeyser: E4GC('Braingeyser', '{X}{U}{U}', 2, 'Sorcery', 'Target player draws X cards.', '', 'U'), Terror: E4GC('Terror', '{1}{B}', 2, 'Instant', "Destroy target nonartifact, nonblack creature. It can't be regenerated.", '', 'B'),
  'Shivan Dragon': E4GC('Shivan Dragon', '{4}{R}{R}', 6, 'Creature — Dragon', 'Flying\n{R}: Shivan Dragon gets +1/+0 until end of turn.', '5/5', 'R'), Regrowth: E4GC('Regrowth', '{1}{G}', 2, 'Sorcery', 'Return target card from your graveyard to your hand.', '', 'G'), 'Black Lotus': E4GC('Black Lotus', '{0}', 0, 'Artifact', '{T}, Sacrifice this artifact: Add three mana of any one color.', '', ''),
};
// The last word on what a permanent's card says: changed text, a harnessed ability (∞), a permanent that is no longer snow
function e4Last(x, c, how) {
  let r = c; if (x.e4Txt && how !== 'copy') r = e4TxtCard(r, x.e4Txt);
  if (how !== 'copy' && String(r.text || '').includes('∞ — ') && !x.e4Harn && !x.s3harn && !x.faceDown && G && G.rules) { const b = r; r = memoize(b, 'e4unh', () => ({ ...b, id: b.id + '~unh', band: b.band || b.id, text: String(b.text).split('\n').filter(l => !/^∞ — /.test(l)).join('\n') })); }
  if (x.e4Thaw && how !== 'copy' && (x.e4Thaw === 'ever' || (G && x.e4Thaw === turnKey())) && /\bSnow /.test(String(r.type || '').split('—')[0])) { const b = r; r = memoize(b, 'e4thaw', () => ({ ...b, id: b.id + '~thaw', band: b.band || b.id, type: String(b.type).replace(/\bSnow /, '') })); }
  return r;
}
// "The next time one or more creatures or planeswalkers enter this turn, they enter as copies of the chosen creature." (Mystic Reflection)
function e4MysEnter(x, from) {
  if (!G || !G.rules || !Array.isArray(G.e4Mys) || x.faceDown || !/\b(?:Creature|Planeswalker)\b/.test(String(x.card.type || '').split(' // ')[0])) return false;
  const st = stackItems(), top = st[st.length - 1], id = from === 'stack' || !top ? 'x' + x.uid : 'r' + (top.x ? top.x.uid : top.uid), l = G.e4Mys.filter(e => e.t === turnKey()), e = l.find(q => q.on === id) || l.find(q => q.on == null); if (!e) return false;
  e.on = id; const f = findInst(e.u); if (f && f.zone === 'battlefield' && !f.x.faceDown) e.c = bandCardNow(f.x, 'copy'); const own = x.base || x.card; delete x.clPick; x.cl = cloneCard(own, e.c, { mods: [], line: 'mys:' + strHash(JSON.stringify([e.c.id, e.c.name])) }, own.id); log(e.by + ': ' + own.name + ' enters as a copy of ' + e.c.name, 't'); return true;
}
// "The next spell you cast this turn has cascade."
function e4Cascade(s, p) { const pl = G.players[p]; if (!G.rules || !pl || !Array.isArray(pl.e4Casc)) return; const l = pl.e4Casc.filter(e => e.t === turnKey()); delete pl.e4Casc; for (const e of l) pushAbility(s, p, 'Cascade: exile cards from the top of your library until you exile a nonland card that costs less. You may cast it without paying its mana cost.', { kind: 'trig', ctx: {}, cascade: s.card.cmc || 0 }); }
// Protection from a player (Eon Frolicker): their things can't target or damage this player and this player's planeswalkers
const e4ProtFrom = (i, q, src) => !!(G && G.rules && G.players[i] && ((G.players[i].e4ProtP || []).includes(q) || (src && src.card && !src.faceDown && G.players[i].e4ProtC && G.players[i].e4ProtC.k === turnKey() && colorsOf(src.card).has(G.players[i].e4ProtC.c))));
const e4ProtPw = (x, p, out) => { const l = G && G.rules && G.players[p] && G.players[p].e4ProtP; if (l && l.length && /\bPlaneswalker\b/.test(typeOf(x))) out.push(...l.map(q => 'player:' + q)); };
// Excess damage dealt to creatures and planeswalkers this turn: whose they were
function e4Excess(p) { const k = turnKey(); if (!G.e4Exc || G.e4Exc.k !== k) G.e4Exc = { k, l: [] }; if (!G.e4Exc.l.includes(p)) G.e4Exc.l.push(p); }
function e4NoteExc(x, p, n) { if (G.rules && isCreature(x) && n > 0 && ((x.dmg || 0) > Math.max(0, pt(x, p)[1]) || (x.dt && n > 1))) e4Excess(p); }
// a new combat phase: what was put into a graveyard before it was not put there this combat (Storrev)
function e4NewCb() { const l = G.e4Mv; if (l && Array.isArray(l.list)) for (const e of l.list) delete e.cb; }
// how much of the mana that was spent came from snow sources: {S} spent
function e4Snow(pl, plan, pool0, spent) {
  const sn = x => /\bSnow\b/.test(typeOf(x)), made = plan.use.reduce((t, u) => t + String(u.opt || '').length, 0), byS = plan.use.reduce((t, u) => t + (sn(u.x) ? String(u.opt || '').length : 0), 0); let fromPool = Math.max(0, spent - made), fl = 0; if (!fromPool) return Math.min(spent, byS);
  const have = { ...pool0 }; for (const x of pl.z.battlefield) if (x.mt && x.mt.o && !x.mt.e4s && x.tapped && sn(x)) { let k = 0; for (const c of String(x.mt.o)) if (have[c] > 0) { have[c]--; k++; } if (k && fl < fromPool) { fl += k; x.mt.e4s = 1; } } return Math.min(spent, byS + Math.min(fl, fromPool));
}
// Temporal Aperture: the card on top may be played for free while it stays there
const e4AperOK = (p, x) => { const e = G && G.rules && G.players[p] && G.players[p].e4Aper; return !!e && !!x && e.t === turnKey() && e.u === x.uid && G.players[p].z.library[0] === x; };
// "Choose five", "Choose X", "choose one or more instead": how many modes of a spell may be chosen
async function e4Pick(c, p, pick, st, opt) {
  const t = String(c.text || ''); if (st.pickX) { if (opt.e4x == null) { const v = parseInt(await askText(c.name + ': what is X? (that many modes are chosen)', '1'), 10); if (isNaN(v) || v < 0) return null; opt.e4x = v; } return [opt.e4x, opt.e4x]; }
  if (/if there are eight or more permanent cards in your graveyard as you cast this spell, choose one or more instead/i.test(t) && G.players[p].z.graveyard.filter(x => /\b(?:Artifact|Battle|Creature|Enchantment|Land|Planeswalker)\b/.test(String(x.card.type || '').split(' // ')[0])).length >= 8) return [1, st.modes.length];
  return pick;
}
// "As this artifact enters, choose two colors." (Tablet of the Guilds)
function e4TwoCol(x, p) {
  if (!trigLines(x.card).some(l => /^as (?:~|this [a-z]+) enters, choose two colors\.?$/i.test(l))) return; const pl = G.players[p], W = ['white', 'blue', 'black', 'red', 'green'], ct = W.map(w => [...pl.z.library, ...pl.z.hand, ...pl.z.battlefield].filter(y => colorsOf(y.card).has(COLOR_WORD[w])).length); x.e4Cols = W.map((w, i) => [ct[i], w]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(q => q[1]);
  const tell = y => log(x.card.name + ': ' + pl.name + ' chooses ' + y.e4Cols.join(' and '), 't'); if (pl.bot || !canControl(p)) { tell(x); return; }
  (async () => { const i = await pickOption(x.card.name + ': choose two colors (the first)', W.map(w => w[0].toUpperCase() + w.slice(1))), a = i == null || i < 0 || i > 4 ? x.e4Cols[0] : W[i], R = W.filter(w => w !== a), j = await pickOption(x.card.name + ': and the second', R.map(w => w[0].toUpperCase() + w.slice(1))), b = j == null || j < 0 || j > 3 ? (R.includes(x.e4Cols[1]) ? x.e4Cols[1] : R[0]) : R[j], f = findInst(x.uid); if (!f) return; f.x.e4Cols = [a, b]; tell(f.x); render(); })();
}
// The turn order (Aeon Engine): one step on, in the direction the game goes now. After a reversal the turns get a name of their own.
function e4NextSeat(n) { if (G.e4RevN) { delete G.e4RevN; G.xturn = (G.xturn || 0) + 1; } return (G.active + (G.e4Rev ? n - 1 : 1)) % n; }
// Dimensional Breach
function e4BreachUpkeep() { if (!G.rules || !Array.isArray(G.e4Br)) return; const p = G.active; for (const e of G.e4Br) { e.l = e.l.filter(q => { const f = findInst(q.u); return f && f.zone === 'exile' && (f.x.e4Lx || 0) === q.lx; }); if (!e.l.some(q => findInst(q.u).x.owner === p)) continue; const s = findInst(e.src); pushAbility(s ? s.x : { uid: -1, owner: e.p, card: { id: 'e4', name: e.by, type: 'Sorcery', mana: '', text: '' } }, e.p, 'E4 breach back.', { ctx: {}, kind: 'trig' }); } G.e4Br = G.e4Br.filter(e => e.l.length); if (!G.e4Br.length) delete G.e4Br; }
// "X is the number of cards in an opponent's hand." (Bargaining Table)
async function e4OppHand(c, p) { const l = opponentsOf(p).filter(i => !G.players[i].lost); if (!l.length) return NaN; const i = l.length < 2 ? 0 : await pickOption(c.name + ': the hand of which opponent? (X is the number of cards in it)', l.map(q => esc(G.players[q].name) + ' (' + G.players[q].z.hand.length + ')')); return i == null || i < 0 ? NaN : G.players[l[i]].z.hand.length; }



/* ---------- e4, eighth part ---------- */
// "The next X damage that would be dealt to target … this turn is dealt to another target … instead." (Captain's Maneuver)
function e4Prevent(t, n, name, src, combat) {
  let k = n, moved = false; if (G.e4ShiftL && n > 0 && E4PREV <= 4) {
    const f = t.card ? findInst(t.uid) : null, seat = t.card ? (f ? f.p : -1) : G.players.indexOf(t);
    for (const e of G.e4ShiftL) {
      if (!(k > 0) || e.t !== turnKey() || !(e.n > 0) || !(e.to.pl != null ? !t.card && e.to.pl === seat : !!t.card && t.uid === e.to.u)) continue;
      const g = e.to2.pl != null ? null : findInst(e.to2.u); if (e.to2.pl != null ? !G.players[e.to2.pl] || G.players[e.to2.pl].lost : !g || g.zone !== 'battlefield') continue;      // nobody there to take it
      const v = Math.min(k, e.n); e.n -= v; k -= v; moved = true; log(e.by + ': ' + v + ' damage to ' + name + ' is dealt to ' + (g ? g.x.card.name : G.players[e.to2.pl].name) + ' instead', 't');
      E4PREV++; try { e4Hurt(e.to2, v, src || { uid: -1, owner: seat < 0 ? 0 : seat, card: { id: 'e4', name: e.by, type: '', mana: '', text: '' } }, src && src.card ? src.card.name : e.by); } finally { E4PREV--; }
    }
    if (moved && !(k > 0)) return 0;
  }
  const r = e4Prevent1(t, k, name, src, combat); return r == null && moved ? k : r;
}
// "…creatures can't attack you or planeswalkers you control unless their controller pays 2 life for each of those creatures." (Sivitri)
const E4LTAX = /^creatures can't attack (you|you or planeswalkers you control) unless their controller pays (\d+) life for each of those creatures$/i, e4LifeTax = t => E4LTAX.test(t);
function e4AtkLife(x, p, seat, pw) {
  let n = 0; const by = []; if (!G.rules) return { n: 0 }; for (const y of G.players[seat].z.battlefield) for (const t of staticSents(y, seat)) { const m = t.match(E4LTAX); if (!m || (pw && /^you$/i.test(m[1]))) continue; n += +m[2]; by.push(y.card.name); }
  if (!n) return { n: 0 }; const pl = G.players[p], no = pl.life < n || (pl.bot && pl.life - n < 5);
  return { n, no, by: by.join(', ') };
}
// nothing is looked at (rule 704.4) while an effect that ends in "if it would die this turn, exile it instead" is under way
let e4SbaHold = false;
{ const f = checkState; checkState = (...a) => (e4SbaHold ? undefined : f(...a)); }
const e4HoldSba = v => { e4SbaHold = !!v; };

/* ---------- e4, ninth part ---------- */
// "Whenever you lose life, you gain 2 life for each 1 life you lost." (Transcendence)
const e4PerLost = (t, n) => String(t).replace(/\bgain (\d+) life for each 1 life (?:you|they) lost\b/i, (_, k) => 'gain ' + (+k * n) + ' life');
// "When you have 20 or more life, you lose the game.": looks at the state of the game (rule 603.8), once until it has left the stack
function e4LifeState() {
  if (!G || !G.rules || G.over) return;
  G.players.forEach((pl, q) => { if (!pl.lost) for (const y of pl.z.battlefield) { if (y.faceDown || !/\bor more life, /i.test(y.card.text || '')) continue; for (const line of linesOf(y)) {
    const m = line.match(/^when you have (\d+) or more life, (.+)$/i); if (!m || pl.life < +m[1] || G.players.some(p => p.z.stack.some(f => f.abil && f.abil.src === y.uid && f.abil.text === m[2]))) continue;
    const k = turnKey(); if (!y.e4LS || y.e4LS.t !== k) y.e4LS = { t: k, n: 0 }; if (y.e4LS.n++ < 3) pushAbility(y, q, m[2], { ctx: {}, kind: 'trig' }); } } });      // at most three times a turn, for a player who can't lose
}
{ const f = checkState; let on = false; checkState = (...a) => { const r = f(...a); if (!on && !e4SbaHold) { on = true; try { e4LifeState(); } finally { on = false; } } return r; }; }

/* ---------- e4, tenth part: "you may cast … from your graveyard this turn" ---------- */
// pl.e4Gy = [{ k: turn, n: how many are left, u: [uids] or f: words, z: [whose graveyards], land, free, ex, any, tap, by }]: a permission that is looked at when a card is played, so cards that get there later count too
Object.assign(GY_KIND, { 'x:e4gy': 'may be played' });
function e4GyMay(x, p) {
  const l = G && G.rules && G.players[p] && G.players[p].e4GyP; if (!Array.isArray(l) || !l.length || x.token) return null; const f = findInst(x.uid); if (!f || f.zone !== 'graveyard') return null;
  const land = /\bLand\b/.test(String(x.card.type || '').split(' // ')[0]);
  return l.find(e => e.k === turnKey() && e.n > 0 && (!land || e.land) && (land || x.card.mana) && (e.u ? e.u.includes(x.uid) && f.p === e.o : e.z.includes(f.p) && OX.e4GyFits(p, e, x.uid))) || null;
}
const e4GyWho = x => { for (let q = 0; q < G.players.length; q++) if (!G.players[q].lost && canControl(q) && e4GyMay(x, q)) return q; return -1; };
function e4GyItems(x, add) { const q = e4GyWho(x); if (q < 0) return; const e = e4GyMay(x, q), land = /\bLand\b/.test(String(x.card.type || '').split(' // ')[0]); add.push([(land ? '▶ Play this land from the graveyard' : 'Cast it from the graveyard: ' + (e.free ? 'without paying its mana cost' : String(x.card.mana || '').split(' // ')[0])) + ' (' + e.by + ', this turn)', 'x:e4gy']); }
const e4GyOthers = p => (G.players[p].e4GyP || []).length ? G.players.flatMap((pl, q) => (q === p ? [] : pl.z.graveyard.filter(x => e4GyMay(x, p)))) : [];
async function e4GyPlay(f0) {
  const x = f0.x, q = e4GyWho(x), e = q < 0 ? null : e4GyMay(x, q); if (!e) return; const own = f0.p, mana = String(x.card.mana || '').split(' // ')[0], land = /\bLand\b/.test(String(x.card.type || '').split(' // ')[0]);
  if (own !== q) { const f = findInst(x.uid); G.players[own].z.graveyard.splice(f.i, 1); G.players[q].z.graveyard.push(x); G.seq++; }
  if (land && e.tap) x.entT = true;
  try { await playCard(findInst(x.uid), land ? {} : { ...(e.any ? { e4any: 1 } : { alt: e.free ? '{0}' : mana }), ...(e.free ? { nocost: true } : {}), kw: 'from the graveyard', ...(e.ex ? { fb: true } : {}) }); }
  finally {
    const g = findInst(x.uid);
    if (g && g.zone === 'graveyard') { delete x.entT; if (own !== q && g.p === q) { G.players[q].z.graveyard.splice(g.i, 1); G.players[own].z.graveyard.push(x); G.seq++; } }
    else { e.n--; if (e.g) for (const o of G.players[q].e4GyP || []) if (o.g === e.g) { o.gn--; if (o.gn <= 0) o.n = 0; } if (!land && e.tap && g) g.x.entT = true; log(x.card.name + ' was played from ' + (own === q ? 'the' : G.players[own].name + "'s") + ' graveyard (' + e.by + ')', 't'); }
  }
  render();
}

// The reader rewords a few sentences for itself; what the players see is put back into plain words
const E4PLAIN = [[/\bthat player or that permanent's controller controls\b/g, 'that player controls'], [/\bthat's e4fresh\b/g, 'that was discarded or put there from a library this turn'], [/\ba card that's e4isf\b/g, 'an instant or sorcery card or a creature card with flying'], [/\bthat are e4disced\b/g, 'that you cycled or discarded this turn'], [/\bE4cspell\b/g, 'that spell'], [/\be4from(hand|graveyard|library)\b/g, 'from the $1'], [/\be4 unmark (suspected|goaded) ([^.,?]+)/g, '$2 is no longer $1'], [/\b[eE]4 ?(?=[a-z])/g, '']];
const e4Plain = t => (typeof t === 'string' && /[eE]4/.test(t) && /\b[eE]4 ?[a-z]/.test(t) ? E4PLAIN.reduce((s, [a, b]) => s.replace(a, b), t) : t);
{ const c = confirmBox, a = askText, o = pickOption, m = pickMany, p = pickPlayer, k = pickCards, g = pickTarget, l = log, t = toast;
  confirmBox = (s, ...r) => c(e4Plain(s), ...r); askText = (s, ...r) => a(e4Plain(s), ...r); pickOption = (s, q, ...r) => o(e4Plain(s), Array.isArray(q) ? q.map(e4Plain) : q, ...r); pickMany = (s, q, ...r) => m(e4Plain(s), Array.isArray(q) ? q.map(e4Plain) : q, ...r); pickPlayer = (s, ...r) => p(e4Plain(s), ...r); pickCards = (s, ...r) => k(e4Plain(s), ...r); pickTarget = (s, ...r) => g(e4Plain(s), ...r); log = (s, ...r) => l(e4Plain(s), ...r); toast = (s, ...r) => t(e4Plain(s), ...r); }

// What a spell does, in the order it is printed: "Then …" under the list of modes comes after the chosen ones (Blood on the Snow)
const e4Says = (st, x) => { const l = (x.modes || []).map(i => st.modes[i]), late = st.modes ? st.pre.filter(t => /^Then /.test(t) && !/\btarget\b/i.test(t)) : []; return late.length ? [...st.pre.filter(t => !late.includes(t)), ...l, ...late] : [...st.pre, ...l]; };

// "its owner creates …" with nothing else spoken of: the ability's own source, wherever it is by now
const e4SrcSeat = c => { const x = c.src || (c.srcUid != null && c.srcUid >= 0 ? (findInst(c.srcUid) || {}).x : null), q = x ? x.owner : c.lk && c.lk.self ? c.lk.p : null; return q != null && G.players[q] && !G.players[q].lost ? [q] : []; };
// "its owner creates a token for each quest counter on it": the number belongs to what that player does
const e4SubEach = (pr, each, n) => { if (!each || !pr.steps.length || pr.steps[0].each) return pr; const s = pr.steps[0]; if (/\b(?:they|their|that player)\b/i.test(each)) return { ...pr, steps: [{ ...s, each }, ...pr.steps.slice(1)] }; const k = n(); return s.n == null ? (k ? pr : { ...pr, steps: [] }) : { ...pr, steps: [{ ...s, n: String(k * amt(s.n, null)) }, ...pr.steps.slice(1)] }; };

{ const u = abUsable; abUsable = (x, p, ab) => u(x, p, ab) && !(ab.kind === 'loyalty' && G.e4NoLoy && e4NoLoyal(p)); }

const e4HzBack = (f, x) => { const h = f.x.e4Hz; if (!h || h.s !== x.uid) return false; delete f.x.e4Hz; log(f.x.card.name + ' goes back to the ' + h.z + ' of ' + G.players[f.x.owner].name + ' (' + x.card.name + ' left)', 't'); moveInst(f.x.uid, f.x.owner, h.z); return true; };

const e4HeldO = (c, u) => { const f = findInst(c.srcUid != null ? c.srcUid : c.src ? c.src.uid : -1); if (f && f.zone === 'battlefield' && RegExp('\\breturn the exiled card', 'i').test(textOf(cardNow(f.x)))) f.x.heldO = [...(Array.isArray(f.x.heldO) ? f.x.heldO : []), u]; };

// What happened this turn, for the cards that count it: counters put on creatures, opponents attacked, spells and abilities from a graveyard, modes chosen
function e4Did(p, k, v) { const pl = G.players[p]; if (!pl) return; const l = turnList(pl, k); if (l.length < 400) l.push(v); }
const e4DidL = (p, k) => { const l = G.players[p] && G.players[p][k]; return l && l.k === turnKey() && Array.isArray(l.list) ? l.list : []; };
// "When this artifact leaves the battlefield this turn, destroy that creature."
function e4LeftT(x) { const l = G.e4LeftL || []; if (!l.length) return; const now = turnKey(), due = l.filter(e => e.t === now && e.u === x.uid); G.e4LeftL = l.filter(e => e.t === now && e.u !== x.uid); if (!G.e4LeftL.length) delete G.e4LeftL; for (const e of due) { const s = findInst(e.src); pushAbility(s ? s.x : x, e.p, e.text, { ctx: { ent: e.on }, kind: 'trig' }); } }
// "Until end of turn, you may look at face-down creatures you don't control any time." (Lumbering Laundry)
function e4SeeFd(items, x, zone, p) { const me = G.players[G.viewHand]; if (!x.faceDown || zone !== 'battlefield' || !x.base || canControl(p) || !me || me.e4FdL !== turnKey()) return false; items.push(['-'], ['👁 It is ' + x.base.name, 'x:none']); return true; }

// "As an additional cost to cast this spell, you may pay {1}{G} any number of times." (Taste of Paradise): asked and paid like a multikicker
const e4AnyTimes = c => ((c.text || '').match(new RegExp('(?:^|\\n)As an additional cost to cast this spell, you may pay (\\{[^\\s(]+\\}) any number of times\\.', 'i')) || [])[1] || '';

// "Any number of target opponents": one player only once for one "target" (rule 115.3); "target player … target player …" may be the same one twice
function e4SameT(prog, i, o, out) { const j = out.indexOf(o), a = prog.T[i], b = prog.T[j]; if (!a || !b) return false; return a.grp != null ? a.grp === b.grp : !!(a.e4g != null && a.e4g === b.e4g); }

// How the last coin flipped by a simple instruction came down ("If you win the flip" may stand in a part of its own)
let e4Flip = null;

// "… with mana value less than or equal to that damage": how much it was goes along with the trigger (Glamdring, Buster Sword, Kotis)
let E4DMG = null;
{ const w0 = watchHit, s0 = srcDamagePlayer, f0 = fire, a0 = pushAbility;
  watchHit = (x, p, t, n, ...r) => { const o = E4DMG; E4DMG = n; try { return w0(x, p, t, n, ...r); } finally { E4DMG = o; } };
  srcDamagePlayer = (p, t, n, ...r) => { const o = E4DMG; E4DMG = n; try { return s0(p, t, n, ...r); } finally { E4DMG = o; } };
  fire = (x, p, ev, ctx, ...r) => { if (!ctx || ctx.dmgN == null) return f0(x, p, ev, ctx, ...r); const o = E4DMG; E4DMG = ctx.dmgN; try { return f0(x, p, ev, ctx, ...r); } finally { E4DMG = o; } };
  pushAbility = (src, q, text, extra = {}) => a0(src, q, text, E4DMG != null && extra.kind === 'trig' && !(extra.ctx && extra.ctx.dmgN != null) ? { ...extra, ctx: { ...(extra.ctx || {}), dmgN: E4DMG } } : extra); }

// Haunt on an instant or sorcery is carried out (e4AfterSpell above), so nobody is told to apply it
{ const u = unreadLines; unreadLines = (card, lines) => { const l = u(card, lines); return l.length && /\b(?:Instant|Sorcery)\b/.test(String(card.type || '').split(' // ')[0]) && l.some(q => /^haunt$/i.test(q.text)) ? l.filter(q => !/^haunt$/i.test(q.text)) : l; }; }
