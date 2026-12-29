
  /* ----- one step of the engine, done to an explicit list of objects or players ----- */
  const eng1 = async (X, st, opt = {}) => {
    const out = {}, way0 = (WAY || []).length, p = opt.p != null ? opt.p : X.by;
    const cc = { ...X.c, p, tg: opt.tg || [], x: opt.x != null ? opt.x : X.x, it: opt.it != null ? opt.it : null, hitP: opt.hitP != null ? opt.hitP : null, lk: null, spell: opt.spell != null ? opt.spell : null, oxOut: out, disc: null, hurt: [], ...(opt.src ? { src: opt.src, srcUid: opt.src.uid } : {}) };
    const manual = await runProgram0({ T: opt.T || [], steps: Array.isArray(st) ? st : [{ may: false, cond: '', text: '', ...st }], manual: [] }, cc);
    if (Array.isArray(cc.disc) && cc.disc.length) tag(X, 'discarded', cc.disc.map(q => q.uid));
    for (const e of (WAY || []).slice(way0)) {
      if (!X.snap[e.uid]) X.snap[e.uid] = { p: e.p, o: e.owner, z: e.from, pw: 0, th: 0, mv: (e.card || {}).cmc || 0, ctr: {}, cd: e.card ? slimC(e.card) : null, tok: !!e.token, cr: e.cr, ty: (e.card || {}).type || '', kw: [] };
      if (e.from === 'battlefield' && e.to === 'graveyard') tag(X, 'died', [e.uid]);
      if (e.from === 'library' && e.to === 'graveyard') tag(X, 'milled', [e.uid]);
      if (e.from === 'hand' && e.to === 'graveyard') tag(X, 'discarded', [e.uid]);
      if (e.to === 'exile') tag(X, 'exiled', [e.uid]);
      if (e.to === 'hand') tag(X, 'returned', [e.uid]);
      if (e.to === 'battlefield' || e.to === 'hand' || e.to === 'graveyard') tag(X, 'moved', [e.uid]);
    }
    if (opt.verb) tag(X, opt.verb, (WAY || []).slice(way0).map(e => e.uid));
    if (cc.addedMana) X.addedMana = cc.addedMana;
    return { out, cc, way: (WAY || []).slice(way0), manual };
  };
  const setOf = l => ({ oxSet: l.map(r => r.uid) });
  const VERBOF = { destroy: 'destroyed', exile: 'exiled', bounce: 'returned', tap: 'tapped', untap: 'untapped', ctr: 'counters' };
  const FULLSET = ['destroy', 'exile', 'bounce', 'tap', 'untap', 'pump', 'ctr', 'control', 'regen', 'noDamage', 'loseKw', 'cantblock', 'phaseOut', 'goad', 'detain', 'libtop'];
  const bfOf = l => l.filter(onBF);
  const putLib = async (X, l, to) => {                         // cards into a library: the top, the bottom, in the order somebody chooses, N-th from the top, shuffled in
    let by = X.by; const pos = to.pos;
    const move = (r, p) => { const f = findInst(r.uid); if (!f) return; const cm = f.x.cmdr && f.zone === 'battlefield'; if (cm) { moveInst(r.uid, f.x.owner, 'command'); return; } if (f.zone === 'stack') { if (f.x.uid === X.src) { f.x.toLib = p === 'bottom' ? 'bottom' : pos === 'shuffle' ? true : 'top'; return; } } moveInst(r.uid, f.x.owner, 'library', p); };
    if (pos === 'shuffle') { l.forEach(r => move(r, 'top')); [...new Set(l.map(r => r.x.owner))].forEach(o => shuffle(G.players[o].z.library)); say(X, 'shuffles ' + (l.length > 3 ? l.length + ' cards' : l.map(cn).join(', ') || 'nothing') + ' into the library'); if (to.w) seatsOf(X, to.w).forEach(p => shuffle(G.players[p].z.library)); return; }
    if (pos === 'either') { for (const r of l) { const w = await ask.option(X, to.w && to.w.p === 'ownx' ? r.x.owner : by, 'put ' + cn(r) + ' on the top or the bottom of the library?', ['Top', 'Bottom'], r.x.owner === by ? 0 : 1); move(r, w ? 'bottom' : 'top'); } return; }
    if (typeof pos !== 'string') { const n = num(X, pos); for (const r of l) { const o = r.x.owner; move(r, 'bottom'); nthFromTop(r.uid, o, n); } return; }
    if (to.rnd) l = shuffle(l.slice());
    else if (l.length > 1 && human(by)) { const R = await arrangeCards(ttl(X, 'the order on the ' + pos + ' of the library (the first one is ' + (pos === 'top' ? 'drawn first' : 'nearest the top') + ')'), l.map(r => r.x), [{ label: pos === 'top' ? 'Top of the library' : 'Bottom of the library', num: '#' }]); const od = (R && R[0]) || []; if (od.length === l.length) l = od.map(x => l.find(r => r.uid === x.uid)).filter(Boolean); }
    if (pos === 'top') l = l.slice().reverse();
    l.forEach(r => move(r, pos));
  };
  const goBF = async (X, r, to, p) => {                        // a card onto the battlefield, the way the words say
    const f = findInst(r.uid); if (!f || f.zone === 'battlefield' && f.p === p) return null;
    if (f.x.token && f.zone !== 'battlefield') return null;
    const ty = String(f.x.card.type || ''); if (!to.fd && !to.flip && rx('\\b(?:Instant|Sorcery)\\b').test(ty.split(' // ')[0])) return null;      // rule 400.4a
    const x = f.x; if (to.fd) { if (typeof manifestCard === 'function') { manifestCard(x.uid, p, 'manifest'); return findInst(x.uid); } }
    await putOntoA(x, p, !!to.tap, !!to.flip);
    const g = findInst(x.uid); if (!g || g.zone !== 'battlefield') return null;
    if (to.ctr) for (const k of to.ctr) putCounters(g.x, g.p, k.kind, num(X, k.n), X.me);
    if (to.att) { const h = (await objs(X, to.att)).filter(onBF)[0]; if (h) { g.x.att = h.uid; } }
    if (to.atk && p === G.active && rx('^(?:attack|block|damage)$').test(phase())) { const s = ref(X.src), opp = opponentsOf(p).filter(alive), d = s && s.x.atkP != null ? s.x.atkP : opp[0]; if (d != null) joinAttack(g.x, d, s && { x: s.x, p: s.p }); }
    return g;
  };
  const moveTo = async (X, l, to, how) => {
    const done = []; if (!l.length) { X.did = false; X.n = 0; mention(X, []); return done; }
    l.forEach(r => note(X, r.uid));
    if (to.z === 'library') { await putLib(X, l, to); l.forEach(r => done.push(r.uid)); }
    else if (to.z === 'battlefield') {
      BATCH = newBatch();
      for (const r of l) { const w = to.w ? (to.w.p === 'ownx' ? r.x.owner : seatsOf(X, to.w)[0]) : X.by; if (w == null) continue; const g = await goBF(X, r, to, w); if (g) done.push(r.uid); }
    } else for (const r of l) {
      const f = findInst(r.uid); if (!f) continue; const x = f.x;
      if (f.zone === 'stack' && x.uid === X.src && !x.abil) { if (to.z === 'hand') x.toHand = true; else if (to.z === 'exile') x.toExile = true; done.push(r.uid); continue; }
      if (f.zone === 'stack' && !x.abil && to.z === 'hand') { bounceSpell(x.uid, X.c.name); done.push(r.uid); continue; }
      if (to.z === 'graveyard') { if (f.zone === 'battlefield') toGrave(x); else moveInst(x.uid, x.owner, 'graveyard'); }
      else moveInst(x.uid, x.owner, x.cmdr && f.zone === 'battlefield' ? 'command' : to.z);
      done.push(r.uid);
    }
    done.forEach(u => { X.taken[u] = 1; });
    tag(X, 'moved', done); if (to.z === 'hand' || how === 'ret') tag(X, 'returned', done); if (to.z === 'exile') tag(X, 'exiled', done); if (to.z === 'graveyard') tag(X, 'milled', done.filter(u => (X.snap[u] || {}).z === 'library'));
    say(X, done.length ? (to.z === 'library' && to.pos === 'shuffle' ? '' : (done.length > 4 ? done.length + ' cards' : done.map(u => { const r = ref(u); return r ? (r.zone === 'hand' && !(X.tags.revealed || []).includes(u) && (X.snap[u] || {}).z === 'library' || r.zone === 'library' ? 'a card' : cn(r)) : 'a token'; }).join(', ')) + ' → ' + ({ hand: 'hand', battlefield: 'battlefield', graveyard: 'graveyard', exile: 'exile', library: 'library', command: 'command zone' }[to.z])) : 'nothing is moved') ;
    X.n = done.length; X.did = done.length > 0; mention(X, done); return done;
  };
  const wantFor = (X, o, to) => (to && to.z === 'battlefield' || to && to.z === 'hand' ? 'high' : 'low');

  const TEST = { force: 0 };                                   // used by the tests only
  const A = {
    nop: async () => {}, noRegen: async () => {}, entMod: async (X, n) => { for (const r of bfOf(refsOf(X, n.s))) { if (n.tap) r.x.tapped = true; if (n.ctr) for (const k of n.ctr) putCounters(r.x, r.p, k.kind, num(X, k.n), X.me); } },
    seq: async (X, n) => { for (const q of n.l) { await doit(X, q); if (X.stop) return; } },
    as: async (X, n) => { const m = X.me; X.me = X.by; try { await doit(X, n.s); } finally { X.me = m; } },
    async by(X, n) {
      const l = await resolveSeats(X, n.p), b = X.by, multi = l.length > 1 || ['all', 'opps', 'others', 'those'].includes(n.p.p); let any = false, tot = 0; const did1 = [], didnt1 = [];
      if (multi) X.seats = l;
      for (const p of l) { if (!alive(p)) continue; X.by = p; if (n.p.p !== 'you') X.thatP = p; X.did = true; await doit(X, n.s); any = any || X.did; tot += X.n; (X.did ? did1 : didnt1).push(p); }
      X.by = b; X.did = any; if (multi) { X.didP = did1; X.didntP = didnt1; } if (multi && ['draw', 'discard', 'mill', 'sac', 'life'].includes(n.s.a)) X.n = tot;
    },
    async eachP(X, n) { const l = seatsOf(X, n.p), b = X.by; const was = X.seatI; X.seats = l; for (let k = 0; k < l.length; k++) { const p = l[k]; if (!alive(p)) continue; X.thatP = p; X.seatI = k; await doit(X, n.s); } X.seatI = was; X.by = b; },
    async eachO(X, n) { const l = refsOf(X, n.o), e = X.each; for (const r of l) { X.each = r.uid; mention(X, [r.uid]); X.thatP = r.p; await doit(X, n.s); } X.each = e; },
    async timesDo(X, n) { const k = Math.min(60, num(X, n.n)); for (let i = 0; i < k; i++) await doit(X, n.s); },
    async let(X, n) { const x = X.x; X.x = Math.max(0, num(X, n.x)); await doit(X, n.s); X.x = x; },
    async if(X, n) { if (TEST.force || cond(X, n.c)) await doit(X, n.s); else if (n.els) await doit(X, n.els); else X.did = false; },
    async may(X, n) {
      const l = await resolveSeats(X, n.who || { p: 'you' }), b = X.by; let any = false; const did1 = [], didnt1 = [];
      for (const p of l) {
        if (!alive(p)) continue; X.by = p; if ((n.who || {}).p !== 'you') X.thatP = p;
        const one = n.s.a === 'as' ? n.s.s : n.s;
        if (one.a === 'cast') { X.did = false; await A.cast(X, one, 1); }
        else if (!canDo(X, n.s)) { X.did = false; say(X, nm(p) + " can't do that"); }
        else if (await ask.yes(X, p, nameText(X, n.txt || 'do it') + '?', botMay(X, n))) { X.did = true; await doit(X, n.s); }
        else { X.did = false; say(X, nm(p) + " doesn't"); }
        const did = X.did; any = any || did; (did ? did1 : didnt1).push(p);
        if (did && n.then && l.length > 1) await doit(X, n.then);
      }
      X.by = b; X.did = any; if (l.length > 1 || (n.who && ['all', 'opps', 'others', 'one', 'those'].includes(n.who.p))) { X.didP = did1; X.didntP = didnt1; }
      if (any) { if (n.then && l.length <= 1) await doit(X, n.then); } else if (n.els) await doit(X, n.els);
    },
    async try(X, n) { X.did = true; await doit(X, n.s); if (X.did) { if (n.then) await doit(X, n.then); } else if (n.els) await doit(X, n.els); },
    async unless(X, n) {
      if (n.c) { if (!cond(X, n.c)) await doit(X, n.s); return; }
      const l = await resolveSeats(X, n.who), b = X.by; let paid = l.length > 0;
      for (const p of l) { X.by = p; X.did = false; if (canDo(X, n.cost) && await ask.yes(X, p, nameText(X, n.t) + '? (If not: ' + nameText(X, n.txt || 'the effect happens') + ')', true)) { X.did = true; await doit(X, n.cost); } if (!X.did) paid = false; }
      X.by = b; if (!paid) await doit(X, n.s); X.did = !paid;
    },
    async when(X, n) { const s = srcObj(X); pushAbility(s, X.me, n.t, { kind: 'trig', ctx: { oxf: save(X) } }); },
    async later(X, n) { (G.delayed = G.delayed || []).push({ k: 'ox', at: n.at, p: X.me, on: n.at.includes('your') ? X.me : rx('that player|their').test(n.at) ? X.thatP : null, t: turnKey(), src: X.src, name: X.c.name, text: n.t, fr: save(X), uids: [] }); say(X, n.at + ': ' + nameText(X, n.t)); },
    async rule(X, n) { const y = inst(emblemCard(X.c.name, n.line), X.me, true); y.emblem = true; y.sick = false; y.oxTill = { d: n.dur, p: X.me, k: turnKey() }; G.players[X.me].z.battlefield.push(y); G.seq++; say(X, n.line + (n.dur === 'eot' ? ' (this turn)' : ' (until ' + nm(X.me) + "'s next turn)")); },
    async mention(X, n) { if (n.o) { const l = refsOf(X, n.o); mention(X, l.map(r => r.uid)); tag(X, 'chosen', l.map(r => r.uid)); X.did = l.length > 0; const pl = (X.c.tg || []).slice(n.o.ti, n.o.ti + n.o.tn).find(t => t && t.k === 'player'); if (pl) X.thatP = pl.p; } else { const l = seatsOf(X, n.p); if (l.length) { X.thatP = l[0]; X.seats = l; } } },
    async eng(X, n) {
      const reps = n.mul ? num(X, n.mul) : 1, p = X.by; let r = null;
      for (let i = 0; i < Math.min(40, reps); i++) { const x = n.x != null ? num(X, n.x) : X.x; r = await eng1(X, n.prog.steps, { p, x, T: X.T.slice(n.off || 0, (n.off || 0) + n.prog.T.length), tg: (X.c.tg || []).slice(n.off || 0, (n.off || 0) + n.prog.T.length), hitP: X.thatP, spell: X.c.spell, it: X.it.length === 1 && onBF(ref(X.it[0])) ? X.it[0] : null }); }
      if (!r) { X.did = false; return; } afterEng(X, n.prog, r);
      const tg = (X.c.tg || []).slice(n.off || 0, (n.off || 0) + n.prog.T.length).filter(Boolean); if (tg.length && !(r.out.last && r.out.last.uids)) { const us = tg.filter(t => t.k !== 'player').map(t => t.uid); if (us.length) mention(X, us); const q = tg.find(t => t.k === 'player'); if (q) X.thatP = q.p; }
    },
    async engO(X, n) {
      const op0 = n.prog.steps[0].op; let l = await objs(X, n.o, { verb: op0 === 'ctr' ? 'choose' : op0, mine: false, want: rx('^(?:pump|ctr|untap|regen)$').test(op0) ? 'high' : 'foe', z: 'battlefield' });
      l.forEach(r => note(X, r.uid)); X.did = l.length > 0; if (!l.length) { mention(X, []); X.n = 0; return; }
      const reps = n.mul ? num(X, n.mul) : 1, one = n.prog.steps.length === 1 && FULLSET.includes(op0) && n.prog.steps[0].tg === 0;
      for (let i = 0; i < Math.min(40, reps); i++) {
        if (one) { const { tg, ...st } = n.prog.steps[0]; const L = bfOf(l); if (L.length) { const r = await eng1(X, [{ ...st, all: setOf(L) }], { verb: VERBOF[op0] }); afterEng(X, n.prog, r, 1); } }
        else for (const o of l) { const cur = ref(o.uid); if (!cur) continue; const r = await eng1(X, n.prog.steps, { T: [{ oxAny: 1, types: ['permanent'], non: [], adj: [], raw: '' }], tg: [{ k: cur.zone === 'stack' ? 'spell' : 'perm', uid: o.uid, p: cur.p }], verb: VERBOF[op0] }); afterEng(X, n.prog, r, 1); }
      }
      if (VERBOF[op0]) tag(X, VERBOF[op0], l.map(r => r.uid).filter(u => !(op0 === 'destroy') || !onBF(ref(u))));
      X.n = l.length; mention(X, l.map(r => r.uid)); X.thatP = l[0].p;
    },
    async engP(X, n) { const l = await resolveSeats(X, n.who); for (const p of l) { X.thatP = p; const r = await eng1(X, n.prog.steps, { T: [{ oxAny: 1, types: ['player'], non: [], adj: [], raw: '' }], tg: [{ k: 'player', p }], x: X.x }); afterEng(X, n.prog, r); } X.did = l.length > 0; if (l.length > 1) X.seats = l; },
    async move(X, n) {
      const whole = n.o.q === 'all' || n.o.q === 'those';
      const verb = n.to.z === 'battlefield' ? 'put onto the battlefield:' : n.to.z === 'hand' ? (n.ret ? 'return to hand:' : 'put into hand:') : n.to.z === 'library' ? 'put into the library:' : 'put into the graveyard:';
      const l = await objs(X, n.o, { verb, z: n.to.z === 'hand' && n.o.f && n.o.f.z === 'card' ? 'graveyard' : 'hand', want: wantFor(X, n.o, n.to) });
      await moveTo(X, l, n.to, n.ret ? 'ret' : '');
    },
    async mix(X, n) { const l = refsOf(X, n.o).filter(r => r.zone === 'library'); for (const p of new Set(l.map(r => r.p))) { const lib = G.players[p].z.library, us = l.filter(r => r.p === p).map(r => r.x), i0 = Math.min(...us.map(x => lib.indexOf(x))); shuffle(us); us.forEach(x => lib.splice(lib.indexOf(x), 1)); lib.splice(i0, 0, ...us); } },
    async exile(X, n) {
      const l = await objs(X, n.o, { verb: 'exile', z: 'hand', want: 'foe' }), src = ref(X.src), done = []; l.forEach(r => note(X, r.uid));
      if (n.dur === 'src') { if (!src || src.zone !== 'battlefield') { say(X, 'is no longer there, so nothing is exiled'); X.did = false; return; } }
      BATCH = newBatch();
      for (const r of l) {
        const f = findInst(r.uid); if (!f) continue; const x = f.x, tok = !!x.token, was = f.zone, cm = x.cmdr && was === 'battlefield';
        if (was === 'stack') { if (x.uid === X.src) { x.toExile = true; done.push(r.uid); continue; } if (x.abil) { removeFromStack(x.uid); continue; } for (const k of ['spent', 'tg', 'xv', 'kicked', 'modes', 'fb', 'cf']) delete x[k]; }
        moveInst(x.uid, x.owner, cm ? 'command' : 'exile'); done.push(r.uid);
        const g = findInst(x.uid); if (!g || g.zone !== 'exile') continue;
        if (n.fd) { g.x.hidBy = X.src; g.x.oxFd = X.me; }
        if (n.ctr) for (const k of n.ctr) g.x.counters = { ...(g.x.counters || {}), [k.kind]: num(X, k.n) };
        if (src && src.zone === 'battlefield' && !tok) { if (n.dur === 'src') src.x.held = [...(src.x.held || []), x.uid]; src.x.oxEx = [...(src.x.oxEx || []), x.uid]; }
      }
      done.forEach(u => { X.taken[u] = 1; }); tag(X, 'exiled', done); X.n = done.length; X.did = done.length > 0;
      if (l.every(r => r.zone === 'library' || r.zone === 'hand' && l.length > 1)) { X.pile = done.slice(); X.taken = {}; }
      say(X, done.length ? 'exiles ' + (n.fd ? done.length + ' card' + (done.length > 1 ? 's' : '') + ' face down' : l.length > 5 ? l.length + ' cards' : l.map(cn).join(', ')) : 'there is nothing to exile'); mention(X, done); if (l.length) X.thatP = X.thatP != null && l.length > 1 ? X.thatP : l[0].p;
    },
    async sac(X, n) {
      let l = await objs(X, n.o, { verb: 'sacrifice', mine: true, want: 'low', z: 'battlefield' }); l = l.filter(r => onBF(r) && r.p === X.by); l.forEach(r => note(X, r.uid)); BATCH = newBatch();
      for (const r of l) { say(X, nm(r.p) + ' sacrifices ' + cn(r)); watchSac(r.x, r.p); toGrave(r.x); }
      const us = l.map(r => r.uid); tag(X, 'sacrificed', us); tag(X, 'died', us); X.n = us.length; X.did = us.length > 0; mention(X, us); X.thatP = X.by === X.me ? X.thatP : X.by;
    },
    async discard(X, n) {
      const h = G.players[X.by].z.hand; let l;
      if (n.o.q === 'choose') { const rand = n.o.rand || n.o.f.mods.some(m => m.m === 'rand'), any = !n.o.f.mods.length && n.o.f.h.alts.every(a => !a.length); if (any && !rand && n.o.lo === n.o.hi && typeof n.o.lo === 'number') { await chooseDiscard(X.by, n.o.lo, false, X.c.name, true); const us = (LAST_DISC || []).map(x => x.uid); us.forEach(u => note(X, u)); tag(X, 'discarded', us); X.n = us.length; X.did = us.length > 0; mention(X, us); return; } l = await objs(X, n.o, { verb: 'discard', z: 'hand', want: 'low' }); }
      else l = await objs(X, n.o, { verb: 'discard', z: 'hand' });
      l = l.filter(r => r.zone === 'hand'); l.forEach(r => note(X, r.uid)); BATCH = newBatch();
      for (const r of l) { log(nm(r.p) + ' discards ' + r.x.card.name); moveInst(r.uid, r.x.owner, 'graveyard'); }
      const us = l.map(r => r.uid); tag(X, 'discarded', us); X.n = us.length; X.did = us.length > 0; mention(X, us);
    },
    async draw(X, n) { let k = Math.max(0, num(X, n.n)); if (n.upto) k = await ask.number(X, X.by, 'draw how many cards?', 0, k); const h0 = new Set(G.players[X.by].z.hand.map(x => x.uid)); if (k) draw(X.by, k); const us = G.players[X.by].z.hand.filter(x => !h0.has(x.uid)).map(x => x.uid); tag(X, 'drawn', us); X.n = us.length; X.did = us.length > 0; if (us.length) mention(X, us); },
    async mill(X, n) { const k = Math.max(0, num(X, n.n)), lib = G.players[X.by].z.library.slice(0, k * 2).map(x => x.uid); lib.slice(0, k).forEach(u => note(X, u)); const got = millCards(X.by, k, X.c.name), us = lib.slice(0, got); us.forEach(u => note(X, u)); tag(X, 'milled', us); X.pile = us; X.taken = {}; X.n = us.length; X.did = us.length > 0; mention(X, us); },
    async life(X, n) { const k = Math.max(0, num(X, n.n)), b = G.players[X.by].life; if (k) await eng1(X, { op: 'life', sign: n.sg, n: String(k), who: { w: 'list', list: [X.by] } }); const d = G.players[X.by].life - b; if (d < 0) X.lost += -d; if (d > 0) X.gained += d; X.n = Math.abs(d) || k; X.did = k > 0; },
    async lose(X) { await eng1(X, { op: 'lose', who: { w: 'list', list: [X.by] } }); }, async win(X) { winGame(X.by, X.c.name); },
    async plKw(X, n) { if (n.kw.includes('hexproof')) G.players[X.by].hexT = turnKey(); say(X, nm(X.by) + ' gains ' + n.kw.join(', ')); },
    async control(X, n) {
      const l = bfOf(await objs(X, n.o, { verb: 'gain control of', want: 'foe', z: 'battlefield' })); l.forEach(r => note(X, r.uid));
      for (const r of l) { const from = r.p; if (from === X.by) continue; say(X, nm(X.by) + ' gains control of ' + cn(r) + (n.dur === 'eot' ? ' until end of turn' : '')); moveInst(r.uid, X.by, 'battlefield'); if (n.dur === 'eot') { if (r.x.ctrlBack == null) r.x.ctrlBack = from; } else if (n.dur !== 'ever' && n.dur !== 'exiled') r.x.oxCtl = { to: from, d: n.dur, src: X.src, p: X.by }; }
      X.did = l.length > 0; X.n = l.length; mention(X, l.map(r => r.uid));
    },
    async pay(X, n) {
      const pl = G.players[X.by]; X.did = false;
      if (n.life != null) { const k = num(X, n.life); if (pl.life < k) return; pl.life -= k; X.lost += k; X.n = k; X.did = true; log(pl.name + ' pays ' + k + ' life'); return; }
      if (n.any === 'life') { const k = await ask.number(X, X.by, 'pay how much life?', 0, Math.max(0, pl.life), 0); pl.life -= k; X.n = k; X.did = k > 0; X.lost += k; log(pl.name + ' pays ' + k + ' life'); return; }
      let mana = n.mana || '';
      if (n.any === 'mana') { let k = 0; while (k < 40 && planPayment(X.by, { colored: [], generic: k + 1, xs: 0 })) k++; k = await ask.number(X, X.by, 'pay how much mana?', 0, k, k); mana = '{' + k + '}'; X.n = k; if (!k) return; }
      if (n.gen != null) mana = '{' + num(X, n.gen) + '}';
      if (n.cost) { const r = refsOf(X, n.cost)[0]; mana = r ? String(r.x.card.mana || '{0}').split(' // ')[0] : '{0}'; }
      const e = (mana.match(rx('\\{E\\}', 'g')) || []).length; if (e) { if ((pl.energy || 0) < e) return; pl.energy -= e; X.did = true; X.n = e; log(pl.name + ' pays ' + e + ' energy'); return; }
      let times = n.each ? num(X, { q: 'count', o: toAll(n.each) }) : n.mul ? num(X, n.mul) : 1; mana = mana.replace(rx('\\{X\\}', 'g'), '{' + X.x + '}'); const bill = parseCost(mana.repeat(Math.max(0, times)) || '{0}'), plan = planPayment(X.by, bill);
      if (!plan) { say(X, pl.name + " can't pay " + mana); return; } applyPlan(X.by, plan); X.did = true; if (!n.any) X.n = 1; log(pl.name + ' pays ' + mana + (times !== 1 ? ' × ' + times : '') + ' (' + X.c.name + ')');
    },
    async tapun(X, n) { for (const r of bfOf(await objs(X, n.o, { want: 'foe', z: 'battlefield' }))) { const w = await ask.option(X, X.by, cn(r) + ': tap it or untap it?', ['Tap', 'Untap'], r.p === X.by ? 1 : 0); await eng1(X, { op: w ? 'untap' : 'tap', all: setOf([r]) }); mention(X, [r.uid]); } },
    async flipO(X, n) { const l = bfOf(await objs(X, n.o, { z: 'battlefield' })); let k = 0; for (const r of l) if (transformNow(r.x, r.p)) k++; X.did = k > 0; mention(X, l.map(r => r.uid)); },
    async attach(X, n) { const l = bfOf(await objs(X, n.o, { verb: 'attach', want: 'high', z: 'battlefield' })), h = bfOf(await objs(X, n.to, { verb: 'attach to', want: 'high', z: 'battlefield', only: r => !l.some(q => q.uid === r.uid) }))[0]; X.did = false; if (!h) return; for (const r of l) { if (r.uid === h.uid) continue; r.x.att = h.uid; delete r.x.orphan; if (hasKwLine(r.x.base || r.x.card, 'reconfigure')) r.x.noCr = true; say(X, cn(r) + ' is attached to ' + cn(h)); X.did = true; } mention(X, [h.uid]); },
    async unattach(X, n) { for (const r of bfOf(await objs(X, n.o, { z: 'battlefield' }))) { delete r.x.att; delete r.x.noCr; say(X, cn(r) + ' is unattached'); } },
    async counter(X, n) { const l = refsOf(X, n.o.q === 'choose' ? n.o : n.o), done = []; for (const r of l) { if (r.zone !== 'stack') continue; note(X, r.uid); X.thatP = r.p; const was = r.x.card; if (counterSpell(r.uid, X.c.name, false)) { done.push(r.uid); if (r.p !== X.by && !r.x.abil) noteCountered(r.p, r.x); } } X.did = done.length > 0; X.n = done.length; tag(X, 'countered', done); mention(X, l.map(r => r.uid)); },
    async copy(X, n) {
      const l = refsOf(X, n.o), k = Math.min(60, num(X, n.n)), made = [];
      for (const r of l) {
        if (r.zone === 'stack' && !r.x.abil) made.push(...(await copySpell(r.uid, X.by, X.c.name, k) || []).map(x => x.uid));
        else if (r.zone === 'stack' && r.x.abil) for (let i = 0; i < k; i++) { const a = r.x.abil, s = ref(a.src), c2 = pushAbility(s ? s.x : { uid: a.src, card: { id: r.x.card.id, name: a.srcName } }, X.by, a.text, { ...JSON.parse(JSON.stringify(a)), again: true, src: undefined, srcName: undefined, text: undefined }); if (c2) { c2.abil.src = a.src; c2.abil.srcName = a.srcName; c2.abil.text = a.text; made.push(c2.uid); if (Array.isArray(a.tg) && a.tg.some(Boolean)) { const pr = effectProgram(a.text); if (pr.T.length && await ask.yes(X, X.by, 'choose new targets for the copy?', false)) { const t = await chooseTargets(pr, X.by, s ? s.x : null, X.c.name, 0, { x: a.x || 0 }); if (t) c2.abil.tg = t; } } } }
        else { X.copyOf = [...(X.copyOf || []), r.uid]; }      // a copy of a card: made as it is cast
      }
      tag(X, 'copy', made); X.did = l.length > 0; if (made.length) mention(X, made);
    },
    async retarget(X, n) { const l = refsOf(X, n.o); if (n.o.q === 'tag') return; const p = engQ('You may choose new targets for target spell.'); for (const r of l) { if (r.zone !== 'stack') continue; mention(X, [r.uid]); if (p) await eng1(X, p.steps.map(s => ({ ...s, may: false })), { T: [{ oxAny: 1, types: ['spell'], non: [], adj: [], raw: '' }], tg: [{ k: 'spell', uid: r.uid, p: r.p }] }); } },
    async choose(X, n) {
      const s = ref(X.src), keep = (k, v) => { if (s && s.zone === 'battlefield') s.x[k] = v; }, by = X.by;
      if (n.w === 'color') { const cols = Object.keys(COLOR_WORD).filter(c => c !== n.not), cnt = c => everyone('battlefield').filter(r => r.p !== by && colorsOf(r.x.card).has(COLOR_WORD[c])).length; const i = await ask.option(X, by, 'choose a color', cols.map(c => c[0].toUpperCase() + c.slice(1)), cols.map((c, i) => [cnt(c), i]).sort((a, b) => b[0] - a[0])[0][1]); X.col = cols[i]; keep('chosenCol', X.col); say(X, nm(by) + ' chooses ' + X.col); }
      else if (n.w === 'ctype') { const own = {}; everyone('battlefield').filter(r => r.p === by && isCreature(r.x)).forEach(r => subsIn(typeOf(r.x)).forEach(t => { own[t] = (own[t] || 0) + 1; })); const d = Object.entries(own).sort((a, b) => b[1] - a[1])[0]; let t = await ask.text(X, by, 'choose a creature type', d ? d[0] : 'Human'); t = String(t).trim(); X.typ = rx("^[A-Za-z][A-Za-z'-]{0,24}$").test(t) ? t[0].toUpperCase() + t.slice(1).toLowerCase() : 'Human'; keep('chosen', X.typ); say(X, nm(by) + ' chooses ' + X.typ); }
      else if (n.w === 'cardtype' || n.w === 'landtype') { const L = n.w === 'landtype' ? BASICS : ['Creature', 'Land', 'Artifact', 'Enchantment', 'Planeswalker', 'Instant', 'Sorcery', 'Battle', 'Kindred']; X.typ = L[await ask.option(X, by, 'choose a ' + (n.w === 'landtype' ? 'basic land type' : 'card type'), L, 0)]; keep('chosen', X.typ); say(X, nm(by) + ' chooses ' + X.typ); }
      else if (n.w === 'name') { const o = opponentsOf(by).flatMap(p => G.players[p].z.battlefield.map(x => x.card.name)); const v = await ask.text(X, by, 'name a ' + (n.k ? n.k + ' ' : '') + 'card', o[0] ? String(o[0]).split(' // ')[0] : 'Lightning Bolt'); X.nam = String(v).trim(); keep('chosenName', X.nam); say(X, nm(by) + ' names ' + X.nam); }
      else if (n.w === 'number') { const lo = num(X, n.lo), hi = num(X, n.hi); X.num = await ask.number(X, by, 'choose a number', lo, hi, Math.floor((lo + hi) / 2)); keep('chosenNum', X.num); X.n = X.num; say(X, nm(by) + ' chooses ' + X.num); }
      else if (n.w === 'opt') { X.opt = n.l[await ask.option(X, by, 'choose', n.l.map(t => t[0].toUpperCase() + t.slice(1)), 0)]; keep('chosenMode', X.opt); say(X, nm(by) + ' chooses ' + X.opt); }
      else if (n.w === 'player') { const v = await pickSeat(X, n.p); if (v != null) { X.chosenP = v; X.thatP = v; keep('chosenP', v); say(X, nm(by) + ' chooses ' + nm(v)); } }
      else if (n.w === 'ctr') { const r = refsOf(X, n.o)[0], ks = r ? Object.keys(r.x.counters || {}).filter(k => r.x.counters[k] > 0) : []; X.ctrK = ks.length ? ks[await ask.option(X, by, 'choose a kind of counter', ks, 0)] : null; }
    },
    async chooseO(X, n) { const l = await objs(X, n.o, { verb: 'choose', z: 'hand', want: 'high' }); const us = l.map(r => r.uid); tag(X, 'chosen', us); { const s = ref(X.src); if (s && s.zone === 'battlefield' && us.length) s.x.oxCh = us.slice(0, 12); } X.did = us.length > 0; X.n = us.length; mention(X, us); if (l.length) say(X, nm(X.by) + ' chooses ' + (l.length > 5 ? l.length + ' cards' : l.map(r => r.zone === 'hand' || r.zone === 'library' ? 'a card' : cn(r)).join(', '))); if (n.o.q === 'choose' && l.length && l.every(onBF)) { X.pile = [...new Set([...(X.pileK === 'bf' ? X.pile : []), ...(X.poolU || [])])]; X.taken = X.pileK === 'bf' ? X.taken : {}; X.pileK = 'bf'; us.forEach(u => { X.taken[u] = 1; }); } us.forEach(u => { if (X.pile.includes(u)) X.taken[u] = 1; }); },
    async reveal(X, n) { const l = await objs(X, n.o, { verb: 'reveal', z: 'hand', want: 'high' }), us = l.map(r => r.uid); tag(X, 'revealed', us); if (n.o.q === 'pick' && us.every(u => X.pile.includes(u))) us.forEach(u => { X.taken[u] = 1; }); else { X.pile = us.slice(); X.taken = {}; } X.did = us.length > 0; X.n = us.length; mention(X, us); if (l.length) { X.thatP = l[0].p; say(X, nm(l[0].p) + ' reveals ' + (l.length > 14 ? l.length + ' cards' : l.map(r => r.x.card.name).join(', '))); await show(X, l, 'revealed'); } else say(X, 'there is nothing to reveal'); },
    async look(X, n) { const l = refsOf(X, n.o), us = l.map(r => r.uid); X.pile = us.slice(); X.taken = {}; X.did = us.length > 0; X.n = us.length; X.looked = 1; mention(X, us); if (l.length) X.thatP = l[0].p === X.by ? X.thatP : l[0].p; say(X, nm(X.by) + ' looks at ' + l.length + ' card' + (l.length === 1 ? '' : 's')); if (human(X.by)) await show(X, l, 'you see'); },
    async until(X, n) {
      const p = seatsOf(X, n.w)[0]; X.did = false; if (p == null) return; const want = num(X, n.n), seen = [], hit = [], lib = G.players[p].z.library.slice();
      for (const x of lib) { if (hit.length >= want) break; const r = ref(x.uid); if (!r) break; seen.push(x.uid); note(X, x.uid); if (fit(X, { ...n.f, mods: n.f.mods }, r)) hit.push(x.uid); }
      if (n.ex) seen.forEach(u => moveInst(u, p, 'exile')); if (n.mil) seen.forEach(u => moveInst(u, p, 'graveyard'));
      tag(X, n.ex ? 'exiled' : n.mil ? 'milled' : 'revealed', seen); X.pile = seen; X.taken = {}; X.did = hit.length > 0; X.n = seen.length; mention(X, seen); mention(X, hit); hit.forEach(u => { X.taken[u] = 1; }); X.thatP = p;
      say(X, nm(p) + (n.ex ? ' exiles ' : n.mil ? ' mills ' : ' reveals ') + (seen.length > 12 ? seen.length + ' cards' : seen.map(u => cn(ref(u))).join(', ')) + (hit.length ? '; found: ' + hit.map(u => cn(ref(u))).join(', ') : '; nothing found'));
    },
    async search(X, n) {
      const w = seatsOf(X, n.w), us = []; for (const p of w) {
        if (n.z.includes('library')) watchSearch(X.by === p ? p : p);
        const os = n.o.q === 'list' ? n.o.list : [n.o]; X.lastLib = p;
        for (const o of os) {
          const l = n.z.flatMap(z => G.players[p].z[z].map(x => ({ uid: x.uid, x, p, zone: z }))).filter(r => !us.includes(r.uid) && fit(X, o.f, r)), lo = o.q === 'all' ? l.length : 0, hi = o.q === 'all' ? 999 : num(X, o.hi);
          const got = await ask.objs(X, X.by, uniqN(l, hi), lo, hi, 'search for ' + (hi > 90 ? 'any number: ' : hi > 1 ? 'up to ' + hi + ': ' : '') + words(o) + (l.length ? '' : ' (none found)'), p === X.by ? 'high' : 'high', limOK(X, limits(o.f))); us.push(...got.map(r => r.uid));
        }
      }
      us.forEach(u => note(X, u)); tag(X, 'found', us); tag(X, 'searched', us); X.pile = us.slice(); X.taken = {}; X.n = us.length; X.did = us.length > 0; mention(X, us); X.searched = 1; X.mustShuffle = w;
      say(X, nm(X.by) + ' searches ' + w.map(p => (p === X.by ? 'their' : nm(p) + "'s")).join(' and ') + ' library' + (us.length ? ' and finds ' + us.length + ' card' + (us.length > 1 ? 's' : '') : ' and finds nothing'));
    },
    async shuffle(X, n) { const keep = X.pile.filter(u => { const f = findInst(u); return f && f.zone === 'library'; }); for (const p of seatsOf(X, n.w)) { shuffle(G.players[p].z.library); say(X, nm(p) + ' shuffles their library'); } X.did = true; },
    async piles(X, n) { const l = refsOf(X, n.o), a = await ask.objs(X, X.by, l, 0, l.length, 'separate into two piles: choose the first pile', 'high'); let A1 = a; if (!human(X.by) && G.players[X.by].bot) A1 = l.slice().sort((p, q) => worth(q) - worth(p)).filter((_, i) => i % 3 === 0); X.piles = [A1.map(r => r.uid), l.filter(r => !A1.includes(r)).map(r => r.uid)]; say(X, 'two piles: ' + X.piles.map(u => u.length + ' card' + (u.length === 1 ? '' : 's')).join(' and ')); mention(X, l.map(r => r.uid)); },
    async flipcoin(X, n) { X.flips = []; let k = n.until ? 100 : num(X, n.n), w = 0; for (let i = 0; i < k; i++) { const win = Math.random() < 0.5; X.flips.push(win); if (win) w++; if (n.until && !win) break; } X.n = w; X.did = X.flips.length > 0; say(X, nm(X.by) + ' flips ' + X.flips.length + ' coin' + (X.flips.length > 1 ? 's' : '') + ': ' + (X.flips.length > 1 ? w + ' won' : w ? 'wins the flip' : 'loses the flip')); },
    async roll(X, n) { const k = Math.max(1, num(X, n.n)), r = []; for (let i = 0; i < k; i++) { const v = 1 + Math.floor(Math.random() * n.d); r.push(v); noteRoll(X.by, v); } X.roll = r.reduce((a, b) => a + b, 0) + (n.add != null ? num(X, n.add) : 0); X.rolls = r; X.n = X.roll; say(X, nm(X.by) + ' rolls ' + (k > 1 ? k + ' ' : 'a ') + 'd' + n.d + ': ' + r.join(', ')); },
    async xturn(X, n) { const k = Math.min(9, num(X, n.n)); for (let i = 0; i < k; i++) (G.extra = G.extra || []).push(X.by); say(X, nm(X.by) + ' takes ' + (k === 1 ? 'an extra turn' : k + ' extra turns') + ' after this one'); },
    async exchange(X, n) { const l = bfOf(await objs(X, n.o, { z: 'battlefield' })); X.did = false; if (l.length < 2) { say(X, 'no exchange: both have to be there'); return; } const r = await eng1(X, { op: 'exchange', a: { all: setOf([l[0]]) }, b: { all: setOf([l[1]]) } }); X.did = l[0].p !== l[1].p; mention(X, l.map(q => q.uid)); },
    async swapLife(X, n) { const l = n.b ? [seatsOf(X, n.a1)[0], (await resolveSeats(X, n.b))[0]] : (X.seats || []).slice(0, 2); if (l.length < 2 || l.some(p => p == null)) return; const [a, b] = l, A0 = G.players[a].life, B0 = G.players[b].life; await eng1(X, { op: 'lifeSet', n: String(B0), who: { w: 'list', list: [a] } }); await eng1(X, { op: 'lifeSet', n: String(A0), who: { w: 'list', list: [b] } }); },
    async setlife(X, n) { for (const p of seatsOf(X, n.w)) await eng1(X, { op: 'lifeSet', n: String(num(X, n.n)), who: { w: 'list', list: [p] } }); },
    async again(X, n) { if (n.once && X.reps > 60) return; X.again += n.n === 'any' ? 1 : num(X, n.n); X.againAny = n.n === 'any'; },
    async endturn(X) { await eng1(X, { op: 'endTurnNow' }); },
    async anymana(X) { for (const u of X.granted || []) { const f = findInst(u); if (f && f.x.mp) f.x.mp.any = 1; } X.anyM = 1; },
    async plCtr(X, n) { const k = Math.max(0, num(X, n.n)), pl = G.players[X.by]; if (!k) return; const v = plCtrN(X.by, n.kind, k, X.me); if (n.kind === 'poison') pl.poison = (pl.poison || 0) + v; else if (n.kind === 'energy') pl.energy = (pl.energy || 0) + v; else if (n.kind === 'experience') pl.exp = (pl.exp || 0) + v; else pl[n.kind] = (pl[n.kind] || 0) + v; say(X, pl.name + ' gets ' + v + ' ' + n.kind + ' counter' + (v > 1 ? 's' : '')); X.n = v; },
    async mana(X, n) {
      const po = poolOf(G.players[X.by]); let got = '';
      if (n.l) { const i = n.l.length > 1 ? await ask.option(X, X.by, 'add which mana?', n.l, 0) : 0; got = (n.l[i].match(rx('[WUBRGC]', 'g')) || []).join(''); if (n.n != null) got = got.repeat(num(X, n.n)); }
      else { const k = Math.min(200, Math.max(0, num(X, n.n))), cols = ['White', 'Blue', 'Black', 'Red', 'Green'], L = 'WUBRG'; if (n.col && n.col !== 'chosen') got = n.col.replace(rx('[^WUBRGC]', 'g'), '').repeat(k); else if (n.col === 'chosen' && X.col) got = COLOR_WORD[X.col].repeat(k); else if (n.mix) for (let i = 0; i < k; i++) got += L[await ask.option(X, X.by, 'mana ' + (i + 1) + ' of ' + k + ': which color?', cols, 0)]; else if (k) got = L[await ask.option(X, X.by, 'which color of mana?', cols, 0)].repeat(k); }
      for (const ch of got) po[ch]++; if (got) say(X, nm(X.by) + ' adds ' + got.split('').map(c => '{' + c + '}').join('')); X.n = got.length; X.c.addedMana = got;
    },
    async outOfCombat(X, n) { for (const r of bfOf(refsOf(X, n.o))) { for (const k of ['atk', 'atkP', 'atkTapped', 'atkPend', 'blk', 'blkX']) delete r.x[k]; say(X, cn(r) + ' is removed from combat'); } },
    async initiative(X) { if (typeof takeInitiative === 'function') takeInitiative(X.by, X.c.name); },

    async ctr(X, n) {
      const l = (await objs(X, n.o, { verb: 'choose', want: n.k.some(k => k.kind === '-1/-1' || k.kind === 'stun') ? 'foe' : 'high', z: 'battlefield' })).filter(r => r.zone === 'battlefield' || r.zone === 'exile' || r.zone === 'stack' || (r.zone === 'graveyard' && n.o.q !== 'all')); X.did = l.length > 0; let tot = 0; l.forEach(r => note(X, r.uid));
      if (n.div && l.length) { let left = num(X, n.k[0].n); for (let i = 0; i < l.length; i++) { const rest = l.length - 1 - i, k = rest ? await ask.number(X, X.by, 'how many ' + n.k[0].kind + ' counters on ' + cn(l[i]) + '? (' + left + ' left)', 1, left - rest, Math.ceil(left / (rest + 1))) : left; left -= k; tot += putCounters(l[i].x, l[i].p, n.k[0].kind, k, X.by); say(X, k + ' ' + n.k[0].kind + ' on ' + cn(l[i])); } }
      else for (const r of l) {
        const ks = n.dbl && !n.k.length ? Object.keys(r.x.counters || {}).filter(k => r.x.counters[k] > 0).map(kind => ({ kind, n: 0 })) : n.k;
        for (const k of ks) { let kind = k.kind; if (Array.isArray(kind)) kind = kind[await ask.option(X, X.by, 'which counter on ' + cn(r) + '?', kind, 0)]; const v = n.dbl ? (r.x.counters || {})[kind] || 0 : num(X, k.n, r); if (v <= 0) continue; const got = putCounters(r.x, r.p, kind, v, X.by); tot += got; say(X, got + ' ' + kind + ' counter' + (got > 1 ? 's' : '') + ' on ' + cn(r)); }
      }
      X.n = tot; tag(X, 'counters', l.map(r => r.uid)); mention(X, l.map(r => r.uid));
    },
    async ctrCopy(X, n) { const s = X.it[0] != null && X.snap[X.it[0]] ? X.snap[X.it[0]].ctr : {}, l = bfOf(await objs(X, n.o, { z: 'battlefield' })); for (const r of l) for (const k in s) if (s[k] > 0) putCounters(r.x, r.p, k, s[k], X.by); mention(X, l.map(r => r.uid)); },
    async ctrOff(X, n) {
      const l = await objs(X, n.o, { verb: 'choose', want: 'foe', z: 'battlefield', only: r => Object.values(r.x.counters || {}).some(v => v > 0) }); let tot = 0;
      for (const r of l) {
        const cs = r.x.counters || {}, ks = n.kind ? [n.kind] : n.n === 'all' && !n.upto ? Object.keys(cs) : Object.keys(cs).filter(k => cs[k] > 0); let left = n.n === 'all' ? 9999 : num(X, n.n);
        for (const k0 of ks) { if (left <= 0) break; let kind = k0; if (!n.kind && ks.length > 1 && n.n !== 'all') kind = ks[await ask.option(X, X.by, 'remove which kind of counter from ' + cn(r) + '?', ks, 0)]; const have = cs[kind] || 0; let k = Math.min(have, left); if (n.upto && k) k = await ask.number(X, X.by, 'remove how many ' + kind + ' counters from ' + cn(r) + '?', n.min || 0, k, k); if (k > 0) { cs[kind] = have - k; if (!cs[kind]) delete cs[kind]; tot += k; left -= k; say(X, k + ' ' + kind + ' counter' + (k > 1 ? 's' : '') + ' removed from ' + cn(r)); } }
      }
      X.rem = tot; X.n = tot; X.did = tot > 0; mention(X, l.map(r => r.uid));
    },
    async ctrMove(X, n) { const a = bfOf(await objs(X, n.o, { z: 'battlefield' }))[0], b = bfOf(await objs(X, n.to, { z: 'battlefield', only: r => !a || r.uid !== a.uid }))[0]; X.did = false; if (!a || !b || a.uid === b.uid) return; const cs = a.x.counters || {}; let left = n.n === 'all' ? 9999 : num(X, n.n), tot = 0; for (const k of n.kind ? [n.kind] : Object.keys(cs)) { let v = Math.min(cs[k] || 0, left); if (v > 0 && n.upto) v = await ask.number(X, X.by, 'move how many ' + k + ' counters?', 0, v, v); if (v <= 0) continue; cs[k] -= v; if (!cs[k]) delete cs[k]; putCounters(b.x, b.p, k, v, X.by); left -= v; tot += v; } if (tot) say(X, 'moves ' + tot + ' counter' + (tot > 1 ? 's' : '') + ' from ' + cn(a) + ' to ' + cn(b)); X.n = tot; X.did = tot > 0; mention(X, [b.uid]); },

    async dmg(X, n) {
      const s = n.s ? refsOf(X, n.s) : [], srcs = !n.s || n.s.q === 'self' ? [null] : s; X.dealt = 0; X.excess = 0; const hit = [], hitS = [];
      const base = s[0] && n.s.q !== 'self' ? s.map(r => r.uid) : null; if (s[0] && n.s.q !== 'self') { const it = X.it; mention(X, base); }
      else if (X.src != null) { X.itSrc = X.it; const u = ref(X.src); if (u && n.s && usesIt(n.n)) X.it = [X.src]; else if (n.s && usesIt(n.n) && X.src >= 0 && X.snap[X.src]) X.it = [X.src]; }
      for (const so of srcs) for (const part of [n, ...(n.more || [])]) {
        const amount0 = q => Math.max(0, num(X, q, so)); const N = amount0(part.n), T = []; if (part === n && X.itSrc) { X.it = X.itSrc; X.itSrc = null; }
        for (const t of part.to) { if (t.pl) for (const p of await resolveSeats(X, t.pl)) T.push({ pl: p }); else { const o = t.ob; if (o.q === 'tg0') { const i = (X.c.tg || []).findIndex((q, k) => q && tgLive(X, k)); if (i >= 0) { const q = X.c.tg[i]; T.push(q.k === 'player' ? { pl: q.p } : { r: ref(q.uid) }); } } else if (o.q === 'target') { for (let i = 0; i < o.tn; i++) { const q = tgLive(X, o.ti + i); if (q) T.push(q.k === 'player' ? { pl: q.p } : { r: ref(q.uid) }); } } else for (const r of await objs(X, o, { verb: 'damage to', want: 'foe', z: 'battlefield' })) T.push({ r }); } }
        let am = T.map(() => N);
        if (part.div === 'even') am = T.map(() => Math.floor(N / Math.max(1, T.length)));
        else if (part.div) { let left = N; am = []; for (let i = 0; i < T.length; i++) { const rest = T.length - 1 - i, k = rest ? await ask.number(X, X.by, 'how much damage to ' + (T[i].pl != null ? nm(T[i].pl) : cn(T[i].r)) + '? (' + left + ' to divide)', Math.min(1, left), Math.max(0, left - rest), Math.ceil(left / (rest + 1))) : left; am.push(k); left -= k; } }
        const src = so ? so.x : null, p = so ? so.p : X.me; BATCH = newBatch();
        const groups = new Map(); T.forEach((t, i) => { const g = groups.get(am[i]) || { o: [], p: [] }; (t.r ? g.o : g.p).push(t.r || t.pl); groups.set(am[i], g); });
        for (const [k, g] of groups) { if (k <= 0) continue; const L = g.o.filter(onBF); for (const r of L) { note(X, r.uid); if (isCreature(r.x)) X.excess += Math.max(0, k - Math.max(0, pt(r.x, r.p)[1] - (r.x.dmg || 0))); }
          if (n.xs) { for (const r of L) { const need = isCreature(r.x) ? Math.max(0, pt(r.x, r.p)[1] - (r.x.dmg || 0)) : (r.x.counters || {}).loyalty || k, a = Math.min(k, kws(src || srcObj(X), p).has('deathtouch') ? Math.min(1, need) : need), b = k - a; if (a > 0) { const q = await eng1(X, { op: 'damage', n: String(a), to: 'each', spec: setOf([r]) }, { p, src }); X.dealt += q.out.dealt || 0; } if (b > 0) { const q = await eng1(X, { op: 'damage', n: String(b), to: 'list', list: [r.p] }, { p, src }); X.dealt += q.out.dealt || 0; } } }
          else if (L.length) { const r = await eng1(X, { op: 'damage', n: String(k), to: 'each', spec: setOf(L) }, { p, src }); X.dealt += r.out.dealt || 0; } if (g.p.length) { const r = await eng1(X, { op: 'damage', n: String(k), to: 'list', list: g.p }, { p, src }); X.dealt += r.out.dealt || 0; }
          hit.push(...L.map(r => r.uid)); hitS.push(...g.p); }
      }
      X.n = X.dealt; X.did = X.dealt > 0; tag(X, 'dealt', hit); tag(X, 'dealt damage', hit); if (hit.length) mention(X, hit); if (hitS.length) { X.thatP = hitS[0]; X.seats = hitS; } else if (hit.length && ref(hit[0])) X.thatP = ref(hit[0]).p;
    },
    async pump(X, n) {
      let l = n.s ? refsOf(X, n.s) : await objs(X, n.o, { z: 'battlefield', want: 'high' }); if (n.s && n.s.q === 'choose') l = await objs(X, n.s, { z: 'battlefield', want: 'high' }); l = bfOf(l); X.did = l.length > 0; if (!l.length) { if (n.s && n.s.q !== 'self') mention(X, []); return; } l.forEach(r => note(X, r.uid));
      let kw = n.kw ? n.kw.kw.slice() : [], ab = n.kw ? n.kw.ab.slice() : [];
      if (n.m2) { const i = await ask.option(X, X.by, 'which one?', [n.m, n.m2].map(m => m.map(v => { const k = num(X, v); return (k < 0 ? '-' : '+') + Math.abs(k); }).join('/')), l[0].p === X.by ? (n.m[1] >= n.m2[1] ? 0 : 1) : (n.m[1] >= n.m2[1] ? 1 : 0)); if (i) n = { ...n, m: n.m2 }; }
      if (n.pick) kw = [kw[await ask.option(X, X.by, 'which one?', kw, 0)]].filter(Boolean);
      kw = kw.map(k => (rx('^protection from (?:the chosen|that) color$').test(k) && X.col ? 'protection from ' + X.col : k)); const prot = kw.filter(k => rx('^protection from ').test(k)).flatMap(k => k.slice(16) === 'each color' || k.slice(16) === 'all colors' ? Object.keys(COLOR_WORD) : k.slice(16).split(rx(' and from ', 'g'))), kws0 = kw.filter(k => !rx('^protection from ').test(k)), long = kws0.filter(k => rx('[\\d—{]').test(k)); ab.push(...long.map(k => k[0].toUpperCase() + k.slice(1))); const kk = kws0.filter(k => !long.includes(k));
      const per = n.m && n.m.some(v => v && typeof v === 'object' && JSON.stringify(v).includes('"each"')), itWas = X.it.slice(), groups = per || n.m && n.m.some(v => v && typeof v === 'object' && usesIt(v)) ? l.map(r => [r]) : [l];
      for (const g of groups) {
        const oldIt = X.it; if (n.m && n.m.some(usesIt) && n.s && !['self'].includes(n.s.q)) X.it = itWas.length && !n.m.some(v => v && v.o && v.o.q === 'it') ? itWas : [g[0].uid]; const m = n.m ? n.m.map(v => num(X, v, g[0])) : [0, 0]; X.it = oldIt; const sg = v => (v < 0 ? '-' + -v : '+' + v), all = setOf(g), base = { op: 'pump', a: sg(m[0]), b: sg(m[1]), kw: kk, all }, d = n.dur;
        if (d === 'next' || d === 'theirNext' || d === 'nextEnd') { await eng1(X, { ...base, kw: [...kk, ...prot.map(p => 'protection from ' + p)], dur: 'next' }, { p: d === 'theirNext' ? g[0].p : X.me }); if (ab.length) for (const r of g) r.x.oxAb = [...(r.x.oxAb || []), { p: X.me, ab }]; if (d === 'nextEnd') for (const r of g) for (const e of [...(r.x.bonN || []).slice(-1), r.x.kwN]) if (e) e.end = 1; if (ab.length) for (const r of g) r.x.abP = [...(r.x.abP || []), ...ab]; }
        else if (d === 'src' || d === 'srcTap') { if (kk.length) await eng1(X, { ...base, dur: 'while' }, { p: X.me }); if (m[0] || m[1] || ab.length || prot.length) for (const r of g) { r.x.oxW = [...(r.x.oxW || []), { src: X.src, d, a: m[0], b: m[1] }]; r.x.bonP = [(r.x.bonP ? r.x.bonP[0] : 0) + m[0], (r.x.bonP ? r.x.bonP[1] : 0) + m[1]]; if (ab.length) r.x.abP = [...(r.x.abP || []), ...ab]; } }
        else if (d === 'ever' || (d && d.ctr)) { for (const r of g) { if (m[0] || m[1]) r.x.bonP = [(r.x.bonP ? r.x.bonP[0] : 0) + m[0], (r.x.bonP ? r.x.bonP[1] : 0) + m[1]]; if (kk.length) r.x.kwP = [...new Set([...(r.x.kwP || []), ...kk])]; if (prot.length) r.x.kwP = [...new Set([...(r.x.kwP || []), ...prot.map(p => 'protection from ' + p)])]; if (ab.length) r.x.abP = [...(r.x.abP || []), ...ab]; } say(X, g.map(cn).join(', ') + ' ' + [m[0] || m[1] ? sg(m[0]) + '/' + sg(m[1]) : '', kk.join(', '), ab.length ? '"' + ab.join(' ') + '"' : ''].filter(Boolean).join(', ')); G.seq++; }
        else await eng1(X, { ...base, ...(ab.length ? { txt: ab } : {}), ...(prot.length ? { prot } : {}) }, { p: X.me });
      }
      mention(X, l.map(r => r.uid), n.s && n.s.q === 'self');
    },
    async loseKw(X, n) { const l = bfOf(n.s ? refsOf(X, n.s) : []); if (n.dur === 'eot') await eng1(X, { op: 'loseKw', kw: n.kw, all: setOf(l) }); else for (const r of l) r.x.kwOffP = [...new Set([...(r.x.kwOffP || []), ...n.kw])]; X.did = l.length > 0; mention(X, l.map(r => r.uid)); },
    async fight(X, n) { const a = bfOf(n.s.q === 'choose' ? await objs(X, n.s, { mine: true, want: 'high', z: 'battlefield' }) : refsOf(X, n.s)); const b = n.b ? bfOf(await objs(X, n.b, { want: 'foe', z: 'battlefield' })) : a.slice(1); X.did = false; if (!a[0] || !b[0]) return; a.concat(b).forEach(r => note(X, r.uid)); await eng1(X, { op: 'fight', A: { all: setOf([a[0]]) }, B: { all: setOf([b[0]]) } }); X.did = true; tag(X, 'fought', [a[0].uid, b[0].uid]); mention(X, [a[0].uid, b[0].uid]); mention(X, [b[0].uid]); },
    async opO(X, n) { const p = engQ(n.sent); if (p) await A.engO(X, { o: n.s, prog: p }); },
    async become(X, n) {
      const l = bfOf(refsOf(X, n.s)), t = (await objs(X, n.of, { z: 'battlefield' }))[0]; X.did = false; if (!t || !l.length) return;
      for (const r of l) { if (r.uid === t.uid) continue; const own = r.x.base || r.x.card, c0 = exCard(X, onBF(t) ? bandCardNow(t.x, 'copy') : t.x.card, n.ex || {}, r); r.x.cl = cloneCard(own, c0, { mods: [], line: 'copy:' + t.uid }, own.id); if (n.dur === 'eot') r.x.clT = turnKey(); else delete r.x.clT; delete r.x.clCtr; bandSync(r.x); G.seq++; say(X, String(own.name).split(' // ')[0] + ' becomes a copy of ' + cn(t) + (n.dur === 'eot' ? ' until end of turn' : '')); X.did = true; }
      mention(X, l.map(r => r.uid));
    },
    async tok(X, n) {
      const k = Math.max(0, Math.min(500, num(X, n.n))); X.did = k > 0; if (!k) { mention(X, []); return; }
      const r = await eng1(X, { ...n.st, n: String(k), who: { w: 'list', list: [X.by] }, xq: undefined, xa: undefined, each: undefined }, { p: X.by, x: X.x }), us = r.out.last && r.out.last.uids ? r.out.last.uids : [];
      if (n.att) { const h = bfOf(await objs(X, n.att, { z: 'battlefield' }))[0]; if (h) us.forEach(u => { const q = ref(u); if (q) q.x.att = h.uid; }); }
      X.tags.created = us.slice(); X.n = us.length; mention(X, us);
    },
    async copytok(X, n) {
      const l = await objs(X, n.o, { z: 'battlefield', want: 'high' }), k = Math.max(0, Math.min(200, num(X, n.n))); let us = [];
      for (const r of l) { const c0 = onBF(r) ? bandCardNow(r.x, 'copy') : r.x.card, card = exCard(X, c0, n.ex, null); card.type = rx('^Token ').test(card.type || '') ? card.type : 'Token ' + (card.type || ''); card.id = 'tokcopy-' + strHash(JSON.stringify([c0.id, card.type, card.text, card.pt, card.name])); const m = makeTok(X.by, card, k, !!n.tap); if (n.ex && n.ex.ctr) m.forEach(t => n.ex.ctr.forEach(q => putCounters(t, X.by, q.kind, num(X, q.n), X.by))); if (n.atk && X.by === G.active) { const s = ref(X.src), d = s && s.x.atkP != null ? s.x.atkP : opponentsOf(X.by).filter(alive)[0]; if (d != null) m.forEach(t => joinAttack(t, d, s && { x: s.x, p: s.p })); } us.push(...m.map(t => t.uid)); say(X, nm(X.by) + ' creates ' + (k === 1 ? 'a token copy' : k + ' token copies') + ' of ' + cn(r)); }
      X.tags.created = us; X.n = us.length; X.did = us.length > 0; mention(X, us);
    },
    async row(X, n) { if (X.roll >= n.lo && X.roll <= n.hi) await doit(X, n.s); },

    // casting: at once ("you may cast it without paying its mana cost"), or a permission that lasts ("you may play those cards this turn")
    async cast(X, n, may) {
      const p = X.by; let l;
      if (X.copyOf && X.copyOf.length && (n.o.q === 'it' || n.o.q === 'those' || (n.o.q === 'tag' && n.o.tag === 'copy') || n.o.q === 'pick')) {
        const cs = X.copyOf.map(ref).filter(Boolean); X.copyOf = []; X.did = false;
        for (const r of cs) { if (may && !(await ask.yes(X, p, 'cast a copy of ' + cn(r) + (n.free ? ' without paying its mana cost' : '') + '?', true))) continue; if (typeIs(String(r.x.card.type || '').split(' // ')[0], 'land')) continue; const y = inst(r.x.card, p, false); y.copy = true; y.casting = true; G.players[p].z.hand.push(y); G.seq++; try { await playCard(findInst(y.uid), { ...(n.free ? { alt: '{0}', free: true } : { alt: String(y.card.mana || '').split(' // ')[0] || '{0}' }), now: true }); } finally { delete y.casting; const g = findInst(y.uid); if (g && g.zone === 'hand') G.players[p].z.hand.splice(G.players[p].z.hand.indexOf(y), 1); else if (g) { y.token = true; y.castFrom = 'copy'; X.did = true; tag(X, 'cast', [y.uid]); } } }
        return;
      }
      const o = n.o.q === 'choose' || n.o.q === 'pick' ? n.o : null, all = o ? (o.q === 'pick' ? refsOf(X, o.from).filter(r => !o.f || fit(X, o.f, { ...r, past: 1 })) : pool(X, o.f, 'hand')) : refsOf(X, n.o), castable = r => n.land || !typeIs(String(r.x.card.type || '').split(' // ')[0], 'land'); l = all.filter(r => r.zone !== 'battlefield' && r.zone !== 'stack' && !(r.x.token) && castable(r));
      if (n.dur) {                                             // a permission
        for (const r of l) { r.x.mp = { p, k: turnKey(), ...(n.dur === 'next' || n.dur === 'nextEnd' ? { next: 1 } : {}), ...(n.dur === 'exiled' || n.dur === 'ever' ? { keep: 1 } : {}), ...(n.dur === 'src' ? { keep: 1, w: X.src } : {}), ...(n.land ? {} : { cast: 1 }), ...(n.free ? { free: 1 } : {}), ...(n.ex ? { ex: 1 } : {}) }; if (r.zone === 'exile' && r.p !== p) holdExiled(r.x, p); if (r.zone === 'graveyard') r.x.mp.gy = 1; }
        X.granted = l.map(r => r.uid); X.did = l.length > 0; if (l.length) say(X, nm(p) + ' may ' + (n.land ? 'play ' : 'cast ') + (l.length > 4 ? 'those cards' : l.map(cn).join(', ')) + (n.free ? ' without paying the mana cost' : '')); return;
      }
      const hi = o ? num(X, o.hi) : l.length; X.did = false; let k = 0;
      while (l.length && k < hi) {
        const s = await ask.objs(X, p, l, may ? 0 : 1, 1, (n.land ? 'play' : 'cast') + ' which card' + (n.free ? ' without paying its mana cost' : '') + '?', 'high', limOK(X, limits(o && o.f))); if (!s.length) break;
        const r = s[0]; l = l.filter(q => q.uid !== r.uid); k++; const f0 = findInst(r.uid); if (!f0) continue; const z = f0.zone, own = f0.p;
        if (own !== p) { G.players[own].z[z].splice(f0.i, 1); G.players[p].z[z].unshift(f0.x); G.seq++; }
        const land = typeIs(String(f0.x.card.type || '').split(' // ')[0], 'land'), f = findInst(r.uid);
        if (land) { if (p === G.active) { moveInst(r.uid, p, 'battlefield'); G.players[p].landsPlayed = (G.players[p].landsPlayed || 0) + 1; } }
        else await playCard(f, { ...(n.free ? { alt: '{0}', free: true } : { alt: String(f.x.card.mana || '').split(' // ')[0] || '{0}' }), ...(n.ex ? { fb: true } : {}), now: true });
        const g = findInst(r.uid); if (g && g.zone === z) { if (own !== p) { G.players[p].z[z].splice(g.i, 1); G.players[own].z[z].push(g.x); } if (!may) break; if (human(p)) continue; } else { X.did = true; X.taken[r.uid] = 1; tag(X, 'cast', [r.uid]); mention(X, [r.uid]); }
      }
      X.n = (X.tags.cast || []).length;
    },
  };
  const usesIt = q => !!q && typeof q === 'object' && JSON.stringify(q).includes('"q":"it"');
  const uniqN = (l, hi) => (l.length > 60 ? [...new Map(l.map((r, i) => [r.x.card.name + '|' + (hi > 1 ? i % Math.min(hi, 4) : 0) + r.zone, r])).values()] : l);
  const show = async (X, l, w) => { if (!l.length || !(human(X.by) || human(X.me)) || (typeof window !== 'undefined' && window.__listTargets)) return; await pickCards(ttl(X, w + ':'), items(l), { max: 0 }); };
  const nameText = (X, t) => nameIt(String(t || ''), (X.c.src || { card: { name: X.c.name } }).card);
  const srcObj = X => { const f = findInst(X.src); return f ? f.x : X.c.src || { uid: -1, card: { id: 'ox', name: X.c.name } }; };
  const exCard = (X, c0, ex0, self) => {                        // "…except it's a 1/1 green Frog", "…except it isn't legendary", "…except it has haste"
    const ex = { ...(ex0 || {}), kw: (ex0 || {}).kw || [], ab: (ex0 || {}).ab || [] }, c = { ...c0 }; let ty = String(c.type || ''), tx = c.text || '';
    if (ex.noLeg) ty = ty.replace(rx('\\bLegendary '), '');
    if (ex.pt) c.pt = ex.pt; if (ex.name) c.name = ex.name === '~' ? X.c.name : ex.name;
    if (ex.types) { const cap = w => w[0].toUpperCase() + w.slice(1), T0 = ex.types.filter(q => q.k === 'type').map(q => cap(q.v)), S0 = ex.types.filter(q => q.k === 'sub').map(q => q.v), C0 = ex.types.filter(q => q.k === 'col').map(q => q.v); let [m, s] = ty.split(' — ');
      if (ex.add) { T0.forEach(t => { if (!new RegExp('\\b' + t + '\\b').test(m)) m += ' ' + t; }); s = [s, ...S0.filter(t => !new RegExp('\\b' + t + '\\b').test(s || ''))].filter(Boolean).join(' '); } else { if (T0.length) m = (rx('^Token ').test(m) ? 'Token ' : '') + (rx('\\bLegendary\\b').test(m) ? 'Legendary ' : '') + T0.join(' '); if (S0.length) s = S0.join(' '); }
      ty = m + (s ? ' — ' + s : ''); if (C0.length) { c.colSet = ex.add ? [...colorsOf(c0), ...C0].join('') : C0.join(''); } }
    const add = [...ex.kw.map(k => k[0].toUpperCase() + k.slice(1)), ...ex.ab]; if (ex.self && self) { const own = String((self.x.base || self.x.card).text || '').split('\n').find(l => rx('becomes? a copy|copy of').test(l)); if (own) add.push(own); }
    if (add.length) tx = [tx, ...add].filter(Boolean).join('\n'); c.type = ty; c.text = tx; c.id = 'oxc-' + strHash(JSON.stringify([c0.id, ty, tx, c.pt, c.name, c.colSet])); return c;
  };
  const afterEng = (X, prog, r, quiet) => {                    // what the engine's step spoke of last, and what it did
    const l = r.out.last, op = prog.steps[prog.steps.length - 1].op; if (r.out.dealt) { X.dealt = r.out.dealt; X.n = r.out.dealt; }
    if (l && !quiet) { if (l.k === 'player') X.thatP = l.p; else if (l.uids || l.uid != null) { const us = l.uids || [l.uid]; mention(X, us); if (l.p != null) X.thatP = l.p === X.me ? X.thatP : l.p; if (op === 'token' || op === 'copytok') { X.tags.created = us.slice(); X.n = us.length; } } }
    if (['draw', 'mill', 'discard', 'life'].includes(op) && prog.steps[0].n != null) { const v = amt(prog.steps[0].n, { x: X.x }); X.n = v; }
    if (r.way.length && op === 'mill') { X.pile = r.way.map(e => e.uid); X.taken = {}; mention(X, X.pile); X.n = X.pile.length; }
    if (r.way.length && op === 'discard') { mention(X, r.way.map(e => e.uid)); X.n = r.way.length; }
    X.did = r.out.gate !== undefined ? !!r.out.gate : true;
  };
  /* could this be done at all (asked before "you may …") */
  const canDo = (X, n) => {
    if (!n) return true; const pl = G.players[X.by];
    if (n.a === 'as') return canDo(X, n.s); if (n.a === 'seq') return canDo(X, n.l[0]);
    if (n.a === 'pay') { if (n.life != null) return pl.life >= num(X, n.life); if (n.any) return true; if (n.mana) { const e = (n.mana.match(rx('\\{E\\}', 'g')) || []).length; if (e) return (pl.energy || 0) >= e; const t = n.each ? num(X, { q: 'count', o: toAll(n.each) }) : n.mul ? num(X, n.mul) : 1; return !!planPayment(X.by, parseCost(n.mana.replace(rx('\\{X\\}', 'g'), '{' + X.x + '}').repeat(Math.max(0, t)) || '{0}')); } if (n.gen != null) return !!planPayment(X.by, parseCost('{' + num(X, n.gen) + '}')); return true; }
    if (['sac', 'discard', 'exile', 'move', 'ctrOff', 'engO', 'reveal', 'chooseO'].includes(n.a) && n.o && (n.o.q === 'choose' || n.o.q === 'pick')) { const z = n.a === 'sac' || n.a === 'engO' || n.a === 'ctrOff' ? 'battlefield' : 'hand', l = n.o.q === 'pick' ? refsOf(X, n.o.from) : pool(X, n.o.f, z), m = n.a === 'sac' ? l.filter(r => r.p === X.by) : l; return m.filter(r => !(n.o.other && r.uid === X.src)).length >= Math.max(1, Math.min(90, num(X, n.o.lo))); }
    if (n.a === 'sac') return refsOf(X, n.o).some(r => onBF(r) && r.p === X.by);
    return true;
  };
  const harm = n => !n ? 0 : n.a === 'sac' || n.a === 'discard' || (n.a === 'pay') || (n.a === 'life' && n.sg < 0) ? 1 : n.a === 'seq' ? harm(n.l[0]) : n.a === 'as' ? harm(n.s) : 0;
  const botMay = (X, n) => { if (!harm(n.s)) return true; return !!n.then || n.s.a === 'seq'; };

  const doit = async (X, n) => {
    if (!n || X.stop) return; if (++X.steps > 4000) throw new Error('OX: too many steps');
    if (n.np && G.noPrev !== turnKey()) { const was = G.noPrev; G.noPrev = turnKey(); try { await doit(X, { ...n, np: 0 }); } finally { if (was === undefined) delete G.noPrev; else G.noPrev = was; } return; }
    const f = A[n.a]; if (!f) { say(X, 'cannot carry out "' + n.a + '"'); X.did = false; return; }
    await f(X, n); if (n.a !== 'seq' && n.a !== 'by') { BATCH = newBatch(); }
  };
  const exec = async (st, prog, c) => {
    const X = newX(c, prog); X.steps = 0; X.reps = 0;
    { const R = G.oxRes && G.oxRes.k === turnKey() ? G.oxRes : (G.oxRes = { k: turnKey(), m: {} }), k = X.src + ':' + strHash(st.text || ''); X.nth = R.m[k] = (R.m[k] || 0) + 1; } let lim = 100;
    for (;;) { X.again = 0; for (const n of st.l) { await doit(X, n); if (X.stop) break; } if (!X.again || --lim <= 0) break; let k = X.again; if (X.againAny) { if (!(await ask.yes(X, X.by, 'repeat the process?', X.reps < 3))) break; } X.reps++; if (st.rep != null && X.reps >= st.rep) break; if (k > 1 && st.rep == null) { st = { ...st, rep: k }; } }
    if (c.oxOut) { c.oxOut.X = X; }
  };
