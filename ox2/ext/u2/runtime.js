
/* u2: how those lines are carried out */
EXP.u2 = {};
{
  const U = EXP.u2, on = k => statics(k), NM = e => String(e.x.card.name).split(' // ')[0], mana0 = c => String(c.mana || '').split(' // ')[0], T = () => s2T();
  const X1 = e => newX({ p: e.p, src: e.x, srcUid: e.x.uid, name: e.x.card.name, x: 0, tg: [] }, { T: [] });
  U.X = X1; U.on = on;
  const memoL = new Map(), selfK = U.selfK = (c, k) => { const id = (c.id || c.name) + '|' + c.name + '|' + k; let v = memoL.get(id); if (v === undefined) { v = trigLines(c).map(l => S2.line(l)).find(n => n && n.k === k && n.self) || null; memoL.set(id, v); } return v; };
  // a card with no mana cost at all can only be cast some other way (rule 202.1b)
  U.noCost = (c, x) => !mana0(c) && !(x && (x.copy || x.token || x.faceDown)) && !rx('\\bLand\\b').test(String(c.type || '').split(' // ')[0]) && !(x && x.mp && x.mp.free);
  U.tax = c => { const n = selfK(c, 'u2tax'); return n ? n.life : 0; };
  U.notMine = (p, card, ab) => (card ? S2.inst(card, p).owner !== p : !!(ab && ab.x && ab.x.owner !== p && (findInst(ab.x.uid) || {}).p === p));
  U.snowOK = (p, cost) => !!(cost && cost.s2c && cost.colored && cost.colored.length) && EXP.mays(p).some(w => w.n.snow && w.x.card === cost.s2c);
  // exhaust: is this ability one, and may it be used although it has been
  U.isEx = (ab, x) => rx('(?:^| and )once$').test(String(ab.only || '')) && !rx('^power-up').test(String(ab.label || '')) && String(x.card.text || '').split('\n').some(l => rx('^(?:[^—]{0,40} — )?exhaust — ').test(l) && l.includes(String((ab.label || '').split(':')[0]).trim()));
  U.refuel = (p, ab, x) => G.active === p && on('u2refuel').some(e => e.p === p) && U.isEx(ab, x) && !(T().u2ex || []).includes(p);
  // ----- cards elsewhere that may be cast with sneak, plotted, or beamed up
  const own = (x, p, kw) => kwCost(x.card, kw);
  const sneakMana = (x, p) => { const o = own(x, p, 'sneak'); if (o) return o; const e = on('u2sneak').find(e => e.p === p && S2.fit(S2.X(e), e.s.f, { uid: x.uid, x, p, zone: 'graveyard' })); return e ? e.s.mana : ''; };
  U.plotMana = f => { if (!f || f.zone !== 'library' || G.players[f.p].z.library[0] !== f.x || !EXP.mays(f.p).some(w => w.uid === f.x.uid && w.n.u2 === 'plot')) return ''; const o = kwCost(f.x.card, 'plot'), g = on('u2plot').some(e => e.p === f.p) ? mana0(f.x.card) : ''; return o && g ? (cmcOf({ card: { ...f.x.card, mana: o } }) <= cmcOf(f.x) ? o : g) : o || g; };
  const free = p => attackers().filter(a => a.p === p && !isBlocked(a.x.uid));
  const costOf = (w, p) => (w.n.u2 === 'sneak' ? sneakMana(w.x, p) : w.n.u2 === 'plot' ? U.plotMana({ x: w.x, p, zone: 'library' }) : mana0(w.x.card));
  U.label = (w, p) => { const m = costOf(w, p); return w.n.u2 === 'sneak' ? 'Cast it from your graveyard with sneak ' + m + ': also return an unblocked attacker you control to its owner’s hand' : w.n.u2 === 'plot' ? 'Plot it from the top of your library for ' + m : 'Beam me up ' + m + ': cast it, and return another creature you control to its owner’s hand'; };
  U.beamers = (e, p) => G.players[p].z.battlefield.filter(y => isCreature(y) && y.uid !== e.x.uid && !U.noBeam(y));
  U.can = (w, p) => {
    const c = w.x.card, k = w.n.u2, m = costOf(w, p), main = G.active === p && rx('^main').test(phase()); if (!m) return false;
    if (k === 'plot') return main && !stackItems().length && !!planPayment(p, parseCost(OX.wordCost(m, 'plot', p, c)));
    if (castLock(p, c, w.z)) return false;
    if (k === 'sneak') return phase() === 'block' && G.active === p && hasPrio(p) && free(p).length > 0 && !!planPayment(p, castCost(c, p, w.z, m));
    const fast = rx('\\bInstant\\b').test(String(c.type).split(' // ')[0]) || hasFlash(c, p); return main && (fast ? hasPrio(p) : !stackItems().length) && U.beamers(w.e, p).length > 0 && !!planPayment(p, castCost(c, p, w.z, m));
  };
  U.way = async (w, p) => {
    const f = findInst(w.uid), k = w.n.u2, m = costOf(w, p), pl = G.players[p]; if (!f || !m) return false; const no = t => { if (!pl.bot) toast(t, 3400); return false; }; if (typeof closeViewer === 'function') closeViewer();
    if (k === 'plot') { await setAside(f, 'plot'); const g = findInst(w.uid); return !!g && g.zone === 'exile'; }
    if (k === 'sneak') {
      if (phase() !== 'block' || G.active !== p || !free(p).length) return no(w.x.card.name + ': sneak is used in your declare blockers step, while a creature you control is attacking and unblocked');
      S2.u2must = { card: w.x.card, alt: { mana: m, kind: 'sneak', label: 'Sneak ' + m } }; try { await playCard(f, { now: true, kw: 'sneak' }); } finally { S2.u2must = null; }
    } else {
      if (G.active !== p || !rx('^main').test(phase())) return no(w.x.card.name + ': ' + NM(w.e) + ' gives beam me up during your main phase only');
      await playCard(f, { alt: m, fb: true, kw: 'beam me up', bounceCr: true, u2src: w.e.x.uid });
    }
    const g = findInst(w.uid); return !g || g.zone !== 'graveyard';
  };
  U.noBeam = (y, opt) => (opt && opt.u2src === y.uid) || on('u2noBeam').some(e => e.x.att === y.uid);
  { const f0 = EXP.altsNow; EXP.altsNow = (alts, c, p, zone, now) => { const m = S2.u2must; if (m && m.card === c) { const l = [m.alt]; l.must = true; return l; } const l = f0(alts, c, p, zone, now); if (!l.must && l.length && !mana0(c)) { const q = l.slice(); q.must = true; return q; } return l; }; }
  // ----- assist, cascade
  U.assist = p => G.active === p && on('u2assist').some(e => e.p === p) && !T().cast.some(c => c.p === p);
  U.casc = async (p, seen) => { for (const e of on('u2casc').filter(e => e.p === p)) { const l = seen.map(x => findInst(x.uid)).filter(f => f && f.zone === 'exile' && rx('\\bLand\\b').test(String(f.x.card.type || '').split(' // ')[0])).map(f => ({ uid: f.x.uid, x: f.x, p: f.p, zone: f.zone })); if (!l.length) return; const X = X1(e), us = await ask.objs(X, p, l, 0, 1, 'cascade: put which land card onto the battlefield tapped?', 'high'); const f = us && us[0] && findInst(us[0].uid); if (f && f.zone === 'exile') { moveInst(f.x.uid, p, 'battlefield'); const g = findInst(f.x.uid); if (g && g.zone === 'battlefield') g.x.tapped = true; log(NM(e) + ': ' + G.players[p].name + ' puts ' + f.x.card.name + ' onto the battlefield tapped', 't'); } } };
}


/* u2: batch 2: combat and damage */
{
  const U = EXP.u2, on = U.on, NM = e => String(e.x.card.name).split(' // ')[0], X1 = U.X, self = U.self = (x, k) => (G && G.rules && x ? on(k).filter(e => e.x === x || e.x.uid === x.uid) : []), key = () => turnKey() + '/' + (G.batk || '');
  const rf = f => ({ uid: f.x.uid, x: f.x, p: f.p, zone: f.zone || 'battlefield' });
  // what an attack or a block costs besides mana: tap a creature that is not in this combat, or life
  U.fee = async (x, p, r, what) => {
    const pl = G.players[p], f = r.fee, nm = r.y.card.name.split(' // ')[0];
    if (f.life) { if (pl.life < f.life) { if (!pl.bot) toast(x.card.name + " can't " + what + ': you can’t pay ' + f.life + ' life (' + nm + ')', 3600); return false; } if (pl.bot ? pl.life < 8 : !(await confirmBox(nm + ': pay ' + f.life + ' life so ' + x.card.name + ' can ' + what + '?'))) return false; pl.life -= f.life; log(pl.name + ' pays ' + f.life + ' life so ' + x.card.name + ' can ' + what + ' (' + nm + ', life → ' + pl.life + ')', 't'); return true; }
    const c = pl.z.battlefield.filter(y => y.uid !== x.uid && isCreature(y) && !y.tapped && y.atkP == null && y.blk == null); if (!c.length) { if (!pl.bot) toast(x.card.name + " can't " + what + ': there is no other untapped creature to tap for it (' + nm + ')', 3600); return false; }
    let y; if (pl.bot) y = c.find(q => q.sick && what === 'attack'); else { const got = await pickCards(nm + ': tap which untapped creature so ' + x.card.name + ' can ' + what + '?', c.map(q => ({ uid: q.uid, card: q.card })), { need: 1, max: 1, cancel: true }); y = c.find(q => (got || []).includes(q.uid)); }
    if (!y) return false; y.tapped = true; G.seq++; log(pl.name + ' taps ' + y.card.name + ' so ' + x.card.name + ' can ' + what + ' (' + nm + ')', 't'); return true;
  };
  // ----- whose damage goes where: unblocked and dealt to a creature (Cunning Giant), divided freely (Butcher Orgg)
  const divs = a => (self(a.x, 'u2div').length ? 'div' : !isBlocked(a.x.uid) && self(a.x, 'u2unb').length ? 'unb' : ''), theirs = a => G.players[a.x.atkP].z.battlefield.filter(isCreature).map(x => rf({ x, p: a.x.atkP }));
  U.divs = divs;
  U.cbAsks = () => (!G.rules || !(on('u2div').length || on('u2unb').length) ? [] : attackers().filter(a => !G.players[a.p].bot && canControl(a.p) && G.players[a.x.atkP] && strikeOf(a.x, a.p) > 0 && divs(a) && theirs(a).length));
  U.cbAsk = async () => {
    const l = U.cbAsks(); if (!l.length) return; G.u2div = { k: key(), m: {} };
    for (const a of l) {
      const n = strikeOf(a.x, a.p), d = divs(a), X = newX({ p: a.p, src: a.x, srcUid: a.x.uid, name: a.x.card.name, x: 0, tg: [] }, { T: [] }), who = a.x.atkPW != null && d === 'unb' ? 'what it attacks' : G.players[a.x.atkP].name, c = theirs(a), plan = [];
      if (d === 'unb') { const s = await ask.objs(X, a.p, c, 0, 1, 'have it assign its ' + n + ' combat damage to a creature instead of ' + who + '?', 'foe'); if (!s.length) continue; plan.push([s[0].uid, 1e6]); }
      else { const s = await ask.objs(X, a.p, c, 0, c.length, 'which creatures get a part of its ' + n + ' combat damage? What you don’t give them is dealt to ' + who + '.', 'foe'); let left = n; for (const r of s) { if (left <= 0) break; const v = await ask.number(X, a.p, 'how much of the ' + left + ' damage is dealt to ' + r.x.card.name + ' (' + pt(r.x, r.p).join('/') + ')?', 0, left, Math.min(left, Math.max(1, EXP.s1leth(r.x, r.p) - (r.x.dmg || 0)))); if (v > 0) plan.push([r.uid, v]); left -= v; } }
      G.u2div.m[a.x.uid] = plan;
    }
    G.seq++;
  };
  U.div = (a, n, face) => {
    if (!G.rules || !(n > 0)) return null; const d = divs(a); if (!d) return null; const w = G.u2div && G.u2div.k === key() && G.u2div.m[a.x.uid];
    if (!w) return d === 'div' && G.players[a.p].bot && isBlocked(a.x.uid) ? [face(a, n)] : null; const out = []; let left = n;
    for (const [u, v] of w) { const f = findInst(u); if (!f || f.zone !== 'battlefield' || !isCreature(f.x)) continue; const k = Math.min(left, v); if (k > 0) { out.push({ s: a, to: { x: f.x, p: f.p }, n: k }); left -= k; } }
    if (left > 0) out.push(d === 'div' ? { s: a, player: a.x.atkP, n: left } : face(a, left)); return out;
  };
  U.strike = (x, p, v) => { if (v || !self(x, 'u2neg').length || (x.e2G && EXP.e2f && EXP.e2f(x, 'nodmg'))) return v; const w = pt(x, p)[0]; return w < 0 ? -w : v; };
  U.canBlk = (x, p) => !x.tapped || (G.rules && on('u2tapBlk').some(e => e.p === p));
  U.two = x => self(x, 'u2two').length > 0;
  U.twoMiss = (a, able) => { if (!U.two(a.x) || blockersOf(a.x.uid).length !== 1) return ''; const d = a.x.atkP, b = G.players[d].z.battlefield.find(b => able(b, d, a) && !blocksOf(b).includes(a.x.uid) && blocksOf(b).length < blockCap(b, d)); return b ? a.x.card.name + ' must be blocked by two or more creatures if able (' + b.card.name + ' can block it too)' : ''; };
  // ----- Invasion Plans: the attacking player says how each creature blocks
  U.plans = () => { const e = G.rules && on('u2plans')[0]; return e && alive(G.active) ? { p: G.active, k: turnKey(), name: NM(e), must: 1 } : null; };
  U.mustBlk = (b, d) => b.mustBlkT === turnKey() || combatOn(b, d).some(r => r.k === 'mustBlock');
  U.botPlan = (w, defs) => { for (const d of defs) for (const b of readyCreatures(d)) { if (b.blk != null) continue; const l = attackers().filter(a => a.x.atkP === d && !cantBlock(b, d, a.x, a.p) && !EXP.s1blkNeeds(b, d, a.x, a.p)).map(a => ({ a, r: fight(a.x, a.p, b, d) })); if (!l.length) continue; const v = o => (o.r.bDies ? 2 : 0) - (o.r.aDies ? 3 : 0) - (blockersOf(o.a.x.uid).length ? 0 : 1), q = l.sort((m, n) => v(n) - v(m))[0]; if (!U.mustBlk(b, d) && v(q) < 1) continue; b.blk = q.a.x.uid; blkSay(b.card.name + ' blocks ' + q.a.x.card.name + ' (' + w.name + ')'); } };
  // ----- "bands with other legendary creatures" (rule 702.22)
  const bw = q => self(q.x, 'u2bwo'), is = (e, q) => fit(stX(e), e.s.f, rf({ x: q.x, p: q.p }));
  U.bwo = x => self(x, 'u2bwo').length > 0;
  U.bandOK = l => l.length > 1 && l.some(q => bw(q).some(e => l.every(o => is(e, o))));
  U.bandSide = l => l.length > 1 && l.some(q => bw(q).some(e => is(e, q) && l.filter(o => is(e, o)).length > 1));
  // ----- combat damage lines that look at all of it together (Cover of Winter: X less from each creature)
  U.cmb = ev => {
    for (const e of on('u2cover')) { let said = 0; for (const u of new Set(ev.filter(q => isCreature(q.s.x)).map(q => q.s.x.uid))) { let x = Math.max(0, num(stX(e), e.s.q) || 0); const l = ev.filter(q => q.s.x.uid === u && (q.to ? q.to.p === e.p : q.pw == null && q.player === e.p)); if (!l.length || !x || G.noPrev === turnKey() || unpreventable(l[0].s.x, true)) continue; l.sort((a, b) => (a.to ? 1 : 0) - (b.to ? 1 : 0)); for (const q of l) { const k = Math.min(x, q.n); q.n -= k; x -= k; said += k; if (!x) break; } }
      for (let i = ev.length - 1; i >= 0; i--) if (!(ev[i].n > 0)) ev.splice(i, 1); if (said) log(NM(e) + ': ' + said + ' of the combat damage is prevented', 't'); }
  };
  U.hydra = (t, n, src, combat) => { if (!t || !t.card || !(n > 0) || !self(t, 'u2hydra').length) return n; const have = (t.counters || {})['+1/+1'] || 0, k = Math.min(have, n); if (!k) return n; t.counters['+1/+1'] = have - k; const no = G.noPrev === turnKey() || unpreventable(src, combat); log(t.card.name + ': ' + k + ' +1/+1 counter' + (k > 1 ? 's come' : ' comes') + ' off it' + (no ? '' : ' and ' + k + ' damage is prevented'), 't'); return no ? n : n - k; };
  // ----- Ogre Enforcer: which source dealt how much of the damage that is marked on it
  U.mark = (src, to, n) => { const x = to && to.ob && to.ob.x; if (!x || !src || !self(x, 'u2single').length) return; const old = x.dmg > n && x.u2m && x.u2m.k === turnKey() ? x.u2m.s : {}; x.u2m = { k: turnKey(), s: { ...old, [src.uid]: (old[src.uid] || 0) + n } }; };
  U.lethal = (x, p) => { const l = EXP.s1leth(x, p), d = x.dmg || 0; if (d < l) return false; if (!self(x, 'u2single').length) return true; const m = x.u2m && x.u2m.k === turnKey() ? Object.values(x.u2m.s) : [], rest = d - m.reduce((a, b) => a + b, 0); return Math.max(rest, ...m) >= l; };
  // ----- Ghostly Flame: the source as damage sees it
  const pale = new WeakMap();
  U.asSrc = x => { if (!x || !x.card || !G || !G.rules) return x; const l = on('u2flame'); if (!l.length) return x; const c = colorsOf(x.card); if (!l.some(e => e.s.c.some(k => c.has(k)))) return x; const f = findInst(x.uid); if (f && f.zone !== 'battlefield' && f.zone !== 'stack') return x; let k = pale.get(x.card); if (!k) { k = { ...x.card, id: x.card.id + '~pale', colSet: '', col: '' }; pale.set(x.card, k); } return { ...x, card: k }; };
  U.rd = { COND, QTY, FILT, EXC, parse, effReads };      // (for looking at what the reader understands)
  U.refSrc = r => { const x = r && r.x && U.asSrc(r.x); return x && x !== r.x ? { ...r, x } : r; };
  { const f0 = EXP.crewPt; EXP.crewPt = kind => { const f = f0(kind), l = kind === 'station' && G.rules ? on('u2stT') : []; return !l.length ? f : (y, p) => { const v = f(y, p), t = pt(y, p); return t[1] > t[0] && l.some(e => e.p === p) ? [v[0] - t[0] + t[1], v[1]] : v; }; }; }
}


/* u2: batch 3: entering and becoming */
{
  const U = EXP.u2, on = U.on, NM = e => String(e.x.card.name).split(' // ')[0], X1 = U.X, front = c => String(c.type || '').split(' // ')[0], isCr = c => rx('\\bCreature\\b').test(front(c)), names = c => String(c.name || '').toLowerCase().split(' // ');
  // lines that are two in one, or name a moment another way
  { const k0 = S3.kwText, ESC = rx('^(?:~|This creature) escapes with (.+ counters? on it)\\. When it enters this way, (.+)$'), ESQ = rx('^(?:~|This creature) escapes with ["“]Whenever (?:~|this creature) deals combat damage to a player, (.+?)\\.?["”]\\.?$'), EOC = rx('^At the end of combat on your turn, (.+)$'), NP2 = rx('^Equipped creature has (ward \\{\\d+\\}), it can\'t be blocked, and its name and creature type are the last chosen name and creature type\\.?$');
    U.split = l => { let m; if ((m = l.match(ESC))) return ['~ escapes with ' + m[1] + '.', 'When ~ enters, if ~ escaped, ' + m[2]]; if ((m = l.match(ESQ))) return ['Whenever ~ deals combat damage to a player, if ~ escaped, ' + m[1].replace(rx('\\bthis creature\\b', 'g'), '~') + '.']; if ((m = l.match(EOC))) return ['At end of combat on your turn, ' + m[1]]; if ((m = l.match(NP2))) return ['Equipped creature has ' + m[1] + " and can't be blocked.", "Equipped creature's name and creature type are the last chosen name and creature type."]; return null; };
    S3.kwText = l => { const q = U.split(l); return q ? q.flatMap(t => k0(t)) : k0(l); }; }
  // ----- names that can't be cast or played (Null Chamber)
  U.ban = (p, card) => { if (!G || !G.rules || !card) return ''; const n = names(card); for (const e of on('u2ban')) if (e.s.names && (e.x.chosenNames || []).some(w => n.includes(String(w).toLowerCase()))) return NM(e) + ': cards named ' + n[0] + ' can’t be cast or played'; return ''; };
  { const f0 = EXP.landWhy; EXP.landWhy = (x, p, zone) => f0(x, p, zone) || (G && G.rules ? U.ban(p, x.card) : ''); }
  // ----- Frankenstein's Monster, Molten Sentry
  A.u2frank = async X => {
    const E = X.s3ent, n = X.x || 0, pl = G.players[X.by], nm = X.c.name; if (!E) return; const l = pl.z.graveyard.filter(x => isCr(x.card) && x.uid !== X.src).map(x => ref(x.uid));
    if (l.length < n) { E.gy = 1; E.gyT = 'exiled'; return; } if (!n) return; const got = l.length === n ? l : await ask.objs(X, X.by, l, n, n, 'exile ' + n + ' creature card' + (n > 1 ? 's' : '') + ' from your graveyard', 'low');
    for (const r of got) { moveInst(r.uid, r.x.owner, 'exile'); const K = ['+1/+1', '+2/+0', '+0/+2'], i = await ask.option(X, X.by, 'which counter does it get for ' + r.x.card.name + '?', K, 0); s3Add(E, K[i] || K[0], 1); } E.ex = [...(E.ex || []), ...got.map(r => r.uid)]; say(X, 'exiles ' + got.map(r => r.x.card.name).join(', ')); };
  const toss = (p, n, nm) => { const w = S3.coin(p); log(nm + ': ' + G.players[p].name + ' flips a coin: ' + (w ? 'heads' : 'tails'), 't'); return n.f[w ? 0 : 1]; };
  A.u2coin = async (X, n) => { if (X.s3ent) X.s3ent.form = toss(X.by, n, X.c.name); };
  { const f0 = S3.form; S3.form = (x, p) => { if (G && G.rules && !x.faceDown && !x.s3e) { const q = S3.entL(x).flatMap(q => q.s.l || []).find(n => n.a === 'u2coin'); if (q) x.s3e = { ctr: {}, kw: [], ab: [], set: {}, form: toss(p, q, String(x.card.name)) }; } return f0(x, p); }; }
  // ----- Equipment that asks something as it becomes attached
  const known = nm => { try { return [...Cards.byId.values()].find(c => !c.band && String(c.name).split(' // ')[0].toLowerCase() === nm.toLowerCase()); } catch (e) { return null; } };
  const askNP = e => S3.later(async () => {
    const h = findInst(e.x.att); if (!h) return; const X = X1(e), own = String(h.x.card.name).split(' // ')[0], ty0 = subsIn(typeOf(h.x)).find(t => subWord(t.toLowerCase())) || 'Human'; let nm = own, ty = ty0;
    if (!G.players[e.p].bot) { for (let i = 0; i < 4; i++) { nm = String(await ask.text(X, e.p, 'choose a creature card name', own) || own).trim(); const c = known(nm); if (!c || isCr(c)) break; toast(nm + ' is not a creature card', 3000); nm = own; } for (let i = 0; i < 4; i++) { ty = String(await ask.text(X, e.p, 'choose a creature type', ty0) || ty0).trim(); if (rx("^[A-Za-z][A-Za-z'-]*$").test(ty) && subWord(ty.toLowerCase())) break; toast(ty + ' is not a creature type', 3000); ty = ty0; } }
    const f = findInst(e.x.uid); if (!f || f.zone !== 'battlefield') return; f.x.chosenName = nm; f.x.chosen = ty[0].toUpperCase() + ty.slice(1); G.seq++; log(NM(e) + ': ' + G.players[e.p].name + ' chooses ' + nm + ' and ' + f.x.chosen, 't'); });
  const askCraft = e => { const l = (e.x.crafted || []).map(u => ref(u)).filter(r => r && r.zone === 'exile' && isCr(r.x.card)); if (!l.length) return; const set = r => { const f = findInst(e.x.uid); if (!f) return; const c = r.x.base || r.x.card; f.x.u2card = { u: r.uid, c: rx(' // ').test(c.name) ? faceCard(c, 0) : c }; G.seq++; log(NM(e) + ': ' + G.players[e.p].name + ' chooses ' + r.x.card.name, 't'); }; const best = l.slice().sort((a, b) => cmcOf(b.x) - cmcOf(a.x))[0]; if (l.length < 2 || G.players[e.p].bot) return set(best); S3.later(async () => { const r = (await ask.objs(X1(e), e.p, l, 1, 1, 'the equipped creature becomes a copy of which card?', 'high'))[0] || best; set(r); }); };
  const everyBF = f => { for (const pl of G.players) for (const x of pl.z.battlefield) f(x); };
  U.look = () => {
    U.colours();
    for (const e of on('u2attin')) { const x = e.x; if (x.att == null) { delete x.u2at; continue; } if (x.u2at === x.att) continue; x.u2at = x.att; (e.s.what === 'np' ? askNP : askCraft)(e); }
    const np = on('u2np').filter(e => e.x.att != null && e.x.chosenName);
    if (np.length || G.u2np) { G.u2np = np.length ? 1 : 0; everyBF(x => { const cur = (Array.isArray(x.be) ? x.be : []).filter(b => b.u2), nw = np.filter(e => e.x.att === x.uid).map(e => ({ t: '', u2: e.x.uid, d: { name: e.x.chosenName, subSet: 'creature', sub: [e.x.chosen] } })); if (JSON.stringify(cur) === JSON.stringify(nw)) return; x.be = [...(Array.isArray(x.be) ? x.be : []).filter(b => !b.u2), ...nw]; if (!x.be.length) delete x.be; bandSync(x); G.seq++; }); }
    const cp = on('u2copyH').filter(e => e.x.att != null && e.x.u2card);
    if (cp.length || G.u2cp) { G.u2cp = cp.length ? 1 : 0; everyBF(x => { const e = x.faceDown ? null : cp.filter(e => e.x.att === x.uid).pop(), k = e ? e.x.uid + ':' + e.x.u2card.u : ''; if ((x.u2cl || '') === k) return; if (!x.u2cl && x.cl) x.u2cl0 = x.cl; if (e) { x.cl = cloneCard(x.base || x.card, e.x.u2card.c, { mods: [], line: 'u2:' + k }, (x.base || x.card).id); x.u2cl = k; log(String((x.base || x.card).name).split(' // ')[0] + ' becomes a copy of ' + e.x.u2card.c.name + ' (' + NM(e) + ')', 't'); } else { if (x.u2cl0) x.cl = x.u2cl0; else delete x.cl; delete x.u2cl; delete x.u2cl0; } bandSync(x); G.seq++; }); }
  };
  { const f0 = S3.look; S3.look = () => { f0(); if (G && G.rules) U.look(); }; }
  // ----- Olag, Ludevic's Hubris
  U.olag = (x, p, n) => {
    const l = S1HeldOf(x).map(u => ref(u)).filter(r => r && r.zone === 'exile' && isCr(r.x.card)), own = x.base || x.card, face = x.card, X = X1({ x, p }); if (!l.length) return;
    const be = r => { const c0 = r.x.base || r.x.card, c = exCard(X, rx(' // ').test(c0.name) ? faceCard(c0, 0) : c0, n.ex, { x }); c.name = face.name; c.type = cloneTypes(front(c), ['legendary']); c.id = 'u2o-' + strHash(JSON.stringify([c0.id, c.type, c.text, c.pt, c.colSet, c.col])); x.cl = cloneCard(face, c, { mods: [], line: 'u2o:' + r.uid }, own.id); bandSync(x); G.seq++; log(face.name + ' becomes a copy of ' + r.x.card.name, 't'); };
    const best = l.slice().sort((a, b) => cmcOf(b.x) - cmcOf(a.x))[0]; be(best); const k = putCounters(x, p, '+1/+1', l.length); if (k) log(face.name + ' gets ' + k + ' +1/+1 counter' + (k > 1 ? 's' : ''), 't');
    if (l.length > 1 && !G.players[p].bot) S3.later(async () => { const r = (await ask.objs(X, p, l, 1, 1, 'it becomes a copy of which card?', 'high'))[0]; const f = findInst(x.uid); if (r && r.uid !== best.uid && f && f.zone === 'battlefield' && f.x.flipped) be(r); }); };
  { const f0 = S3.flip; S3.flip = (x, p) => { f0(x, p); if (!G.rules || x.faceDown || !x.flipped) return; const n = U.selfK(x.card, 'u2olag'); if (n) U.olag(x, p, n); }; }
  // ----- Vesuvan Shapeshifter turned face up
  U.ves = c => (rx('\\benters or is turned face up, you may choose another creature').test(String(c.text || '')) ? trigLines(c).map(l => S2.line(l)).find(n => n && n.u2up) || null : null);
  const vesL = x => everyone('battlefield').filter(r => r.uid !== x.uid && isCreature(r.x) && !r.x.faceDown);
  U.vesAsk = async (x, p) => { const l = vesL(x); if (!l.length || G.players[p].bot) return; const s = await ask.objs(X1({ x: { ...x, card: x.base || x.card }, p }), p, l, 0, 1, 'become a copy of which creature?', 'high'); x.u2ves = s[0] ? s[0].uid : -1; };
  U.vesUp = (x, p) => { const n = U.ves(x.base || x.card); if (!n) return; const u = x.u2ves; delete x.u2ves; delete x.cl; const r = u === -1 ? null : u != null ? ref(u) : vesL(x).filter(r => !(r.p === p && rx('\\bLegendary\\b').test(typeOf(r.x)))).sort((a, b) => cmcOf(b.x) - cmcOf(a.x))[0]; if (!r || r.zone !== 'battlefield') return; const X = X1({ x: { ...x, card: x.base || x.card }, p }); X.s3ent = { ctr: {}, kw: [], ab: [], set: {} }; s3ClDo(X, { ...x, card: x.base || x.card }, n.cl, r); x.cl = X.s3ent.cl; log(String((x.base || x.card).name) + ' becomes a copy of ' + r.x.card.name, 't'); };
  // ----- a colour chosen before the game begins (Clara Oswald, The Prismatic Piper, Faceless One)
  const COLS = ['White', 'Blue', 'Black', 'Red', 'Green'], KEY = { White: 'W', Blue: 'U', Black: 'B', Red: 'R', Green: 'G' }, tint = (c, k) => ({ ...c, id: String(c.id).replace(rx('~c2[WUBRG]$'), '') + '~c2' + k, band: c.band || String(c.id).replace(rx('~c2[WUBRG]$'), ''), colSet: k, ci: k });
  U.colours = () => { if (!G.rules || (G.mull && Object.values(G.mull).includes('ask'))) return; for (const [p, pl] of G.players.entries()) for (const x of pl.z.command) { if (!x.cmdr || x.u2col || pl.lost || !U.selfK(x.card, 'u2col')) continue; const n = {}; for (const z of ['library', 'hand']) for (const y of pl.z[z]) for (const k of colorIdentity(y.card)) n[k] = (n[k] || 0) + 1; const l = COLS.slice().sort((a, b) => (n[KEY[b]] || 0) - (n[KEY[a]] || 0)), set = i => { x.u2col = KEY[l[i] || l[0]]; x.card = tint(x.card, x.u2col); G.seq++; }; set(0); const say1 = () => log(pl.name + ' chooses ' + COLS.find(c => KEY[c] === x.u2col).toLowerCase() + ' for ' + x.card.name, 't'); if (pl.bot) { say1(); continue; } S3.later(async () => { const i = await ask.option(X1({ x, p }), p, 'choose a color before the game begins', l, 0), f = findInst(x.uid); if (f && i) set(i); say1(); }); } };
  { const f0 = EXP.s1deckOK; EXP.s1deckOK = (d, di, c) => { if (f0(d, di, c)) return true; if (!di.cmd.some(k => U.selfK(k, 'u2col'))) return false; const n = {}; for (const e of d.cards) { const k = e.cmdr ? null : Cards.byId.get(e.id); if (k) for (const w of colorIdentity(k)) if (!di.id.has(w)) n[w] = (n[w] || 0) + 1; } const best = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; return [...colorIdentity(c)].filter(w => !di.id.has(w)).every(w => w === best); }; }
  // ----- Gaea's Liege, suspend X
  U.liege = line => { const n = S2.line(line); return !!n && n.k === 'u2liege'; };
  { const f0 = S3.val; S3.val = (X, q) => { if (q.w !== 'u2liege') return f0(X, q); const r = X.src == null ? null : ref(X.src); if (!r) return 0; const s = r.x.atkP != null ? r.x.atkP : r.p; return G.players[s] ? G.players[s].z.battlefield.filter(y => isSub(y, 'Forest')).length : 0; }; }
  U.susX = async (p, mana, c) => { let hi = 0; for (let i = 1; i <= 40 && planPayment(p, parseCost(mana.replace(rx('\\{X\\}'), '{' + i + '}'))); i++) hi = i; if (!hi) { toast(c.name + ': you can’t pay ' + mana + ' with X at least 1', 3200); return 0; } return hi === 1 ? 1 : ask.number(newX({ p, src: null, srcUid: -1, name: c.name, x: 0, tg: [] }, { T: [] }), p, 'suspend it with how many time counters (X)?', 1, hi, hi); };
}


/* u2: batch 4: the rest */
{
  const U = EXP.u2, on = U.on, X1 = U.X, NM = e => String(e.x.card.name).split(' // ')[0], front = c => String(c.type || '').split(' // ')[0], isLandC = c => rx('\\bLand\\b').test(front(c)), nm1 = p => G.players[p].name, now = () => turnKey(), bfOfP = p => G.players[p].z.battlefield.filter(x => !x.emblem);
  // ----- lines that are several in one, or that speak of themselves by a short name
  { const s0 = U.split, L = [
    [rx("^As long as (?:~|this creature) is untapped, noncreature artifacts you control can't be enchanted, they have indestructible, and other players can't gain control of them\\. This effect doesn't remove Auras already attached to those artifacts\\.?$"), () => ['As long as this creature is untapped, noncreature artifacts you control have indestructible.', "As long as this creature is untapped, noncreature artifacts you control can't be enchanted by other Auras.", "As long as this creature is untapped, noncreature artifacts you control can't come under another player's control."]],
    [rx('^~ has each activated ability of the exiled cards used to craft it\\. You may activate each of those abilities only once each turn\\.?$'), () => ['~ has all activated abilities of all cards exiled with it. You may activate each of those abilities only once each turn.']],
    [rx("^(Enchanted creature can't attack or block, and its activated abilities can't be activated)\\. Its controller may exile three cards from their graveyard for that player to ignore this effect until end of turn\\.?$"), m => [m[1] + '.', 'The controller of enchanted creature may exile three cards from their graveyard to ignore this until end of turn.']],
    [rx("^(Enchanted creature can't attack or block, and its activated abilities can't be activated)\\. That creature's controller may sacrifice a permanent of their choice for that player to ignore this effect until end of turn\\.?$"), m => [m[1] + '.', 'The controller of enchanted creature may sacrifice a permanent to ignore this until end of turn.']],
    [rx('^Enchanted creature has ["“]If this creature would untap during your untap step, remove a \\+1/\\+1 counter from it instead\\. If you do, untap it\\.?["”]\\.?$'), () => ['Enchanted creature untaps during its untap step only if a +1/+1 counter is removed from it.']],
    [rx("^All Slivers have [\"“]If this permanent would be put into a graveyard, you may put it on top of its owner's library instead\\.?[\"”]\\.?$"), () => ["Slivers that would be put into a graveyard may go on top of their owners' libraries instead."]],
    [rx("^Whenever you activate an ability that isn't a mana ability, copy it\\. You may choose new targets for the copy\\.?$"), () => ["Whenever you activate an ability that isn't a mana ability, copy the activated ability."]],
    [rx('^Whenever one or more other nontoken permanents with a name originally printed in the Arabian Nights expansion are on the battlefield, their controllers sacrifice them\\.?$'), () => ['Nontoken permanents with a name from Arabian Nights are sacrificed by their controllers.']],
  ]; U.split = l => { for (const [re, f] of L) { const m = l.match(re); if (m) return f(m); } return s0(l); }; }
  // the modes stand below the last of two abilities that share them (Orzhov Pontiff)
  { const M = new WeakMap(), A1 = rx('\\bchoose (?:one|two|three|one or both|one or more) —$'), B1 = rx('^When the creature (?:it|this card) haunts dies, choose [a-z ]+ — (•.+)$'); U.haunt = l => { let r = M.get(l); if (r) return r; const h = l.map(q => q.match(B1)).find(Boolean); r = h ? l.map(q => (A1.test(q) ? q + ' ' + h[1] : q)) : l; M.set(l, r); return r; }; }
  // ----- what can't be cast or played now
  const ARAB = new Set("abu ja'far|aladdin|aladdin's lamp|aladdin's ring|ali baba|ali from cairo|army of allah|bazaar of baghdad|bird maiden|bottle of suleiman|brass man|camel|city in a bottle|city of brass|cuombajj witches|cyclone|dancing scimitar|dandan|desert|desert nomads|desert twister|diamond valley|drop of honey|ebony horse|el-hajjaj|elephant graveyard|erg raiders|erhnam djinn|eye for an eye|fishliver oil|flying carpet|flying men|ghazban ogre|giant tortoise|guardian beast|hasran ogress|hurr jackal|ifh-biff efreet|island fish jasconius|island of wak-wak|jandor's ring|jandor's saddlebags|jeweled bird|jihad|junun efreet|juzam djinn|khabal ghoul|king suleiman|kird ape|library of alexandria|magnetic mountain|merchant ship|metamorphosis|mijae djinn|moorish cavalry|nafs asp|oasis|old man of the sea|oubliette|piety|pyramids|repentant blacksmith|ring of ma'ruf|rukh egg|sandals of abdallah|sandstorm|serendib djinn|serendib efreet|shahrazad|sindbad|singing tree|sorceress queen|stone-throwing devils|unstable mutation|war elephant|wyluli wolf|ydwen efreet".split('|'));
  const plain = s => [...String(s || '').normalize('NFD')].filter(c => c.charCodeAt(0) < 768 || c.charCodeAt(0) > 879).join('').replace(rx('[’‘]', 'g'), "'").toLowerCase(), arab = c => plain(c.name).split(' // ').some(n => ARAB.has(n));
  const most = p => { const n = bfOfP(p).length; return G.players.every((pl, i) => i === p || pl.lost || bfOfP(i).length < n); };
  U.damp = (p, card) => on('u2ban').find(e => e.s.damp && rx('\\b(?:Land|Artifact|Creature|Enchantment)\\b').test(front(card)) && most(p) && (e.x.u2ig || {})[p] !== now());
  { const b0 = U.ban; U.ban = (p, card) => { const w = b0(p, card); if (w || !G || !G.rules || !card) return w; const l = on('u2ban'); if (!l.length) return ''; const c = l.find(e => e.s.arab); if (c && arab(card)) return NM(c) + ': cards from Arabian Nights can’t be cast or played'; const d = U.damp(p, card); return d ? NM(d) + ': ' + nm1(p) + ' controls the most permanents, so lands, artifacts, creatures and enchantments can’t be played (sacrifice a permanent to ignore it this turn)' : ''; }; }
  // paying to ignore something until end of turn: the permanent e (its line e.s), for the player p
  U.igLabel = e => (e.s.gy ? 'Exile ' + e.s.gy + ' cards from your graveyard' : 'Sacrifice a permanent') + ': ignore ' + NM(e) + ' until end of turn';
  U.igCan = (e, p) => (e.x.u2ig || {})[p] !== now() && (e.s.gy ? G.players[p].z.graveyard.length >= e.s.gy : bfOfP(p).length > 0);
  U.ignore = async (e, p) => {
    if (!U.igCan(e, p)) return false; const X = X1({ x: e.x, p }); X.by = p;
    if (e.s.gy) { const l = G.players[p].z.graveyard.map(x => ref(x.uid)), got = await ask.objs(X, p, l, e.s.gy, e.s.gy, 'exile ' + e.s.gy + ' cards from your graveyard', 'low'); if (got.length < e.s.gy) return false; for (const r of got) moveInst(r.uid, r.x.owner, 'exile'); log(nm1(p) + ' exiles ' + got.map(r => r.x.card.name).join(', ') + ': ' + NM(e) + ' is ignored until end of turn', 't'); }
    else { const got = await ask.objs(X, p, bfOfP(p).map(x => ref(x.uid)), 1, 1, 'sacrifice which permanent?', 'low'); if (!got.length) return false; log(nm1(p) + ' sacrifices ' + got[0].x.card.name + ': ' + NM(e) + ' is ignored until end of turn', 't'); watchSac(got[0].x, p); toGrave(got[0].x); }
    e.x.u2ig = { ...(e.x.u2ig || {}), [p]: now() }; G.seq++; return true; };
  U.askDamp = async (p, card) => { const e = U.damp(p, card); if (!e || G.players[p].bot || !U.igCan(e, p)) return; if (await ask.yes(X1({ x: e.x, p }), p, 'sacrifice a permanent to ignore ' + NM(e) + ' until end of turn?', false)) await U.ignore(e, p); };
  U.ignored = (y, p) => !!(y && y.u2ig && y.u2ig[p] === now());
  const igList = () => [...on('u2ign'), ...on('u2ban').filter(e => e.s.damp)];
  // an emblem that says this is carried out by the page already (EXP.e1ActDone)
  A.u2cpa = async X => { const s = ref(X.src); if ((s && s.x.emblem) || X.c.spell == null) return; await doit(X, { a: 'copy', o: { q: 'e3u', u: X.c.spell }, n: 1 }); };
  // City in a Bottle
  A.u2arab = async X => { const l = everyone('battlefield').filter(r => r.uid !== X.src && !r.x.token && !r.x.faceDown && !r.x.emblem && arab(r.x.card)); if (!l.length) return; say(X, 'sacrificed: ' + l.map(r => r.x.card.name).join(', ')); S3.atOnce(() => { for (const r of l) { watchSac(r.x, r.p); toGrave(r.x); } }); };
  { const k0 = U.look; U.look = () => { k0(); for (const e of on('u2city')) { if (!everyone('battlefield').some(r => r.uid !== e.x.uid && !r.x.token && !r.x.faceDown && !r.x.emblem && arab(r.x.card))) continue; if (e.x.u2st != null && ((findInst(e.x.u2st) || {}).zone === 'stack' || resolving)) continue; const a = pushAbility(e.x, e.p, 'Their controllers sacrifice the permanents with a name from Arabian Nights.', { ctx: {}, kind: 'trig' }); if (a) e.x.u2st = a.uid; } }; }
  // ----- targets, control
  const wallF = sp => { if (!sp) return false; const f = sp.f || (sp.ox && sp.ox.f) || (sp.ox && sp.ox.h ? sp.ox : null); if (f) return !!(f.h && f.h.alts && f.h.alts.length && f.h.alts.every(a => a.some(q => q.k === 'sub' && rx('^walls?$').test(q.v)))); return !!(sp.groups && sp.groups.length && sp.groups.every(g => g.includes('sub:wall'))); };
  U.tgWall = (l, sp) => (on('u2wall').length && wallF(sp) ? l.filter(t => { const f = t.uid != null ? findInst(t.uid) : null; return !(f && f.zone === 'battlefield' && !f.x.faceDown && U.self(f.x, 'u2wall').length); }) : l);
  U.noCtl = (x, p, to) => { if (p === to || !G || !G.rules) return ''; const e = on('u2noCtl').find(e => e.p === p && fit(X1(e), e.s.f, { uid: x.uid, x, p, zone: 'battlefield' })); return e ? NM(e) : ''; };
  // ----- discards that go on top of the library, permanents that go there; each can be switched off in the card's menu
  { const g0 = S3.gone; S3.gone = (x, p, zone) => {
    const no = zone === 'battlefield' && x.u2gy, st = S3.st; let r; if (no) S3.st = k => st(k).filter(e => !e.s.u2may); try { r = g0(x, p, zone); } finally { S3.st = st; } if (r || zone !== 'hand' || x.token) return r;
    const c = S3.ctl(); if (c == null || c === x.owner) return r; const e = on('u2neph').find(e => e.p === x.owner && !e.x.u2gy); return e ? { e: { x: e.x, p: e.p, zone: 'battlefield', s: { to: 'library', pos: 'top' }, line: e.line }, to: 'library', pos: 'top', pw: 0 } : r; }; }
  // ----- draws
  A.u2zur = async X => {
    const p = X.thatP, pl = G.players[p]; if (p == null || pl.lost) return; const c = pl.z.library[0]; if (!c) return s3RawDraw(p); say(X, pl.name + ' reveals ' + c.card.name);
    for (const q of inOrder(G.players.map((_, i) => i).filter(i => i !== p && alive(i)))) { const o = G.players[q]; if (o.life < 2 || !(await ask.yes(X, q, 'pay 2 life so that ' + c.card.name + ' goes to the graveyard of ' + pl.name + '?', o.life > 20 && !isLandC(c.card) && cmcOf(c) >= 4))) continue; U.payLife(o, 2); say(X, o.name + ' pays 2 life'); if (pl.z.library[0] === c) moveInst(c.uid, c.owner, 'graveyard'); return; }
    await s3Draw1(p); };
  const less2 = m => { let k = 2; const r = String(m || '').split(' // ')[0].replace(rx('\\{(\\d+)\\}', 'g'), (q, n) => { const t = Math.min(k, +n); k -= t; return +n - t > 0 ? '{' + (+n - t) + '}' : ''; }); return r || '{0}'; };
  U.drew = (p, uid) => { const e = on('u2kef').find(e => e.p === p); if (!e || G.players[p].u2k1 === now()) return; G.players[p].u2k1 = now(); S3.later(async () => { const f = findInst(uid); if (!f || f.zone !== 'hand') return; const sp = rx('\\b(?:Instant|Sorcery)\\b').test(front(f.x.card)); if (!(await ask.yes(X1(e), p, 'reveal ' + f.x.card.name + ', the first card drawn this turn?', sp))) return; log(NM(e) + ': ' + nm1(p) + ' reveals ' + f.x.card.name, 't'); const h = findInst(e.x.uid); if (!sp || !h || h.zone !== 'battlefield') return; h.x.u2kf = [...(h.x.u2kf || []), uid]; pushAbility(h.x, p, 'Copy the revealed card and you may cast the copy for {2} less.', { ctx: {}, kind: 'trig' }); }); };
  A.u2kef = async X => { const s = ref(X.src), l = (s && s.x.u2kf) || [], u = l[0], f = u != null && findInst(u); if (s) s.x.u2kf = l.slice(1); X.did = false; if (!f) return; const c = f.x.base || f.x.card, p = X.by, cost = less2(c.mana); if (!(await ask.yes(X, p, 'cast a copy of ' + c.name + ' for ' + cost + '?', true))) return; const y = inst(c, p, false); y.copy = true; y.casting = true; G.players[p].z.hand.push(y); G.seq++; try { await playCard(findInst(y.uid), { alt: cost, now: true, kw: 'a copy, for {2} less' }); } finally { delete y.casting; const g = findInst(y.uid); if (g && g.zone === 'hand') G.players[p].z.hand.splice(G.players[p].z.hand.indexOf(y), 1); else if (g) { y.token = true; y.castFrom = 'copy'; X.did = true; } } };
  // ----- casting while searching
  U.wurm = async p => { if (!G.rules) return; const l = G.players[p].z.library.filter(x => U.selfK(x.card, 'u2pang')); for (const x of l) { const cost = String(x.card.mana || '').split(' // ')[0]; if (castLock(p, x.card, 'library') || !planPayment(p, castCost(x.card, p, 'library', cost))) continue; if (!(await ask.yes(newX({ p, src: null, srcUid: -1, name: x.card.name, x: 0, tg: [] }, { T: [] }), p, 'cast it from your library while you search (' + cost + ')?', true))) continue; await playCard(findInst(x.uid), { alt: cost, now: true, kw: 'while searching the library' }); } };
  { const s0 = A.search; A.search = async (X, n) => { if (n.z.includes('library') && seatsOf(X, n.w).includes(X.by)) await U.wurm(X.by); return s0(X, n); }; }
  U.powder = p => (G && G.players[p] ? G.players[p].z.hand.find(x => U.selfK(x.card, 'u2pow')) || null : null);
  // ----- counters, life
  // the counters of a modular creature: the page adds one for each Zabaz while they are put (U.modu)
  U.modu = false; U.moduN = (x, p) => (U.modu && isCreature(x) ? on('u2modu').filter(e => e.p === p).length : 0);
  { const c0 = A.e2ctrs; A.e2ctrs = async (X, n) => { const s = srcObj(X); if (n.k !== '+1/+1' || !n.from || n.from.q !== 'self' || !on('u2modu').length || !rx('\\bmodular\\b').test(String((s.card || {}).text || ''))) return c0(X, n); U.modu = true; try { return await c0(X, n); } finally { U.modu = false; } }; }
  U.payLife = (pl, n) => { n = +n || 0; if (n > 0 && G && G.rules) { const p = G.players.indexOf(pl), e = on('u2ash').find(e => e.p === p); if (e && pl.z.library.length >= n) { const l = pl.z.library.slice(0, n); for (const x of l) moveInst(x.uid, x.owner, 'exile'); log(NM(e) + ': instead of paying ' + n + ' life ' + pl.name + ' exiles the top ' + (n === 1 ? 'card' : n + ' cards') + ' of their library (' + l.map(x => x.card.name).join(', ') + ')', 't'); return false; } } pl.life -= n; return true; };
  A.u2radi = async X => { const p = X.by, pl = G.players[p], n = +pl.rad || 0; if (!(n > 0) || pl.lost) return; const l = pl.z.library.slice(0, n); millCards(p, n, 'Radiation'); const k = Math.min(n, l.filter(x => (findInst(x.uid) || {}).zone !== 'library' && !isLandC(x.base || x.card)).length); if (!k) return; const e = on('u2rad').find(e => e.p === p); if (e) { pl.life += k; say(X, pl.name + ' gains ' + k + ' life (' + NM(e) + ')'); } else { pl.life -= k; say(X, pl.name + ' loses ' + k + ' life'); } pl.rad = Math.max(0, n - k); say(X, pl.name + ' has ' + pl.rad + ' rad counter' + (pl.rad === 1 ? '' : 's') + ' left'); };
  U.radText = 'Mill a card for each of your rad counters; for each nonland card milled this way, you lose 1 life and a rad counter.';
  U.surv = async (p, n) => { if (!(n > 0)) return n; for (const e of on('u2sur')) if (e.p === p && await ask.yes(X1(e), p, 'look at two additional cards while you surveil?', true)) n += 2; return n; };
  // ----- a land too many
  { const f0 = S3.enter; S3.enter = (x, p) => { const r = f0(x, p); if (!G || !G.rules || x.faceDown || !isLandC(x.card)) return r; const lands = i => G.players[i].z.battlefield.filter(y => y.uid !== x.uid && !y.faceDown && rx('\\bLand\\b').test(typeOf(y))).length; for (const e of on('u2leq')) if (opponentsOf(e.p).includes(p) && lands(p) >= lands(e.p)) S3.later(async () => { const l = G.players[p].z.battlefield.filter(y => !y.faceDown && rx('\\bLand\\b').test(typeOf(y))).map(y => ref(y.uid)); if (!l.length) return; const X = X1({ x: e.x, p }); const got = (await ask.objs(X, p, l, 1, 1, 'sacrifice which land?', 'low'))[0] || l[0]; log(NM(e) + ': ' + nm1(p) + ' sacrifices ' + got.x.card.name, 't'); watchSac(got.x, p); toGrave(got.x); }); return r; }; }
  // ----- untapping only by losing a counter
  U.leech = (x, p) => { const e = on('u2leech').find(e => e.x.att === x.uid); if (!e || x.faceDown || lostAll(x)) return ''; const k = (x.counters || {})['+1/+1'] || 0; if (!(k > 0)) return NM(e); if (k > 1) x.counters['+1/+1'] = k - 1; else delete x.counters['+1/+1']; G.seq++; log(x.card.name + ': a +1/+1 counter is removed so that it untaps (' + NM(e) + ')', 't'); return ''; };
  // ----- "Counter target spell if it would destroy a land you control."
  const wouldLand = (r, p) => { const x = r.x, isL = y => !y.faceDown && rx('\\bLand\\b').test(typeOf(y)) && !kws(y, p).has('indestructible'), txt = String(x.card.text || '').toLowerCase(); if (!rx('\\bdestroy').test(txt)) return false; const tg = (x.tg || []).flat().filter(t => t && t.uid != null).map(t => findInst(t.uid)).filter(f => f && f.zone === 'battlefield' && f.p === p && isL(f.x)); if (tg.length && rx("\\bdestroy (?:up to [a-z]+ |x |one or more |any number of |two |three |four )?(?:other )?target|\\bdestroy (?:it|them|that|those)\\b").test(txt)) return true; for (const m of txt.matchAll(rx('\\bdestroy (?:all|each) ([^.]+?)(?= and all |[.,]|$)', 'g'))) { const f = FILT(m[1].replace(rx(' (?:they|that player|its controller).*$'), '')); if (f && G.players[p].z.battlefield.some(y => isL(y) && fit(X1({ x, p: r.p }), { ...f, z: 'battlefield' }, { uid: y.uid, x: y, p, zone: 'battlefield' }))) return true; } return false; };
  A.u2equi = async (X, n) => { X.did = false; for (const r of refsOf(X, n.o)) if (r.zone === 'stack' && !r.x.abil) { if (!wouldLand(r, X.by)) { say(X, r.x.card.name + ' would not destroy a land of ' + nm1(X.by)); continue; } await doit(X, { a: 'counter', o: { q: 'e3u', u: r.uid } }); } };
  // ----- dice
  const bPT = x => { const m = String(bandCardNow(x).pt || '').split('/'); return [parseInt(m[0], 10) || 0, parseInt(m[1], 10) || 0]; }, onB = x => (findInst(x.uid) || {}).zone === 'battlefield';
  U.dice = async (p, r, d) => {
    if (!G || !G.rules || !on('u2die').some(e => e.p === p)) return r; r = r.slice(); const bot = G.players[p].bot, X = e => X1({ x: e.x, p }), show = () => r.join(', '), mine = k => on('u2die').filter(e => e.p === p && e.s[k]);
    for (const e of mine('re')) { if (e.x.u2dT === now() || !planPayment(p, parseCost('{1}'))) continue; const low = r.map((v, i) => i).filter(i => r[i] <= d / 3); if (bot && !low.length) continue; let l = []; if (bot) l = low; else for (;;) { const o = r.map((v, i) => i).filter(i => !l.includes(i)); if (!o.length) break; const k = await ask.option(X(e), p, nm1(p) + ' rolled ' + show() + ' (d' + d + '). ' + (l.length ? 'Reroll another one as well?' : 'Pay {1} to reroll one or more of them?'), ['No' + (l.length ? ', that is all' : ''), ...o.map(i => 'Reroll the ' + r[i])], 0); if (!k) break; l.push(o[k - 1]); } if (!l.length) continue; const Y = X(e); Y.by = p; await doit(Y, { a: 'pay', mana: '{1}' }); if (!Y.did) continue; e.x.u2dT = now(); for (const i of l) { const v = 1 + Math.floor(Math.random() * d); log(NM(e) + ': the ' + r[i] + ' is rolled again: ' + v, 't'); r[i] = v; } }
    if (+d === 6) for (const e of mine('ex')) { if (bot || !onB(e.x)) continue; const [a, b] = bPT(e.x), o = r.flatMap((v, i) => [[i, 0, 'the ' + v + ' and its base power ' + a], [i, 1, 'the ' + v + ' and its base toughness ' + b]]), k = await ask.option(X(e), p, nm1(p) + ' rolled ' + show() + '. Exchange a result with its base power or toughness?', ['No', ...o.map(q => 'Exchange ' + q[2])], 0); if (!k) continue; const [i, j] = o[k - 1], n = [a, b], v = r[i]; r[i] = n[j]; n[j] = v; e.x.be = [...(Array.isArray(e.x.be) ? e.x.be : []).filter(q => !q.u2d), { t: '', u2d: 1, d: { pt: n.join('/') } }]; bandSync(e.x); G.seq++; log(NM(e) + ': the result is now ' + r[i] + ', and its base power and toughness are ' + n.join('/'), 't'); }
    for (const e of [...mine('ctr'), ...mine('life')]) for (let i = 0; i < r.length; i++) {
      const ok = e.s.ctr ? ((e.x.counters || {})['+1/+1'] || 0) > 0 && onB(e.x) : e.x.u2dT !== now() && G.players[p].life >= 1; if (!ok) break; let k = 0; if (bot) k = e.s.life && +d === 6 && r[i] === 5 ? 1 : 0; else k = await ask.option(X(e), p, nm1(p) + ' rolled ' + (r.length > 1 ? show() + '. The ' + r[i] : 'a ' + r[i]) + ' (d' + d + '): ' + (e.s.ctr ? 'remove a +1/+1 counter' : 'pay 1 life') + ' to change it?', ['Leave it', 'Make it ' + (r[i] + 1), 'Make it ' + (r[i] - 1)], 0); if (!k) continue;
      if (e.s.ctr) { const c = e.x.counters; if (c['+1/+1'] > 1) c['+1/+1']--; else delete c['+1/+1']; G.seq++; } else { U.payLife(G.players[p], 1); e.x.u2dT = now(); } r[i] += k === 1 ? 1 : -1; log(NM(e) + ': the result is ' + r[i] + ' instead', 't'); }
    return r; };
  // ----- results stored on a creature (Centaur of Attention)
  A.u2store = async X => { const r = await U.dice(X.by, S3.roll(X.by, 5, 6), 6), s = ref(X.src); for (const v of r) noteRoll(X.by, v); oxRolled(X.by, r, 6); say(X, nm1(X.by) + ' rolls ' + r.join(', ')); if (s && s.zone === 'battlefield') { s.x.u2sto = r; G.seq++; } };
  A.u2rest = async X => { const s = ref(X.src); X.did = false; if (!s || s.zone !== 'battlefield' || !(s.x.u2sto || []).length) return; const r = s.x.u2sto, best = () => { const n = {}; for (const v of r) n[v] = (n[v] || 0) + 1; return +Object.keys(n).sort((a, b) => n[b] - n[a])[0]; }; let l = []; if (G.players[X.by].bot) l = r.map((v, i) => i).filter(i => r[i] !== best()); else for (;;) { const o = r.map((v, i) => i).filter(i => !l.includes(i)); if (!o.length) break; const k = await ask.option(X, X.by, 'stored results: ' + r.join(', ') + '. Reroll ' + (l.length ? 'another one as well?' : 'which one?'), ['No' + (l.length ? ', that is all' : 'ne'), ...o.map(i => 'Reroll the ' + r[i])], 0); if (!k) break; l.push(o[k - 1]); } if (!l.length) return; const nw = await U.dice(X.by, S3.roll(X.by, l.length, 6), 6); for (const v of nw) noteRoll(X.by, v); oxRolled(X.by, nw, 6); s.x.u2sto = r.map((v, i) => (l.includes(i) ? nw[l.indexOf(i)] : v)); G.seq++; X.did = true; say(X, 'stored results: ' + s.x.u2sto.join(', ')); };
  { const v0 = S3.val; S3.val = (X, q) => { if (q.w !== 'u2sto') return v0(X, q); const r = X.src == null ? null : ref(X.src), n = {}; for (const v of (r && r.x.u2sto) || []) n[v] = (n[v] || 0) + 1; return Math.max(0, ...Object.values(n)); }; }
  // ----- the card's menu
  U.items = (f, me) => { const { x, zone, p } = f, out = []; if (!G || !G.rules || me == null || !G.players[me] || !canControl(me)) return out;
    if (zone === 'battlefield') { igList().forEach(e => { if (e.x.uid !== x.uid && !(e.s.k === 'u2ign' && e.x.att === x.uid)) return; const h = e.s.k === 'u2ign' ? findInst(e.x.att) : null, q = h ? h.p : me; if (q !== me || !hasPrio(me)) return; out.push(U.igCan(e, me) ? [U.igLabel(e), 'x:u2ig:' + e.x.uid] : (e.x.u2ig || {})[me] === now() ? [NM(e) + ' is ignored until end of turn', 'x:none'] : [U.igLabel(e) + ' (not possible now)', 'x:none']); });
      if (p === me && on('u2neph').some(e => e.x.uid === x.uid)) out.push([x.u2gy ? '☐ Cards an opponent makes you discard go to the graveyard: put them on top of your library' : '☑ Cards an opponent makes you discard go on top of your library: let them go to the graveyard', 'x:u2gy']);
      if (p === me && isSub(x, 'Sliver') && S3.st('gone').some(e => e.s.u2may)) out.push([x.u2gy ? '☐ Goes to the graveyard when it would: put it on top of the library' : '☑ Goes on top of the library instead of to the graveyard: let it go to the graveyard', 'x:u2gy']); }
    if (zone === 'hand' && p === me && U.selfK(x.card, 'u2disc')) out.push(hasPrio(me) ? ['Discard it (any time you could cast an instant)', 'x:u2dis'] : ['It can be discarded when you have priority', 'x:none']);
    return out; };
  U.act = async (a, f, me) => { const x = f.x; if (a === 'x:u2gy') { if (x.u2gy) delete x.u2gy; else x.u2gy = true; return; } if (a === 'x:u2dis') { if (!hasPrio(f.p)) return; log(nm1(f.p) + ' discards ' + x.card.name, 't'); moveInst(x.uid, f.p, 'graveyard'); return; } if (a.startsWith('x:u2ig:')) { const e = igList().find(e => e.x.uid === +a.slice(7)); if (e) await U.ignore(e, me); } };
}
