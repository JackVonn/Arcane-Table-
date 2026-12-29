
/* ====================== u1 ====================== */
{
  /* ----- prices of abilities ----- */
  const FREE = new Set(['u1hand', 'u1who']), pool0 = S2.pool, choose0 = S2.choose, pay0 = S2.pay;
  S2.pool = (part, x0, q, co) => (FREE.has(part.v) ? { pool: null, ok: true } : pool0(part, x0, q, co));
  S2.choose = async (part, ...r) => (FREE.has(part.v) ? { part, xs: [] } : choose0(part, ...r));
  S2.pay = (o, x0, q) => {
    const { part, xs } = o, pl = G.players[q], z = part.z || 'battlefield', live = xs.map(y => findInst(y.uid)).filter(f => f && f.zone === z), names = live.map(f => (f.x.faceDown ? 'a face-down card' : f.x.card.name)).join(', ') || 'nothing';
    switch (part.v) {
      case 'u1top': for (const f of live) moveInst(f.x.uid, q, 'library', 'top'); return 'put a card from hand on top of the library';
      case 'u1bot': S2.payNote('put', live); for (const f of live) moveInst(f.x.uid, f.x.owner, 'library', 'bottom'); return 'put ' + names + ' on the bottom of the library';
      case 'u1hand': return 'revealed the hand: ' + (pl.z.hand.map(y => y.card.name).join(', ') || 'no cards');
      case 'u1who': return x0.chosenP != null && G.players[x0.chosenP] ? 'revealed the player chosen: ' + G.players[x0.chosenP].name : 'no player was chosen';
      case 'u1off': S2.payNote('put', live); for (const f of live) { delete f.x.att; delete f.x.noCr; } return 'unattached ' + names;
    }
    return pay0(o, x0, q);
  };
}


// ----- what this turn has seen (only kept when a card of this game asks) -----
const u1Slim = r => (r ? { u: r.uid, p: r.p, o: r.x.owner, z: r.zone, ...(r.x.token ? { tk: 1 } : {}), cd: { id: 'u1-' + strHash(r.x.card.id + '|' + typeOf(r.x)), name: r.x.faceDown ? '' : r.x.card.name, mana: r.x.card.mana || '', cmc: r.x.card.cmc || 0, col: r.x.card.col || '', type: r.x.faceDown ? 'Creature' : typeOf(r.x) || r.x.card.type || '', text: '', pt: r.x.card.pt || '' } } : null);
const u1Wide = s => (s ? { uid: s.u, p: s.p, zone: s.z, past: 1, x: { uid: s.u, owner: s.o, token: !!s.tk, counters: {}, card: s.cd } } : null);
const u1NeedM = new Map();
const u1Need = w => { let k = 0; for (const pl of G.players) for (const z in pl.z) k += pl.z[z].length; const m = u1NeedM.get(w); if (m && m.g === G.gid && m.k === k) return m.v; const re = rx(w); let v = false; for (const pl of G.players) { for (const z in pl.z) if (pl.z[z].some(x => re.test(x.card.text || ''))) { v = true; break; } if (v) break; } u1NeedM.set(w, { g: G.gid, k, v }); return v; };
const u1T = () => { const k = turnKey(); if (!G.u1T || G.u1T.k !== k) G.u1T = { k, dm: [], at: [], bl: [] }; return G.u1T; };
const u1SetAtk = (r, p, w) => { const x = r.x; x.atkP = p; if (w) { x.atkPW = w.uid; x.atk = w.x.card.name; } else { delete x.atkPW; x.atk = G.players[p].name; } G.seq++; };
const u1Opts = c => { const out = opponentsOf(c).filter(alive).map(p => ({ p })); for (const f of everyone('battlefield')) if (attackable({ x: f.x, p: f.p, zone: 'battlefield' }, c)) out.push({ p: atkSeat({ x: f.x, p: f.p }), w: f }); return out; };
const u1Dice = x => { const m = {}; for (const v of (x && (x.u1dice || x.u2sto)) || []) m[v] = (m[v] || 0) + 1; return Math.max(0, ...Object.values(m)); };
{
  const log1 = (ev, d) => {
    if (!G || !G.rules || !G.players) return;
    if (ev === 'damage' && d.r && d.tgt && d.tgt.ob && u1Need('spell you controlled dealt damage to it this turn')) { const l = u1T().dm; if (l.length < 120) l.push({ r: u1Slim(d.r), t: d.tgt.ob.uid }); }
    if (ev === 'attack' && Array.isArray(d.l) && u1Need('were attacked this turn by an? [a-z]+ you controlled')) { const l = u1T().at; for (const a of d.l) if (a.x.atkP != null && l.length < 120) l.push({ r: u1Slim(a), p: a.x.atkP }); }
    if (ev === 'block' && Array.isArray(d.l) && u1Need('it blocked this combat')) { const l = u1T().bl, bk = turnKey() + '/' + (G.batk || '') + '/' + (G.cbtX || ''); for (const q of d.l) if (q.a && q.b && l.length < 160) l.push([q.a.uid, q.b.uid, bk]); }
    if (ev === 'activate' && G.e2tr && d.sk != null) { const f = findInst(d.sk); if (f && f.x.abil) f.x.abil.u1tr = 1; }
    if (ev === 'kw' && d.k === 'cumPaid' && EXP.u1pay) for (const r of d.l || []) if (r && r.x) r.x.u1cum = { ...EXP.u1pay };
  };
  const f = EXP.emit; EXP.emit = (ev, d) => { log1(ev, d); return f(ev, d); };
}
// ----- triggers: what exactly happened (who was dealt how much by whom, which counters) goes along with the ability -----
{
  const U1EV = rx("dealt damage this way|for each opponent dealt damage|each of those opponents|of that damage\\b|controller of those creatures|of those kinds of counters|number and kind of counters");
  EXP.u1ev = eff => U1EV.test(eff);
  const d0 = MATCH.damage; MATCH.damage = (w, n, d) => { const k = d0(w, n, d); if (k && EXP.u1ev(w.r.eff)) k.u1 = [{ p: d.tgt.pl != null ? d.tgt.pl : null, t: d.tgt.ob ? d.tgt.ob.uid : null, n: d.n, s: d.r ? d.r.uid : null, c: d.r ? d.r.p : null }]; return k; };
  const c0 = MATCH.ctr; MATCH.ctr = (w, n, d) => { const k = c0(w, n, d); if (!k || Array.isArray(k) || n.c.kind || !n.c.many || n.c.nth || k.g != null) return k; return { ...k, g: 'c' + (k.u == null ? 'p' + k.p : k.u), sum: 1, u1: [{ c: d.kind, n: d.n }] }; };
  const b0 = MATCH.block; MATCH.block = (w, n, d) => { const r = b0(w, n, d); if (!r || !rx('\\bthat attacking creature\\b').test(w.r.eff)) return r; return [].concat(r).map(k => (typeof k.subj === 'number' ? { ...k, us: [k.subj], all: 0 } : k)); };
  const m0 = MATCH.mana; MATCH.mana = (w, n, d) => (n.col && !String(d.o || '').includes(n.col) ? null : m0(w, n, d));
  const t0 = MATCH.target; MATCH.target = (w, n, d) => (EXP.u1pb && rx('^psychic battle$').test(w.x.card.name) ? null : t0(w, n, d));
  const a0 = MATCH.attach; MATCH.attach = (w, n, d) => { if (w.X && rx("\\bthat aura's\\b").test(w.r.head || w.r.line || '')) mention(w.X, [d.r.uid]); return a0(w, n, d); };      // "… with mana value less than or equal to that Aura's mana value"
}
// ----- targets that depend on something else -----
{
  const f0 = e1Tog; e1Tog = (prog, i, out, c, me, src) => {
    const k = prog.T[i].e1t || (prog.T[i].ox && prog.T[i].ox.e1t);
    if (k === 'u1opp') return out.every(t => !t || t.k === 'player' || t.uid == null || (findInst(t.uid) || {}).p !== c.p);
    if (k === 'u1host') return !(src && src.att === c.uid);
    if (k === 'u1else') { const l = stackItems().filter(f => f.x.abil && src && f.x.abil.src === src.uid && rx('other than that permanent').test(f.x.abil.text) && !(f.x.abil.tg || []).some(Boolean)), a = l.length ? l[l.length - 1].x.abil : null, x = a && (a.ctx || {}), us = !x ? [] : x.ent != null ? [x.ent] : (x.oxf && x.oxf.those) || []; return !(c.uid != null && us.includes(c.uid)); }
    return f0(prog, i, out, c, me, src);
  };
}
Z(['if enchanted player would lose life, they lose twice that much life instead'], () => ({ k: 'u1curse' }));      // Selenia's Curse: carried out where life is lost (fix.js)
// ----- as long as it stays attached -----
{ const ck = EXP.e1Check; EXP.e1Check = () => { for (const pl of G.players) for (const x of pl.z.battlefield) if (x.e1till && x.e1till.att != null) { const a = findInst(x.e1till.att); if (!a || a.zone !== 'battlefield' || a.x.att !== x.uid) { delete x.e1till; delete x.cl; delete x.clT; bandSync(x); G.seq++; } } ck(); }; }
EXP.u1holds = e => { const a = findInst(e.src); return !!a && a.zone === 'battlefield' && a.x.att === e.u; };
EXP.u1curse = p => { let k = 0; if (G.rules) for (const pl of G.players) for (const x of pl.z.battlefield) if (x.attP === p && !x.faceDown && rx('\\bif enchanted player would lose life, they lose twice that much life instead').test(x.card.text || '')) k++; return Math.min(k, 6); };
EXP.u1noAtk = (f, p) => (G.u1NA || []).some(e => e.k === turnKey() && e.p === p && e.q === f.p && isSub(f.x, e.w));
EXP.u1spent = m => { EXP.u1pay = m; };
  { let n = 0, s = 0; EXP.u1wait = (a, b) => { n = Math.max(0, a); s = Math.max(0, b); }; const p0 = EXP.e3Paid; EXP.e3Paid = (cf, ...r) => { p0(cf, ...r); if (n) cf.e3t = (cf.e3t || 0) + n; if (s) cf.e3s = (cf.e3s || 0) + s; n = s = 0; }; }      // a spell paid with Treasure or snow mana that was made before it was cast
E3T.tick.push(() => {
  for (const pl of G.players) for (const x of pl.z.battlefield) if (x.u1goad) { const g = x.u1goad, p = G.players.indexOf(pl); if (p !== g.p || !alive(g.by)) { delete x.u1goad; if (x.goad && x.goad.u1) delete x.goad; } else if (!x.goad) x.goad = { by: g.by, u1: 1 }; }
  if (G.rules && (!G.u1L || G.u1L.k !== turnKey()) && u1Need('life total as the turn began')) G.u1L = { k: turnKey(), l: G.players.map(p => p.life) };
});
E3T.begin.push(() => { if (u1Need('life total as the turn began')) G.u1L = { k: turnKey(), l: G.players.map(p => p.life) }; });
// ----- conditions, amounts, objects, players -----
{
  const itR = X => { const u = X.it[0] != null ? X.it[0] : X.those[0]; return u != null ? u : null; }, sp = X => (X.c.spell != null ? ref(X.c.spell) : null);
  E3C.u1crew = (X, c) => { const s = ref(X.src), e = s && s.x.e4Crew; return !!e && e.k === turnKey() && e.us.length === num(X, c.n); };
  E3C.u1atkd = (X, c) => { const p = X.thatP; return p != null && !!G.u1T && G.u1T.k === turnKey() && G.u1T.at.some(e => e.p === p && e.r.p === X.me && fit(X, { ...c.f, z: 'card' }, u1Wide(e.r))); };
  E3C.u1hurt = (X, c) => { const u = itR(X); return u != null && !!G.u1T && G.u1T.k === turnKey() && G.u1T.dm.some(e => e.t === u && e.r.p === X.me && (c.l.some(w => isSub(u1Wide(e.r).x, w[0].toUpperCase() + w.slice(1).toLowerCase())) || rx('^(?:[A-Z][a-z]+ )*(?:Instant|Sorcery)\\b').test(e.r.cd.type) || e.r.z === 'stack')); };
  E3C.u1trea = X => { const r = sp(X); return !!r && (r.x.abil ? !!r.x.abil.u1tr : !!(r.x.cf && r.x.cf.e3t)); };
  E3C.u1free = X => { const l = (X.those.length ? X.those : X.it).map(ref).filter(Boolean); return l.length > 0 && (l.every(r => !r.x.wasCast) || l.every(r => !r.x.wasCast || !(+r.x.wasSpent > 0))); };
  E3C.u1exact = (X, c) => { const n = num(X, c.n); return (X.u1 || []).some(e => e.n === n); };
  E3C.u1roll = (X, c) => { const n = num(X, c.n); return c.any && Array.isArray(X.rolls) && X.rolls.length ? X.rolls.some(v => v >= n) : X.roll >= n; };
  E3C.u1helix = X => { const s = X.c.spell != null ? ref(X.c.spell) || ghost(X, X.c.spell) : null, l = heldBy(X).map(ref).filter(Boolean); return !!s && l.length > 1 && l.some(r => nameOf(r) === nameOf(s)); };
  E3N.u1opp = X => new Set((X.u1 || []).filter(e => e.p != null && opponentsOf(X.me).includes(e.p)).map(e => e.p)).size;
  E3N.u1oatk = X => new Set(s2T().atk.filter(e => e.p === X.me && e.on != null && e.on !== X.me).map(e => e.on)).size;
  E3N.u1paid = (X, q) => { const s = ref(X.src), m = (s && s.x.u1cum) || {}; return [...q.c].reduce((a, c) => a + (m[c] || 0), 0); };
  E3N.u1en = X => Math.max(0, +G.players[X.me].energy || 0);
  E3N.u1dice = X => { const s = ref(X.src); return s ? u1Dice(s.x) : 0; };
  E3N.u1life0 = X => { const p = X.thatP; return p == null ? 0 : Math.max(0, G.u1L && G.u1L.k === turnKey() ? G.u1L.l[p] || 0 : G.players[p].life); };
  E3N.u1isb = X => { const l = s2T().cast, i = l.map(c => c.uid).lastIndexOf(X.c.spell); return (i < 0 ? l : l.slice(0, i)).filter(c => !c.fd && rx('\\b(?:Instant|Sorcery)\\b').test(String(c.card.type || '').split(' // ')[0])).length; };
  const onU = l => [...new Set(l)].map(ref).filter(onBF);
  E3O.u1blk = X => { const l = G.u1T && G.u1T.k === turnKey() ? G.u1T.bl.filter(e => e[1] === X.src) : [], bk = l.length ? l[l.length - 1][2] : ''; return onU(l.filter(e => e[2] === bk).map(e => e[0])).filter(r => isCreature(r.x)); };
  E3O.u1bat = X => everyone('battlefield').filter(r => isBattle(r.x) && opponentsOf(X.me).includes(battleProt({ x: r.x, p: r.p })));
  E3O.u1band = X => { const s = ref(X.src); return s && s.x.s3band != null ? attackers().filter(a => a.x.s3band === s.x.s3band && a.x.atkP === s.x.atkP && a.x.atkPW === s.x.atkPW).map(a => ref(a.x.uid)) : []; };
  E3O.u1blkd = X => onU(everyone('battlefield').filter(r => r.x.atkP != null && isCreature(r.x) && blockersOf(r.uid).length).map(r => r.uid));
  E3P.u1ctl = X => inOrder([...new Set((X.u1 || []).filter(e => e.c != null).map(e => e.c))].filter(alive));
  E3P.u1hit = X => inOrder([...new Set((X.u1 || []).filter(e => e.p != null && opponentsOf(X.me).includes(e.p)).map(e => e.p))].filter(alive));
}
// ----- what happens -----
{
  A.u1draw = async X => { say(X, 'the game is a draw'); for (const p of e2alive()) G.players[p].lost = true; X.did = true; G.seq++; };
  A.u1reat = async (X, n) => { const l = bfOf(await objs(X, n.o, { z: 'battlefield', want: 'high' })).filter(r => r.x.atkP != null); let k = 0; for (const r0 of l) { const r = ref(r0.uid); if (!onBF(r) || r.x.atkP == null) continue; const os = u1Opts(r.p), at = os.findIndex(o => (o.w ? o.w.uid === r.x.atkPW : r.x.atkPW == null && o.p === r.x.atkP)); if (os.length < 2) continue; const other = os.findIndex(o => o.p !== X.by), bot = r.p !== X.by && r.x.atkP === X.by && other >= 0 ? other : at < 0 ? 0 : at, i = await ask.option(X, X.by, 'which player or permanent does ' + cn(r) + ' attack?', os.map((o, j) => (o.w ? cn(o.w) + ' (' + nm(o.p) + ')' : nm(o.p)) + (j === at ? ' (as now)' : '')), bot), o = os[i], q = ref(r.uid); if (!o || i === at || !onBF(q)) continue; u1SetAtk(q, o.p, o.w); k++; say(X, cn(q) + ' is attacking ' + q.x.atk + ' now'); } if (l.length) mention(X, l.map(r => r.uid)); X.did = k > 0; };
  A.u1disc = async X => { await e1_D1(X, 'Discover ' + Math.max(0, +X.n || 0) + '.'); };
  A.u1bot = async (X, n) => { const L = G.players[X.by].z.library, k = Math.min(L.length, Math.max(0, num(X, n.n))), us = k ? L.slice(L.length - k).map(x => x.uid) : []; if (us.length) await A.exile(X, { a: 'exile', o: e2us(us) }); else X.did = false; };
  A.u1allbut = async (X, n) => { for (const p of await resolveSeats(X, n.p)) { const L = G.players[p].z.library, us = L.slice(0, -1).map(x => x.uid); for (const u of us) moveInst(u, p, 'exile'); say(X, nm(p) + ' exiles all but the bottom card of the library (' + us.length + ' cards)'); } X.did = true; };
  A.u1ctr = async (X, n) => { const m = {}; for (const e of X.u1 || []) if (e.c) m[e.c] = (m[e.c] || 0) + e.n; const l = bfOf(await objs(X, n.o, { z: 'battlefield', want: 'high' })); X.did = false; if (!Object.keys(m).length) return; for (const r of l) for (const k of Object.keys(m)) { putCounters(r.x, r.p, k, n.one ? 1 : m[k], X.by); say(X, (n.one ? 1 : m[k]) + ' ' + k + ' counter' + (!n.one && m[k] > 1 ? 's' : '') + ' on ' + cn(r)); X.did = true; } if (l.length) mention(X, l.map(r => r.uid)); };
  A.u1exc = async (X, n) => { for (const u of X.tags.copy || []) { const r = ref(u); if (!r) continue; const c = exCard(X, r.x.card, n.ex, r); r.x.card = { ...c, id: r.x.card.id + '~u1' + strHash(JSON.stringify([c.type, c.pt, c.text])) }; Cards.add([r.x.card]); G.seq++; } };
  A.u1noJ = async (X, n) => { const p = X.thatP != null ? X.thatP : G.active; G.u1NA = [...(G.u1NA || []).filter(e => e.k === turnKey()), { k: turnKey(), p, q: X.me, w: n.w }]; X.did = true; say(X, "creatures " + nm(p) + " controls can't attack " + n.w + 's ' + nm(X.me) + ' controls this turn'); };
  A.u1ctlA = async X => { const l = X.those.concat(X.it).map(ref).filter(onBF), a = X.hist.flat().concat(X.it).map(ref).filter(onBF).find(r => rx('\\bAura\\b').test(typeOf(r.x))), h = a && a.x.att != null ? ref(a.x.att) : null; X.did = false; if (!h || !onBF(h) || h.p === X.me) return; const from = h.p; moveInst(h.uid, X.me, 'battlefield'); const f = findInst(h.uid); if (!f || f.p !== X.me) return; f.x.oxCtl = { to: from, d: 'u1att', src: a.uid, u: h.uid }; X.did = true; G.seq++; say(X, nm(X.me) + ' gains control of ' + cn(h) + ' for as long as ' + cn(a) + ' is attached to it'); };
  A.u1dread = async X => { const l = X.those.concat(X.it).filter((u, i, q) => q.indexOf(u) === i).map(ref).filter(r => r && r.zone === 'graveyard' && r.x.owner === X.me); X.did = false; if (!l.length) return; const r = l.length > 1 ? await e1_pick1(X, X.me, l, 1, 'put which card into your hand?', 'high') : l[0]; if (r) await moveTo(X, [r], { z: 'hand' }); };
  A.u1xv = async (X, n) => { const r = X.c.spell != null ? ref(X.c.spell) : null, v = num(X, n.n); X.did = false; if (!r || r.zone !== 'stack') return; if (r.x.abil) { r.x.abil.x = v; if (r.x.abil.ctx && r.x.abil.ctx.oxf) r.x.abil.ctx.oxf.x = v; } else { r.x.xv = v; if (r.x.wasX != null) r.x.wasX = v; } G.seq++; X.did = true; say(X, 'the value of X is ' + v + ' for ' + cn(r)); };
  A.u1upk = async X => { G.extraUpk = { k: turnKey(), n: (G.extraUpk && G.extraUpk.k === turnKey() ? G.extraUpk.n : 0) + 1 }; X.did = true; say(X, nm(G.active) + ' gets an additional upkeep step after this step'); };
  A.u1sac = async (X, n) => { const l = bfOf(await objs(X, n.o, { z: 'battlefield' })).filter(r => !e2f(r.x, 'nosac')); BATCH = newBatch(); for (const r of l) { watchSac(r.x, r.p); toGrave(r.x); } BATCH = null; for (const p of [...new Set(l.map(r => r.p))]) say(X, nm(p) + ' sacrifices ' + l.filter(r => r.p === p).map(cn).join(', ')); X.n = l.length; X.did = l.length > 0; if (l.length) tag(X, 'sacrificed', l.map(r => r.uid)); };
  A.u1store = async (X, n) => { if (A.u2store) return A.u2store(X, n); /* part u2 has the same card */ const s = ref(X.src); await A.roll(X, { a: 'roll', n: n.n, d: 6 }); if (!onBF(s) || !Array.isArray(X.rolls)) return; s.x.u1dice = X.rolls.slice().sort((a, b) => a - b); G.seq++; say(X, 'stored results: ' + s.x.u1dice.join(', ')); };
  A.u1reroll = async X => { if (A.u2rest) return A.u2rest(X); const s = ref(X.src), d = s && s.x.u1dice; X.did = false; if (!onBF(s) || !d || !d.length) return; const m = {}; for (const v of d) m[v] = (m[v] || 0) + 1; const top = +Object.keys(m).sort((a, b) => m[b] - m[a] || b - a)[0], pick = [], left = d.slice(); while (left.length) { const bot = left.findIndex(v => v !== top), i = await ask.option(X, X.me, 'stored results: ' + d.join(', ') + (pick.length ? ' — to reroll: ' + pick.join(', ') : '') + '. Reroll which?', ['That is all', ...left.map(String)], bot < 0 ? 0 : bot + 1); if (!i) break; pick.push(left.splice(i - 1, 1)[0]); } if (!pick.length) return; await A.roll(X, { a: 'roll', n: pick.length, d: 6 }); const f = ref(X.src); if (!onBF(f)) return; f.x.u1dice = [...left, ...(X.rolls || [])].sort((a, b) => a - b); G.seq++; X.did = true; say(X, 'stored results: ' + f.x.u1dice.join(', ')); };
  A.u1gyab = async (X, n) => { const l = G.players[X.me].z.graveyard.filter(x => fit(X, { ...n.f, z: 'graveyard' }, ref(x.uid))); const line = n.k[0].toUpperCase() + n.k.slice(1); for (const x of l) { const c = x.card; if (!x.e4Gy) x.e4Gy = { t: turnKey(), c }; x.card = { ...c, id: c.id + '~gy' + strHash(line), band: c.band || c.id, text: (c.text ? c.text + '\n' : '') + line }; } X.did = l.length > 0; G.seq++; if (l.length) say(X, l.map(x => x.card.name).join(', ') + ' gain' + (l.length > 1 ? '' : 's') + ' ' + n.k + ' until end of turn'); };
  A.u1mana = async X => { X.did = false; };      // these mana triggers don't use the stack: t1's manaMore adds the mana while the land is tapped
}

// ----- second half -----
{
  const NAMES = {
    'arabian nights': "Abu Ja'far|Aladdin|Aladdin's Lamp|Aladdin's Ring|Ali Baba|Ali from Cairo|Army of Allah|Bazaar of Baghdad|Bird Maiden|Bottle of Suleiman|Brass Man|Camel|City in a Bottle|City of Brass|Cuombajj Witches|Cyclone|Dancing Scimitar|Dandân|Desert|Desert Nomads|Desert Twister|Diamond Valley|Drop of Honey|Ebony Horse|Elephant Graveyard|El-Hajjâj|Erg Raiders|Erhnam Djinn|Eye for an Eye|Fishliver Oil|Flying Carpet|Flying Men|Ghazbán Ogre|Giant Tortoise|Guardian Beast|Hasran Ogress|Hurr Jackal|Ifh-Biff Efreet|Island Fish Jasconius|Island of Wak-Wak|Jandor's Ring|Jandor's Saddlebags|Jeweled Bird|Jihad|Junún Efreet|Juzám Djinn|Khabál Ghoul|King Suleiman|Kird Ape|Library of Alexandria|Magnetic Mountain|Merchant Ship|Metamorphosis|Mijae Djinn|Moorish Cavalry|Nafs Asp|Oasis|Old Man of the Sea|Oubliette|Piety|Pyramids|Repentant Blacksmith|Ring of Ma'rûf|Rukh Egg|Sandals of Abdallah|Sandstorm|Serendib Djinn|Serendib Efreet|Shahrazad|Sindbad|Singing Tree|Sorceress Queen|Stone-Throwing Devils|Unstable Mutation|War Elephant|Wyluli Wolf|Ydwen Efreet",
    'antiquities': "Amulet of Kroog|Argivian Archaeologist|Argivian Blacksmith|Argothian Pixies|Argothian Treefolk|Armageddon Clock|Artifact Blast|Artifact Possession|Artifact Ward|Ashnod's Altar|Ashnod's Battle Gear|Ashnod's Transmogrant|Atog|Battering Ram|Bronze Tablet|Candelabra of Tawnos|Circle of Protection: Artifacts|Citanul Druid|Clay Statue|Clockwork Avian|Colossus of Sardia|Coral Helm|Crumble|Cursed Rack|Damping Field|Detonate|Drafna's Restoration|Dragon Engine|Dwarven Weaponsmith|Energy Flux|Feldon's Cane|Gaea's Avenger|Gate to Phyrexia|Goblin Artisans|Golgothian Sylex|Grapeshot Catapult|Haunting Wind|Hurkyl's Recall|Ivory Tower|Jalum Tome|Martyrs of Korlis|Mightstone|Millstone|Mishra's Factory|Mishra's War Machine|Mishra's Workshop|Obelisk of Undoing|Onulet|Orcish Mechanics|Ornithopter|Phyrexian Gremlins|Power Artifact|Powerleech|Priest of Yawgmoth|Primal Clay|The Rack|Rakalite|Reconstruction|Reverse Polarity|Rocket Launcher|Sage of Lat-Nam|Shapeshifter|Shatterstorm|Staff of Zegon|Strip Mine|Su-Chi|Tablet of Epityr|Tawnos's Coffin|Tawnos's Wand|Tawnos's Weaponry|Tetravus|Titania's Song|Transmute Artifact|Triskelion|Urza's Avenger|Urza's Chalice|Urza's Mine|Urza's Miter|Urza's Power Plant|Urza's Tower|Wall of Spears|Weakstone|Xenic Poltergeist|Yawgmoth Demon|Yotian Soldier",
    'homelands': "Abbey Gargoyles|Abbey Matron|Aether Storm|Aliban's Tower|Ambush|Ambush Party|Anaba Ancestor|Anaba Bodyguard|Anaba Shaman|Anaba Spirit Crafter|An-Havva Constable|An-Havva Inn|An-Havva Township|An-Zerrin Ruins|Apocalypse Chime|Autumn Willow|Aysen Abbey|Aysen Bureaucrats|Aysen Crusader|Aysen Highway|Baki's Curse|Baron Sengir|Beast Walkers|Black Carriage|Broken Visage|Carapace|Castle Sengir|Cemetery Gate|Chain Stasis|Chandler|Clockwork Gnomes|Clockwork Steed|Clockwork Swarm|Coral Reef|Dark Maze|Daughter of Autumn|Death Speakers|Didgeridoo|Drudge Spell|Dry Spell|Dwarven Pony|Dwarven Sea Clan|Dwarven Trader|Ebony Rhino|Eron the Relentless|Evaporate|Faerie Noble|Feast of the Unicorn|Feroz's Ban|Folk of An-Havva|Forget|Funeral March|Ghost Hounds|Giant Albatross|Giant Oyster|Grandmother Sengir|Greater Werewolf|Hazduhr the Abbot|Headstone|Heart Wolf|Hungry Mist|Ihsan's Shade|Irini Sengir|Ironclaw Curse|Jinx|Joven|Joven's Ferrets|Joven's Tools|Koskun Falls|Koskun Keep|Labyrinth Minotaur|Leaping Lizard|Leeches|Mammoth Harness|Marjhan|Memory Lapse|Merchant Scroll|Mesa Falcon|Mystic Decree|Narwhal|Orcish Mine|Primal Order|Prophecy|Rashka the Slayer|Reef Pirates|Renewal|Retribution|Reveka, Wizard Savant|Root Spider|Roots|Roterothopter|Rysorian Badger|Samite Alchemist|Sea Sprite|Sea Troll|Sengir Autocrat|Sengir Bats|Serra Aviary|Serra Bestiary|Serra Inquisitors|Serra Paladin|Serrated Arrows|Shrink|Soraya the Falconer|Spectral Bears|Timmerian Fiends|Torture|Trade Caravan|Truce|Veldrane of Sengir|Wall of Kelp|Willow Faerie|Willow Priestess|Winter Sky|Wizards' School" };
  const bare = s => String(s || '').normalize('NFD').replace(new RegExp('\\p{M}', 'gu'), '').toLowerCase(), OLD = {}; for (const k in NAMES) OLD[k] = new Set(NAMES[k].split('|').map(bare));
  EXP.u1old = (r, k) => !!r && !(r.x.faceDown && r.zone === 'battlefield') && String(r.x.card.name).split(' // ').some(n => OLD[k] && OLD[k].has(bare(n)));
  E3M.u1set = (X, m, r) => EXP.u1old(r, m.v);
  E3M.u1cast = (X, m, r) => s2T().cast.some(c => c.uid === r.uid && c.p === X.me);
  for (const n of Object.keys(NAMES)) Z(["players can't play lands with a name originally printed in the " + n + ' expansion'], () => { const f = FILT('land with a name originally printed in the ' + n + ' expansion'); return f ? { k: 'noLand', who: 'all', f } : null; });
  Z(["players and permanents can't be the targets of spells or activated abilities"], () => ({ k: 'u1peace' }));
  E3C.u1set = (X, c) => everyone('battlefield').some(r => r.uid !== X.src && !r.x.token && !r.x.emblem && EXP.u1old(r, c.v));
  E3C.u1loyn = (X, c) => bfOf(G.players[X.me].z.battlefield.map(x => ref(x.uid))).filter(r => isSub(r.x, c.w)).reduce((a, r) => a + ((r.x.counters || {}).loyalty || 0), 0) >= num(X, c.n);
  E3C.u1contr = X => { const p = X.c.hitP != null ? X.c.hitP : X.thatP; return p != null && !!G.players[p] && !G.players[p].u1contr; };
  E3C.u1bend = X => { const b = G.players[X.me].u1bend; return !!b && b.k === turnKey() && b.l.length >= 4; };
  E3P.u1two = X => { const s = ref(X.src) || srcObj(X), x = s && (s.x || s); return ((x && x.chosenPs) || []).filter(alive); };
  const voted = (X, mine) => { const by = (X.u1 && X.u1.by) || {}, ws = Object.keys(by).filter(w => by[w].includes(X.me)), ops = opponentsOf(X.me).filter(alive); return ops.filter(p => Object.keys(by).some(w => by[w].includes(p) && ws.includes(w) === mine)); };
  E3P.u1vot = (X, p) => [...(p.me ? [X.me] : []), ...voted(X, !!p.y)];
  E3N.u1voteN = X => voted(X, false).length;
  A.u1voteT = async X => { const l = voted(X, true); for (const p of l) makeTok(p, tokenCardOf({ named: 'treasure' }), 1); X.did = l.length > 0; if (l.length) say(X, l.map(nm).join(' and ') + ' create' + (l.length > 1 ? '' : 's') + ' a Treasure token'); };
  EXP.u1voted = (me, by) => EXP.emit('kw', { k: 'vote', p: me, u1: { by: JSON.parse(JSON.stringify(by || {})) } });
  for (const k of ['vote', 'waterbend', 'earthbend', 'airbend', 'firebend', 'u1rnd']) T1KW.add(k);
  { const e0 = EXP.u1ev; EXP.u1ev = eff => e0(eff) || rx('voted for a choice').test(String(eff || '')); const k0 = MATCH.kw; MATCH.kw = (w, n, d) => { const k = k0(w, n, d); if (k && d.u1) for (const q of [].concat(k)) q.u1 = d.u1; return k; }; }
  { const c0 = MATCH.coin; MATCH.coin = (w, n, d) => (n.u1any ? (t1WhoOK(w, n.by, d.p, d) ? { p: d.p, n: 1, sum: 1, g: 'coins' } : null) : c0(w, n, d)); }
  { const t0 = MATCH.target; MATCH.target = (w, n, d) => (EXP.u1pb && rx('^grip of chaos$').test(w.x.card.name.toLowerCase()) ? null : t0(w, n, d)); }
  { const m0 = MATCH.mana; MATCH.mana = (w, n, d) => { const k = m0(w, n, d); if (!k || !rx('kept for cumulative upkeep costs').test(String(w.r.eff || ''))) return k; const t = typeIs(typeOf(d.r.x), 'snow') ? 2 : 1, pl = G.players[d.p]; for (let i = 0; i < t; i++) (pl.rpool = pl.rpool || []).push({ c: 'U', only: 'to pay cumulative upkeep costs' }); log(w.x.card.name + ': ' + nm(d.p) + ' adds an additional ' + '{U}'.repeat(t) + ' for cumulative upkeep costs', 't'); return null; }; }
  { const l0 = EXP.loyMore; EXP.loyMore = (p, x) => l0(p, x) + (x && x.u1loy && x.u1loy.k === turnKey() ? x.u1loy.n : 0); }
  A.u1cp = async (X, n) => {      // "to a creature or player" without the word target: chosen while it resolves
    const k = Math.max(0, num(X, n.n)), l = everyone('battlefield').filter(r => isCreature(r.x)), P = G.players.map((_, i) => i).filter(alive), foe = i => i !== X.me, val = o => (o.r ? (foe(o.r.p) ? 1 : -1) * (toughNow(o.r) <= k ? 20 + worth(o.r) : 1) : (foe(o.p) ? (G.players[o.p].life <= k ? 1000 : 10 + k) : -500)), all = [...P.map(p => ({ p })), ...l.map(r => ({ r }))]; X.did = false; if (!k) { say(X, 'no damage'); return; }
    const best = all.map((o, i) => [val(o), i]).sort((a, b) => b[0] - a[0])[0][1], i = all.length > 1 ? await ask.option(X, X.me, k + ' damage to which creature or player?', all.map(o => (o.r ? cn(o.r) + ' (' + nm(o.r.p) + ')' : nm(o.p))), best) : 0, o = all[i == null ? best : i];
    if (o.r) { e1_me1(X, o.r); await e1_D1(X, '~ deals ' + k + ' damage to that creature.'); } else { X.thatP = o.p; await e1_D1(X, '~ deals ' + k + ' damage to that player.'); } };
  const toughNow = r => { return pt(r.x, r.p)[1] - (r.x.dmg || 0); };
  A.u1loy = async (X, n) => { const s = ref(X.src); X.did = false; if (!onBF(s)) return; s.x.u1loy = { k: turnKey(), n: (s.x.u1loy && s.x.u1loy.k === turnKey() ? s.x.u1loy.n : 0) + n.n }; G.seq++; X.did = true; say(X, nm(X.me) + ' may activate its loyalty ability ' + n.n + ' more times this turn'); };

  // at random: a target (Grip of Chaos), cards discarded, modes
  const rnd = p => EXP.emit('kw', { k: 'u1rnd', p }); EXP.u1rnd = rnd;
  A.u1any = async (X, r) => {
    const x = r.x, src = x.abil ? (findInst(x.abil.src) || {}).x || x : x, prog = e1ProgOf(x), tg = (x.abil ? x.abil.tg : x.tg) || [], on = tg.map((t, i) => i).filter(i => tg[i] && prog.T[i]); if (tg.filter(Boolean).length !== 1 || on.length !== 1) return false; const i = on[0], tx = OX_TX;
    OX_TX = x.abil ? x.abil.x : x.xv; let cs; try { cs = candidates(prog.T[i], r.p, src); } finally { OX_TX = tx; } if (!cs.length) return false; const t = cs[Math.floor(Math.random() * cs.length)], ch = !e1Same(t, tg[i]); tg[i] = { ...t }; if (x.abil) x.abil.tg = tg; else x.tg = tg; say(X, cn(r) + (ch ? ' now targets ' : ' still targets ') + tgName(tg[i]) + ' (chosen at random)'); G.seq++;
    rnd(X.me); if (ch) { EXP.u1pb = 1; try { targetsChosen(r.p, tg, !x.abil); } finally { EXP.u1pb = 0; } } return true; };
  { const d0 = A.discard; A.discard = async function (X, n, ...a) { const v = await d0.call(this, X, n, ...a), o = n.o || {}; if (X.did && X.n > 0 && (o.rand || (o.f && (o.f.mods || []).some(m => m.m === 'rand')))) rnd(X.by); return v; }; const m0 = A.modes; A.modes = async function (X, n, ...a) { const v = await m0.call(this, X, n, ...a); if (n.rand) rnd(X.me); return v; }; }

  // the mana that paid for the ability resolving now
  EXP.u1mana = () => { const c = T1.cause, f = c && c.sk != null ? findInst(c.sk) : null; return (f && f.x.abil && f.x.abil.u1m) || EXP.u1pay || {}; };
  // can this mana cost be paid with this mana, or with a part of it
  EXP.u1can = (m, mana) => { if (!mana) return false; const c = parseCost(mana), left = { ...m }, sum = () => Object.values(left).reduce((a, b) => a + b, 0), go = i => { if (i >= c.colored.length) return sum() >= c.generic; for (const k of c.colored[i]) if (left[k] > 0) { left[k]--; if (go(i + 1)) return true; left[k]++; } return false; }; return go(0); };
  EXP.u1land1 = p => (G.players[p].landsPlayed || 0) < landLimit(p);
  // mana for one card, mana for cumulative upkeep
  { const p0 = EXP.e1Phr; EXP.e1Phr = w => { const m = String(w || '').match(rx('^to cast the card numbered (-?\\d+)$')); return m ? { l: [{ k: 'u1card' }], u1card: +m[1] } : String(w) === 'to pay cumulative upkeep costs' ? { l: [{ k: 'cum' }] } : p0(w); };
    const s0 = EXP.e1Spend; EXP.e1Spend = (only, cost) => { const r = EXP.e1Phr(only); if (!r || r.u1card == null) return s0(only, cost); const d = (cost && cost.e1p) || {}, f = findInst(r.u1card); return d.k === 'cast' && !!f && (d.x ? d.x.uid === r.u1card : d.c === f.x.card); }; }

  EXP.u1addl = l => !!e1Spec(String(l).replace(rx('\\([^)]*\\)', 'g'), '').trim());      // an additional cost that part e1 asks for
  // Snowfall: when only its extra mana makes a cumulative upkeep payable, the Islands are tapped first (a person is asked)
  EXP.u1cum = async (p, bill, x) => {
    const pl = G.players[p], n = everyone('battlefield').filter(r => !r.x.faceDown && linesOf(r.x).some(l => rx('kept for cumulative upkeep costs').test(l))).length; if (!n || !pl || planPayment(p, bill)) return;
    const l = pl.z.battlefield.filter(y => !y.tapped && isSub(y, 'Island') && canUseTap(y, p)).sort((a, b) => typeIs(typeOf(b), 'snow') - typeIs(typeOf(a), 'snow')), rp = (pl.rpool || []).slice(), po = { ...(pl.pool || {}) }; let k = 0, ok = false;
    const full = bill.generic + bill.colored.length, have = () => rp.filter(m => rx('cumulative upkeep').test(m.only || '')).length + Object.values(po).reduce((a, b) => a + b, 0); let sum = have(); while (k < l.length && sum < full) { sum += 1 + n * (typeIs(typeOf(l[k]), 'snow') ? 2 : 1); k++; } ok = k > 0 && sum >= full; if (!ok) return;
    const X = newX({ p, src: x, srcUid: x.uid, name: x.card.name, x: 0 }, { T: [] }); if (!(await ask.yes(X, p, 'tap ' + k + ' Island' + (k > 1 ? 's' : '') + ' for the cumulative upkeep of ' + x.card.name + '? With Snowfall they give enough', true))) return; for (const y of l.slice(0, k)) await tapForMana(y, p); };
  // lines that hold for a while, shields, a card put down as something else
  const emb = (p, name, text) => { const y = inst(emblemCard(name, text), p, true); y.emblem = true; y.sick = false; y.oxTill = { d: 'eot', p, k: turnKey() }; G.players[p].z.battlefield.push(y); G.seq++; return y; };
  EXP.u1emb = (X, text) => { const y = emb(X.me, X.c.name, text); y.u1sp = 1; say(X, text.split('\n').join(' ')); return y; };
  EXP.u1prev = (X, to, n, from) => { if (!(n > 0)) return; (G.e2Sh = Array.isArray(G.e2Sh) ? G.e2Sh : []).push(JSON.parse(JSON.stringify({ id: e2id(), kind: 'prev', till: e2till(X, 'eot'), p: X.me, src: X.src, nm: X.c.name, to: [to], ...(from ? { from: [from] } : {}), left: n, fr: save(X) }))); G.seq++; say(X, 'the next ' + n + ' damage to ' + (to.s ? nm(to.s[0]) : (r => (r ? cn(r) : 'it'))(ref(to.u[0]))) + (from ? ' by ' + X.c.name : '') + ' this turn is prevented'); };
  EXP.u1blood = async X => {
    const l = everyone('battlefield').filter(r => isCreature(r.x)), mine = r => r.p === X.me && (r.x.atkP != null || r.x.blk != null), s = G.players[X.me].bot ? (G.players[X.me].life > 15 ? l.filter(mine) : []) : await ask.objs(X, X.me, l, 0, l.length, 'the damage that would be dealt to which creatures is dealt to you this turn? You can change this at any time', 'high');
    G.e2Sh = (Array.isArray(G.e2Sh) ? G.e2Sh : []).filter(e => e.u1b !== X.me); if (s.length) G.e2Sh.push(JSON.parse(JSON.stringify({ id: e2id(), kind: 'red', u1b: X.me, till: e2till(X, 'eot'), p: X.me, src: X.src, nm: X.c.name, to: [{ u: s.map(r => r.uid) }], red: { s: [X.me], u: [] }, left: 'all', fr: save(X) }))); G.seq++; say(X, s.length ? 'damage to ' + s.map(cn).join(', ') + ' is dealt to ' + nm(X.me) + ' instead' : 'no damage is taken over'); };
  EXP.u1put = (f, p, c) => { const x = f.x; x.faceDown = true; bandSync(x); moveInst(x.uid, p, 'battlefield'); const g = findInst(x.uid); if (!g || g.zone !== 'battlefield') { if (x.faceDown) faceUpNow(x); return; } faceUpNow(x); const own = x.base || x.card; x.cl = cloneCard(own, c, { mods: [], line: 'copy:' + x.uid }, own.id); delete x.clT; delete x.clCtr; bandSync(x); G.seq++; };

  // Shaman's Trance
  const trance = () => (G.u1gy || []).filter(e => e.k === turnKey());
  { const c0 = EXP.e1Cant; EXP.e1Cant = (c, p, zone) => { if (zone === 'graveyard') { const e = trance().find(q => q.p !== p); if (e && !trance().some(q => q.p === p)) return e.name + ' says ' + nm(p) + " can't cast spells from a graveyard this turn"; } return c0(c, p, zone); }; }
  EXP.u1gyPlay = async X => {
    const me = X.me, mine = G.players[me].z.graveyard, l = [], put = (x, from, to) => { const i = from.indexOf(x); if (i >= 0) from.splice(i, 1); to.push(x); }; X.did = false;
    for (const p of G.players.map((_, i) => i).filter(i => i !== me)) for (const x of G.players[p].z.graveyard.slice()) { const gy = G.players[p].z.graveyard, at = gy.indexOf(x); put(x, gy, mine); let ok = false; try { const f = findInst(x.uid), land = e1_landX(f); ok = land ? gyLands(me) && me === G.active && rx('^main').test(phase()) && !stackItems().length && EXP.u1land1(me) : gyCasts(x, me).length > 0; } finally { mine.splice(mine.indexOf(x), 1); gy.splice(at, 0, x); } if (ok) l.push(ref(x.uid)); }
    if (!l.length) { say(X, 'no card in another graveyard can be played now'); return; } const r = await e1_pick1(X, me, l, 0, "play which card from another player's graveyard?", 'high'); if (!r) return; const from = G.players[r.p].z.graveyard, x = r.x, was = from.indexOf(x);
    put(x, from, mine); if (e1_landX(findInst(x.uid))) { G.players[me].landsPlayed = (G.players[me].landsPlayed || 0) + 1; moveInst(x.uid, me, 'battlefield'); } else await castFromGy(findInst(x.uid)); const g = findInst(x.uid); if (g && g.zone === 'graveyard' && g.p === me) { mine.splice(mine.indexOf(x), 1); from.splice(was, 0, x); } else X.did = true; G.seq++; };

  // Peace Talks
  EXP.u1peace = act => !!act && statics('u1peace').length > 0;

  // Illusionary Mask: turned face up before it would deal, assign or be dealt damage or becomes tapped
  const mask = x => { const f = x && x.faceDown && x.fdK === 'u1mask' ? findInst(x.uid) : null; return !!f && f.zone === 'battlefield' && (turnFaceUp(x, f.p), true); };
  EXP.u1maskT = mask;
  EXP.u1maskC = () => { for (const pl of G.players) for (const x of pl.z.battlefield.slice()) if (x.atkP != null || x.blk != null) mask(x); };
  { const s0 = EXP.e2sh; EXP.e2sh = (t, n, name, src, combat) => { if (G && G.rules && n > 0) { if (t && t.card) mask(t); if (src && src.card) mask(src); } return s0(t, n, name, src, combat); }; }

  // a bot that decides for another player aims that player's spell where it hurts them, or helps the bot
  EXP.u1turnAround = (by, p, x) => {
    const prog = e1ProgOf(x), tg = x.tg || [], used = [], val = c => (c.k === 'player' ? 6 : (r => (r ? worth(r) : 0))(ref(c.uid))); let ch = 0;
    tg.forEach((t, i) => { if (!t || !prog.T[i]) return; const cs = candidates(prog.T[i], p, x).filter(c => !used.some(u => e1Same(u, c))), hurt = t.p !== p, l = cs.filter(c => (hurt ? c.p === p : c.p === by)), l2 = l.length ? l : hurt ? cs.filter(c => c.p !== by) : cs, c = l2.sort((a, b) => val(b) - val(a))[0]; if (c) { if (!e1Same(c, t)) ch = 1; tg[i] = { ...c }; used.push(c); } });
    if (ch) { x.tg = tg; G.seq++; log('It targets ' + tg.filter(Boolean).map(tgName).join(' and '), 't'); targetsChosen(p, tg, true); } };
  // waterbend: artifacts and creatures may be tapped, each one pays for {1}
  EXP.u1wbFree = (p, not) => G.players[p].z.battlefield.filter(y => !y.tapped && y.uid !== not && !y.emblem && (isCreature(y) || typeIs(typeOf(y), 'artifact'))).map(y => ref(y.uid));
  EXP.u1wbTap = async (p, co, name, not, can) => {      // how much of the cost is paid that way: { l: tapped, mana: what is left }
    const n = co.wb || 0, l = EXP.u1wbFree(p, not), left = k => String(co.mana || '').replace('{' + n + '}', n - k > 0 ? '{' + (n - k) + '}' : ''), X = newX({ p, src: null, name, x: 0 }, { T: [] }); let s = []; if (!n || !l.length) return { l: [], mana: co.mana };
    let lo = 0; while (lo < Math.min(n, l.length) && !can(left(lo))) lo++; if (human(p)) { s = (await ask.objs(X, p, l, lo, Math.min(n, l.length), 'waterbend {' + n + '}: tap which artifacts and creatures? Each one pays for {1}, mana pays for the rest', 'low')) || []; } else s = l.sort((a, b) => worth(a) - worth(b)).slice(0, lo);
    for (const r of s) r.x.tapped = true; G.seq++; return { l: s, mana: left(s.length) }; };
  { const e0 = EXP.abEst; EXP.abEst = (x, p, ab) => { const c = e0(x, p, ab); if (G && G.rules && ab.cost && ab.cost.wb) c.generic = Math.max(0, c.generic - Math.min(ab.cost.wb, EXP.u1wbFree(p, ab.cost.tap ? x.uid : null).length)); return c; }; }

  // Noctis
  EXP.u1nc = () => { const l = (G.u1Nc || []).filter(e => e.p === G.active); if (!l.length) return false; G.u1Nc = G.u1Nc.filter(e => !l.includes(e)); if (!G.u1Nc.length) delete G.u1Nc; let k = 0; for (const e of l) { const f = findInst(e.u); if (!f || f.zone !== 'exile') continue; pushAbility(f.x, e.p, 'Return the exiled card numbered ' + e.u + " to the battlefield tapped and attacking. It can't be blocked this combat.", { kind: 'trig', ctx: {} }); k++; } return k > 0; };
  EXP.u1step = () => { G.phase = 'block'; for (const k of ['blkDone', 'blkOk', 'atkPass', 'dmgOk', 'blkGo', 'blocked']) delete G[k]; log('Combat: declare blockers', 't'); EXP.e2cph('block'); if (!EXP.e3Blocks()) botBlocks(); };

  // Word of Command
  EXP.u1ctlOn = (by, p, name) => { const P = G.players, w = { by, p, name, u1: 1, was: { [p]: !!P[p].bot, [by]: !!P[by].bot } }, bot = (i, v) => { if (v) P[i].bot = true; else delete P[i].bot; }; if (w.was[by]) bot(p, true); else { bot(p, false); if (G.online) bot(by, true); } G.e3Ctl = w; e3Seat(); G.seq++; log(name + ': ' + nm(by) + ' decides for ' + nm(p), 't'); };
  EXP.u1ctlOff = () => { if (G.e3Ctl && G.e3Ctl.u1) e3CtlOff(); };
  EXP.u1land = (x, p) => !!G && G.u1wc === p && !typeIs(typeOf(x), 'land');


  // what happens, seen as it happens
  { const f = EXP.emit; EXP.emit = (ev, d) => {
    if (G && G.rules) {
      if (ev === 'tap' && d.r && d.r.x) mask(d.r.x);
      if (ev === 'activate' && d.sk != null) { const s = findInst(d.sk), a = s && s.x.abil, t = a ? String(a.text || '') : ''; if (a && EXP.u1pay && rx('mana you spent on|type and amount of mana spent').test(t)) a.u1m = { ...EXP.u1pay }; }
      if (ev === 'kw' && ['waterbend', 'earthbend', 'airbend', 'firebend'].includes(d.k) && G.players[d.p]) { const pl = G.players[d.p], k = turnKey(), l = pl.u1bend && pl.u1bend.k === k ? pl.u1bend.l : []; pl.u1bend = { k, l: [...new Set([...l, d.k])] }; }
      if (ev === 'cast' && d.r && d.r.x) { const m = String(d.r.x.card.text || '').split('\n').map(l => l.match(rx('^As long as .+? is on the stack, (each creature has .+)$'))).find(Boolean); if (m && !d.r.x.copy) { const y = emb(d.p, String(d.r.x.card.name).split(' // ')[0], m[1][0].toUpperCase() + m[1].slice(1)); y.u1exp = { stk: d.r.uid }; } }
      if (ev === 'lose' && G.players[d.p] && G.players[d.p].u1contr) { const c = G.players[d.p].u1contr; delete G.players[d.p].u1contr; const l = G.players[d.p].z.battlefield.filter(x => !x.emblem && (isCreature(x) || typeIs(typeOf(x), 'artifact'))).map(x => JSON.parse(JSON.stringify(x.faceDown ? x.card : cardNow(x)))); if (alive(c.by) && l.length) { const s = findInst(c.src); pushAbility(s ? s.x : { uid: c.src, card: { id: 'ox', name: c.name, type: '', text: '' } }, c.by, "Create a token that's a copy of each artifact and creature that player controlled.", { kind: 'trig', ctx: { oxf: { u1: { cards: l } } } }); } }
    }
    const v = f(ev, d); if (ev === 'attack' && G && G.rules && G.u1Nc) EXP.u1nc(); return v; }; }
  E3T.begin.push(() => { for (const pl of G.players) for (const y of pl.z.battlefield.slice()) { const e = y.u1exp; if (!e || !e.n || e.k === turnKey()) continue; e.k = turnKey(); if (--e.n < 1) pl.z.battlefield = pl.z.battlefield.filter(q => q !== y); } if (G.u1gy) delete G.u1gy; });
  E3T.tick.push(() => {
    for (const pl of G.players) if (pl.z.battlefield.some(y => y.u1exp && y.u1exp.stk != null)) pl.z.battlefield = pl.z.battlefield.filter(y => !(y.u1exp && y.u1exp.stk != null) || (findInst(y.u1exp.stk) || {}).zone === 'stack');
    if (G.u1Karn && !(G.mull && Object.values(G.mull).includes('ask'))) { const k = G.u1Karn; delete G.u1Karn; for (const u of k.us) { const f = findInst(u); if (f && f.zone === 'exile') { log('Karn Liberated: ' + f.x.card.name + ' enters under the control of ' + nm(k.p), 't'); putOnto(f.x, k.p, false); } } G.seq++; }
  });

  // Karn Liberated: a new game with everything everybody owns, but for the cards exiled with Karn (rules 727.1 to 727.5)
  A.u1restart = async X => {
    const old = G, me = X.me, keep = heldBy(X).map(u => findInst(u)).filter(f => f && f.zone === 'exile' && !f.x.token && !f.x.copy).map(f => ({ card: f.x.base || f.x.card, owner: f.x.owner, cmdr: !!f.x.cmdr, u: f.x.uid })).filter(k => { const t = String(k.card.type || '').split(' // ')[0]; return !rx('\\b(?:Instant|Sorcery)\\b').test(t) && !(rx('\\bAura\\b').test(t)); }), stay = new Set(keep.map(k => k.u));
    const seats = old.players.map(pl => ({ name: pl.name, cid: pl.cid, bot: !!pl.bot, av: pl.av, entries: [], lost: !!pl.lost, ff: !!pl.forfeit }));
    for (const pl of old.players) for (const z of Object.keys(pl.z)) for (const x of pl.z[z]) { if (x.token || x.copy || x.abil || x.emblem || stay.has(x.uid) || !seats[x.owner] || seats[x.owner].lost) continue; if (x.e4Gy) e4GyOff(x); seats[x.owner].entries.push({ card: u1Card(x), n: 1, cmdr: !!x.cmdr, comp: z === 'companion' }); }
    log(X.c.name + ': ' + nm(me) + ' restarts the game', 't'); T1.pend.clear(); T1.late.length = 0; const lg = old.log.slice(-60), g = buildGame(seats, old.life0 || 40, old.hideHands); for (const k of ['gid', 'online', 'tag', 'host']) if (old[k] !== undefined) g[k] = old[k]; g.seq = (old.seq || 0) + 1; g.log = [...g.log, ...lg].slice(0, 400);
    seats.forEach((s, p) => { const pl = g.players[p]; pl.z.library.push(...pl.z.hand.splice(0)); if (s.lost) { pl.lost = true; if (s.ff) pl.forfeit = true; } else shuffle(pl.z.library); }); g.active = me; delete g.draws; const on = g.players.map((_, i) => i).filter(i => !g.players[i].lost);
    u1Deal(on, me, on.length > 2); const us = []; for (const k of keep) { const x = inst(k.card, k.owner); if (k.cmdr) x.cmdr = true; g.players[k.owner].z.exile.push(x); us.push(x.uid); } if (us.length) g.u1Karn = { p: me, us }; g.players.forEach(pl => { pl.life = pl.lost ? 0 : g.life0; }); if (!g.players[me].bot) g.viewHand = me; openMulligans(g); for (const i in g.mull) if (g.players[i].lost) g.mull[i] = 'keep'; X.stop = true; X.did = true; };
}
