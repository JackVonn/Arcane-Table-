
  /* ----- a card in a graveyard that may be cast from there ----- */
  EXP.gyMay = (x, p) => mayPlay(x, p) && (!!x.mp.keep || !!x.mp.next || x.mp.k === turnKey()) && (!typeIs(String(x.card.type || '').split(' // ')[0], 'land') || !x.mp.cast);
  EXP.gyMayLabel = (x, mc) => (typeIs(String(x.card.type || '').split(' // ')[0], 'land') ? '▶ Play this land from your graveyard' : 'Cast from your graveyard: ' + (x.mp.free ? 'without paying its mana cost' : mc)) + (x.mp.keep ? '' : x.mp.next ? ' (until the end of your next turn)' : ' (until end of turn)');
  EXP.gyMayPlay = async f => {
    const mp = f.x.mp, c = f.x.card, land = typeIs(String(c.type || '').split(' // ')[0], 'land'), mana = String(c.mana || '').split(' // ')[0];
    if (land) { if (f.p !== G.active || (G.players[f.p].landsPlayed || 0) >= landLimit(f.p)) return toast("You can't play a land now.", 2600); G.players[f.p].landsPlayed = (G.players[f.p].landsPlayed || 0) + 1; delete f.x.mp; moveInst(f.x.uid, f.p, 'battlefield'); return render(); }
    return playCard(f, { ...(mp.free ? { alt: '{0}', free: true } : { alt: mp.any ? anyManaCost(mana, mp.any) : mana || '{0}' }), kw: 'from the graveyard', ...(mp.ex ? { fb: true } : {}) });
  };

  /* ----- what happened this turn: "spells you've cast this turn", "creatures that died this turn" ----- */
  const r1List = (o, k) => (o && o[k] && o[k].k === turnKey() && Array.isArray(o[k].list) ? o[k].list : []);
  const r1Hist = (kind, p) => (kind === 'cast' ? r1List(G.players[p], 'castL')
    : kind === 'enter' ? r1List(G.players[p], 'entL') : kind === 'disc' ? r1List(G.players[p], 'discL') : kind === 'died' ? r1List(G, 'diedL') : kind === 'diedOwn' ? r1List(G, 'diedL').filter(e => e.o === p) : []);
  const r1Fits = (X, f, e) => !f || headOK(X, f.h, { uid: -99, zone: 'card', p: X.me, past: 1, x: { uid: -99, counters: {}, token: !!e.tok, card: { name: e.nm || '', type: e.ty || '', text: '', mana: '', col: e.col || '', cmc: 0 } } });
  EXP.r1Count = (X, q) => { if (q.kind === 'div') return Math.floor(num(X, q.a) / q.by);
    const ps = q.who ? seatsOf(X, q.who) : [null]; let n = 0;
    if (q.kind === 'atkd') return ps.reduce((a, p) => a + new Set(r1List(G.players[p], 'atkL').filter(i => i !== p)).size, 0);
    if (q.kind === 'put') return ps.reduce((a, p) => a + r1List(G.players[p], 'putL').filter(e => e.p === p).reduce((b, e) => b + e.n, 0), 0);
    if (q.kind === 'hand0') return ps.reduce((a, p) => a + (G.players[p].hand0 && G.players[p].hand0.k === turnKey() ? G.players[p].hand0.n : 99), 0);
    if (q.kind === 'gyBf') return G.gyN && G.gyN.k === turnKey() ? G.gyN.n : 0;
    if (q.kind === 'hurt') return ps.filter(p => r1List(G.players[p], 'dmgL').some(e => !q.combat || e.cmb)).length;
    if (q.kind === 'castTypes') { const t = new Set(); for (const p of ps) for (const e of r1Hist('cast', p)) for (const w of ['Artifact', 'Battle', 'Creature', 'Enchantment', 'Instant', 'Kindred', 'Land', 'Planeswalker', 'Sorcery']) if (new RegExp('\\b' + w + '\\b').test(e.ty)) t.add(w); return t.size; }
    if (q.kind === 'cols') { const t = new Set(); for (const p of ps) { for (const e of r1Hist('cast', p)) for (const c of e.col) t.add(c); for (const x of G.players[p].z.battlefield) if (!x.emblem && !x.faceDown) for (const c of colorsOf(x.card)) t.add(c); } return t.size; }
    const other = e => !(q.other && X.c.src && e.uid === (X.c.src.abil ? X.c.srcUid : X.c.src.uid));
    if (q.kind === 'castMv') { const l = ps.flatMap(p => r1Hist('cast', p)).filter(e => other(e) && r1Fits(X, q.f, e)).map(e => e.mv || 0); return q.max ? Math.max(0, ...l) : l.reduce((a, b) => a + b, 0); }
    for (const p of ps) n += r1Hist(q.kind, p).filter(e => other(e) && r1Fits(X, q.f, e)).length;
    return n;
  };

  A.r1base = async (X, n) => { for (const r of bfOf(refsOf(X, n.o))) { const v = Math.max(0, num(X, n.pw)), th = String(r.x.card.pt || '0/0').split('/')[1] || '0'; await eng1(X, { op: 'become', d: { pt: v + '/' + th }, kw: [], abil: [], ask: '', eot: true, all: setOf([r]) }); } };
  A.r1hush = async X => { (G.silenced = G.silenced || []).push({ t: turnKey(), p: X.by, name: X.c.name }); say(X, nm(X.by) + " can't cast spells for the rest of the turn"); };
  EXP.rd = { QTY, FILT, COND, PP, NP, SEQ };      // for looking at one reader at a time

  /* ----- "those creatures can't attack you …" said by a spell or ability: you = its controller, whoever controls the creature ----- */
  EXP.r1ban = (X, l, d) => { for (const r of l) r.x.oxNA = [...(r.x.oxNA || []), { to: X.me, d: d && typeof d === 'object' ? { ctr: d.ctr } : d || 'eot', k: turnKey() }]; G.seq++; say(X, l.map(cn).join(', ') + " can't attack " + nm(X.me) + (d && d.ctr ? ' while ' + (l.length > 1 ? 'they have' : 'it has') + ' a ' + d.ctr + ' counter' : d === 'next' ? ' until ' + nm(X.me) + "'s next turn" : d === 'ever' ? '' : ' this turn')); };
  EXP.bans = x => x.oxNA.filter(e => (e.d === 'eot' ? e.k === turnKey() : e.d && e.d.ctr ? ((x.counters || {})[e.d.ctr] || 0) > 0 : true)).map(e => ({ k: 'noAttack', you: 1, y: x, q: e.to }));
  EXP.turnStart = () => { for (const pl of G.players) for (const x of pl.z.battlefield) if (x.oxNA) { x.oxNA = x.oxNA.filter(e => !(e.d === 'next' && e.to === G.active) && !(e.d === 'eot' && e.k !== turnKey())); if (!x.oxNA.length) delete x.oxNA; } for (const pl of G.players) if (pl.oxK) { pl.oxK = pl.oxK.filter(e => (e.d === 'next' ? e.p !== G.active : e.k === turnKey())); if (!pl.oxK.length) delete pl.oxK; } G.seq++; };
  // what a spell was given while it was still on the stack, now that it has become a permanent
  EXP.entered = (x, from) => { const l = x.oxEnt; delete x.oxEnt; if (from !== 'stack') return; for (const e of l) { if (e.k !== turnKey()) continue; if (e.m[0] || e.m[1]) x.bonP = [(x.bonP ? x.bonP[0] : 0) + e.m[0], (x.bonP ? x.bonP[1] : 0) + e.m[1]]; if (e.kw.length) x.kwP = [...new Set([...(x.kwP || []), ...e.kw])]; if (e.ab.length) x.abP = [...(x.abP || []), ...e.ab]; } };
  EXP.plShield = (i, me) => G.players[i].oxK.some(e => (e.d === 'next' || e.k === turnKey()) && (e.kw.includes('shroud') || (e.kw.includes('hexproof') && me !== i)));
  // what is attached to a permanent (asked as it leaves), and what a token was
  EXP.attOn = uid => { const l = []; for (const pl of G.players) for (const y of pl.z.battlefield) if (y.att === uid) { const t = typeOf(y); l.push({ u: y.uid, a: rx('\\bAura\\b').test(t) ? 1 : 0, e: rx('\\bEquipment\\b').test(t) ? 1 : 0 }); } return l; };
  EXP.tokSnap = (x, p) => ({ p, o: x.owner, z: 'battlefield', pw: Array.isArray(x.lkPT) ? x.lkPT[0] : 0, th: Array.isArray(x.lkPT) ? x.lkPT[1] : 0, mv: cmcOf(x), ctr: { ...(x.lkCtr || {}) }, cd: slimC(x.card), tok: true, cr: Array.isArray(x.lkPT), ty: String(x.card.type || ''), kw: [...(x.lkKw || [])] });
  EXP.tokSnapClean = s => { const S = (v, n) => String(v == null ? '' : v).slice(0, n), N = v => +v || 0, cd = s.cd && typeof s.cd === 'object' ? s.cd : {}; return { p: N(s.p), o: N(s.o), z: 'battlefield', pw: N(s.pw), th: N(s.th), mv: N(s.mv), ctr: Object.fromEntries(Object.entries(s.ctr && typeof s.ctr === 'object' ? s.ctr : {}).slice(0, 40).map(([k, v]) => [S(k, 40), N(v)])), cd: slimC({ ...cd, id: S(cd.id, 80), name: S(cd.name, 200), mana: S(cd.mana, 80), cmc: N(cd.cmc), type: S(cd.type, 200), text: S(cd.text, 3000), pt: S(cd.pt, 20), loy: S(cd.loy, 10), img: S(cd.img, 400), sm: S(cd.sm, 400) }), tok: true, cr: !!s.cr, ty: S(s.ty, 200), kw: (Array.isArray(s.kw) ? s.kw : []).slice(0, 40).map(k => S(k, 80)) }; };
  // "…, draw that many cards, then discard that many cards": the number the event had, unless the effect itself names an amount first ("discard any number of cards, then draw that many")
  EXP.nText = (t, n) => { const i = String(t).search(rx('\\bthat (?:many|much)\\b')); if (i < 0) return t; const pre = t.slice(0, i); if (rx('\\b(?:any number|up to|X|half|twice|times|roll|pay|equal to|(?:discards?|sacrifices?|exiles?|reveals?|removes?|mills?|gains?|loses?|draws?|deals?) (?:an?|one|two|three|four|five|six|seven|\\d+|all|any|the|each) )').test(pre)) return t; return t.replace(rx('\\bthat (?:many|much)\\b', 'g'), String(n)); };

  // what a cost was paid with: "the exiled card", "the discarded card", "the tapped creature", as it was at that moment
  const PAIDTAG = { gyExile: 'exiled', handExile: 'exiled', exileTop: 'exiled', evidence: 'exiled', discard: 'discarded', discardHand: 'discarded', tapOther: 'tapped', bounce: 'returned', reveal: 'revealed', behold: 'revealed', mill: 'milled' };
  EXP.paid = (x0, part, xs) => { const t = PAIDTAG[part.k] || (part.act === 'exile' || rx('exile').test(part.k || '') ? 'exiled' : part.act === 'tap' ? 'tapped' : null); if (!t || !x0 || !xs || !xs.length) return; const l = xs.slice(0, 30).map(y => { const f = findInst(y.uid); return f ? { u: y.uid, s: snapOf(f) } : null; }).filter(Boolean), pd = x0.oxPaid = { ...(x0.oxPaid || {}) }; pd[t] = [...(pd[t] || []), ...l]; };

  // what was chosen for a permanent as it entered (or since)
  EXP.chosenOf = x => { const o = {}; for (const k of ['chosen', 'chosenCol', 'chosenMode', 'chosenAny', 'chosenP', 'oxCh']) if (x[k] != null && x[k] !== '') o[k] = Array.isArray(x[k]) ? x[k].slice() : x[k]; return Object.keys(o).length ? o : null; };
  // the cards in exile that a permanent put there
  EXP.exiledBy = u => { const f = findInst(u); return f ? [...new Set([...(f.x.heldO || []), ...(f.x.oxEx || [])])] : []; };
  // "As this creature enters, choose another creature you control": the permanents it can be, best first; null = not that kind of choice
  EXP.enterObjs = (x, p, what) => { const m = String(what).match(rx('^(another|an?) (.+)$')); if (!m || !rx('\\b(?:creature|permanent|artifact|land|enchantment)\\b').test(m[2]) || rx('\\b(?:type|name|color|card)\\b').test(m[2])) return null; const sp = parseSpec(m[2].replace(rx(' on the battlefield$'), '')); if (!sp || sp.bad || sp.loose) return null; return allMatching(sp, p, x).filter(o => o.x.uid !== x.uid).map(o => findInst(o.x.uid)).filter(Boolean).sort((a, b) => (b.p === p) - (a.p === p) || cmcOf(b.x) - cmcOf(a.x)); };

  /* ----- Grim Contest: the two targets deal damage to each other, as much as their toughness ----- */
  A.tgFight = async (X, n) => { const l = bfOf((X.c.tg || []).filter(t => t && t.k === 'perm').map(t => ref(t.uid)).filter(Boolean)); X.did = l.length > 1; if (l.length > 1) await eng1(X, { op: 'fight', th: n.th, A: { all: setOf([l[0]]) }, B: { all: setOf([l[1]]) } }); };

  /* ----- "2 damage to each creature for each Aura attached to that creature": counted anew for each one ----- */
  EXP.perOne = n => { const s = n.prog.steps[0]; return n.prog.steps.length === 1 && s.op === 'damage' && s.to === 'each' && !!s.spec && rx('"q":"(?:that|it)"').test(JSON.stringify(n.mul)); };
  EXP.eachOne = async (X, n) => {
    const s = n.prog.steps[0], l = allMatching(s.spec, X.by, X.c.src).map(r => r.x.uid), hit = []; X.did = false;
    const todo = l.map(u => { mention(X, [u]); return [u, num(X, n.mul)]; }).filter(e => e[1] > 0);
    for (const [u, k] of todo) { const cur = ref(u); if (!cur) continue; const { spec, ...st } = s; await eng1(X, [{ ...st, to: 'tg', tg: 0, n: String((+s.n || 0) * k) }], { T: [{ oxAny: 1, types: ['permanent'], non: [], adj: [], raw: '' }], tg: [{ k: 'perm', uid: u, p: cur.p }] }); hit.push(u); X.did = true; }
    mention(X, hit);
  };

  /* ----- "you may cast that card, and mana of any type can be spent to cast that spell": known before the card is cast ----- */
  EXP.anyFirst = (X, l) => { const t = JSON.stringify(l), m = t.match(rx('\\{"a":"anymana"(?:,"only":"([^"]*)")?')); if (m) X.anyM = m[1] || 1; };
  EXP.anyCost = (X, m) => (X.anyM && m ? anyManaCost(m, X.anyM) : m);

  /* ----- "up to X target creatures, where X is …": counted before the targets are chosen ----- */
  EXP.letX = (s, prog, p, src) => {
    let q = null; const go = n => { if (q || !n || typeof n !== 'object') return; if (n.a === 'let' && n.x) { q = n.x; return; } for (const k of Object.keys(n)) go(n[k]); }; go(s.l);
    if (!q) return null; try { return Math.max(0, num(newX({ p, src, tg: [], name: src && src.card ? src.card.name : '' }, { T: prog.T }), q)); } catch (e) { return null; }
  };

  /* ----- "Other creatures you control get +1/+0. If that land is a Swamp, those creatures get +2/+0 instead.": the ones the first sentence means ----- */
  EXP.altAll = (X, n) => { if (!rx('"q":"those"').test(JSON.stringify(n.s))) return; const f = n.els.a === 'seq' ? n.els.l[0] : n.els, s = f && f.prog && f.prog.steps[0]; if (s && s.all && s.tg == null && s.allTg == null) mention(X, allMatching(s.all, X.by, X.c.src).map(r => r.x.uid)); };

  /* ----- "4 damage to each of those permanents and/or players": the players among the targets ----- */
  EXP.thoseP = async (X, n) => {
    if (!(n.o && n.o.q === 'those' && rx('\\b(?:permanents|creatures) and/or players\\b').test(n.txt || ''))) return false;
    const l = (X.c.tg || []).filter(t => t && t.k === 'player'); for (const t of l) await eng1(X, n.prog.steps, { T: n.prog.T, tg: [t] }); return l.length > 0;
  };
