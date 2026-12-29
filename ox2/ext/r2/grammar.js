{
  // ability copies (Unbound Flourishing, Verrak, Ashnod)
  TT('{%} casts? {&} or activates? {#}', e => [{ ev: 'cast', by: e['%'], sp: e['&'] }, { ev: 'activate', by: e['%'], ab: e['#'] }]);
  S(['copy that spell or ability'], () => ({ a: 'copy', o: { q: 'that', ty: 'spell or ability' }, n: 1 }));
  S(['double the value of x'], () => ({ a: 'r2dblx' }));
  CX(["that spell's mana cost or that ability's activation cost contains \\{x\\}"], () => ({ c: 'r2x' }));
  CX(['life was paid to activate it'], () => ({ c: 'r2life' }));
  CX(['one or more permanents were sacrificed to activate it'], () => ({ c: 'r2sac' }));
  S(['pay that much life again'], () => ({ a: 'pay', life: { q: 'r2life' } }));
  // exert, attacks elsewhere
  CX(["(~|this creature|it) hasn't been exerted this turn"], () => ({ c: 'r2nx' }));
  CX(['none of those creatures attacked you'], () => ({ c: 'r2na' }));
  // "Add {R} or {G}. If that mana is spent on a creature spell, it gains riot." in an ability that uses the stack
  E1RW.push([rx('\\bif (?:any of )?(?:that|this) mana is spent (?:on|to cast) (an? [^,."]+), ([^."]+)', 'g'), (q, a, b) => { const w = 'for anything; if it is spent to cast ' + a + ': ' + b; return EXP.e1Phr(w) ? 'that mana is kept ' + w : q; }]);
  // counts how often this ability was used this turn (Initiates of the Ebon Hand)
  e1_L1('(add \\{[WUBRGC]\\})\\. if this ability has been activated four or more times this turn, sacrifice this creature at the beginning of the next end step', {}, async (X, n, m) => { await e1_D1(X, m[0] + '.'); const s = ref(X.src); if (!s) return; const t = turnKey(), e = s.x.r2use && s.x.r2use.t === t ? s.x.r2use : (s.x.r2use = { t, n: 0 }); e.n++; if (e.n === 4) { e1_me1(X, s); await doit(X, { a: 'later', at: 'at the beginning of the next end step', t: 'Sacrifice that creature.' }); } });
  // Erosion
  e1_L1('destroy that land unless that player pays \\{(\\d+)\\} or (\\d+) life', {}, async (X, n, m) => {
    const s = ref(X.src), h = s && s.x.att != null ? ref(s.x.att) : null; if (!h || h.zone !== 'battlefield') return; const p = h.p, pl = G.players[p], mana = '{' + m[0] + '}', life = +m[1], l = [];
    if (planPayment(p, parseCost(mana))) l.push(['pay ' + mana, 'm']); if (pl.life >= life) l.push(['pay ' + life + ' life', 'l']); l.push(['pay nothing: ' + cn(h) + ' is destroyed', '']);
    const k = l[await ask.option(X, p, 'pay to keep ' + cn(h) + '?', l.map(q => q[0]), 0)] || l[l.length - 1], b = X.by;
    if (k[1]) { X.by = p; await doit(X, k[1] === 'm' ? { a: 'pay', mana } : { a: 'pay', life }); X.by = b; return; }
    e1_me1(X, h); await e1_D1(X, 'Destroy it.');
  });
  // Retribution
  e1_L1('choose two target creatures controlled by the same opponent\\. that player chooses and sacrifices one of those creatures\\. put a -1/-1 counter on the other', { t: ['two target creatures controlled by the same opponent'], pol: [-1] }, async (X, n) => {
    const l = e1_T1(X, n); if (!l.length) return; const p = l[0].p, r = (await ask.objs(X, p, l, 1, 1, 'sacrifice which creature? (the other gets a -1/-1 counter)', 'low'))[0] || l[0], o = l.find(q => q.uid !== r.uid);
    say(X, nm(p) + ' sacrifices ' + cn(r)); watchSac(r.x, p); toGrave(r.x); if (o) { e1_me1(X, o); await e1_D1(X, 'Put a -1/-1 counter on it.'); }
  });
  // "Only the chosen creatures can attack during that combat phase."
  S(['only the chosen creatures can attack during that combat phase'], () => ({ a: 'post', k: 'e3xc', r: [{ k: 'noAttack' }], notf: { h: { alts: [[{ k: 'type', v: 'creature' }]] }, mods: [{ m: 'notO', o: { q: 'tag', tag: 'chosen' }, not: 1 }], z: 'battlefield' } }));
  // Neurok Transmuter
  S(["until end of turn, {O} becomes (white|blue|black|red|green) and isn't an? (artifact|creature|enchantment|land)", "{O} becomes (white|blue|black|red|green) and isn't an? (artifact|creature|enchantment|land) until end of turn"], (e, s) => { const m = s.match(rx("becomes (\\w+) and isn't an? (\\w+)")); return { a: 'r2un', o: e.O, col: { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' }[m[1].toLowerCase()], ty: m[2][0].toUpperCase() + m[2].slice(1).toLowerCase() }; });
  // groups of targets that have something in common
  e2SUF('controlled by the same player$', () => [{ m: 'same', of: 'p' }]); e2SUF('with equal toughness$', () => [{ m: 'same', of: 'th' }]); e2SUF('that share no creature types$', () => [{ m: 'diff', of: 'r2ct' }]);
  const r2two = { t: ['two target creatures controlled by the same player'], pol: [-1] }, r2sac = (X, p, r) => { say(X, nm(p) + ' sacrifices ' + cn(r)); watchSac(r.x, p); toGrave(r.x); };
  // Incriminate, Barrin's Spite, Cannibalize
  e1_L1('choose two target creatures controlled by the same player\\. that player sacrifices one of them of their choice', r2two, async (X, n) => { const l = e1_T1(X, n); if (!l.length) return; const p = l[0].p, r = (await ask.objs(X, p, l, 1, 1, 'sacrifice which creature?', 'low'))[0] || l[0]; r2sac(X, p, r); });
  e1_L1("choose two target creatures controlled by the same player\\. their controller chooses and sacrifices one of them\\. return the other to its owner's hand", r2two, async (X, n) => { const l = e1_T1(X, n); if (!l.length) return; const p = l[0].p, r = (await ask.objs(X, p, l, 1, 1, 'sacrifice which creature? (the other goes back to its owner\'s hand)', 'low'))[0] || l[0], o = l.find(q => q.uid !== r.uid); r2sac(X, p, r); if (o) { e1_me1(X, o); await e1_D1(X, "Return it to its owner's hand."); } });
  e1_L1('choose two target creatures controlled by the same player\\. exile one of those creatures and put two \\+1/\\+1 counters on the other', r2two, async (X, n) => { const l = e1_T1(X, n); if (!l.length) return; const r = (await ask.objs(X, X.me, l, 1, 1, 'exile which creature? (the other gets two +1/+1 counters)', l[0].p === X.me ? 'low' : 'high'))[0] || l[0], o = l.find(q => q.uid !== r.uid); e1_me1(X, r); await e1_D1(X, 'Exile it.'); if (o) { e1_me1(X, o); await e1_D1(X, 'Put two +1/+1 counters on it.'); } });
  // V.A.T.S., Rivals' Duel
  e1_L1('choose any number of target creatures with equal toughness\\. destroy the chosen creatures', { t: ['any number of target creatures with equal toughness'], pol: [-1] }, async (X, n) => { const l = e1_T1(X, n); if (!l.length) return; e1_me1(X, l); await e1_D1(X, 'Destroy those creatures.'); });
  e1_L1('choose two target creatures that share no creature types\\. those creatures fight each other', { t: ['two target creatures that share no creature types'], pol: [-1] }, async (X, n) => { const l = e1_T1(X, n); if (l.length < 2) return; e1_me1(X, l); await e1_D1(X, 'Those creatures fight each other.'); });
  // Officious Interrogation, Call the Coppercoats
  const r2crea = (X, ps) => ps.reduce((a, p) => a + everyone('battlefield').filter(r => r.p === p && isCreature(r.x)).length, 0);
  e1_L1('choose any number of target players\\. investigate X times, where X is the total number of creatures those players control', { p: ['any number of target players'], pol: [1] }, async (X, n) => { const k = r2crea(X, seatsOf(X, n.p[0])); for (let i = 0; i < k; i++) await e1_D1(X, 'Investigate.'); });
  e1_L1('choose any number of target opponents\\. create X 1/1 white human soldier creature tokens, where X is the number of creatures those opponents control', { p: ['any number of target opponents'], pol: [-1] }, async (X, n) => { const k = r2crea(X, seatsOf(X, n.p[0])); if (k) await e1_D1(X, 'Create ' + k + ' 1/1 white Human Soldier creature token' + (k > 1 ? 's' : '') + '.'); });
  // Sudden Salvation
  e1_L1("choose up to three target permanent cards in graveyards that were put there from the battlefield this turn\\. return them to the battlefield tapped under their owners' control\\. you draw a card for each opponent who controls one or more of those permanents", { t: ['up to three target permanent cards in graveyards that were put there from the battlefield this turn'], pol: [1] }, async (X, n) => { const us = e1_T1(X, n).map(r => r.uid); if (!us.length) return; await doit(X, { a: 'move', o: n.t[0], to: { z: 'battlefield', tap: 1, w: { p: 'ownx' } }, ret: 1 }); const k = new Set(us.map(ref).filter(r => r && r.zone === 'battlefield' && r.p !== X.me).map(r => r.p)).size; if (k) await e1_D1(X, 'Draw ' + (k === 1 ? 'a card' : ['', '', 'two', 'three', 'four', 'five', 'six', 'seven'][k] + ' cards') + '.'); });
  // Turnabout
  e1_L1('choose artifact, creature, or land\\. tap all untapped permanents of the chosen type target player controls, or untap all tapped permanents of that type that player controls', { p: ['target player'], pol: [-1] }, async (X, n) => {
    const p = seatsOf(X, n.p[0])[0]; if (p == null) return; const ts = ['artifact', 'creature', 'land'], foe = p !== X.me, of = t => everyone('battlefield').filter(r => r.p === p && typeIs(typeOf(r.x), t)), best = ts.map((t, i) => [of(t).filter(r => !!r.x.tapped !== foe).length, i]).sort((a, b) => b[0] - a[0])[0][1];
    const t = ts[await ask.option(X, X.me, 'which type?', ts, best)] || ts[best], w = await ask.option(X, X.me, 'the ' + t + 's of ' + nm(p) + ':', ['tap all of them', 'untap all of them'], foe ? 0 : 1), l = of(t).filter(r => (w === 1 ? r.x.tapped : !r.x.tapped)); if (!l.length) { say(X, 'there is no ' + (w === 1 ? 'tapped' : 'untapped') + ' ' + t + ' of ' + nm(p)); return; } e1_me1(X, l); await e1_D1(X, (w === 1 ? 'Untap' : 'Tap') + ' those permanents.');
  });
  // "creatures you control with a Communicator attached to them" (Starfleet Communicator, Combadge)
  e2SUF('with an? ([a-z-]+(?: [a-z-]+)?) attached to (?:it|them)$', m => { const f = FILT(m[1]); return f ? e2M('r2has', { f }) : null; });
  // Tifa's Limit Break
  e1_L1("triple target creature's power and toughness until end of turn", { t: ['target creature'], pol: [1] }, async (X, n) => { const r = e1_T1(X, n)[0]; if (!r || !isCreature(r.x)) return; const [a, b] = pt(r.x, r.p), sg = v => (v < 0 ? '-' : '+') + Math.abs(2 * v); e1_me1(X, r); await e1_D1(X, 'It gets ' + sg(a) + '/' + sg(b) + ' until end of turn.'); });
  // Sudden Substitution
  e1_L1('swap control of target noncreature spell and target creature, new targets', { t: ['target noncreature spell', 'target creature'], pol: [-1, 0] }, async (X, n) => { const s = e1_T1(X, n, 0)[0], b = e1_T1(X, n, 1)[0], p = b && b.p; if (!EXP.r2swap(X, s, b)) return; if (await ask.yes(X, p, 'choose new targets for ' + cn(s) + '?', false)) { const by = X.by; X.by = p; mention(X, [s.uid]); await A.retarget(X, { o: { q: 'it' } }); X.by = by; } });
  // Getaway Glamer
  e1_L1('destroy target creature if no other creature has greater power', { t: ['target creature'], pol: [-1] }, async (X, n) => { const r = e1_T1(X, n)[0]; if (!r) return; const w = pt(r.x, r.p)[0]; if (everyone('battlefield').some(o => o.uid !== r.uid && isCreature(o.x) && pt(o.x, o.p)[0] > w)) { say(X, 'another creature has greater power than ' + cn(r)); return; } e1_me1(X, r); await e1_D1(X, 'Destroy it.'); });
  // Urza's Engine
  e1_L1('attacking creatures banded with (?:~|this creature) gain trample until end of turn', {}, async X => { const s = ref(X.src), l = s && s.x.s3band != null && s.x.atkP != null ? everyone('battlefield').filter(r => r.uid !== s.uid && r.x.atkP != null && r.x.s3band === s.x.s3band) : []; if (!l.length) { say(X, 'no attacking creature is banded with it'); return; } e1_me1(X, l); await e1_D1(X, 'Those creatures gain trample until end of turn.'); });
  // Cultural Exchange
  e1_L1('choose any number of creatures target player controls\\. choose the same number of creatures another target player controls\\. those players exchange control of those creatures', { p: ['target player', 'another target player'], pat: () => ['', 'r2oth'], pol: [-1, -1] }, async (X, n) => {
    const a = seatsOf(X, n.p[0])[0], b = seatsOf(X, n.p[1])[0]; if (a == null || b == null || a === b) return; const of = p => everyone('battlefield').filter(r => r.p === p && isCreature(r.x)), la = of(a), lb = of(b), hi = Math.min(la.length, lb.length); if (!hi) { say(X, 'there is nothing to exchange'); return; }
    const A1 = await ask.objs(X, X.me, la, 0, hi, 'choose any number of creatures of ' + nm(a), a === X.me ? 'low' : 'high'); if (!A1.length) return; const B1 = await ask.objs(X, X.me, lb, A1.length, A1.length, 'choose ' + A1.length + ' of the creatures of ' + nm(b), b === X.me ? 'low' : 'high'); if (B1.length !== A1.length) return;
    for (const r of A1) moveInst(r.uid, b, 'battlefield'); for (const r of B1) moveInst(r.uid, a, 'battlefield'); say(X, nm(a) + ' and ' + nm(b) + ' exchange control of ' + A1.map(cn).join(', ') + ' and ' + B1.map(cn).join(', ')); e1_me1(X, A1.concat(B1));
  });
  // Urianger Augurelt
  e1_L1('until end of turn, you may play cards exiled with ~\\. spells you cast this way cost \\{(\\d+)\\} less to cast', {}, async (X, n, m) => { const l = refsOf(X, { q: 'tag', tag: 'exiled', held: 1 }).filter(r => r.zone === 'exile'); if (!l.length) { say(X, 'no card is exiled with it'); return; } e1Perm(X, l, { land: 1 }); for (const r of l) if (r.x.mp) r.x.mp.r2less = +m[0]; });
  // Squandered Resources
  e1_L1('add one mana of any type the sacrificed land could produce', {}, async X => { const u = [...(X.tags.sacrificed || []), ...((X.c.lk && X.c.lk.sacrificed) || [])].slice(-1)[0], e = G.players.flatMap(q => (q.sacL || q.lists && q.lists.sacL || [])).concat(turnList(G.players[X.me], 'sacL')).filter(q => q.mk != null && (u == null || q.uid === u)).slice(-1)[0], l = e ? [...e.mk] : []; if (!l.length) { say(X, 'the land could not produce any mana'); return; } const c = l.length > 1 ? l[await ask.option(X, X.me, 'add which mana?', l.map(q => '{' + q + '}'), 0)] || l[0] : l[0]; await e1_D1(X, 'Add {' + c + '}.'); });
  // Deliver Unto Evil
  e1_L1('choose up to four target cards in your graveyard\\. if you control a bolas planeswalker, return those cards to your hand\\. otherwise, an opponent chooses two of them\\. leave the chosen cards in your graveyard and put the rest into your hand', { t: ['up to four target cards in your graveyard'], c: ['you control a bolas planeswalker'], pol: [1] }, async (X, n) => {
    let l = e1_T1(X, n); if (!l.length) return; if (!cond(X, n.c[0])) { const op = opponentsOf(X.me).filter(p => !G.players[p].lost); if (op.length) { const p = await ask.player(X, X.me, 'which opponent chooses?', op), k = Math.min(2, l.length), s = await ask.objs(X, p, l, k, k, 'choose ' + (k === 1 ? 'a card' : 'two cards') + ' to stay in the graveyard of ' + nm(X.me), 'high'); say(X, nm(p) + ' leaves ' + s.map(cn).join(', ') + ' in the graveyard'); l = l.filter(r => !s.some(q => q.uid === r.uid)); } }
    if (l.length) { e1_me1(X, l); await e1_D1(X, 'Return those cards to your hand.'); }
  });
  // The Unluckiest Planeswalker
  E1RW.push([rx('\\bwhen you spend (?:that|this) mana to cast (an? [^,."]+?)(?: this turn)?, ([^."]+)', 'g'), (q, a, b) => { const w = 'for anything; if it is spent to cast ' + a + ': ' + b; return EXP.e1Phr(w) ? 'that mana is kept ' + w : q; }]);
  // Storm of Forms
  E1RW.push([rx('\\bcopy it for each kind of counter among permanents you control', 'g'), 'copy it X times, where X is the number of kinds of counters among permanents you control']); QX(['the number of kinds of counters among permanents you control'], () => ({ q: 'r2kinds' }));
  // Taeko
  CX(["(it|that creature|that permanent) didn't die"], () => ({ c: 'r2nodie' }));
  // Chaos Moon
  e1_L1('count the number of permanents\\. if the number is odd, until end of turn, red creatures get \\+1/\\+1 and whenever a player taps a mountain for mana, that player adds an additional \\{r\\}\\. if the number is even, until end of turn, red creatures get -1/-1 and if a player taps a mountain for mana, that mountain produces colorless mana instead of any other type', {}, async X => {
    const n = everyone('battlefield').length, odd = n % 2 === 1, t = turnKey(), m = G.r2moon && G.r2moon.t === t ? G.r2moon : { t, odd: 0, even: 0 }; m[odd ? 'odd' : 'even']++; G.r2moon = m; say(X, 'there are ' + n + ' permanents: ' + (odd ? 'an odd number, Mountains make an additional {R} this turn' : 'an even number, Mountains make colorless mana this turn')); await e1_D1(X, 'Red creatures get ' + (odd ? '+1/+1' : '-1/-1') + ' until end of turn.'); G.seq++;
  });
  // Mana Web
  e1_L1('tap all lands that player controls that could produce any type of mana that land could produce', {}, async X => { const r = X.it[0] != null ? ref(X.it[0]) : X.c.it != null ? ref(X.c.it) : null; if (!r) return; const of = x => new Set(manaNow(x).flatMap(a => a.opts.flatMap(o => [...o]))), a = of(r.x), l = everyone('battlefield').filter(q => q.p === r.p && !q.x.tapped && typeIs(typeOf(q.x), 'land') && [...of(q.x)].some(c => a.has(c))); if (!l.length) return; e1_me1(X, l); await e1_D1(X, 'Tap those permanents.'); });
  // C.A.M.P.
  e1_L1('put a \\+1/\\+1 counter on target creature you control\\. if that creature shares a color with the mana that land produced, create a junk token', { t: ['target creature you control'], pol: [1] }, async (X, n) => { const r = e1_T1(X, n)[0]; if (!r) return; e1_me1(X, r); await e1_D1(X, 'Put a +1/+1 counter on that creature.'); const s = ref(X.src), md = G.r2made, o = md && s && s.x.att === md.u ? md.o : s && s.x.att != null && ref(s.x.att) && ref(s.x.att).x.mt ? ref(s.x.att).x.mt.o : ''; if ([...colorsOf(cardNow(r.x))].some(c => o.includes(c))) await e1_D1(X, 'Create a Junk token.'); });
  // Shuriken
  e1_L1("(?:~|shuriken) deals 2 damage to target creature\\. (?:that creature's|its) controller gains control of (?:~|shuriken) unless it was unattached from a ninja", { t: ['target creature'], pol: [-1] }, async (X, n) => {
    const r = e1_T1(X, n)[0], h = ref(X.src), sh = everyone('battlefield').filter(q => q.p === X.me && q.x.att == null && String(q.x.card.name) === 'Shuriken').slice(-1)[0], nj = !!h && isSub(h.x, 'Ninja'), was = X.src; if (!r) return; const to = r.p;
    if (sh) X.src = sh.uid; e1_me1(X, r); await e1_D1(X, '~ deals 2 damage to that creature.'); X.src = was; if (!sh || nj || sh.p === to) return; const f = findInst(sh.uid); if (f && f.zone === 'battlefield') { moveInst(sh.uid, to, 'battlefield'); say(X, nm(to) + ' gains control of ' + cn(sh)); G.seq++; }
  });
  // Rose: "for each opponent you attacked" is said of the combat that ends
  E1RW.push([rx('(for each opponent you attacked)(?=\\.?$)', 'g'), (q, a) => a + ' this turn']);
  // Blue Mage's Cane
  e1_L1("exile up to one target instant or sorcery card from defending player's graveyard\\. if you do, copy it\\. you may cast the copy by paying \\{3\\} rather than paying its mana cost", { t: ["up to one target instant or sorcery card from defending player's graveyard"], pol: [1] }, async (X, n) => {
    const r = e1_T1(X, n)[0]; if (!r) return; e1_me1(X, r); await e1_D1(X, 'Exile that card.'); const c = ref(r.uid); if (!c || c.zone !== 'exile') return;
    if (await ask.yes(X, X.me, 'cast a copy of ' + cn(c) + ' for {3}?', !!planPayment(X.me, parseCost('{3}')))) await e1_copyFor(X, c, '{3}');
  });
  // Scriv: "it gets +2/+0 until end of turn if it's attacking one of your opponents. Otherwise, …"
  CX(["(?:it's|it is) attacking one of your opponents"], () => ({ c: 'r2atkopp' }));
  E1RW.push([rx("^it gets \\+2/\\+0 until end of turn if it's attacking one of your opponents\\. otherwise, its controller loses 2 life"), "If it's attacking one of your opponents, it gets +2/+0 until end of turn. Otherwise, its controller loses 2 life"]);
  // Sengir Nosferatu's Bat
  e1_L1("return an exiled card named (.+?) to the battlefield under its owner's control", {}, async (X, n, m) => { const l = G.players.flatMap(q => q.z.exile).filter(x => !x.faceDown && String(x.card.name).toLowerCase() === String(m[0]).toLowerCase()).map(x => ref(x.uid)), r = await e1_pick1(X, X.me, l, 1, 'return which one?', 'high'); if (!r) { say(X, 'no such card is in exile'); return; } moveInst(r.uid, r.x.owner, 'battlefield'); e1_me1(X, r); say(X, cn(r) + ' returns to the battlefield'); });
  // Q, Stacking the Deck
  e1_L1('create a copy of this card\\. you may cast the copy', {}, async X => { const r = ref(X.src), c = r && (r.x.r2card || r.x.card); if (!c) return; const k = String(c.mana || '').split(' // ')[0] || '{0}'; if (await ask.yes(X, X.me, 'cast a copy of ' + c.name + ' for ' + k + '?', !!planPayment(X.me, parseCost(k)))) await e1_copyFor(X, { ...r, x: { ...r.x, card: c } }, k); });
  // Vesuvan Doppelganger, each upkeep
  e1_L1("you may have this creature become a copy of target creature, except it doesn't copy that creature's color and it has this ability", { t: ['target creature'], pol: [1] }, async (X, n) => {
    const r = e1_T1(X, n)[0], me = ref(X.src); X.did = false; if (!r || !me || me.zone !== 'battlefield' || !(await ask.yes(X, X.me, 'become a copy of ' + cn(r) + '?', worth(r) > worth(me)))) return;
    const cols = [...colorsOf(me.x.card)].join(''); await doit(X, { a: 'become', s: { q: 'self' }, of: n.t[0], ex: { kw: [], ab: ["At the beginning of your upkeep, you may have this creature become a copy of target creature, except it doesn't copy that creature's color and it has this ability."], e1col: cols }, dur: 'ever' }); X.did = true;
  });
  // Blitzball Stadium
  E1RW.push([rx('for each kind of counter on (it|~|this creature)', 'g'), (q, a) => 'for each different kinds of counters among ' + a]);
  // Uvilda, Dean of Perfection: the card in exile counts down, and is cast for {4} less
  e1_L1('(?:if this card is exiled, )?take a refine counter off it', {}, async X => { const r = ref(X.src); if (!r || r.zone !== 'exile') return; const k = (r.x.counters || {}).refine || 0; if (!k) return; r.x.counters = { ...r.x.counters, refine: k - 1 }; if (k === 1) delete r.x.counters.refine; G.seq++; say(X, 'a refine counter is removed (' + (k - 1) + ' left)'); if (k === 1) pushAbility(r.x, r.x.owner, "If it's exiled, you may cast it. It costs {4} less to cast this way.", { kind: 'trig', ctx: {} }); });
  e1_L1("(?:if it's exiled, )?you may cast it\\. it costs \\{(\\d+)\\} less to cast this way", {}, async (X, n, m) => {
    const r = ref(X.src), c = r && (r.x.r2card || r.x.card); if (!r || r.zone !== 'exile') return; const k0 = String(c.mana || '').split(' // ')[0], g = +(k0.match(/\{(\d+)\}/) || [0, 0])[1], left = Math.max(0, g - +m[0]), k = (k0.replace(/\{\d+\}/, left ? '{' + left + '}' : '')) || '{0}';
    if (await ask.yes(X, X.me, 'cast ' + c.name + ' for ' + k + '?', !!planPayment(X.me, parseCost(k)))) await playCard(findInst(r.uid), { alt: k, now: true });
  });
  // Guardian Archon
  e1_L1('you and target permanent you control each gain protection from the chosen player until end of turn', { t: ['target permanent you control'], pol: [1] }, async (X, n) => {
    const s = ref(X.src), p = s ? s.x.chosenP : null, r = e1_T1(X, n)[0]; if (p == null || !G.players[p]) { say(X, 'no player was chosen'); return; }
    G.players[X.me].r2pp = { k: turnKey(), p }; if (r) r.x.protT = [...(r.x.protT || []), 'player:' + p]; G.seq++;
    say(X, 'the chosen player is ' + nm(p) + ': ' + nm(X.me) + (r ? ' and ' + cn(r) : '') + ' have protection from them until end of turn');
  });
  // Emissary of Grudges
  e1_L1("choose new targets for target spell or ability if it's controlled by the chosen player and if it targets you or a permanent you control", { t: ['target spell or ability'], pol: [-1] }, async (X, n) => {
    const s = ref(X.src), p = s ? s.x.chosenP : null, r = e1_T1(X, n)[0]; X.did = false; if (!r) return; const l = ((r.x.abil ? r.x.abil.tg : r.x.tg) || []).filter(Boolean);
    if (p == null || r.p !== p || !l.some(t => (t.k === 'player' ? t.p === X.me : t.uid != null && (findInst(t.uid) || {}).p === X.me && findInst(t.uid).zone === 'battlefield'))) { say(X, 'nothing happens (' + cn(r) + ' does not fit)'); return; }
    e1_me1(X, r); await A.retarget(X, { o: { q: 'it' } });
  });
  // ----- found by playing the cards the sweep called silent -----
  E1RW.push([rx('\\battach those equipment to it\\b', 'g'), 'attach the three named equipment to it']); S(['you may have the foundry keep that spell'], () => ({ a: 'r2foundry' }));
S(['attach the three named equipment to it'], () => ({ a: 'r2kal' }));
  // Eye of the Storm: the caster casts copies of everything it holds
  // Immard, the Stormcleaver: one or the other; with no counter there is nothing to remove
  e1_L1('put an? (\\w+) counter on it or remove one from it\\. when you remove a counter this way, (.+)', {}, async (X, n, m) => {
    const s = ref(X.src); if (!s || s.zone !== 'battlefield') return; const k = m[0].toLowerCase(), have = +(s.x.counters || {})[k] || 0;
    const i = have > 0 ? await ask.option(X, X.by, 'put a ' + k + ' counter on it or remove one?', ['Remove a ' + k + ' counter', 'Put a ' + k + ' counter on it'], 0) : 1;
    if (i !== 0) { await doit(X, { a: 'ctr', o: { q: 'self' }, k: [{ kind: k, n: 1 }] }); return; }
    X.did = false; await doit(X, { a: 'ctrOff', o: { q: 'self' }, kind: k, n: 1 }); await doit(X, { a: 'when', t: e1_cap(m[1]) });
  });
  e1_L1('all that the storm holds is cast again', {}, async X => {
    const sp = e1_spX(X), p = X.c.caster != null ? X.c.caster : sp ? sp.p : X.me; if (sp && !sp.x.copy && sp.zone === 'stack') await moveTo(X, [sp], { z: 'exile' });
    const l = e1_exiledBy(X).filter(e1_isIS), me = X.me; X.me = p; try { await e1_castCopies(X, l, { free: 1 }); } finally { X.me = me; }
  });
  E1RW.push([rx('^for each color, put a \\+1/\\+1 counter on a dragon you control of that color\\. if you put \\+1/\\+1 counters on five dragons this way, you win the game'), 'The five spirit dragons are called']); S(['the five spirit dragons are called'], () => ({ a: 'r2five' }));
  E1RW.push([rx('^choose a creature card with mana value 1 in your graveyard, then do the same for creature cards with mana value 2 and 3\\. return those cards to the battlefield'), 'The gruesome menagerie returns']); S(['the gruesome menagerie returns'], () => ({ a: 'r2men' }));
  E1RW.push([rx("\\bif it's a creature, put a \\+0/\\+1 counter on it for each 1 damage prevented this way at the beginning of the next end step"), 'What is prevented this way becomes +0/+1 counters']); S(['what is prevented this way becomes \\+0/\\+1 counters'], () => ({ a: 'post', k: 'e3then', th: { t: 'at the beginning of the next end step, put that many +0/+1 counters on that creature', vic: 1 } }));
  S(['no sticker is put'], () => ({ a: 'r2none', k: 's' })); S(['no attraction is opened'], () => ({ a: 'r2none', k: 'a' })); S(['nothing was noted in a draft'], () => ({ a: 'r2none', k: 'd' })); S(['(one|two|three|four) tickets? (?:is|are) counted'], (e, s) => ({ a: 'r2tk', n: WORDN[s.split(' ')[0].toLowerCase()] }));
  S(['creatures in each sector can be blocked this turn only by creatures in the same sector'], () => ({ a: 'r2secB' })); S(['put a \\+1/\\+1 counter on each creature in the sector of your choice'], () => ({ a: 'r2secDo', k: 'plus' })); S(['destroy all creatures in the sector of your choice'], () => ({ a: 'r2secDo', k: 'kill' }));
}
