
/* ====================== e1: spells and casting, on the page ====================== */
// What a source of mana is, for "mana from a Treasure", "{S}", "mana from creatures"
function e1Facts(x) {
  const o = []; try { const t = typeOf(x); if (isSub(x, 'Treasure')) o.push('tr'); if (isSub(x, 'Cave')) o.push('cave'); if (isSub(x, 'Desert')) o.push('desert'); if (/\bSnow\b/.test(t)) o.push('snow'); if (isCreature(x)) o.push('cr'); if (/\bArtifact\b/.test(t)) o.push('art'); } catch (e) { }
  return o;
}
// Mana tapped for by hand floats in the pool: where each of it came from is kept while it is there
function e1Float(pl, x, o, a) {
  delete x.e1rad; if (a && a.e1rad) { x.e1rad = a.e1rad; pl.rad = (pl.rad || 0) + a.e1rad; log(pl.name + ' gets ' + a.e1rad + ' rad counter' + (a.e1rad > 1 ? 's' : '') + ' (' + x.card.name + ')', 't'); }
  if (typeIs(typeOf(x), 'land')) pl.e1lt = turnKey();
  const f = e1Facts(x); if (!f.length) return;
  pl.e1src = [...(pl.e1src || []).slice(-60), ...[...String(o)].map(c => ({ c, f, t: turnKey() + phase() }))];
}
// How much mana of each kind, and from what, was spent on the spell being cast (into cf, which goes with the spell)
function e1Spent(cf, pl, pool0, made, left, plan, spentMana) {
  const n = {}, src = {}, add = fs => { for (const f of fs) src[f] = (src[f] || 0) + 1; };
  for (const c of ['W', 'U', 'B', 'R', 'G', 'C']) { const k = (pool0[c] || 0) + (made[c] || 0) - ((left || {})[c] || 0) + [...String(plan.rused || '')].filter(r => r === c).length; if (k > 0) n[c] = k; }
  const cols = ['W', 'U', 'B', 'R', 'G'].filter(c => n[c]); if (cols.length) cf.cols = cols;
  for (const u of plan.use || []) { const f = e1Facts(u.x); if (f.length) for (const ch of String(u.opt || '')) add(f); }
  const fl = (pl.e1src || []).filter(e => e.t === turnKey() + phase());
  for (const c of Object.keys(n)) { let k = Math.max(0, n[c] - (made[c] || 0)); while (k-- > 0) { const i = fl.findIndex(e => e.c === c); if (i < 0) break; add(fl[i].f); fl.splice(i, 1); } }
  if (fl.length) pl.e1src = fl; else delete pl.e1src;
  if (Object.keys(n).length) cf.colN = n; if (Object.keys(src).length) cf.srcN = src; if (spentMana) cf.spentN = spentMana;
}
// The same for an ability that is activated
function e1ActPaid(pl, pool0, plan) { const cf = {}, made = {}; let n = 0; for (const u of plan.use || []) for (const ch of String(u.opt || '')) made[ch] = (made[ch] || 0) + 1; e1Spent(cf, pl, pool0, made, plan.pool, plan, 0); for (const c in cf.colN || {}) n += cf.colN[c]; if (n) cf.spentN = n; return cf; }
// Every spell a player has cast this game, by name ("the first spell you've cast this game", "another spell named ~ this game")
function e1Casted(p, c, uid) { { const k = turnKey(); if (!G.e1cn || G.e1cn.t !== k) G.e1cn = { t: k, l: [] }; G.e1cn.l.push(uid); } const pl = G.players[p], l = pl.e1cast || (pl.e1cast = { n: 0, by: {} }), nm = String(c.name || '').split(' // ')[0]; l.n++; l.by[nm] = (l.by[nm] || 0) + 1; const t = turnKey(); if (!pl.e1castT || pl.e1castT.t !== t) pl.e1castT = { t, l: [] }; pl.e1castT.l.push(nm); }

// Copies of a spell whose targets are settled beforehand (one list of targets for each copy); and spells that can't be copied
let E1CTG = null;
async function e1CopyTo(uid, p, name, times, tgs) { E1CTG = tgs; try { return await copySpell(uid, p, name, times); } finally { E1CTG = null; } }
function e1NoCopy(x, name) { const no = String(x.card.text || '').split('\n').some(l => /*detect*//^(?:this spell|~|this card) can't be copied/i.test(l.split(x.card.name).join('~'))); if (no) log(name + ': ' + x.card.name + " can't be copied", 't'); return no; }

/* ----- mana with a rule on it (the phrases themselves are read by the reader: OX.e1Phr, OX.e1Spend) ----- */
const e1Phr = w => { try { return typeof w === 'string' && /^(?:to |not to |on |for anything;)/i.test(w) ? OX.e1Phr(w) : null; } catch (e) { return null; } };
const e1For = (cost, d) => { cost.e1p = d; return cost; };      // what a payment is for
// The rule of one mana ability, from the sentences that follow "Add …"
function e1SpendOf(after, card) {
  const nm = String(card.name || '').split(' // ')[0], s = String(after || '').replace(/\([^)]*\)/g, '').split(nm).join('~'); let m, w = null;
  if ((m = s.match(/*detect*/ /(?:^|[.\s])spend this mana only ((?:to|on) [^."]+)/i))) w = m[1];
  else if ((m = s.match(/*detect*/ /(?:^|[.\s])this mana can't be spent (to [^."]+)/i))) w = 'not ' + m[1];
  else if ((m = s.match(/*detect*/ /(?:^|[.\s])(?:when|if) (?:you spend this mana to|(?:that|this|any of that) mana is spent (?:to|on)) (?:cast )?([^,."]+), ([^."]+?)(?: this turn)?(?:\.|$)/i))) w = 'for anything; if it is spent to cast ' + m[1] + ': ' + m[2];
  return w && e1Phr(w) ? w : null;
}
const e1Chosen = (a, x) => { let w = a.spend; if (x.chosen) w = w.replace(/of the chosen type/gi, 'of the type ' + x.chosen); if (x.chosenCol) w = w.replace(/of (?:that|the chosen) color/gi, 'of the color ' + String(x.chosenCol).toLowerCase()); return w !== a.spend && e1Phr(w) ? { ...a, spend: w } : a; };
const e1OnlyW = w => (!e1Phr(w) ? 'only for ' + w + ' spells' : /^not /.test(w) ? "can't be spent " + w.slice(4) : /^for anything/.test(w) ? w : 'only ' + w);
let E1AB = null;                                               // the ability whose cost is being looked at
const e1MayPay = (only, cost) => (e1Phr(only) ? OX.e1Spend(only, E1AB && !cost.e1p && !cost.type ? { ...cost, e1p: E1AB } : cost) : !!cost.type && spendOK(only, cost.type));
const E1GEN = 'not to pay generic mana costs';
const e1NoGen = w => String(w).toLowerCase() === E1GEN;
// What is left for generic costs once the colours are paid: mana that can't pay generic costs is set aside
function e1Gen(pl, rp, used) { used.e1n = used.length; const n = {}; for (const e of pl.rpool || []) if (e1NoGen(e.only)) n[e.c] = (n[e.c] || 0) + 1; for (const c in n) rp[c] -= Math.max(0, n[c] - used.filter(u => u === c).length); }
// Which of the kept mana was used, what it says about the spell, and what stays of it
function e1Nr(pl, used, okR, use, pool) {
  const nr = (pl.rpool || []).slice(), rule = [], out = (ch, i) => { const cand = nr.map((e, k) => k).filter(k => nr[k].c === ch && okR(nr[k]) && (i < (used.e1n || 0) || !e1NoGen(nr[k].only))), k = i < (used.e1n || 0) ? cand.find(q => e1NoGen(nr[q].only)) : undefined, j = k != null ? k : cand[0]; if (j != null) { rule.push(nr[j].only); nr.splice(j, 1); } };
  used.forEach(out);
  // a source with a rule on its mana that made more than was needed: the rest keeps the rule
  const made = {}, res = {}; for (const u of use) { for (const ch of String(u.opt || '')) made[ch] = (made[ch] || 0) + 1; if (u.sp) { rule.push(u.sp); for (const ch of String(u.b || '')) (res[ch] = res[ch] || []).push(u.sp); } }
  for (const ch in res) { const spent = (+(pl.pool || {})[ch] || 0) + (made[ch] || 0) - (pool[ch] || 0); let left = res[ch].length - Math.max(0, spent); while (left-- > 0 && pool[ch] > 0) { pool[ch]--; nr.push({ c: ch, only: res[ch].pop() }); } }
  const r = rule.length ? OX.e1Rule(rule) : null; if (r) use.e1rl = r;
  return nr;
}
// Mana that stays: only what an effect named, not the whole pool
function e1Empty(pl, now, ph) { if (!pl.e1keep) return false; const s = OX.e1Stay(pl, now, ph); if (!s) return false; const n = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 }, r = []; let any = false; for (const e of pl.rpool || []) if (s[e.c] > 0) { s[e.c]--; r.push(e); } for (const c in n) { n[c] = Math.min((pl.pool || {})[c] || 0, s[c] || 0); if (n[c]) any = true; } pl.rpool = r.length ? r : null; pl.pool = any ? n : null; return true; }
const E1NOTED = ['W', 'U', 'B', 'R', 'G', 'C'];                // "one mana of this artifact's last noted type": which one is known only on the battlefield
const e1Marked = (a, x) => (a.opts === E1NOTED ? { ...a, opts: x.e1note ? [x.e1note] : [] } : a.spend ? e1Chosen(a, x) : a);

/* ----- playing cards out of another player's hand, or from the top of their library (Sen Triplets, Xanathar) ----- */
// a card in a graveyard that may be cast for now ("You may cast target creature card in a graveyard this turn"), in one's own graveyard or in another one
function e1GyLand(x) { return /*detect*//\bLand\b/.test((x.card.type || '').split(' // ')[0]); }
function e1GyMay(x, p) { return !!(G && G.rules && x.mp && x.mp.gy && mayPlay(x, p) && !(x.mp.cast && e1GyLand(x))); }
function e1LentTo(f) { if (f && f.zone === 'graveyard' && f.x.mp && f.x.mp.p !== f.p && e1GyMay(f.x, f.x.mp.p)) return { p: f.x.mp.p, from: f.p, z: 'graveyard' }; if (!f || !G.e1lend || !G.e1lend.length) return null; return G.e1lend.find(e => e.t === turnKey() && e.from === f.p && e.z === f.zone && (e.z !== 'library' || G.players[e.from].z.library[0] === f.x)) || null; }
// The card is held by the player who casts it while it is being cast; if it is not cast after all, it goes back to where it was
async function e1PlayLent(f, e, opt) {
  const x = f.x, own = G.players[e.from].z[e.z], i = own.indexOf(x), me = G.players[e.p], z = e.z, t0 = me.e1top; if (i < 0) return;
  own.splice(i, 1); if (z === 'library') { me.z.library.unshift(x); me.e1top = { t: turnKey(), any: e.any, name: e.name }; } else me.z[z].push(x); G.seq++;
  try { return await playCard(findInst(x.uid), opt); } finally {
    if (z === 'library') { if (t0) me.e1top = t0; else delete me.e1top; }
    const g = findInst(x.uid); if (g && g.zone === z && g.p === e.p) { const l = me.z[z]; l.splice(l.indexOf(g.x), 1); own.splice(Math.min(i, own.length), 0, g.x); } G.seq++; render();
  }
}
// a copy of a card is made in exile and cast from there, not from the hand (rule 707.12)
async function e1PlayCopy(f, opt) {
  const x = f.x, z = G.players[f.p].z; z.hand.splice(z.hand.indexOf(x), 1); z.exile.push(x); G.seq++;
  try { return await playCard(findInst(x.uid), opt); } finally { const i = z.exile.indexOf(x); if (i >= 0) { z.exile.splice(i, 1); z.hand.push(x); G.seq++; } }
}
function e1LentHTML(p) {
  if (!G || !G.rules) return '';
  const gy = G.players.map((q, i) => (i === p ? '' : q.z.graveyard.filter(x => e1GyMay(x, p)).map(x => ciHTML(x).replace('<div class="ci ', '<div title="In the graveyard of ' + esc(q.name) + '. You may ' + (e1GyLand(x) ? 'play' : 'cast') + ' it: double-click it." data-mp="' + esc(q.name) + ' · graveyard" class="ci mayplay ')).join(''))).join('');
  if (!G.e1lend || !G.e1lend.length) return gy;
  return gy + G.e1lend.filter(e => e.t === turnKey() && e.p === p).map(e => (e.z === 'library' ? G.players[e.from].z.library.slice(0, 1) : G.players[e.from].z.hand).map(x => ciHTML(x).replace('<div class="ci ', '<div title="' + esc(G.players[e.from].name) + (e.z === 'library' ? ': the top card of the library' : ': in the hand') + '. You may play it this turn (' + esc(e.name) + '): double-click it." data-mp="' + esc(G.players[e.from].name) + (e.z === 'library' ? ' · top of library' : ' · hand') + '" class="ci mayplay ')).join('')).join('');
}
GY_KIND['x:e1gy'] = GY_KIND['x:e1mp'] = 'may be cast';
let E1MN = 0;      // 1 while what a land makes by itself is being asked

/* ----- a table for a die ("1—9 | Create a Treasure token.") below a triggered or activated ability belongs to that ability ----- */
// The rows are kept on the ability's own line, with " / " in between, and are lines again when the effect is read
const E1ROW = '(?:\\d+(?:\\s*[–—-]\\s*\\d+|\\+| or (?:less|more|greater))?) \\|', E1ROWL = new RegExp('^' + E1ROW), E1ROWS = new RegExp(' / (?=' + E1ROW + ')', 'g');
const e1Unrow = t => (typeof t === 'string' && t.includes(' | ') ? t.replace(E1ROWS, '\n') : t);
function e1Rows(lines) {
  if (!lines.some(l => E1ROWL.test(l))) return lines;
  const out = [];
  for (const l of lines) {
    const pv = out[out.length - 1];
    if (E1ROWL.test(l) && pv && /*detect*//\brolls?\b/i.test(pv) && /*detect*//^(?:When|Whenever|At) |^[^".]*: /.test(pv)) {
      const only = pv.match(/*detect*//((?: Activate (?:only|no more)[^.]*\.)+)$/); out[out.length - 1] = (only ? pv.slice(0, -only[1].length) : pv) + ' / ' + l.replace(/\s*\([^()]*\)/g, '') + (only ? only[1] : '');
    } else out.push(l);
  }
  return out;
}
{ const f = effectProgram, g = oxProgram; effectProgram = t => f(e1Unrow(t)); oxProgram = t => g(e1Unrow(t)); }
// "Return target nonland permanent to its owner's hand, then that player …": one target, read twice by the page: asked for once
{ const f = effectProgram, M = new WeakMap(); effectProgram = t => { const o = f(t); if (!o || !o.T || o.T.length !== 2 || o.manual.length || JSON.stringify(o.T[0]) !== JSON.stringify(o.T[1]) || (String(t).match(/\btarget/gi) || []).length !== 1 || /*detect*/ /\b(?:two|three|four|five|six|seven|eight|nine|ten|x|number of|more|both|\d+)\s+(?:other\s+|another\s+)?targets?\b/i.test(String(t)) || JSON.stringify(o.steps).includes('"tg":0')) return o; if (!M.has(o)) M.set(o, { ...o, T: [o.T[0]], steps: o.steps.map(s => ({ ...s, ...(s.tg ? { tg: 0 } : {}), ...(s.who && s.who.tg ? { who: { ...s.who, tg: 0 } } : {}) })) }); return M.get(o); }; }
// "Creatures … can't block this turn": the words given to the creature ("This creature can't block.") count in combat like printed ones
{ const f = combatOn, M = new WeakMap(), C = new Map(); combatOn = function (x, p) { const l = f(x, p), g = [...(x.abT || []), ...(x.abP || [])].filter(t => /*detect*//^(?:This creature|This permanent) (?:can't|attacks|blocks) /i.test(t)); if (!g.length || x.faceDown) return l; if (!M.has(l)) M.set(l, [...l, ...g.flatMap(t => { if (!C.has(t)) C.set(t, cardGrants({ id: 'e1cb-' + strHash(t), name: 'x', type: 'Creature', mana: '', cmc: 0, text: t, pt: '1/1', loy: '' }).combat); return C.get(t).filter(q => q.scope === 'self' && (!q.cond || grantOn(q.cond, x, p, x, p))).flatMap(q => q.rules.map(r => ({ ...r, y: x, q: p }))); })]); return M.get(l); }; }

/* ----- batch I: small changes to what the page does, laid around its own functions ----- */
let E1SHUF = null, E1RES = null, E1FX = null;
// "Choose one. If …, you may choose both instead." (a spell that is being cast)
function e1Both(c, p, x) {
  const m = String(c.text || '').match(/*detect*//choose one\. if ([^.]+?)(?: as you cast this spell)?, you may choose (?:both|two)(?: instead)?/i); if (!m) return false;
  if (/*detect*//^you control a commander$/i.test(m[1])) return G.players[p].z.battlefield.some(y => y.cmdr);
  let k = null; try { k = OX.e1Now(m[1], p, x); } catch (e) { k = null; }
  if (k == null) { try { k = condCheck(m[1], p, x, null); } catch (e) { k = null; } }
  return k === true;
}
// Damage that something of this part watches: null = nothing to say about it
function e1Prev(t, n, name, src, combat) {
  const now = turnKey(), open = G.noPrev !== now && !unpreventable(src, combat), sf = src && src.uid != null ? findInst(src.uid) : null;
  if (!t.card && t.e1aeg && t.e1aeg.t === now && t.e1aeg.n > 0 && src && src.card && sf && sf.zone === 'stack' && /\b(?:Instant|Sorcery)\b/.test(String(src.card.type || '').split(' // ')[0])) {
    t.e1aeg.n--; const rp = sf.p, tq = G.players[rp]; log(t.e1aeg.by + ': ' + src.card.name + ' deals its damage to ' + tq.name + ' instead', 't');
    const k = prevLeft(tq, n, tq.name, src, combat); if (k > 0) { tq.life -= k; log(src.card.name + ' deals ' + k + ' damage to ' + tq.name + ' (life → ' + tq.life + ')', 't'); srcDamagePlayer(rp, rp, k, src, false); } return 0;
  }
  if (!open) return null;
  if (!t.card && src && G.e1prev) { const seat = G.players.indexOf(t), e = G.e1prev.find(q => q.t === now && q.p === seat && q.src === src.uid); if (e) { log(e.by + ': the ' + n + ' damage to ' + name + ' is prevented', 't'); return 0; } }
  if (t.card && t.e1sil && t.e1sil.t === now && E1RES && E1RES.has(t.uid)) { log(t.e1sil.by + ': the damage to ' + name + ' is prevented', 't'); return 0; }
  return null;
}
{ const f = prevLeft; prevLeft = function (t, n, name, src, combat) {
  if (!G.rules || !(n > 0) || !t) return f(t, n, name, src, combat);
  const e = e1Prev(t, n, name, src, combat), r = e != null ? e : f(t, n, name, src, combat);
  // what each sorcery spell dealt this turn (Backdraft)
  if (r > 0 && src && src.card && /\bSorcery\b/.test(String(src.card.type || '').split(' // ')[0])) { const sf = findInst(src.uid), k = turnKey(); if (sf && sf.zone === 'stack') { if (!G.e1sd || G.e1sd.t !== k) G.e1sd = { t: k, l: [] }; let q = G.e1sd.l.find(a => a.u === src.uid); if (!q) G.e1sd.l.push(q = { u: src.uid, p: sf.p, n: 0, name: src.card.name }); q.n += r; } }
  return r; }; }
{ const f = staticPrev; staticPrev = function (src, t, combat) { const e = G.rules ? G.e1fog : null; if (e && combat && e.t === turnKey() && src && src.card && !colorsOf(cardNow(src)).has(e.but)) return e.name; return f(src, t, combat); }; }
{ const f = watchSac; watchSac = function (x, p) { if (G.rules) { const k = turnKey(); if (!G.e1sacs || G.e1sacs.t !== k) G.e1sacs = { t: k, l: [] }; G.e1sacs.l.push(x.uid); } return f(x, p); }; }
{ const f = moveInst; moveInst = function (...a) { const r = f(...a); if (E1SHUF != null) { const o = E1SHUF; E1SHUF = null; shuffle(G.players[o].z.library); } return r; }; }
{ const f = makeTok; makeTok = function (p, card, ...a) {
  if (G.rules && G.e1cage && card && /\bCreature\b/.test(String(card.type || ''))) { const c = [].concat(G.e1cage).find(e => e.t === turnKey() && e.tok); if (c) { log(c.name + ': the ' + card.name + ' token was not cast, so it is exiled instead of entering', 't'); return []; } }
  return f(p, card, ...a); }; }
// What a spell or ability is doing right now: which things it aims at; and how many of them made piles or had somebody guess this turn
{ const f = resolveTop; resolveTop = async function (counter) {
  const s = G && G.rules ? stackItems() : [], x = s.length ? s[s.length - 1].x : null, was = E1RES; if (!x || counter) return f(counter);
  const tx = String(x.abil ? x.abil.text : x.card.text || '');
  E1RES = new Set(((x.abil ? x.abil.tg : x.tg) || []).filter(t => t && t.uid != null).map(t => t.uid));
  try { return await f(counter); }
  finally { E1RES = was; const g = findInst(x.uid); if (/*detect*//\bpiles?\b|\bguess/i.test(tx) && !(g && g.zone === 'stack')) { const k = turnKey(); G.e1pile = G.e1pile && G.e1pile.t === k ? { t: k, n: G.e1pile.n + 1 } : { t: k, n: 1 }; } } }; }
// Mana that counts as other mana; lands of others that pay for spells
const e1Dawn = (p, got) => (G.rules && G.players[p] && G.players[p].e1dawn === turnKey() ? String(got || '').replace(/[UBRG]/g, 'W') : got);
{ const f = manaNow; manaNow = function (x) {
  const l = f(x); if (!G || !G.rules || !G.players.some(q => q.e1dawn === turnKey())) return l;
  const g = findInst(x.uid); if (!g || G.players[g.p].e1dawn !== turnKey()) return l;
  return l.map(a => ({ ...a, opts: [...new Set(a.opts.map(o => e1Dawn(g.p, o)))] })); }; }
{ const f = planPayment; planPayment = function (p, cost) {
  const pl = G && G.rules ? G.players[p] : null; if (!pl || !cost || !cost.colored) return f(p, cost);
  const t = turnKey(), d = cost.e1p || E1AB, y = d && d.k !== 'cast' && !cost.type ? d.x : null; let c = cost;
  const plus = (c0, cs) => ({ ...c0, colored: c0.colored.map(n => { const a = [...new Set([...n, ...cs])]; if (n.phy) a.phy = n.phy; return a; }) });
  if (pl.e1dawn === t) c = plus(c, ['W']);
  if (y && (y.e1blue === t || /*detect*//you may spend blue mana as though it were mana of any color to pay the activation costs of (?:this creature|~)'s abilities/i.test(String((y.card || {}).text || '').split(String((y.card || {}).name)).join('~')))) c = plus(c, ['U']);
  const go = c1 => {
    if (pl.e1pir !== t || !cost.type) return f(p, c1);
    const own = pl.z.battlefield, more = G.players.flatMap((q, i) => (i === p ? [] : q.z.battlefield.filter(x => !x.tapped && !x.faceDown && typeIs(typeOf(x), 'land')))); if (!more.length) return f(p, c1);
    const r = f(p, c1); if (r) return r;                     // your own lands first
    pl.z.battlefield = [...own, ...more]; G.seq++; try { return f(p, c1); } finally { pl.z.battlefield = own; G.seq++; }
  };
  let r = go(c); if (!r && pl.e1star === t && cost.type) { r = go(plus(c, ['W', 'U', 'B', 'R', 'G', 'C'])); if (r) r.e1star = 1; }
  return r; }; }
{ const f = applyPlan; applyPlan = function (p, plan) { if (plan && plan.e1star) { delete G.players[p].e1star; log(G.players[p].name + ' pays with mana of any type (North Star)', 't'); } return f(p, plan); }; }
// Abilities whose cost is worded in a way of its own
{ const f = abilitiesOf; abilitiesOf = function (card) { const l = f(card); if (l && !l.e1f && l.some(a => a.cost && a.cost.other && a.cost.other.length)) { l.e1f = 1; for (const a of l) { const o = (a.cost && a.cost.other) || []; let m; if (o.length !== 1) continue;
  if (/*detect*//^choose flying, first strike, trample, or shadow$/i.test(o[0])) a.cost = { ...a.cost, other: [] };
  else if (/*detect*//^pay enchanted creature's mana cost$/i.test(o[0])) { a.cost = { ...a.cost, other: [] }; a.e1host = 1; a.anyone = true; }
  else if ((m = o[0].match(/*detect*//^exile ~ and artifacts you control named (.+?) and (.+)$/i))) { a.cost = { ...a.cost, other: [] }; a.e1named = [m[1], m[2]]; } } } return l; }; }
{ const f = activate; activate = async function (f0, ab, by) {
  if (!G || !G.rules || !ab || !ab.cost || !f0) return f(f0, ab, by);
  const x = f0.x, p = by != null && ab.anyone ? by : f0.p, pl = G.players[p], tx = ab.effect || '';
  if (ab.e1host) { const h = OX.e1Host(x); if (!h || h.p !== p) { if (!pl.bot) toast(x.card.name + ': only the controller of the enchanted creature may activate that ability', 3400); return false; } ab = { ...ab, cost: { ...ab.cost, mana: h.mana } }; }
  if (ab.e1named) {
    const all = [x, ...ab.e1named.map(n => pl.z.battlefield.find(y => y.card.name === n))]; if (all.some(y => !y)) { if (!pl.bot) toast(x.card.name + ': you need ' + ab.e1named.join(' and ') + ' as well', 3400); return false; }
    const r = await f(f0, ab, by); if (r !== false) for (const y of all) { const g = findInst(y.uid); if (g && g.zone === 'battlefield') moveInst(y.uid, p, 'exile'); } return r;
  }
  if (/*detect*//you may tap an untapped creature you control rather than pay that mana/i.test(tx)) {
    const co = parseCost(ab.cost.mana), n = co.generic + co.colored.length, l = pl.z.battlefield.filter(y => !y.tapped && !y.faceDown && isCreature(y) && y.uid !== x.uid); let use = [], need = 0;
    while (need <= n && !planPayment(p, parseCost('{' + (n - need) + '}'))) need++;
    if (pl.bot) use = l.slice(0, need).map(y => y.uid); else if (l.length) { use = await pickCards(x.card.name + ': tap which creatures, each instead of paying {1}?' + (need ? ' (at least ' + need + ')' : ''), l.map(y => ({ uid: y.uid, card: y.card })), { need: Math.min(need, l.length), max: Math.min(n, l.length), cancel: true }); if (!use) return false; }
    const ys = use.map(u => findInst(u)).filter(Boolean); for (const y of ys) y.x.tapped = true; G.seq++;
    const r = await f(f0, { ...ab, cost: { ...ab.cost, mana: '{' + Math.max(0, n - ys.length) + '}' } }, by); if (r === false) { for (const y of ys) y.x.tapped = false; G.seq++; } return r;
  }
  const fish = /*detect*//tapped this turn to pay for its abilities/i.test(x.card.text || '') ? pl.z.battlefield.filter(y => !y.tapped).map(y => y.uid) : null, r = await f(f0, ab, by);
  if (fish && r !== false) { const k = turnKey(), was = x.e1tp && x.e1tp.t === k ? x.e1tp.l : []; x.e1tp = { t: k, l: [...was, ...fish.filter(u => { const g = findInst(u); return g && g.x.tapped; })] }; }
  return r; }; }
// A spell whose X is counted as it is cast, and a creature that may be cast from the graveyard as its Adventure
function e1AskX(title, ...a) { return E1FX && String(title).startsWith(E1FX.t) ? Promise.resolve(String(E1FX.v)) : askText(title, ...a); }
{ const f = playCard; playCard = async function (f0, opt) {
  const x = f0 && f0.x, c = x && x.card; if (!G || !G.rules || !c || opt === null) return f(f0, opt === null ? {} : opt);
  if (f0.zone === 'graveyard' && x.mp && x.mp.e1adv && !x.view) return castView(f0, 'f1', opt || {});
  if (/*detect*//X is the number of artifact and\/or creature cards in an opponent's graveyard as you cast this spell/i.test(c.text || '') && !G.players[f0.p].bot && !(opt && opt.xv != null)) {
    const l = opponentsOf(f0.p).filter(i => !G.players[i].lost).map(i => [i, G.players[i].z.graveyard.filter(y => /\b(?:Artifact|Creature)\b/.test(String(y.card.type || '').split(' // ')[0])).length]).sort((a, b) => b[1] - a[1]); if (!l.length) return;
    const i = l.length > 1 ? await pickOption(c.name + ': X is counted in whose graveyard?', l.map(([q, n]) => esc(G.players[q].name + ' (X = ' + n + ')'))) : 0; if (i == null) return;
    E1FX = { t: c.name + ': what is X?', v: l[i][1] }; try { return await f(f0, opt); } finally { E1FX = null; }
  }
  return f(f0, opt); }; }

// Auras that were on a permanent as it left, and who controlled them (Dawn Evangel)
{ const f = leaveBattlefield; leaveBattlefield = function (x, stays) { if (G.rules && !stays) { const k = turnKey(); G.players.forEach((pl, p) => { for (const y of pl.z.battlefield) if (y.att === x.uid && /\bAura\b/.test(typeOf(y))) G.e1au = [...(G.e1au || []).filter(e => e.t === k), { t: k, u: x.uid, p }]; }); } return f(x, stays); }; }
// "Activate only if this card is in your graveyard": it is used from there
{ const f = abilitiesOf; abilitiesOf = function (card) { const l = f(card); if (l && !l.e1g && l.some(a => a.only)) { l.e1g = 1; for (const a of l) if (/*detect*//^if (?:this card|~) is in your graveyard$/i.test(a.only || '')) { a.only = ''; a.zone = 'graveyard'; } } return l; }; }

// "the amount of life you gained" in a trigger is what was gained just now
{ let E1GAIN = null; const g = gainedLife; gainedLife = function (p, n) { E1GAIN = n; try { return g(p, n); } finally { E1GAIN = null; } };
  const f = pushAbility; pushAbility = function (y, q, t, ...a) { if (E1GAIN != null && typeof t === 'string') t = t.replace(/*detect*//\bthe amount of life (?:you|they|that player) gained\b(?! this)/gi, () => String(E1GAIN)); return f(y, q, t, ...a); }; }

// what an ability on the stack still knows of its source when that is gone (see hooks.js: runs after the page's own x, kicked and cf)
function e1Kept(a, src) { const o = { e1: a.cfs, e1act: a.e1act }; if (a.ctx && a.ctx.dmgN != null) o.dmgN = a.ctx.dmgN; if (!src && a.cfs) { if (!a.x && a.kind === 'trig' && a.cfs.x) o.x = a.cfs.x; o.kicked = !!a.cfs.kicked; o.cf = a.cfs.cf; } return o; }
// "Whenever you cast a modal spell": modes were chosen for it
let E1CASTX = null;
{ const f = castTriggers; castTriggers = function (uid, ...a) { const g = findInst(uid), was = E1CASTX; E1CASTX = g ? g.x : null; try { return f(uid, ...a); } finally { E1CASTX = was; } }; }
{ const f = spellMatches; spellMatches = function (w, ...a) { if (/*detect*//^(?:an? )?modal$/i.test(String(w || '').trim())) return E1CASTX ? !!(E1CASTX.modes && E1CASTX.modes.length) : null; if (/*detect*//^(?:an? )?kicked$/i.test(String(w || '').trim())) return E1CASTX ? !!E1CASTX.kicked : null; return f(w, ...a); }; }

// what an ability of a permanent exiled as it resolved ("cards exiled with ~"): kept on that permanent, also when the page's own reader did it
let E1SRC = null;
{ const f = resolveTop; resolveTop = async function (counter) { const s = G && G.rules ? stackItems() : [], x = s.length ? s[s.length - 1].x : null, was = E1SRC; E1SRC = x && x.abil && !counter ? x.abil.src : null; try { return await f(counter); } finally { E1SRC = was; } }; }
{ const f = moveInst; moveInst = function (uid, p, z, ...a) { const r = f(uid, p, z, ...a); if (z === 'exile' && E1SRC != null && uid !== E1SRC && G.rules) { const s = findInst(E1SRC); if (s && s.zone === 'battlefield' && /*detect*//\bexiled with\b/i.test(String(s.x.card.text || ''))) s.x.oxEx = [...new Set([...(s.x.oxEx || []), uid])]; } return r; }; }
// "if it entered from your graveyard": a permanent remembers the zone it came from
{ const f = moveInst; moveInst = function (uid, p, z, ...a) { const q0 = G && G.rules ? findInst(uid) : null, k = q0 && q0.x.e1nth, r = f(uid, p, z, ...a); if (k) { delete q0.x.e1nth; if (z === 'library' && q0.x.owner != null) nthFromTop(uid, q0.x.owner, k); } return r; }; }      // Approach of the Second Sun: see putLib
{ const f = moveInst; moveInst = function (uid, p, z, ...a) { if (z === 'battlefield' && G && G.rules) { const q = findInst(uid); if (q && q.zone !== 'battlefield') { q.x.e1from = q.zone; if (String(q.x.card.loy) === 'X') { const n = q.zone === 'stack' ? +q.x.wasX || +q.x.xv || 0 : 0, r = f(uid, p, z, ...a); if (q.x.counters.loyalty == null) q.x.counters = { ...q.x.counters, loyalty: enterCtr(q.x, p, 'loyalty', n) }; return r; } } } return f(uid, p, z, ...a); }; }      // (Nissa, Steward of Elements enters with X loyalty)

// A token's name may contain the card's own name ("a token named Koma's Coil"): there the name stays a name, it does not mean "this card"
{ const f = trigLines, M = new WeakMap(); trigLines = function (card) {
  const l = f(card); let r = M.get(l); if (r) return r; r = l;
  if (l.some(s => s.includes('~') && s.includes(' named '))) {
    const n = String(card.name || '').split(' // ')[0], short = n.split(',')[0];
    for (const m of faceText(card, false).matchAll(/*detect*/ / named ((?:[A-Z][\w'’-]*|of|the|and)(?: (?:[A-Z][\w'’-]*|of|the|and))*)/g)) { const o = m[1].replace(/(?: (?:of|the|and))+$/, ''), k = o.split(n).join('~').split(short).join('~'); if (k !== o && k.trim() !== '~') r = r.map(s => s.split(' named ' + k).join(' named ' + o)); }
  }
  M.set(l, r); if (r !== l) M.set(r, r); return r;
}; }

// Convoke (rule 702.51): each creature tapped pays for {1} or for one mana of its color, and the spell knows which creatures convoked it
async function e1Convoke(cr, cost, f, c, cf) {
  const p = f.p, L = cr.slice().sort((a, b) => pt(a, p)[0] - pt(b, p)[0]), cols = new Map(L.map(y => [y.uid, colorsOf(cardNow(y))]));
  // as many of the coloured symbols as these creatures can pay for: symbol → creature
  const match = l => { const by = new Map(); const go = (y, seen) => cost.colored.some((q, i) => { if (seen.has(i) || !q.some(k => cols.get(y.uid).has(k))) return false; seen.add(i); if (!by.has(i) || go(by.get(i), seen)) { by.set(i, y); return true; } return false; }); l.forEach(y => go(y, new Set())); return by; };
  const mx = match(L).size, max = Math.min(L.length, cost.generic + mx); if (!max) return '';
  const v = Math.max(0, Math.min(max, parseInt(await askText(`${c.name} has convoke. Tap how many of your ${L.length} untapped creatures to pay for generic mana${mx ? ' or mana of their color' : ''}? (0 to ${max})`, '0'), 10) || 0)); if (!v) return '';
  let on = null;
  if (v < L.length && /*detect*//convoked/i.test(c.text || '')) { const got = await pickCards(`${c.name}: which ${v} creature${v > 1 ? 's' : ''} convoke${v > 1 ? '' : 's'} it?`, L, { need: v }); const l = L.filter(y => (got || []).includes(y.uid)); if (l.length === v && v - match(l).size <= cost.generic) on = l; }
  if (!on) { const m = [...match(L).values()].slice(0, Math.max(0, v - cost.generic)); on = [...m, ...L.filter(y => !m.includes(y))].slice(0, v); }
  // generic mana first; colored symbols where that is what the lands can't pay
  const m = [...match(on).keys()]; let best = null;
  for (let k = Math.max(0, v - cost.generic); k <= Math.min(m.length, v); k++) { const drop = new Set(m.slice(0, k)), t = { ...cost, generic: cost.generic - (v - k), colored: cost.colored.filter((q, i) => !drop.has(i)) }; if (!best) best = t; if (planPayment(p, t)) { best = t; break; } }
  if (!best) return ''; cost.generic = best.generic; cost.colored = best.colored; on.forEach(y => { y.tapped = true; }); cf.conv = on.map(y => y.uid);
  E1CV = cf.conv; return ` − ${v} from convoke`;
}
let E1CV = [];
{ const f = ifFalseNow; ifFalseNow = function (src, q, text, ctx) { if (f(src, q, text, ctx)) return true; try { return !!OX.e1IfNo(src, q, text, ctx); } catch (e) { return false; } }; }
// Carpet of Flowers: an "if you haven't …" in the trigger itself: it does not trigger again
{ const f = pushAbility; pushAbility = function (y, q, t, ...a) { if (y && y.onceT && y.onceT.e1mana === turnKey() && /*detect*//^if you haven't added mana with this ability this turn/i.test(String(t))) return; return f(y, q, t, ...a); }; }
// a spell that could not be paid for after all: what was tapped or exiled for it (convoke, improvise, delve) is given back
{ const f = playCard; playCard = async function (f0, opt) {
  if (!G || !G.rules || !f0 || !f0.x || !/*detect*//convoke|improvise|delve/i.test(f0.x.card.text || '') && !G.players[f0.p].z.battlefield.some(y => /*detect*//have (?:convoke|improvise|delve)/i.test(y.card.text || ''))) return f(f0, opt);
  const u = f0.x.uid, z = f0.zone, pl = G.players[f0.p], up = pl.z.battlefield.filter(y => !y.tapped).map(y => y.uid), gy = pl.z.graveyard.map(y => y.uid), g0 = G; E1CV = [];
  const r = await f(f0, opt), q = findInst(u); if (G !== g0 || !q || q.zone !== z || q.p !== f0.p) return r;
  for (const y of pl.z.battlefield) if (y.tapped && up.includes(y.uid) && (E1CV.includes(y.uid) || (typeIs(typeOf(y), 'artifact') && !manaAbilities(y.card).length))) y.tapped = false;
  const back = pl.z.exile.filter(y => gy.includes(y.uid)); if (back.length) { pl.z.exile = pl.z.exile.filter(y => !gy.includes(y.uid)); pl.z.graveyard = [...pl.z.graveyard, ...back].sort((a, b) => gy.indexOf(a.uid) - gy.indexOf(b.uid)); }
  G.seq++; return r;
}; }

// "{T}: Add three mana of any one color. You get two rad counters.": the player chooses to use it (no automatic payment does), and gets them with the mana
{ const f = manaAbilities, M = new WeakMap(); manaAbilities = function (card) { const l = f(card); if (!l.length || !/*detect*//\. You get (?:a|two|three) rad counters?/.test(card.text || '')) return l; let r = M.get(l); if (!r) { const got = [...card.text.matchAll(/*detect*//: Add ([^.\n]+)\. You get (a|two|three) rad counters?/g)].map(m => [parseAdd(m[1]).join(), { a: 1, two: 2, three: 3 }[m[2]]]); r = l.map(a => { const g = !a.e1rad && got.find(q => q[0] === a.opts.join()); return g ? { ...a, extra: a.extra || 'you get ' + g[1] + ' rad counter' + (g[1] > 1 ? 's' : ''), e1rad: g[1] } : a; }); M.set(l, r); } return r; }; }
{ const f = undoMana; undoMana = function (p) { const b = undoableMana(p), n = b && b.x.e1rad; f(p); if (n && !b.x.tapped) { G.players[p].rad = Math.max(0, (G.players[p].rad || 0) - n); delete b.x.e1rad; } }; }
