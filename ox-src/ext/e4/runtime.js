
  /* ====================== e4: how it is carried out ====================== */
  const e4X = X => (X.snap.e4 = X.snap.e4 || {});                // what has to be remembered through the whole effect (it travels with X)
  const e4SEATS = {}, e4REFS = {}, e4MODS = {}, e4NUMS = {}, e4CONDS = {}, e4ST = {};      // more kinds, added further down
  const e4Actor = (X, u) => { const s = X.snap[u], f = findInst(u); return s ? (s.z === 'battlefield' || s.z === 'stack' ? s.p : s.o) : f ? f.x.owner : null; };
  const e4Seats = (X, p) => {
    const all = inOrder(G.players.map((_, i) => i).filter(alive)), l = p.opp ? all.filter(i => i !== X.me) : all;
    if (p.k === 'way') { if (p.v === 'drawn') return l.filter(i => ((e4X(X).drew || {})[i] || 0) > 0); if (!p.v || p.v === 'searched') return l.filter(i => (X.didP || (X.did && X.thatP != null ? [X.thatP] : [])).includes(i)); const us = (X.tags[p.v] || []).filter(u => { const r = ref(u) || ghost(X, u); return !p.f || (r && fit(X, { ...p.f, z: 'card', zw: null }, { ...r, past: 1 })); }); return l.filter(i => us.some(u => e4Actor(X, u) === i)); }
    if (p.k === 'voted') { const by = (e4X(X).by || {})[p.w] || []; return l.filter(i => by.includes(i)); }
    if (p.k === 'votedNot') { const by = e4X(X).by || {}, v = Object.keys(by).filter(w => w !== p.w).flatMap(w => by[w]); return l.filter(i => v.includes(i)); }
    if (p.k === 'atkP') return [...new Set(refsOf(X, p.o).map(r => (r.zone === 'battlefield' ? (r.x.atkPW != null && ref(r.x.atkPW) ? null : r.x.atkP) : (X.snap[r.uid] || {}).atk)).filter(v => v != null))];
    if (p.k === 'oppsOf' && p.o) { const r = refsOf(X, p.o)[0], q = r ? (r.zone === 'battlefield' ? r.p : (X.snap[r.uid] || r).p) : null; return q == null ? [] : inOrder(opponentsOf(q).filter(alive)); }
    if (e4SEATS[p.k]) return e4SEATS[p.k](X, p, l);
    if (p.k === 'oppsOf') return X.thatP == null ? [] : inOrder(opponentsOf(X.thatP).filter(alive));
    if (p.k === 'list') return (e4X(X)[p.v] || []).filter(i => l.includes(i));
    return [];
  };
  const e4Refs = (X, o, R) => {
    if (e4REFS[o.k]) return R(e4REFS[o.k](X, o));
    if (o.k === 'atkW') return R(refsOf(X, o.o).map(r => (r.zone === 'battlefield' ? r.x.atkPW : null)).filter(u => u != null && onBF(ref(u))));
    if (o.k === 'heldBut') { const b = X.it.length ? X.it : X.those; return R(heldBy(X).filter(u => !b.includes(u))); }
    if (o.k === 'mineRev') return R(((e4X(X).rev || {})[X.by] || {}).us || []);
    if (o.k === 'uids') return R(e4X(X)[o.v] || []);
    if (o.k === 'lastCard') { for (let i = X.hist.length - 1; i >= 0; i--) { if (X.hist[i][0] === -2) return []; const l = R(X.hist[i]).filter(r => r.zone !== 'battlefield' && r.zone !== 'stack' && (!o.f || headOK(X, o.f.h, { ...r, past: 1 }))); if (l.length) return l; } return []; }
    return [];
  };
  const e4Mod = (X, m, r) => {
    if (m.k === 'or') return m.fs.some(f => fit(X, f, r));
    if (m.k === 'ofT') { const t = X.typ || m.v; return typeIs(cardTy(X, r), String(t).toLowerCase()) || isSub(r.x, t); }
    if (m.k === 'typs') { const l = e4X(X).typs || []; return l.some(t => isSub(r.x, t)); }
    if (m.k === 'notWay') return !(X.tags[m.v] || []).includes(r.uid);
    if (m.k === 'st') return e4State(X, m.v, r);
    if (e4MODS[m.k]) return !!e4MODS[m.k](X, m, r);
    return false;
  };
  const e4State = (X, v, r) => (e4ST[v] ? !!e4ST[v](X, r) : false);
  const e4Num = (X, q, r) => {
    if (q.k === 'pow2') return Math.min(1024, 2 ** Math.max(0, Math.min(10, X.x)));
    if (q.k === 'other') return e4X(X).other || 0;
    if (q.k === 'start') return G.life0 || 40;
    if (q.k === 'votes') return ((e4X(X).by || {})[q.w] || []).length;
    if (q.k === 'fromBottom') return 1e6;
    if (e4NUMS[q.k]) return +e4NUMS[q.k](X, q, r) || 0;
    return 0;
  };
  const e4Cond = (X, c) => {
    const ps = G.players.map((_, i) => i).filter(alive), P = c.p ? seatsOf(X, c.p.p === 'one' ? { p: c.p.opp ? 'opps' : 'all' } : c.p) : [], best = v => P.some(p => ps.every(q => q === p || (c.lo ? (c.tie ? v(p) <= v(q) : v(p) < v(q)) : c.tie ? v(p) >= v(q) : v(p) > v(q))));
    if (e4CONDS[c.k]) return !!e4CONDS[c.k](X, c, P);
    if (c.k === 'life1') return best(p => G.players[p].life);
    if (c.k === 'hand1') return best(p => G.players[p].z.hand.length);
    if (c.k === 'atkMe') { const l = G.players[G.active].z.battlefield.filter(x => x.atkP === X.me && (c.pw || x.atkPW == null)); return G.active !== X.me && l.length >= c.n; }      // "those creatures" = the ones this attack was declared with; the trigger itself does not name them
    if (c.k === 'ringB') { const s = ref(X.src); return !!s && !!s.x.ringBearer; }
    if (c.k === 'ringN') return (+G.players[X.me].ring || 0) >= c.n;
    if (c.k === 'discT') return P.some(p => { const d = G.players[p].e4Disc; return !!d && d.k === turnKey() && d.n >= c.n; });
    if (c.k === 'inHand') return [...X.those, ...(X.tags.found || []), ...(X.tags.revealed || []), ...X.pile].some(u => { const f = findInst(u); return f && f.zone === 'hand'; });
    const by = e4X(X).by || {}, n = w => (by[w] || []).length;
    if (c.k === 'allVoted') { const l = e4X(X).voters || []; return l.length > 0 && l.filter(p => !c.opp || p !== X.me).every(p => (by[c.w] || []).includes(p)); }
    if (c.k === 'voteTop') { const o = Math.max(0, ...Object.keys(by).filter(w => w !== c.w).map(n)); return c.tie ? n(c.w) >= o : n(c.w) > o; }
    if (c.k === 'voteTie') { const v = Object.keys(by).map(n).sort((a, b) => b - a); return v.length > 1 && v[0] === v[1]; }
    if (c.k === 'end1') return !(G.e4Ends && G.e4Ends.k === turnKey() && G.e4Ends.n > 1);
    return false;
  };
  const e4Roll0 = A.roll, e4Choose0 = A.choose;
  // the votes a player has: one, and one more for each "While voting, you get an additional vote." / "…you may vote an additional time."
  const e4Votes = p => 1 + G.players[p].z.battlefield.filter(y => !y.faceDown && linesOf(y).some(l => rx('^while voting, you (?:may vote an additional time|get an additional vote)\\.?$').test(l))).length;
  const e4Record = (X, p, w) => { const E = e4X(X); E.by = E.by || {}; (E.by[w] = E.by[w] || []).push(p); X.votes = { ...(X.votes || {}), [w]: E.by[w].length }; };
  // d = what to put on a permanent from now on ("in addition to its other types")
  const e4Rec = (l, add, ptv) => { const cap = w => w[0].toUpperCase() + w.slice(1), T0 = l.filter(q => q.k === 'type').map(q => cap(q.v)), S0 = l.filter(q => q.k === 'sub').map(q => cap(e4Sg(q.v))), C0 = l.filter(q => q.k === 'col').map(q => q.v).join(''), P0 = l.filter(q => q.k === 'adj' && (q.v === 'legendary' || q.v === 'snow')).map(q => cap(q.v)); const d = {}; if (T0.length) d[add ? 'add' : 'only'] = T0; if (S0.length) d.sub = S0; if (P0.length) d.sup = P0; if (C0) d[add ? 'colAdd' : 'col'] = C0; if (l.some(q => q.k === 'adj' && q.v === 'colorless')) d.col = ''; if (ptv) d.pt = ptv; return d; };
  Object.assign(A, {
    async roll(X, n) { await e4Roll0(X, n); const E = e4X(X); E.rolls = { ...(E.rolls || {}), [X.by]: X.roll }; },
    async choose(X, n) { await e4Choose0(X, n); const E = e4X(X); if (n.w === 'color') E.cols = { ...(E.cols || {}), [X.by]: X.col }; if (n.w === 'ctype') E.typs = [...(E.typs || []), X.typ]; if (n.w === 'player' && X.chosenP != null) E.ch = [...(E.ch || []), X.chosenP]; if (n.w === 'number') E.nums = { ...(E.nums || {}), [X.by]: X.num }; },
    async e4Num(X, n) { X.n = X.num = n.l[Math.floor(Math.random() * n.l.length)]; const s = ref(X.src); if (onBF(s)) s.x.chosenNum = X.num; say(X, 'chosen at random: ' + X.num); },
    async e4Is(X, n) {
      const l = bfOf(await objs(X, n.o, { z: 'battlefield' })); X.did = l.length > 0; const eot = n.dur === 'eot', nxt = n.dur === 'next';
      for (const r of l) { const x = r.x, d = e4Rec(n.l, n.add, n.pt); if (n.cset || (d.only && d.only.length && !d.only.some(t => t === 'Creature' || t === 'Kindred' || t === 'Tribal'))) d.subSet = d.subSet || 'creature'; x.be = [...(Array.isArray(x.be) ? x.be : []), { t: eot ? turnKey() : '', d, ...(nxt ? { e4n: X.me } : {}) }]; if (n.kw && n.kw.length) { if (eot) x.kwT = [...new Set([...(x.kwT || []), ...n.kw])]; else x.kwP = [...new Set([...(x.kwP || []), ...n.kw])]; } if (n.ab && n.ab.length) { if (eot) x.abT = [...(x.abT || []), ...n.ab]; else x.abP = [...(x.abP || []), ...n.ab]; } bandSync(x); G.seq++; say(X, cn(r) + ' is now ' + (x.card.type || '') + (d.col != null || d.colAdd ? ' (' + ([...colorsOf(x.card)].join('') || 'colorless') + ')' : '') + (n.kw && n.kw.length ? ' with ' + n.kw.join(', ') : '')); }
      mention(X, l.map(r => r.uid));
    },
    async e4Fd(X, n) { const l = bfOf(X.it.length ? refsOf(X, { q: 'it' }) : refsOf(X, { q: 'those' })); for (const r of l) { if (!r.x.faceDown) { await A.e4Is(X, { o: { q: 'e4', k: 'uids', v: 'one' }, l: n.l, pt: n.pt, add: 0 }); continue; } const d = e4Rec(n.l, 0, n.pt); r.x.e4Fd = { type: [...(d.sup || []), ...(d.only || [])].join(' ') + (d.sub ? ' — ' + d.sub.join(' ') : ''), pt: n.pt || '', land: (d.sub || []).filter(s => BASICS.includes(s)) }; bandSync(r.x); G.seq++; say(X, 'the face-down permanent is a ' + (n.pt ? n.pt + ' ' : '') + r.x.e4Fd.type); } X.did = l.length > 0; },
    async e4Turn(X, n) { const l0 = await objs(X, n.o, { z: 'battlefield', verb: n.up ? 'turn face up' : 'turn face down', want: n.up ? 'high' : 'foe' }), ex = n.up ? l0.filter(r => r.zone === 'exile') : [], l = bfOf(l0); let k = 0; if (ex.length) { for (const r of ex) { delete r.x.hidBy; r.x.faceDown = false; delete r.x.oxFd; } say(X, 'turned face up: ' + ex.map(cn).join(', ')); G.seq++; X.did = true; X.n = ex.length; mention(X, ex.map(r => r.uid)); return; } for (const r of l) { if (n.up) { if (r.x.faceDown && turnFaceUp(r.x, r.p)) k++; } else if (!r.x.faceDown && !twoSided(r.x.base || r.x.card)) { note(X, r.uid); say(X, cn(r) + ' is turned face down: a 2/2 creature'); r.x.faceDown = true; r.x.fdK = 'morph'; bandSync(r.x); G.seq++; k++; } } X.did = k > 0; X.n = k; mention(X, l.map(r => r.uid)); },
    async e4Pl(X, n) { const life = rx('life').test(n.w), lo = rx('least|lowest').test(n.w), v = p => (life ? G.players[p].life : G.players[p].z.hand.length), all = G.players.map((_, i) => i).filter(p => alive(p) && !(n.opp && p === X.by)), b = lo ? Math.min(...all.map(v)) : Math.max(...all.map(v)), l = all.filter(p => v(p) === b), p = l.length > 1 ? await ask.player(X, X.by, 'choose a player with ' + n.w, l) : l[0]; X.chosenP = p; X.thatP = p; say(X, nm(X.by) + ' chooses ' + nm(p) + ' (' + n.w + ')'); },
    async e4NoBlk(X, n) { const p = X.thatP; for (const r of bfOf(await objs(X, n.o, { z: 'battlefield', want: 'high' }))) { const e = r.x.e4NoBlk && r.x.e4NoBlk.t === turnKey() ? r.x.e4NoBlk.p : []; r.x.e4NoBlk = { t: turnKey(), p: [...new Set([...e, p])] }; say(X, cn(r) + " can't be blocked by creatures " + nm(p) + ' controls this turn'); } },
    async e4Opt(X, n) { const k = String(X.opt || '').toLowerCase(); if (!k) { X.did = false; return; } await A.pump(X, { s: n.s, o: n.o, m: null, kw: { kw: [k], ab: [] }, dur: n.dur }); },
    async e4Sp(X, n) { const l = refsOf(X, { q: 'it' }).filter(r => r.zone === 'stack' && !r.x.abil); for (const r of l) { r.x.cf = { ...(r.x.cf || {}), [n.k]: true }; if (n.k === 'sunburst') r.x.e4Sun = 1; say(X, cn(r) + ' gains ' + n.k); } X.did = l.length > 0; },
    async e4Two2(X, n) { await A.roll(X, { a: 'roll', n: 2, d: n.d }); const r = (X.rolls || []).slice(), i = r.length > 1 && r[0] !== r[1] ? await ask.option(X, X.by, 'choose one result', r.map(String), r[0] >= r[1] ? 0 : 1) : 0; X.roll = r[i]; X.n = X.roll; e4X(X).other = r[1 - i]; say(X, nm(X.by) + ' chooses ' + X.roll + ' (the other result is ' + r[1 - i] + ')'); },
    async e4ChaosD(X) { const R = e4X(X).rolls || {}, hi = Math.max(0, ...Object.values(R)), ps = Object.keys(R).map(Number).filter(p => R[p] === hi && p !== X.me), s = ref(X.src); X.did = ps.length > 0; if (ps.length && onBF(s)) { s.x.e4NoAtk = { t: turnKey() + '/' + (G.batk || ''), p: ps }; say(X, cn(s) + " can't attack " + ps.map(nm).join(' or ') + ' this combat'); } },
    async e4OneCol(X) { const C = e4X(X).cols || {}, l = everyone('battlefield').filter(r => !r.x.emblem).filter(r => { const c = [...colorsOf(r.x.card)]; return c.length && !(c.length === 1 && C[r.p] && c[0] === COLOR_WORD[C[r.p]]); }); await A.exile(X, { o: { q: 'e4', k: 'uids', v: (e4X(X).one = l.map(r => r.uid), 'one') } }); },
    // an artifact, a creature, an enchantment … from among what a player controls: the rest is "not chosen"
    async e4Kinds(X, n) {
      const who = n.by === 'you' ? X.thatP : X.by, by = n.by === 'you' ? X.me : X.by, us = [], all = pool(X, { ...n.f, z: 'battlefield' }).filter(r => r.p === who);
      for (const f of n.l) { const l = all.filter(r => !us.includes(r.uid) && fit(X, { ...f, z: 'battlefield' }, r)); const s = await ask.objs(X, by, l, Math.min(1, l.length), 1, 'choose ' + f.txt + ' ' + nm(who) + ' controls', by === who ? 'high' : 'low'); us.push(...s.map(r => r.uid)); }
      X.e4Keep = [...(X.e4Keep || []), ...us]; X.e4F = n.f; X.tags.chosen = [...(X.tags.chosen || []), ...us]; X.did = true; X.n = us.length; mention(X, us); say(X, nm(by) + ' chooses ' + (us.map(u => cn(ref(u))).join(', ') || 'nothing') + (by === who ? '' : ' of ' + nm(who)));
    },
    async e4SacRest(X) { const keep = X.e4Keep || [], l = pool(X, { ...(X.e4F || { h: { alts: [[]] }, mods: [] }), z: 'battlefield', zw: null }).filter(r => r.p === X.by && !keep.includes(r.uid)); e4X(X).one = l.map(r => r.uid); await A.sac(X, { o: { q: 'e4', k: 'uids', v: 'one' } }); },
    async e4Next(X, n) { const E = e4X(X), was = E.ch || (X.chosenP != null ? [X.chosenP] : X.thatP != null ? [X.thatP] : []), l = G.players.map((_, i) => i).filter(p => alive(p) && !was.includes(p)); if (!l.length) { X.did = false; say(X, 'there is no other player to choose'); return; } const v = await ask.player(X, X.by, 'choose another player', l); E.ch = [...was, v]; X.thatP = v; say(X, nm(X.by) + ' chooses ' + nm(v)); await doit(X, n.s); },
    async e4Duel(X, n) {
      const E = e4X(X);
      if (n.k === 0) { const o = seatsOf(X, n.p)[0]; E.duel = {}; for (const p of [X.me, o]) { const x = p == null ? null : G.players[p].z.library[0]; if (!x) continue; note(X, x.uid); E.duel[p] = x.uid; tag(X, 'revealed', [x.uid]); say(X, nm(p) + ' reveals ' + x.card.name); } await show(X, Object.values(E.duel).map(ref).filter(Boolean), 'revealed'); X.did = true; return; }
      const ps = Object.keys(E.duel || {}).map(Number);
      for (const p of ps) { const q = ps.find(v => v !== p); if (n.k === 1) { const f = q != null && findInst(E.duel[q]), k = f ? cmcOf(f.x) : 0, b = X.by; X.by = p; if (k) await A.life(X, { sg: -1, n: k }); X.by = b; } else { const f = findInst(E.duel[p]); if (f && f.zone === 'library') { moveInst(f.x.uid, p, 'hand'); say(X, nm(p) + ' puts it into their hand'); } } }
    },
    async e4NoAb(X, n) { const l = bfOf(await objs(X, n.o, { z: 'battlefield', want: 'foe' })); for (const r of l) { note(X, r.uid); const x = r.x; if (x.noAb !== 'ever') { x.noAb = 'ever'; x.e4Ab = X.me; } delete x.kwT; delete x.kwP; delete x.abT; delete x.abP; bandSync(x); G.seq++; say(X, cn(r) + ' loses all abilities until ' + nm(X.me) + "'s next turn"); } X.did = l.length > 0; mention(X, l.map(r => r.uid)); },
    async e4BaseN(X, n) { for (const r of bfOf(refsOf(X, { q: 'it' }))) { r.x.be = [...(r.x.be || []), { t: '', d: { pt: n.p }, e4n: X.me }]; bandSync(r.x); say(X, cn(r) + ' has base power and toughness ' + n.p + ' until ' + nm(X.me) + "'s next turn"); } },
    // voting (rule 701.38): each player in turn order, starting with the controller of the effect
    async e4Vote(X, n) {
      const E = e4X(X), l0 = seatsOf(X, n.who), N = G.players.length, l = l0.slice().sort((a, b) => ((a - X.me + N) % N) - ((b - X.me + N) % N)), cap = t => e4Cap(t), verb = n.ch ? ' chooses ' : ' votes for ', res = [];
      E.by = {}; X.votes = {}; n.l.forEach(w => { E.by[w] = []; X.votes[w] = 0; }); E.voters = l; X.seats = l;
      for (const p of l) for (let k = n.ch ? 1 : e4Votes(p); k > 0; k--) { const w = n.l[await ask.option(X, n.ch ? p : e4Voter(p), n.ch ? 'choose one' : 'the vote of ' + nm(p), n.l.map(cap), p === X.me ? 0 : n.l.length - 1)]; e4Record(X, p, w); if (n.sec) res.push([p, w]); else say(X, nm(p) + verb + w); }
      for (const [p, w] of res) say(X, nm(p) + (n.ch ? ' chose ' : ' voted for ') + w);
      say(X, n.l.map(w => w + ' ' + E.by[w].length).join(', ')); X.did = l.length > 0;
      if (!n.ch && typeof e4Voted === 'function') e4Voted(X.me, E.by);
    },
    async e4Vote1(X, n) { const E = e4X(X); if (!E.by) { E.by = {}; n.l.forEach(w => { E.by[w] = []; }); E.voters = []; } E.voters.push(X.by); const w = n.l[await ask.option(X, e4Voter(X.by), 'the vote of ' + nm(X.by), n.l.map(e4Cap), X.by === X.me ? 0 : n.l.length - 1)]; e4Record(X, X.by, w); say(X, nm(X.by) + ' votes for ' + w); X.did = true; },
    async e4EachV(X, n) { const l = ((e4X(X).by || {})[n.w] || []).slice(); for (const p of l) { X.thatP = p; await doit(X, n.s); if (X.stop) return; } X.did = l.length > 0; },
    async e4DrawX(X, n) { const pl = G.players[X.thatP != null ? X.thatP : X.by]; pl.e4Draw = [...((pl.e4Draw || []).filter(e => e.t === turnKey())), { t: turnKey(), k: n.k, by: X.c.name }]; say(X, 'the next card ' + pl.name + ' would draw this turn is exiled from the top of their library instead'); },
    async e4GyEx(X) { G.players[X.by].e4GyX = { t: turnKey(), by: X.c.name }; say(X, 'cards that would be put into ' + nm(X.by) + "'s graveyard this turn are exiled instead"); },
    async e4Everybody(X) { for (const pl of G.players) if (!pl.lost) { pl.noLoseT = turnKey(); pl.e4NoLL = turnKey(); } say(X, 'this turn nobody can lose life, lose the game or win the game'); },
    async e4Beg(X) { G.e4Beg = { k: turnKey(), at: phase(), n: (G.e4Beg && G.e4Beg.k === turnKey() ? G.e4Beg.n : 0) + 1 }; say(X, 'there is an additional beginning phase after this phase'); },
    async e4End(X) { G.e4EndX = { k: turnKey(), n: (G.e4EndX && G.e4EndX.k === turnKey() ? G.e4EndX.n : 0) + 1 }; say(X, 'there is an additional end step after this one'); },
    async e4PerType(X, n) { const got = []; for (const t of ['artifact', 'battle', 'creature', 'enchantment', 'instant', 'kindred', 'land', 'planeswalker', 'sorcery']) { const l = refsOf(X, { q: 'pile0' }).filter(r => !got.includes(r.uid) && typeIs(String(r.x.card.type || '').split(' // ')[0], t)); if (!l.length) continue; const s = await ask.objs(X, X.by, l, 0, 1, 'a card for "' + t + '"', 'high'); got.push(...s.map(r => r.uid)); } await moveTo(X, got.map(ref).filter(Boolean), { z: n.to, w: { p: 'by' } }); },
    async e4Rev(X, n) { const l = await objs(X, n.o, { verb: 'reveal', want: 'high' }), us = l.map(r => r.uid); us.forEach(u => { X.taken[u] = 1; }); tag(X, 'revealed', us); X.did = us.length > 0; e4X(X).lastRev = us; say(X, nm(X.by) + ' reveals ' + (l.map(cn).join(', ') || 'nothing')); mention(X, us); },
    async e4Keep(X) { const E = e4X(X); E.rev = { ...(E.rev || {}), [X.by]: { us: (E.lastRev || []).slice(), pile: X.pile.slice() } }; },
    async e4Load(X) { const e = (e4X(X).rev || {})[X.by] || { us: [], pile: [] }; X.pile = e.pile.slice(); X.taken = {}; e.us.forEach(u => { X.taken[u] = 1; }); },
    async e4Rest(X, n) { const l = refsOf(X, { q: 'rest' }); if (l.length) await moveTo(X, l, n.to); },
    async e4ExRest(X, n) { const pile = X.pile.length ? X.pile.slice() : X.those.slice(), l = await objs(X, { q: 'pick', from: { q: 'those' }, lo: n.n, hi: n.n }, { verb: 'exile', want: 'high' }); e4X(X).one = l.map(r => r.uid); await A.exile(X, { o: { q: 'e4', k: 'uids', v: 'one' }, fd: n.fd }); const us = X.it.slice(); X.pile = pile; X.taken = {}; l.forEach(r => { X.taken[r.uid] = 1; }); const rest = refsOf(X, { q: 'rest' }); if (rest.length) await moveTo(X, rest, n.to); mention(X, us); X.did = us.length > 0; },
    async e4CmdHand(X, n) { const r = refsOf(X, n.o)[0]; X.did = !!r; if (r) { note(X, r.uid); moveInst(r.uid, r.x.owner, 'hand'); say(X, cn(r) + ' returns to its owner\'s hand'); mention(X, [r.uid]); } },
    async e4Until1(X) { const l = X.it.map(ref).filter(r => r && r.zone === 'exile'); for (const r of everyone('exile')) if (r.x.mp && r.x.mp.e4u === X.src && !X.it.includes(r.uid)) delete r.x.mp; for (const r of l) { r.x.mp = { p: X.by, k: turnKey(), keep: 1, e4u: X.src }; if (r.p !== X.by) holdExiled(r.x, X.by); } X.granted = l.map(r => r.uid); X.did = l.length > 0; if (l.length) say(X, nm(X.by) + ' may play ' + l.map(cn).join(', ') + ' until another card is exiled with ' + X.c.name); },
    async e4HandTop(X) { const pl = G.players[X.by], top = pl.z.library[0]; let w = 0; if (top && pl.z.hand.length) w = await ask.option(X, X.by, 'reveal a card from your hand or the top card of your library?', ['A card from my hand', 'The top card of my library'], 0); else if (top) w = 1; await A.reveal(X, { o: w ? { q: 'top', n: 1, w: { p: 'by' } } : { q: 'choose', f: { ...e4All(), z: 'hand', zw: { p: 'by' } }, lo: 1, hi: 1 } }); },
    async e4Two(X, n) { const l = await objs(X, n.o, { verb: 'move', z: 'hand', want: 'high' }), done = []; for (const r of l) { const w = await ask.option(X, n.own ? r.x.owner : X.by, 'where does ' + cn(r) + ' go?', n.t, 0); const s = X.it, t = await moveTo(X, [r], n.l[w]); done.push(...t); } X.did = done.length > 0; X.n = done.length; mention(X, done); },
    async e4Manif(X, n) { const l = n.n != null ? await ask.objs(X, X.by, everyone('hand').filter(r => r.p === X.by), num(X, n.n), num(X, n.n), 'manifest from your hand', 'low') : refsOf(X, { q: X.it.length ? 'it' : 'those' }).filter(r => r.zone !== 'battlefield'), us = []; for (const r of l) { note(X, r.uid); if (manifestCard(r.uid, X.by, 'manifest')) us.push(r.uid); } X.did = us.length > 0; X.n = us.length; tag(X, 'manifested', us); if (us.length) say(X, nm(X.by) + ' manifests ' + (us.length === 1 ? 'a card' : us.length + ' cards')); mention(X, us); },
  });
  EXP.e4TurnBegins = () => { const p = G.active; for (const pl of G.players) for (const z of ['battlefield', 'phased']) for (const x of pl.z[z] || []) { let ch = 0; if (x.e4Ab === p) { delete x.e4Ab; if (x.noAb === 'ever') delete x.noAb; ch = 1; } if (Array.isArray(x.be) && x.be.some(e => e && e.e4n === p)) { x.be = x.be.filter(e => !(e && e.e4n === p)); if (!x.be.length) delete x.be; ch = 1; } if (ch) bandSync(x); } };
  EXP.e4Cleanup = () => { for (const pl of G.players) pl.z.battlefield = pl.z.battlefield.filter(x => !(x.oxTill && x.oxTill.d === 'e4nextEnd' && x.oxTill.p === G.active && x.oxTill.k !== turnKey())); };


  // what "the rest" is: after somebody chose what they keep, their other permanents; after one of the cards looked at was exiled, the others
  const e4Rest = X => {
    if (X.e4F) return pool(X, { ...X.e4F, z: 'battlefield', zw: null }).filter(r => r.p === X.by && !(X.e4Keep || []).includes(r.uid)).map(r => r.uid);
    if (X.e4Old && X.e4Old.now === X.pile) return X.e4Old.pile.filter(u => !X.e4Old.taken[u] && !X.taken[u]);
    return null;
  };
  const e4Exiled = X => (Array.isArray(X.tags.exiled) ? X.tags.exiled.filter(u => { const f = findInst(u); return f && f.zone === 'exile'; }) : heldBy(X));
  const e4Exile0 = A.exile, e4Until0 = A.until, e4EachP0 = A.eachP, e4By0 = A.by;
  Object.assign(A, {
    async exile(X, n) { const p0 = X.pile, t0 = X.taken; await e4Exile0(X, n); const us = X.those; if (X.pile !== p0 && us.length && (p0.length > us.length || (us.length === 1 && p0.length === 1 && n.o && ['that', 'it'].includes(n.o.q))) && us.every(u => p0.includes(u))) { const t = { ...t0 }; us.forEach(u => { t[u] = 1; }); X.e4Old = { pile: p0, taken: t, now: X.pile }; } },
    // nothing was found: "that card" is nothing, not all the cards that were revealed
    async until(X, n) { await e4Until0(X, n); if (!X.did) { X.hist.push([-2]); X.it = [-2]; X.those = [-2]; } },
    // "For each player, choose …. Put those cards …": those are all of them together
    async eachP(X, n) { const all = [], h = X.hist.length, u = ['chooseO', 'mention', 'e4Kinds', 'exile'].includes(n.s.a); if (!u) return e4EachP0(X, n); await e4EachP0(X, { ...n, s: { a: 'e4Gather', s: n.s, to: all } }); if (all.length) { mention(X, [...new Set(all)]); if (n.s.a === 'exile') tag(X, 'exiled', all); } X.did = all.length > 0; },
    async by(X, n) { if (n.s.a === 'swapLife' && !n.s.b) { X.seats = await resolveSeats(X, n.p); if (X.seats.length > 1) await A.swapLife(X, n.s); return; }      // once for the two of them, not once for each
      if (n.s.a !== 'chooseO') return e4By0(X, n); const all = []; await e4By0(X, { ...n, s: { a: 'e4Gather', s: n.s, to: all } }); if (all.length > 1) mention(X, [...new Set(all)]); X.did = all.length > 0; },
    async e4Gather(X, n) { const h = X.hist.length; await doit(X, n.s); if (X.did && X.hist.length > h) n.to.push(...X.hist[X.hist.length - 1].filter(u => u >= 0)); },
    async e4TapX(X, n) { const l = pool(X, n.f).filter(onBF), s = await ask.objs(X, X.by, l.filter(r => !r.x.tapped), 0, l.length, 'tap any number (X is how many): ' + n.f.txt, 'high'); if (s.length) await eng1(X, { op: 'tap', all: setOf(s) }); X.x = s.length; X.n = s.length; X.did = s.length > 0; tag(X, 'tapped', s.map(r => r.uid)); say(X, 'taps ' + (s.map(cn).join(', ') || 'nothing') + ': X is ' + s.length); mention(X, s.map(r => r.uid)); },
    async e4Plane(X) { say(X, 'this is not a Planechase game: there is no plane to leave and no planar die, so nothing happens (rule 901.3)'); X.did = false; },
    async e4Dance(X) { const us = []; X.tags.exiled = []; for (let k = 0; k < 200; k++) { const pl = G.players[X.by], x = pl.z.library[0]; if (!x) break; const t = us.reduce((a, u) => a + cmcOf(findInst(u).x), 0); if (!(await ask.yes(X, X.by, 'exile the top card of your library? (so far ' + us.length + ' cards, total mana value ' + t + ')', t < 8))) break; note(X, x.uid); moveInst(x.uid, X.by, 'exile'); us.push(x.uid); say(X, nm(X.by) + ' exiles ' + x.card.name); } tag(X, 'exiled', us); X.pile = us.slice(); X.taken = {}; X.n = us.length; X.did = us.length > 0; mention(X, us); },
  });
  // an Aura that enters without having been cast: whoever puts it there chooses what it enchants (rule 303.4f); with nothing to enchant it stays where it is
  const e4AuraHost = async (X, x, p) => {
    const c = x.card, t = String(c.text || ''), m = t.match(rx('(?:^|\\n)Enchant ([^\\n(]+)')); if (!typeIs(String(c.type || '').split(' // ')[0], 'enchantment') || !rx('\\bAura\\b', '').test(String(c.type || '').split(' // ')[0]) || !m) return undefined;
    const w = m[1].trim().replace(rx('\\.$'), ''); if (rx('^(?:player|opponent)$').test(w)) { const l = G.players.map((_, i) => i).filter(i => alive(i) && (w === 'player' || i !== p)); if (!l.length) return null; return { pl: await ask.player(X, p, c.name + ': which player does it enchant?', l) }; }
    const f = FILT(w), me = X.me, by = X.by; X.me = p; X.by = p; let l; try { l = f && f.z === 'battlefield' ? pool(X, f) : f && f.h.card ? pool(X, f, 'graveyard') : []; } finally { X.me = me; X.by = by; }
    l = l.filter(r => r.uid !== x.uid && !(r.zone === 'battlefield' && protectedFrom(r.x, r.p, x))); if (!l.length) return null;
    const good = !rx("(?:gets? -|can't (?:attack|block|be untapped)|doesn't untap|loses all abilities|sacrifice|deals? \\d+ damage to)").test(t), b = X.by; const s = await ask.objs(X, p, l, 1, 1, 'what does ' + c.name + ' enchant?', good ? 'high' : 'foe'); return s[0] ? { u: s[0].uid } : null;
  };


  /* ---- third round ---- */
  const e4L = () => { const l = G.e4Mv; return l && l.k === turnKey() ? l.list : []; };                    // [{ u, fp, o, f, t, ty, nm, mn, mv, tk }] what changed zones this turn
  const e4Fake = (ty, nm1, mn, tk, p) => ({ uid: -9, p, zone: 'gone', past: 1, x: { uid: -9, owner: p, token: tk, counters: {}, card: { id: 'e4f-' + strHash(ty + nm1 + mn), name: nm1 || '', type: ty || '', mana: mn || '', cmc: 0, text: '', pt: '' } } });
  const e4EntN = (X, h, p, tk) => { const l = G.players[p].entL; return l && l.k === turnKey() ? l.list.filter(e => !(tk && /\bToken\b/.test(e.ty)) && headOK(X, h, (f => { if (e.fd) f.x.faceDown = true; return f; })(e4Fake(e.ty, '', '', 0, p)))).length : 0; };
  const e4GyT = (r, from) => { if (r.zone !== 'graveyard') return false; const l = e4L().filter(e => e.u === r.uid), e = l[l.length - 1]; return !!e && e.t === 'graveyard' && (!from || e.f === from) || !e && r.x.gyT === turnKey() && r.x.gyBf != null && (!from || r.x.gyBf === 1); };      // it was put into this graveyard this turn (from there)
  const e4Died = (X, o) => { const f = o.f; if (!f || f.z !== 'battlefield' || !(f.mods || []).some(m => m.m === 'fact' && m.f === 'gyBfT' && !m.not)) return null; const own = f.mods.find(m => m.m === 'own'), ctl = f.mods.find(m => m.m === 'ctrl'), rest = f.mods.filter(m => m !== own && m !== ctl && !(m.m === 'fact' && m.f === 'gyBfT')); if (rest.length) return null; return e4MvN(X, { f: 'battlefield', t: 'graveyard', h: f.h, other: o.other, ...(own ? { own: own.w } : {}), ...(ctl ? { ctl: ctl.w } : {}) }); };      // "the number of creatures that died this turn"
  const e4MvN = (X, q) => e4L().filter(e => (!q.ntk || !e.tk) && (!q.f || e.f === q.f) && (!q.nf || e.f !== q.nf) && (!q.t || e.t === q.t) && (!q.nt || e.t !== q.nt) && (!q.own || seatsOf(X, q.own).includes(e.o)) && (!q.ctl || seatsOf(X, q.ctl).includes(e.fp)) && (!q.other || (e.u !== X.src && !(X.c.tg || []).some(t => t && t.uid === e.u))) && !(e.tk && e.t === 'hand') && (!q.h || headOK(X, q.h, e4Fake(e.ty, e.nm, e.mn, e.tk, e.fp)))).length;
  Object.assign(e4CONDS, {
    mv: (X, c) => { const k = e4MvN(X, c.q), ok = OPS[c.op](k, c.n); if (ok && !X.n) X.n = k; return ok; },
    cycT: (X, c) => { const l = G.players[X.me].e4CycT; return !!l && l.k === turnKey() && l.n >= c.n; },
    cycG: (X, c) => ((G.players[X.me].e4Cyc || {})[String(X.c.name).split(' // ')[0]] || 0) >= c.n,
    entT: (X, c) => e4EntN(X, c.h, X.me) > 0,
    noLand: X => !(G.players[X.me].landsPlayed > 0),
    won: (X, c) => (e4X(X).won || 0) >= c.n,
    lifeN: (X, c) => { const s = ref(X.src), v = s && s.x.e4Life; return v != null && OPS[c.op](G.players[X.me].life, v); },
    srch: X => (e4X(X).srch || []).includes(X.by),
    atkBy: X => X.thatP != null && everyone('battlefield').some(r => r.p === X.thatP && r.x.atkP === X.me),
    match: X => { const v = Object.values(e4X(X).sec || {}); return v.length > 1 && v.every(q => q === v[0]); },
    amI: X => (e4X(X).hi || []).includes(X.me),
  });
  Object.assign(e4NUMS, {
    mv: (X, q) => e4MvN(X, q.w),
    hitters: (X, q) => { const l = G.e4Hit && G.e4Hit.k === turnKey() ? G.e4Hit.list : [], ps = seatsOf(X, q.p); return new Set(l.filter(e => ps.includes(e.p)).map(e => e.u)).size; },
    frac: (X, q) => { const v = num(X, q.a) / q.d; return q.up ? Math.ceil(v) : Math.floor(v); },
    intoHand: X => (X.tags.returned || []).filter(u => { const f = findInst(u); return f && f.zone === 'hand'; }).length,
    fewer: (X, q) => { const p = seatsOf(X, q.who)[0]; return p == null ? 0 : Math.max(0, q.n - G.players[p].z.hand.length); },
  });
  Object.assign(e4MODS, {
    mvd: (X, m, r) => e4L().some(e => e.u === r.uid && e.t === 'graveyard' && (!m.f || e.f === m.f) && (!m.nf || e.f !== m.nf)) && r.zone === 'graveyard',
    held: (X, m, r) => heldBy(X).includes(r.uid),
    atkS: (X, m, r) => r.zone === 'battlefield' && r.x.atkP != null && seatsOf(X, m.p).includes(r.x.atkP),
    loyab: (X, m, r) => !!(r.x.abil && r.x.abil.e4Loy),
    orz: (X, m, r) => m.fs.some(f => f.z === r.zone && (!f.zw || seatsOf(X, f.zw).includes(r.p)) && fit(X, f, r)),
  });
  Object.assign(e4ST, {
    adv: (X, r) => layoutOf(r.x.base || r.x.card) === 'adventure', dfc: (X, r) => ['transform', 'modal_dfc'].includes(layoutOf(r.x.base || r.x.card)), not2: (X, r) => colorsOf(r.x.card).size !== 2, two: (X, r) => colorsOf(r.x.card).size === 2,
    enchC: (X, r) => rx('(?:^|\\n)Enchant creature(?: \\(|\\n|$)').test(String(r.x.card.text || '')), embet: (X, r) => rx('(?:^|\\n)(?:embalm|eternalize)\\b').test(String(r.x.card.text || '')),
    fup: (X, r) => r.zone === 'exile' && r.x.hidBy == null && !r.x.faceDown, cmdr: (X, r) => !!r.x.cmdr, fd: (X, r) => !!r.x.faceDown, rampage: (X, r) => r.zone === 'battlefield' && linesOf(r.x).some(l => rx('^rampage \\d').test(l)),
  });
  e4REFS.gyBottom = (X, o) => seatsOf(X, o.w).map(p => G.players[p].z.graveyard[0]).filter(Boolean).map(x => x.uid);
  const e4As = async (X, p, fn) => { const b = X.by; X.by = p; try { return await fn(); } finally { X.by = b; } };      // player p does it
  const e4Life = (X, p, sg, n) => e4As(X, p, () => A.life(X, { sg, n }));
  const e4Top = (p, n) => G.players[p].z.library.slice(0, n).map(x => ref(x.uid));
  const e4On = (X, us, a, more) => { e4X(X).one = us; return A[a](X, { o: { q: 'e4', k: 'uids', v: 'one' }, ...(more || {}) }); };
  const e4Search0 = A.search;
  EXP.e4Say = async (p, x, text, tg) => { const c = { p, src: x, srcUid: x.uid, name: x.card.name, x: 0, tg: tg || [] }; if (tg && tg.some(Boolean)) { const pr = oxProgram(text) || effectProgram(text); await runProgram0(pr, { ...c, oxOut: {} }); } else await runText(newX(c, { T: [] }), text); render(); };
  Object.assign(A, {
    async search(X, n) { await e4Search0(X, n); if (n.z.includes('library')) { const E = e4X(X); E.srch = [...(E.srch || []), X.by]; } },
    async e4Wish(X) { X.did = false; mention(X, []); X.it = [-2]; say(X, 'a Commander game has no sideboard: ' + nm(X.by) + ' owns no card outside the game, so nothing is found (rule 903.11)'); },
    async e4Phase(X, n) {
      const E = e4X(X); if (n.tap) { for (const pl of G.players) for (const x of pl.z.phased || []) if ((E.ph || []).includes(x.uid)) x.phTap = 1; return; }
      if (!onBF(ref(X.src))) { X.did = false; return; } const l = bfOf(await objs(X, n.o, { z: 'battlefield', want: 'foe' })); E.ph = [];
      for (const r of l) if (phaseOut(r.x, r.p, X.c.name + ', until it leaves the battlefield')) { r.x.phSrc = X.src; E.ph.push(r.uid); } X.did = E.ph.length > 0; G.seq++;
    },
    async e4NoPh(X, n) { const l = bfOf(await objs(X, n.o, { z: 'battlefield' })); for (const r of l) { r.x.e4NoPh = { p: X.me, k: turnKey() }; say(X, cn(r) + " can't phase out until " + nm(X.me) + "'s next upkeep"); } X.did = l.length > 0; },
    async e4Gambit(X) { let w = 0, lost = 0; for (let k = 0; k < 60; k++) { if (w && !(await ask.yes(X, X.by, w + ' flip' + (w > 1 ? 's' : '') + ' won. Flip again? (losing a flip means the spell has no effect)', w < 2))) break; const win = Math.random() < 0.5; say(X, nm(X.by) + (win ? ' wins the flip' : ' loses the flip')); if (!win) { lost = 1; break; } w++; } e4X(X).won = lost ? 0 : w; X.n = lost ? 0 : w; X.did = !lost; },
    async e4NoteLife(X) { const s = ref(X.src); if (onBF(s)) s.x.e4Life = G.players[X.me].life; say(X, nm(X.me) + "'s life total is noted: " + G.players[X.me].life); },
    async e4Chaos(X, n) {
      const o = seatsOf(X, n.p)[0]; if (o == null) { X.did = false; return; } let v = 1;
      for (let k = 0; k < 40; k++) { const win = Math.random() < 0.5, a = win ? X.me : o, b = win ? o : X.me; say(X, nm(X.me) + (win ? ' wins' : ' loses') + ' the flip (stake: ' + v + ' life)'); await e4Life(X, a, 1, v); await e4Life(X, b, -1, v); v *= 2; if (G.players[a].life <= 0 || G.players[b].life <= 0) break; if (!(await ask.yes(X, a, 'flip again? The stake is now ' + v + ' life', G.players[a].life > 2 * v))) break; }
      X.did = true;
    },
    async e4WhenDies(X, n) { const l = bfOf(n.self ? [ref(X.src)].filter(Boolean) : X.it.length ? refsOf(X, { q: 'it' }) : refsOf(X, { q: 'those' })); X.did = l.length > 0; for (const r of l) { if (n.mine && r.x.owner !== X.me) { say(X, cn(r) + " can't be put into " + nm(X.me) + "'s graveyard: it belongs to " + nm(r.x.owner)); continue; } (G.delayed = G.delayed || []).push({ k: 'dies', t: turnKey(), src: X.src, p: X.me, text: n.t, only: r.uid, e4: 1 }); say(X, 'when ' + cn(r) + ' dies this turn: ' + nameText(X, n.t)); } },
    async e4Vill(X, n) { const l = seatsOf(X, n.p), b = X.by, w = X.thatP; X.seats = l; for (const p of l) { if (!alive(p)) continue; X.thatP = p; X.by = X.me; const i = await ask.option(X, p, 'a villainous choice', n.t.map(t => nameText(X, t)), Math.floor(Math.random() * 2)); say(X, nm(p) + ' chooses: ' + nameText(X, n.t[i])); await doit(X, n.l[i]); if (X.stop) break; } X.by = b; X.did = l.length > 0; },
    async e4OptR(X, n) { X.opt = n.l[Math.floor(Math.random() * n.l.length)]; X.did = true; say(X, 'chosen at random: ' + X.opt); },
    async e4Draft(X) { let us = (X.tags.exiled || []).filter(u => { const f = findInst(u); return f && f.zone === 'exile'; }); const N = G.players.length, ps = G.players.map((_, i) => (X.me + i) % N); for (let k = 0; k < 400 && us.length; k++) { const p = ps[k % N]; if (!alive(p)) { if (!ps.some(alive)) break; continue; } const l = us.map(ref).filter(Boolean), s = await ask.objs(X, p, l, 1, 1, 'choose one of the exiled cards to put onto the battlefield tapped', 'high'); if (!s.length) break; us = us.filter(u => u !== s[0].uid); await e4As(X, p, () => moveTo(X, s, { z: 'battlefield', w: { p: 'by' }, tap: 1 })); } X.did = true; },
    async e4Cloak(X, n) { const t = bfOf(refsOf(X, n.o)); X.did = false; if (!t.length) return; const us = [...t.map(r => r.uid), ...e4Top(X.by, 2).map(r => r.uid)]; for (const u of us) { note(X, u); moveInst(u, X.by, 'exile'); } const l = shuffle(us.filter(u => { const f = findInst(u); return f && f.zone === 'exile'; })), done = []; say(X, 'exiles ' + l.length + ' cards in a face-down pile and shuffles it'); for (const u of l) if (manifestCard(u, X.by, 'cloak')) done.push(u); say(X, nm(X.by) + ' cloaks ' + done.length + ' cards'); X.did = done.length > 0; X.n = done.length; tag(X, 'manifested', done); mention(X, done); },
    async e4Goad(X) { const l = bfOf(refsOf(X, { q: 'those' })); for (const r of l) { r.x.goad = { by: X.me, until: G.turn + 99999 }; say(X, cn(r) + ' is goaded for the rest of the game'); } X.did = l.length > 0; },
    async e4Deal(X) { const l = bfOf(refsOf(X, { q: 'those' })); let os = inOrder(opponentsOf(X.me).filter(alive)); const plan = []; for (const r of l) { if (!os.length) break; const p = await ask.player(X, X.me, 'which opponent gets ' + cn(r) + '?', os); os = os.filter(q => q !== p); plan.push([r.uid, p]); } for (const [u, p] of plan) await e4As(X, p, () => e4On(X, [u], 'control', { dur: 'ever' })); X.did = plan.length > 0; },
    async e4UpTo(X) { const ps = inOrder(G.players.map((_, i) => i).filter(alive)), h = p => G.players[p].z.hand.length, hi = Math.max(...ps.map(h)), need = ps.map(p => [p, hi - h(p)]).filter(e => e[1] > 0); for (const [p, k] of need) await e4As(X, p, () => A.draw(X, { n: k })); X.did = need.length > 0; },
    async e4Loy2(X) { const pl = G.players[X.me], w = pl.loyPlus && pl.loyPlus.k === turnKey() ? pl.loyPlus.n : 0; pl.loyPlus = { k: turnKey(), n: Math.max(1, w) }; say(X, nm(X.me) + ' may activate the loyalty abilities of their planeswalkers twice this turn'); },
    async e4Guide(X) {
      const p = X.me, os = opponentsOf(p).filter(alive), lib = G.players[p].z.library.map(x => ref(x.uid)); if (!os.length) { X.did = false; return; } say(X, nm(p) + ' reveals their library'); const o = await ask.player(X, p, 'which opponent chooses?', os), T = r => String(r.x.card.type || '').split(' // ')[0], us = [];
      for (const [w, ok] of [['a creature card', r => typeIs(T(r), 'creature')], ['a land card', r => typeIs(T(r), 'land')], ['a noncreature, nonland card', r => !typeIs(T(r), 'creature') && !typeIs(T(r), 'land')]]) { const s = await ask.objs(X, o, lib.filter(r => ok(r) && !us.includes(r.uid)), 1, 1, 'choose ' + w + ' for ' + nm(p) + ' to take', 'low'); us.push(...s.map(r => r.uid)); }
      tag(X, 'revealed', us); say(X, nm(o) + ' chooses ' + (us.map(u => cn(ref(u))).join(', ') || 'nothing')); mention(X, us); X.did = us.length > 0; await moveTo(X, us.map(ref), { z: 'hand', w: { p: 'ownx' } }); await A.shuffle(X, { w: { p: 'you' } });
    },
    async e4ExRes(X) { const l = refsOf(X, { q: 'it' }).filter(r => r.zone === 'stack' && !r.x.abil); for (const r of l) { r.x.toExile = true; r.x.e4Hold = X.src; say(X, cn(r) + ' will be exiled as it resolves'); } X.did = l.length > 0; },
    async e4RuleP(X, n) { const p = X.thatP; if (p == null) { X.did = false; return; } const y = inst(emblemCard(X.c.name, n.line), p, true); y.emblem = true; y.sick = false; y.oxTill = { d: n.dur, p: X.me, k: turnKey() }; G.players[p].z.battlefield.push(y); G.seq++; say(X, nm(p) + ': ' + n.line + ' (until ' + nm(X.me) + "'s next turn)"); },
    async e4Four(X, n) { await A.search(X, { w: { p: 'by' }, z: ['library'], o: { q: 'choose', f: { ...n.f, z: 'library', mods: [...n.f.mods.filter(m => m.m !== 'own'), { m: 'diff', of: 'name' }] }, lo: 0, hi: 4 } }); if (X.n !== 4) { X.tags.found = []; X.pile = []; X.taken = {}; X.did = false; X.n = 0; mention(X, []); X.it = [-2]; X.those = [-2]; say(X, 'it has to be exactly four cards: nothing is found'); } else { say(X, 'reveals ' + X.those.map(u => cn(ref(u))).join(', ')); tag(X, 'revealed', X.those.slice()); } },
    async e4Flash1(X, n) { (G.flashT = G.flashT || []).push({ t: turnKey(), p: X.by, what: n.k, e4n: e4CastN(X.by, n.k), e4k: n.k }); say(X, 'the next ' + n.k + ' card ' + nm(X.by) + ' plays this turn can be played as though it had flash'); },
    async e4Oath(X, n) {
      const p = X.thatP, cnt = (q, t, z) => G.players[q].z[z].filter(x => typeIs(z === 'battlefield' ? x.card.type || '' : String(x.card.type || '').split(' // ')[0], t) && !(z === 'battlefield' && x.emblem)).length;
      const v = q => (n.k === 'cr' ? cnt(q, 'creature', 'battlefield') : n.k === 'land' ? cnt(q, 'land', 'battlefield') : n.k === 'life' ? G.players[q].life : n.k === 'hand' ? G.players[q].z.hand.length : -cnt(q, 'creature', 'graveyard'));
      const l = p == null ? [] : opponentsOf(p).filter(q => alive(q) && v(q) > v(p)); if (!l.length) { X.stop = true; X.did = false; say(X, 'no opponent of ' + (p == null ? 'that player' : nm(p)) + ' can be chosen: nothing happens'); return; }
      const q = await ask.player(X, p, 'choose target player', l); e4X(X).second = [q]; say(X, nm(p) + ' chooses ' + nm(q)); X.did = true;
    },
    async e4Vessel(X) { for (const u of X.tags.exiled || []) { const f = findInst(u); if (f && f.zone === 'exile') f.x.mp = { p: f.x.owner, k: turnKey(), keep: 1, e4n: X.me }; } G.e4NoHand = { p: X.me, k: turnKey(), by: X.c.name }; say(X, 'until ' + nm(X.me) + "'s next turn, players may play the cards they exiled, and can't play cards from their hands"); X.did = true; },
    async e4PayX(X, n) { const hi = Math.max(0, num(X, n.max)); let k = 0; while (k < hi && k < 60 && planPayment(X.by, { colored: [], generic: k + 1, xs: 0 })) k++; X.did = false; if (!k) { say(X, 'X can be at most ' + hi + ': nothing is paid'); return; } const v = await ask.number(X, X.by, 'pay {X}: how much? (0 = do not pay)', 0, k, k); if (!v) { say(X, nm(X.by) + " doesn't pay"); return; } await A.pay(X, { mana: '{' + v + '}' }); if (!X.did) return; X.x = v; await doit(X, n.s); },
    async e4ColOf(X, n) { const cs = [...new Set(refsOf(X, n.o).flatMap(r => [...colorsOf(r.x.card)]))], w = Object.keys(COLOR_WORD).filter(c => cs.includes(COLOR_WORD[c])); if (!w.length) { X.col = null; X.did = false; say(X, 'there is no color to choose'); return; } X.col = w[await ask.option(X, X.by, 'choose a color', w.map(e4Cap), 0)]; X.did = true; say(X, nm(X.by) + ' chooses ' + X.col); },
    async e4DrawDo(X, n0) { const n = { ...n0, t: X.x != null ? n0.t.replace(rx('\\bX\\b', 'g'), String(X.x)) : n0.t }; if (X.x === 0 && n0.t !== n.t) { say(X, 'X is 0: nothing happens'); X.did = false; return; } const pl = G.players[X.by]; pl.e4Draw = [...((pl.e4Draw || []).filter(e => e.t === turnKey())), { t: turnKey(), k: 'do', text: n.t, by: X.c.name, src: X.src, p: X.me, tg: JSON.parse(JSON.stringify(X.c.tg || [])) }]; say(X, 'instead of the next card ' + pl.name + ' would draw this turn: ' + nameText(X, n.t)); },
    async e4Mirror(X) { const l = everyone('exile').filter(r => r.x.owner === X.me && e4ST.fup(X, r)), s = await ask.objs(X, X.me, l, 0, 7, 'choose up to seven of your face-up exiled cards', 'high'), us = s.map(r => r.uid); say(X, nm(X.me) + ' chooses ' + (s.map(cn).join(', ') || 'nothing')); for (const x of G.players[X.me].z.library.slice()) moveInst(x.uid, X.me, 'exile'); say(X, nm(X.me) + ' exiles their library'); await moveTo(X, us.map(ref), { z: 'library', pos: 'top', w: { p: 'ownx' }, ord: 1 }); X.did = true; },
    async e4FdPiles(X) { const l = refsOf(X, { q: 'pile0' }).length ? refsOf(X, { q: 'pile0' }) : refsOf(X, { q: 'those' }), a = human(X.by) || !G.players[X.by].bot ? await ask.objs(X, X.by, l, 0, l.length, 'which of them go into the face-down pile?', 'high') : l.filter((_, i) => i === 0), A1 = a.map(r => r.uid), B1 = l.filter(r => !A1.includes(r.uid)).map(r => r.uid); if (A1.length) await e4On(X, A1, 'exile', { fd: 1 }); if (B1.length) await e4On(X, B1, 'exile'); X.piles = [A1, B1]; X.pileC = null; X.did = l.length > 0; say(X, 'a face-down pile of ' + A1.length + ' and a face-up pile of ' + B1.length); mention(X, [...A1, ...B1]); },
    async e4Sec(X, n) { const l = n.two ? [X.me, ...seatsOf(X, n.two)] : seatsOf(X, n.p), E = e4X(X); E.sec = {}; X.seats = l; for (const p of l) { if (!alive(p)) continue; const pl = G.players[p]; E.sec[p] = n.l ? n.l[await ask.option(X, p, 'choose in secret', n.l.map(String), Math.floor(Math.random() * n.l.length))] : await ask.number(X, p, 'choose a number in secret', n.lo, n.hi, Math.max(n.lo, Math.min(n.hi, n.lo + Math.floor(Math.random() * Math.max(1, Math.min(6, pl.life / 4)))))); say(X, nm(p) + ' has chosen in secret'); } X.did = l.length > 0; },
    async e4SecShow(X) { const S = e4X(X).sec || {}; for (const p of Object.keys(S)) say(X, nm(+p) + ' chose ' + S[p]); },
    async e4SecHi(X, n) { const E = e4X(X), S = E.sec || {}, v = Object.values(S).map(Number); if (!v.length) { X.did = false; return; } const b = n.lo ? Math.min(...v) : Math.max(...v); E.hi = Object.keys(S).map(Number).filter(p => +S[p] === b); X.n = b; for (const p of E.hi) await e4Life(X, p, -1, b); X.did = true; },
    async e4HandGy(X) { const pl = G.players[X.by], h = pl.z.hand.map(x => x.uid), g = pl.z.graveyard.map(x => x.uid); for (const u of h) moveInst(u, X.by, 'graveyard'); for (const u of g) moveInst(u, X.by, 'hand'); X.did = true; say(X, nm(X.by) + ' exchanges their hand (' + h.length + ' cards) and their graveyard (' + g.length + ' cards)'); },
    async e4Assim(X, n) {
      const l = await objs(X, n.o, { verb: 'assimilate', want: 'high' }), us = []; for (const r of l) { if (r.zone === 'battlefield') { await e4On(X, [r.uid], 'control', { dur: 'ever' }); const f = ref(r.uid); if (onBF(f)) { putCounters(f.x, f.p, '+1/+1', 1, X.me); us.push(r.uid); } } else us.push(...await moveTo(X, [r], { z: 'battlefield', w: { p: 'by' }, ctr: [{ kind: '+1/+1', n: 1 }] })); }
      for (const u of us) { const f = ref(u); if (!onBF(f)) continue; f.x.be = [...(Array.isArray(f.x.be) ? f.x.be : []), { t: '', d: { add: ['Artifact', 'Creature'], subSet: 'creature', sub: ['Borg'] } }]; f.x.e4Borg = X.src; bandSync(f.x); G.seq++; say(X, cn(f) + ' is assimilated: a Borg artifact creature'); }
      X.did = us.length > 0; X.n = us.length; tag(X, 'assimilated', us); mention(X, us);
    },
    async e4Feud(X, n) {
      const o = seatsOf(X, n.p)[0], E = e4X(X), got = {}; for (const p of [o, X.me]) { if (p == null) continue; const l = e4Top(p, 3); l.forEach(r => note(X, r.uid)); say(X, nm(p) + ' reveals ' + (l.map(cn).join(', ') || 'nothing')); await show(X, l, 'revealed'); const s = await ask.objs(X, p, l.filter(r => typeIs(String(r.x.card.type || '').split(' // ')[0], 'creature')), 0, 1, 'put a creature card onto the battlefield', 'high'); if (s.length) { const d = await e4As(X, p, () => moveTo(X, s, { z: 'battlefield', w: { p: 'by' } })); got[p] = d[0]; } const rest = l.map(r => ref(r.uid)).filter(r => r && r.zone === 'library'); if (rest.length) await moveTo(X, rest, { z: 'graveyard', w: { p: 'ownx' } }); }
      if (got[o] != null && got[X.me] != null) { E.fa = [got[X.me]]; E.fb = [got[o]]; await A.fight(X, { s: { q: 'e4', k: 'uids', v: 'fa' }, b: { q: 'e4', k: 'uids', v: 'fb' } }); } X.did = true;
    },
    async e4Portal(X, n) {
      const o = seatsOf(X, n.p)[0], p = X.me, l = e4Top(p, 10); X.did = false; if (o == null || l.length < 10) { say(X, 'fewer than ten cards in the library: nothing happens'); return; } const a = human(o) || !G.players[o].bot ? await ask.objs(X, o, l, 0, 10, 'separate the ten cards into two face-down piles: choose the first pile', 'high') : l.filter((_, i) => i % 2), A1 = a.map(r => r.uid), B1 = l.filter(r => !A1.includes(r.uid)).map(r => r.uid);
      say(X, nm(o) + ' makes piles of ' + A1.length + ' and ' + B1.length + ' cards'); const i = await ask.option(X, p, 'which pile is exiled?', ['The pile of ' + A1.length, 'The pile of ' + B1.length], A1.length <= B1.length ? 0 : 1), ex = i ? B1 : A1, k = i ? A1 : B1; if (ex.length) await e4On(X, ex, 'exile'); const s = await ask.objs(X, p, k.map(ref), Math.min(1, k.length), 1, 'search the other pile for a card', 'high'); if (s.length) { moveInst(s[0].uid, p, 'hand'); say(X, nm(p) + ' puts a card into their hand'); } await A.shuffle(X, { w: { p: 'you' } }); X.did = true;
    },
    async e4Else(X, n) { const l = await resolveSeats(X, n.p); for (const p of l) { if (!alive(p)) continue; X.thatP = p; await e4As(X, p, async () => { const c = n.l.map((q, i) => i).filter(i => canDo(X, n.l[i])), i = await ask.option(X, p, 'choose one', [...c.map(j => e4Cap(n.t[j])), e4Cap(n.st)], 0); if (i < c.length) { X.did = true; await doit(X, n.l[c[i]]); } else await doit(X, n.s); }); } X.did = l.length > 0; },
    async e4Less(X, n) { const pl = G.players[X.by]; if (!n.n) { pl.noMaxHand = true; say(X, pl.name + ' has no maximum hand size for the rest of the game'); } else { pl.e4Less = (pl.e4Less || 0) + n.n; say(X, pl.name + "'s maximum hand size is reduced by " + n.n + ' for the rest of the game'); } },
    async e4Strong(X) { const c = {}; for (const p of inOrder(G.players.map((_, i) => i).filter(alive))) { const s = await ask.objs(X, p, everyone('hand').filter(r => r.p === p), 1, 1, 'choose a card in your hand', 'high'); if (s[0]) c[p] = s[0].uid; } const us = Object.values(c); us.forEach(u => note(X, u)); tag(X, 'revealed', us); for (const p in c) say(X, nm(+p) + ' reveals ' + cn(ref(c[p]))); const cr = us.map(ref).filter(r => r && typeIs(String(r.x.card.type || '').split(' // ')[0], 'creature')), lo = Math.min(...cr.map(r => cmcOf(r.x))); await moveTo(X, cr.filter(r => cmcOf(r.x) === lo), { z: 'battlefield', w: { p: 'ownx' } }); },
    async e4Aug(X, n) { const o = seatsOf(X, n.p)[0]; if (o == null) { X.did = false; return; } for (const [p, q] of [[X.me, o], [o, X.me]]) { const l = everyone('hand').filter(r => r.p === p); say(X, nm(p) + ' reveals their hand: ' + (l.map(cn).join(', ') || 'no cards')); await show(X, l, nm(p) + "'s hand"); const s = await ask.objs(X, q, l, 1, 1, 'choose a card for ' + nm(p) + ' to discard', 'high'); if (s.length) await e4As(X, p, () => e4On(X, [s[0].uid], 'discard')); } X.did = true; },
    async e4Lore(X, n) { const o = seatsOf(X, n.p)[0], done = []; if (o == null) { X.did = false; return; } for (let k = 0; k < 60; k++) { const l = everyone('graveyard').filter(r => r.p === X.me && !done.includes(r.uid)); if (!l.length) break; const s = await ask.objs(X, o, l, 1, 1, 'choose a card in ' + nm(X.me) + "'s graveyard", 'low'); if (!s.length) break; done.push(s[0].uid); say(X, nm(o) + ' chooses ' + cn(s[0])); if (l.length < 2 || !planPayment(X.me, parseCost('{G}')) || !(await ask.yes(X, X.me, 'pay {G} to have ' + nm(o) + ' choose another card?', false))) break; await e4As(X, X.me, () => A.pay(X, { mana: '{G}' })); if (!X.did) break; } const f = done.length ? ref(done[done.length - 1]) : null; await moveTo(X, f ? [f] : [], { z: 'hand', w: { p: 'ownx' } }); },
    async e4Split(X, n) { const l = refsOf(X, { q: 'pile0' }), s = human(X.by) || !G.players[X.by].bot ? await ask.objs(X, X.by, l, 0, l.length, 'which go on the ' + n.a1 + '? (the rest go on the ' + n.b1 + ')', 'low') : l.filter(r => (r.p === X.by) === (worth(r) < 3)), us = s.map(r => r.uid), rest = l.filter(r => !us.includes(r.uid)); if (s.length) await moveTo(X, s, { z: 'library', pos: n.a1, w: { p: 'ownx' }, ord: 1 }); if (rest.length) await moveTo(X, rest, { z: 'library', pos: n.b1, w: { p: 'ownx' }, ord: 1 }); X.did = l.length > 0; },
    async e4Named(X) { const w = String(X.nam || '').split(' // ')[0].toLowerCase(), l = refsOf(X, { q: 'pile0' }).filter(r => nameOf(r) === w); await moveTo(X, l, { z: 'hand', w: { p: 'ownx' } }); },
    async e4Pact(X) { const us = []; for (let k = 0; k < 300; k++) { const x = G.players[X.by].z.library[0]; if (!x) break; note(X, x.uid); moveInst(x.uid, X.by, 'exile'); const r = ref(x.uid); say(X, nm(X.by) + ' exiles ' + x.card.name); const same = us.some(u => nameOf(ref(u)) === nameOf(r)); us.push(x.uid); tag(X, 'exiled', [x.uid]); if (same) { say(X, 'two cards with the same name: it stops'); break; } if (r.zone === 'exile' && await ask.yes(X, X.by, 'put ' + x.card.name + ' into your hand? (then it stops)', us.length > 6 || worth(r) > 6)) { moveInst(x.uid, X.by, 'hand'); say(X, nm(X.by) + ' puts ' + x.card.name + ' into their hand'); mention(X, [x.uid]); break; } } X.did = us.length > 0; X.n = us.length; },
    async e4Open(X) { X.did = true; say(X, nm(X.by) + ' reveals ' + X.c.name + ' from their opening hand'); },
  });

  EXP.e4Amount = (p, x, t) => { const q = QTY(t); if (q == null) return null; try { return num(newX({ p, src: x, srcUid: x.uid, name: x.card.name, x: 0, tg: [] }, { T: [] }), q); } catch (e) { return null; } };
  const e4TB0 = EXP.e4TurnBegins; EXP.e4TurnBegins = () => { e4TB0(); const p = G.active; if (G.e4NoHand && G.e4NoHand.p === p && G.e4NoHand.k !== turnKey()) delete G.e4NoHand; for (const pl of G.players) for (const x of pl.z.exile) if (x.mp && x.mp.e4n === p && x.mp.k !== turnKey()) delete x.mp; };



  /* ---- fourth round ---- */
  const e4Ty = r => String(r.x.card.type || '').split(' // ')[0], e4Voter = p => (G.e4VoteBy && G.e4VoteBy.k === turnKey() && alive(G.e4VoteBy.p) ? G.e4VoteBy.p : p);
  const e4PT = ['artifact', 'battle', 'creature', 'enchantment', 'land', 'planeswalker'], e4AT = [...e4PT, 'instant', 'kindred', 'sorcery'];
  const e4Self = X => { const f = findInst(X.src); return f ? ref(f.x.uid) : null; };
  Object.assign(e4SEATS, {
    tgCtl: X => { const t = (X.c.tg || []).find(Boolean); if (!t) return []; if (t.k === 'player') return [t.p]; const f = findInst(t.uid), s = X.snap[t.uid]; return f && f.zone === 'battlefield' ? [f.p] : s ? [s.p] : t.p != null ? [t.p] : []; },
    noV: (X, p, l) => { const V = e4X(X).gotV || {}; return l.filter(i => !V[i]); },
  });
  Object.assign(e4REFS, {
    libBut1: (X, o) => seatsOf(X, o.w).flatMap(p => G.players[p].z.library.slice(0, -1).map(x => x.uid)),
    pileEx: X => { const l = (X.pile && X.pile.length ? X.pile : X.tags.exiled || []); return l.filter(u => { const f = findInst(u); return f && f.zone === 'exile'; }); },
  });
  Object.assign(e4NUMS, {
    kickN: X => { const s = ref(X.src), c = X.c; return Math.max(+(c.kicked === true ? 1 : c.kicked) || 0, s && s.x.ent ? +s.x.ent.kickN || 0 : 0, s ? Math.max(+s.x.e4Kick || 0, +s.x.kickN || 0) : 0); },
    ifQ: (X, q) => num(X, cond(X, q.c) ? q.a : q.b),
    gotV: X => (e4X(X).gotV || {})[X.by] || 0,
    tagN: (X, q) => new Set(X.tags[q.v] || []).size,
    flipN: (X, q) => q.m * (((e4X(X).fl || {}).n) || 0),
    gys: (X, q) => G.players.filter(pl => !pl.lost && OPS[q.op](pl.z.graveyard.filter(x => headOK(X, q.f.h, ref(x.uid))).length, q.n)).length,
  });
  Object.assign(e4CONDS, {
    crime: X => G.players[X.me].e4Crime === turnKey(),
    ringO: X => { const s = X.src, r = G.players[X.me].z.battlefield.find(x => x.ringBearer); return !!r && r.uid !== s; },
    lostW: X => (X.lost || 0) > 0,
    gyEmpty: X => { const p = X.thatP; return p != null && !G.players[p].z.graveyard.length; },
    monT: X => G.e4Mon === X.me,
    notTurn: X => (X.thatP != null ? X.thatP : X.me) !== G.active, notMain: X => !(G.active === X.me && rx('^main').test(phase())),
    xIs: (X, c) => X.x === c.n || X.x >= 4,
    gyAbove: X => { const g = G.players[X.me].z.graveyard, i = g.findIndex(x => x.uid === X.src); return i >= 0 && i + 1 < g.length && typeIs(String(g[i + 1].card.type || '').split(' // ')[0], 'creature'); },
    hedron: X => { const n = String(X.c.name).split(' // ')[0], has = z => G.players.some(pl => (pl.z[z] || []).some(x => x.owner === X.me && !x.token && String(x.card.name).split(' // ')[0] === n)); return ['exile', 'hand', 'graveyard', 'battlefield'].every(has); },
    revBf: X => (X.tags.revealed || []).some(u => onBF(ref(u))),
    glass: X => { const p = X.thatP, col = X.col && COLOR_WORD[X.col]; return p != null && G.players[p].z.hand.filter(x => colorsOf(x.card).has(col)).length === X.num; },
    lifeS: (X, c) => OPS[c.op](G.players[X.me].life, G.life0 || 40),
    crewed: (X, c) => { const s = ref(X.src), e = s && s.x.e4Crew; return !!e && e.k === turnKey() && e.us.some(u => { const r = ref(u); return onBF(r) && headOK(X, c.f.h, r); }); },
    allWon: X => { const f = e4X(X).fl; return !!f && f.ok; }, right: X => !!e4X(X).right,
  });
  Object.assign(e4MODS, {
    kwt: (X, m, r) => m.l.some(k => rx('(?:^|\\n)' + k + '(?:[ —{]|\\n|$)').test(String(r.x.card.text || '')) || hasKwLine(r.x.card, k)),
    sameAtk: (X, m, r) => { const s = ref(X.src); return onBF(s) && onBF(r) && r.x.atkP != null && r.x.atkP === s.x.atkP && (r.x.atkPW || null) === (s.x.atkPW || null); },
    crew: (X, m, r) => { const s = ref(X.src), e = s && s.x.e4Crew; return !!e && e.k === turnKey() && e.us.includes(r.uid) || !!s && s.x.saddledT === turnKey() && (s.x.saddledBy || []).includes(r.uid); },
    tagd: (X, m, r) => (X.tags[m.v] || []).includes(r.uid),
  });
  e4ST.act = (X, r) => r.x.loyT === turnKey();
  const e4Roll3 = A.roll, e4Draw3 = A.draw, e4Goad3 = A.e4Goad;
  const e4Sect = async (X, seat, l, txt) => { const s = human(seat) || !G.players[seat].bot ? await ask.objs(X, seat, l, 0, l.length, txt, 'high') : l.slice().sort((a, b) => worth(b) - worth(a)).filter((_, i) => i % 3 === 0), a = s.map(r => r.uid); return [a, l.map(r => r.uid).filter(u => !a.includes(u))]; };
  // where damage goes: "target player or planeswalker"
  const e4Aim = async (X, d) => { for (const t of d.to) { if (t.pl) { const p = (await resolveSeats(X, t.pl))[0]; if (p != null) return { pl: p }; } else if (t.ob && t.ob.q === 'target') { for (let i = 0; i < t.ob.tn; i++) { const q = tgLive(X, t.ob.ti + i); if (q) return q.k === 'player' ? { pl: q.p } : { u: q.uid }; } } } return null; };
  Object.assign(A, {
    async e4Nil(X) { X.did = true; },
    async roll(X, n) {
      const e = (G.players[X.by].e4Dice || []).find(q => q.t === turnKey()); if (!e) { await e4Roll3(X, n); for (const v of X.rolls || []) e4Nat(X.by, v, n.d); return; }
      const k = Math.max(1, num(X, n.n)), p = X.by; e4DiceDone(p, e); say(X, e.by + ': ' + nm(p) + ' rolls one die more, and ' + nm(e.p) + ' chooses one roll to ignore');
      await e4Roll3(X, { ...n, n: k + 1, add: null }); const r = (X.rolls || []).slice(), foe = e.p !== p, bot = r.indexOf(foe ? Math.max(...r) : Math.min(...r)), i = await ask.option(X, e.p, 'which roll is ignored?', r.map(String), bot); say(X, nm(e.p) + ' ignores the ' + r[i]); r.splice(i, 1);
      X.rolls = r; X.roll = r.reduce((a, b) => a + b, 0) + (n.add != null ? num(X, n.add) : 0); X.n = X.roll; const E = e4X(X); E.rolls = { ...(E.rolls || {}), [p]: X.roll }; for (const v of r) e4Nat(p, v, n.d);
    },
    async draw(X, n) { const p = X.by, b = G.players[p].z.hand.length; await e4Draw3(X, n); await e4Drawn(); const E = e4X(X); E.drew = { ...(E.drew || {}), [p]: ((E.drew || {})[p] || 0) + Math.max(0, G.players[p].z.hand.length - b) }; },
    async e4Dice(X, n) { const p = seatsOf(X, n.p)[0]; X.did = p != null; if (p == null) return; const pl = G.players[p]; pl.e4Dice = [...(pl.e4Dice || []).filter(e => e.t === turnKey()), { t: turnKey(), p: X.me, by: X.c.name }]; say(X, 'the next time ' + nm(p) + ' rolls dice this turn they roll one more, and ' + nm(X.me) + ' chooses one to ignore'); },
    async e4Unsus(X) { let k = 0; for (const r of everyone('battlefield')) if (r.x.suspected) { delete r.x.suspected; k++; } if (k) G.seq++; X.did = k > 0; X.n = k; say(X, k ? k + ' creature' + (k > 1 ? 's are' : ' is') + ' no longer suspected' : 'no creature is suspected'); },
    async e4WhenHits(X, n) { const l = bfOf(refsOf(X, { q: 'it' })); for (const r of l) { r.x.e4Hits = [...(r.x.e4Hits || []).filter(e => e.k === turnKey()), { k: turnKey(), p: X.me, t: n.t, by: X.src }]; say(X, 'whenever ' + cn(r) + ' deals combat damage to a player or planeswalker this turn: ' + n.t); } X.did = l.length > 0; },
    async e4GyKw(X, n) { const l = refsOf(X, X.it.length ? { q: 'it' } : { q: 'those' }).concat(n.s ? await objs(X, n.s, { z: 'graveyard', want: 'high' }) : []).filter((r, i, a) => r.zone === 'graveyard' && a.findIndex(q => q.uid === r.uid) === i); for (const r of l) { e4GyOn(r.x, n.k); say(X, cn(r) + ' has ' + n.k + ' until end of turn'); } X.did = l.length > 0; G.seq++; mention(X, l.map(r => r.uid)); },
    async e4Fallen(X, n) { const s = ref(X.src), l = (s && s.x.e4Dealt) || [], ps = l.filter(v => typeof v === 'number' && v !== X.me && alive(v)), ws = l.filter(v => typeof v === 'string').map(v => ref(+v.slice(1))).filter(r => onBF(r) && typeIs(e4Ty(r), 'planeswalker')).map(r => r.uid); const E = e4X(X); E.fp = ps; E.one = ws; X.did = ps.length + ws.length > 0; if (!X.did) { say(X, 'it has dealt damage to no opponent or planeswalker yet'); return; } await A.dmg(X, { n: n.n, s: { q: 'self' }, to: [{ pl: { p: 'e4', k: 'list', v: 'fp' } }, { ob: { q: 'e4', k: 'uids', v: 'one' } }] }); },
    async e4OpenH(X, n) { const s = ref(X.src), l = seatsOf(X, n.p); if (!onBF(s)) { X.did = false; return; } for (const p of l) { G.players[p].e4OpenBy = [...(G.players[p].e4OpenBy || []).filter(e => e.u !== X.src), { u: X.src, by: X.c.name }]; say(X, nm(p) + ' plays with their hand revealed for as long as ' + X.c.name + ' stays on the battlefield'); } X.did = l.length > 0; },
    async e4Prev(X, n) { const pl = G.players[X.me]; pl.e4Prev = [...(pl.e4Prev || []).filter(e => e.t === turnKey()), { t: turnKey(), cb: n.cb, foe: n.foe, back: n.back || 0, by: X.c.name, src: X.src, p: X.me }]; say(X, 'all ' + (n.cb ? 'combat ' : '') + 'damage that would be dealt to ' + nm(X.me) + ' and their planeswalkers this turn' + (n.foe ? " by sources they don't control" : '') + ' is prevented'); X.did = true; },
    async e4Shield(X, n) { const to = await e4Aim(X, n.d), k = num(X, n.n), pl = G.players[X.me]; X.did = k > 0; if (!X.did) return; pl.e4Shield = [...(pl.e4Shield || []).filter(e => e.t === turnKey() && e.n > 0), { t: turnKey(), n: k, to, by: X.c.name, src: X.src, p: X.me }]; say(X, 'the next ' + k + ' damage that would be dealt to ' + nm(X.me) + ' this turn is prevented'); },
    async e4LPiles(X, n) { const l = e4Top(X.me, num(X, n.n)); X.did = l.length > 0; if (!l.length) return; l.forEach(r => note(X, r.uid)); const by = X.by, [a, b] = await e4Sect(X, by, l, 'look at them: which go into the face-down pile? (the others are face up)'); e4X(X).lp = { a, b }; X.piles = [a, b]; X.pileC = null; X.pile = l.map(r => r.uid); X.taken = {}; say(X, nm(by) + ' separates ' + l.length + ' cards: a face-down pile of ' + a.length + ', and face up ' + (b.map(u => cn(ref(u))).join(', ') || 'nothing')); await show(X, b.map(ref), 'the face-up pile'); mention(X, l.map(r => r.uid)); },
    async e4XPiles(X, n) { const a = e4Top(X.me, num(X, n.n)).map(r => r.uid); if (a.length) await e4On(X, a, 'exile', { fd: 1 }); const b = e4Top(X.me, num(X, n.m)).map(r => r.uid); if (b.length) await e4On(X, b, 'exile', n.up ? {} : { fd: 1 }); X.piles = [a, b]; X.pileC = null; X.pile = [...a, ...b]; X.taken = {}; X.did = a.length + b.length > 0; say(X, 'a face-down pile of ' + a.length + ' and a ' + (n.up ? 'face-up' : 'second face-down') + ' pile of ' + b.length); mention(X, [...a, ...b]); },
    async e4TurnPile(X) { const P = X.piles || []; if (P.length < 2) { X.did = false; return; } const i = await ask.option(X, X.by, 'look at both piles: which one is turned face up?', P.map(l => l.map(u => cn(ref(u))).join(', ') || 'an empty pile'), P[0].length >= P[1].length ? 0 : 1); for (const u of P[i]) { const f = findInst(u); if (f && f.zone === 'exile') { delete f.x.hidBy; f.x.faceDown = false; } } say(X, 'turned face up: ' + (P[i].map(u => cn(ref(u))).join(', ') || 'an empty pile')); G.seq++; X.did = true; },
    async e4DirOnly(X) { const d = String(X.opt || 'left').toLowerCase(); G.e4Dir = { d, p: X.me, k: turnKey(), by: X.c.name }; say(X, 'until ' + nm(X.me) + "'s next turn each player may attack only the nearest opponent to their " + d); X.did = true; },
    async e4Warp(X) {
      const R = e4X(X).rev || {}, ps = inOrder(Object.keys(R).map(Number).filter(alive)), left = p => (R[p].us || []).map(ref).filter(r => r && r.zone === 'library'), put = async t => { for (const p of ps) { const l = left(p).filter(r => t.some(w => typeIs(e4Ty(r), w))); if (l.length) await e4As(X, p, () => moveTo(X, l, { z: 'battlefield', w: { p: 'by' } })); } };
      await put(['artifact', 'creature', 'land']); await put(['enchantment']); for (const p of ps) { const l = left(p); if (l.length) await e4As(X, p, () => moveTo(X, l, { z: 'library', pos: 'bottom', w: { p: 'ownx' }, ord: 1 })); } X.did = ps.length > 0;
    },
    async e4Evid(X, n) { let k = num(X, n.n); if (n.n && n.n.q === 'x' && !(X.x > 0)) { const t = everyone('graveyard').filter(r => r.p === X.by).reduce((a, r) => a + cmcOf(r.x), 0); k = t ? await ask.number(X, X.by, 'collect evidence X: what is X?', 0, t, t) : 0; X.did = false; if (!(k > 0)) return; X.x = k; X.n = k; } const l = everyone('graveyard').filter(r => r.p === X.by), sum = s => s.reduce((t, r) => t + cmcOf(r.x), 0); X.did = false; if (sum(l) < k) { say(X, nm(X.by) + "'s graveyard doesn't hold total mana value " + k); return; } let s; if (human(X.by) || !G.players[X.by].bot) s = await ask.objs(X, X.by, l, 0, l.length, 'collect evidence ' + k + ': exile cards with total mana value ' + k + ' or more', 'low', q => sum(q) >= k); else { s = []; for (const r of l.slice().sort((a, b) => cmcOf(b.x) - cmcOf(a.x))) { if (sum(s) >= k) break; s.push(r); } } if (sum(s) < k) return; await moveTo(X, s, { z: 'exile', w: { p: 'ownx' } }); say(X, nm(X.by) + ' collects evidence ' + k); X.did = true; if (typeof e4EvidWatch === 'function') e4EvidWatch(X.by); },
    async e4Clash(X, n) { const o = seatsOf(X, n.p)[0]; if (o == null) { X.did = false; return; } for (let k = 0; k < 200; k++) { const a = Math.random() < 0.5, b = Math.random() < 0.5; say(X, nm(X.me) + ' flips ' + (a ? 'heads' : 'tails') + ', ' + nm(o) + ' flips ' + (b ? 'heads' : 'tails')); if (a && b) break; e4X(X).fp = [...(a ? [] : [X.me]), ...(b ? [] : [o])]; await A.dmg(X, { n: 1, s: { q: 'self' }, to: [{ pl: { p: 'e4', k: 'list', v: 'fp' } }] }); if (G.players[o].life <= 0 || G.players[X.me].life <= 0) break; } X.did = true; },
    async e4Despair(X, n) { const o = seatsOf(X, n.p)[0]; if (o == null) { X.did = false; return; } for (const t of ['creature', 'enchantment', 'planeswalker']) { const l = everyone('battlefield').filter(r => r.p === o && !r.x.emblem && typeIs(r.x.card.type || '', t)); if (l.length) { const s = await ask.objs(X, o, l, 1, 1, 'sacrifice ' + (t === 'enchantment' ? 'an ' : 'a ') + t, 'low'); await e4As(X, o, () => e4On(X, s.map(r => r.uid), 'sac')); } else { say(X, nm(o) + " can't sacrifice " + (t === 'enchantment' ? 'an ' : 'a ') + t); await e4Life(X, o, -1, 2); await e4As(X, X.me, () => A.draw(X, { n: 1 })); } } X.did = true; },
    async e4Pairs(X) { const L = refsOf(X, { q: 'pile0' }), us = [], C = ['W', 'U', 'B', 'R', 'G']; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) { const l = L.filter(r => { const c = colorsOf(r.x.card); return c.size === 2 && c.has(C[i]) && c.has(C[j]); }); if (!l.length) continue; const s = await ask.objs(X, X.by, l, 1, 1, 'choose the ' + C[i] + C[j] + ' card', 'high'); us.push(...s.map(r => r.uid)); } tag(X, 'chosen', us); X.did = us.length > 0; X.n = us.length; mention(X, us); say(X, 'chosen: ' + (us.map(u => cn(ref(u))).join(', ') || 'nothing')); },
    async e4Inquis(X) { const l = everyone('hand').filter(r => r.p === X.by); if (!l.length) { X.did = false; return; } const s = await ask.objs(X, X.by, l, 1, 1, 'exile a card from your hand (you may still play it: a spell costs {1} more, a land enters tapped)', 'low'); await moveTo(X, s, { z: 'exile', w: { p: 'ownx' } }); for (const r of s) { const f = findInst(r.uid); if (f && f.zone === 'exile') f.x.mp = { p: X.by, k: turnKey(), keep: 1, e4m: 1, e4t: 1 }; } X.did = true; },
    async e4LoyAny(X, n) { const pl = G.players[X.me]; pl.e4LoyAny = [...(pl.e4LoyAny || []).filter(e => e.k === turnKey()), { k: turnKey(), t: n.t }]; say(X, nm(X.me) + ' may activate loyalty abilities of their ' + n.t + ' planeswalkers any time they could cast an instant this turn'); X.did = true; },
    async e4SecP(X) { const l = opponentsOf(X.me).filter(alive); if (!l.length) { X.did = false; return; } const p = await ask.player(X, X.me, 'secretly choose an opponent', l), s = ref(X.src); X.chosenP = p; if (s) s.x.chosenP = p; X.did = true; say(X, nm(X.me) + ' has secretly chosen an opponent'); },
    async e4PerPerm(X) { const us = []; for (const t of e4PT) { const l = everyone('graveyard').filter(r => r.p === X.by && !us.includes(r.uid) && typeIs(e4Ty(r), t)); if (!l.length) continue; const s = await ask.objs(X, X.by, l, 0, 1, 'return up to one ' + t + ' card', 'high'); us.push(...s.map(r => r.uid)); } const d = await moveTo(X, us.map(ref), { z: 'battlefield', w: { p: 'by' } }, 'ret'); X.n = (d || us).length; X.did = us.length > 0; mention(X, us); },
    async e4PwType(X) { const all = [...new Set(everyone('battlefield').filter(r => r.p === X.me && typeIs(r.x.card.type || '', 'planeswalker')).flatMap(r => subsIn(r.x.card.type || '')))]; const v = all.length ? all[await ask.option(X, X.by, 'choose a planeswalker type', all, 0)] : 'Jace'; X.typ = v; X.did = true; say(X, nm(X.by) + ' chooses ' + v); },
    async e4PwCopy(X) { const pl = G.players[X.me]; pl.e4PwC = [...(pl.e4PwC || []).filter(e => e.k === turnKey()), { k: turnKey(), t: X.typ, by: X.c.name }]; say(X, 'this turn, whenever ' + nm(X.me) + ' activates an ability of a ' + X.typ + ' planeswalker, that ability is copied'); X.did = true; },
    async e4ManOf(X, n) { const l = refsOf(X, { q: 'pile0' }), k = Math.min(num(X, n.n), l.length), s = await ask.objs(X, X.by, l, k, k, n.k + ' ' + k + ' of them', 'high'), done = []; for (const r of s) { note(X, r.uid); X.taken = { ...X.taken, [r.uid]: 1 }; if (manifestCard(r.uid, X.by, n.k)) done.push(r.uid); } say(X, nm(X.by) + ' ' + n.k + 's ' + done.length + ' card' + (done.length === 1 ? '' : 's')); X.did = done.length > 0; X.n = done.length; tag(X, 'manifested', done); mention(X, done); },
    async e4Words(X, n) {
      const l = await objs(X, n.o, { want: 'foe' }); X.did = l.length > 0; if (!l.length) return; const cw = ['white', 'blue', 'black', 'red', 'green'], bt = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'];
      for (const r of l) { const t = String(r.x.card.text || '') + '\n' + String(r.x.card.type || ''), own = [...cw.filter(w => rx('\\b(?:non)?' + w + '\\b').test(t)), ...bt.filter(w => rx('\\b' + w, '').test(t) || rx('\\b' + w + '(?:s|walk)?\\b').test(t))], all = own.length ? own : [...cw, ...bt], f = all[await ask.option(X, X.by, 'replace which word?', all.map(e4Cap), 0)], to = (cw.includes(f) ? cw : bt).filter(w => w !== f), g = to[await ask.option(X, X.by, 'with which word?', to.map(e4Cap), 0)]; e4TxtOn(r.x, { f, g, k: n.eot ? turnKey() : '' }); G.seq++; say(X, 'in the text of ' + cn(r) + ' every "' + f + '" is now "' + g + '"' + (n.eot ? ' until end of turn' : '')); }
      mention(X, l.map(r => r.uid));
    },
    async e4Two(X, n) { const l = await objs(X, n.o, { want: n.own ? 'foe' : 'high' }); X.did = l.length > 0; for (const r of l) { const i = await ask.option(X, n.own ? r.x.owner : X.by, cn(r), n.t, 0); await moveTo(X, [r], n.l[i]); } },
    async e4Raptor(X) { const r = e4Self(X); if (!r || r.zone !== 'graveyard') { X.did = false; return; } const i = await ask.option(X, X.by, 'return it to the battlefield', ['Face up', 'Face down (a 2/2 creature)'], 0); if (i) { const b = r.x; b.fdK = 'morph'; } await moveTo(X, [r], { z: 'battlefield', w: { p: 'by' }, ...(i ? { fd: 1 } : {}) }); },
    async e4NoLoy(X) { G.e4NoLoy = { k: turnKey(), p: X.me, by: X.c.name }; say(X, 'opponents of ' + nm(X.me) + " can't activate planeswalkers' loyalty abilities this turn"); X.did = true; },
    async e4Same(X, n) { let d = false; const th = X.those, it = X.it; for (const s of n.l) { X.those = th; X.it = it; await doit(X, s); d = d || X.did; if (X.stop) return; } X.did = d; },
    async e4SecPick(X, n) { const S = e4X(X).sec || {}, ps = Object.keys(S).map(Number).filter(p => p !== X.me && alive(p)); if (!ps.length) { X.did = false; return; } const v = ps.map(p => +S[p]), b = n.lo ? Math.min(...v) : Math.max(...v), l = ps.filter(p => +S[p] === b), p = await ask.player(X, X.by, 'choose an opponent with that number', l); X.chosenP = p; X.thatP = p; X.n = b; X.did = true; say(X, nm(X.by) + ' chooses ' + nm(p) + ' (' + b + ')'); },
    async e4Helm(X, n) { const p = seatsOf(X, n.p)[0], hi = X.x; X.did = false; if (p == null || hi <= 0) return; const us = []; let c = null; for (let k = 0; k < hi && !c; k++) { const x = G.players[p].z.library[0]; if (!x) break; await e4As(X, p, () => A.mill(X, { n: 1 })); const f = findInst(x.uid); if (!f || f.zone !== 'graveyard') continue; us.push(x.uid); if (typeIs(e4Ty(ref(x.uid)), 'creature')) c = x.uid; } X.thatP = p; X.did = us.length > 0; X.n = us.length; mention(X, c ? [c] : []); if (!c) X.it = [-2]; e4X(X).helm = c; },
    async e4Friend(X) { const E = e4X(X); E.friend = []; E.foe = []; for (const p of inOrder(G.players.map((_, i) => i).filter(alive))) { const i = await ask.option(X, X.by, nm(p) + ': friend or foe?', ['Friend', 'Foe'], p === X.by ? 0 : 1); (i ? E.foe : E.friend).push(p); } say(X, 'friends: ' + (E.friend.map(nm).join(', ') || 'nobody') + '; foes: ' + (E.foe.map(nm).join(', ') || 'nobody')); X.did = true; },
    async e4Blight(X, n) { const k = num(X, n.n), l = everyone('battlefield').filter(r => r.p === X.by && isCreature(r.x)); X.did = false; if (!l.length || k <= 0) { say(X, nm(X.by) + ' controls no creature to blight'); return; } const s = await ask.objs(X, X.by, l, 1, 1, 'blight ' + k + ': put ' + k + ' -1/-1 counter' + (k > 1 ? 's' : '') + ' on a creature you control', 'low'); putCounters(s[0].x, s[0].p, '-1/-1', k, X.by); say(X, k + ' -1/-1 counter' + (k > 1 ? 's' : '') + ' on ' + cn(s[0])); X.did = true; mention(X, [s[0].uid]); },
    async e4Malik(X, n) { const o = seatsOf(X, n.p)[0]; if (o == null) { X.did = false; return; } const l = everyone('battlefield').filter(r => r.p === o && isCreature(r.x)), us = []; if (l.length) { const a = await ask.objs(X, X.me, l, 1, 1, 'secretly choose a creature ' + nm(o) + ' controls', 'high'), b = await ask.objs(X, o, l, 1, 1, 'secretly choose a creature you control', 'low'); say(X, nm(X.me) + ' chose ' + a.map(cn).join() + ', ' + nm(o) + ' chose ' + b.map(cn).join()); us.push(...new Set([...a, ...b].map(r => r.uid))); await e4As(X, o, () => e4On(X, us, 'sac')); } X.did = us.length > 0; X.n = us.length; },
    async e4OwnTop(X) { const u = (X.it[0] != null ? X.it[0] : X.those[0]), s = X.snap[u], f = findInst(u), p = f ? f.x.owner : s ? s.o : null; if (p == null) { X.did = false; return; } await e4As(X, p, async () => { const x = G.players[p].z.library[0]; X.did = !!x; if (x) { await e4On(X, [x.uid], 'exile'); X.pile = [x.uid]; X.taken = {}; mention(X, [x.uid]); } }); },
    async e4SelfOr(X, n) { const me = e4Self(X), t = refsOf(X, n.o), l = [...(me && me.zone === 'battlefield' ? [me] : []), ...t]; const s = await ask.objs(X, X.by, l, Math.min(1, l.length), 1, 'exile which one?', 'foe'); X.did = s.length > 0; if (s.length) await e4On(X, [s[0].uid], 'exile'); },
    async e4Truce(X, n) { const D = e4X(X).drew || {}; for (const p of inOrder(G.players.map((_, i) => i).filter(alive))) { const k = Math.max(0, n.k - (D[p] || 0)); if (k) await e4Life(X, p, 1, k * num(X, n.n)); } X.did = true; },
    async e4Mirr(X) { const l = everyone('battlefield').filter(r => r.x.atkP === X.me), us = []; for (const r of l) { const b = new Set(G.players[X.me].z.battlefield.map(x => x.uid)); await A.copytok(X, { n: 1, o: { q: 'list', list: [] , ...{ q: 'e4', k: 'uids', v: (e4X(X).one = [r.uid], 'one') } } }); for (const x of G.players[X.me].z.battlefield) if (!b.has(x.uid)) { x.blk = r.uid; us.push(x.uid); } } G.seq++; X.did = us.length > 0; X.n = us.length; mention(X, us); say(X, us.length + ' token' + (us.length === 1 ? '' : 's') + ', each blocking the creature it is a copy of'); },
    async e4Steal(X, n) { const p = seatsOf(X, n.p)[0]; X.did = p != null; if (p == null) return; const pl = G.players[p]; pl.e4Draw = [...((pl.e4Draw || []).filter(e => e.t === turnKey())), { t: turnKey(), k: 'steal', keep: 1, p: X.me, by: X.c.name }]; say(X, 'until end of turn, whenever ' + nm(p) + ' would draw a card, ' + nm(X.me) + ' draws one instead'); },
    async e4PhLock(X) { const E = e4X(X), l = E.ph2 || (X.those || []); let k = 0; for (const pl of G.players) for (const x of pl.z.phased || []) if (l.includes(x.uid)) { x.phLock = { p: X.me, k: turnKey() }; k++; } X.did = k > 0; say(X, "until the end of " + nm(X.me) + "'s next turn they can't phase in"); },
    async e4PhAll(X) { const keep = [X.src, ...(X.tags.chosen || []), ...(X.those || [])], us = []; for (const r of everyone('battlefield')) if (!r.x.emblem && !keep.includes(r.uid) && r.x.att == null && phaseOut(r.x, r.p, X.c.name)) us.push(r.uid); for (const r of everyone('battlefield')) if (!r.x.emblem && !keep.includes(r.uid) && phaseOut(r.x, r.p, X.c.name)) us.push(r.uid); e4X(X).ph2 = us; G.seq++; X.did = us.length > 0; X.n = us.length; },
    async e4Haunt(X, n) { const r = e4Self(X), t = bfOf(refsOf(X, n.o))[0]; X.did = false; if (!r || !t || r.zone === 'battlefield') return; moveInst(r.uid, r.x.owner, 'exile'); const f = findInst(r.uid); if (f && f.zone === 'exile') { f.x.e4Ha = t.uid; X.did = true; say(X, f.x.card.name + ' is exiled haunting ' + cn(t)); } },
    async e4Stand(X) { for (const p of inOrder(opponentsOf(X.me).filter(alive))) { const l = everyone('battlefield').filter(r => r.p === p && isCreature(r.x)); if (!l.length) continue; const [a, b] = await e4Sect(X, X.me, l, 'two piles of the creatures of ' + nm(p) + ': choose the first pile'), T = u => u.map(q => cn(ref(q))).join(', ') || 'nothing', w = u => u.reduce((s, q) => s + worth(ref(q)), 0), i = await ask.option(X, p, 'only creatures of the pile you choose can block this turn', [T(a), T(b)], w(a) >= w(b) ? 0 : 1), no = i ? a : b; say(X, nm(p) + ' chooses the pile: ' + T(i ? b : a)); for (const u of no) { const f = ref(u); if (onBF(f)) f.x.e4NoB = turnKey(); } } G.seq++; X.did = true; },
    async e4UntilX(X, n) { const us = [], k = num(X, n.n); let hit = null; while (us.length < k) { const x = G.players[X.by].z.library[us.length]; if (!x) break; note(X, x.uid); us.push(x.uid); if (fit(X, { ...n.f, z: 'library', zw: null }, ref(x.uid))) { hit = x.uid; break; } } say(X, nm(X.by) + ' reveals ' + (us.map(u => cn(ref(u))).join(', ') || 'nothing')); await show(X, us.map(ref), 'revealed'); tag(X, 'revealed', us); X.pile = us; X.taken = {}; X.did = !!hit; X.n = us.length; mention(X, hit ? [hit] : us); if (!hit) X.it = [-2]; },
    async e4Goad(X, n) { if (!n.src) return e4Goad3(X, n); const l = bfOf(refsOf(X, X.it.length ? { q: 'it' } : { q: 'those' })); for (const r of l) { r.x.goad = { by: X.me, until: G.turn + 99999, e4s: X.src }; say(X, cn(r) + ' is goaded for as long as ' + X.c.name + ' stays on the battlefield'); } X.did = l.length > 0; G.seq++; },
    async e4VoteP(X, n) { const E = e4X(X), l = seatsOf(X, n.p), all = G.players.map((_, i) => i).filter(alive), res = []; E.gotV = {}; for (const p of inOrder(l)) for (let k = e4Votes(p); k > 0; k--) { const v = await ask.player(X, e4Voter(p), nm(p) + ' votes for a player', all.filter(q => !n.oth || q !== p).sort((a, b) => (b === p) - (a === p))); E.gotV[v] = (E.gotV[v] || 0) + 1; if (n.sec) res.push([p, v]); else say(X, nm(p) + ' votes for ' + nm(v)); } for (const [p, v] of res) say(X, nm(p) + ' voted for ' + nm(v)); X.did = true; },
    async e4VoteAll(X) { G.e4VoteBy = { k: turnKey(), p: X.me }; say(X, nm(X.me) + ' chooses how each player votes this turn'); X.did = true; },
    async e4HandLib(X) { const pl = G.players[X.by], h = pl.z.hand.map(x => x.uid), l = pl.z.library.map(x => x.uid); for (const u of l) moveInst(u, X.by, 'hand'); for (const u of h) moveInst(u, X.by, 'library'); say(X, nm(X.by) + ' exchanges their hand (' + h.length + ' cards) and their library (' + l.length + ' cards)'); await A.shuffle(X, { w: { p: 'by' } }); X.did = true; },
    async e4Squee(X) { const k = Math.max(0, Math.min(200, +X.num || 0)); let w = 0, ok = true; for (let i = 0; i < k; i++) { const win = Math.random() < 0.5; if (!win) { ok = false; break; } w++; } say(X, nm(X.by) + ' flips ' + (ok ? k : w + 1) + ' coin' + (k === 1 ? '' : 's') + (ok ? ' and wins them all' : ' and loses one')); e4X(X).fl = { n: k, ok: ok && k > 0 }; X.n = k; X.did = ok; },
    async e4LoseOpt(X, n) { const l = bfOf(await objs(X, n.o, { z: 'battlefield', want: 'foe' })); for (const r of l) { const h = kws(r.x, r.p), b = n.l.findIndex(k => h.has(k)), i = await ask.option(X, X.by, cn(r) + ' loses which ability?', n.l.map(e4Cap), Math.max(0, b)); e4X(X).one = [r.uid]; await A.loseKw(X, { s: { q: 'e4', k: 'uids', v: 'one' }, kw: [n.l[i]], dur: 'eot' }); } X.did = l.length > 0; },
    async e4Guess(X) { const l = opponentsOf(X.me).filter(alive), x = G.players[X.me].z.library[0]; if (!l.length) { X.did = false; return; } const p = await ask.player(X, X.me, 'which opponent guesses?', l), land = String(X.opt).toLowerCase() === 'land', y = await ask.yes(X, p, 'is the top card of ' + nm(X.me) + "'s library a " + (land ? 'land' : 'nonland') + ' card?', Math.random() < 0.5), is = !!x && typeIs(String(x.card.type || '').split(' // ')[0], 'land') === land; e4X(X).right = y === is; say(X, nm(p) + ' guesses: ' + (y ? 'yes' : 'no') + ', a ' + (land ? 'land' : 'nonland') + ' card'); mention(X, x ? [x.uid] : []); X.did = true; },
    async e4Winter(X) { const l = everyone('graveyard').filter(r => r.p === X.by), T = s => new Set(s.flatMap(r => e4AT.filter(t => typeIs(e4Ty(r), t)))).size; X.did = false; if (T(l) < 4) { say(X, 'fewer than four card types in the graveyard'); return; } let s; if (human(X.by) || !G.players[X.by].bot) s = await ask.objs(X, X.by, l, 0, l.length, 'exile any number of cards with four or more card types among them', 'low', q => !q.length || T(q) >= 4); else { s = []; for (const r of l.slice().sort((a, b) => worth(b) - worth(a))) if (T([...s, r]) > T(s)) s.push(r); } if (T(s) < 4) return; await moveTo(X, s, { z: 'exile', w: { p: 'ownx' } }); X.pile = s.map(r => r.uid); X.taken = {}; X.did = true; X.n = s.length; mention(X, s.map(r => r.uid)); },
  });
  EXP.e4CopyAb = async (p, uid, by) => { const f = findInst(uid); if (!f || f.zone !== 'stack') return; const X = newX({ p, src: f.x, srcUid: uid, name: by, x: 0, tg: [] }, { T: [] }); e4X(X).one = [uid]; await A.copy(X, { o: { q: 'e4', k: 'uids', v: 'one' }, n: 1 }); render(); };
  { const tb = EXP.e4TurnBegins, cl = EXP.e4Cleanup; EXP.e4TurnBegins = () => { tb(); G.e4Mon = G.monarch; if (G.e4Dir && G.e4Dir.p === G.active && G.e4Dir.k !== turnKey()) delete G.e4Dir; }; EXP.e4Cleanup = () => { cl(); e4EndTurn(); }; }
  EXP.e4Ask = async (p, txt, l, bot) => ask.option(newX({ p, src: null, srcUid: -1, name: '', x: 0, tg: [] }, { T: [] }), p, txt, l, bot);


  /* ---- part 5 ---- */
  Object.assign(e4ST, { landDfc: (X, r) => typeIs(e4Ty(r), 'land') || e4ST.dfc(X, r) });
  Object.assign(e4CONDS, { putBf: X => [...(X.tags.moved || []), ...(X.tags.returned || [])].some(u => onBF(ref(u))), helm: X => e4X(X).helm != null });
  Object.assign(e4REFS, { helmC: X => [e4X(X).helm].filter(u => u != null), exStill: X => (X.tags.exiled || []).filter(u => { const f = findInst(u); return f && f.zone === 'exile'; }) });
  const e4Draws = () => (G.draws && G.draws.key === turnKey() ? { ...G.draws.by } : {});
  const e4Rest4 = A.e4Rest, e4Eng4 = A.eng, e4Move4 = A.move, e4Dmg4 = A.dmg, e4Swap4 = A.swapLife, e4Again4 = A.again, e4Cast4 = A.cast, e4When4 = A.when;
  // "a spell from among them": a card there that could be cast, not something on the stack
  const e4Unspell = o => (o && (o.q === 'pick' || o.q === 'choose') && o.f && o.f.h && o.f.h.alts.some(a => a.some(q => q.k === 'spell')) ? { ...o, f: { ...o.f, z: o.f.z === 'stack' ? 'card' : o.f.z, h: { ...o.f.h, card: true, alts: o.f.h.alts.map(a => a.filter(q => q.k !== 'spell')) } } } : o);
  Object.assign(A, {
    async eng(X, n) {
      const b = e4Draws(); await e4Eng4(X, n); const a = e4Draws(), E = e4X(X); for (const p in a) { const d = a[p] - (b[p] || 0); if (d > 0) E.drew = { ...(E.drew || {}), [p]: ((E.drew || {})[p] || 0) + d }; }
      if (n.prog.steps.length && n.prog.steps.every(s => s.self) && X.src >= 0 && onBF(ref(X.src))) mention(X, [X.src], true);      // "Put a counter on this creature. It gains …"
    },
    // putting the rest into a library does not change what "that card" is
    async move(X, n) { const k = n.o && n.o.q === 'rest' && n.to && n.to.z === 'library' ? { it: X.it, those: X.those, hist: X.hist.slice(), none: X.none } : null; await e4Move4(X, n); if (k) Object.assign(X, k); },
    async e4Rest(X, n) { const k = n.to && n.to.z === 'library' ? { it: X.it, those: X.those, hist: X.hist.slice(), none: X.none } : null; await e4Rest4(X, n); if (k) Object.assign(X, k); },
    async dmg(X, n) {
      const flat = p => (p.to && p.to.some(t => t.ob && t.ob.q === 'list') ? { ...p, to: p.to.flatMap(t => (t.ob && t.ob.q === 'list' ? t.ob.list.map(o => ({ ob: o })) : [t])) } : p), m = { ...flat(n), ...(n.more ? { more: n.more.map(flat) } : {}) };
      if (m.to !== n.to) { const t = m.to[0].ob; if (t.q === 'target') { const q = tgLive(X, t.ti); if (q) X.thatP = q.k === 'player' ? q.p : (ref(q.uid) || { p: X.thatP }).p; } }
      const io = X.itOther; if (n.s && (n.s.q === 'it' || n.s.q === 'that') && m.to.some(t => t.ob && t.ob.other)) X.itOther = 1;
      try { await e4Dmg4(X, m); } finally { X.itOther = io; }
    },
    async swapLife(X, n) { const b = G.players[X.me].life; await e4Swap4(X, n); const d = b - G.players[X.me].life; X.lost = Math.max(0, d); X.gained = Math.max(0, -d); X.n = Math.abs(d); X.did = d !== 0; },
    // "repeat this process once" is once more, "twice more" is twice more
    async again(X, n) { if (n.n === 'any' || n.once) return e4Again4(X, n); if (X.e4Rp == null) X.e4Rp = Math.max(0, num(X, n.n)); if (X.e4Rp > 0) { X.e4Rp--; X.again = 1; X.againAny = false; } },
    async cast(X, n, may) {
      const o = e4Unspell(n.o), m = o === n.o ? n : { ...n, o }, t = !n.dur && o && (o.q === 'pick' || o.q === 'choose') && o.f && o.f.mods.find(q => q.m === 'total' && q.op === '<=');
      if (!t || (X.copyOf && X.copyOf.length)) return e4Cast4(X, m, may);
      // several spells with a limit on their total mana value: they are cast one after the other, so what is left of the limit goes down with each
      let left = num(X, t.n), k = 0, any = false; const hi = num(X, o.hi);
      while (k < hi && left >= 0) { const b = (X.tags.cast || []).length; await e4Cast4(X, { ...m, o: { ...o, hi: 1, f: { ...o.f, mods: o.f.mods.map(q => (q === t ? { ...t, n: left } : q)) } } }, may); const l = X.tags.cast || []; if (l.length === b) break; any = true; k++; const r = ref(l[l.length - 1]); left -= r ? statOf(X, r, t.st) : 0; }
      X.did = any; X.n = (X.tags.cast || []).length;
    },
    async when(X, n) { let t = String(n.t || ''); if (t.includes(' ¦ ')) t = t.split(' ¦ ').join('. '); const k = Math.max(0, Math.min(20, Math.floor(+X.n || 0))); t = t.replace(rx('\\b(up to )?that many (target \\w+)', 'i'), (m, u, g) => (u || '') + (['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][k] || k) + ' ' + g); return e4When4(X, t === n.t ? n : { ...n, t }); },      // how many targets there are is known now, not when they are chosen
    async e4RandCopy(X) { const l = shuffle((X.tags.exiled || []).map(ref).filter(r => r && r.zone === 'exile')).slice(0, 1); X.did = l.length > 0; mention(X, l.map(r => r.uid)); if (l.length) { say(X, 'chosen at random: ' + cn(l[0])); await A.copy(X, { o: { q: 'it' }, n: 1 }); } },
  });
  // "up to X targets, where X is …": the number is known before the targets are chosen
  EXP.e4TgX = (prog, p, src, paid) => {
    try {
      const st = (prog.steps || []).find(s => s.op === 'ox' && s.l) || {}, deep = o => { if (!o || typeof o !== 'object') return null; if (o.a === 'let' && rx('"hi":\\{"q":"x"\\}|"needX":|"mvX":', '').test(JSON.stringify(o.s))) return o; for (const k in o) { const r = k === 'prog' ? null : deep(o[k]); if (r) return r; } return null; }, n = deep(st.l); if (!n) return null;
      const o0 = (prog.T.find(t => t.oxc) || {}).oxc || (paid && paid.e4c ? { hitP: paid.e4c.hitP, it: paid.e4c.ent, oxf: paid.e4c.oxf } : {}), X = newX({ p, src: src || null, srcUid: src ? src.uid : -1, name: '', x: 0, tg: [], kicked: paid && paid.kicked, hitP: o0.hitP, it: o0.it, lk: o0.lk, oxf: o0.oxf }, { T: [] }); return Math.max(0, num(X, n.x));
    } catch (e) { return null; }
  };



  /* ---- part 6 ---- */
  for (const k of ['yes', 'option', 'player', 'number', 'text', 'objs']) { const f = ask[k]; ask[k] = (X, seat, ...r) => f.call(ask, X, X && X.e4Boss != null && alive(X.e4Boss) ? X.e4Boss : seat, ...r); }      // "you choose for each player instead"
  const e4Src = X => { const f = findInst(X.src); return f ? f.x : X.c.src || null; };
  const e4Flw = (X, w) => (X.flips || []).filter(v => !!v === w).length;
  const e4CastN = p => (G.casts && G.casts.key === turnKey() && Array.isArray(G.casts.by[p]) ? G.casts.by[p].length : 0);
  const e4CanEnch = (X, a, host) => { const m = String(a.card.text || '').match(rx('(?:^|\\n)Enchant ([^\\n(]+)')), f = m && FILT(m[1].trim().replace(rx('\\.$'), '')); return !!f && f.z === 'battlefield' && onBF(host) && rx('\\bAura\\b', '').test(String(a.card.type || '').split(' // ')[0]) && pool(X, f).some(r => r.uid === host.uid) && !protectedFrom(host.x, host.p, a); };
  Object.assign(e4REFS, {
    gyTop: (X, o) => seatsOf(X, o.w).flatMap(p => { const l = G.players[p].z.graveyard; for (let i = l.length - 1; i >= 0; i--) { const r = ref(l[i].uid); if (r && (!o.f || fit(X, o.f, r))) return [r.uid]; } return []; }),
    tgN: (X, o) => { const t = (X.c.tg || [])[o.n]; return t && t.uid != null ? [t.uid] : []; },
    putW: X => everyone('battlefield').filter(r => r.x.e4By === X.src).map(r => r.uid),
    exStill: X => { const E = e4X(X); return (X.tags.exiled || []).filter(u => { const f = findInst(u); return f && f.zone === 'exile' && (!E.lx || E.lx[u] == null || E.lx[u] === (f.x.e4Lx || 0)); }); },
  });
  Object.assign(e4NUMS, {
    flW: X => e4Flw(X, true), flL: X => e4Flw(X, false),
    discN: (X, q) => seatsOf(X, q.p).reduce((a, p) => { const d = G.players[p].e4Disc; return a + (d && d.k === turnKey() ? d.n : 0); }, 0),
    fore: X => everyone('exile').filter(r => r.x.owner === X.me && r.x.foretold).length,
    colN: X => { const r = refsOf(X, { q: 'it' })[0]; return r && !r.x.faceDown ? colorsOf(r.x.card).size : 0; },
    lostE: X => +(e4Src(X) || {}).e4LostE || 0,
  });
  Object.assign(e4CONDS, {
    gyTopC: (X, c) => { const p = seatsOf(X, c.p)[0], l = p == null ? [] : G.players[p].z.graveyard; if (p != null) X.thatP = p; return l.length > 0 && typeIs(e4Ty(ref(l[l.length - 1].uid)), 'creature'); },
    gyAboveN: (X, c) => { const g = G.players[X.me].z.graveyard, i = g.findIndex(x => x.uid === X.src); return i >= 0 && g.slice(i + 1).filter(x => typeIs(String(x.card.type || '').split(' // ')[0], 'creature')).length >= c.n; },
    gyOnly: X => { const l = G.players[X.me].z.graveyard.filter(x => typeIs(String(x.card.type || '').split(' // ')[0], 'creature')); return l.length === 1 && l[0].uid === X.src; },
    ahead: (X, c) => opponentsOf(X.me).filter(alive).some(p => G.players[p].z.hand.length >= G.players[X.me].z.hand.length + c.n),
    onTop: X => { const r = refsOf(X, { q: 'it' })[0], u = r ? r.uid : (X.tags.revealed || [])[0]; const f = findInst(u); return !!f && f.zone === 'library' && G.players[f.p].z.library[0] === f.x; },
    auras: (X, c) => everyone('battlefield').filter(r => r.x.att === X.src && rx('\\bAura\\b', '').test(typeOf(r.x))).length >= c.n,
    exShare: X => { const l = heldBy(X).map(ref).filter(r => r && r.zone === 'exile'); return l.length > 0 && e4AT.some(t => l.every(r => typeIs(e4Ty(r), t))); },
    comCol: X => { const n = {}; for (const r of everyone('battlefield')) if (!r.x.faceDown && !r.x.emblem) for (const c of colorsOf(r.x.card)) n[c] = (n[c] || 0) + 1; const m = Math.max(0, ...Object.values(n)), t = refsOf(X, { q: 'e4', k: 'tgN', n: 0 })[0]; return m > 0 && !!t && !t.x.faceDown && [...colorsOf(t.x.card)].some(c => n[c] === m); },
    exFlash: X => (X.tags.exiled || []).map(ref).some(r => r && (typeIs(e4Ty(r), 'instant') || printedKeywords(r.x.card).has('flash'))),
    tgPerm: X => { const t = (X.c.tg || []).find(Boolean); return !!t && t.k !== 'player'; },
  });
  Object.assign(e4ST, {
    isf: (X, r) => typeIs(e4Ty(r), 'instant') || typeIs(e4Ty(r), 'sorcery') || (typeIs(e4Ty(r), 'creature') && printedKeywords(r.x.card).has('flying')),
    disced: (X, r) => r.x.discT === turnKey(), susp: (X, r) => r.zone === 'exile' && !!r.x.susp && (r.x.counters || {}).time > 0,
    fresh: (X, r) => r.zone === 'graveyard' && (r.x.discT === turnKey() || e4L().some(e => e.u === r.uid && e.f === 'library' && e.t === 'graveyard')),
  });
  Object.assign(e4MODS, { canEnch: (X, m, r) => e4CanEnch(X, r.x, refsOf(X, { q: 'it' }).find(onBF) || ref(X.src)) });
  e4SEATS.mostCr = X => { const n = p => G.players[p].z.battlefield.filter(x => isCreature(x)).length, l = G.players.map((_, i) => i).filter(alive), m = Math.max(...l.map(n)); return l.filter(p => n(p) === m); };
  const e4Move6 = A.move, e4Later6 = A.later, e4Search6 = A.search, e4Mana6 = A.mana;
  Object.assign(A, {
    async move(X, n) { await e4Move6(X, n); const s = n.to && n.to.z === 'battlefield' && ref(X.src); if (onBF(s)) { const l = X.it.concat(X.those).filter((u, i, a) => u !== X.src && a.indexOf(u) === i && onBF(ref(u))); if (l.length) s.x.e4Put = l; } },
    async later(X, n) { const E = e4X(X); E.lx = {}; if (/"q":"tg0"|"k":"tgCtl"/.test(JSON.stringify(n.s))) E.ltg = JSON.parse(JSON.stringify((X.c.tg || []).filter(Boolean))); for (const u of X.tags.exiled || []) { const f = findInst(u); if (f) E.lx[u] = f.x.e4Lx || 0; } return e4Later6(X, n); },
    async search(X, n) { if (n.z.includes('library') && G.e4NoS === turnKey()) { say(X, 'libraries can\'t be searched this turn'); const z = n.z.filter(t => t !== 'library'); if (z.length) return e4Search6(X, { ...n, z }); X.did = false; X.n = 0; mention(X, []); X.it = [-2]; X.pile = []; X.mustShuffle = seatsOf(X, n.w); return; } return e4Search6(X, n); },
    async mana(X, n) { const po = poolOf(G.players[X.by]), b = { ...po }; await e4Mana6(X, n); const a = {}; for (const c of 'WUBRGC') if ((po[c] || 0) > (b[c] || 0)) a[c] = po[c] - (b[c] || 0); e4X(X).mana = { p: X.by, a }; },
    async e4EachFlip(X, n) { const F = (X.flips || []).slice(), S = e4X(X).flS; for (let i = 0; i < F.length; i++) if (!!F[i] === !!n.win) { if (S && S[i] != null) { if (!alive(S[i])) continue; X.thatP = S[i]; } await doit(X, n.s); X.flips = F; if (X.stop) return; } X.did = F.some(v => !!v === !!n.win); },
    async e4FlipO(X) { const l = inOrder(opponentsOf(X.me).filter(alive)); X.flips = []; e4X(X).flS = l; for (const p of l) { const w = Math.random() < 0.5; X.flips.push(w); say(X, nm(X.me) + (w ? ' wins' : ' loses') + ' the flip for ' + nm(p)); } X.n = X.flips.filter(Boolean).length; X.did = l.length > 0; },
    async e4FlipC(X, n) { const l = pool(X, { ...n.f, z: 'battlefield' }), t = []; for (const r of l) if (Math.random() < 0.5) t.push(r); say(X, 'a coin for each of ' + l.length + ' creatures; tails: ' + (t.map(cn).join(', ') || 'none')); mention(X, t.map(r => r.uid)); if (!t.length) X.it = [-2]; X.did = l.length > 0; },
    async e4SkipT(X, n) { const k = Math.max(0, num(X, n.n)), pl = G.players[X.by]; X.did = k > 0; if (k) { pl.skipT = (+pl.skipT || 0) + k; say(X, nm(X.by) + ' skips their next ' + (k === 1 ? 'turn' : k + ' turns')); } else say(X, nm(X.by) + ' skips no turn'); },
    async e4Reord(X, n) { const pl = G.players[n.rnd ? X.me : X.by], g = pl.z.graveyard; X.did = g.length > 1; if (g.length < 2) return; if (n.rnd) { shuffle(g); say(X, pl.name + "'s graveyard is put in a random order"); G.seq++; return; } let l = g.map(x => ref(x.uid)); const top = []; for (let k = 0; k < g.length - 1; k++) { const s = await ask.objs(X, X.by, l, 0, 1, 'reorder the graveyard: which card is number ' + (k + 1) + ' from the top? (none = the rest stays in the order it has)', 'low'); if (!s.length) break; top.push(s[0].x); l = l.filter(r => r !== s[0]); } const rest = l.map(r => r.x); g.splice(0, g.length, ...rest, ...top.reverse()); G.seq++; say(X, pl.name + ' puts their graveyard in the order they choose'); },
    async e4Bolster(X, n) { const k = Math.max(0, num(X, n.n)), l = everyone('battlefield').filter(r => r.p === X.by && isCreature(r.x)); X.did = false; if (!k || !l.length) return; const m = Math.min(...l.map(r => pt(r.x, r.p)[1])), s = await ask.objs(X, X.by, l.filter(r => pt(r.x, r.p)[1] === m), 1, 1, 'bolster ' + k + ': the creature with the least toughness', 'high'); for (const r of s) { putCounters(r.x, r.p, '+1/+1', k, X.me); say(X, k + ' +1/+1 counter' + (k > 1 ? 's' : '') + ' on ' + cn(r) + ' (bolster)'); } X.did = s.length > 0; mention(X, s.map(r => r.uid)); },
    async e4LoseBut(X, n) { const b = G.players[X.me].life, k = Math.max(0, b - num(X, n.n)); if (k) await e4Life(X, X.me, -1, k); X.lost = Math.max(0, b - G.players[X.me].life); const s = e4Src(X); if (s) s.e4LostE = X.lost; X.did = X.lost > 0; },
    async e4OverH(X, n) { const u = X.it[0] != null ? X.it[0] : X.those[0], p = u == null ? X.thatP : ctrlOf(X, u); X.did = false; if (p == null || !alive(p)) return; const h = everyone('hand').filter(r => r.p === p), k = h.length - num(X, n.n); if (k <= 0) { say(X, nm(p) + ' has no more than ' + num(X, n.n) + ' cards in hand'); return; } const s = await ask.objs(X, p, h, k, k, 'exile ' + k + ' card' + (k > 1 ? 's' : '') + ' from your hand', 'low'); await e4As(X, p, () => e4On(X, s.map(r => r.uid), 'exile')); X.did = s.length > 0; },
    async e4OnlyN(X, n) { const pl = G.players[X.me]; pl.e4One = { k: turnKey(), n: e4CastN(X.me) + n.n, by: X.c.name }; say(X, nm(X.me) + ' can cast only ' + (n.n === 1 ? 'one more spell' : n.n + ' more spells') + ' this turn'); X.did = true; },
    async e4NameLk(X) { const nm1 = String(X.nam || '').toLowerCase(); X.did = !!nm1; if (!nm1) return; G.e4NmLk = [...(G.e4NmLk || []), { p: X.me, nm: nm1, by: X.c.name }]; say(X, 'until the next turn of ' + nm(X.me) + ", opponents can't cast spells named " + X.nam); },
    async e4Repro(X) { const p = X.chosenP != null ? X.chosenP : X.thatP; X.did = p != null; if (p == null) return; const pl = G.players[p]; pl.protE = true; pl.lifeLock = { ...(pl.lifeLock || {}), next: 1 }; X.thatP = p; say(X, 'until the next turn of ' + pl.name + ' they have protection from everything and their life total can\'t change'); G.seq++; },
    async e4NoGain(X, n) { for (const p of seatsOf(X, n.p)) { const pl = G.players[p]; if (pl.e4NoG !== 'ever') pl.e4NoG = n.ever ? 'ever' : turnKey(); say(X, pl.name + " can't gain life " + (n.ever ? 'for the rest of the game' : 'this turn')); X.did = true; } },
    async e4Safe(X) { const pl = G.players[X.me]; pl.noLoseT = turnKey(); pl.e4NoLL = turnKey(); X.did = true; say(X, 'this turn ' + pl.name + " can't lose life or the game, and their opponents can't win"); },
    async e4NoSrch(X) { G.e4NoS = turnKey(); X.did = true; say(X, "players can't search libraries this turn"); },
    async e4KeepC(X) { G.players[X.me].keepCombat = turnKey(); X.did = true; },
    async e4ArtM(X, n) { const m = e4X(X).mana; X.did = !!m; if (!m) return; const pl = G.players[m.p], po = poolOf(pl), l = []; for (const c in m.a) for (let i = 0; i < m.a[c] && po[c] > 0; i++) { po[c]--; l.push(n && n.x ? { c, only: 'costs with {X}', e4x: 1 } : { c, only: 'artifact', e4ab: 1 }); } pl.rpool = [...(pl.rpool || []), ...l]; if (l.length) say(X, n && n.x ? 'that mana can only be spent on costs that contain {X}' : "that mana can't be spent to cast nonartifact spells"); },
    async e4Look(X) { const l = refsOf(X, { q: 'those' }).concat((X.tags.exiled || []).map(ref)).filter(r => r && r.zone === 'exile'); for (const r of l) r.x.e4Look = [...new Set([...(r.x.e4Look || []), X.me])]; X.did = l.length > 0; if (l.length) say(X, nm(X.me) + ' may look at ' + (l.length === 1 ? 'it' : 'them') + ' in exile'); },
    async e4UnsusT(X) { let k = 0; const l = X.those.length ? X.those.map(ref) : everyone('battlefield').filter(r => r.p !== X.me); for (const r of l) if (r && r.x.suspected) { delete r.x.suspected; k++; say(X, cn(r) + ' is no longer suspected'); } if (k) G.seq++; X.did = k > 0; },
    async e4CtlCr(X) { const u = X.it[0] != null ? X.it[0] : X.those[0], p = u == null ? null : ctrlOf(X, u), l = p == null ? [] : everyone('battlefield').filter(r => r.p !== p && isCreature(r.x) && !protectedFrom(r.x, r.p, e4Src(X) || r.x)); const s = l.length ? await ask.objs(X, p, l, 1, 1, 'choose a creature one of your opponents controls', 'foe') : []; X.did = s.length > 0; mention(X, s.map(r => r.uid)); if (!s.length) { X.it = [-2]; say(X, 'there is no creature to choose'); } },
    async e4RandEn(X) { const a = e4Src(X), l = a ? shuffle(everyone('battlefield').filter(r => isCreature(r.x) && e4CanEnch(X, a, r))).slice(0, 1) : []; X.did = l.length > 0; mention(X, l.map(r => r.uid)); if (l.length) say(X, 'chosen at random: ' + cn(l[0])); else X.it = [-2]; },
    async e4Angel(X) { /* rampage has a number, so it is given as a line */ const l = ['flying', 'first strike', 'trample', 'rampage 3'], k = l[await ask.option(X, X.by, 'which ability until your next upkeep?', l.map(e4Cap), 0)]; const s = k === 'rampage 3' ? { a: 'e4Ramp3' } : SEQ('~ gains ' + k + ' until your next turn'); if (s) await doit(X, s); },
    async e4Walk(X, n) { const t = String(n.t || X.typ || '').trim(), l = bfOf(refsOf(X, { q: 'self' })); X.did = !!t && l.length > 0; if (l.length && ['plains', 'island', 'swamp', 'mountain', 'forest'].includes(t.toLowerCase())) { await A.pump(X, { kw: { kw: [t.toLowerCase() + 'walk'], ab: [] }, dur: 'eot', pick: 0, s: { q: 'self' } }); X.did = true; return; } for (const r of l) if (t) { r.x.abT = [...(r.x.abT || []), e4Cap(t.toLowerCase()) + 'walk']; bandSync(r.x); G.seq++; say(X, cn(r) + ' gains ' + t.toLowerCase() + 'walk until end of turn'); } },
    async e4NbLand(X) { const L = ['Cave', 'Desert', 'Gate', 'Lair', 'Locus', 'Mine', 'Planet', 'Power-Plant', 'Sphere', 'Tower', 'Town', 'Urza\'s'], n = t => G.players[X.by].z.battlefield.filter(x => isSub(x, t)).length, b = L.map((t, i) => [n(t), i]).sort((a, c) => c[0] - a[0])[0][1]; X.typ = L[await ask.option(X, X.by, 'choose a nonbasic land type', L, b)]; X.did = true; say(X, nm(X.by) + ' chooses ' + X.typ); },
    async e4Both(X, n) { const s = await ask.objs(X, X.by, everyone('hand').filter(r => r.p === X.by), n.n, n.n, 'put ' + n.n + ' cards from your hand on your library', 'low'); X.did = s.length > 0; if (!s.length) return; const i = await ask.option(X, X.by, 'where do they go?', ['Both on top of the library', 'Both on the bottom'], 0); await moveTo(X, s, { z: 'library', pos: i ? 'bottom' : 'top', w: { p: 'ownx' }, ord: 1 }); },
    async e4Flip(X) { const r = e4Self(X); X.did = false; if (!r || r.zone === 'battlefield') return; await moveTo(X, [r], { z: 'battlefield', w: { p: 'by' } }); const f = ref(r.uid); if (onBF(f)) { transformNow(f.x, f.p); G.seq++; checkState(); } X.did = onBF(ref(r.uid)); mention(X, [r.uid]); },
    async e4LandNm(X, n) { const l = bfOf(refsOf(X, { q: 'it' })); await A.e4Is(X, { o: { q: 'it' }, l: [{ k: 'type', v: 'land' }], pt: null, add: 0, kw: null, ab: n.ab || null, dur: null }); for (const r of l) { e4TxtOn(r.x, { nm: e4Cap(n.t) }); say(X, 'its name is ' + e4Cap(n.t)); } },
    async e4Drain(X, n) {
      const t = (X.c.tg || []).find(Boolean), q = t && tgLive(X, (X.c.tg || []).indexOf(t)); let cap = 0; if (q) { if (q.k === 'player') cap = Math.max(0, G.players[q.p].life); else { const r = ref(q.uid); if (onBF(r)) cap = isCreature(r.x) ? Math.max(0, pt(r.x, r.p)[1]) : r.x.counters.loyalty != null ? +r.x.counters.loyalty || 0 : 999; } }
      X.dealt = 0; await doit(X, n.d); let g = Math.min(+X.dealt || 0, cap); if (n.bl) { const s = ((e4Src(X) || {}).cf || {}).e4sp || {}; g = Math.min(g, Math.max(0, Math.min(X.x, (s.B || 0) - 1))); } if (g > 0) await e4Life(X, X.me, 1, g); X.did = g > 0;
    },
    async e4YouCh(X, n) { const c = ((e4Src(X) || {}).cf || {}).cols || [], b = X.e4Boss; if (n.cols.every(k => c.includes(k))) { X.e4Boss = X.me; say(X, nm(X.me) + ' chooses for each player'); } try { await doit(X, n.s); } finally { if (b == null) delete X.e4Boss; else X.e4Boss = b; } },
  });
  { const tb6 = EXP.e4TurnBegins; EXP.e4TurnBegins = () => { tb6(); if (G.e4NmLk) { G.e4NmLk = G.e4NmLk.filter(e => e.p !== G.active); if (!G.e4NmLk.length) delete G.e4NmLk; } }; }



  /* ---- part 7: cards of their own kind ---- */
  const e4COL = ['white', 'blue', 'black', 'red', 'green'], e4CW = { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' };
  const e4From = p => { const n = G.players.length; return G.players.map((_, i) => (p + i) % n).filter(alive); };      // everybody, this player first
  const e4Hand = p => everyone('hand').filter(r => r.p === p);
  const e4Type1 = x => String(x.card.type || '').split(' // ')[0];
  const e4Us = (X, us) => { e4X(X).one = us; return { q: 'e4', k: 'uids', v: 'one' }; };
  // a sentence about "that creature", done to these
  const e4Do = async (X, t, us) => { const d = SEQ(t); if (!d || !us.length) return; const f = q => (q && typeof q === 'object' ? (Array.isArray(q) ? q.map(f) : q.q === 'that' && q.ty ? { q: 'e4', k: 'uids', v: 'one' } : Object.fromEntries(Object.entries(q).map(([k, v]) => [k, k === 'prog' ? v : f(v)]))) : q); e4X(X).one = us; await doit(X, f(d)); };
  // cards from the top of a library until one of them passes: { seen, hit }
  const e4Dig = (p, ok) => { const seen = []; for (const x of G.players[p].z.library) { const r = ref(x.uid); seen.push(r); if (ok(r)) return { seen, hit: r }; } return { seen, hit: null }; };
  const e4Bot = async (X, l, rnd) => { const m = l.map(r => ref(r.uid)).filter(r => r && r.zone === 'library'); for (const p of [...new Set(m.map(r => r.p))]) await e4As(X, p, () => moveTo(X, m.filter(r => r.p === p), { z: 'library', pos: 'bottom', w: { p: 'ownx' }, ...(rnd ? { rnd: 1 } : { ord: 1 }) })); };
  const e4Own1 = { w: { p: 'ownx' } };
  const e4SetLife = async (X, p, v) => { const d = v - G.players[p].life; if (d) await e4Life(X, p, d > 0 ? 1 : -1, Math.abs(d)); };
  const e4Best = (l, n) => l.map((r, i) => [r, i]).sort((a, b) => b[0] - a[0]).slice(0, n || 1).map(q => q[1]);
  const e4Shares = (a, b) => e4AT.some(t => typeIs(a, t) && typeIs(b, t));
  Object.assign(e4REFS, {
    craft: X => ((e4Src(X) || {}).crafted || []).map(u => (u && u.uid != null ? u.uid : u)).filter(u => { const f = findInst(u); return f && f.zone === 'exile'; }),
    cspell: (X, o) => (X.c.tg || []).slice(o.ti || 0, (o.ti || 0) + 1).map(t => (t ? t.uid : null)).filter(u => u != null && findInst(u)),      // the spell that was the target, wherever it is now
    exMine: X => (X.tags.exiled || []).filter(u => { const f = findInst(u); return f && f.zone === 'exile' && f.x.owner === X.by; }),
    mostV: X => { const V = e4X(X).gotO || {}, m = Math.max(0, ...Object.values(V)); return m ? Object.keys(V).filter(u => V[u] === m).map(Number).filter(u => findInst(u)) : []; },
    revL: X => (e4X(X).revL || []).filter(u => { const f = findInst(u); return f && f.zone === 'library'; }),
  });
  Object.assign(e4NUMS, {
    snow: X => { const s = e4Src(X); return +((s && s.cf) || {}).e4sn || 0; },
    survT: X => +e4X(X).survT || 0,
    oppLost: X => opponentsOf(X.me).filter(p => alive(p) && lifeLostThisTurn(p) > 0).length,
  });
  Object.assign(e4CONDS, {
    noGift: X => !COND('the gift was promised') || !cond(X, COND('the gift was promised')),
    landfall: X => { const c = COND('you had a land enter the battlefield under your control this turn'); return !!c && cond(X, c); },
    exc: X => !!G.e4Exc && G.e4Exc.k === turnKey() && G.e4Exc.l.some(p => p !== X.me && opponentsOf(X.me).includes(p)),
    lifeD: (X, c) => { const p = c.p ? seatsOf(X, c.p)[0] : X.thatP; if (p != null) X.thatP = p; return p != null && Math.abs(G.players[X.me].life - G.players[p].life) <= c.n; },
    shEx: X => { const t = refsOf(X, { q: 'it' })[0] || (X.c.tg || []).map((_, i) => tgLive(X, i)).filter(Boolean).map(q => ref(q.uid))[0], l = (X.tags.exiled || (X.c.src && X.c.src.e4ExC) || []).map(ref).filter(Boolean); return !!t && l.some(r => e4Shares(e4Ty(r), e4Ty(t))); },
    noVo: X => !Object.keys(e4X(X).gotO || {}).length,
    idle: X => { const l = refsOf(X, { q: 'it' }).filter(onBF); return l.length > 0 && l.every(r => r.x.attackedT !== turnKey()); },
  });
  Object.assign(e4ST, {
    contA: (X, r) => r.zone === 'battlefield' && r.p === G.active && !r.x.sick,
    notCb: (X, r) => !e4L().some(e => e.u === r.uid && e.t === 'graveyard' && e.cb),
    fup: (X, r) => r.zone === 'exile' && !r.x.faceDown && r.x.hidBy == null,
  });
  Object.assign(e4MODS, { pwBat: (X, m, r) => { const p = X.thatP; return p != null && ((r.p === p && typeIs(typeOf(r.x), 'planeswalker')) || (typeIs(typeOf(r.x), 'battle') && r.x.prot === p)); } });
  e4SEATS.seat = (X, p) => [p.v];
  const e4Until7 = A.until;
  Object.assign(A, {
    async until(X, n) { await e4Until7(X, n); const E = e4X(X); E.revL = [...new Set([...(E.revL || []), ...(X.pile || [])])]; },
    async e4qGambit(X, n) {
      const q = await e4Aim(X, n.d), p = !q ? null : q.pl != null ? q.pl : (ref(q.u) || {}).p; X.did = false; if (p == null) return;
      const l = everyone('battlefield').filter(r => r.p === p && isCreature(r.x)), k = num(X, n.d.n);
      if (l.length && await ask.yes(X, p, 'have the ' + k + ' damage dealt to a creature you control instead?', k > 3)) { const s = await ask.objs(X, p, l, 1, 1, 'which creature takes the ' + k + ' damage?', 'low'); if (s.length) return A.dmg(X, { ...n.d, to: [{ ob: e4Us(X, [s[0].uid]) }] }); }
      return doit(X, n.d);
    },
    async e4qPw(X, n) { const l = bfOf(await objs(X, n.o, { z: 'battlefield', want: 'high' })); X.did = l.length > 0; for (const r of l) { e4X(X).pwS = [r.uid]; await A.dmg(X, { a: 'dmg', n: Math.max(0, +(r.x.counters || {}).loyalty || 0), to: n.to, s: { q: 'e4', k: 'uids', v: 'pwS' } }); } },
    async e4qPwOr(X, n) {
      const p = seatsOf(X, { p: 'that' })[0], k = num(X, n.n); X.did = p != null; if (p == null) return; const l = everyone('battlefield').filter(r => r.p === p && typeIs(typeOf(r.x), 'planeswalker'));
      const i = l.length ? await ask.option(X, X.me, k + ' damage to whom?', [nm(p), ...l.map(cn)], 0) : 0; X.thatP = p; return A.dmg(X, { a: 'dmg', n: k, to: i ? [{ ob: e4Us(X, [l[i - 1].uid]) }] : [{ pl: { p: 'that' } }] });
    },
    async e4qThaw(X, n) { const l = bfOf(await objs(X, n.o, { z: 'battlefield', want: 'foe' })); for (const r of l) { r.x.e4Thaw = n.eot ? turnKey() : 'ever'; bandSync(r.x); say(X, cn(r) + ' is no longer snow' + (n.eot ? ' until end of turn' : '')); } G.seq++; X.did = l.length > 0; },
    async e4qHi(X, n) { await e4Roll3(X, { n: 2, d: n.d }); const m = Math.max(...(X.rolls || [0])); X.rolls = [m]; X.roll = m; X.n = m; X.did = true; e4Nat(X.by, m, n.d); say(X, 'the lower roll is ignored: ' + m); },
    async e4qGrave(X, n) {
      await e4Roll3(X, { n: 2, d: 10 }); const r = (X.rolls || []).slice(), i = await ask.option(X, X.me, 'which roll is the number of +1/+1 counters? (the other one is the life)', r.map(String), 0), k = r[i], y = r[1 - i];
      const s = await ask.objs(X, X.me, G.players[X.me].z.graveyard.map(x => ref(x.uid)).filter(q => typeIs(e4Ty(q), 'creature')), 1, 1, 'return which creature card to the battlefield?', 'high'); if (s.length) await moveTo(X, s, { z: 'battlefield', w: { p: 'you' }, ctr: [{ kind: '+1/+1', n: k }] });
      const x0 = X.x; X.x = y; try { await doit(X, n.s); } finally { X.x = x0; } X.did = true;
    },
    async e4qBlood(X, n) { const l = refsOf(X, { q: 'it' }).filter(r => r.zone === 'stack'); for (const r of l) { r.x.e4Bt = (r.x.e4Bt || 0) + num(X, n.n); say(X, cn(r) + ' gains bloodthirst ' + num(X, n.n)); } X.did = l.length > 0; },
    async e4qProt(X, n) {
      const l = bfOf(await objs(X, n.o, { z: 'battlefield', want: 'high' })); X.did = l.length > 0;
      for (const r of l) { const w = [...(n.cl ? ['colorless'] : n.art ? ['artifacts'] : []), ...e4COL], seat = n.own ? r.p : X.by, c = w.map(k => everyone('battlefield').filter(q => q.p !== r.p && isCreature(q.x) && (k === 'colorless' ? !colorsOf(q.x.card).size : colorsOf(q.x.card).has(e4CW[k]))).length), i = await ask.option(X, seat, cn(r) + ' gains protection from what?', w.map(e4Cap), e4Best(c)[0]); r.x.protT = [...(r.x.protT || []), w[i]]; G.seq++; say(X, cn(r) + ' gains protection from ' + w[i] + ' until end of turn'); }
      mention(X, l.map(r => r.uid));
    },
    async e4qFrolic(X) { const t = (X.c.tg || []).find(q => q && q.k === 'player'), p = t ? t.p : X.thatP; X.did = p != null; if (p == null) return; const pl = G.players[X.me]; pl.e4ProtP = [...new Set([...(pl.e4ProtP || []), p])]; G.seq++; say(X, 'until the next turn of ' + pl.name + ' they and their planeswalkers have protection from ' + nm(p)); },
    async e4qVoteProt(X) { const V = X.votes || {}, m = Math.max(0, ...Object.values(V)), l = Object.keys(V).filter(k => V[k] === m && e4COL.includes(k)), f = ref(X.src); X.did = m > 0 && onBF(f); if (!X.did) return; f.x.abP = [...(f.x.abP || []), ...l.map(k => 'Protection from ' + k)]; bandSync(f.x); G.seq++; say(X, cn(f) + ' gains protection from ' + l.join(' and from ')); },
    async e4qAff(X) { for (const u of X.granted || []) { const r = ref(u); if (r && r.x.mp) r.x.mp.e4aff = 1; } X.did = true; },
    async e4qHarness(X) { const f = ref(X.src); X.did = onBF(f) && !f.x.e4Harn; if (!X.did) return; f.x.e4Harn = 1; f.x.s3harn = 1; bandSync(f.x); G.seq++; say(X, cn(f) + ' is harnessed: its ∞ ability is active'); },
    async e4qTef(X) { const y = inst(emblemCard(X.c.name, "You may activate loyalty abilities of planeswalkers you control on any player's turn any time you could cast an instant."), X.me, true); y.emblem = true; y.sick = false; G.players[X.me].z.battlefield.push(y); G.seq++; X.did = true; say(X, nm(X.me) + " gets an emblem: loyalty abilities of their planeswalkers on any player's turn, any time they could cast an instant"); },
    async e4qCasc(X) { const pl = G.players[X.me]; pl.e4Casc = [...(pl.e4Casc || []).filter(e => e.t === turnKey()), { t: turnKey(), by: X.c.name }]; X.did = true; say(X, 'the next spell ' + pl.name + ' casts this turn has cascade'); },
    async e4qBox(X) {
      const l = (X.c.tg || []).map((_, i) => tgLive(X, i)).filter(Boolean).map(t => ref(t.uid)).filter(onBF), s = ref(X.src); X.did = l.length === 2 && onBF(s) && l.every(r => !r.x.faceDown); if (!X.did) { say(X, 'nothing is exchanged'); return; }
      const t = l.map(r => String(r.x.card.text || '')); l.forEach((r, i) => e4TxtOn(r.x, { box: t[1 - i], w: X.src })); G.seq++; say(X, 'the text boxes of ' + cn(l[0]) + ' and ' + cn(l[1]) + ' are exchanged');
    },
    async e4qMystic(X) { const r = refsOf(X, { q: 'it' })[0] || (X.c.tg || []).map((_, i) => tgLive(X, i)).filter(Boolean).map(t => ref(t.uid))[0]; X.did = !!r && onBF(r); if (!X.did) return; G.e4Mys = [...(G.e4Mys || []).filter(e => e.t === turnKey()), { t: turnKey(), u: r.uid, c: bandCardNow(r.x, 'copy'), by: X.c.name }]; say(X, 'the next creatures or planeswalkers to enter this turn enter as copies of ' + cn(r)); },
    async e4qFroz(X, n) { const l = bfOf(await objs(X, n.o, { z: 'battlefield', want: 'foe' })); for (const r of l) { r.x.frozen = true; say(X, cn(r) + " doesn't untap during its controller's next untap step"); } X.did = l.length > 0; mention(X, l.map(r => r.uid)); },
    async e4qTruth(X) { const c = ((X.piles || [])[X.pileC == null ? 0 : X.pileC] || []).map(ref).filter(r => r && r.zone === 'library'), all = (X.piles || []).flat(), s = await ask.objs(X, X.me, c, 1, 1, 'put which card of that pile into your hand?', 'high'); if (s.length) await moveTo(X, s, { z: 'hand', ...e4Own1 }); await e4Bot(X, all.filter(u => !s.some(r => r.uid === u)).map(ref).filter(Boolean), false); X.did = s.length > 0; },
    async e4qPileM(X, n) {
      const us = []; if (n.it) { const f = refsOf(X, { q: X.it.length ? 'it' : 'self' }).filter(onBF)[0] || (onBF(ref(X.src)) ? ref(X.src) : null); if (f) { if (!f.x.token) us.push(f.uid); note(X, f.uid); moveInst(f.uid, f.x.owner, 'exile'); } for (const r of e4Top(X.me, 1)) { note(X, r.uid); moveInst(r.uid, X.me, 'exile'); us.push(r.uid); } }
      else for (const p of seatsOf(X, n.w)) for (const x of G.players[p].z.graveyard.slice()) if (typeIs(e4Type1(x), 'creature')) { note(X, x.uid); moveInst(x.uid, p, 'exile'); us.push(x.uid); }
      const l = shuffle(us.filter(u => { const f = findInst(u); return f && f.zone === 'exile'; })), done = []; say(X, 'exiles ' + l.length + ' card' + (l.length === 1 ? '' : 's') + ' in a face-down pile and shuffles it'); for (const u of l) if (manifestCard(u, X.me, 'manifest')) done.push(u);
      say(X, nm(X.me) + ' manifests ' + done.length + ' card' + (done.length === 1 ? '' : 's')); X.did = done.length > 0; X.n = done.length; tag(X, 'manifested', done); mention(X, done);
    },
    async e4qTome(X) { const pl = G.players[X.me]; pl.e4Draw = [...(pl.e4Draw || []), { t: turnKey(), k: 'tome', src: X.src, by: X.c.name }]; X.did = true; say(X, 'the next time ' + pl.name + ' would draw a card this turn, the top card of the exiled pile goes to its owner\'s hand instead'); },
    async e4qCloakH(X) { const s = await ask.objs(X, X.me, e4Hand(X.me), 1, 1, 'cloak which card from your hand?', 'high'); X.did = false; for (const r of s) { note(X, r.uid); if (manifestCard(r.uid, X.me, 'cloak')) { X.did = true; tag(X, 'manifested', [r.uid]); mention(X, [r.uid]); say(X, nm(X.me) + ' cloaks a card from their hand'); } } },
    async e4qGorger(X) { const p = seatsOf(X, { p: 'def' })[0], got = []; X.did = false; if (p == null) return; for (const t of e4AT) { const l = everyone('graveyard').filter(r => r.p === p && !got.includes(r.uid) && typeIs(e4Ty(r), t)); if (!l.length) continue; const s = await ask.objs(X, X.me, l, 0, 1, 'exile which ' + t + ' card?', 'high'); got.push(...s.map(r => r.uid)); } if (got.length) await e4On(X, got, 'exile'); X.did = got.length > 0; X.n = got.length; },
    async e4qSanar(X) {
      const mine = new Set(); for (const x of G.players[X.me].z.battlefield) if (!x.faceDown && !x.emblem) for (const c of colorsOf(x.card)) mine.add(c); const L = (X.pile || []).map(ref).filter(r => r && r.zone === 'library'), got = [];
      for (const w of e4COL) { if (!mine.has(e4CW[w])) continue; const l = L.filter(r => !got.includes(r.uid) && colorsOf(r.x.card).has(e4CW[w])); if (!l.length) continue; const s = await ask.objs(X, X.me, l, 0, 1, 'exile a ' + w + ' card?', 'high'); got.push(...s.map(r => r.uid)); }
      if (got.length) await e4On(X, got, 'exile'); else { X.it = [-2]; X.tags.exiled = []; } X.did = got.length > 0;
    },
    async e4qAim(X) {
      const r = refsOf(X, { q: 'it' }).find(q => q.zone === 'stack'), s = ref(X.src), h = s && s.x.att != null ? ref(s.x.att) : null; X.did = false; if (!r || r.x.abil || !onBF(h)) return; const pr = spellProgOf(r.x), old = Array.isArray(r.x.tg) ? r.x.tg : [], idx = pr ? pr.T.map((_, i) => i).filter(i => old[i]) : [];
      if (idx.length !== 1 || old.filter(Boolean).length !== 1) { say(X, cn(r) + " doesn't have a single target"); return; } const t = candidates(pr.T[idx[0]], r.p, r.x).find(c => c.k !== 'player' && c.uid === h.uid);
      if (!t) { say(X, cn(h) + ' is no legal target for ' + cn(r)); return; } r.x.tg = old.map((o, i) => (i === idx[0] ? { ...t } : o)); X.did = true; say(X, 'the target of ' + cn(r) + ' is now ' + cn(h));
    },
    async e4qVote(X, n) {
      const E = e4X(X), res = []; E.gotO = {};
      for (const p of e4From(X.me).filter(q => seatsOf(X, n.p).includes(q))) for (let k = e4Votes(p); k > 0; k--) { const l = pool(X, n.f), s = await ask.objs(X, e4Voter(p), l, n.opt ? 0 : 1, 1, 'the vote of ' + nm(p), p === X.me && !n.opt ? 'high' : 'foe'); for (const r of s) E.gotO[r.uid] = (E.gotO[r.uid] || 0) + 1; if (n.sec) res.push([p, s[0]]); else say(X, nm(p) + ' votes for ' + (s[0] ? cn(s[0]) : 'nothing')); }
      for (const [p, r] of res) say(X, nm(p) + ' voted for ' + (r ? cn(r) : 'nothing')); X.did = Object.keys(E.gotO).length > 0;
    },
    async e4qMostD(X) { const l = e4REFS.mostV(X); X.did = l.length > 0; if (l.length) await e4Do(X, 'destroy that creature', l); },
    async e4qGot(X, n) { const V = { ...(e4X(X).gotV || {}) }; X.did = false; for (const p of inOrder(opponentsOf(X.me).filter(alive))) for (let i = 0; i < (V[p] || 0); i++) { X.thatP = p; X.hist = []; await doit(X, n.s); X.did = true; } },
    async e4qJar(X) {
      const ex = e4REFS.exStill(X); for (const p of inOrder(G.players.map((_, i) => i).filter(alive))) { const h = e4Hand(p); if (h.length) await e4As(X, p, () => e4On(X, h.map(r => r.uid), 'discard')); }
      const l = ex.map(ref).filter(r => r && r.zone === 'exile'); if (l.length) await moveTo(X, l, { z: 'hand', ...e4Own1 }); for (const p of G.players.map((_, i) => i)) { const k = l.filter(r => r.x.owner === p).length; if (k) say(X, nm(p) + ' takes back ' + k + ' card' + (k > 1 ? 's' : '')); } X.did = true;
    },
    async e4qSurv(X, n) { const us = e4Top(X.by, num(X, n.n)).map(r => r.uid); await doit(X, n.s); e4X(X).survT = us.filter(u => { const f = findInst(u); return f && f.zone === 'library'; }).length; X.did = true; },
    async e4qSlow(X) { const p = seatsOf(X, { p: 'that' })[0]; X.did = false; if (p == null) return; const s = q => +G.players[q].speed || 0; if (s(p) > 1 && G.players.every((q, i) => i === p || q.lost || s(i) < s(p))) { G.players[p].speed--; X.did = true; say(X, "the speed of " + nm(p) + ' is now ' + s(p)); } else say(X, "the speed of " + nm(p) + ' does not change'); },
    async e4qGlory(X) { const u = X.it[0], s = u != null ? X.snap[u] : null, f = ref(u); X.did = false; if (!s) return; const ty = String(s.ty || (f && e4Ty(f)) || ''), nm1 = String((s.cd && s.cd.name) || (f && f.x.card.name) || ''), p = s.p; if (!rx('\\bGod\\b', '').test(ty)) { say(X, 'it was not a God'); return; } const h = e4Hand(p); await show(X, h, 'the hand of ' + nm(p)); say(X, nm(p) + ' reveals ' + (h.map(cn).join(', ') || 'an empty hand')); const l = h.filter(r => r.x.card.name === nm1); if (l.length) await e4On(X, l.map(r => r.uid), 'exile'); X.did = true; },
    async e4qSecT(X, n) { const f = ref(X.src), i = await ask.option(X, X.me, 'choose one in secret', n.l, Math.floor(Math.random() * n.l.length)); if (f) f.x.chosen = n.l[i]; X.did = !!f; say(X, nm(X.me) + ' secretly chooses ' + n.l.slice(0, -1).join(', ') + ' or ' + n.l[n.l.length - 1]); },
    async e4qRevB(X) { const l = e4REFS.revL(X).map(ref).filter(Boolean); X.did = l.length > 0; await e4Bot(X, l, true); },
    async e4qDagger(X) {
      const p = seatsOf(X, { p: 'that' })[0], tp = (X.c.tg || []).find(q => q && q.k === 'player'), q = tp ? tp.p : p, l = q == null ? [] : e4Hand(q).filter(r => !typeIs(e4Ty(r), 'land')); for (let i = 0; i < (X.c.tg || []).length; i++) { const t = tgLive(X, i); if (t && t.k !== 'player' && onBF(ref(t.uid))) l.push(ref(t.uid)); }
      const s = l.length && onBF(ref(X.src)) ? await ask.objs(X, X.me, l, 1, 1, 'exile which card (from the hand, or the chosen creature)?', 'high') : []; X.did = s.length > 0; if (s.length) await e4On(X, [s[0].uid], 'exile', { dur: 'src' });
    },
    async e4qMoon(X) { const s = SEQ('choose a creature card name'); if (s) await doit(X, s); const f = ref(X.src), v = String(X.nam || ''); X.did = !!v; if (!v) return; const l = [...((f && f.x.e4Nms) || []), v.toLowerCase()]; if (f) f.x.e4Nms = l; const us = everyone('battlefield').filter(r => isCreature(r.x) && !r.x.faceDown && String(r.x.card.name || '').toLowerCase().split(' // ').some(q => l.includes(q))).map(r => r.uid); if (us.length) await e4Do(X, 'goad that creature', us); },
    async e4qUnif(X, n) { const l = bfOf(await objs(X, n.o, { z: 'battlefield', want: 'foe' })); X.did = l.length > 0; for (const r of l) { const p = r.x.owner; draw(p, num(X, n.n)); await moveTo(X, [r], { z: 'library', pos: 'shuffle', ...e4Own1 }); } },
    async e4qPyxis(X) { const l = heldBy(X).map(ref).filter(r => r && r.zone === 'exile'), m = l.filter(r => !typeIs(e4Ty(r), 'instant') && !typeIs(e4Ty(r), 'sorcery')); for (const r of l) { delete r.x.hidBy; delete r.x.faceDown; delete r.x.oxFd; } for (const p of e4From(G.active)) { const k = l.filter(r => r.x.owner === p); if (k.length) say(X, nm(p) + ' turns face up ' + k.map(cn).join(', ')); } X.did = l.length > 0; if (m.length) await moveTo(X, m, { z: 'battlefield', ...e4Own1 }); },
    async e4qCollide(X) {
      const all = everyone('battlefield').filter(r => isCreature(r.x)), l = [...new Set(all.filter(r => !r.x.token).map(r => r.x.owner))].filter(alive); X.did = all.length > 0; if (all.length) await moveTo(X, all, { z: 'library', pos: 'shuffle', ...e4Own1 }); for (const p of l) shuffle(G.players[p].z.library);
      for (const p of inOrder(l)) { const { seen, hit } = e4Dig(p, r => typeIs(e4Ty(r), 'creature')); say(X, nm(p) + ' reveals ' + seen.length + ' card' + (seen.length === 1 ? '' : 's') + (hit ? ' and finds ' + cn(hit) : ' and no creature card')); await show(X, seen, 'revealed by ' + nm(p)); if (hit) await e4As(X, p, () => moveTo(X, [hit], { z: 'battlefield', ...e4Own1 })); await e4Bot(X, seen.filter(r => r !== hit), true); }
    },
    async e4qConcert(X, n) {
      const mine = () => everyone('battlefield').filter(r => r.p === X.me && isCreature(r.x)), W = r => String(r.x.card.text || '').match(rx('\\b(?:plains|island|swamp|mountain|forest|desert|legendary land|nonbasic land|snow \\w+)walk\\b', 'g')) || [], l = mine(), kw = new Set(), wk = new Set(), pr = new Set(); X.did = false;
      for (const r of l) { const h = kws(r.x, r.p); for (const k of n.l) if (h.has(k)) kw.add(k); if (n.l.includes('landwalk')) for (const k of ['plainswalk', 'islandwalk', 'swampwalk', 'mountainwalk', 'forestwalk']) if (h.has(k)) wk.add(k); if (n.l.includes('landwalk')) for (const w of W(r)) wk.add(w.toLowerCase()); if (n.l.includes('protection')) for (const q of protections(r.x, r.p)) pr.add(q); }
      for (const r of l) { if (kw.size) r.x.kwT = [...new Set([...(r.x.kwT || []), ...kw])]; if (wk.size) { r.x.abT = [...(r.x.abT || []), ...[...wk].filter(w => !kws(r.x, r.p).has(w)).map(e4Cap)]; bandSync(r.x); } if (pr.size) r.x.protT = [...new Set([...(r.x.protT || []), ...pr])]; }
      const all = [...kw, ...wk, ...[...pr].map(q => 'protection from ' + q)]; X.did = all.length > 0 && l.length > 0; if (X.did) { G.seq++; say(X, 'creatures ' + nm(X.me) + ' controls gain ' + all.join(', ') + ' until end of turn'); } else say(X, 'no creature ' + nm(X.me) + ' controls has any of those abilities');
    },
    async e4qSands(X) {
      const l = e4From(X.me), tot = l.map(p => G.players[p].life), left = tot.slice(), res = [], bot = G.players[X.me].bot || !human(X.me), rank = left.slice().sort((a, b) => b - a);
      for (let i = 0; i < l.length; i++) { const def = l[i] === X.me ? rank[0] : null, d = i === 0 ? left.indexOf(rank[0]) : Math.max(0, left.indexOf(Math.min(...left))), k = left.length > 1 ? await ask.option(X, X.me, 'which life total does ' + nm(l[i]) + ' get? (they have ' + tot[i] + ')', left.map(String), d) : 0; res.push([l[i], left[k]]); left.splice(k, 1); }
      for (const [p, v] of res) { if (v !== G.players[p].life) { await e4SetLife(X, p, v); say(X, nm(p) + ' now has ' + v + ' life'); } } X.did = true;
    },
    async e4qBid(X) {
      const l = e4From(X.me); let hi = await ask.number(X, X.me, 'how much life do you bid?', 0, Math.max(0, G.players[X.me].life), Math.min(3, Math.max(0, G.players[X.me].life - 1))), who = X.me, i = 0, quiet = 0; say(X, nm(X.me) + ' bids ' + hi + ' life');
      while (l.length > 1 && quiet < l.length - 1 && i < 400) { i++; const p = l[i % l.length]; if (p === who) { quiet = l.length; break; } const m = Math.max(0, G.players[p].life), v = m > hi && await ask.yes(X, p, nm(who) + ' bids ' + hi + ' life: bid more?', hi < Math.min(6, Math.floor(m / 6))) ? await ask.number(X, p, 'how much life do you bid?', hi + 1, m, hi + 1) : 0; if (v > hi) { hi = v; who = p; quiet = 0; say(X, nm(p) + ' bids ' + hi); } else { quiet++; say(X, nm(p) + ' does not top the bid'); } }
      say(X, nm(who) + ' has the high bid: ' + hi); await e4Life(X, who, -1, hi); draw(who, 4); X.did = true;
    },
    async e4qDread(X) {
      const T = {}; for (const p of inOrder(G.players.map((_, i) => i).filter(alive))) { const s = await ask.objs(X, p, e4Hand(p), 1, 1, 'discard a card', 'low'); if (s.length) T[p] = [s[0].uid, e4Ty(s[0])]; }
      for (const p of inOrder(Object.keys(T).map(Number))) await e4As(X, p, () => e4On(X, [T[p][0]], 'discard')); X.did = Object.keys(T).length > 0; if (!T[X.me]) return; for (const p of opponentsOf(X.me).filter(alive)) if (T[p] && e4Shares(T[p][1], T[X.me][1])) await e4Life(X, p, -1, 3);
    },
    async e4qSucc(X) {
      const i = await ask.option(X, X.me, 'in which direction?', ['Left', 'Right'], 0), l0 = e4From(X.me), l = i ? [l0[0], ...l0.slice(1).reverse()] : l0, res = []; say(X, nm(X.me) + ' chooses ' + (i ? 'right' : 'left'));
      for (let k = 0; k < l.length; k++) { const p = l[k], t = l[(k + 1) % l.length], s = t === p ? [] : await ask.objs(X, p, everyone('battlefield').filter(r => r.p === t && isCreature(r.x)), 1, 1, 'choose a creature ' + nm(t) + ' controls', 'foe'); if (s.length) res.push([p, s[0].uid]); }
      for (const [p, u] of res) await e4As(X, p, () => e4On(X, [u], 'control', { dur: 'ever' })); X.did = res.length > 0;
    },
    async e4qSway(X) { const l = everyone('hand|graveyard|battlefield').filter(r => !r.x.emblem); await moveTo(X, l, { z: 'library', pos: 'shuffle', ...e4Own1 }); const o = e4From(G.active); for (const p of o) shuffle(G.players[p].z.library); say(X, 'every hand, graveyard and permanent is shuffled into the libraries'); for (const p of o) draw(p, 7); for (const p of o) await e4SetLife(X, p, 7); X.did = true; },
    async e4qBreach(X) { const l = everyone('battlefield').filter(r => !r.x.emblem); await e4On(X, l.map(r => r.uid), 'exile'); const k = l.map(r => findInst(r.uid)).filter(f => f && f.zone === 'exile').map(f => ({ u: f.x.uid, lx: f.x.e4Lx || 0 })); if (k.length) G.e4Br = [...(G.e4Br || []), { src: X.src, by: X.c.name, p: X.me, l: k }]; X.did = l.length > 0; },
    async e4qBrBack(X) { const p = G.active, l = (G.e4Br || []).filter(e => e.by === X.c.name).flatMap(e => e.l).filter(e => { const f = findInst(e.u); return f && f.zone === 'exile' && (f.x.e4Lx || 0) === e.lx && f.x.owner === p; }).map(e => ref(e.u)); const s = await ask.objs(X, p, l, 1, 1, 'return which of your exiled cards to the battlefield?', 'high'); X.did = s.length > 0; if (s.length) await e4As(X, p, () => moveTo(X, s, { z: 'battlefield', ...e4Own1 })); },
    async e4qVapors(X) {
      const o = inOrder(G.players.map((_, i) => i).filter(alive)), D = {}; for (const p of o) { const h = e4Hand(p); say(X, nm(p) + ' reveals ' + (h.map(cn).join(', ') || 'an empty hand')); const keep = new Set(); for (const w of e4COL) { const l = h.filter(r => colorsOf(r.x.card).has(e4CW[w])); if (!l.length) continue; const s = await ask.objs(X, p, l, 1, 1, 'keep which ' + w + ' card?', 'high'); s.forEach(r => keep.add(r.uid)); } D[p] = h.filter(r => !keep.has(r.uid) && !typeIs(e4Ty(r), 'land')).map(r => r.uid); }
      for (const p of o) if (D[p].length) await e4As(X, p, () => e4On(X, D[p], 'discard')); X.did = true;
    },
    async e4qRite(X) {
      const T = ['artifact', 'creature', 'land'], ord = []; while (T.length > 1) { const i = await ask.option(X, X.me, 'which type is number ' + (ord.length + 1) + '? (every player sacrifices ' + (ord.length + 1) + ' of it)', T.map(t => e4Cap(t) + 's'), 0); ord.push(T.splice(i, 1)[0]); } ord.push(T[0]); say(X, nm(X.me) + ' chooses the order ' + ord.join(', '));
      for (let k = 0; k < 3; k++) { const C = []; for (const p of inOrder(G.players.map((_, i) => i).filter(alive))) { const s = await ask.objs(X, p, everyone('battlefield').filter(r => r.p === p && typeIs(typeOf(r.x), ord[k])), k + 1, k + 1, 'sacrifice ' + (k + 1) + ' ' + ord[k] + (k ? 's' : ''), 'low'); C.push([p, s.map(r => r.uid)]); } for (const [p, us] of C) if (us.length) await e4As(X, p, () => e4On(X, us, 'sac')); } X.did = true;
    },
    async e4qSanity(X, n) {
      const p = (await resolveSeats(X, n.p))[0]; X.did = p != null; if (p == null) return; const h = e4Hand(p); say(X, nm(p) + ' reveals ' + (h.map(cn).join(', ') || 'an empty hand')); await show(X, h, 'the hand of ' + nm(p)); let l = h.slice(); const th = [], me = [];
      for (let i = 0; l.length; i++) { const w = i % 2 ? X.me : p, s = await ask.objs(X, w, l, 1, 1, 'exile a card from that hand' + (i % 2 ? ' (it ends in the graveyard)' : ' (you get it back)'), 'high'), r = s[0] || l[0]; (i % 2 ? me : th).push(r); l = l.filter(q => q !== r); await e4On(X, [r.uid], 'exile'); }
      const z = a => a.map(r => ref(r.uid)).filter(r => r && r.zone === 'exile'); if (z(th).length) await moveTo(X, z(th), { z: 'hand', ...e4Own1 }); if (z(me).length) await moveTo(X, z(me), { z: 'graveyard', ...e4Own1 }); X.did = h.length > 0;
    },
    async e4qTide(X) { const a = G.players.flatMap((pl, p) => (pl.z.phased || []).filter(x => isCreature(x) && x.phInd == null && x.phSrc == null).map(x => [x, p])), b = everyone('battlefield').filter(r => isCreature(r.x) && kws(r.x, r.p).has('phasing') || (isCreature(r.x) && hasKwLine(r.x.card, 'phasing'))); for (const [x, p] of a) phaseIn(x, p); for (const r of b) phaseOut(r.x, r.p, 'Time and Tide'); G.seq++; X.did = a.length + b.length > 0; if (a.length) say(X, a.map(q => q[0].card.name).join(', ') + ' phase in'); },
    async e4qFrFire(X, n) { const l = bfOf(await objs(X, n.o, { z: 'battlefield', want: 'foe' })); X.did = false; for (const r of l) { const p = r.p, h = shuffle(e4Hand(p)), c = h[0]; if (!c) { say(X, nm(p) + ' has no card to reveal'); continue; } const k = cmcOf(c.x); say(X, nm(p) + ' reveals ' + cn(c) + ' (mana value ' + k + ')'); X.did = true; if (k) await A.dmg(X, { a: 'dmg', n: k, to: [{ ob: e4Us(X, [r.uid]) }, { pl: { p: 'e4', k: 'seat', v: p } }] }); } },
    async e4qLuck(X, n) { const l = seatsOf(X, n.p), c = l.map(p => e4Top(p, 1)[0]); X.did = false; if (l.length < 2) { say(X, 'there are not two players to do it'); return; } const v = c.map(r => (r ? cmcOf(r.x) : 0)); l.forEach((p, i) => say(X, nm(p) + ' reveals ' + (c[i] ? cn(c[i]) : 'nothing'))); for (let i = 0; i < 2; i++) if (v[1 - i]) await e4Life(X, l[i], -1, v[1 - i]); for (let i = 0; i < 2; i++) if (c[i]) await e4As(X, l[i], () => moveTo(X, [c[i]], { z: 'hand', ...e4Own1 })); X.did = true; },
    async e4qWheel(X, n) {
      const pl = G.players[X.me]; if (n.get) { const s = SEQ('you get {E}{E}{E}'); if (s) await doit(X, s); } const m = Math.max(0, +pl.energy || 0), k = m ? await ask.number(X, X.me, 'pay how much energy?', 0, m, m) : 0, ex = []; if (k) { pl.energy = m - k; say(X, pl.name + ' pays ' + k + ' energy'); } for (const p of inOrder(G.players.map((_, i) => i).filter(alive))) { const h = e4Hand(p); if (!await ask.yes(X, p, 'exile your hand (' + h.length + ' card' + (h.length === 1 ? '' : 's') + ') and draw ' + k + '?', k > h.length)) continue; if (h.length) await e4As(X, p, () => e4On(X, h.map(r => r.uid), 'exile')); if (p === X.me) ex.push(...h.map(r => r.uid)); draw(p, k); }
      if (k >= 7) for (const u of ex) { const f = findInst(u); if (f && f.zone === 'exile' && f.x.owner === X.me) f.x.mp = { p: X.me, k: turnKey(), next: 1 }; } X.did = true;
    },
    async e4qPend(X, n) { const p = (await resolveSeats(X, n.p))[0]; X.did = p != null; if (p == null) return; const h = e4Hand(X.me), v = (await ask.text(X, X.me, 'choose a card name', h.length ? h[0].x.card.name : 'Forest')).trim(), has = h.some(r => String(r.x.card.name).toLowerCase().split(' // ').concat(String(r.x.card.name).toLowerCase()).includes(v.toLowerCase())); say(X, nm(X.me) + ' names ' + v); const g = await ask.yes(X, p, 'is ' + v + ' in the hand of ' + nm(X.me) + '?', Math.random() < 0.5); say(X, nm(p) + ' guesses ' + (g ? 'yes' : 'no')); X.did = false; if (g === has) { say(X, 'the guess was right'); if (await ask.yes(X, X.me, 'reveal your hand?', false)) say(X, nm(X.me) + ' reveals ' + (h.map(cn).join(', ') || 'an empty hand')); return; } if (await ask.yes(X, X.me, 'the guess was wrong: reveal your hand to draw a card?', true)) { say(X, nm(X.me) + ' reveals ' + (h.map(cn).join(', ') || 'an empty hand') + ': the guess was wrong'); draw(X.me, 1); X.did = true; } },
    async e4qPrevC(X, n) { const to = await e4Aim(X, n.d); X.did = !!to; if (!to) return; const c = e4COL.map(w => everyone('battlefield|stack').filter(r => r.p !== X.me && !r.x.faceDown && colorsOf(r.x.card).has(e4CW[w])).length), i = await ask.option(X, X.me, 'prevent the damage from sources of which color?', e4COL.map(e4Cap), e4Best(c)[0]); G.e4PrevC = [...(G.e4PrevC || []).filter(e => e.t === turnKey()), { t: turnKey(), to, col: e4CW[e4COL[i]], by: X.c.name }]; say(X, 'all damage ' + e4COL[i] + ' sources would deal to ' + (to.pl != null ? nm(to.pl) : cn(ref(to.u))) + ' this turn is prevented'); },
    async e4qInsights(X) { const l = e4Top(X.me, 10), got = []; X.did = l.length > 0; say(X, nm(X.me) + ' reveals ' + l.map(cn).join(', ')); await show(X, l, 'revealed'); for (const p of e4From(X.me).slice(1)) { if (!opponentsOf(X.me).includes(p)) continue; const s = await ask.objs(X, p, l.filter(r => !got.includes(r) && !typeIs(e4Ty(r), 'land')), 1, 1, 'choose a nonland card: ' + nm(X.me) + ' gets it', 'low'); if (s.length) { got.push(s[0]); say(X, nm(p) + ' chooses ' + cn(s[0])); } } if (got.length) await moveTo(X, got, { z: 'hand', ...e4Own1 }); await e4Bot(X, l.filter(r => !got.includes(r)), true); },
    async e4qConun(X) { const o = inOrder(G.players.map((_, i) => i).filter(alive)), N = {}; for (const p of o) { const lib = G.players[p].z.library, ct = {}; lib.forEach(x => { ct[x.card.name] = (ct[x.card.name] || 0) + 1; }); const b = Object.keys(ct).sort((a, c) => ct[c] - ct[a])[0] || 'Forest'; N[p] = (await ask.text(X, p, 'choose a card name', b)).trim(); say(X, nm(p) + ' names ' + N[p]); } for (const p of o) { const r = e4Top(p, 1)[0]; if (!r) continue; const ok = String(r.x.card.name).toLowerCase().split(' // ').concat(String(r.x.card.name).toLowerCase()).includes(N[p].toLowerCase()); say(X, nm(p) + ' reveals ' + cn(r) + (ok ? ': the name they chose' : '')); if (ok) await e4As(X, p, () => moveTo(X, [r], { z: 'hand', ...e4Own1 })); else await e4Bot(X, [r], false); } X.did = true; },
    async e4qAdapt(X) {
      const l = e4Top(X.me, 7), K = ['flying', 'first strike', 'double strike', 'deathtouch', 'haste', 'hexproof', 'indestructible', 'lifelink', 'menace', 'reach', 'trample', 'vigilance'], got = []; X.did = l.length > 0; if (!l.length) return; say(X, nm(X.me) + ' reveals ' + l.map(cn).join(', ')); await show(X, l, 'revealed');
      for (const k of K) { const m = l.filter(r => !got.includes(r) && printedKeywords(r.x.card).has(k)); if (!m.length) continue; const s = await ask.objs(X, X.me, m, 0, 1, 'choose a card with ' + k, 'high'); got.push(...s); }
      const b = await ask.objs(X, X.me, got.filter(r => !typeIs(e4Ty(r), 'instant') && !typeIs(e4Ty(r), 'sorcery')), 1, 1, 'put which one onto the battlefield? (the others go to your hand)', 'high'), h = got.filter(r => !b.includes(r)), g = l.filter(r => !got.includes(r)); if (b.length) await moveTo(X, b, { z: 'battlefield', w: { p: 'you' } }); if (h.length) await moveTo(X, h, { z: 'hand', ...e4Own1 }); if (g.length) await moveTo(X, g, { z: 'graveyard', ...e4Own1 });
    },
    async e4qBend(X) {
      const o = inOrder(G.players.map((_, i) => i).filter(alive)), P = {}, kill = [], tap = []; for (const p of o) { const l = everyone('battlefield').filter(r => r.p === p && !r.x.token && typeIs(typeOf(r.x), 'land')); if (!l.length) continue; const a = G.players[p].bot ? l.filter((_, i) => i % 2) : await ask.objs(X, p, l, 0, l.length, 'separate your lands into two piles: choose the first pile', 'high'); P[p] = [a, l.filter(r => !a.includes(r))]; }
      for (const p of o) if (P[p]) { const op = opponentsOf(p).filter(alive), c = op.length ? await ask.player(X, p, 'which opponent chooses one of your piles?', op) : p, i = await ask.option(X, c, 'which pile of the lands of ' + nm(p) + ' is destroyed? (the other one is tapped)', P[p].map(q => q.map(cn).join(', ') || 'no cards'), P[p][0].length >= P[p][1].length ? 0 : 1); say(X, nm(c) + ' chooses the pile ' + (P[p][i].map(cn).join(', ') || 'without cards')); kill.push(...P[p][i].map(r => r.uid)); tap.push(...P[p][1 - i].map(r => r.uid)); }
      if (kill.length) await e4Do(X, 'destroy that permanent', kill); const t = tap.filter(u => onBF(ref(u))); if (t.length) await e4Do(X, 'tap that permanent', t); X.did = kill.length + tap.length > 0;
    },
    async e4qRally(X) { let k = 0, i = 0; X.did = false; while (i++ < 60) { const l = e4Top(X.me, 3); if (!l.length) break; await e4On(X, l.map(r => r.uid), 'exile'); X.did = true; k += l.filter(r => !typeIs(e4Ty(r), 'land')).length; if (l.length < 3 || typeIs(e4Ty(l[l.length - 1]), 'land')) break; } if (k) { const s = SEQ('Create ' + k + ' 1/1 red Warrior creature token' + (k > 1 ? 's' : '')) || SEQ('Create a 1/1 red Warrior creature token'); if (s) await doit(X, s.a === 'eng' ? { ...s, prog: { ...s.prog, steps: s.prog.steps.map(q => ({ ...q, n: String(k) })) } } : s); } },
    async e4qMeld(X, n) {
      const p = (await resolveSeats(X, n.p))[0]; X.did = p != null; if (p == null) return; const a = e4Top(X.me, 1), b = e4Top(p, 2); await show(X, b, 'the top of the library of ' + nm(p));
      const go = async (l, q) => { if (!l.length) return; await e4As(X, q, () => e4On(X, l.map(r => r.uid), 'exile', { fd: 1 })); for (const r of l) { const f = findInst(r.uid); if (f && f.zone === 'exile') { f.x.mp = { p: q, k: turnKey(), keep: 1, any: 1 }; f.x.e4Look = [q]; holdExiled(f.x, q); } } say(X, nm(q) + ' exiles ' + l.length + ' card' + (l.length > 1 ? 's' : '') + ' face down and may play ' + (l.length > 1 ? 'them' : 'it')); }; await go(a, p); await go(b, X.me);
    },
    async e4qScalp(X) { const p = seatsOf(X, { p: 'that' })[0]; X.did = p != null; if (p == null) return; for (let i = 0; i < 60; i++) { const l = e4Top(p, 4); if (!l.length) break; await e4On(X, l.map(r => r.uid), 'exile'); say(X, nm(p) + ' exiles ' + l.map(cn).join(', ')); if (new Set(l.map(r => r.x.card.name)).size === l.length) break; } },
    async e4qGrim(X, n) { const p = (await resolveSeats(X, n.p))[0], g = G.players[X.me].z.graveyard, l = g.slice(-2).map(x => ref(x.uid)); X.did = p != null && l.length > 0; if (!X.did) return; const s = await ask.objs(X, p, l, 1, 1, 'which card is exiled? (the other one goes to the hand of ' + nm(X.me) + ')', 'high'), o = l.filter(r => !s.includes(r)); await e4On(X, s.map(r => r.uid), 'exile'); if (o.length) await moveTo(X, o, { z: 'hand', ...e4Own1 }); },
    async e4qGuff(X) {
      const l = X.those.map(ref).filter(onBF), who = [...new Set(l.map(r => r.p))], cast = []; X.did = l.length > 0; if (!l.length) return; await moveTo(X, l, { z: 'library', pos: 'shuffle', ...e4Own1 });
      for (const p of inOrder(who)) { const { seen, hit } = e4Dig(p, r => !typeIs(e4Ty(r), 'land')); await e4On(X, seen.map(r => r.uid), 'exile'); say(X, nm(p) + ' exiles ' + seen.length + ' card' + (seen.length === 1 ? '' : 's') + (hit ? ' down to ' + cn(hit) : '')); const rest = seen.filter(r => r !== hit).map(r => ref(r.uid)).filter(r => r && r.zone === 'exile'); if (rest.length) await e4As(X, p, () => moveTo(X, shuffle(rest), { z: 'library', pos: 'bottom', rnd: 1, ...e4Own1 })); if (hit) cast.push([p, hit.uid]); }
      for (const [p, u] of cast) await e4As(X, p, () => A.cast(X, { o: e4Us(X, [u]), free: 1 }, true));
    },
    async e4qClans(X) { const l = G.players[X.me].z.library.map(x => ref(x.uid)).filter(r => typeIs(e4Ty(r), 'creature')); X.did = false; if (e4NoSearch(X.me, X.c.name)) return; const s = await ask.objs(X, X.me, l, 0, 3, 'reveal three creature cards', 'high'); say(X, nm(X.me) + ' reveals ' + (s.map(cn).join(', ') || 'nothing')); if (s.length === 3 && new Set(s.map(r => r.x.card.name)).size === 3) { const r = shuffle(s.slice())[0]; await moveTo(X, [r], { z: 'hand', ...e4Own1 }); say(X, cn(r) + ' is chosen at random and goes to the hand of ' + nm(X.me)); X.did = true; } shuffle(G.players[X.me].z.library); G.seq++; say(X, nm(X.me) + ' shuffles'); },
    async e4qGoblin(X) { const o = inOrder(G.players.map((_, i) => i).filter(alive)), V = {}; for (const p of o) V[p] = await ask.number(X, p, 'hide how many items? (at least one; you lose that much life, and whoever hid the fewest then loses half their life)', 1, 999, 1 + Math.floor(Math.random() * 6)); for (const p of o) say(X, nm(p) + ' reveals ' + V[p] + ' item' + (V[p] === 1 ? '' : 's')); for (const p of o) await e4Life(X, p, -1, V[p]); const m = Math.min(...o.map(p => V[p])); for (const p of o) if (V[p] === m) { const k = Math.ceil(Math.max(0, G.players[p].life) / 2); if (k) await e4Life(X, p, -1, k); say(X, nm(p) + ' hid the fewest and loses half their life'); } X.did = true; },
    async e4qToy(X) {
      const f = ref(X.src), was = (f && f.x.e4Toy) || [], l = [1, 2, 3, 4, 5].filter(k => !was.includes(k)); X.did = l.length > 0 && !!f; if (!X.did) { say(X, 'every number has been chosen'); return; } const v = l[await ask.option(X, X.me, 'choose a number in secret', l.map(String), Math.floor(Math.random() * l.length))]; f.x.e4Toy = [...was, v]; const op = opponentsOf(X.me).filter(alive); if (!op.length) return; const p = await ask.player(X, X.me, 'which opponent guesses?', op);
      const g = 1 + await ask.option(X, p, 'which number did ' + nm(X.me) + ' choose?' + (was.length ? ' (chosen before: ' + was.join(', ') + ')' : ''), ['1', '2', '3', '4', '5'], l[Math.floor(Math.random() * l.length)] - 1); say(X, nm(p) + ' guesses ' + g + '; the number was ' + v); if (g !== v) { await e4Life(X, p, -1, g); draw(X.me, 1); } else if (onBF(ref(X.src))) await e4On(X, [X.src], 'sac');
    },
    async e4qMoral(X) { const pl = G.players[X.me], g = pl.z.graveyard.slice(), l = pl.z.library.slice(); pl.z.graveyard = []; pl.z.library = []; for (const x of l) pl.z.graveyard.push(x); for (const x of g) pl.z.library.push(x); shuffle(pl.z.library); G.seq++; X.did = true; say(X, pl.name + ' exchanges their graveyard (' + g.length + ') and library (' + l.length + ') and shuffles'); },
    async e4qTunnel(X, n) {
      const p = (await resolveSeats(X, n.p))[0]; X.did = p != null; if (p == null) return; const lib = G.players[p].z.library, ct = {}; lib.forEach(x => { ct[x.card.name] = (ct[x.card.name] || 0) + 1; }); const v = (await ask.text(X, X.me, 'choose a card name', p === X.me && lib.length ? lib[lib.length - 1].card.name : 'Forest')).trim(); say(X, nm(X.me) + ' names ' + v); const { seen, hit } = e4Dig(p, r => String(r.x.card.name).toLowerCase().split(' // ').concat(String(r.x.card.name).toLowerCase()).includes(v.toLowerCase()));
      say(X, nm(p) + ' reveals ' + seen.length + ' cards' + (hit ? ' down to ' + cn(hit) : ' without finding it')); await show(X, seen, 'revealed by ' + nm(p)); if (!hit) { shuffle(lib); G.seq++; say(X, nm(p) + ' shuffles'); return; } const r = seen.filter(q => q !== hit); if (r.length) await moveTo(X, r, { z: 'graveyard', ...e4Own1 });
    },
    async e4qShroud(X, n) {
      const p = (await resolveSeats(X, n.p))[0], used = []; X.did = p != null; if (p == null) return; let last = null; for (let i = 0; i < 60; i++) { const l = G.players[X.me].z.graveyard.map(x => ref(x.uid)).filter(r => r && !used.includes(r.uid)); if (!l.length) break; const s = await ask.objs(X, p, l, 1, 1, 'choose a card in the graveyard of ' + nm(X.me), 'low'); if (!s.length) break; last = s[0]; used.push(last.uid); say(X, nm(p) + ' chooses ' + cn(last)); if (l.length < 2 || !planPayment(X.me, parseCost('{B}')) || !await ask.yes(X, X.me, 'pay {B}, so that ' + nm(p) + ' has to choose another card?', worth(last) < 3)) break; await e4As(X, X.me, () => A.pay(X, { mana: '{B}' })); if (!X.did) break; }
      if (last) await moveTo(X, [last], { z: 'hand', ...e4Own1 }); X.did = !!last;
    },
    async e4qRealm(X) { const p = G.active, L = ['Artifact', 'Creature', 'Land', 'Non-Aura enchantment'], F = [r => typeIs(typeOf(r.x), 'artifact'), r => isCreature(r.x), r => typeIs(typeOf(r.x), 'land'), r => typeIs(typeOf(r.x), 'enchantment') && !rx('\\bAura\\b', '').test(typeOf(r.x))], l = everyone('battlefield').filter(r => !r.x.token && !r.x.emblem), b = F.map(f => l.filter(r => f(r) && r.p !== p).length - l.filter(r => f(r) && r.p === p).length), i = await ask.option(X, p, 'which type phases out?', L, e4Best(b)[0]); say(X, nm(p) + ' chooses ' + L[i].toLowerCase()); const m = l.filter(F[i]); for (const r of m) if (onBF(ref(r.uid))) phaseOut(r.x, r.p, X.c.name); G.seq++; X.did = m.length > 0; },
    async e4qRites(X, n) { const p = (await resolveSeats(X, n.p))[0], k = (X.tags.discarded || []).length; X.did = p != null; if (p == null) return; const h = e4Hand(p); say(X, nm(p) + ' reveals ' + (h.map(cn).join(', ') || 'an empty hand')); const l = h.filter(r => !typeIs(e4Ty(r), 'land')), s = k ? await ask.objs(X, X.me, l, Math.min(k, l.length), k, nm(p) + ' discards which ' + k + '?', 'high') : []; if (!k) await show(X, h, 'the hand of ' + nm(p)); if (s.length) await e4As(X, p, () => e4On(X, s.map(r => r.uid), 'discard')); },
    async e4qGrenzo(X) { const o = e4From(X.me), us = new Set(); for (let i = 0; i < o.length; i++) { const p = o[i], t = o[(i + 1) % o.length]; if (t === p) continue; for (const k of ['artifact', 'creature', 'land']) { const s = await ask.objs(X, p, everyone('battlefield').filter(r => r.p === t && !us.has(r.uid) && typeIs(typeOf(r.x), k)), 1, 1, 'choose ' + (k === 'artifact' ? 'an ' : 'a ') + k + ' ' + nm(t) + ' controls', 'foe'); s.forEach(r => us.add(r.uid)); } } X.did = us.size > 0; if (us.size) await e4Do(X, 'destroy that permanent', [...us]); },
    async e4qReap(X, n) {
      const p = (await resolveSeats(X, n.p))[0]; X.did = p != null; if (p == null) return; const h = e4Hand(p); say(X, nm(p) + ' reveals ' + (h.map(cn).join(', ') || 'an empty hand')); const s = await ask.objs(X, X.me, h.filter(r => !typeIs(e4Ty(r), 'land')), 0, X.x, 'exile up to ' + X.x + ' nonland cards', 'high'); if (!s.length) { await show(X, h, 'the hand of ' + nm(p)); } const names = s.map(r => r.x.card.name); if (s.length) await e4On(X, s.map(r => r.uid), 'exile');
      const lib = !e4NoSearch(X.me, X.c.name); for (const v of [...new Set(names)]) { const l = everyone('hand|graveyard' + (lib ? '|library' : '')).filter(r => r.p === p && r.x.card.name === v), g = await ask.objs(X, X.me, l, 0, l.length, 'exile which cards named ' + v + '?', 'high'), us = human(X.me) ? g : l; if (us.length) await e4On(X, us.map(r => r.uid), 'exile'); } shuffle(G.players[p].z.library); G.seq++; say(X, nm(p) + ' shuffles');
    },
    async e4qMag(X) { const l = X.those.concat(X.tags.exiled || []).map(ref).filter(r => r && r.zone === 'exile'); for (const r of l) r.x.e4Lag = { p: X.me, by: X.c.name, src: X.src }; X.did = l.length > 0; },
    async e4qAper(X) { const x = G.players[X.me].z.library[0]; X.did = !!x; if (!x) return; G.players[X.me].e4Aper = { t: turnKey(), u: x.uid }; G.seq++; say(X, 'until end of turn ' + nm(X.me) + ' may play ' + x.card.name + ' from the top of their library without paying its mana cost'); },
    async e4qTab(X) { const f = ref(X.src), r = refsOf(X, { q: 'it' })[0], c = (f && f.x.e4Cols) || [], k = r ? c.filter(w => colorsOf(r.x.card).has(e4CW[w])).length : 0; X.did = k > 0; if (k) await e4Life(X, X.me, 1, k); },
    async e4qGarth(X) {
      const f = ref(X.src), was = (f && f.x.e4Garth) || [], l = Object.keys(e4GARTH).filter(k => !was.includes(k)); X.did = l.length > 0; if (!l.length) { say(X, 'every name has been chosen'); return; } const v = l[await ask.option(X, X.me, 'choose a card name', l, l.length - 1)]; if (f) f.x.e4Garth = [...was, v]; say(X, nm(X.me) + ' chooses ' + v);
      if (!await ask.yes(X, X.me, 'cast the copy of ' + v + '? (you still pay its costs)', false)) return; const y = inst(e4GARTH[v], X.me, false); y.copy = true; y.casting = true; G.players[X.me].z.hand.push(y); G.seq++;
      try { await playCard(findInst(y.uid), { alt: y.card.mana, now: true, kw: 'a copy' }); } finally { delete y.casting; const g = findInst(y.uid); if (g && g.zone === 'hand') G.players[X.me].z.hand.splice(G.players[X.me].z.hand.indexOf(y), 1); else if (g) { y.token = true; y.castFrom = 'copy'; } }
    },
    async e4qRev(X) { G.e4Rev = G.e4Rev ? 0 : 1; G.e4RevN = 1; X.did = true; say(X, "the game's turn order is reversed"); },
  });

  { const tb7 = EXP.e4TurnBegins; EXP.e4TurnBegins = () => { tb7(); const p = G.active; delete G.players[p].e4ProtP; delete G.e4Mys; for (const pl of G.players) for (const z of ['battlefield', 'phased']) for (const x of pl.z[z] || []) if (x.e4Thaw && x.e4Thaw !== 'ever') { delete x.e4Thaw; bandSync(x); } }; }



  /* ---- part 8 ---- */
  // "If that creature would die this turn, exile it instead" after damage: nothing is looked at before the whole effect is over (rule 704.4)
  const e4Late = n => !!n && rx('"a":"(?:dieEx|e3hurtEx)"|"k":"dieEx"|"op":"(?:dieExile|noRegen)"', '').test(JSON.stringify(n)), e4Hits1 = n => !!n && rx('"a":"(?:dmg|fight|pump)"|"op":"(?:damage|fight|pump)"', '').test(JSON.stringify(n));
  const e4Run = async (X, l) => {
    let h = -1, b = -1; if (l.length > 1 && !e4SbaHold) { l.forEach((n, i) => { if (i && e4Late(n)) h = i; }); if (h > 0) b = l.findIndex(e4Hits1); if (b >= h) b = -1; }
    if (b < 0) { for (const n of l) { await doit(X, n); if (X.stop) break; } return; }
    for (const n of l.slice(0, b)) { await doit(X, n); if (X.stop) return; }
    e4HoldSba(1); try { for (const n of l.slice(b, h + 1)) { await doit(X, n); if (X.stop) break; } } finally { e4HoldSba(0); } checkState();
    for (const n of l.slice(h + 1)) { if (X.stop) return; await doit(X, n); }
  };
  { const seq0 = A.seq, dmg0 = A.dmg, pay0 = A.pay; Object.assign(A, {
    async seq(X, n) { if (!e4SbaHold && n.l.length > 1 && n.l.some((s, i) => i && e4Late(s))) return e4Run(X, n.l); return seq0(X, n); },
    // "They each deal damage equal to their power": each its own
    async dmg(X, n) { const q = n.n; if (n.s && n.s.q !== 'self' && q && q.q === 'stat' && q.o && q.o.q === 'it' && refsOf(X, n.s).length > 1) n = { ...n, n: { ...q, o: { q: 'each' } } };
      if (e4SbaHold || !n.s || n.s.q === 'self' || refsOf(X, n.s).length < 2) return dmg0(X, n); e4HoldSba(1); try { await dmg0(X, n); } finally { e4HoldSba(0); } checkState(); },
    async pay(X, n) {
      if (n.any !== 'energy') return pay0(X, n); const pl = G.players[X.by], m = Math.max(0, +pl.energy || 0), k = m ? await ask.number(X, X.by, 'pay how much {E}? (you have ' + m + ')', 0, m, m) : 0;
      pl.energy = m - k; e4X(X).paidE = k; X.n = k; X.did = k > 0; if (k) log(pl.name + ' pays ' + k + ' energy', 't'); else say(X, nm(X.by) + ' pays no energy');
    },
    e4UnTake(X) { X.taken = {}; X.did = true; },
    async e4Shift(X, n) { const a = await e4Aim(X, n.d), b = await e4Aim(X, n.d2), k = num(X, n.n), t = q => (q.pl != null ? nm(q.pl) : cn(ref(q.u))); X.did = !!a && !!b && k > 0; if (!X.did) return; G.e4ShiftL = [...(G.e4ShiftL || []).filter(e => e.t === turnKey() && e.n > 0), { t: turnKey(), n: k, to: a, to2: b, by: X.c.name }]; say(X, 'the next ' + k + ' damage that would be dealt to ' + t(a) + ' this turn is dealt to ' + t(b) + ' instead'); },
  }); }
  Object.assign(e4NUMS, { paidE: X => +e4X(X).paidE || 0 });
  // "target creature that player or that planeswalker's controller controls": known once the first target is chosen
  Object.assign(e4MODS, { tgc: (X, m, r) => { const l = X.c && X.c.tg && X.c.tg.some(Boolean) ? e4SEATS.tgCtl(X) : []; const p = l.length ? l[0] : X.thatP; return p == null || r.p === p; } });
  EXP.e4TgSp = (sp, out) => { if (!sp.ox || !sp.ox.f || !(sp.ox.f.mods || []).some(m => m.m === 'e4' && m.k === 'tgc')) return sp; const t = out.filter(Boolean).pop(); if (!t) return sp; const p = t.k === 'player' ? t.p : (findInst(t.uid) || {}).p; return p == null ? sp : { ...sp, oxc: { ...(sp.oxc || {}), hitP: p } }; };

  /* ---- part 9: found by scenes with real cards ---- */
  // "Counter target spell unless its controller discards their hand.": the price is asked before the target has been spoken of, so "its" has to be told
  { const un0 = A.unless; A.unless = async (X, n) => {
    if (n.who && ['ctrl', 'own', 'ownx', 'that'].includes(n.who.p) && !X.it.length && !X.hist.length && X.thatP == null && /"tg":0|"q":"target"/.test(JSON.stringify(n.s))) { const t = (X.c.tg || []).find(q => q && q.uid != null && findInst(q.uid)); if (t) mention(X, [t.uid]); }
    return un0(X, n);
  }; }

  { const if0 = A.if; A.if = async (X, n) => {      // "… target creature if it's legendary": "it" is that target
    if (n.e4m == null) return if0(X, n);
    const t = (X.c.tg || [])[n.e4m], say1 = () => { if (t && t.k === 'player') X.thatP = t.p; else if (t && t.uid != null && findInst(t.uid)) mention(X, [t.uid]); };
    if (!n.e4w || !(X.it.length || X.hist.length)) { say1(); return if0(X, n); }
    if (TEST.force || cond(X, n.c)) { say1(); await doit(X, n.s); } else if (n.els) await doit(X, n.els); else X.did = false;      // the question is about something else, what is done instead is about the target
  }; }

  A.e4Unmark = async (X, n) => { const k = n.w === 'goaded' ? 'goad' : 'suspected', l = refsOf(X, n.o).filter(r => onBF(r) && r.x[k]); for (const r of l) { delete r.x[k]; say(X, cn(r) + ' is no longer ' + n.w); } if (l.length) G.seq++; X.did = l.length > 0; };

  // "You may cast … from your graveyard this turn": a permission, not something to be done now, so nobody is asked
  EXP.e4GyFits = (p, e, uid) => { const r = ref(uid); if (!r || !e.f) return false; try { const f = { ...e.f, h: { ...e.f.h, spell: false, card: true, alts: e.f.h.alts.map(a => a.filter(q => q.k !== 'spell')) } }; return fit(newX({ p, src: null, srcUid: e.src, name: e.by, x: 0, tg: [] }, { T: [] }), f, { ...r, past: 1 }); } catch (err) { return false; } };
  { const cast0 = A.cast, may0 = A.may, any0 = A.anymana, perm = n => !!n && (n.a === 'cast' ? !!n.dur : n.a === 'seq' ? n.l.length > 0 && n.l.every(perm) : false);
    Object.assign(A, {
      async cast(X, n, may) {
        const o = n.o, add = e => { const pl = G.players[X.by]; pl.e4GyP = [...(pl.e4GyP || []).filter(q => q.k === turnKey() && q.n > 0), { k: turnKey(), src: X.src, by: X.c.name, ...(n.land ? { land: 1 } : {}), ...(n.free ? { free: 1 } : {}), ...(n.ex ? { ex: 1 } : {}), ...e }]; X.did = true; e4X(X).gyNew = [...(e4X(X).gyNew || []), pl.e4GyP[pl.e4GyP.length - 1]]; };
        if (n.dur !== 'eot') return cast0(X, n, may);
        if (o && (o.q === 'all' || o.q === 'choose') && o.f && o.f.z === 'graveyard') {
          add({ f: o.f, z: o.f.zw && o.f.zw.p ? seatsOf(X, o.f.zw) : G.players.map((_, i) => i), n: o.q === 'all' ? 9999 : Math.max(1, num(X, o.hi)) });
          say(X, nm(X.by) + ' may ' + (n.land ? 'play ' : 'cast ') + (o.f.txt || 'cards from the graveyard') + ' this turn' + (n.free ? ' without paying the mana cost' : '')); return;
        }
        const l = refsOf(X, o).filter(r => r.zone === 'graveyard'); if (!l.length) return cast0(X, n, may);
        const hi1 = o.q === 'pick' && typeof o.hi === 'number' && o.hi < l.length ? { g: turnKey() + ':' + l.map(r => r.uid).join('.'), gn: o.hi } : {}; for (const r of l) add({ u: [r.uid], o: r.p, n: 1, ...hi1 }); X.granted = l.map(r => r.uid);
        say(X, nm(X.by) + ' may ' + (n.land ? 'play ' : 'cast ') + l.map(cn).join(', ') + ' from the graveyard this turn' + (n.free ? ' without paying the mana cost' : ''));
      },
      async anymana(X, n) { for (const e of e4X(X).gyNew || []) e.any = 1; if (any0) await any0(X, n); },
      async may(X, n) { if (perm(n.s) && n.s.a === 'cast' && n.s.dur === 'eot' && n.then && n.then.a === 'entMod' && n.then.tap) { e4X(X).gyNew = []; await may0(X, { ...n, then: null }); const l = e4X(X).gyNew; if (l.length) { for (const e of l) e.tap = 1; return; } return doit(X, n.then); } if (perm(n.s) && n.s.a === 'seq') { const l = await resolveSeats(X, n.who || { p: 'you' }), b = X.by; for (const p of l) { X.by = p; await doit(X, n.s); } X.by = b; X.did = l.length > 0; if (n.then) await doit(X, n.then); return; } return may0(X, n); },
    }); }

  // what a thing was like before a step of the engine moved it: "Destroy target creature. Its controller amasses Goblins X, where X is that creature's power"
  const e4NoteFor = (X, st, opt) => {
    (opt.tg || []).forEach(t => { if (t && t.uid != null && t.k !== 'player') note(X, t.uid); });
    if ((Array.isArray(st) ? st : [st]).some(s => s.tg == null && rx('destroy|exile|sac|bounce|edict|wipe', 'i').test(String(s.op || '')))) for (const pl of G.players) for (const y of pl.z.battlefield) if (!y.emblem && isCreature(y)) note(X, y.uid);
  };

  Object.assign(e4MODS, { cameFrom: (X, m, r) => { const l = turnList(G, 'e4Mv').filter(e => e.u === r.uid), e = l[l.length - 1]; return e ? e.f === m.v : (X.snap[r.uid] || {}).z === m.v; } });

  // "For each opponent …: reveal the top card of your library. That player may pay …": still the opponent whose turn it is
  { const r0 = A.reveal; A.reveal = async (X, n) => { const t = X.thatP; await r0(X, n); if (X.seatI != null && t != null && t !== X.me && X.thatP === X.me) X.thatP = t; }; }

  // what just phased out is remembered: "Until the end of your next turn, they can't phase in"
  { const e0 = A.eng, all = () => G.players.flatMap(pl => (pl.z.phased || []).map(x => x.uid)); A.eng = async (X, n) => { if (!n.prog.steps.some(s => s.op === 'phaseOut')) return e0(X, n); const b = all(); await e0(X, n); e4X(X).ph2 = all().filter(u => !b.includes(u)); }; }

  // "exile … from it until ~ leaves the battlefield": a card that was in a hand goes back to that hand, not onto the battlefield
  { const x0 = A.exile; A.exile = async (X, n) => { if (n.dur !== 'src') return x0(X, n); const was = {}; for (const pl of G.players) for (const z of ['hand', 'graveyard', 'library']) for (const x of pl.z[z]) was[x.uid] = z; await x0(X, n); const s = ref(X.src); if (s && s.x.held) for (const u of s.x.held) { const f = findInst(u); if (f && f.zone === 'exile') { if (was[u]) f.x.e4Hz = { s: X.src, z: was[u] }; else if (f.x.e4Hz && f.x.e4Hz.s !== X.src) delete f.x.e4Hz; } } }; }

  Object.assign(A, { async e4Ramp3(X) { const r = ref(X.src); X.did = !!r && onBF(r); if (!X.did) return; r.x.oxAb = [...(r.x.oxAb || []), { p: X.me, ab: ['Rampage 3'] }]; r.x.abP = [...(r.x.abP || []), 'Rampage 3']; G.seq++; say(X, cn(r) + ' gains rampage 3 until the next turn of ' + nm(X.me)); } });

  { const NCNT = { 'nontoken creature entered': X => e4EntN(X, { alts: [[{ k: 'type', v: 'creature' }]] }, X.me, 1), 'opponents hit': X => new Set((G.e4Hit && G.e4Hit.k === turnKey() ? G.e4Hit.list : []).map(e => e.t).filter(p => p !== X.me)).size, 'opponent hurt': X => G.players.filter((q, i) => i !== X.me && q.dmgT === turnKey()).length, 'life lost by all': () => G.players.reduce((a, q, i) => a + lifeLostThisTurn(i), 0),
      'type cast': X => { const l = (G.casts && G.casts.key === turnKey() && G.casts.by[X.me]) || []; return ['Artifact', 'Battle', 'Creature', 'Enchantment', 'Instant', 'Kindred', 'Planeswalker', 'Sorcery'].filter(t => l.some(e => RegExp('\\b' + t + '\\b').test(String(e).split('|')[0]))).length; },
      'other spell cast': X => { const l = ((G.casts && G.casts.key === turnKey() && G.casts.by[X.me]) || []).filter(e => /\b(?:Instant|Sorcery)\b/.test(String(e).split('|')[0])); return Math.max(0, l.length - 1); }, arni: X => 1 + Math.max(0, ...everyone('battlefield').filter(r => r.p === X.me && r.uid !== X.src && isCreature(r.x)).map(r => pt(r.x, r.p)[0])),
      'two creatures entered': X => e4EntN(X, { alts: [[{ k: 'type', v: 'creature' }]] }, X.me) >= 2, 'another lost life': X => G.players.some((q, i) => i !== X.me && lifeLostThisTurn(i) > 0), 'first or second time': X => (X.nth || 1) <= 2 };
    e4NUMS.cnt = (X, q) => NCNT[q.w](X); e4CONDS.cnt = (X, c) => !!NCNT[c.w](X); }
  Object.assign(A, {
    async e4BaseP(X, n) { const r = ref(X.src); X.did = !!r && onBF(r); if (!X.did) return; const v = Math.max(0, num(X, n.n)), t = String(r.x.card.pt || '0/0').split('/')[1]; r.x.be = [...(Array.isArray(r.x.be) ? r.x.be : []), { t: turnKey(), d: { pt: v + '/' + t } }]; if (n.kw) r.x.kwT = [...new Set([...(r.x.kwT || []), ...n.kw])]; bandSync(r.x); G.seq++; say(X, cn(r) + ' has base power ' + v + (n.kw ? ' and ' + n.kw.join(', ') : '') + ' until end of turn'); },
    async e4NoCre(X) { const r = ref(X.src); X.did = !!r && onBF(r) && isCreature(r.x); if (!X.did) return; const ty = String(r.x.card.type || '').split(' // ')[0].split(' — ')[0].split(' ').filter(w => ['Artifact', 'Enchantment', 'Land', 'Planeswalker', 'Battle', 'Kindred'].includes(w)); if (!ty.length) { X.did = false; return; } r.x.be = [...(Array.isArray(r.x.be) ? r.x.be : []), { t: turnKey(), d: { only: ty, subSet: 'creature' } }]; bandSync(r.x); G.seq++; say(X, cn(r) + " isn't a creature until end of turn"); },
    async e4qJudge(X) { const l = everyone('battlefield').filter(r => r.p === X.me && isCreature(r.x)), cs = [['Plains', 'white'], ['Island', 'blue'], ['Swamp', 'black'], ['Mountain', 'red'], ['Forest', 'green']].filter(([t]) => everyone('battlefield').some(r => r.p === X.me && !r.x.faceDown && isSub(r.x, t))).map(e => e[1]); X.did = l.length > 0 && cs.length > 0; if (!X.did) return; for (const r of l) r.x.protT = [...new Set([...(r.x.protT || []), ...cs])]; G.seq++; say(X, 'the creatures of ' + nm(X.me) + ' gain protection from ' + cs.join(' and from ') + ' until end of turn'); },
  });

  Object.assign(A, { async e4qTiger(X) { const c = e4COL.map(k => everyone('battlefield').filter(q => q.p !== X.me && isCreature(q.x) && colorsOf(q.x.card).has(e4CW[k])).length), i = await ask.option(X, X.me, 'you gain protection from which color?', e4COL.map(e4Cap), e4Best(c)[0]), k = e4COL[i], f = ref(X.src); G.players[X.me].e4ProtC = { k: turnKey(), c: e4CW[k] }; G.e4PrevC = [...(G.e4PrevC || []).filter(e => e.t === turnKey()), { t: turnKey(), col: e4CW[k], to: { pl: X.me }, by: f ? cn(f) : 'protection from ' + k }]; G.seq++; X.did = true; say(X, nm(X.me) + ' gains protection from ' + k + ' until end of turn'); } });

  { const D = (X, k) => e4DidL(X.me, k), foes = X => G.players.map((q, i) => i).filter(i => i !== X.me && !G.players[i].lost), land = { alts: [[{ k: 'type', v: 'land' }]] }, hand0 = X => { const h = G.players[X.me].e4H0; return h && h.k === turnKey() ? h.n : G.players[X.me].z.hand.length; }, cnt0 = e4NUMS.cnt, cond0 = e4CONDS.cnt;
    const N2 = { 'its player': X => { const s = ref(X.src); return !!s && s.x.e4Tk === G.active; }, 'exploited it': X => { const s = ref(X.src) || (X.c.src && { x: X.c.src }), u = (X.c.ctx && (X.c.ctx.ent || X.c.ctx.it || [])[0]) != null ? (X.c.ctx.ent || X.c.ctx.it)[0] : (X.hist[0] || X.it || [])[0]; return !!s && s.x.e4Xp != null && s.x.e4Xp === u; },
      'returned land not basic': X => { const s = X.c.src || (ref(X.src) || {}).x; return ((s && s.e4RetC) || []).map(ref).filter(Boolean).some(r => String(r.x.card.type || '').split(' // ')[0].split('—').slice(1).join(' ').trim().split(/\s+/).some(w => ['Cave', 'Cloud', 'Desert', 'Gate', 'Lair', 'Locus', 'Mine', 'Planet', 'Power-Plant', 'Sphere', 'Tower', 'Town', 'Urza’s', "Urza's"].includes(w))); }, 'nothing to hand': X => !(e4NUMS.intoHand(X, {}) > 0), 'cheaper than that spell': X => { const s = X.c.spell != null ? findInst(X.c.spell) : null, r = X.it.length ? ref(X.it[0]) : null; return !!s && !!r && !typeIs(typeOf(r.x), 'land') && cmcOf(r.x) < cmcOf(s.x); }, 'nothing sacrificed': X => !(X.tags.sacrificed || []).length, 'third time or later': X => (X.nth || 1) > 2, 'opponent drew two': X => foes(X).filter(i => G.draws && G.draws.key === turnKey() && (G.draws.by[i] || 0) >= 2).length, 'opponent landed two': X => foes(X).filter(i => e4EntN(X, land, i) >= 2).length, 'counter put': X => D(X, 'e4PutT').reduce((a, v) => a + v, 0), 'opponents attacked': X => new Set(D(X, 'e4AtkO').filter(i => i !== X.me)).size, dilemma: X => D(X, 'e4DilT').length, 'hand was empty': X => hand0(X) === 0, 'hand was not empty': X => hand0(X) > 0, 'graveyard used': X => D(X, 'e4GyT').length > 0, 'dilemma faced': X => D(X, 'e4DilT').length > 0 };
    e4NUMS.cnt = (X, q) => (N2[q.w] ? N2[q.w](X) : cnt0(X, q)); e4CONDS.cnt = (X, c) => (N2[c.w] ? !!N2[c.w](X) : cond0(X, c));
    const tb8 = EXP.e4TurnBegins; EXP.e4TurnBegins = () => { tb8(); for (const pl of G.players) pl.e4H0 = { k: turnKey(), n: pl.z.hand.length }; delete G.e4LeftL; };
    const m0 = A.modes; A.modes = async (X, n) => { await m0(X, n); if (X.did) e4Did(X.me, 'e4DilT', 1); }; }
  Object.assign(A, {
    async e4Boa(X) { const r = ref(X.src), c = X.col; X.did = !!r && onBF(r) && !!c; if (!X.did) return; const w = e4COL.find(k => e4CW[k] === c) || String(c).toLowerCase(); r.x.abT = [...(r.x.abT || []), 'Whenever this creature becomes blocked by a ' + w + ' creature, destroy that creature.']; bandSync(r.x); G.seq++; say(X, 'whenever ' + cn(r) + ' becomes blocked by a ' + w + ' creature this turn, that creature is destroyed'); },
    async e4LookFd(X) { G.players[X.by].e4FdL = turnKey(); const l = everyone('battlefield').filter(r => r.p !== X.by && r.x.faceDown && isCreature(r.x)); X.did = true; say(X, 'until end of turn ' + nm(X.by) + " may look at the face-down creatures they don't control"); if (l.length && human(X.by)) await show(X, l, 'you see'); },
    async e4WhenLeft(X, n) { const it = X.it.length ? ref(X.it[0]) : null, me = ref(X.src), w = n.w === 'self' ? me : it, on = n.w === 'self' ? it : me; X.did = !!w && onBF(w) && !!on; if (!X.did) return; (G.e4LeftL = G.e4LeftL || []).push({ t: turnKey(), u: w.uid, on: on.uid, src: X.src, p: X.me, text: n.t }); say(X, 'when ' + cn(w) + ' leaves the battlefield this turn: ' + nameText(X, n.t)); },
  });

  // "you may pay {X}" where nothing has said yet what X is: the player says how much (it used to pay {0})
  { const pay2 = A.pay;
    // "… the top X cards, where X is …. You may cast a spell with mana value X or less": the number is still known in the sentences after it
    A.let = async (X, n) => { const s = e4X(X), x0 = X.x, v = Math.max(0, num(X, n.x)); s.xl = (s.xl || 0) + 1; X.x = v; try { await doit(X, n.s); } finally { s.xl--; } X.x = x0 || v; };
    const xCost = X => { const s = srcObj(X), c = s && s.card; return !!c && (rx('\\{X\\}').test(String(c.mana || '')) || rx('(?:^|\\n)[^:\\n"]*\\{X\\}[^:\\n"]*:').test(String(c.text || ''))); };
    A.pay = async (X, n) => {
      if (!n.mana || !rx('\\{X\\}').test(n.mana) || n.mul || n.each || X.x || e4X(X).xl || xCost(X)) return pay2(X, n);
      const bill = k => parseCost(n.mana.replace(rx('\\{X\\}', 'g'), '{' + k + '}')); let hi = -1; while (hi < 60 && planPayment(X.by, bill(hi + 1))) hi++; X.did = false; if (hi < 0) { say(X, nm(X.by) + " can't pay " + n.mana); return; }
      let best = hi; const s = srcObj(X); if (s && s.card && rx('mana value X').test(String(s.card.text || ''))) { const v = everyone('graveyard').map(r => cmcOf(r.x)).filter(k => k <= hi).sort((a, b) => b - a); if (v.length) best = v[0]; }
      const v = await ask.number(X, X.by, 'pay ' + n.mana + ': how much is X?', 0, hi, best); await pay2(X, { ...n, mana: n.mana.replace(rx('\\{X\\}', 'g'), '{' + v + '}') }); if (X.did) { X.x = v; X.n = v; }
    }; }

  { const when2 = A.when;
    A.when = async (X, n) => when2(X, n.t && X.x != null && !rx('where X is').test(n.t) && rx('mana value X\\b', '').test(n.t) ? { ...n, t: n.t.replace(rx('mana value X\\b', 'g'), 'mana value ' + X.x) } : n); }

  // "Roll a d20. When you do, … where X is the result": the reader above rolls the die, the rest of the text asks this one for the result
  { const eng4 = A.eng; A.eng = async (X, n) => { const r = await eng4(X, n); if (n.prog && (n.prog.steps || []).some(s => s.op === 'roll')) { const l = G.players[X.me].rollT, v = l && l.k === turnKey() ? l.list[l.list.length - 1] : 0; if (v) { X.roll = v; X.n = v; } } return r; }; }

  Object.assign(A, {
    async e4AllCol(X) { const l = bfOf(X.those.map(ref).filter(Boolean)).filter(r => r.x.token); X.did = l.length > 0; for (const r of l) { r.x.card = { ...r.x.card, col: 'WUBRG' }; bandSync(r.x); } if (l.length) { G.seq++; say(X, l.map(cn).join(', ') + ' ' + (l.length > 1 ? 'are' : 'is') + ' all colors'); } },
    async e4BaseT(X, n) { const l = bfOf(refsOf(X, n.o)); X.did = l.length > 0; for (const r of l) { const v = num(X, n.n), p = String(r.x.card.pt || '0/0').split('/')[0], has = Array.isArray(r.x.be) ? r.x.be : []; r.x.be = [...has, { t: turnKey(), d: { pt: p + '/' + v } }]; bandSync(r.x); say(X, cn(r) + ' has base toughness ' + v + ' until end of turn'); } if (l.length) G.seq++; },
  });

  Object.assign(A, {
    async e4Takk(X) {
      const f = ref(X.src), u = X.it[0] != null ? X.it[0] : X.those[0], p = u != null ? ctrlOf(X, u) : X.thatP, me = X.me; X.did = false;
      if (!f || f.zone !== 'graveyard') { say(X, 'the card is not in the graveyard any more'); return; }
      const x = f.x, h = p != null && alive(p) ? await e4AuraHost(X, x, p) : null; await putOntoA(x, me);
      const g = findInst(x.uid); if (!g || g.zone !== 'battlefield') return; X.did = true;
      if (h) { x.att = h.u; delete x.orphan; say(X, nm(p) + ' chooses ' + cn(ref(h.u)) + ': ' + cn(g) + ' returns attached to it'); }
      else { delete x.orphan; x.e4Tk = p; e4TxtOn(x, { ty: 'Enchantment' }); e4TxtOn(x, { box: 'At the beginning of each upkeep, if e4 its player, this enchantment deals 1 damage to that player.' }); say(X, 'there is no creature it could enchant: ' + cn(g) + ' returns as an enchantment that deals 1 damage to ' + nm(p) + " at the beginning of that player's upkeep"); }
      G.seq++;
    },
    async e4Tahn(X, n) {
      const f = ref(X.src), o = G.active; X.did = false;      // the attacking player (the trigger names the one who is attacked)
      if (!f || f.zone !== 'battlefield' || !f.x.tapped) return;
      const seen = new Set(), l = []; for (const y of G.players[o].z.battlefield) if (y.atkP != null) { const w = y.atkPW != null && ref(y.atkPW) ? ref(y.atkPW) : null, k = w ? 'w' + w.uid : 'p' + y.atkP; if (!seen.has(k)) { seen.add(k); l.push({ p: y.atkP, w }); } }
      if (!l.length || !await ask.yes(X, X.me, 'have ' + nm(o) + ' gain control of ' + cn(f) + ' until end of combat? It attacks a player or planeswalker of your choice that ' + nm(o) + ' is attacking', false)) return;
      X.thatP = o; await doit(X, n.s); const g = ref(X.src); if (!g || g.zone !== 'battlefield' || g.p !== o) return;
      const t = l[l.length > 1 ? await ask.option(X, X.me, 'what does ' + cn(g) + ' attack?', l.map(q => (q.w ? cn(q.w) : nm(q.p))), 0) : 0] || l[0];
      g.x.atkP = t.p; g.x.atk = t.w ? cn(t.w) : nm(t.p); if (t.w) g.x.atkPW = t.w.uid; else delete g.x.atkPW; g.x.atkTapped = true; G.seq++; X.did = true; say(X, cn(g) + ' is attacking ' + g.x.atk);
    },
  });

  // The coin of a simple instruction is known to the parts after it: without this every such flip counted as won
  { const e0 = A.eng; A.eng = async (X, n) => {
    const st = n.prog.steps; if (st.some(s => s.op === 'flip')) { const r = await e0(X, n); X.flips = [!!e4Flip]; X.did = !!e4Flip; return r; }
    if (!st.some(s => s.flip) || !X.flips.length) return e0(X, n);
    const w = X.flips[X.flips.length - 1], l = st.filter(s => !s.flip || (s.flip === 'win') === w).map(s => { if (!s.flip) return s; const q = { ...s }; delete q.flip; return q; }); if (!l.length) { X.did = false; return; } return e0(X, { ...n, prog: { ...n.prog, steps: l } }); }; }

  // "Sacrifice a creature. When you do, … that creature's power": the simple instruction never said what was sacrificed (Minsc & Boo, Birthing Ritual)
  { const e0 = A.eng; A.eng = async (X, n) => {
    if (n.prog.steps.some(s => s.op === 'shuffle')) X.e4Old = null;      // what was looked at is gone into the library: "the rest" are others from here on (Dubious Challenge)
    if (!n.prog.steps.some(s => s.op === 'edict')) return e0(X, n);
    const pre = everyone('battlefield').map(r => ({ u: r.uid, s: snapOf(findInst(r.uid)) })), t0 = X.thatP; const r = await e0(X, n);
    const gone = pre.filter(e => { const f = findInst(e.u); return !f || f.zone !== 'battlefield'; }); if (gone.length) { const us = gone.map(e => e.u), h0 = X.those; mention(X, us); if (us.length === 1 && X.pile.length) X.those = h0; gone.forEach(e => { X.snap[e.u] = e.s; }); tag(X, 'sacrificed', us); tag(X, 'died', us); X.n = us.length; X.did = true; if (t0 != null) X.thatP = t0; } return r; }; }

  { const m0 = A.may, s0 = A.shuffle;
    // "Each opponent may discard a card. If they don't, they lose 3 life.": each of those who didn't, whatever the others did (Professor Onyx)
    A.may = async (X, n) => { if (!n.els || !n.who || !['opps', 'all', 'others'].includes(n.who.p) || n.els.a !== 'by' || !n.els.p || n.els.p.p !== 'that') return m0(X, n); await m0(X, { ...n, els: null }); const d = X.did, l = (X.didntP || []).slice(); for (const p of l) if (alive(p)) { X.thatP = p; await doit(X, n.els); } X.did = d; X.didntP = l; };
    A.shuffle = async (X, n) => { X.e4Old = null; return s0(X, n); }; }

  // "You may play ONE of those cards": the permission is for all of them, but only so many may be used (page: e4UseG). "Until your next end step", said in your own turn, is this turn's
  { const c0 = A.cast, m0 = A.may; A.may = async (X, n) => { const t = X.e4Tx; X.e4Tx = n.txt; try { return await m0(X, n); } finally { X.e4Tx = t; } };
    A.cast = async (X, n, ...r) => { if (!n.dur) return c0(X, n, ...r); if (n.o && n.o.q === 'pick' && n.o.from && n.o.from.q === 'those' && (X.tags.milled || []).length && X.those.length && X.those.every(u => { const g = findInst(u); return g && g.zone === 'battlefield' && g.x.token; })) n = { ...n, o: { ...n.o, from: { q: 'tag', tag: 'milled' } } };      // "those cards" are the milled ones, not the Treasure made in between (Locke)
      const m = n.dur === 'nextEnd' && rx('until your next end step', 'i').test(X.e4Tx || '') && G.active === X.by && phase() !== 'end' ? { ...n, dur: 'eot' } : n; X.granted = []; await c0(X, m, ...r);
      const o = n.o, hi = o && (o.q === 'pick' || o.q === 'choose') && typeof o.hi === 'number' && o.hi < 20 ? o.hi : 0, l = (X.granted || []).map(u => findInst(u)).filter(f => f && f.x.mp); if (hi && l.length > hi) { const i = turnKey() + ':' + l.map(f => f.x.uid).join('.'); for (const f of l) f.x.mp = { ...f.x.mp, e4g: { i, n: hi } }; } }; }
