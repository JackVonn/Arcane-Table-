  /* ====================== e1: spells and casting, carried out ====================== */
  // What is known of how a spell (on the stack) or a permanent (that was one) was cast. X.c.e1: kept with an ability, for when its source is gone already.
  const e1Of = r => (r.zone === 'stack' ? { cf: r.x.cf || {}, kicked: r.x.kicked, from: r.x.castFrom, x: r.x.xv || 0, spent: r.x.spent, cast: !r.x.copy } : { cf: r.x.wasCf || {}, kicked: r.x.kickN || r.x.wasKicked, from: r.x.wasCast, x: r.x.wasX || 0, spent: r.x.wasCf ? r.x.wasCf.spentN : null, cast: !!r.x.wasCast, ent: r.x.e1from });
  function e1info(X, w) {
    if (w === 'act') return { cf: (X.c || {}).e1act || {}, spent: ((X.c || {}).e1act || {}).spentN || 0, cast: false };
    const c = X.c || {}, kept = c.e1 ? { cf: c.e1.cf || {}, kicked: c.e1.kicked, from: c.e1.from, x: c.e1.x || 0, spent: (c.e1.cf || {}).spentN, cast: !!c.e1.from, ent: c.e1.ent } : null;
    if (c.e1now && w !== 'it') return c.e1now;
    if (w === 'it') { const u = X.it.length ? X.it[0] : X.those[0]; if (u != null && u !== X.src) { const r = ref(u); return r ? e1Of(r) : null; } }
    const r = c.src ? ref(c.src.uid) : ref(X.src);
    if (r && r.zone === 'stack' && !r.x.abil) return e1Of(r);
    if (r && r.zone === 'battlefield') return e1Of(r);
    return kept || (c.cf ? { cf: c.cf, kicked: c.kicked, from: c.src && c.src.castFrom, x: c.x || 0, spent: c.spent, cast: true } : null);
  }
  const E1ALT = { surge: 'surge', sneak: 'sneak', prowl: 'prowl', spectacle: 'spectacle', freerunning: 'freerunning', warp: 'warp', 'web-slinging': 'web', evoke: 'evoke', dash: 'dash', blitz: 'blitz', overload: 'overload', impending: 'impending', awaken: 'awaken', mutate: 'mutate' };
  const e1Syms = s => (String(s).match(rx('[WUBRGCS](?=\\})', '')) ? [...String(s).matchAll(rx('\\{([WUBRGCS])\\}', 'g'))].map(m => m[1]) : []);
  const e1Spn = (I, v) => { const n = I.cf.colN || {}; if (v === 'same') return Math.max(0, ...['W', 'U', 'B', 'R', 'G', 'C'].map(k => +n[k] || 0)); return v === 'S' ? +(I.cf.srcN || {}).snow || 0 : +n[v] || 0; };
  const e1Sp = (I, v) => { const need = {}; for (const ch of e1Syms(v)) need[ch] = (need[ch] || 0) + 1; const k = Object.keys(need); return k.length ? Math.min(...k.map(ch => Math.floor(e1Spn(I, ch) / need[ch]))) : 0; };
  function e1cond(X, c) {
    if (E1C2[c.k]) return E1C2[c.k](X, c);
    if (c.k === 'ch') return !!e1Choice(X, c);
    if (c.k === 'first' || c.k === 'named') { const l = (G.players[X.me].e1cast || {}), n = X.c.src && X.c.src.card ? String(X.c.src.card.name).split(' // ')[0] : X.c.name; const inPlay = X.c.src && ref(X.c.src.uid) && ref(X.c.src.uid).zone === 'stack' && !X.c.src.copy && !(X.c.e1now); return c.k === 'first' ? (l.n || 0) <= (inPlay ? 1 : 0) : ((l.by || {})[n] || 0) > (inPlay ? 1 : 0); }
    if (c.k === 'defme') { const u = X.it.length ? X.it[0] : X.those[0], r = u != null ? ref(u) : null, s = u != null ? X.snap[u] : null; return (r && r.zone === 'battlefield' ? r.x.atkP : s && s.atk) === X.me; }
    if (c.k === 'playedZ') { const e = G.e1cz; return !!(e && e.t === turnKey() && e.p[X.me] && (e.p[X.me].cast || e.p[X.me].land)); }
    if (c.k === 'allcol') { const r = X.c.spell != null ? ref(X.c.spell) : ref(X.it[0]); return !!r && colorsOf(r.x.card).size >= 5; }
    if (c.k === 'onmine') { const s = ref(X.src), h = s && s.x.att != null ? ref(s.x.att) : null; return !!h && h.p === X.me && isCreature(h.x); }
    const I = e1info(X, c.w); if (!I) return false;
    switch (c.k) {
      case 'cast': return I.cast;
      case 'kw': return I.cf.kw === c.v || (E1ALT[c.v] ? I.cf.alt === E1ALT[c.v] : false) || (c.v === 'escape' && !!I.cf.escaped) || (c.v === 'bestow' && !!(X.c.src && X.c.src.view === 'bestow')) || (c.v === 'flashback' && I.from === 'graveyard' && !!I.cf.fbk);
      case 'team': return !!I.cf.team;
      case 'own': return I.cf.alt === 'own';
      case 'add': return !!I.kicked; case 'gift': return I.cf.gift != null; case 'timesN': return (+I.cf.e1n || 0) >= c.n; case 'kickN': return (I.kicked === true ? 1 : +I.kicked || 0) >= c.n;
      case 'from': return I.cast !== false && (c.not && c.cast ? !!I.from && I.from !== c.v : I.from === c.v) !== !!(c.not && c.cast);
      case 'flyin': { const e = G.e1fly; return !!e && e.t === turnKey() && e.l.some(q => q.p === X.me && q.u !== X.src); }
      case 'names': return c.v.every(w => { const e = G.players[X.me].e1castT; return !!e && e.t === turnKey() && e.l.includes(w); });
      case 'loyT': return G.players[X.me].e1loy === turnKey();
      case 'castmv': { const by = G.casts && G.casts.key === turnKey() ? G.casts.by[X.me] || [] : []; return by.some(e => +(String(e).split('|')[1]) >= c.n); }
      case 'entcast': { const o = ref(c.w === 'it' && X.it.length ? X.it[0] : X.src); return (I.from === c.v || I.ent === c.v) && (!o || !!c.any || o.x.owner === X.me); }
      case 'sp': return e1Sp(I, c.v) > 0;
      case 'spn': return e1Spn(I, c.v) >= c.n;
      case 'src': return (+(I.cf.srcN || {})[c.v] || 0) >= (c.n || 1);
      case 'nocol': return !(I.cf.cols || []).length;
      case 'ncols': return (I.cf.cols || []).length === c.n;
    }
    return false;
  }
  function e1num(X, q) {
    if (q.k === 'if') return num(X, cond(X, q.c) ? q.a : q.b);
    if (q.k === 'castN') { const p = q.who === 'me' ? X.me : X.thatP != null ? X.thatP : X.me, by = G.casts && G.casts.key === turnKey() ? G.casts.by[p] || [] : [], f = FILT(q.v); return by.filter(e => { const [t, c] = String(e).split('|'); return fit(X, { h: f.h, mods: f.mods }, { uid: -7, x: { uid: -7, card: { id: 'e1', name: '', type: t, colSet: c || '', mana: '', cmc: 0, text: '' }, counters: {}, owner: p }, p, zone: 'hand' }); }).length; }
    if (q.k === 'castZ') { const e = G.e1cz; return e && e.t === turnKey() ? +(e.p[X.me] || {}).cast || 0 : 0; }
    if (q.k === 'atkP') return new Set(G.players[X.me].z.battlefield.filter(x => x.atkP != null).map(x => x.atkP)).size;
    if (q.k === 'dmv') return new Set(pool(X, q.f, 'battlefield').map(r => cmcOf(r.x))).size;
    if (q.k === 'spcol') { const s = X.c.spell != null ? ref(X.c.spell) : ref(X.it[0]); return s ? colorsOf(s.x.card).size : 0; }
    if (q.k === 'hitopp') return opponentsOf(X.me).filter(p => e1WasHit(p)).length;
    if (q.k === 'times') { const y = X.c.src && X.c.src.e1Paid; return (y && y.times && y.times[q.v]) || 0; }
    if (q.k === 'sacpw') return (X.tags.sacrificed || []).reduce((a, u) => a + Math.max(0, (X.snap[u] || {}).pw || 0), 0);
    if (q.k === 'cmdmv') return e1cmdMV(X.me);
    if (q.k === 'isb') { const s = X.c.spell != null ? ref(X.c.spell) : null, by = G.casts && G.casts.key === turnKey() ? G.casts.by[X.me] || [] : [], i = s && s.x.e1idx != null ? s.x.e1idx : by.length - 1; return by.slice(0, Math.max(0, i)).filter(e => rx('\\b(?:Instant|Sorcery)\\b').test(String(e).split('|')[0])).length; }
    const I = e1info(X, q.w); if (!I) return 0;
    switch (q.k) {
      case 'cols': return (I.cf.cols || []).length; case 'gpc': return +I.cf.gpc || 0;
      case 'spent': return I.spent != null ? +I.spent || 0 : 0;
      case 'sp': return e1Sp(I, q.v);
      case 'src': return +(I.cf.srcN || {})[q.v] || 0;
      case 'kick': return I.kicked === true ? 1 : +I.kicked || 0;
    }
    return 0;
  }
  const e1Choice = (X, c) => false;
  // Is this target left out, because of how the spell is being cast? (asked by chooseTargets) paid: { kicked, bargained, gift, cf, from } of a spell being cast; .ab = the ability whose targets are chosen
  EXP.e1Skip = (sp, p, src, paid) => {
    const P = paid || {}, a = P.ab, now = a ? null : { cf: P.cf || (src && src.cf) || {}, kicked: P.kickN || (src && typeof src.kicked === 'number' && src.kicked) || P.kicked, from: P.from || (src && src.castFrom), x: P.x || 0, cast: true };
    const X = newX({ p, src: src || null, srcUid: a ? a.src : src ? src.uid : null, name: '', x: P.x || 0, kicked: P.kicked, ...(now ? { e1now: now } : {}), ...(a && a.cfs ? { e1: a.cfs } : {}) }, { T: [] });
    const ev = c => (c.c === 'and' ? c.l.every(ev) : c.c === 'or' ? c.l.some(ev) : c.c === 'is' ? (c.not ? 1 : 0) !== (P[c.t.f] || (c.t.f === 'kicked' && a && a.cfs && a.cfs.kicked) ? 1 : 0) : c.c === 'eng' && paidCondOf(c.t) ? !!P[paidCondOf(c.t)] : c.c === 'eng' && now && rx('^this spell was cast from ').test(c.t) ? String(c.t).includes(now.from === 'graveyard' ? 'graveyard' : now.from === 'exile' ? 'exile' : '?') : cond(X, c));
    return sp.e1c.some(e => (ev(e.c) ? 1 : 0) === (e.no ? 1 : 0));
  };
  // "… deals twice X damage to that permanent instead": what the sentence it stands in for was aimed at is "that permanent"
  const e1Tgs = n => { const us = [], ps = []; const go = q => { if (!q || typeof q !== 'object') return; if (Array.isArray(q)) { q.forEach(go); return; } if (q.ti != null && q.tn) { us.push([q.ti, q.tn]); return; } if (q.a === 'eng' && q.prog.T.length) us.push([q.off, q.prog.T.length]); for (const k in q) if (k !== 'prog' && k !== 'st') go(q[k]); }; go(n); return us; };
  { const e1_if0 = A.if; A.if = async (X, n) => {
    if (n.e1back && n.els && cond(X, n.c)) for (const [i, k] of e1Tgs(n.els)) { const l = (X.c.tg || []).slice(i, i + k).filter(Boolean), us = l.filter(t => t.uid != null && findInst(t.uid)).map(t => t.uid); if (us.length) mention(X, us); const pt0 = l.find(t => t.k === 'player'); if (pt0) X.thatP = pt0.p; }
    return e1_if0(X, n);
  }; }

  /* ----- things on the stack ----- */
  const e1TgOf = x => ((x.abil ? x.abil.tg : x.tg) || []).filter(Boolean);
  const e1Hits = (X, r, who, only) => {                       // does the spell or ability aim at one of these?
    const l = e1TgOf(r.x), hit = t => who.some(w => (w.y ? t.k === 'player' && t.p === X.me : w.opp ? t.k === 'player' && t.p !== X.me : w.pl ? t.k === 'player' : w.self ? t.uid === X.src : t.uid != null && !(w.oth && t.uid === X.src) && (() => { const q = ref(t.uid); return !!q && fit(X, w.f, q); })()));
    return l.length > 0 && (only ? l.every(hit) : l.some(hit));
  };
  function e1SPool(X, f) {
    let l = G.players.flatMap((pl, p) => (pl.z.stack || []).map(x => ({ uid: x.uid, x, p, zone: 'stack' })));
    const kind = (r, a) => (a.ab ? !!r.x.abil && (a.ab === 'any' || (a.ab === 'loy' ? r.x.abil.kind === 'act' && r.x.abil.loy : (r.x.abil.kind === 'act') === (a.ab === 'act'))) : a.sp ? !r.x.abil && (a.sp === 1 || fit(X, a.sp, r)) : false);
    l = l.filter(r => f.e1s.some(a => kind(r, a)));
    if (f.src) l = l.filter(r => { if (!r.x.abil) return fit(X, { ...f.src, z: 'stack' }, r); const q = ref(r.x.abil.src); return !!q && fit(X, f.src, q); });
    if (f.tgs) l = l.filter(r => (f.tgs.who ? e1Hits(X, r, f.tgs.who, f.tgs.only) : OPS[f.tgs.op](e1TgOf(r.x).length, f.tgs.n)));
    for (const a of f.e1s) if (a.pm) l.push(...pool(X, a.pm, 'battlefield'));
    if (f.ctl) l = l.filter(r => (f.ctl === 'you' ? r.p === X.me : r.p !== X.me));
    return l;
  }
  A.counter = async (X, n) => {
    const l = refsOf(X, n.o), done = [], src = [];
    for (const r of l) {
      if (r.zone !== 'stack' || !ref(r.uid) || ref(r.uid).zone !== 'stack' || (n.o.other && r.uid === X.src)) continue;
      note(X, r.uid); X.thatP = r.p; const to = n.e1to && !(n.e1to.if && !fit(X, n.e1to.if, r)) ? n.e1to : null, ab = r.x.abil ? r.x.abil.src : null;
      const pos = to && to.pos === 'either' ? ((await ask.option(X, X.me, 'put ' + cn(r) + ' on the top or the bottom of the library?', ['Top', 'Bottom'], 0)) ? 'bottom' : 'top') : to && to.pos;
      if (!counterSpell(r.uid, X.c.name, to ? { z: to.z, pos, p: X.me } : false)) continue;
      done.push(r.uid); if (ab != null) src.push(ab); if (r.p !== X.by && !r.x.abil) noteCountered(r.p, r.x);
      if (to && to.time) { const g = findInst(r.uid); if (g && g.zone === 'exile') { g.x.counters = { ...(g.x.counters || {}), time: to.time }; g.x.susp = true; say(X, cn(r) + ' is exiled with ' + to.time + ' time counters on it (suspend)'); } }
      if (to && to.z === 'exile') tag(X, 'exiled', [r.uid]);
    }
    X.did = done.length > 0; X.n = done.length; tag(X, 'countered', done); X.tags.e1src = src; mention(X, l.map(r => r.uid));
  };
  A.e1ctrSrc = async (X, n) => { const l = (X.tags.e1src || []).map(ref).filter(r => r && r.zone === 'battlefield' && fit(X, n.f, r)); if (!l.length) return; mention(X, l.map(r => r.uid)); await doit(X, n.s); };
  // The targets of something on the stack: each slot may get a new legal one. to = the only thing it may be changed to
  const e1ProgOf = x => { if (x.abil) { const t = String(x.abil.text || '').trim().replace(rx('\\.$'), ''); return (x.abil.ctx && x.abil.ctx.oxf && oxProgram(t)) || effectProgram(t); } if (rx('\\bAura\\b').test(String(x.card.type || '').split(' // ')[0])) { const m = String(x.card.text || '').match(rx('(?:^|\\n)Enchant ([^\\n(]+)')); return m ? { T: [{ ...parseSpec(m[1].trim()), opt: false }] } : { T: [] }; } return spellProgOf(x); };
  const e1Same = (a, b) => !!a && !!b && a.k === b.k && a.uid === b.uid && (a.k !== 'player' || a.p === b.p);
  const e1Retarget = async (X, r, seat, to, one) => {
    const x = r.x, src = x.abil ? (findInst(x.abil.src) || {}).x || x : x, prog = e1ProgOf(x), tg = (x.abil ? x.abil.tg : x.tg) || []; let done = 0;
    OX_TX = x.abil ? x.abil.x : x.xv;
    if (to) {
      const slots = tg.map((t, i) => i).filter(i => tg[i] && prog.T[i] && !e1Same(tg[i], to) && candidates(prog.T[i], r.p, src).some(c => e1Same(c, to)) && !tg.some(t => e1Same(t, to)));
      if (!slots.length) { say(X, 'that is not a legal target for ' + cn(r) + ', so nothing changes'); return 0; }
      const i = slots.length > 1 ? slots[await ask.option(X, seat, 'change which target of ' + cn(r) + '?', slots.map(j => tgName(tg[j])), 0)] : slots[0];
      tg[i] = { ...to }; done = 1;
    } else for (let i = 0; i < tg.length; i++) {
      if (!tg[i] || !prog.T[i]) continue; const cs = candidates(prog.T[i], r.p, src).filter(c => !e1Same(c, tg[i]) && !tg.some((t, j) => j !== i && e1Same(t, c) && c.k !== 'player')); if (!cs.length) continue;
      const pol = OXpol(prog, i), good = c => (c.p === seat ? 1 : -1) * (pol || -1), best = cs.slice().sort((a, b) => good(b) - good(a))[0], keep = good(best) <= good(tg[i]);
      const k = await ask.option(X, seat, 'the target of ' + cn(r) + ' is ' + tgName(tg[i]) + ': choose a new one?', ['Leave it', ...cs.map(tgName)], keep ? 0 : cs.indexOf(best) + 1); if (!k) continue;
      tg[i] = { ...cs[k - 1] }; done++; if (one) break;
    }
    if (done) { if (x.abil) x.abil.tg = tg; else x.tg = tg; say(X, cn(r) + ' now targets ' + tg.filter(Boolean).map(tgName).join(' and ')); targetsChosen(r.p, tg, !x.abil); G.seq++; } return done;
  };
  const OXpol = (prog, i) => { try { return prog.ox ? OX.pol(prog, i) : tgPolarity(prog, i); } catch (e) { return 0; } };
  A.retarget = async (X, n) => { if (n.o.q === 'tag') return; const l = refsOf(X, n.o); let k = 0; for (const r of l) { if (r.zone !== 'stack') continue; mention(X, [r.uid]); k += await e1Retarget(X, r, X.me, null, 0); } X.did = k > 0; };
  A.e1redir = async (X, n) => { const l = refsOf(X, n.o), t = refsOf(X, n.to)[0]; let k = 0; if (t) for (const r of l) if (r.zone === 'stack') { mention(X, [r.uid]); k += await e1Retarget(X, r, X.me, { k: t.zone === 'battlefield' ? 'perm' : 'card', uid: t.uid, p: t.p, ...(t.zone === 'battlefield' ? {} : { z: t.zone }) }, 1); } X.did = k > 0; };

  /* ----- what waits for a spell, or bears on spells for a while: G.e1w ----- */
  const e1Live = e => (e.till === 'next' || e.till === 'their' ? true : e.t === turnKey());
  const e1Tick = () => {                                       // a turn begins: "until your next turn" is over, "during their next turn" begins
    const a = G.active; if ((G.e1w || []).length) { G.e1w = G.e1w.filter(e => !(e.till === 'next' && e.p === a) && !(e.till === 'their' && e.seen)); for (const e of G.e1w) if (e.till === 'their' && e.ps.includes(a)) e.seen = turnKey(); }
    for (const pl of G.players) for (const x of pl.z.battlefield) { if (x.e1na && x.e1na.till === 'next' && x.e1na.p === a) delete x.e1na; if (x.e1end && x.e1end.on) x.e1gone = 1; else if (x.e1end && x.e1end.p === a && x.e1end.k !== turnKey()) x.e1end.on = 1; if (x.e1till && x.e1till.next === a) { delete x.e1till; delete x.cl; bandSync(x); } }
    for (const pl of G.players) if (pl.z.battlefield.some(x => x.e1gone)) pl.z.battlefield = pl.z.battlefield.filter(x => !x.e1gone);
  };
  const e1W = k => { const l = G.e1w || []; if (!l.length) return []; const keep = l.filter(e1Live); if (keep.length !== l.length) G.e1w = keep; return keep.filter(e => e.k === k && (e.till !== 'their' || e.seen === turnKey())); };
  const e1Fits = (e, c, p, zone) => {
    if (e.from && (zone || 'hand') !== e.from) return false; if (e.nm && !e.nms.includes(String(c.name || '').split(' // ')[0])) return false;
    if (!e.w) return true; const f = FILT(e.w); if (!f) return false; const X = tX0(e); return fit(X, { h: f.h, mods: f.mods }, { uid: -7, x: { uid: -7, card: c, counters: {}, owner: p, ...(c.name === 'Face-down creature' ? { faceDown: true } : {}) }, p, zone: zone || 'hand' });
  };
  const tX0 = e => { const X = newX({ p: e.p, src: null, srcUid: e.src, name: e.name, x: e.x || 0 }, { T: [] }); if (e.typ) X.typ = e.typ; return X; };
  A.e1w = async (X, n) => {
    const ps = n.who ? seatsOf(X, n.who) : [X.me], src = srcObj(X), it = X.it.length ? X.it : X.those;
    let w = n.w || ''; if (rx('the same mana value as that').test(w)) { const r = ref(X.c.spell != null ? X.c.spell : it[0]); if (!r) return; w = w.replace(rx('with the same mana value as that \\w+'), 'with mana value ' + cmcOf(r.x)).replace(rx('^spells? with'), 'card with'); }
    if (rx('chosen type').test(w)) { const t = X.typ || (src && src.chosen); if (!t) return; w = w.replace(rx(' of the chosen type'), ''); w = t + ' ' + w; }
    const e = { k: n.k, p: X.me, ps, w, t: turnKey(), till: n.till || 'eot', once: n.once || (n.k === 'next' ? 1 : 0), src: X.src, name: X.c.name, x: X.x || 0 };
    if (n.now) e.now = 1; if (n.eff) { e.eff = n.eff; e.fr = save(X); } if (n.kw) e.kw = n.kw; if (n.n != null) { e.n = num(X, n.n); e.sg = n.sg; } if (n.from) e.from = n.from;
    if (n.nm) { e.nm = 1; e.nms = [...new Set([...(X.nam ? [X.nam] : []), ...it.map(u => { const r = ref(u); return r ? cn(r) : X.snap[u] ? String(X.snap[u].cd.name).split(' // ')[0] : null; }).filter(Boolean)])]; if (!e.nms.length) return; }
    if (n.k === 'cant' && n.who && !ps.length) return;
    (G.e1w = G.e1w || []).push(e);
    const wt = w ? w.replace(rx('\\bcard\\b'), 'spell') : 'spell', wts = wt.replace(rx('\\bspell\\b'), 'spells'), nmz = ps.map(nm).join(', '), un = e.till === 'next' ? 'until ' + nm(X.me) + "'s next turn" : e.till === 'their' ? 'during their next turn' : 'this turn';
    say(X, n.k === 'next' ? 'it waits for the next ' + wt + ' ' + nm(X.me) + ' casts this turn' : n.k === 'cant' ? nmz + " can't cast " + (e.nm ? 'spells named ' + e.nms.join(', ') : wts) + ' ' + un : n.k === 'flash' ? nm(X.me) + ' may cast ' + (e.once ? 'the next ' + wt : wts) + ' as though it had flash ' + un : n.k === 'cost' ? (e.once ? 'the next ' + wt + ' costs' : wts + ' cost') + ' {' + e.n + '} ' + (e.sg < 0 ? 'less' : 'more') + ' ' + un : n.k === 'free' ? 'the next ' + wt + ' ' + nm(X.me) + ' casts this turn may be cast without paying its mana cost' : 'the next ' + wt + ' ' + nm(X.me) + ' casts this turn has ' + e.kw);
  };
  EXP.e1Cast = async (f, p, zone) => { delete f.x.e1ent; if (f.x.cf && f.x.cf.e1fin) f.x.e1ent = [{ ctr: [{ kind: 'finality', n: 1 }], p }]; { const k = f.x.e1Paid && f.x.e1Paid.copy; if (k) pushAbility(f.x, p, k === 1 ? 'Copy that spell.' : 'Copy that spell ' + k + ' times.', { kind: 'trig', ctx: { caster: p, spell: f.x.uid } }); }                              // a spell was cast: what waited for it happens, and what was for one spell is used up
    e1CastGone(f, p, zone); if (!(G.e1w || []).length) return;
    for (const e of e1W('next')) if (e.ps.includes(p) && e1Fits(e, f.x.card, p, zone) && (!e.one || e1OneFoe(f.x, e.p))) { G.e1w = G.e1w.filter(q => q !== e); const s = findInst(e.src); log(e.name + ': ' + nm(p) + ' casts ' + String(f.x.card.name).split(' // ')[0] + ', the spell it was waiting for', 't'); if (e.now) { const X = newX({ p: e.p, src: s ? s.x : null, srcUid: e.src, name: e.name, x: e.x || 0, spell: f.x.uid }, { T: [] }); mention(X, [f.x.uid]); await doit(X, clone(e1Rd(e.eff) || { a: 'nop' })); continue; } const hk = String(e.eff).match(rx('^it gains (haste|trample|flying|vigilance|lifelink|menace|reach|deathtouch) until end of turn\\.?$')); if (hk && isCreature(f.x)) { (f.x.e1ent = f.x.e1ent || []).push({ ctr: [], p: e.p, kw: hk[1].toLowerCase(), T: 1 }); log(f.x.card.name + ' gains ' + hk[1].toLowerCase() + ' until end of turn (' + e.name + ')', 't'); continue; } const fr = { ...e.fr }; delete fr.it; delete fr.those; delete fr.hist; pushAbility(s ? s.x : { uid: e.src, card: { id: 'ox', name: e.name } }, e.p, e.eff, { kind: 'trig', ctx: { caster: p, spell: f.x.uid, oxf: { ...fr, it: [], those: [], hist: [] } } }); }
    e1NextCast(f, p, zone); for (const k of ['kw', 'flash', 'cost', 'free', 'fate', 'life']) for (const e of e1W(k)) if (e.once && e.ps.includes(p) && e1Fits(e, f.x.card, p, zone)) G.e1w = G.e1w.filter(q => q !== e);
  };
  EXP.e1Flash = (c, p) => e1OwnFl(c, p) || e1W('flash').some(e => e.ps.includes(p) && e1Fits(e, c, p, null));
  EXP.e1Free = (c, p, zone) => { const e = e1W('free').find(q => q.ps.includes(p) && e1Fits(q, c, p, zone)); return e ? e.name : ''; };
  EXP.e1Cant = (c, p, zone) => { if (!c) return ''; const e = e1W('cant').find(q => q.ps.includes(p) && e1Fits(q, c, p, zone)); return e ? e.name + ' says ' + nm(p) + " can't cast that spell " + (e.till === 'next' ? 'until ' + nm(e.p) + "'s next turn" : 'now') : ''; };
  EXP.e1Kw = (c, p, kw, zone) => e1W('kw').filter(e => e.ps.includes(p) && (e.kw === kw || (kw === 'affinity' && e.kw.startsWith('affinity'))) && e1Fits(e, c, p, zone)).map(e => ({ uid: e.src, card: { name: e.name, id: 'ox', text: '', type: '' }, counters: {} }));
  EXP.e1Cut = (c, p, zone) => { let cut = 0, more = 0; const why = [], whyMore = []; if (zone === 'exile') { const u = G.players.flatMap(q => q.z.exile).find(x => x.card === c && x.mp && x.mp.e1und); if (u) { const k = opponentsOf(p).filter(alive).length; cut += k; why.push(k + ' (undaunted)'); } } for (const e of e1W('cost')) if (e.ps.includes(p) && e1Fits(e, c, p, zone)) { if (e.sg < 0) { cut += e.n; why.push(e.n + ' (' + e.name + ')'); } else { more += e.n; whyMore.push(e.n + ' (' + e.name + ')'); } } for (const e of e1W('kw')) if (e.ps.includes(p) && e1Fits(e, c, p, zone)) { const k = e.kw === 'undaunted' ? opponentsOf(p).filter(alive).length : e.kw === 'affinity for artifacts' ? G.players[p].z.battlefield.filter(x => typeIs(typeOf(x), 'artifact')).length : 0; if (k) { cut += k; why.push(k + ' (' + e.name + ')'); } } return { cut, more, why, whyMore }; };
  /* ----- "Its activated abilities can't be activated this turn." ----- */
  A.e1lock = async (X, n) => { const l = refsOf(X, n.o.q === 'target' || n.o.q === 'all' || n.o.q === 'self' ? n.o : n.o), hit = l.filter(onBF); for (const r of hit) r.x.e1na = { t: turnKey(), p: X.me, till: n.till || 'eot', mana: n.mana || 0, name: X.c.name }; X.did = hit.length > 0; if (hit.length) say(X, 'the activated abilities of ' + hit.map(cn).join(', ') + " can't be activated " + (n.till === 'next' ? 'until ' + nm(X.me) + "'s next turn" : 'this turn')); G.seq++; };
  EXP.e1Off = (x, isMana) => { const e = x.e1na; if (!e) return ''; if (e.till === 'tap') { if (x.tapped) return e.name || 'An effect'; delete x.e1na; return ''; } if (e.till !== 'next' && e.till !== 'ever' && e.t !== turnKey()) { delete x.e1na; return ''; } return e.mana && isMana ? '' : e.name || 'An effect'; };

  const e1Land = r => typeIs(String(r.x.card.type || '').split(' // ')[0], 'land');
  A.e1x = async (X, n) => { await E1X[n.i](X, n, n.m); };
  A.e1t = async () => { };
  // cast some of these cards now, one after another. o: { free, hi, tot (total mana value), ok(ref, done), life / energy (pay that much per mana value instead), ex (exile it afterwards), p }
  const e1CastSome = async (X, l0, o) => {
    const p = o.p != null ? o.p : X.by, done = []; let tot = 0; const pl = G.players[p]; X.did = false;
    let l = l0.filter(r => r && !['battlefield', 'stack'].includes(r.zone) && !r.x.token && (o.land || !e1Land(r)));
    for (let guard = 0; l.length && done.length < (o.hi != null ? o.hi : 99) && guard < 60; guard++) {
      const can = l.filter(r => !(o.tot != null && tot + cmcOf(r.x) > o.tot) && (!o.ok || o.ok(r, done)) && !(o.life && pl.life < cmcOf(r.x)) && !(o.energy && (pl.energy || 0) < cmcOf(r.x))); if (!can.length) break;
      const how = o.free ? ' without paying its mana cost' : o.life ? ' by paying life equal to its mana value' : o.energy ? ' by paying energy equal to its mana value' : '';
      const s = o.sure && !guard ? can.slice(0, 1) : await ask.objs(X, p, can, o.must ? 1 : 0, 1, (o.land ? 'play' : 'cast') + ' which card' + how + '?', 'high'); if (!s.length) break;
      const r = s[0], mv = cmcOf(r.x); l = l.filter(q => q.uid !== r.uid);
      if (await e1CastNow(X, r.uid, p, o)) { done.push(r.uid); tot += mv; if (o.disc) { const h = G.players[p].z.hand.map(y => ref(y.uid)), q = await ask.objs(X, p, h, 1, 1, 'discard a card (the cost of casting it)', 'low'); if (q.length) { moveInst(q[0].uid, p, 'graveyard'); say(X, nm(p) + ' discards ' + cn(q[0])); } } if (o.life) { pl.life -= mv; say(X, nm(p) + ' pays ' + mv + ' life'); } if (o.energy) { pl.energy -= mv; say(X, nm(p) + ' pays ' + mv + ' energy'); } }
    }
    X.did = done.length > 0; X.n = done.length; tag(X, 'cast', done); if (done.length) mention(X, done); return done;
  };
  const e1CastNow = async (X, uid, p, o) => {
    const f0 = findInst(uid); if (!f0) return false; const z = f0.zone, own = f0.p;
    if (own !== p) { G.players[own].z[z].splice(f0.i, 1); G.players[p].z[z].unshift(f0.x); G.seq++; }
    const f = findInst(uid); delete f.x.faceDown;
    if (e1Land(f)) { if (o.land && p === G.active && e1_landLeft(p)) { moveInst(uid, p, 'battlefield'); G.players[p].landsPlayed = (G.players[p].landsPlayed || 0) + 1; return true; } }
    else await playCard(f, { ...(o.free || o.life || o.energy ? { alt: '{0}', free: true } : o.cost ? { alt: o.cost } : {}), ...(o.ex ? { fb: true } : {}), now: true });
    const g = findInst(uid); if (g && g.zone === z && g.x === f.x) { if (own !== p) { G.players[p].z[z].splice(g.i, 1); G.players[own].z[z].push(g.x); } return false; }
    if (o.fate && g && g.zone === 'stack') g.x.cf = { ...(g.x.cf || {}), e1fate: o.fate };
    X.taken[uid] = 1; return true;
  };
  const e1_landLeft = p => { try { return typeof landsLeft === 'function' ? landsLeft(p) > 0 : (G.players[p].landsPlayed || 0) < 1; } catch (e) { return (G.players[p].landsPlayed || 0) < 1; } };
  A.e1cast = async (X, n) => {
    let l = n.o.q === 'e1copies' ? [] : refsOf(X, n.o);
    if (n.o.q === 'e1copies' || (X.copyOf && X.copyOf.length && ['those', 'it'].includes(n.o.q))) { let k = 0; const cs = (X.copyOf || []).map(ref).filter(Boolean); X.copyOf = []; for (const r of cs) { if (k >= n.hi) break; X.copyOf = [r.uid]; X.did = false; await A.cast(X, { a: 'cast', o: { q: 'those' }, free: n.free }, 1); if (X.did) k++; } X.copyOf = []; X.did = k > 0; return; }
    if (n.o.other) l = l.filter(r => !(X.tags.chosen || []).includes(r.uid));
    if (n.f) l = l.filter(r => fit(X, n.f, { ...r, past: 1 }));
    await e1CastSome(X, l, { free: n.free, hi: n.hi, tot: n.tot != null ? num(X, n.tot) : null, land: n.land, ex: n.ex });
  };
  function e1refs(X, o) {
    if (o.k === 'conv') { const I = e1info(X, 'self'); return ((I && I.cf.conv) || []).map(ref).filter(r => r && r.zone === 'battlefield'); }
    return [];
  }
  function e1mod(X, m, r) {
    const x = r.x, c = r.zone === 'battlefield' ? cardNow(x) : x.card;
    switch (m.k) {
      case 'fromgy': return x.castFrom === 'graveyard' && !x.abil; case 'nth': { const e = G.e1cn; return !!e && e.t === turnKey() && e.l[m.n - 1] === r.uid; }
      case 'mvor': { const v = cmcOf(r.x); return v === m.a || v === m.b; } case 'mvx1': return cmcOf(r.x) === (X.x || (OX_TX || 0)) + 1;
      case 'manaAb': return manaAbilities(c).length > 0; case 'actAb': return abilitiesOf(c).some(a => !a.mana && a.kind !== 'mana');
      case 'tapAb': return r.zone === 'battlefield' && (abilitiesOf(c).some(a => a.cost && a.cost.tap) || manaAbilities(c).length > 0);
      case 'uncast': return r.zone === 'stack' ? !!x.copy : !(X.tags.cast || []).includes(r.uid); case 'nothand': return !x.copy && !!x.castFrom && x.castFrom !== 'hand';
      case 'cmdr': return !!x.cmdr;
      case 'morph': return !x.token && rx('(?:^|\\n)(?:mega)?morph\\b').test(String((x.base || x.card).text || ''));
    }
    return false;
  }
  function e1cmdMV(p) { let v = 0; G.players.forEach(pl => [...pl.z.battlefield, ...pl.z.command].forEach(x => { if (x.cmdr && x.owner === p) v = Math.max(v, cmcOf(x)); })); return v; }
  // which targets go together: 'ctrl' = the second in the same player's zone as the one before it
  function e1Tog(prog, i, out, c, me, src) { const k = prog.T[i].e1t || prog.T[i].ox.e1t, a = out[i - 1]; if (String(k).startsWith('keep:')) return c.k === 'player' && e1_keepOK(k.slice(5), me, c.p); if (k === 'lemv') { const f = a && a.uid != null ? findInst(a.uid) : null, g = c.uid != null ? findInst(c.uid) : null; return !(f && g) || cmcOf(g.x) <= cmcOf(f.x); } if (k === 'ctrl') return !(a && a.p !== c.p); if (k === 'nocmdr') { const f = c.uid != null ? findInst(c.uid) : null; return !(f && f.x.cmdr); } if (k === 'artisans') return !stackItems().some(f => f.x.abil && f.x.abil.srcName === 'Goblin Artisans' && f.x.abil.src !== (src && src.uid) && (f.x.abil.tg || []).some(t => t && t.uid === c.uid)); if (k === 'splice') { const f = c.uid != null ? findInst(c.uid) : null; return !!f && ['flying', 'first strike', 'trample', 'shadow'].some(w => kws(f.x, f.p).has(w)); } if (k === 'desde') { const f = c.uid != null ? findInst(c.uid) : null; return !!f && (cmcOf(f.x) <= 3 || rx('\\bArtifact\\b').test(String(f.x.card.type).split(' // ')[0])); } if (k === 'dynamo') { const f = c.uid != null ? findInst(c.uid) : null, s = f && f.x.abil ? findInst(f.x.abil.src) : null; return !(f && f.x.abil && f.x.abil.src === (src && src.uid)) && !(s && s.x.cmdr); } if (k === 'single') { const f = findInst(c.uid), t = f ? [...new Set((f.x.tg || []).filter(Boolean).map(q => (q.k === 'player' ? 'p' + q.p : q.uid)))] : []; return t.length === 1 && (f.x.tg || []).every(q => !q || q.k === 'player' || q.k === 'perm'); } if (k === 'hit') return c.k === 'player' && e1WasHit(c.p, src ? src.uid : null); return true; }
  function e1Pol(n, i) { const l = [...(n.t || []), ...(n.p || [])]; for (let k = 0; k < l.length; k++) if (l[k].ti != null && i >= l[k].ti && i < l[k].ti + l[k].tn) return n.pol[k] || (n.pol.length === 1 ? n.pol[0] : 0); return n.more ? n.pol[0] || 0 : 0; }

  // "… gains suspend", said of cards in exile: the page knows a suspended card by x.susp
  { const pu0 = A.pump; A.pump = async (X, n) => { const kw = (n.kw && n.kw.kw) || []; if (!kw.includes('suspend')) return pu0(X, n); const l = refsOf(X, n.s).filter(r => r.zone === 'exile'); if (!l.length) return pu0(X, n); for (const r of l) if ((r.x.counters || {}).time > 0) r.x.susp = true; X.did = l.length > 0; say(X, l.map(cn).join(', ') + (l.length > 1 ? ' are' : ' is') + ' suspended'); G.seq++; }; }
  // "That creature enters with an additional +1/+1 counter on it", said of a spell still on the stack
  { const em0 = A.entMod; A.entMod = async (X, n) => { if (typeof E2W8 === 'undefined') for (const r of refsOf(X, n.s)) if (r.zone === 'stack') (r.x.e1ent = r.x.e1ent || []).push({ tap: n.tap || 0, ctr: (n.ctr || []).map(k => ({ kind: k.kind, n: num(X, k.n) })), p: X.me }); await em0(X, n);
    if (n.atk && rx('^(?:attack|block|damage)$').test(phase())) { const l = refsOf(X, n.s).filter(r => r.zone === 'battlefield' && r.p === G.active && isCreature(r.x) && r.x.atkP == null), opp = opponentsOf(G.active).filter(alive), s = ref(X.src); if (l.length && opp.length) { const d = s && s.zone === 'battlefield' && s.x.atkP != null ? s.x.atkP : opp.length > 1 ? await ask.player(X, G.active, 'which player do they attack?', opp) : opp[0]; if (d != null) l.forEach(r => { r.x.tapped = true; joinAttack(r.x, d, s && s.zone === 'battlefield' ? { x: s.x, p: s.p } : null); }); } } }; }
  EXP.e1Entered = uid => { const r = ref(uid); if (!r || !r.x.e1ent) return; const l = r.x.e1ent; delete r.x.e1ent; if (r.zone !== 'battlefield') return; for (const e of l) { if (e.tap) r.x.tapped = true; for (const k of e.ctr) if (k.n > 0) putCounters(r.x, r.p, k.kind, k.n, e.p); if (e.kw || e.hex || e.riot) e1EntKw(r, e); } };
  const e1EntKw = (r, e) => { const c = r.x; if (e.riot) { Promise.resolve(ask.option(newX({ p: r.p, src: c, srcUid: c.uid, name: c.card.name, x: 0 }, { T: [] }), r.p, 'riot', ['A +1/+1 counter', 'Haste'], 0)).then(i => { if (i === 1) (c.kwP = c.kwP || []).push('haste'); else putCounters(c, r.p, '+1/+1', 1, r.p); G.seq++; render(); }); return; } if (e.kw && e.T) (c.kwT = c.kwT || []).push(e.kw); else if (e.kw) (c.kwP = c.kwP || []).push(e.kw); if (e.hex) c.kwN = { p: r.p, kw: [...new Set([...((c.kwN && c.kwN.p === r.p && c.kwN.kw) || []), 'hexproof'])] }; G.seq++; };

  /* ----- additional costs: asked before the targets are chosen, paid with the mana. What was paid stays on the spell (x.e1Paid) and is what "… this way" speaks of ----- */
  const e1Held = [];                                           // tapped for a spell that is still being cast: untapped again if it is not cast after all
  EXP.e1After = (uid, m, z0, p0) => { { const g = findInst(uid); if (g && z0 && z0 !== 'hand' && g.zone !== z0 && (g.zone === 'stack' || g.zone === 'battlefield')) { const k = turnKey(); if (!G.e1cz || G.e1cz.t !== k) G.e1cz = { t: k, p: {} }; const e = (G.e1cz.p[p0] = G.e1cz.p[p0] || {}), w = g.zone === 'stack' ? 'cast' : 'land'; e[w] = (e[w] || 0) + 1; } } if (m) { const g = findInst(uid); if (g && (g.zone === 'stack' || g.zone === 'battlefield')) e1Played(m, uid); } const f = findInst(uid), done = f && f.zone === 'stack'; if (!done) for (const u of e1Held) { const g = findInst(u); if (g && g.zone === 'battlefield') g.x.tapped = false; } e1Held.length = 0; };
  const e1Hold = l => { for (const r of l) { r.x.tapped = true; e1Held.push(r.uid); } G.seq++; };
  const e1CX = o => { const X = newX({ p: o.p, src: o.x, srcUid: o.x.uid, name: o.c.name, x: o.xv || 0 }, { T: [] }); X.by = o.p; return X; };
  const e1Own = (X, p, z, f, not) => G.players[p].z[z].map(x => ref(x.uid)).filter(r => r && r.uid !== not && !(z === 'battlefield' && r.x.emblem) && (!f || fit(X, { h: f.h, mods: f.mods }, r)));
  EXP.e1Cost = async o => {
    const { c, x, p, bot, cost, pays, cf } = o, s = e1WbOf(x) || e1SpecOf(c), P = G.players[p]; delete x.e1Paid; if (x.mp && x.mp.e1more && p !== x.mp.e1by) o.addMana(x.mp.e1more);
    if (!s || s.late) return null; if (!e1WbOf(x) && (addlCost(c) || optAddl(c))) return null;
    const X = e1CX(o), paid = { tags: {}, sn: {}, n: 0 }, out = { note: '', x: null, kicked: false }, no = w => { if (!bot) toast(c.name + " can't be cast: you can't " + (w || s.txt) + ' (its additional cost)', 3600); return false; };
    const keep = (k, l) => { paid.tags[k] = (paid.tags[k] || []).concat(l.map(r => r.uid)); for (const r of l) paid.sn[r.uid] = snapOf(findInst(r.uid)); }, setX = v => { out.x = v; paid.x = v; };
    const yes = t => ask.yes(X, p, t, false), end = (k, t) => { if (s.opt) { out.kicked = true; } paid.n = k; cf.e1n = k; pays.push(() => { const g = findInst(x.uid); if (g) g.x.e1Paid = paid; }); if (s.copy) paid.copy = k; if (s.cut) { cf.e1cut = (cf.e1cut || 0) + s.cut * k; cf.e1cutW = t; } out.note += ' + ' + t; return out; };
    const all = z => e1Own(X, p, z, s.f, x.uid), acts = (l, fn) => pays.push(() => { BATCH = newBatch(); try { for (const r of l) { const g = findInst(r.uid); if (g) fn(g, r); } } finally { BATCH = null; } });
    const choose = async (l, lo, hi, t, want) => { hi = Math.min(hi, l.length); if (hi <= 0) return []; if (!human(p)) return bot && !lo ? [] : ask.objs(X, p, l, lo, hi, t, want || 'low'); for (;;) { const us = await pickCards(ttl(X, t), items(l), lo === hi ? { need: lo } : { max: hi }); if (us == null) return null; const q = l.filter(r => us.includes(r.uid)); if (q.length >= lo && q.length <= hi) return q; if (lo && !q.length) return null; toast('Choose ' + (lo === hi ? lo : lo + ' to ' + hi), 2400); if (window.__oxNoRetry) return null; } }, pick = choose;
    const says = (v, l) => v + ' ' + (l.length > 5 ? l.length + ' cards' : l.map(cn).join(', '));
    switch (s.k) {
      case 'num': { const v = await ask.number(X, p, s.txt + '?', s.lo, s.hi, s.hi); if (v == null) return false; setX(v); paid.num = v; return end(v, 'number ' + v); }
      case 'pay': {
        paid.times = {}; let t = 0;
        for (const m of s.c) { let hi = 0; while (hi < (s.many ? 30 : 1) && o.canAdd(m, hi + 1)) hi++; if (!hi) { if (!s.opt) return no(); continue; } const v = s.many ? await ask.number(X, p, 'pay ' + m + ' how many more times?', 0, hi, 0) : s.opt ? (await yes('pay ' + m + ' as well?') ? 1 : 0) : 1; if (v) { o.addMana(m, v); paid.times[m.toUpperCase()] = v; t += v; out.note += ' + ' + m + (v > 1 ? ' x' + v : ''); } }
        if (!t) return out; const nt = out.note; end(t, ''); out.note = nt; return out;
      }
      case 'wb': {
        let n = s.n; if (s.opt && (bot || !(await yes('waterbend {' + s.n + '} as well?')))) return out;
        if (n === 'x' && cost.xs) n = o.xv; else if (n === 'x') { const free = e1_all0(X, p).length; let hi = 0; while (hi < 40 && (hi < free || o.canAdd('{' + (hi + 1 - free) + '}'))) hi++; n = bot ? Math.min(1, hi) : await ask.number(X, p, 'waterbend: what is X?', 0, hi, Math.min(hi, 1)); if (n == null) return false; setX(n); }
        const l = n ? (await pick(e1_all0(X, p), 0, n, 'waterbend {' + n + '}: tap which artifacts and creatures? Each one pays for {1}, mana pays for the rest', 'low')) || [] : []; if (n - l.length > 0 && !o.canAdd('{' + (n - l.length) + '}')) return no('waterbend {' + n + '}'); e1Hold(l); if (n - l.length > 0) o.addMana('{' + (n - l.length) + '}');
        pays.push(() => say(X, nm(p) + ' waterbends ' + n + (l.length ? ', tapping ' + l.map(cn).join(', ') : ''))); return end(n, 'waterbend {' + n + '}');
      }
      case 'blight': {
        const l = e1Own(X, p, 'battlefield', null).filter(r => isCreature(r.x)); let n = s.n; if (!l.length) return s.opt ? out : n === 'x' && !(cost.xs && o.xv) ? (setX(0), end(0, 'blight 0')) : no();
        if (s.opt && !(await yes(s.txt.replace(rx('^you may '), '') + '? (put ' + s.n + ' -1/-1 counter' + (s.n === 1 ? '' : 's') + ' on a creature you control)'))) return out;
        if (n === 'x' && cost.xs) { n = o.xv; if (s.max && n > Math.max(0, ...l.map(r => pt(r.x, p)[1]))) return no(); } else if (n === 'x') { const hi = Math.max(0, ...l.map(r => pt(r.x, p)[1])); n = await ask.number(X, p, 'blight X: how many -1/-1 counters go on a creature you control?', 0, hi, bot ? Math.min(1, hi) : 0); if (n == null) return false; setX(n); }
        if (!n) return end(0, 'blight 0'); const q = await choose(l, 1, 1, 'put ' + n + ' -1/-1 counter' + (n === 1 ? '' : 's') + ' on which creature?', 'low'); if (!q || !q.length) return false; keep('chosen', q);
        pays.push(() => { const g = findInst(q[0].uid); if (g && g.zone === 'battlefield') { putCounters(g.x, g.p, '-1/-1', n, p); log(P.name + ' puts ' + n + ' -1/-1 counter' + (n === 1 ? '' : 's') + ' on ' + cn(q[0]) + ' (additional cost of ' + c.name + ')', 't'); checkState(); } }); return end(n, 'blight ' + n);
      }
      case 'spite': { const l = e1Own(X, p, 'battlefield', null), h = e1Own(X, p, 'hand', null, x.uid); if (bot) return no(); keep('sacrificed', l); keep('discarded', h); acts(l, g => { watchSac(g.x, g.p); toGrave(g.x); }); pays.push(() => { for (const r of h) if (findInst(r.uid)) moveInst(r.uid, p, 'graveyard'); log(P.name + ' sacrifices ' + l.length + ' permanents and discards ' + h.length + ' cards (additional cost of ' + c.name + ')', 't'); }); return end(l.length, 'everything they have'); }
      case 'proc': { const l = opponentsOf(p).flatMap(q => G.players[q].z.exile.map(y => ref(y.uid))).concat(G.players[p].z.exile.filter(y => y.owner !== p).map(y => ref(y.uid))); if (!l.length) return no(); const q = await choose(l, 1, 1, "put which card from exile into its owner's graveyard?", 'high'); if (!q || !q.length) return false; acts(q, g => { moveInst(g.x.uid, g.x.owner, 'graveyard'); log(cn(q[0]) + ' goes from exile to the graveyard (additional cost of ' + c.name + ')', 't'); }); return end(1, cn(q[0]) + ' put into the graveyard'); }
      case 'show': {
        let typ = null; if (s.typ) { if (!(await ask.yes(X, p, s.txt.replace(rx('^you may '), '') + '?', true))) return out; const by = {}; for (const r of [...e1Own(X, p, 'battlefield', null).filter(q => isCreature(q.x)), ...e1Own(X, p, 'hand', null, x.uid)]) for (const t of e1_subsOf(r)) by[t] = (by[t] || 0) + 1; const ts = Object.keys(by).filter(t => by[t] >= 2).sort(); if (!ts.length) return out; const i = ts.length === 1 ? 0 : await ask.option(X, p, 'behold two creatures of which type?', ts, 0); if (i == null || i < 0) return out; typ = ts[i]; }
        const A1 = w => (w ? FILT(w) : null), bf = A1(typ || s.bf), hd = A1(typ ? typ + ' card' : s.hd), ex = A1(s.ex), l = [...(bf ? e1Own(X, p, 'battlefield', bf) : []), ...(hd ? e1Own(X, p, 'hand', hd, x.uid) : []), ...(ex ? e1Own(X, p, 'exile', ex).filter(r => r.x.warped || r.x.warpX) : [])], k = s.n || 1;
        if (l.length < k) return s.opt || s.typ ? out : no(); if (s.opt && !typ && !(await ask.yes(X, p, s.txt.replace(rx('^you may '), '') + '?', true))) return out;
        const q = await choose(l, k, k, s.txt.replace(rx('^you may '), ''), 'high'); if (!q || q.length < k) return s.opt ? out : false; keep('chosen', q); keep('revealed', q); keep('beheld', q); if (typ) paid.typ = typ;
        pays.push(() => log(P.name + ' ' + q.map(r => (r.zone === 'hand' ? 'reveals ' : 'chooses ') + cn(r)).join(', ') + ' (additional cost of ' + c.name + ')', 't')); return end(k, q.map(cn).join(', '));
      }
    }
    // objects: sacrifice, exile, discard, tap, return
    let l = all(s.z).filter(r => !(s.k === 'tap' && r.x.tapped)); const verb = { sac: 'sacrifice', exile: 'exile', disc: 'discard', tap: 'tap', ret: 'return to hand' }[s.k], tagN = { sac: 'sacrificed', exile: 'exiled', disc: 'discarded', tap: 'tapped', ret: 'returned' }[s.k];
    const xf = s.n === 'x' && cost.xs ? o.xv : null; if (xf != null && l.length < xf) return no(s.txt.replace(rx('\\bx\\b'), xf));
    if (s.or) { const can = l.length > 0, m = o.canAdd(s.or); if (!can && !m) return no(); let pay = !can; if (can && m) { const i = bot ? 1 : await ask.option(X, p, s.txt + '?', [verb + ' ' + s.txt.replace(rx('^sacrifice (.+?) or pay .+$'), '$1'), 'pay ' + s.or], 1); if (i == null || i < 0) return false; pay = i === 1; } if (pay) { o.addMana(s.or); out.note += ' + ' + s.or + ' (additional cost)'; return out; } }
    const fix = typeof s.n === 'number'; if (fix && l.length < s.n) return s.opt ? out : no(); if (s.n === '1+' && !l.length) return out;
    let q;
    if (xf != null) { q = s.rnd ? (() => { const a = l.slice(); shuffle(a); return a.slice(0, xf); })() : xf ? await choose(l, xf, xf, verb + ' which? (X is ' + xf + ')', 'low') : []; if (!q) return false; }
    else if (s.rnd) { const v = await ask.number(X, p, 'discard how many cards at random (X)?', 0, l.length, bot ? Math.min(1, l.length) : 0); if (v == null) return false; q = l.slice(); shuffle(q); q = q.slice(0, v); }
    else if (s.n === 'all') q = l;
    else if (fix) { if (s.opt && !(await yes(s.txt.replace(rx('^you may '), '') + '?'))) return out; q = await choose(l, s.n, s.n, verb + ' which? (additional cost)', 'low'); if (!q || q.length < s.n) return s.opt ? out : false; }
    else if (bot) q = s.opt || s.n === 'any' ? [] : l.slice().sort((a, b) => worth(a) - worth(b)).slice(0, 1);
    else q = await choose(l, 0, l.length, verb + (s.n === 'x' ? ' which ones? X is how many' : ' which ones? (any number)') + (s.cut ? ', {' + s.cut + '} less for each' : ''), 'low'); if (!q) return false;
    if (s.n === 'x') setX(q.length); if (!q.length && s.n !== 'x' && s.n !== 'all' && s.opt) return out;
    keep(tagN, q); const why = ' (additional cost of ' + c.name + ')';
    if (s.k === 'sac') { acts(q, g => { if (g.zone === 'battlefield') { watchSac(g.x, g.p); toGrave(g.x); } }); }
    else if (s.k === 'exile') acts(q, g => moveInst(g.x.uid, g.x.owner, g.x.cmdr && g.zone === 'battlefield' ? 'command' : 'exile'));
    else if (s.k === 'disc') acts(q, g => moveInst(g.x.uid, p, 'graveyard'));
    else if (s.k === 'ret') acts(q, g => moveInst(g.x.uid, g.x.owner, g.x.cmdr ? 'command' : 'hand'));
    else e1Hold(q);
    if (q.length) pays.push(() => log(P.name + ' ' + { sac: 'sacrifices', exile: 'exiles', disc: 'discards', tap: 'taps', ret: 'returns' }[s.k] + ' ' + (q.length > 6 ? q.length + ' of them' : q.map(cn).join(', ')) + why, 't'));
    return end(q.length, q.length + ' ' + tagN);
  };
  const e1_all0 = (X, p) => G.players[p].z.battlefield.filter(y => !y.tapped && !y.emblem && (isCreature(y) || typeIs(typeOf(y), 'artifact'))).map(y => ref(y.uid));
  const e1_subsOf = r => { const t = String((onBF(r) ? cardNow(r.x) : r.x.card).type || '').split(' // ')[0]; return rx('\\bCreature\\b').test(t) && t.includes('—') ? t.split('—')[1].trim().split(' ') : []; };
  EXP.e1Late = async o => {                                    // "collect evidence X, where X is the total mana value of the permanents this spell targets"
    const s = e1SpecOf(o.c); if (!s || !s.late) return true; const X = e1CX(o), n = (o.tg || []).filter(Boolean).reduce((a, t) => { const r = t.uid != null ? ref(t.uid) : null; return a + (r ? cmcOf(r.x) : 0); }, 0); if (!n) return true;
    const l = e1Own(X, o.p, 'graveyard', null, o.x.uid), sum = q => q.reduce((a, r) => a + cmcOf(r.x), 0); if (sum(l) < n) { if (!o.bot) toast(o.c.name + " can't be cast: you can't collect evidence " + n, 3600); return false; }
    let q = []; if (o.bot) { for (const r of l.slice().sort((a, b) => cmcOf(b.x) - cmcOf(a.x))) { if (sum(q) >= n) break; q.push(r); } } else { q = await ask.objs(X, o.p, l, 1, l.length, 'collect evidence ' + n + ': exile cards with total mana value ' + n + ' or more', 'low'); if (sum(q) < n) { if (q.length) toast('Those have total mana value ' + sum(q) + ': ' + n + ' is needed', 3200); return false; } }
    o.pays.push(() => { for (const r of q) if (findInst(r.uid)) moveInst(r.uid, o.p, 'exile'); log(nm(o.p) + ' collects evidence ' + n + ' by exiling ' + q.map(cn).join(', '), 't'); }); return true;
  };
  function e1PaidIn(X, c) {                                    // the spell resolves (or a trigger of it): "sacrificed this way" is what its cost was paid with
    const e = c && c.src && c.src.e1Paid; if (!e) return; const g = findInst(c.src.uid); if (!g || g.zone !== 'stack') return;
    for (const k in e.tags) if (!(X.tags[k] || []).length) X.tags[k] = e.tags[k].slice(); for (const u in e.sn) if (!X.snap[u]) X.snap[u] = e.sn[u];
    if (e.num != null) X.num = e.num; if (e.typ) X.typ = e.typ;
  }

  // "~ deals X damage to target creature and 2 damage to that creature's controller": whose controller, before the damage is dealt
  { const dm0 = A.dmg; A.dmg = async (X, n) => { const pl0 = n.to && n.to.find(t => t.pl); if (pl0 && n.to.some(t => t.ob && t.ob.f && t.ob.f.mods.some(m => m.m === 'ctrl' && m.w && m.w.p === 'that'))) n = { ...n, to: n.to.map(t => (t.ob && t.ob.f ? { ob: { ...t.ob, f: { ...t.ob.f, mods: t.ob.f.mods.map(m => (m.m === 'ctrl' && m.w && m.w.p === 'that' ? { ...m, w: pl0.pl } : m)) } } } : t)) }; if (n.more && n.to[0] && n.to[0].ob && n.more.some(q => q.to.some(t => t.pl && (t.pl.p === 'ctrl' || t.pl.p === 'own')))) { const l = refsOf(X, n.to[0].ob); if (l.length) mention(X, l.map(r => r.uid)); } await dm0(X, n); }; }

  // "copy that spell for each other creature it could target; each copy targets a different one"
  const e1CopyEach = async (X, sp, l) => { if (!sp || sp.zone !== 'stack' || sp.x.abil) return 0; const prog = spellProgOf(sp.x), tg = sp.x.tg || [], src = sp.x, tgs = []; OX_TX = sp.x.xv; for (const r of l) { const to = r.k === 'player' ? { k: 'player', p: r.p } : { k: 'perm', uid: r.uid, p: r.p }; if (tg.some(t => t && e1Same(t, to))) continue; if (tg.every((t, i) => !t || !prog.T[i] || candidates(prog.T[i], X.me, src).some(c => e1Same(c, to)))) tgs.push(tg.map(t => (t ? { ...to } : t))); } if (tgs.length) await e1CopyTo(sp.uid, X.me, X.c.name, tgs.length, tgs); X.did = tgs.length > 0; return tgs.length; };
  A.e1nl = async (X, n) => { for (const u of X.tags.copy || X.copyOf || []) { const r = ref(u); if (r && n && n.col) { r.x.card = { ...r.x.card, colSet: n.col, id: r.x.card.id + '~' + n.col }; G.seq++; } else if (r && rx('\\bLegendary\\b').test(r.x.card.type)) { r.x.card = { ...r.x.card, type: r.x.card.type.replace(rx('\\bLegendary ', 'g'), ''), id: r.x.card.id + '~nl' }; G.seq++; } } };
  A.e1pf = async X => { for (const u of X.granted || []) { const r = ref(u); if (r && r.x.mp) r.x.mp.free = 1; } };
  A.e1dblm = async X => { const pl = G.players[X.by], po = poolOf(pl); let k = 0; for (const c in po) { k += po[c]; po[c] *= 2; } if (pl.rpool) { k += pl.rpool.length; pl.rpool = [...pl.rpool, ...pl.rpool.map(e => ({ ...e }))]; } G.seq++; say(X, nm(X.by) + ' doubles the unspent mana (' + k + ' → ' + 2 * k + ')'); };
  EXP.e1Hit = (x, p, to) => { const k = turnKey(); G.e1hits = (G.e1hits || []).filter(e => e.t === k); if (!G.e1hits.some(e => e.s === x.uid && e.to === to)) G.e1hits.push({ t: k, s: x.uid, p, to }); };
  const e1WasHit = (to, s) => (G.e1hits || []).some(e => e.t === turnKey() && e.to === to && (s == null || e.s === s));
  // a permission with something special about it: life instead of mana
  EXP.e1MP = (f, opt) => { const lt = f.zone === 'library' && !f.x.mp ? e1TopOf(f.p) : null, m = lt && lt.life ? { e1life: 1 } : f.x.mp; if (!m || opt.alt != null || opt.free) return null; if (m.e1life && !e1Land(f)) { const k = cmcOf(f.x); return { ...opt, alt: '{0}', nocost: true, co: { life: k, parts: [] }, coWords: 'pay ' + k + ' life' }; } if ((m.e1wb || (m.free && f.zone === 'graveyard')) && !e1Land(f)) return { ...opt, alt: '{0}', nocost: true }; return null; };
  // one of a group was played: the others may not be any more ("one of those cards"; "one spell of each type")
  const e1Played = (m, uid) => {
    if (m.e1fate) { const g = findInst(uid); if (g && g.zone === 'stack') g.x.cf = { ...(g.x.cf || {}), e1fate: m.e1fate }; }
    if (m.e1own != null && G.players[m.e1own] && alive(m.e1own)) { log(nm(m.e1own) + ' draws a card (their card was played)', 't'); draw(m.e1own, 1); }
    if (m.e1lich != null) { const g = findInst(uid), s = findInst(m.e1lich); if (g && s && s.zone === 'battlefield') { const X = newX({ p: s.p, src: s.x, srcUid: s.x.uid, name: s.x.card.name, x: 0 }, { T: [] }); e1Gain(X, s.x.uid, g.x.card); } }
    const G1 = G.players.flatMap(pl => [...pl.z.exile, ...pl.z.graveyard]).filter(x => x.mp && ((m.e1grp && x.mp.e1grp === m.e1grp) || (m.e1aug && x.mp.e1aug === m.e1aug)));
    if (m.e1grp) for (const x of G1) { if (x.mp.e1gn > 1) x.mp.e1gn--; else delete x.mp; }
    if (m.e1aug) { const L = (G.e1aug || {})[m.e1aug]; if (!L) return; L.push(m.e1ty); const fits = l => { const used = {}, go = i => { if (i === l.length) return true; for (const t of l[i]) if (!used[t]) { used[t] = 1; if (go(i + 1)) return true; delete used[t]; } return false; }; return go(0); }; for (const x of G1) if (!fits([...L, e1Types(x.card)])) delete x.mp; }
  };
  const e1Types = c => ['Artifact', 'Battle', 'Creature', 'Enchantment', 'Instant', 'Planeswalker', 'Sorcery'].filter(t => rx('\\b' + t + '\\b').test(String(c.type || '').split(' // ')[0]));
  EXP.e1Before = x => (x.mp && (x.mp.gy || Object.keys(x.mp).some(k => k.startsWith('e1'))) ? { ...x.mp, e1ty: e1Types(x.card) } : null);
  // a card cast from a graveyard with such a permission: the permission is used up, and "exile it instead" goes with the spell; an unused one ends with its time
  { const a = EXP.e1After; EXP.e1After = (uid, m, z0, p0) => { a(uid, m, z0, p0); if (!m || !m.gy || z0 !== 'graveyard') return; const g = findInst(uid); if (!g || (g.zone !== 'stack' && g.zone !== 'battlefield')) return; delete g.x.mp; if (m.ex && g.zone === 'stack') g.x.fb = true; };
    EXP.e1GyEnd = () => { const k = turnKey(); for (const pl of G.players) for (const x of pl.z.graveyard) if (x.mp && x.mp.gy && !x.mp.keep) { const m = x.mp; if (m.next && m.k !== k && G.active === m.p && !m.e1nk) m.e1nk = k; if (m.next ? (m.e1nk && m.e1nk !== k) : m.k !== k) { delete x.mp; G.seq++; } } }; }
  // "for as long as this creature remains on the battlefield, …": over when it is not
  EXP.e1Check = () => { for (const pl of G.players) for (const x of pl.z.battlefield) if (x.e1till) { const t = x.e1till, s = t.src != null ? findInst(t.src) : null, ok = t.tapsrc != null ? (q => !!q && q.zone === 'battlefield' && q.x.tapped)(findInst(t.tapsrc)) : t.src != null ? s && s.zone === 'battlefield' : t.ctr ? (x.counters || {})[t.ctr] > 0 : true; if (!ok || !x.cl) { delete x.e1till; if (x.cl) { delete x.cl; delete x.clT; } bandSync(x); G.seq++; } } };

  // "Roll a d20." in a sentence of its own: what follows speaks of the result
  if (A.eng) { const en0 = A.eng; A.eng = async (X, n) => { const s = n.prog && n.prog.steps.length === 1 && !n.prog.T.length && n.prog.steps[0]; if (s && s.op === 'roll' && !s.cond) return A.roll(X, { n: 1, d: +s.n || 20 }); return en0(X, n); }; }

  // a spell changes hands while it is on the stack
  const e1CtrlSpell = (X, r, p) => { if (r.p === p || r.zone !== 'stack') return; const a = G.players[r.p].z.stack, i = a.indexOf(r.x); if (i < 0) return; a.splice(i, 1); G.players[p].z.stack.push(r.x); G.seq++; say(X, nm(p) + ' gains control of ' + r.x.card.name); };
  // "gains all activated abilities of …": the lines of that card with a cost and a colon
  const e1Gain = async (X, uid, card) => { const ab = String(card.text || '').split('\n').map(l => l.replace(rx(' ?\\([^)]*\\)', 'g'), '').trim()).filter(l => rx('^[^":]*(?:\\{[^}]+\\}|Sacrifice|Discard|Pay|Tap|Remove|Exile|Return|Put)[^":]*: ', '').test(l)).map(l => l.split(card.name).join('this creature')); if (!ab.length) { say(X, card.name + ' has no activated abilities'); return; } mention(X, [uid]); await doit(X, { a: 'pump', s: { q: 'it' }, kw: { kw: [], ab }, dur: 'eot' }); };
  const e1_seats1 = (X, q) => (q.k === 'dealt' ? (X.seats || []).slice() : []);

  // "Destroy target creature if it has mana value 2 or less": "it" is the target, which nothing has mentioned yet
  const e1_if0 = A.if, e1_firstT = n => { if (!n || typeof n !== 'object') return -1; if (n.a === 'eng' && n.prog && n.prog.T && n.prog.T.length) return n.off || 0; if (n.q === 'target' && n.ti != null) return n.ti; for (const k in n) if (k !== 'h' && k !== 'st') { const i = e1_firstT(n[k]); if (i >= 0) return i; } return -1; };
  A.if = async (X, n) => { if (n.c && n.c.e1t) { const i = e1_firstT(n.s), t = i >= 0 ? (X.c.tg || [])[i] : null; if (t && t.k !== 'player' && t.uid != null && ref(t.uid)) mention(X, [t.uid]); } return e1_if0.call(A, X, n); };
  // "Whenever you cast a spell that targets only ~ / only a single creature …": null = not one of these wordings
  EXP.e1Only = (w, f, y, q) => {
    const m = String(w).match(rx('^only (~|this creature|this permanent|(?:a single )?(.+?))$')); if (!m) return null;
    const tg = (Array.isArray(f.x.tg) ? f.x.tg : []).filter(Boolean), ks = [...new Set(tg.map(t => (t.k === 'player' ? 'p' + t.p : t.uid)))]; if (ks.length !== 1) return false;
    if (rx('^(?:~|this creature|this permanent)$').test(m[1])) return ks[0] === y.uid;
    const t = tg[0]; return m[2].split(rx(' or (?:an? |a single )?')).some(k => { if (rx('^player$').test(k)) return t.k === 'player'; if (rx('^opponent$').test(k)) return t.k === 'player' && t.p !== q; const F = FILT(k.replace(rx('^(?:an? |one )'), '')), r = t.k === 'player' ? null : ref(t.uid); return !!F && !!r && r.zone === 'battlefield' && fit(newX({ p: q, src: y, srcUid: y.uid, name: y.card.name, x: 0 }, { T: [] }), F, r); });
  };

  A.e1note = async X => { const s = ref(X.src), n = ((X.c || {}).e1act || {}).colN || {}, l = Object.keys(n); if (!s || !l.length) return; s.x.e1note = l[0]; G.seq++; say(X, 'the mana spent was {' + l[0] + '}'); };
  A.e1noted = async X => { const s = ref(X.src), c = s ? s.x.e1note : X.c.src && X.c.src.e1note; if (!c) return; poolOf(G.players[X.by])[c]++; X.c.addedMana = c; G.seq++; say(X, nm(X.by) + ' adds {' + c + '}'); };

  /* ----- mana with a rule on it: "Spend this mana only to cast Dragon spells or activate abilities of Dragons", "This mana can't be spent to cast nonartifact spells",
     and mana that does something when it is spent ("When you spend this mana to cast a Dragon creature spell, scry 2"). The rule is a readable phrase, kept with the mana. ----- */
  const E1PH = new Map(), E1COLW = { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G', w: 'W', u: 'U', b: 'B', r: 'R', g: 'G' };
  const e1Wds = s => { const o = []; for (let w of String(s || '').split(' ').filter(Boolean)) { if (!rx("^[a-z][a-z'-]*$").test(w)) return null; o.push(w); } return o.length <= 4 ? o : null; };
  const e1Itm = s => {                                         // "a creature spell with mana value 4 or greater", "Dragon", "your commander"
    const o = {}, W = { any: 0 }; let m; s = s.replace(rx('^(?:an? |the )'), '');
    if (s === 'your commander') return { cmd: 1, sp: 1 };
    if (!(m = s.match(rx('^(.*?) ?\\bspells?\\b ?(.*)$')))) { o.w = e1Wds(s); return o.w && o.w.length ? o : null; }
    o.sp = 1; o.w = e1Wds(m[1]); if (!o.w) return null; const q = m[2]; let k;
    if (!q) return o;
    if (q === 'of the chosen type') o.anyT = 1; else if ((k = q.match(rx("^of the type ([a-z' -]+)$")))) o.w.push(...(e1Wds(k[1]) || ['?']));
    else if (q === 'of that color' || q === 'of the chosen color') o.anyC = 1; else if ((k = q.match(rx('^of the color (white|blue|black|red|green)$')))) o.w.push(k[1]);
    else if ((k = q.match(rx('^with mana value (\\d+) or (greater|less)$')))) o[k[2] === 'greater' ? 'lo' : 'hi'] = +k[1];
    else if (rx('^with \\{x\\} in (?:their|its) mana costs?$').test(q)) o.x = 1;
    else if (rx("^(?:that's|that are) one or more colors without \\{x\\} in (?:its|their) mana costs?$").test(q)) { o.col = 1; o.nox = 1; }
    else if (q === "you don't own") o.notown = 1;
    else if (q === 'from anywhere other than your hand') o.nz = 'hand'; else if ((k = q.match(rx('^from (?:your )?(hand|exile|graveyard)$')))) o.z = k[1];
    else if (rx('^with flashback from a graveyard$').test(q)) { o.z = 'graveyard'; o.kw = 'flashback'; }
    else if ((k = q.match(rx('^with exactly (one|two|three|four|five) colors$')))) o.nc = WORDN[k[1]];
    else if ((k = q.match(rx('^(?:with|that have|that has) (devoid|freerunning|foretell|flashback|cycling|kicker|morph)$')))) o.kw = k[1];
    else if (q === 'with no abilities') o.plain = 1;
    else if (rx('^that shares a creature type with your commander$').test(q)) o.share = 1;
    else return null;
    return o;
  };
  const E1SEP = '(?:,? and/or|,? or|,? and|,) (?!(?:greater|less|more)\\b)';
  const e1Itms = s => { s = s.replace(rx('^(an? |)([a-z]+) instant or sorcery'), (a, b, c) => b + c + ' instant or ' + c + ' sorcery'); const l = s.split(rx(E1SEP, 'g')).map(e1Itm); if (!l.length || l.some(o => !o)) return null; for (let i = l.length - 2; i >= 0; i--) if (!l[i].sp) l[i] = { ...l[i + 1], w: l[i].w }; return l.some(o => !o.sp) ? null : l; };
  const e1Cl = s => {
    let m;
    if ((m = s.match(rx('^cast (.+)$')))) { const l = e1Itms(m[1]); return l && { k: 'cast', l }; }
    if (rx('^activate (?:an ability|abilities)$').test(s)) return { k: 'abil' };
    if ((m = s.match(rx('^activate (?:an )?(equip|power-up) abilit(?:y|ies)$')))) return { k: 'abil', kind: m[1] };
    if ((m = s.match(rx('^activate (?:an ability|abilities) of (.+)$')))) { const l = m[1].split(rx(E1SEP, 'g')).map(q => { q = q.replace(rx('^(?:an? |the )'), ''); const c = rx(' ?\\b(?:sources?|permanents?) of the chosen type$'), t = q.match(rx(" ?\\bsources? of the type ([a-z' -]+)$")); if (c.test(q)) return { w: e1Wds(q.replace(c, '')), anyT: 1 }; if (t) q = q.slice(0, t.index) + ' ' + t[1]; return { w: e1Wds(q.replace(rx(' ?\\b(?:sources?|permanents?)$'), '')) }; }); return l.some(o => !o.w) ? null : { k: 'abil', l }; }
    if (rx('^unlock (?:a door|doors)$').test(s)) return { k: 'unlock' };
    if (rx('^(?:turn (?:a permanent|permanents|creatures|a creature)|pay a mana cost to turn a manifested creature) face up$').test(s) || s === 'pay a morph cost') return { k: 'faceup' };
    if (rx('^foretell (?:cards|a card from your hand)$').test(s)) return { k: 'foretell' };
    if (s === 'gain a class level') return { k: 'level' };
    if (s === 'pay a disturb cost') return { k: 'way', v: 'disturb' };
    if (s === 'pay a cost that contains {c}') return { k: 'c' };
    if (s === 'pay generic mana costs') return { k: 'gen' };
    return null;
  };
  // What happens as the mana is spent: how it is worded, and what it does with the spell
  const E1RID = [
    [rx('^scry (\\d)$'), m => 'Scry ' + m[1] + '.'], [rx('^you gain (\\d) life$'), m => 'You gain ' + m[1] + ' life.'], [rx('^draw a card$'), () => 'Draw a card.'],
    [rx("^scry X, where X is the number of times it's been cast from the command zone this game$"), () => 'cmdscry'],
    [rx('^copy that spell and you may choose new targets for the copy$'), () => 'copy'], [rx('^copy that spell or ability$'), () => 'copy'],
    [rx('^create a 1/1 red gremlin creature token$'), () => 'Create a 1/1 red Gremlin creature token.'],
    [rx('^(?:that spell|it) can\'t be countered$'), () => 'unc'], [rx('^(?:it|that spell) gains haste( until end of turn)?$'), m => (m[1] ? 'hasteT' : 'haste')], [rx('^it gains riot$'), () => 'riot'],
    [rx("^(?:that creature|it) enters with an additional \\+1/\\+1 counter on it$"), () => 'ctr'], [rx("^it enters with an additional \\+1/\\+1 counter on it and gains hexproof until your next turn$"), () => 'ctrhex'],
    [rx("^it enters with a number of additional \\+1/\\+1 counters on it equal to the number of times it's been cast from the command zone this game$"), () => 'ctrcmd']
  ];
  EXP.e1Phr = w => {                                           // null: a phrase this does not know (such mana is never counted as understood)
    const key = String(w || ''); if (E1PH.has(key)) return E1PH.get(key);
    let s = key.trim().toLowerCase(), r = null; const O = {};
    if (key.length < 320 && rx('^(?:to|not to|on|for anything;) ').test(s)) {
      let m; if ((m = s.match(rx("^(to cast .+), and that spell can't be countered$")))) { O.unc = 1; s = m[1]; }
      if ((m = s.match(rx('^for anything; if it is spent to (cast .+?)(?: or activate an ability)?: (.+)$')))) { const c = e1Cl(m[1]), q = E1RID.map(([re, f]) => { const g = m[2].match(re); return g ? f(g) : null; }).find(Boolean); if (c && q) r = { free: 1, on: c, do: q }; }
      else if (s === 'on costs that contain {x}') r = { l: [{ k: 'x' }] };
      else { if (s.startsWith('not ')) { O.not = 1; s = s.slice(4); } if (s.startsWith('to ')) { const l = s.slice(3).split(rx('(?:,? (?:or|and)|,) (?:to )?(?=(?:cast|activate|unlock|turn|foretell|gain|pay) )', 'g')).map(e1Cl); if (l.length && l.every(Boolean)) r = { ...O, l }; } }
    }
    if (E1PH.size > 400) E1PH.clear(); E1PH.set(key, r); return r;
  };
  const e1WOK = (l, c, x) => { const type = x ? typeOf(x) : String(c.type || '').split(' // ')[0], cs = colorsOf(c), ch = rx('\\bchangeling\\b').test(c.text || ''); return l.every(w => {
    if (w === 'colorless') return !cs.size; if (w === 'multicolored') return cs.size > 1; if (w === 'monocolored') return cs.size === 1; if (E1COLW[w]) return cs.has(E1COLW[w]); if (w === 'face-down') return !!(x && x.faceDown);
    if (w === 'outlaw' || w === 'outlaws') return ch || rx('\\b(?:Assassin|Mercenary|Pirate|Rogue|Warlock)\\b').test(type);
    const n = rx('^non-?(?!$)').test(w), v = n ? w.replace(rx('^non-?'), '') : w, has = [v, v.replace(rx('s$'), ''), v.replace(rx('ves$'), 'f')].some(q => q && new RegExp('\\b' + q + '\\b', 'i').test(type)) || (ch && !CTYPE.has(v)); return n ? !has : has; }); };
  const CTYPE = new Set(['creature', 'creatures', 'artifact', 'artifacts', 'enchantment', 'land', 'lands', 'instant', 'sorcery', 'planeswalker', 'battle', 'legendary', 'aura', 'equipment', 'saga', 'vehicle', 'lesson', 'shrine', 'room', 'omen', 'snow', 'kindred']);
  const e1ItOK = (o, d) => {
    const c = d.c, x = d.x || null; if (!c) return false; const w = (o.w || []).filter(q => q !== 'kicked');
    if (o.cmd) return !!(x ? x.cmdr : d.z === 'command');
    if ((o.w || []).includes('kicked') && !d.kick) return false; if (w.includes('face-down') ? !d.fd || !w.filter(q => q !== 'face-down').every(q => q === 'creature') : w.length && !e1WOK(w, c)) return false;
    const mv = (c.cmc != null ? +c.cmc || 0 : 0) + (d.xv || 0) * (String(c.mana || '').match(rx('\\{X\\}', 'g')) || []).length;
    if (o.anyT && !e1WOK(['creature'], c)) return false;
    if (o.lo != null && mv < o.lo) return false; if (o.hi != null && mv > o.hi) return false;
    if (o.x && !rx('\\{X\\}').test(c.mana || '')) return false; if (o.nox && rx('\\{X\\}').test(c.mana || '')) return false; if (o.col && !colorsOf(c).size) return false;
    if (o.notown && (!x || x.owner == null || x.owner === d.p)) return false;
    if (o.nz && d.z === o.nz) return false; if (o.z && d.z !== o.z) return false; if (o.nc && colorsOf(c).size !== o.nc) return false;
    if (o.kw && !new RegExp('(?:^|\\n)' + o.kw + '\\b', 'i').test(c.text || '')) return false;
    if (o.plain && String(c.text || '').replace(rx('\\([^)]*\\)', 'g'), '').trim()) return false;
    if (o.share) { const own = t => new Set(((String(t || '').split(' // ')[0].split('—')[1] || '').trim().split(' ')).filter(Boolean)), a = own(c.type); let hit = false; for (const pl of G.players) for (const z of ['command', 'battlefield', 'hand', 'graveyard', 'exile', 'stack']) for (const y of pl.z[z] || []) if (y.cmdr && y.owner === d.p) { const b = own(y.card.type); if ([...b].some(q => a.has(q)) || (b.size && rx('\\bchangeling\\b').test(c.text || '')) || (a.size && rx('\\bchangeling\\b').test(y.card.text || ''))) hit = true; } if (!hit) return false; }
    return true;
  };
  const e1ClOK = (cl, d, cost) => {
    if (cl.k === 'x') return !!d.hasX; if (cl.k === 'c') return cost.colored && cost.colored.some(q => q.length === 1 && q[0] === 'C'); if (cl.k === 'gen') return false;
    if (cl.k === 'cast') return d.k === 'cast' && cl.l.some(o => e1ItOK(o, d)); if (cl.k === 'way') return d.k === 'cast' && d.way === cl.v;
    if (cl.k === 'level') return d.k === 'abil' && d.x && rx('\\bClass\\b').test(typeOf(d.x)) && rx('Level \\d').test((d.ab || {}).label || '');
    if (cl.k !== 'abil') return d.k === cl.k || (d.k === 'abil' && d.ab && d.ab.kind === cl.k);
    if (d.k !== 'abil' || !d.ab || ['unlock', 'faceup'].includes(d.ab.kind)) return false; if (cl.kind) return cl.kind === 'equip' ? d.ab.kind === 'equip' : rx('^power-up').test(d.ab.label || '');
    return !cl.l || cl.l.some(o => d.x && e1WOK(o.anyT ? [...o.w, 'creature'] : o.w, cardNow(d.x), d.x));
  };
  // May this mana go into this payment? cost.e1p says what the payment is for; a payment that says nothing is no spell and no ability
  EXP.e1Spend = (only, cost) => { const r = EXP.e1Phr(only); if (!r) return false; if (r.free) return true; const d = (cost && cost.e1p) || (cost && cost.type ? { k: 'cast', c: { type: cost.type, name: '' } } : { k: '' }), ok = r.l.some(q => e1ClOK(q, d, cost || {})); return r.not ? !ok : ok; };
  EXP.e1Rule = l => { const o = { unc: 0, on: [] }; for (const q of l) { const r = EXP.e1Phr(q); if (r && r.unc) o.unc = 1; if (r && r.free) o.on.push(String(q)); } return o.unc || o.on.length ? o : null; };
  // The mana spent on this spell had something to say about it
  const e1cmdN = (x, p) => ((G.players[p].tax || {})[taxName(x.card)] || 0);
  EXP.e1Rode = (f, p, cost, rl, name) => {
    if (rl.unc) { f.x.unc = true; log(f.x.card.name + " can't be countered (the mana spent on it)", 't'); }
    const seen = new Set(); for (const q of rl.on) { const r = EXP.e1Phr(q); if (!r || !e1ClOK(r.on, { ...(cost.e1p || {}), k: 'cast' }, cost)) continue; if (['unc', 'haste', 'hasteT', 'riot'].includes(r.do) && seen.has(r.do)) continue; if (rx(' orb |anything').test(q) && seen.has(q)) continue; seen.add(r.do); seen.add(q);
      const ent = o => (f.x.e1ent = f.x.e1ent || []).push({ ctr: [], p, ...o }), said = t => log(f.x.card.name + ' ' + t + ' (the mana spent on it)', 't');
      if (r.do === 'unc') { f.x.unc = true; said("can't be countered"); } else if (r.do === 'haste' || r.do === 'hasteT') { ent({ kw: 'haste', T: r.do === 'hasteT' }); said('gains haste'); } else if (r.do === 'riot') { ent({ riot: 1 }); said('gains riot'); }
      else if (r.do === 'ctr' || r.do === 'ctrhex') { ent({ ctr: [{ kind: '+1/+1', n: 1 }], hex: r.do === 'ctrhex' }); said('will enter with an additional +1/+1 counter'); }
      else if (r.do === 'ctrcmd') { const n = e1cmdN(f.x, p); if (n) { ent({ ctr: [{ kind: '+1/+1', n }] }); said('will enter with ' + n + ' additional +1/+1 counter' + (n > 1 ? 's' : '')); } }
      else if (r.do === 'copy') pushAbility(f.x, p, 'Copy that spell. You may choose new targets for the copy.', { kind: 'trig', ctx: { caster: p, spell: f.x.uid } });
      else if (r.do === 'cmdscry') pushAbility(f.x, p, 'Scry ' + Math.max(1, e1cmdN(f.x, p)) + '.', { kind: 'trig', ctx: { caster: p, spell: f.x.uid } });
      else pushAbility(f.x, p, r.do, { kind: 'trig', ctx: { caster: p, spell: f.x.uid } }); }
  };
  // "Add {R}{R}. Spend this mana only to cast Room spells and unlock doors.": what was just added is taken out of the free mana and kept with its rule
  { const am0 = A.mana; A.mana = async (X, n) => { const po = { ...(G.players[X.by].pool || {}) }, r = await am0(X, n); const q = G.players[X.by].pool || {}; let got = ''; for (const c of ['W', 'U', 'B', 'R', 'G', 'C']) got += c.repeat(Math.max(0, (q[c] || 0) - (po[c] || 0))); X.e1add = { p: X.by, got }; return r; }; }
  const e1Added = X => { const c = X.c || {}, e = X.e1add || {}; return { p: e.p != null ? e.p : c.p != null ? c.p : X.by, got: e.got || X.addedMana || c.addedMana || '' }; };
  A.e1only = async (X, n) => { const { p, got } = e1Added(X), pl = G.players[p]; if (!pl || !got) return; const po = poolOf(pl); let k = 0; for (const ch of got) if (po[ch] > 0) { po[ch]--; k++; pl.rpool = [...(pl.rpool || []), { c: ch, only: n.v }]; } X.c.addedMana = ''; X.e1add = null; X.e1kept = { p, got }; G.seq++; if (k) say(X, 'that mana ' + (n.v.startsWith('not ') ? "can't be spent " + n.v.slice(4) : 'can be spent only ' + n.v)); };
  // "Until end of turn, you don't lose this mana as steps and phases end": just that mana (or one colour), not the rest of the pool
  A.e1keep = async (X, n) => { const e = X.e1kept || e1Added(X), pl = G.players[e.p]; if (!pl) return; const k = turnKey(), l = (pl.e1keep || []).filter(q => q.t === k); l.push({ t: k, cb: n.cb || 0, ...(n.col ? { col: n.col } : { got: e.got }) }); pl.e1keep = l; say(X, pl.name + " doesn't lose " + (n.col ? 'unspent ' + n.cw + ' mana' : 'that mana') + ' as steps ' + (n.cb ? 'end until end of combat' : 'and phases end this turn')); };
  EXP.e1Stay = (pl, now, ph) => { const l = (pl.e1keep || []).filter(q => q.t === now && (!q.cb || rx('^(?:begin|attack|block|damage|combat)').test(ph))); if (!l.length) { delete pl.e1keep; return null; } const o = {}; for (const c of ['W', 'U', 'B', 'R', 'G', 'C']) { const have = ((pl.pool || {})[c] || 0) + (pl.rpool || []).filter(e => e.c === c).length; o[c] = l.some(q => q.col === c) ? have : Math.min(have, l.reduce((a, q) => a + (q.got ? [...q.got].filter(k => k === c).length : 0), 0)); } return o; };

  /* ----- what a card says about casting itself: "You may cast this spell as though it had flash if it targets a permanent you control", "You may exile a red card with mana value X from your hand rather than pay this spell's mana cost" ----- */
  let E1NF = 0; const e1OwnOf = memo(t => t.split('\n').map(l => e1OwnL(l)).filter(q => q && q.k !== 'core')), e1OwnC = c => (rx('flash|rather than pay|during your turn|during turns other|it also costs|when you cast this spell|if this spell is ').test(c.text || '') ? e1OwnOf(String(c.text).replace(rx('\\s*\\([^)]*\\)', 'g'), '').split(String(c.name).split(' // ')[0]).join('~')) : []);
  const e1OX = (c, p, x) => { const X = newX({ p, src: x || null, srcUid: x ? x.uid : -1, name: c.name, x: 0 }, { T: [] }); X.by = p; return X; };
  const e1FlOK = (q, c, p) => { const X = e1OX(c, p);
    if (q.tgt) { const f = FILT(q.tgt); return ['battlefield', 'stack'].some(z => everyone(z).some(r => fit(X, { h: f.h, mods: f.mods }, r))); } if (q.xhi != null) return true;
    if (q.tap) return e1Own(X, p, 'battlefield', FILT(q.tap)).filter(r => !r.x.tapped).length >= q.n;
    if (q.behold) return e1Own(X, p, 'battlefield', FILT(q.behold)).length + e1Own(X, p, 'hand', FILT(q.behold + ' card')).length > 0;
    if (q.fight) return everyone('battlefield').some(r => r.x.atkP != null) && everyone('battlefield').some(r => r.x.blk != null); if (q.gymv) return new Set(G.players[p].z.graveyard.map(cmcOf)).size >= q.gymv;
    return cond(X, q.if); };
  const e1OwnFl = (c, p) => !E1NF && e1OwnC(c).some(q => q.k === 'flash' && e1FlOK(q, c, p));
  const e1Col = (r, w) => colorsOf(r.x.card).has(E1COL[w]);
  const e1TopN = (p, w, n) => G.players[p].z.graveyard.slice().reverse().map(x => ref(x.uid)).filter(r => r && e1Col(r, w)).slice(0, n);
  EXP.e1Alts = (c, p) => { const o = []; for (const q of e1OwnC(c)) {
    if (q.k === 'free1' && cond(e1OX(c, p), q.if)) o.push({ mana: '', kind: 'free', label: 'Nothing: without paying its mana cost (' + q.w + ')' });
    if (q.k === 'sh') { const l = G.players[p].z.hand.map(x => ref(x.uid)).filter(r => r && r.x.card !== c && e1Col(r, q.col)); if (l.length) o.push({ mana: '', kind: 'e1sh', label: 'Exile a ' + q.col + ' card with mana value X from your hand instead' }); }
    if (q.k === 'gy') { if (e1TopN(p, q.col, q.n).length === q.n) o.push({ mana: '', kind: 'e1gy', label: 'Exile the top ' + q.n + ' ' + q.col + ' cards of your graveyard instead' }); }
    if (q.k === 'opp') { if (cond(e1OX(c, p), q.if) && opponentsOf(p).length) o.push({ mana: '', kind: 'e1op', label: 'Have an opponent gain ' + q.n + ' life instead (' + q.w + ')' }); } } { const e = e1W('life').find(q => q.ps.includes(p)), k = cmcOf({ card: c }); if (e && G.players[p].life >= k) o.push({ mana: '', kind: 'own', co: { life: k, parts: [] }, words: 'pay ' + k + ' life', label: 'Pay ' + k + ' life instead (' + e.name + ')' }); } return o; };
  // "{2}{U}{U} less": a colour that is not in the cost comes off the generic part
  EXP.e1Less = (cost, c, p) => { let n = 0; for (const q of e1OwnC(c).flatMap(a => (a.also && !(typeof S2 === 'object' && S2 && S2.cost1) ? [a, { k: 'cost', ...a.also }] : [a]))) if (q.k === 'cost' && q.more) { if (G.active !== p) for (const t of q.mana.match(rx('\\d+', 'g'))) cost.generic += +t; } else if (q.k === 'cost' && (q.if ? cond(e1OX(c, p), q.if) : G.active === p)) for (const t of q.mana.match(rx('\\{[^}]+\\}', 'g'))) { const v = t.slice(1, -1).toUpperCase(); if (rx('^\\d+$').test(v)) { const k = Math.min(+v, cost.generic); cost.generic -= k; n += k; } else { const i = cost.colored.findIndex(a => a.length === 1 && a[0] === v); if (i >= 0) { cost.colored.splice(i, 1); n++; } else if (cost.generic > 0) { cost.generic--; n++; } } } return n; };
  const e1OwnCost = async o => {
    const { c, x, p, bot, pays, cf } = o, l = e1OwnC(c); if (!l.length) return null; const X = e1CX(o), P = G.players[p]; let note = '', X1 = null; const no = w => { if (!bot) toast(c.name + " can't be cast: " + w, 3600); return false; };
    if (cf.alt === 'e1sh') { const q = l.find(a => a.k === 'sh'), h = e1Own(X, p, 'hand', null, x.uid).filter(r => e1Col(r, q.col)), g = await ask.objs(X, p, h, 1, 1, 'exile which ' + q.col + ' card? Its mana value is X', 'low'); if (!g.length) return false; X1 = cmcOf(g[0].x); note = 'exile ' + cn(g[0]) + ' from hand (X is ' + X1 + ')'; pays.push(() => { if (findInst(g[0].uid)) moveInst(g[0].uid, p, 'exile'); log(P.name + ' exiles ' + cn(g[0]) + ' from their hand (instead of the mana cost of ' + c.name + ')', 't'); }); }
    else if (cf.alt === 'e1gy') { const q = l.find(a => a.k === 'gy'), g = e1TopN(p, q.col, q.n); if (g.length < q.n) return no('there are not enough ' + q.col + ' cards in the graveyard'); note = 'exile ' + g.map(cn).join(', '); pays.push(() => { for (const r of g) if (findInst(r.uid)) moveInst(r.uid, p, 'exile'); log(P.name + ' exiles ' + g.map(cn).join(', ') + ' from their graveyard (instead of the mana cost of ' + c.name + ')', 't'); }); }
    else if (cf.alt === 'e1op') { const q = l.find(a => a.k === 'opp'), t = await ask.player(X, p, 'which opponent gains ' + q.n + ' life?', opponentsOf(p).filter(i => !G.players[i].lost)); if (t == null) return false; note = G.players[t].name + ' gains ' + q.n + ' life'; pays.push(async () => { const Y = e1CX(o); Y.by = t; await A.life(Y, { n: q.n, sg: 1 }); }); }
    else if (cf.alt == null || cf.alt === '') { const n = o.opt.free || o.opt.nocost ? 0 : EXP.e1Less(o.cost, c, p); if (n) note = n + ' less (its own text)'; }
    // cast when only its own flash allows it: what that asks for
    const main = p === G.active && rx('^main').test(phase()) && !stackItems().length; if (!main && !o.opt.free && !o.opt.now && !rx('\\bInstant\\b').test(String(c.type).split(' // ')[0])) { E1NF = 1; let other; try { other = hasFlash(c, p); } finally { E1NF = 0; }
      const q = other ? null : l.filter(a => a.k === 'flash' && e1FlOK(a, c, p)).sort((a, b) => (a.if ? 0 : 1) - (b.if ? 0 : 1))[0];
      if (q && q.xhi != null && (X1 != null ? X1 : o.xv) > q.xhi) return no('it has flash only if X is ' + q.xhi + ' or less');
      if (q && q.tap) { const h = e1Own(X, p, 'battlefield', FILT(q.tap)).filter(r => !r.x.tapped), g = await ask.objs(X, p, h, q.n, q.n, 'tap ' + q.n + ' of these to cast it as though it had flash', 'low'); if (g.length < q.n) return false; e1Hold(g); note += (note ? ', ' : '') + 'tap ' + g.map(cn).join(', '); }
      if (q && q.behold) { const h = [...e1Own(X, p, 'battlefield', FILT(q.behold)), ...e1Own(X, p, 'hand', FILT(q.behold + ' card'), x.uid)], g = await ask.objs(X, p, h, 1, 1, 'behold a ' + q.behold + ': choose one you control or reveal one from your hand', 'high'); if (!g.length) return false; note += (note ? ', ' : '') + 'behold ' + cn(g[0]); cf.e1bh = 1; pays.push(() => log(P.name + (g[0].zone === 'hand' ? ' reveals ' : ' chooses ') + cn(g[0]) + ' (additional cost of ' + c.name + ')', 't')); }
      if (q && q.tgt) cf.e1fl = q.tgt; }
    return { note: note ? ' + ' + note : '', x: X1, kicked: false };
  };
  { const c0 = EXP.e1Cost; EXP.e1Cost = async o => { const a = await e1OwnCost(o); if (a === false) return false; if (a && a.x != null) o.xv = a.x; const b = await c0(o); if (b === false) return false; return a && b ? { note: a.note + (b.note || ''), x: b.x != null ? b.x : a.x, kicked: b.kicked } : a || b; }; }
  { const l0 = EXP.e1Late; EXP.e1Late = async o => { if (o.cf.e1fl) { const f = FILT(o.cf.e1fl), X = e1CX(o); if (!(o.tg || []).some(t => { const r = t && t.uid != null ? ref(t.uid) : null; return r && fit(X, { h: f.h, mods: f.mods }, r); })) { if (!o.bot) toast(o.c.name + ': cast at this time it has to target ' + o.cf.e1fl, 3600); return false; } } return l0(o); }; }

  /* ----- texts the old engine believes it carries out, but does not (or does wrongly): they go to this reader ----- */
  const E1OWN = [rx('^(?:if [^,]+, )?(?:you may )?copy this spell\\b'), rx('\\bfor each player, you may cast a card that player milled this way\\b'), rx("^until end of turn, you don't lose this mana as steps and phases end\\.?$"), rx('^choose up to X, where X is the number of times you chose a mode for that spell —'), rx('^you may pay (?:\\{[^}]+\\})+ up to \\w+ times\\. when you [^,]+, choose up to that many —')];
  EXP.e1Own = t => E1OWN.some(r => r.test(String(t || '')));

  /* ----- batch E: what the page asks for ----- */
  const e1TopOf = p => { const e = G.players[p].e1top; return e && e.t === turnKey() ? e : null; };
  EXP.e1AbL = e1AbL; EXP.e1Top = p => !!e1TopOf(p);
  EXP.e1Eff = t => !!e1Rd(String(t));
  EXP.e1May = (x, p) => { const w = x.mp && x.mp.e1if; if (!w) return true; if (w === 'rogue') return G.players[p].e1rog === turnKey(); if (w === 'my') return p === G.active; return false; };
  EXP.e1Atk = () => { const p = G.active; if (G.players[p].e1rog !== turnKey() && G.players[p].z.battlefield.some(x => x.atkP != null && isSub(x, 'Rogue'))) G.players[p].e1rog = turnKey(); };
  const e1NextCast = (f, p, zone) => { const e = e1W('fate').find(q => q.ps.includes(p) && e1Fits(q, f.x.card, p, zone)); if (e) { f.x.cf = { ...(f.x.cf || {}), e1fate: e.fate }; log(e.name + ': ' + String(f.x.card.name).split(' // ')[0] + ' returns to hand as it resolves', 't'); } };
  // an instant or sorcery for "when you next cast …, or activate a loyalty ability"; "until this card is cast from exile"
  const e1CastGone = (f, p, zone) => {
    if (zone === 'exile') for (const pl of G.players) for (const x of pl.z.battlefield) if (x.e1em === f.x.uid) { const w = x.e1emT || '{T}: Add {C}{C}.'; delete x.e1em; delete x.e1emT; const i = (x.abP || []).indexOf(w); if (i >= 0) x.abP.splice(i, 1); G.seq++; log(x.card.name + ' loses "' + w.slice(0, -1) + '"', 't'); }
    if ((G.e1rev || []).length && rx('\\b(?:Instant|Sorcery)\\b').test(String(f.x.card.type).split(' // ')[0])) for (const e of G.e1rev.filter(q => q.t === turnKey() && q.p === p)) { G.e1rev = G.e1rev.filter(q => q !== e); const s = findInst(e.src); pushAbility(s ? s.x : { uid: e.src, card: { id: 'ox', name: e.name } }, p, 'Copy that spell twice. You may choose new targets for the copies.', { kind: 'trig', ctx: { caster: p, spell: f.x.uid } }); }
  };
  A.e1nact = async (X, n) => { G.e1nact = (G.e1nact || []).filter(e => e.t === turnKey()).concat([{ t: turnKey(), p: X.me, w: n.w, n: n.t, name: X.c.name }]); say(X, 'the next ' + (n.w === 'mana4' ? 'nonmana ability paid with four or more mana' : n.w + ' ability') + ' of ' + nm(X.me) + ' this turn is copied' + (n.t > 1 ? ' twice' : '')); };
  EXP.e1ActDone = async (p, x, ab, st) => {
    const t = turnKey(), loy = !!(ab.cost && (ab.cost.loyalty != null || ab.cost.loyX)), exh = rx('(?:^| and )once$').test(ab.only || '');
    if (loy) G.players[p].e1loy = t;
    if (loy && x.e1loy2 === t) { delete x.e1loy2; delete x.loyT; }
    if (!st) return; let k = 0; const why = [];
    for (const e of (G.e1nact || []).filter(q => q.t === t && q.p === p && (q.w === 'loyalty' ? loy : q.w === 'mana4' ? !ab.mana && ((st.abil && st.abil.e1act) || {}).spentN >= 4 : exh))) { G.e1nact = G.e1nact.filter(q => q !== e); k += e.n; why.push(e.name); }
    if (!ab.mana) for (const y of G.players[p].z.battlefield) if (y.emblem && String(y.card.text || '').split('\n').some(l => rx(E1COPYAB).test(l))) { k++; why.push(y.card.name); }
    if (loy) for (const e of (G.e1rev || []).filter(q => q.t === t && q.p === p)) { G.e1rev = G.e1rev.filter(q => q !== e); k += 2; why.push(e.name); }
    if (k) { const X = newX({ p, src: x, srcUid: x.uid, name: why.join(', '), x: 0 }, { T: [] }); mention(X, [st.uid]); await A.copy(X, { o: { q: 'it' }, n: k }); say(X, 'that ability of ' + x.card.name + ' is copied' + (k > 1 ? ' ' + k + ' times' : '')); }
  };
  // what an ability costs less because of its own words (before the targets are chosen: tg null; afterwards: only what depends on them)
  EXP.e1AbCut = (ab, x, p, tg) => {
    if (!ab.effect || !rx('this ability costs').test(ab.effect)) return 0; const l = EXP.e1AbL(ab.effect); if (!l) return 0; let k = 0; const X = newX({ p, src: x, srcUid: x.uid, name: x.card.name, x: 0 }, { T: [] });
    for (const e of l) { if (!!e.tg !== !!tg) continue; if (e.tg) { const f = FILT(e.tg.w), hit = tg.filter(t => t && t.uid != null).map(t => ref(t.uid)).filter(r => r && fit(X, { h: f.h, mods: f.mods }, r)); if (hit.length < e.tg.n) continue; } if (e.deck) { let c = 0; for (const pl of G.players) for (const z in pl.z) for (const y of pl.z[z] || []) if (y.owner === p && !y.token && !y.emblem && !y.abil && !y.copy) c++; if (c < e.deck) continue; } if (e.c && !cond(X, e.c)) continue; k += e.n != null ? e.n : Math.max(0, num(X, e.q)); }
    return k;
  };
  EXP.e1AbCost = (ab1, x, p) => { const ab0 = ab1.e1host ? { ...ab1, cost: { ...ab1.cost, mana: (EXP.e1Host(x) || { mana: '{99}' }).mana } } : rx('you may tap an untapped creature you control rather than pay that mana').test(ab1.effect || '') ? { ...ab1, cost: { ...ab1.cost, mana: '{' + Math.max(0, parseCost(ab1.cost.mana).generic + parseCost(ab1.cost.mana).colored.length - G.players[p].z.battlefield.filter(y => !y.tapped && isCreature(y) && y.uid !== x.uid).length) + '}' } } : ab1, ab = e1AbMana(ab0, x, p), k = EXP.e1AbCut(ab, x, p, null); if (!k) return ab; const m = String(ab.cost.mana || ''), g = m.match(rx('\\{(\\d+)\\}')); return g ? { ...ab, cost: { ...ab.cost, mana: +g[1] - k > 0 ? m.replace(g[0], () => '{' + (+g[1] - k) + '}') : m.replace(g[0], () => '') } } : ab; };
  EXP.e1AbWhy = (ab, x, p, owner) => {
    if (ab.e1host) { const h = EXP.e1Host(x); if (!h || h.p !== p) return x.card.name + ': only the controller of the enchanted creature may activate that ability'; }
    { const w = e1AnyW(ab.effect || ''), n = x.card.name + ': that ability can be activated only '; if (w === 'sorc' && !(p === G.active && rx('^main').test(phase()) && !stackItems().length)) return n + 'as a sorcery'; if (w === 'upk' && phase() !== 'upkeep') return n + 'during an upkeep step'; if (w === 'turn' && p !== G.active) return n + "during that player's own turn"; if (w === 'draw' && !(p === G.active && phase() === 'draw')) return n + "during that player's own draw step"; }
    const t = ab.effect || ''; if (G.players[p].e1noab === turnKey() && !ab.mana) return G.players[p].name + " can't activate abilities that aren't mana abilities this turn";
    if (rx('only your opponents may activate this ability').test(t) && p === owner) return x.card.name + ': only the opponents of its controller may activate that ability';
    if (rx("you can't activate this ability during combat").test(t) && ['combat', 'attack', 'block', 'damage'].some(w => phase().includes(w))) return x.card.name + ": that ability can't be activated during combat";
    return '';
  };
  // "X is the mana value of that card.": X is not chosen
  EXP.e1FixX = (ab, x, p) => { if (!rx("(?:a copy of (?:the exiled|that) card|the copy without paying its mana cost)\\. X is the mana value of (?:that|the exiled) card").test(ab.effect || '')) return null; const X = newX({ p, src: x, srcUid: x.uid, name: x.card.name, x: 0 }, { T: [] }), r = heldBy(X).map(ref).filter(Boolean)[0]; return r ? cmcOf(r.x) : 0; };
  EXP.e1Tax = (x, tg, p) => (x.mp && x.mp.e1mav && !(tg || []).some(t => { const r = t && t.uid != null ? findInst(t.uid) : null; return r && r.zone === 'battlefield' && r.p === p && isCreature(r.x); }) ? 8 : 0);
  { const ck = EXP.e1Check; EXP.e1Check = () => { ck(); if (G.players[G.active]) EXP.e1Atk();
    G.players.forEach((pl, p) => {
      if (pl.e1wr) for (const x of pl.z.graveyard) if (!x.mp && rx('\\b(?:Artifact|Battle|Creature|Enchantment|Land|Planeswalker)\\b').test(String(x.card.type || '').split(' // ')[0])) x.mp = { p, k: turnKey(), keep: 1, gy: 1, e1wr: 1 };
      for (const z of ['exile', 'hand', 'library', 'battlefield']) for (const x of pl.z[z]) if (x.mp && x.mp.e1wr) delete x.mp;
    }); }; }

  /* ----- batch F ----- */
  // "a spell that targets only a single opponent or a single permanent an opponent controls"
  const e1OneFoe = (x, p) => { const l = (x.tg || []).filter(Boolean), k = new Set(l.map(t => (t.uid != null ? 'u' + t.uid : 'p' + t.p))); if (k.size !== 1) return false; const t = l[0], f = t.uid != null ? findInst(t.uid) : null, q = f ? f.p : t.p; return (f ? f.zone === 'battlefield' : t.uid == null) && opponentsOf(p).includes(q); };
  A.e1emb = async (X, n) => { for (const p of seatsOf(X, n.p)) { const y = inst(emblemCard(X.c.name, n.t), p, true); y.emblem = true; y.sick = false; G.players[p].z.battlefield.push(y); G.seq++; say(X, nm(p) + ' gets an emblem: "' + n.t + '"'); X.did = true; } };
  // "if a nontoken creature would enter and it wasn't cast, exile it instead" (this turn)
  // creatures that may not come in: where they go instead ('' = nothing is in the way)
  EXP.e1Cage = (x, from) => { const l = [].concat(G.e1cage || []).filter(e => e.t === turnKey()); if (!l.length || from === 'battlefield' || x.emblem || !rx('\\bCreature\\b').test(String(x.card.type || '').split(' // ')[0])) return ''; const nm1 = String(x.card.name).split(' // ')[0]; for (const c of l) { if (c.ex) { if (x.token || x.copy || !(from === 'exile' || (from === 'stack' && x.castFrom === 'exile'))) continue; log(c.name + ': ' + nm1 + " comes from exile, so it is shuffled into its owner's library instead", 't'); E1SHUF = x.owner; return 'library'; } if (from === 'stack' || x.token || x.copy) continue; log(c.name + ': ' + nm1 + ' was not cast, so it is exiled instead of entering', 't'); return 'exile'; } return ''; };
  // "For as long as ~ remains tapped, if a triggered ability of that creature triggers, it triggers an additional time."
  EXP.e1Twice = (src, q) => (G.players[q] ? G.players[q].z.battlefield.filter(y => y.e1tw && y.tapped && y.e1tw.uid === src.uid).map(y => y.card.name) : []);
  { const ck = EXP.e1Check; EXP.e1Check = () => { ck(); for (const pl of G.players) for (const x of pl.z.battlefield) if (x.e1tw && !x.tapped) { delete x.e1tw; G.seq++; } }; }

  // "Until that player's next end step, they may play that card"
  { const ck = EXP.e1Check; EXP.e1Check = () => { ck(); if (phase() === 'end') for (const pl of G.players) for (const x of pl.z.exile) if (x.mp && x.mp.e1es === G.active) { delete x.mp; G.seq++; } }; }

  /* ----- batch H ----- */
  // "This ability costs {4}{B} less to activate if …", "… {1} more to activate for each card in your hand": the cost as it is now
  const e1AbMana = (ab, x, p) => { const hc = x.chosenCol && ab.cost && COLOR_WORD[String(x.chosenCol).toLowerCase()], gn = hc && rx('spend only mana of the chosen color to activate').test(ab.effect || '') && String(ab.cost.mana || '').match(rx('\\{(\\d+)\\}')); if (gn && +gn[1]) return { ...ab, cost: { ...ab.cost, mana: ab.cost.mana.split(gn[0]).join(('{' + hc + '}').repeat(+gn[1])) } };
    const e = ab.effect && rx('this ability costs').test(ab.effect) ? e1AbM(ab.effect) : null; if (!e || !ab.cost) return ab; const X = newX({ p, src: x, srcUid: x.uid, name: x.card.name, x: 0 }, { T: [] }); if (e.c && !cond(X, e.c)) return ab; const k = e.q ? Math.max(0, num(X, e.q)) : 1; if (!k) return ab;
    let l = String(ab.cost.mana || '').match(rx('\\{[^}]+\\}', 'g')) || [], g = 0; l = l.filter(t => { const v = t.slice(1, -1); if (!rx('^\\d+$').test(v)) return true; g += +v; return false; });
    for (let i = 0; i < k; i++) for (const t of e.mana.match(rx('\\{[^}]+\\}', 'g'))) { const v = t.slice(1, -1); if (rx('^\\d+$').test(v)) g += e.more ? +v : -v; else if (e.more) l.push(t); else { const j = l.findIndex(a => a.toUpperCase() === t.toUpperCase()); if (j >= 0) l.splice(j, 1); else g--; } }
    return { ...ab, cost: { ...ab.cost, mana: (g > 0 ? '{' + g + '}' : '') + l.join('') || (ab.cost.mana ? '{0}' : '') } }; };
  EXP.e1AbMana = (ab, x, p) => { const a = e1AbMana(ab, x, p); if (a !== ab) log(x.card.name + ': this ability costs ' + a.cost.mana + ' to activate now', 't'); return a; };
  // creatures with flying that came in this turn
  { const ck = EXP.e1Check; EXP.e1Check = () => { ck(); const t = turnKey(); if (!G.e1fly || G.e1fly.t !== t) G.e1fly = { t, l: [] }; G.players.forEach((pl, p) => { for (const x of pl.z.battlefield) if (x.inT === t && !G.e1fly.l.some(q => q.u === x.uid) && isCreature(x) && kws(x, p).has('flying')) G.e1fly.l.push({ u: x.uid, p }); }); if (G.e1conv && G.e1conv.some(e => e.t !== t)) { G.e1conv = G.e1conv.filter(e => e.t === t); G.seq++; } if (G.e1lend && G.e1lend.some(e => e.t !== t)) { G.e1lend = G.e1lend.filter(e => e.t === t); G.seq++; } }; }
  // "When you cast this spell while you control your commander, …"
  { const c0 = EXP.e1Cast; EXP.e1Cast = async (f, p, zone) => { const r = await c0(f, p, zone); if (rx('when you cast this spell').test(f.x.card.text || '')) for (const l of trigLines(f.x.card)) { if (TRIG.castSelf.test(l)) continue; const o = e1CastW(l.replace(rx('\\.$'), '') + '.'); if (!o || (o.hand && zone !== 'hand') || (o.c && !cond(newX({ p, src: f.x, srcUid: f.x.uid, name: f.x.card.name, x: 0 }, { T: [] }), o.c))) continue; pushAbility(f.x, p, o.eff, { ctx: { caster: p, spell: f.x.uid }, kind: 'trig' }); } return r; }; }
  // shields: what is asked when a target is looked for (k: the keywords of permanent x, controlled by i; me: who is choosing; src: what is doing it)
  const e1SrcSp = src => { if (!src || !src.card || src.abil) return false; const f = findInst(src.uid); return !!f && f.zone !== 'battlefield'; };
  EXP.e1Det = (i, me) => i !== me && G.players[me] && G.players[me].e1det === turnKey();
  EXP.e1K = (k, x, i, me, src) => {
    if (G.players[i].e1veil === turnKey() && isCreature(x) && e1SrcSp(src) && [...colorsOf(src.card)].some(c => c === 'U' || c === 'B')) return new Set([...k, 'shroud']);
    if (k.has('shroud') && (x.e1open || []).some(e => e.t === turnKey() && e.p === me)) { k = new Set(k); k.delete('shroud'); }
    if (EXP.e1Det(i, me) && isCreature(x) && [...k].some(w => String(w).startsWith('hexproof'))) k = new Set([...k].filter(w => !String(w).startsWith('hexproof')));
    return k; };
  EXP.e1Unc = f => { if (f.x.abil || G.players[f.p].e1veil !== turnKey()) return ''; const l = stackItems(), s = l.length ? l.reduce((a, b) => { const st = G.stk || []; return st.indexOf(b.x.uid) > st.indexOf(a.x.uid) ? b : a; }) : null; return s && s.x.uid !== f.x.uid && !s.x.abil && [...colorsOf(s.x.card)].some(c => c === 'U' || c === 'B') ? "Autumn's Veil" : ''; };
  // lands that make other mana for a while
  EXP.e1Conv = (l, x) => { const f = findInst(x.uid); if (!f || f.zone !== 'battlefield' || !typeIs(typeOf(x), 'land')) return l; const t = turnKey(), es = (G.e1conv || []).filter(e => e.t === t), ch = fn => { l = l.map(a => ({ ...a, opts: [...new Set((a.opts || []).map(o => String(o).split('').map(fn).join('')))] })); };
    if (x.e1gnome) ch(c => (c === 'W' ? 'C' : c));
    for (const e of es) { if (e.k === 'col') ch(c => (c === 'C' ? c : e.col)); else if (e.k === 'moon') { if (!typeIs(typeOf(x), 'basic')) ch(() => 'C'); } else if (e.p !== f.p) continue; else if (e.k === 'deep') ch(() => 'U'); else if (e.k === 'own1') l = l.map(a => ({ ...a, opts: ['W', 'U', 'B', 'R', 'G'] })); }
    return l; };
  // casting out of the graveyard
  EXP.e1Esc = (c, p) => { const x = G.players[p].z.graveyard.find(q => q.card === c && q.e1esc && q.e1esc.t === turnKey()); return x ? { mana: String(c.mana || '').split(' // ')[0], n: x.e1esc.n, by: x.e1esc.by } : null; };
  EXP.e1Gy = (x, p) => { const c = x.card, gy = G.players[p].z.graveyard, ty = String(c.type || '').split(' // ')[0]; if (rx('from your graveyard by paying').test(c.text || '')) for (const l of String(c.text).split('\n')) { const q = e1OwnL(l.replace(rx('\\s*\\([^)]*\\)', 'g'), '')); if (q && q.k === 'gyalt' && cond(e1OX(c, p, x), q.if)) return { mana: q.mana, why: 'as long as ' + q.w }; } if (G.players[p].e1strip === turnKey() && gy[gy.length - 1] === x && rx('\\b(?:Instant|Sorcery)\\b').test(ty) && c.mana) return { mana: String(c.mana).split(' // ')[0], why: 'the top card of the graveyard' }; return null; };
  // paying to attack or block this turn
  EXP.e1Tax2 = k => { const l = (G.e1tax || []).filter(e => e.k === k && e.t === turnKey() && e.n > 0); return l.length ? { n: l.reduce((a, e) => a + e.n, 0), name: l.map(e => e.name).join(', ') } : null; };
  EXP.e1Blk = d => { const e = EXP.e1Tax2('block'); if (!e) return; G.players.forEach((pl, p) => { if (d != null && d !== p) return; const l = pl.z.battlefield.filter(x => x.blk != null && x.e1bt !== turnKey()); if (!l.length) return; for (const x of l) { const plan = planPayment(p, { colored: [], generic: e.n, xs: 0 }); if (!plan) { delete x.blk; delete x.blkX; log(x.card.name + " doesn't block: " + pl.name + " can't pay {" + e.n + '} (' + e.name + ')', 't'); continue; } x.e1bt = turnKey(); log(pl.name + ' pays {' + e.n + '} so ' + x.card.name + ' can block (' + e.name + '): ' + (applyPlan(p, plan) || 'mana from the pool'), 't'); } }); };
  EXP.e1NoBlk = (b, p) => { const e = EXP.e1Tax2('block'); if (!e || b.blk != null) return ''; const k = G.players[p].z.battlefield.filter(x => x.blk != null && x.e1bt !== turnKey()).length + 1; return planPayment(p, { colored: [], generic: e.n * k, xs: 0 }) ? '' : b.card.name + " can't block: its controller would have to pay {" + e.n + '} for each blocking creature (' + e.name + ')'; };
  EXP.e1AnyM = f => f.zone === 'library' && !!(G.players[f.p].e1top && G.players[f.p].e1top.any);
  EXP.e1NoLand = (c, p) => { const e = e1W('cant').find(q => q.land && q.ps.includes(p) && q.nms.includes(String(c.name || '').split(' // ')[0])); return e ? e.name + " says lands named " + c.name + " can't be played" : ''; };


  /* ----- batch I ----- */
  const E1C2 = {
    aurOn: X => { const us = [...X.it, ...X.those]; return us.some(u => (G.e1au || []).some(e => e.t === turnKey() && e.u === u && e.p === X.me) || G.players[X.me].z.battlefield.some(y => y.att === u && rx('\\bAura\\b').test(typeOf(y)))); },
    nosac: X => { const e = G.e1sacs, us = [...X.it, ...X.those].slice(0, 1); return !(e && e.t === turnKey() && us.some(u => e.l.includes(u))); },
    nohand: (X, c) => { if (G.players[X.me].e1hc === turnKey()) return false; if (!c.fly) return true; const s = ref(X.src); return !!s && !((s.x.counters || {}).flying > 0); },
    gyabove: X => { const s = ref(X.src); if (!s || s.zone !== 'graveyard') return false; const g = G.players[s.p].z.graveyard, y = g[g.findIndex(x => x.uid === s.uid) + 1]; return !!y && rx('\\bCreature\\b').test(String(y.card.type).split(' // ')[0]); },
  };
  EXP.e1Now = (w, p, x) => { const c = COND(w); if (!c) return null; const X = newX({ p, src: x || null, srcUid: x ? x.uid : null, name: x ? x.card.name : '', x: 0 }, { T: [] }); return !!cond(X, c); };
  { const c0 = EXP.e1Cast; EXP.e1Cast = async (f, p, zone) => {
    const tx = f.x.card.text || '', ty = String(f.x.card.type || '').split(' // ')[0]; if (zone === 'hand') G.players[p].e1hc = turnKey();
    if (rx('greatest power among creatures you controlled as you cast this spell').test(tx)) f.x.cf = { ...(f.x.cf || {}), gpc: Math.max(0, ...G.players[p].z.battlefield.filter(y => isCreature(y)).map(y => pt(y, p)[0])) };
    if (rx('modified creature you controlled as you cast this spell').test(tx)) { const q = QTY('the number of modified creatures you control'); f.x.cf = { ...(f.x.cf || {}), e1mod: q == null ? 0 : num(newX({ p, src: f.x, srcUid: f.x.uid, name: f.x.card.name, x: 0 }, { T: [] }), q) }; }
    const r = await c0(f, p, zone);
    for (const e of e1W('ent')) if (e.ps.includes(p) && e1Fits(e, f.x.card, p, zone)) (f.x.e1ent = f.x.e1ent || []).push({ ctr: [], p, trg: e.trg });
    for (const pl of G.players) for (const x of pl.z.battlefield) if (x.e1till && x.e1till.cast && rx('\\b' + x.e1till.cast + '\\b').test(ty)) { log(x.card.name + ' is itself again: a ' + x.e1till.cast.toLowerCase() + ' spell was cast', 't'); delete x.e1till; delete x.cl; delete x.clT; bandSync(x); G.seq++; }
    return r; }; }
  { const e0 = EXP.e1Entered; EXP.e1Entered = uid => { const r = ref(uid), l = ((r && r.x.e1ent) || []).filter(e => e.trg); const o = e0(uid); if (r && ref(uid) && ref(uid).zone === 'battlefield') for (const e of l) pushAbility(r.x, r.p, e.trg, { kind: 'trig', ctx: { ent: uid } }); return o; }; }
  // tapping artifacts and creatures for a card that may be cast "by waterbending"
  const e1WbOf = x => (x.mp && x.mp.e1wb ? { k: 'wb', n: cmcOf(x), txt: 'waterbend {' + cmcOf(x) + '}' } : null);
  EXP.e1Host = x => { const h = x.att != null ? findInst(x.att) : null; return h && h.zone === 'battlefield' ? { p: h.p, mana: String((h.x.base || h.x.card).mana || '').split(' // ')[0] || '{0}' } : null; };

  { const ck = EXP.e1Check; EXP.e1Check = () => { ck(); EXP.e1GyEnd(); }; }
  // "if they entered or were cast from a graveyard, … triggers only once each turn": a condition that is false now means it did not trigger at all
  EXP.e1IfNo = (src, q, text, ctx) => { const al = String(text).match(rx("^if it's the first instant spell, the first sorcery spell, or the first (\\w+) spell")), sp = al && ctx && ctx.spell != null ? ref(ctx.spell) : null;
    if (sp) { const by = G.casts && G.casts.key === turnKey() ? G.casts.by[q] || [] : [], ty = String(sp.x.card.type || '').split(' // ')[0]; return !['Instant', 'Sorcery', al[1]].some(w => { const r = new RegExp('\\b' + w + '\\b', 'i'); return r.test(ty) && by.filter(e => r.test(String(e).split('|')[0])).length <= 1; }); }
    const m = String(text).match(rx('^if ([^,]+), ')), c = m && COND(m[1].trim()); if (!c || c.c !== 'e1' || !['entcast', 'defme', 'sp', 'spn', 'src', 'nocol', 'ncols', 'cast', 'kw', 'own', 'add', 'kickN', 'timesN', 'from', 'gift', 'team'].includes(c.k)) return false;
    const en = src.ent, was = src.wasCf, wk = src.kickN; if (en && !was) { src.wasCf = en.cf || {}; if (en.kickN) src.kickN = en.kickN; }      // it is just entering: the facts of its casting are still on their way
    try { return !cond(newX({ ...(ctx || {}), p: q, src, srcUid: src.uid, name: src.card.name, x: 0, ...(ctx && ctx.ent != null ? { it: ctx.ent } : {}) }, { T: [] }), c); } finally { if (en && !was) { if (was === undefined) delete src.wasCf; else src.wasCf = was; if (wk === undefined) delete src.kickN; else src.kickN = wk; } } };
  // "spells" among cards that are not on the stack: cards that could be cast. "may cast spells" without a number: any number of them; "a spell … this turn": one
  // "a creature with the chosen name" in a rule that outlives its source: it keeps what was chosen
  { const f = A.rule; if (f) A.rule = async (X, n) => { await f(X, n); const l = G.players[X.me].z.battlefield, y = l[l.length - 1], s = (ref(X.src) || {}).x || X.c.src || {}; if (y && y.emblem && y.oxTill) for (const k of Object.keys(s)) if (k.startsWith('chosen') && y[k] === undefined) y[k] = s[k]; }; }
  // "For each creature card exiled this way, create a token … Sacrifice those tokens": those are the tokens of every round, not of the last one
  A.e1gather = async (X, n) => { const b = X.tags.created; await doit(X, n.s); if (X.tags.created && X.tags.created !== b) n.made.push(...X.tags.created); };
  for (const k of ['eachO', 'timesDo']) { const f = A[k]; if (f) A[k] = async (X, n) => { const made = []; await f(X, { ...n, s: { a: 'e1gather', s: n.s, made } }); if (made.length > 1) { X.tags.created = made; X.n = made.length; mention(X, made); } }; }
  // "Put one of them onto the battlefield … Put two of them onto the battlefield": the second time "them" are those still left
  { const f = A.move; A.move = async (X, n) => { const o = n.o; if (o && o.q === 'pick' && o.from && o.from.q === 'those' && X.pile && X.pile.length) { const l = refsOf(X, o.from); if (l.length && l.every(r => X.taken[r.uid] && r.zone === (n.to || {}).z) && X.pile.some(u => !X.taken[u])) n = { ...n, o: { ...o, from: { q: 'pile0' } } }; } return f(X, n); }; }
  function e1CastSp(X, n) {
    const o = n.o; if (!o || (o.q !== 'pick' && o.q !== 'choose')) return n; const many = o.hi && o.hi.q === 'x' && !X.x, sp = o.q === 'pick' && o.f && o.f.h && o.f.h.alts.some(a => a.some(q => q.k === 'spell'));
    if (!many && !sp && !(n.dur && o.hi === 1)) return n; const r = { ...n, o: { ...o, ...(many ? { lo: 0, hi: 999 } : {}) } };
    if (sp) r.o.f = { ...o.f, z: 'card', h: { card: true, alts: o.f.h.alts.map(a => { const b = a.filter(q => q.k !== 'spell'); return b.length ? b : [{ k: 'card' }]; }) } };
    if (n.dur && o.hi === 1) r.e1one = 1; return r;
  }
  // "each player searches …, puts them onto the battlefield, then shuffles": one player after the other does all of it; "them" is what that player found
  { const multi = q => q && q.a === 'by' && q.p && ['all', 'opps', 'others'].includes(q.p.p), said = q => rx('"q":"(?:those|it)"', '').test(JSON.stringify(q)), s0 = A.seq;
    const runs = l => { const out = []; for (let i = 0; i < l.length; i++) { let j = i; const k = multi(l[i]) && JSON.stringify(l[i].p); while (k && j + 1 < l.length && multi(l[j + 1]) && JSON.stringify(l[j + 1].p) === k) j++; if (j > i && l.slice(i + 1, j + 1).some(said)) { out.push({ a: 'e1each', p: l[i].p, l: l.slice(i, j + 1).map(q => q.s), keep: said(l[i]) }); i = j; } else out.push(l[i]); } return out; };
    // "an opponent discards any number of cards, then draws that many": one and the same opponent
    const same = n => { const l = []; for (const q of n.l) { const p = l[l.length - 1]; if (p && q && p.a === 'by' && q.a === 'by' && p.p && p.p.p === 'one' && JSON.stringify(p.p) === JSON.stringify(q.p)) l[l.length - 1] = { ...p, s: { a: 'seq', l: p.s.a === 'seq' ? [...p.s.l, q.s] : [p.s, q.s] } }; else l.push(q); } return l.length < n.l.length ? { ...n, l } : n; };
    A.seq = async (X, n0) => { const n = same(n0); return s0(X, n.l.some(multi) ? { ...n, l: runs(n.l) } : n); };
    A.e1each = async (X, n) => { const it = X.it, those = X.those, all = [], tot = []; let nn = 0; await A.by(X, { a: 'by', p: n.p, s: { a: 'e1one', l: n.l, f: async X => { X.it = n.keep ? it : []; X.those = n.keep ? those : []; let any = false; for (const q of n.l) { await doit(X, q); any = any || X.did; if (X.stop) break; } X.did = any; for (const u of [...X.those, ...X.it]) if (!all.includes(u)) all.push(u); nn += X.n || 0; } } }); if (all.length) { X.those = all; X.it = all.length === 1 ? all.slice() : all; } X.n = nn; };
    A.e1one = async (X, n) => n.f(X); }
  // "you may cast that card for as long as it remains exiled, and mana of any type …": a permission, not a question
  { const m0 = A.may; A.may = async (X, n) => { const s = n.s; if (s && s.a === 'seq' && s.l.length > 1 && s.l[0].a === 'cast' && s.l[0].dur && s.l.slice(1).every(q => q.a === 'anymana') && (n.who || {}).p === 'you' && !n.then && !n.els) return doit(X, s); return m0(X, n); }; }
  // the page's own "exile target spell": off the stack, and remembered as exiled with its source
  EXP.e1ExSp = (c, uid, say, moved) => { const f = findInst(uid); if (!f || f.zone !== 'stack') return false; const x = f.x; say('exiles ' + (x.abil ? 'an ability' : x.card.name)); if (x.abil) { removeFromStack(uid); return true; } for (const k of ['spent', 'tg', 'xv', 'kicked', 'modes', 'fb', 'cf']) delete x[k]; const copy = x.token || x.copy; moveInst(uid, x.owner, 'exile'); const s = c.src ? findInst(c.src.uid) : null; if (!copy) { moved.push(uid); if (s && s.zone === 'battlefield') s.x.oxEx = [...(s.x.oxEx || []), uid]; } G.seq++; return true; };

  // "…you may cast creature spells from your graveyard by foraging in addition to paying their other costs. … that creature enters with a finality counter on it."
  function e1ForMark(p) { const pl = G.players[p]; if (pl.e1for !== turnKey()) return; for (const x of pl.z.graveyard) if (!x.mp && !x.token && typeIs(String(x.card.type || '').split(' // ')[0], 'creature')) { x.mp = { p, k: turnKey(), cast: 1, gy: 1, e1for: 1 }; G.seq++; } }
  { const ck = EXP.e1Check; EXP.e1Check = () => { ck(); G.players.forEach((pl, p) => { if (pl.e1for) e1ForMark(p); }); }; }
  { const f = EXP.e1Cost; EXP.e1Cost = async o => {
    const { x, p, c } = o, m = x.mp; if (!(m && m.e1for && o.zone === 'graveyard') || o.opt.fb) return f(o);
    const got = await extraCostChoose({ parts: [{ k: 'forage' }] }, x, p, o.bot, c.name); if (!got) return false;
    const r = await f(o); if (r === false) return false;
    o.pays.push(() => { const t = extraCostPay(got, x, p); if (t) log(G.players[p].name + ' ' + t + ' (' + c.name + ')', 't'); }); o.cf.e1fin = 1;
    return { ...(r || { x: null, kicked: false }), note: ((r || {}).note || '') + ' + forage' };
  }; }
