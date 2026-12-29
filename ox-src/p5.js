
  /* ====================== Carrying it out ======================
     X is what the effect has spoken of so far: c = what the engine knows (controller, source, targets, X), by = who is acting,
     thatP = "that player", it / those = "it", "those cards"; hist = everything named, newest last; tags = "the exiled card",
     "the revealed cards"; pile = cards looked at or revealed together ("the rest"); n = "that many". */
  const slimC = c => ({ id: c.id, name: c.name, mana: c.mana || '', cmc: c.cmc || 0, col: c.col, ci: c.ci, colSet: c.colSet, type: c.type || '', text: c.text || '', pt: c.pt || '', loy: c.loy || '', img: c.img || '', sm: c.sm || '', back: '' });
  const snapOf = f => { const b = f.zone === 'battlefield', v = b && isCreature(f.x) ? pt(f.x, f.p) : [parseInt(f.x.card.pt, 10) || 0, parseInt(String(f.x.card.pt || '').split('/')[1], 10) || 0]; return { p: f.p, o: f.x.owner, z: f.zone, pw: v[0], th: v[1], mv: cmcOf(f.x), ctr: { ...(f.x.counters || {}) }, cd: slimC(f.x.card), tok: !!f.x.token, cr: b ? isCreature(f.x) : typeIs(String(f.x.card.type || '').split(' // ')[0], 'creature'), ty: b ? typeOf(f.x) : f.x.card.type, atk: f.x.atkP, tap: !!f.x.tapped, cmdr: !!f.x.cmdr, kw: b ? [...kws(f.x, f.p)] : [] }; };
  const newX = (c, prog) => {
    const X = { c, T: prog.T, me: c.p, by: c.p, thatP: null, it: [], those: [], hist: [], snap: {}, tags: {}, pile: [], taken: {}, n: 0, did: true, x: +c.x || 0, flips: [], roll: 0, dealt: 0, excess: 0, lost: 0, gained: 0, rem: 0, col: null, typ: null, nam: null, num: 0, opt: null, votes: {}, again: 0, src: c.src ? c.src.uid : c.srcUid != null ? c.srcUid : -1 };
    if (c.oxf) { for (const k of ['thatP', 'it', 'those', 'hist', 'snap', 'tags', 'pile', 'taken', 'n', 'x', 'col', 'typ', 'nam', 'num', 'opt', 'dealt', 'excess', 'lost', 'gained', 'rem', 'roll', 'by']) if (c.oxf[k] !== undefined) X[k] = JSON.parse(JSON.stringify(c.oxf[k])); }
    if (c.hitP != null) X.thatP = c.hitP;
    if (c.lk && c.lk.uid != null) { const f = findInst(c.lk.uid); if (f) { const s = snapOf(f); s.p = c.lk.p != null ? c.lk.p : s.p; if (c.lk.pt) { s.pw = c.lk.pt[0]; s.th = c.lk.pt[1]; } if (f.x.lkCtr) s.ctr = { ...f.x.lkCtr }; if (f.x.lkKw) s.kw = [...f.x.lkKw]; s.z = 'battlefield'; X.snap[c.lk.uid] = s; } mention(X, [c.lk.uid]); }
    { const s = c.src && c.src.oxSac; if (Array.isArray(s) && s.length) { for (const e of s) if (e && e.s) X.snap[e.u] = e.s; X.tags.sacrificed = s.map(e => e.u); if (c.it == null && !c.lk) X.those = s.map(e => e.u); } }
    if (c.spell != null) mention(X, [c.spell]);
    if (Array.isArray(c.disc) && c.disc.length) mention(X, c.disc.map(q => (q && q.uid != null ? q.uid : q)));
    if (c.it != null) mention(X, [c.it]);
    return X;
  };
  const save = X => { const o = {}; for (const k of ['thatP', 'it', 'those', 'hist', 'snap', 'tags', 'pile', 'taken', 'n', 'x', 'col', 'typ', 'nam', 'num', 'opt', 'dealt', 'excess', 'lost', 'gained', 'rem', 'roll', 'by']) o[k] = X[k]; return JSON.parse(JSON.stringify(o)); };
  const note = (X, u) => { const f = findInst(u); if (!f) return; const o = X.snap[u]; if (!o || o.z === f.zone || f.zone === 'battlefield') X.snap[u] = snapOf(f); };
  const mention = (X, us, isSelf) => { us = us.filter(u => u != null && u >= 0); us.forEach(u => note(X, u)); X.it = us.slice(0, 1).length && us.length === 1 ? us.slice() : us.slice(); if (!isSelf) { X.those = us.slice(); X.hist.push(us.slice()); if (X.hist.length > 40) X.hist.shift(); } };
  const tag = (X, k, us) => { X.tags[k] = [...new Set([...(X.tags[k] || []), ...us])]; };
  const say = (X, m) => log((X.c.name || 'Effect') + ': ' + m, 't');
  const nm = p => G.players[p].name, alive = p => !!G.players[p] && !G.players[p].lost;
  const human = p => { const pl = G.players[p]; return !!pl && !pl.bot && canControl(p); };
  const ref = u => { const f = findInst(u); return f ? { uid: u, x: f.x, p: f.p, zone: f.zone } : null; };
  const onBF = r => !!r && r.zone === 'battlefield';
  const cn = r => (r.x.faceDown ? 'a face-down card' : String(r.x.card.name).split(' // ')[0]);
  const cardTy = (X, r) => (r.zone === 'battlefield' ? (r.x.faceDown ? 'Creature' : typeOf(r.x)) : X && X.snap[r.uid] && X.snap[r.uid].z === 'battlefield' && r.zone !== 'stack' && r.past ? X.snap[r.uid].ty : String(r.x.card.type || '').split(' // ')[0]);

  /* who */
  const inOrder = l => { const n = G.players.length, a = G.active || 0; return l.slice().sort((x, y) => ((x - a + n) % n) - ((y - a + n) % n)); };
  const seatsOf = (X, p) => {
    let l = [];
    const all = G.players.map((_, i) => i).filter(alive), firstRef = o => { const u = o[0]; return u; };
    switch (p.p) {
      case 'you': l = [X.me]; break;
      case 'by': l = [X.by]; break;
      case 'that': l = X.thatP != null ? [X.thatP] : X.hist.length ? [ctrlOf(X, X.it[0] != null ? X.it[0] : X.those[0])] : []; break;
      case 'those': l = X.seats && X.seats.length ? X.seats.slice() : X.thatP != null ? [X.thatP] : []; break;
      case 'last': l = [X.lastLib != null ? X.lastLib : X.by]; break;
      case 'all': l = inOrder(all); break;
      case 'opps': l = inOrder(opponentsOf(X.me).filter(alive)); break;
      case 'others': l = inOrder(all.filter(i => i !== (X.by === X.me || X.thatP == null ? X.me : X.thatP))); break;
      case 'oppsBut': l = inOrder(opponentsOf(X.me).filter(i => alive(i) && i !== X.thatP)); break;
      case 'active': l = [G.active]; break;
      case 'def': { const s = ref(X.src), a = s && s.x.atkP != null ? s.x.atkP : X.c.hitP != null ? X.c.hitP : X.it.length && ref(X.it[0]) && ref(X.it[0]).x.atkP; l = a != null ? [a] : opponentsOf(X.me).filter(alive).slice(0, 1); break; }
      case 'chosen': { const s = ref(X.src); l = X.chosenP != null ? [X.chosenP] : s && s.x.chosenP != null ? [s.x.chosenP] : X.thatP != null ? [X.thatP] : []; break; }
      case 'ench': { const s = ref(X.src); l = s && s.x.attP != null ? [s.x.attP] : []; break; }
      case 'ctrl': { const u = X.it[0] != null ? X.it[0] : X.those[0]; l = [...new Set((X.it.length ? X.it : X.those).map(v => ctrlOf(X, v)))]; if (u == null && X.thatP != null) l = [X.thatP]; break; }
      case 'own': case 'ownx': l = [...new Set((X.it.length ? X.it : X.those).map(v => { const f = findInst(v); return f ? f.x.owner : X.snap[v] ? X.snap[v].o : null; }))]; break;
      case 'selfctrl': { const s = ref(X.src); l = [s ? s.p : X.me]; break; }
      case 'selfown': { const s = ref(X.src); l = [s ? s.x.owner : X.me]; break; }
      case 'hostctrl': { const h = refsOf(X, { q: 'host' })[0]; l = h ? [ctrlOf(X, h.uid)] : []; if (h) mention(X, [h.uid]); break; }
      case 'left': case 'right': { const n = G.players.length; for (let k = 1; k < n; k++) { const i = (X.by + (p.p === 'left' ? k : n - k)) % n; if (alive(i)) { l = [i]; break; } } break; }
      case 'ctrlO': l = [...new Set(refsOf(X, p.o).map(r => ctrlOf(X, r.uid)))]; break;
      case 'ownO': l = [...new Set(refsOf(X, p.o).map(r => r.x.owner))]; break;
      case 'didP': l = inOrder((X.didP || []).slice()); break; case 'didntP': l = inOrder((X.didntP || []).slice()); break;
      case 'monarch': l = G.monarch != null && alive(G.monarch) ? [G.monarch] : []; break;
      case 'list': l = [...new Set(p.list.flatMap(q => seatsOf(X, q)))]; break;
      case 'target': for (let i = 0; i < p.tn; i++) { const t = tgLive(X, p.ti + i); if (t && t.k === 'player') l.push(t.p); } break;
      case 'one': l = X.oneP && X.oneP[p.k0 || 'x'] != null ? [X.oneP[p.k0 || 'x']] : all.filter(i => !p.opp || i !== X.me).slice(0, 1); break;
    }
    l = l.filter(i => i != null && alive(i));
    if (p.if) l = l.filter(i => { const w = X.thatP; X.thatP = i; const r = cond(X, p.if); X.thatP = w; return r; });
    return l;
  };
  const ctrlOf = (X, u) => { const f = findInst(u); if (f && (f.zone === 'battlefield' || f.zone === 'stack')) return f.p; const s = X.snap[u]; return s ? s.p : f ? f.x.owner : null; };
  const tgLive = (X, i) => { const t = X.c.tg && X.c.tg[i]; return t && tgAlive(t, X.T[i], X.c.p, X.c.src) ? t : null; };
  const pickSeat = async (X, p) => {                          // "an opponent", "a player": the one acting names them
    const l = G.players.map((_, i) => i).filter(i => alive(i) && (!p.opp || i !== X.me)); if (!l.length) return null;
    let v = l[0];
    if (p.rand) v = l[Math.floor(Math.random() * l.length)];
    else if (l.length > 1) v = await ask.player(X, X.by, 'which ' + (p.opp ? 'opponent' : 'player') + '?', l);
    X.oneP = { ...(X.oneP || {}), x: v }; return v;
  };
  const resolveSeats = async (X, p) => { if (p.p === 'one') { const v = await pickSeat(X, p); return v == null ? [] : [v]; } if (p.p === 'list') { const out = []; for (const q of p.list) out.push(...await resolveSeats(X, q)); return [...new Set(out)]; } return seatsOf(X, p); };

  /* does this object fit these words */
  const statOf = (X, r, st) => {
    const s = X.snap[r.uid], here = findInst(r.uid);
    if (st === 'mv') return here && (here.zone !== 'graveyard' || !s) ? cmcOf(here.x) : s ? s.mv : cmcOf(r.x);
    if (st === 'loy') return (r.x.counters || {}).loyalty || 0;
    if (here && here.zone === 'battlefield') { const v = isCreature(here.x) ? pt(here.x, here.p) : [0, 0]; return st === 'pw' ? v[0] : v[1]; }
    if (s) return st === 'pw' ? s.pw : s.th;
    const v = String(r.x.card.pt || '').split('/'); return parseInt(v[st === 'pw' ? 0 : 1], 10) || 0;
  };
  const reqOK = (X, q, r) => {
    const x = r.x, ty = cardTy(X, r), bf = r.zone === 'battlefield', cols = x.faceDown ? new Set() : colorsOf(x.card), sn = X.snap[r.uid]; let v = false;
    if (q.k === 'type') v = typeIs(ty, q.v) || (q.v === 'creature' && bf && isCreature(x)); if (q.k === 'type' && q.v === 'creature' && bf && !isCreature(x)) v = false;
    if (q.k === 'sub') v = !x.faceDown && subAlts(q.v).some(a => isSub(x, a) || new RegExp('\\b' + a + '\\b', 'i').test(ty));
    if (q.k === 'col') v = cols.has(q.v);
    if (q.k === 'perm') v = bf || r.zone === 'stack' && q.src ? true : !typeIs(ty, 'instant') && !typeIs(ty, 'sorcery');
    if (q.k === 'spell') v = r.zone === 'stack' && !x.abil;
    if (q.k === 'card') v = true;
    if (q.k === 'adj') switch (q.v) {
      case 'attacking': v = x.atkP != null || (!bf && !!sn && sn.atk != null); break; case 'blocking': v = x.blk != null; break;
      case 'tapped': v = !!x.tapped; break; case 'untapped': v = !x.tapped; break;
      case 'legendary': case 'basic': case 'snow': v = typeIs(ty, q.v); break;
      case 'multicolored': v = cols.size > 1; break; case 'monocolored': v = cols.size === 1; break; case 'colorless': v = !cols.size; break; case 'colored': v = cols.size > 0; break;
      case 'historic': v = typeIs(ty, 'artifact') || typeIs(ty, 'legendary') || rx('\\bSaga\\b').test(ty); break;
      case 'token': v = !!x.token || (!!sn && sn.tok); break; case 'commander': v = !!x.cmdr; break;
      case 'permanent': v = bf || (!typeIs(ty, 'instant') && !typeIs(ty, 'sorcery')); break;
      case 'face-down': v = !!x.faceDown; break; case 'face-up': v = !x.faceDown; break; case 'goaded': v = !!x.goad; break; case 'suspected': v = !!x.suspected; break; case 'saddled': v = x.saddledT === turnKey(); break; case 'prepared': v = !!x.prep; break;
      case 'unblocked': v = x.atkP != null && !!x.unbl; break; case 'blocked': v = x.atkP != null && G.players.some(pl => pl.z.battlefield.some(y => y.blk === x.uid || (y.blkX || []).includes(x.uid))); break;
      case 'equipped': case 'enchanted': v = G.players.some(pl => pl.z.battlefield.some(y => y.att === x.uid && rx(q.v === 'equipped' ? '\\bEquipment\\b' : '\\bAura\\b').test(typeOf(y)))); break;
      case 'modified': v = Object.values(x.counters || {}).some(k => k > 0) || G.players.some(pl => pl.z.battlefield.some(y => y.att === x.uid && rx('\\b(?:Aura|Equipment)\\b').test(typeOf(y)))); break;
      case 'outlaw': v = OUTLAW.some(o => isSub(x, o)); break; case 'party': v = ['Cleric', 'Rogue', 'Warrior', 'Wizard'].some(o => isSub(x, o)); break;
    }
    return q.not ? !v : !!v;
  };
  const headOK = (X, h, r) => h.alts.some(a => a.every(q => reqOK(X, q, r)));
  const OPS = { '==': (a, b) => a === b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b, '<': (a, b) => a < b, '>': (a, b) => a > b, odd: a => Math.abs(a % 2) === 1, even: a => a % 2 === 0 };
  const LTY = ['Creature', 'Artifact', 'Enchantment', 'Land', 'Planeswalker', 'Instant', 'Sorcery', 'Battle', 'Kindred'], BASICS = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'];
  const typesIn = ty => LTY.filter(t => new RegExp('\\b' + t + '\\b').test(ty)), subsIn = ty => String(ty).split(' // ')[0].split(' — ').slice(1).join(' ').split(' ').filter(Boolean);
  const shareOK = (X, of, r, o) => {
    if (of === 'color') { const a = colorsOf(r.x.card); return [...colorsOf(o.x.card)].some(q => a.has(q)); }
    if (of === 'name') return nameOf(r) === nameOf(o);
    if (of === 'mana value') return statOf(X, r, 'mv') === statOf(X, o, 'mv');
    if (of === 'creature type') return sharesType(r.x, o.x);
    if (of === 'land type') { const a = subsIn(cardTy(X, r)); return subsIn(cardTy(X, o)).some(q => a.includes(q)); }
    const a = typesIn(cardTy(X, r)); return typesIn(cardTy(X, o)).some(q => a.includes(q));
  };
  const nameOf = r => String(r.x.card.name).split(' // ')[0].toLowerCase();
  const modOK = (X, m, r) => {
    const x = r.x, sn = X.snap[r.uid]; let v = true;
    switch (m.m) {
      case 'ctrl': v = seatsOf(X, m.w).includes(r.zone === 'battlefield' || r.zone === 'stack' ? r.p : sn && sn.z === 'battlefield' ? sn.p : r.p); break;
      case 'own': v = seatsOf(X, m.w).includes(x.owner); break;
      case 'zone': v = String(m.z).split('|').includes(r.zone) && (!m.w || seatsOf(X, m.w).includes(r.p)); break;
      case 'way': v = (X.tags[m.v] || []).includes(r.uid); break;
      case 'held': v = heldBy(X).includes(r.uid); break;
      case 'cmp': { const n = m.op === 'odd' || m.op === 'even' ? 0 : num(X, m.n, r); v = n === null ? true : !(m.st !== 'mv' && r.zone === 'battlefield' && !isCreature(x)) && OPS[m.op](statOf(X, r, m.st), n); } break;
      case 'parity': v = OPS[m.odd ? 'odd' : 'even'](statOf(X, r, 'mv')); break;
      case 'nameOf': { const l = refsOf(X, m.o); v = l.some(o => nameOf(o) === nameOf(r) && !(m.not && o.uid === r.uid)); break; }
      case 'nameC': { const n = String(X.nam || (ref(X.src) && ref(X.src).x.chosenName) || '').toLowerCase(); v = !!n && nameOf(r) === n; break; }
      case 'name': { const n = m.v === '~' ? String((X.c.src || { card: { name: X.c.name } }).card.name).split(' // ')[0] : m.v; v = nameOf(r) === String(n).toLowerCase(); break; }
      case 'ctr': { const cs = r.zone === 'battlefield' || !sn ? x.counters || {} : sn.ctr, k = m.kind ? cs[m.kind] || 0 : Object.values(cs).reduce((a, b) => a + Math.max(0, b || 0), 0); v = k >= (typeof m.n === 'number' ? m.n : num(X, m.n)); break; }
      case 'kw': { const has = k => r.zone === 'battlefield' ? kws(x, r.p).has(k) || rx('(?:^|\\n|, )' + k + '\\b').test(textOf(x.card)) && !isPrintedKw(k) : (sn && sn.z === 'battlefield' && sn.kw.includes(k)) || kwHas(x.card, k); v = m.all ? m.ks.every(has) : m.ks.some(has); break; }
      case 'pip': v = new RegExp('\\{[^}]*' + m.v + '[^}]*\\}', 'i').test(String(x.card.mana || '')); break;
      case 'is': v = headOK(X, m.f, r); break;
      case 'filt': v = fit(X, m.f, r); break;
      case 'and': v = m.l.every(q => modOK(X, q, r)); break;
      case 'atk': v = x.atkP != null && seatsOf(X, m.w).includes(x.atkP); break;
      case 'blks': { const l = refsOf(X, m.o).map(o => o.uid); v = l.includes(x.blk) || (x.blkX || []).some(u => l.includes(u)); break; }
      case 'blkBy': { const l = refsOf(X, m.o); v = l.some(o => o.x.blk === x.uid || (o.x.blkX || []).includes(x.uid)); break; }
      case 'blkAny': { const l = refsOf(X, m.o); v = l.some(o => o.x.blk === x.uid || (o.x.blkX || []).includes(x.uid) || x.blk === o.uid || (x.blkX || []).includes(o.uid)); break; }
      case 'att': v = x.att != null && refsOf(X, m.o).some(o => o.uid === x.att); break;
      case 'share': v = refsOf(X, m.o).some(o => shareOK(X, m.of, r, o)); break;
      case 'colC': { const s = ref(X.src), k = X.col || (s && s.x.chosenCol); v = !!k && colorsOf(x.card).has(COLOR_WORD[k] || k); break; }
      case 'typC': { const s = ref(X.src), k = X.typ || (s && s.x.chosen); v = !!k && (subAlts(k).some(a => isSub(x, a)) || typeIs(cardTy(X, r), String(k).toLowerCase())); break; }
      case 'notO': v = !refsOf(X, m.o).some(o => o.uid === r.uid); break;
      case 'tgts': { const tg = (x.tg || (x.abil && x.abil.tg) || []).filter(Boolean); if (m.w) { const l = seatsOf(X, m.w); v = tg.some(t => t.k === 'player' && l.includes(t.p)); } else { const l = m.o.q === 'choose' || m.o.q === 'all' ? null : refsOf(X, m.o).map(o => o.uid); v = tg.some(t => { if (t.k === 'player') return false; if (l) return l.includes(t.uid); const o = ref(t.uid); return !!o && fit(X, m.o.f, o); }); } break; }
      case 'castT': { const w = seatsOf(X, m.w)[0]; v = (((G.casts || {}).by || {})[w] || []).some(q => (q && q.uid != null ? q.uid : q) === r.uid); break; }
      case 'fact': switch (m.f) {
        case 'hurt': v = x.hurtT === turnKey(); break; case 'dealt': v = x.dealtT === turnKey() || x.dmgDealtT === turnKey(); break; case 'inT': v = x.inT === turnKey(); break;
        case 'atkT': v = x.attackedT === turnKey() || !!x.attackedT; break; case 'pwOver': v = isCreature(x) && pt(x, r.p)[0] > pt(x, r.p)[1]; break;
        case 'gyT': v = x.gyT === turnKey(); break; case 'gyBfT': v = x.gyT === turnKey() && x.gyBf === 1; break;
        case 'noabil': v = !String(textOf(x.card) || '').trim(); break; case 'abil': v = !!String(textOf(x.card) || '').trim(); break; case 'manaab': v = manaAbilities(x.card).length > 0; break; case 'actab': v = abilitiesOf(x.card).length > 0; break;
        case 'basicType': v = BASICS.some(t => isSub(x, t)); break; case 'kicked': v = !!(x.kicked || x.wasKicked); break; case 'oneTg': v = (x.tg || []).filter(Boolean).length === 1; break;
        case 'suspected': v = !!x.suspected; break; case 'renowned': v = !!x.renowned; break; case 'monstrous': v = !!x.monstrous; break; case 'saddled': v = x.saddledT === turnKey(); break; case 'prepared': v = !!x.prep; break; case 'paired': v = x.pair != null; break; case 'solved': v = !!x.solved; break; default: v = false;
      } break;
    }
    return m.not ? !v : !!v;
  };
  const isPrintedKw = k => KEYWORDS.includes(k), kwHas = (card, k) => (KEYWORDS.includes(k) ? printedKeywords(card).has(k) : rx('(?:^|\\n|, )' + k + '\\b').test(String(card.text || '')));
  const CHOICE = ['best', 'total', 'diff', 'same', 'rand', 'choice'];
  const fit = (X, f, r) => (r.x.emblem ? false : headOK(X, f.h, r)) && f.mods.every(m => CHOICE.includes(m.m) || modOK(X, m, r));
  const heldBy = X => { const u = X.src, l = new Set(); const s = findInst(u); if (s) for (const v of [...(s.x.oxEx || []), ...(s.x.heldO || [])]) l.add(v); for (const v of X.tags.exiled || []) l.add(v); if (X.snap.held) for (const v of X.snap.held) l.add(v); return [...l].filter(v => { const f = findInst(v); return f && f.zone === 'exile'; }); };
  const everyone = z => z.includes('|') ? z.split('|').flatMap(everyone) : G.players.flatMap((pl, p) => (pl.z[z] || []).map(x => ({ uid: x.uid, x, p, zone: z })));
  const pool = (X, f, z0) => {                                 // everything the words fit, where the words say (or where the action looks)
    let z = f.z === 'card' ? z0 || 'hand' : f.z, l;
    if (z === 'way') { const m = f.mods.find(q => q.m === 'way'); l = (m && !m.not ? X.tags[m.v] || [] : Object.values(X.tags).flat()).map(ref).filter(Boolean).map(r => ({ ...r, past: 1 })); }
    else if (z === 'battlefield' && f.mods.some(q => q.m === 'way' && q.not)) l = everyone('battlefield');
    else l = everyone(z);
    if (z === 'stack') l = l.filter(r => !r.x.abil);
    if (f.zw) { const w = f.zw.p === 'ownx' ? null : seatsOf(X, f.zw); if (w) l = l.filter(r => w.includes(r.zone === 'exile' ? r.x.owner : r.p)); }
    else if (f.z === 'card' && ['hand', 'library', 'graveyard'].includes(z)) l = l.filter(r => r.p === X.by);
    l = l.filter(r => fit(X, f, r));
    for (const m of f.mods) if (m.m === 'best' && l.length) { const L = m.among ? pool(X, m.among) : l, vs = L.map(r => statOf(X, r, m.st)), b = m.min ? Math.min(...vs) : Math.max(...vs); l = l.filter(r => statOf(X, r, m.st) === b); }
    return l;
  };
  /* the objects a phrase means, when nobody has to choose */
  const ghost = (X, u) => { const s = X.snap[u]; return s && s.cd ? { uid: u, x: { uid: u, card: s.cd, counters: s.ctr, owner: s.o, token: s.tok, gone: 1 }, p: s.p, zone: 'gone', past: 1 } : null; };      // a token that has ceased to exist is still spoken of
  const refsOf = (X, o) => {
    const R = us => us.map(u => ref(u) || ghost(X, u)).filter(Boolean), src = X.src;
    switch (o.q) {
      case 'self': return R([src]);
      case 'it': return R(X.it.length ? X.it : X.those.length ? X.those : src >= 0 ? [src] : []);
      case 'each': return X.each != null ? R([X.each]) : R(X.it);
      case 'those': { let l = R(X.those.length > 0 ? X.those : X.it); if (o.f) { const t = l.filter(r => headOK(X, o.f.h, { ...r, past: 1 })); l = t.length || !l.length ? t : t; } return l; }
      case 'that': {
        if (o.ty === 'spell' && X.c.spell != null && !(X.it.length && (ref(X.it[0]) || {}).zone === 'stack')) { const s = ref(X.c.spell); if (s) return [s]; }
        const w = (o.ty || '').split(' ')[0], isT = r => { const sn = X.snap[r.uid]; if (['permanent', 'card', 'source', 'spell', 'ability', 'token', 'copy', 'commander', 'one'].includes(w)) return true; const ty = r.zone !== 'battlefield' && sn && sn.z === 'battlefield' ? sn.ty : cardTy(X, r); return typeIs(ty, w) || new RegExp('\\b' + w + '\\b', 'i').test(ty); };
        for (let i = X.hist.length - 1; i >= 0; i--) { const l = R(X.hist[i]).filter(isT); if (l.length) return l; }
        return R(X.it);
      }
      case 'host': { const s = ref(src), h = s ? (s.x.att != null ? s.x.att : s.zone !== 'battlefield' ? s.x.lkAtt : null) : null; return h != null ? R([h]) : []; }
      case 'target': { const l = [], b = o.ti + (o.per ? (X.seatI || 0) * o.tn : 0); for (let i = 0; i < o.tn; i++) { const t = tgLive(X, b + i); if (t && t.k !== 'player') l.push(t.uid); } return R(l); }
      case 'tag': { const s0 = o.tag === 'chosen' && !(X.tags.chosen || []).length ? ref(src) : null; const k = o.tag === 'exiled' ? heldBy(X) : s0 && Array.isArray(s0.x.oxCh) ? s0.x.oxCh : X.tags[o.tag] || []; const l = R(k); return l.length || o.tag === 'exiled' ? l : R(X.those); }
      case 'way': return R(X.tags[o.v] || []);
      case 'rest': if (X.piles) return R(X.piles.filter((_, k) => k !== (X.pileC || 0)).flat()).filter(r => !X.taken[r.uid]); return R(X.pile).filter(r => !X.taken[r.uid]);
      case 'pile0': return R(X.pile.length ? X.pile : X.those).filter(r => !X.taken[r.uid]);
      case 'pile': { const P = X.piles || [], i = X.pileC || 0; return R(o.c ? P[i] || [] : P.filter((_, k) => k !== i).flat()); }
      case 'tg0': { const t = (X.c.tg || []).find((t, i) => t && t.k !== 'player' && tgLive(X, i)); return t ? R([t.uid]) : []; }
      case 'top': { const out = []; for (const p of seatsOf(X, o.w)) { const lib = G.players[p].z.library, n = Math.max(0, num(X, o.n)); out.push(...(o.bottom ? lib.slice(-n || lib.length) : lib.slice(0, n)).map(x => x.uid)); } return R(out); }
      case 'list': { const seen = new Set(); return o.list.flatMap(q => refsOf(X, q)).filter(r => !seen.has(r.uid) && seen.add(r.uid)); }
      case 'all': { const l = pool(X, o.f, X.z0); return o.other ? l.filter(r => r.uid !== src && !(X.it.length && X.itOther && X.it.includes(r.uid))) : l; }
      case 'pick': if (o.all) { const b = refsOf(X, o.from); return o.f ? b.filter(r => fit(X, o.f, { ...r, past: 1 })) : b; } return refsOf(X, o.from);
      case 'choose': return pool(X, o.f, X.z0);
    }
    return [];
  };

  /* how many */
  const num = (X, q, r) => {
    if (typeof q === 'number') return q; if (!q) return 0; const N = v => num(X, v, r);
    switch (q.q) {
      case 'x': return X.x; case 'that': return X.n; case 'mul': return N(q.a) * q.k; case 'add': return N(q.a) + N(q.b); case 'sub': return Math.max(0, N(q.a) - N(q.b)); case 'neg': return -N(q.a); case 'times': return N(q.a) * N(q.b);
      case 'half': return q.up ? Math.ceil(N(q.a) / 2) : Math.floor(N(q.a) / 2);
      case 'stat': { const l = q.o.q === 'each' && r ? [r] : refsOf(X, q.o); if (q.o.q === 'target' && l.length && !X.hist.some(h => h.includes(l[0].uid))) mention(X, l.map(o => o.uid)); return l.length ? statOf(X, l[0], q.st) : 0; }
      case 'agg': { const v = refsOf(X, q.o).map(o => statOf(X, o, q.st)); return !v.length ? 0 : q.how === 'sum' ? v.reduce((a, b) => a + b, 0) : q.how === 'min' ? Math.min(...v) : Math.max(...v); }
      case 'ctrs': return refsOf(X, q.o).reduce((a, o) => { const cs = o.zone === 'battlefield' || !X.snap[o.uid] ? o.x.counters || {} : X.snap[o.uid].ctr; return a + (q.kind ? cs[q.kind] || 0 : Object.values(cs).reduce((s, v) => s + (v || 0), 0)); }, 0);
      case 'count': return refsOf(X, q.o).length;
      case 'colors': { const s = new Set(); refsOf(X, q.o).forEach(o => colorsOf(o.x.card).forEach(c => s.add(c))); return s.size; }
      case 'distinct': { const s = new Set(); refsOf(X, q.o).forEach(o => { const ty = cardTy(X, o); if (q.of === 'card types') typesIn(ty).forEach(t => s.add(t)); else if (q.of === 'creature types') (typeIs(ty, 'creature') ? subsIn(ty) : []).forEach(t => s.add(t)); else if (q.of === 'basic land types') BASICS.filter(t => isSub(o.x, t)).forEach(t => s.add(t)); else s.add(q.of === 'names' ? nameOf(o) : statOf(X, o, q.of === 'powers' ? 'pw' : 'mv')); }); return s.size; }
      case 'cards': return seatsOf(X, q.who).reduce((a, p) => a + G.players[p].z[q.z].length, 0);
      case 'life': { const p = seatsOf(X, q.who)[0]; return p == null ? 0 : G.players[p].life; }
      case 'lifeX': { const v = seatsOf(X, q.who).map(p => G.players[p].life); return v.length ? (q.hi ? Math.max(...v) : Math.min(...v)) : 0; }
      case 'handX': { const v = (q.opp ? opponentsOf(X.me).filter(alive) : G.players.map((_, i) => i).filter(alive)).map(p => G.players[p].z.hand.length); return q.sum ? v.reduce((a, b) => a + b, 0) : Math.max(0, ...v); }
      case 'npl': return seatsOf(X, q.who).length;
      case 'maxCtl': { const l = pool(X, q.f), by = {}; l.forEach(o => { by[o.p] = (by[o.p] || 0) + 1; }); return Math.max(0, ...Object.entries(by).filter(([p]) => !q.opp || +p !== X.me).map(([, v]) => v)); }
      case 'maxWay': { const by = {}; (X.tags[q.v] || []).forEach(u => { const p = X.snap[u] ? X.snap[u].o : 0; by[p] = (by[p] || 0) + 1; }); return Math.max(0, ...Object.values(by)); }
      case 'halfOf': { const n = X.poolN || 0; return q.up ? Math.ceil(n / 2) : Math.floor(n / 2); }
      case 'votes': return X.votes[q.w] || 0;
      case 'roll': return X.roll; case 'dealt': return X.dealt; case 'excess': return X.excess; case 'lost': return X.lost; case 'gained': return X.gained; case 'rem': return X.rem; case 'chosenN': return X.num || (ref(X.src) && +ref(X.src).x.chosenNum) || 0; case 'diff': return X.diff || 0; case 'prevd': return X.prevd || 0;
      case 'spent': return X.c.spent != null && !q.self ? X.c.spent : X.c.src && X.c.src.spent != null ? (typeof X.c.src.spent === 'number' ? X.c.src.spent : Object.values(X.c.src.spent).reduce((a, b) => a + (+b || 0), 0)) : X.c.spent || 0;
      case 'drawnT': { const p = seatsOf(X, q.who)[0]; return G.draws && G.draws.key === turnKey() ? G.draws.by[p] || 0 : 0; }
      case 'lostT': case 'gainT': return seatsOf(X, q.who).reduce((a, p) => { const pl = G.players[p], t = q.q === 'lostT' ? pl.lostT : pl.gainT; return a + (t && (t.k === turnKey() || t.key === turnKey()) ? t.n || 0 : 0); }, 0);
      case 'nth': return X.nth || 1;
      case 'plC': return seatsOf(X, q.who).reduce((a, p) => { const pl = G.players[p]; return a + (+(q.kind === 'experience' ? pl.exp : pl[q.kind]) || 0); }, 0);
      case 'dun': return seatsOf(X, q.who).reduce((a, p) => a + (G.players[p].dunDone || []).filter(d => !q.d || String(d).toLowerCase() === String(q.d).toLowerCase()).length, 0);
      case 'eng': return amountOf(q.t, X.me, X.c.src, lastFor(X)) || 0;
    }
    return 0;
  };
  const lastFor = X => { const u = X.it[0] != null ? X.it[0] : X.those[0]; if (u == null) return X.thatP != null ? { k: 'player', p: X.thatP } : null; const f = findInst(u), s = X.snap[u] || (f && snapOf(f)); if (!s) return null; const live = f && f.zone === 'battlefield' ? pt(f.x, f.p) : [s.pw, s.th]; return { k: f && f.zone === 'stack' ? 'spell' : f && f.zone !== 'battlefield' ? 'card' : 'perm', uid: u, uids: X.it.slice(), p: f && f.zone === 'battlefield' ? f.p : s.p, pw: live, mv: s.mv }; };

  /* is it true */
  const cond = (X, c) => {
    const inv = v => (c.not ? !v : !!v);
    switch (c.c) {
      case 'did': return X.did; case 'didnt': return !X.did;
      case 'flip': return X.flips.length ? c.win === X.flips[X.flips.length - 1] : X.did === c.win;
      case 'coins': return X.flips.length > 0 && X.flips.every(v => v === (c.w === 'heads'));
      case 'and': return c.l.every(q => cond(X, q)); case 'or': return c.l.some(q => cond(X, q));
      case 'is': { const l = refsOf(X, c.o); const past = c.o.q !== 'self'; return inv(l.length > 0 && (c.o.q === 'those' && l.length > 1 ? l.every(r => modOK(X, c.t, { ...r, past })) : l.some(r => modOK(X, c.t, { ...r, past })))); }
      case 'cmp': { const a = num(X, c.a), b = num(X, c.n); X.diff = Math.abs(a - b); return inv(OPS[c.op](a, b)); }
      case 'cmpP': { const v = p => (c.z === 'life' ? G.players[p].life : c.z === 'hand' ? G.players[p].z.hand.length : pool(X, c.f).filter(r => r.p === p).length), A = seatsOf(X, c.a.p === 'one' ? { p: 'opps' } : c.a), B = seatsOf(X, c.b.p === 'one' ? { p: 'opps' } : c.b); if (A.length && B.length) X.diff = Math.abs(v(A[0]) - v(B[0])); return inv(A.some(a => (c.b.p === 'opps' || c.b.p === 'others' ? B.filter(b => b !== a).every(b => OPS[c.op](v(a), v(b))) : B.some(b => b !== a && OPS[c.op](v(a), v(b)))))); }
      case 'ctl': { const P = seatsOf(X, c.p.p === 'one' ? { p: c.p.opp ? 'opps' : 'all' } : c.p), l = pool(X, c.f).filter(r => !(c.oth && r.uid === X.src)); return inv(P.some(p => OPS[c.op](l.filter(r => r.p === p).length, num(X, c.n)))); }
      case 'cnt': return inv(OPS[c.op](refsOf(X, c.o).length, num(X, c.n)));
      case 'ctr': { const l = refsOf(X, c.o); return inv(l.some(r => { const cs = r.zone === 'battlefield' || !X.snap[r.uid] ? r.x.counters || {} : X.snap[r.uid].ctr; return OPS[c.op](c.kind ? cs[c.kind] || 0 : Object.values(cs).reduce((a, b) => a + (b || 0), 0), num(X, c.n)); })); }
      case 'way': { const l = (X.tags[c.v] || []).map(ref).filter(Boolean); return inv(OPS[c.op](c.f ? l.filter(r => headOK(X, c.f.h, { ...r, past: 1 }) && c.f.mods.every(m => m.m === 'way' || CHOICE.includes(m.m) || modOK(X, m, { ...r, past: 1 }))).length : l.length || (X.did && ['gained', 'lost', 'dealt', 'removed', 'searched', 'paid'].includes(c.v) ? 1 : 0), num(X, c.n))); }
      case 'wayO': { const l = refsOf(X, c.o), t = X.tags[c.v] || []; return inv(l.some(r => t.includes(r.uid))); }
      case 'nth': return inv((X.nth || 1) === c.n);
      case 'init': return inv(G.initiative === X.me);
      case 'zoneAny': return inv([...(X.tags.exiled || []), ...X.those].some(u => { const f = findInst(u); return f && f.zone === c.z; }));
      case 'eng': return inv(condCheck(c.t, X.me, X.c.src, lastFor(X)));
    }
    return false;
  };

  /* ----- asking ----- every question goes through here, with the seat that answers it */
  const items = l => l.map(r => ({ uid: r.uid, card: r.x.faceDown ? { ...r.x.card, name: 'Face-down card', img: '', sm: '' } : r.x.card, note: r.zone === 'battlefield' ? nm(r.p) + (isCreature(r.x) ? ' ' + pt(r.x, r.p).join('/') : '') : r.zone === 'graveyard' ? nm(r.p) + "'s graveyard" : '' }));
  const worth = r => { const x = r.x; return r.zone === 'battlefield' ? (isCreature(x) ? Math.max(0, pt(x, r.p)[0]) * 1.5 + Math.max(0, pt(x, r.p)[1]) : 0) + cmcOf(x) + (x.token ? 0 : 1.5) + (x.cmdr ? 6 : 0) + (typeIs(typeOf(x), 'land') ? 2.5 : 0) : cmcOf(x) + (typeIs(x.card.type || '', 'land') ? 0.5 : 1); };
  const ttl = (X, s) => (X.c.name || 'Effect') + ': ' + s;
  const ask = {
    async yes(X, seat, txt, good) { if (human(seat)) return !!(await confirmBox(ttl(X, (G.players.length > 1 && G.players.filter(q => !q.bot).length > 1 ? nm(seat) + ', ' : '') + txt))); if (!G.players[seat].bot) { const r = await remote(X, seat, { k: 'yes', t: ttl(X, txt) }); if (r !== undefined) return !!r; } return good !== false; },
    async option(X, seat, txt, labels, bot) { if (labels.length < 2) return 0; if (human(seat)) { const i = await pickOption(ttl(X, txt), labels.map(esc), { must: true }); return i == null || i < 0 || i >= labels.length ? 0 : i; } if (!G.players[seat].bot) { const r = await remote(X, seat, { k: 'opt', t: ttl(X, txt), l: labels }); if (r !== undefined) return +r || 0; } return typeof bot === 'number' ? bot : 0; },
    async player(X, seat, txt, l) { if (l.length < 2) return l[0]; const i = await ask.option(X, seat, txt, l.map(p => nm(p) + ' (' + G.players[p].life + ' life)'), seat === X.me ? l.map((p, i) => [G.players[p].life, i]).sort((a, b) => a[0] - b[0])[0][1] : 0); return l[i]; },
    async number(X, seat, txt, lo, hi, bot) { if (hi <= lo) return lo; if (human(seat)) { const v = await askText(ttl(X, txt + ' (' + lo + ' to ' + hi + ')'), String(bot != null ? bot : hi)); const n = parseInt(v, 10); return isNaN(n) ? lo : Math.max(lo, Math.min(hi, n)); } if (!G.players[seat].bot) { const r = await remote(X, seat, { k: 'num', t: ttl(X, txt), lo, hi }); if (r !== undefined) return Math.max(lo, Math.min(hi, +r || 0)); } return bot != null ? Math.max(lo, Math.min(hi, bot)) : hi; },
    async text(X, seat, txt, def) { if (human(seat)) return String(await askText(ttl(X, txt), def) || def); if (!G.players[seat].bot) { const r = await remote(X, seat, { k: 'text', t: ttl(X, txt), d: def }); if (r !== undefined) return String(r || def); } return def; },
    // choose between lo and hi of these; want: 'low' = one it can spare, 'high' = the best, 'foe' = the best of somebody else's
    async objs(X, seat, l, lo, hi, txt, want, ok) {
      hi = Math.min(hi, l.length); lo = Math.min(lo, hi); if (!l.length || hi <= 0) return [];
      if (lo >= l.length && !ok) return l;
      const good = s => !ok || ok(s);
      if (human(seat) || !G.players[seat].bot) {
        for (let k = 0; k < 20; k++) {
          const w = txt + (lo === hi ? '' : lo ? ' (at least ' + lo + ')' : ' (you may choose none)');
          const us = human(seat) ? await pickCards(ttl(X, w), items(l), lo === hi ? { need: lo } : { max: hi }) : await remote(X, seat, { k: 'cards', t: ttl(X, w), us: l.map(r => r.uid), need: lo === hi ? lo : 0, max: hi });
          if (us === undefined) break;
          const s = l.filter(r => (us || []).includes(r.uid)); if (s.length >= lo && s.length <= hi && good(s)) return s;
          if (human(seat)) toast('That choice is not allowed: ' + txt, 2600);
          if (typeof window !== 'undefined' && window.__oxNoRetry) break;
        }
      }
      const v = r => (want === 'low' ? -worth(r) - (r.p !== seat ? 0 : 0) : want === 'foe' ? (r.p !== seat ? 100 : 0) + (r.p !== seat ? worth(r) : -worth(r)) : (r.zone === 'battlefield' && r.p !== seat ? -100 : 0) + worth(r));
      const s = l.slice().sort((a, b) => v(b) - v(a)), out = [], cap = want === 'low' ? lo : want === 'foe' ? Math.max(lo, Math.min(hi, s.filter(r => r.p !== seat).length)) : hi;
      for (const r of s) { if (out.length >= cap) break; if (good([...out, r])) out.push(r); }
      return out;
    },
  };
  const remote = async (X, seat, q) => (typeof oxRemoteAsk === 'function' ? oxRemoteAsk(seat, q) : undefined);
  const limits = f => { const t = f && f.mods.find(m => m.m === 'total'), d = f && f.mods.find(m => m.m === 'diff'), s = f && f.mods.find(m => m.m === 'same'); return t || d || s ? { t, d, s } : null; };
  const limOK = (X, L) => !L ? null : l => (!L.t || OPS[L.t.op](l.reduce((a, r) => a + statOf(X, r, L.t.st), 0), num(X, L.t.n)) || (L.t.op === '>=' && false)) && (!L.d || new Set(l.map(r => (L.d.of === 'name' ? nameOf(r) : L.d.of === 'type' ? subsIn(cardTy(X, r)).join(' ') : statOf(X, r, L.d.of)))).size === l.length) && (!L.s || l.length < 2 || l.every(r => shareOK(X, L.s.of === 'name' ? 'name' : 'creature type', r, l[0])));
  const words = o => (o.f && o.f.txt) || 'card';
  /* the objects a phrase means, asking whoever acts when there is a choice */
  const objs = async (X, o, opt = {}) => {
    const z0 = opt.z; X.z0 = z0; if (o.q === 'pile' && X.piles && X.pileC == null) await A.pickPile(X);
    if (o.q === 'list') { const out = []; for (const q of o.list) out.push(...await objs(X, q, opt)); return out.filter((r, i) => out.findIndex(t => t.uid === r.uid) === i); }
    if (o.q === 'pick' && !o.all) {
      let l = refsOf(X, o.from).filter(r => !X.taken[r.uid]); if (o.f) l = l.filter(r => fit(X, o.f, { ...r, past: 1 }));
      if (o.butOne) { const keep = await ask.objs(X, X.by, l, 1, 1, 'choose the one to leave', 'high'); return l.filter(r => !keep.includes(r)); }
      const lo = num(X, o.lo), hi = num(X, o.hi); if (o.rand) return shuffle(l.slice()).slice(0, hi);
      return ask.objs(X, X.by, l, lo, hi, (opt.verb || 'choose') + ' ' + (hi > 90 ? 'any number of ' : lo === hi ? hi + ' ' : 'up to ' + hi + ' ') + (o.f ? words(o) : 'of these cards'), opt.want || 'high', limOK(X, limits(o.f)));
    }
    if (o.q === 'choose') {
      for (const m of o.f.mods) if ((m.m === 'colC' || m.m === 'typC') && m.ask) await doit(X, { a: 'choose', w: m.m === 'colC' ? 'color' : 'ctype' });
      let l = pool(X, o.f, z0); if (o.other) l = l.filter(r => r.uid !== X.src && !X.itOther); if (opt.mine) l = l.filter(r => r.p === X.by); if (opt.only) l = l.filter(opt.only);
      X.poolN = l.length; X.poolU = l.map(r => r.uid); const lo = num(X, o.lo), hi = num(X, o.hi);
      if (o.rand || o.f.mods.some(m => m.m === 'rand')) return shuffle(l.slice()).slice(0, hi);
      return ask.objs(X, X.by, l, lo, hi, (opt.verb || 'choose') + ' ' + (hi > 90 ? 'any number: ' : lo === hi ? (hi === 1 ? '' : hi + ': ') : 'up to ' + hi + ': ') + words(o), opt.want || 'high', limOK(X, limits(o.f)));
    }
    let l = refsOf(X, o); if (opt.mine && o.q === 'all') l = l.filter(r => r.p === X.by); return l;
  };
