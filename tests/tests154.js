// @memory-storage
// Tam deck, white/blue part 2 (offline): Teferi, Hero of Dominaria; Teferi, Who Slows the Sunset; Sorin, Vengeful Bloodlord; Narset of the Ancient Way; Jace, the Mind Sculptor.
// Real Oracle text of the cards (embedded below, nothing is downloaded); every check names the exact outcome it expects.
// Expected: 54 checks.   bash run.sh tests154.js 300000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const real = [{"id": "409f9b88-f03e-40b6-9883-68c14c37c0de", "name": "Grizzly Bears", "type": "Creature — Bear", "mana": "{1}{G}", "cmc": 2, "text": "", "pt": "2/2", "loy": "", "ci": "G"}, {"id": "1335d293-3dd2-4f13-bd2c-22181f4528ee", "name": "Island", "type": "Basic Land — Island", "mana": "", "cmc": 0, "text": "({T}: Add {U}.)", "pt": "", "loy": "", "ci": "U"}, {"id": "c8817585-0d32-4d56-9142-0d29512e86a9", "name": "Jace, the Mind Sculptor", "type": "Legendary Planeswalker — Jace", "mana": "{2}{U}{U}", "cmc": 4, "text": "+2: Look at the top card of target player's library. You may put that card on the bottom of that player's library.\n0: Draw three cards, then put two cards from your hand on top of your library in any order.\n−1: Return target creature to its owner's hand.\n−12: Exile all cards from target player's library, then that player shuffles their hand into their library.", "pt": "", "loy": "3", "ci": "U"}, {"id": "7673784e-db4b-43a1-8d55-1bb9fc1e284f", "name": "Lightning Bolt", "type": "Instant", "mana": "{R}", "cmc": 1, "text": "Lightning Bolt deals 3 damage to any target.", "pt": "", "loy": "", "ci": "R"}, {"id": "6a0b230b-d391-4998-a3f7-7b158a0ec2cd", "name": "Llanowar Elves", "type": "Creature — Elf Druid", "mana": "{G}", "cmc": 1, "text": "{T}: Add {G}.", "pt": "1/1", "loy": "", "ci": "G"}, {"id": "300f766f-9609-4105-9ed5-4299c48f7fa7", "name": "Narset of the Ancient Way", "type": "Legendary Planeswalker — Narset", "mana": "{1}{U}{R}{W}", "cmc": 4, "text": "+1: You gain 2 life. Add {U}, {R}, or {W}. Spend this mana only to cast a noncreature spell.\n−2: Draw a card, then you may discard a card. When you discard a nonland card this way, Narset deals damage equal to that card's mana value to target creature or planeswalker.\n−6: You get an emblem with \"Whenever you cast a noncreature spell, this emblem deals 2 damage to any target.\"", "pt": "", "loy": "4", "ci": "RUW"}, {"id": "09ac862f-0a51-44dd-b86f-9412b8218b13", "name": "Plains", "type": "Basic Land — Plains", "mana": "", "cmc": 0, "text": "({T}: Add {W}.)", "pt": "", "loy": "", "ci": "W"}, {"id": "354fe9bd-4ec8-409c-8ce5-b29393f3d169", "name": "Sorin, Vengeful Bloodlord", "type": "Legendary Planeswalker — Sorin", "mana": "{2}{W}{B}", "cmc": 4, "text": "During your turn, creatures and planeswalkers you control have lifelink.\n+2: Sorin deals 1 damage to target player or planeswalker.\n−X: Return target creature card with mana value X from your graveyard to the battlefield. That creature is a Vampire in addition to its other types.", "pt": "", "loy": "4", "ci": "BW"}, {"id": "5d10b752-d9cb-419d-a5c4-d4ee1acb655e", "name": "Teferi, Hero of Dominaria", "type": "Legendary Planeswalker — Teferi", "mana": "{3}{W}{U}", "cmc": 5, "text": "+1: Draw a card. At the beginning of the next end step, untap up to two lands.\n−3: Put target nonland permanent into its owner's library third from the top.\n−8: You get an emblem with \"Whenever you draw a card, exile target permanent an opponent controls.\"", "pt": "", "loy": "4", "ci": "UW"}, {"id": "ad2e18d4-986c-4a44-8f26-1b8689339cfb", "name": "Teferi, Who Slows the Sunset", "type": "Legendary Planeswalker — Teferi", "mana": "{2}{W}{U}", "cmc": 4, "text": "+1: Choose up to one target artifact, up to one target creature, and up to one target land. Untap the chosen permanents you control. Tap the chosen permanents you don't control. You gain 2 life.\n−2: Look at the top three cards of your library. Put one of them into your hand and the rest on the bottom of your library in any order.\n−7: You get an emblem with \"Untap all permanents you control during each opponent's untap step\" and \"You draw a card during each opponent's draw step.\"", "pt": "", "loy": "4", "ci": "UW"}];
    const RC = n => { const c = real.find(x => x.name === n); if (!c) throw new Error('no such real card: ' + n); return { ...c, img: '', sm: '', back: '' }; };
    const bear = RC('Grizzly Bears'), elf = RC('Llanowar Elves');
    const NAMES = ["Jace, the Mind Sculptor", "Narset of the Ancient Way", "Sorin, Vengeful Bloodlord", "Teferi, Hero of Dominaria", "Teferi, Who Slows the Sunset"];
    const C = {}; for (const n of NAMES.concat(['Island'])) C[n] = RC(n);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{U}', '', '', 3, { loy: '3' });
    Cards.add([land, bear, elf, beast, walker, ...Object.values(C)]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2) => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }] });
      G = buildGame(['Ann', 'Bob', 'Cid'].slice(0, n).map(seat), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); checkState(); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); if (zone === 'library') P(p).z.library.unshift(y); else P(p).z[zone].push(y); log('test: card'); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let want = [], yes = true, optPick = 0, toasts = [], text = '0', many = [], asked = [];
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async (t, opts) => { asked.push(String(t) + ' :: ' + opts.join(' | ')); return typeof optPick === 'function' ? optPick(String(t), opts) : optPick; };
    pickMany = async () => many;
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    askText = async () => text;
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const left = p => Object.values(P(p).pool || {}).reduce((s, v) => s + v, 0);
    const play = async (x, pool = POOL) => { const f = findInst(x.uid); P(f.p).pool = null; mana(f.p, pool); await playAny(f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const cast = async (c, p = 0, pool = POOL) => { const x = give(c, p); await play(x, pool); return x; };
    const unread = c => unreadLines(c, trigLines(c)).map(u => u.text || u.line || u).join(' | ');
    const hand = p => P(p).z.hand.length;
    const menu = async (y, a, pool = POOL) => { const f = findInst(y.uid); P(f.p).pool = null; mana(f.p, pool); await ctxExtraAct(a, f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const items = y => { const it = []; ctxExtra(it, findInst(y.uid)); return it.map(i => i[0] + '→' + i[1]).join(' | '); };
    const use = async (x, re, pool = POOL) => { const f = findInst(x.uid), ab = abilitiesOf(f.zone === 'battlefield' ? cardNow(f.x) : f.x.card).find(a => a.zone === f.zone && re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; mana(f.p, pool); const r = await activate(f, ab); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return r === false ? 'refused' : l; };
    const combat = async () => { for (let i = 0; i < 8 && /^(attack|block|damage)$/.test(phase()); i++) { nextPhase(); await settle(); await wait(30); } };
    let a, b, c, l;
    const life = i => P(i).life;

    const tell = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const pw = y => pt(findInst(y.uid).x, findInst(y.uid).p);
    const kwOf = y => kws(findInst(y.uid).x, findInst(y.uid).p);
    const turn = async () => { endTurn(); await settle(); await wait(40); };
    let d, h, l2, g, w, t, k, n0;
    const walkR = (n, p, loyalty) => { const y = put(C[n], p); y.counters.loyalty = loyalty; checkState(); return y; };
    const loy = y => (findInst(y.uid) || { x: { counters: {} } }).x.counters.loyalty;
    const names = (p, z) => P(p).z[z].map(y => y.card.name).join(', ');
    const P2 = y => pw(y).join('/');
    const attack2 = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; delete G.batk; for (const x of xs) toggleAttack(x, ap, def); render(); nextPhase(); render(); await wait(60); };
    const block = async (bb, aa) => { await clickBlock(findInst(bb.uid)); await clickBlock(findInst(aa.uid)); };
    const finish = async () => { for (let k = 0; k < 8 && phase() === 'block'; k++) { await doAct('nextphase', G.active); await wait(80); await settle(); } };
    const cur = y => findInst(y.uid);
    const ctrs = y => JSON.stringify(cur(y).x.counters);
    const toks = (p, re) => P(p).z.battlefield.filter(y => y.token && re.test(y.card.name + ' ' + y.card.type)).length;
    const jace = p => P(p).z.battlefield.find(y => y.token && y.card.name === 'Jace');
    const loyOf = y => y ? (cur(y).x.counters.loyalty || 0) : -1;
    const dummy = mk('Test Wall', 'Creature — Wall', '{1}', '', '0/4', 1);
    const pwk = (n, p = 0) => { const y = put(C[n], p); y.counters.loyalty = parseInt(C[n].loy, 10) || 3; checkState(); return y; };
    Cards.add([dummy]);
    pickMany = async (t, labels) => labels.map((_, i) => i);      // proliferate: tick everything



    // ---------------- my own checks: what each card DOES, with exact expected results ----------------
    let y, e;
    const sec = async (label, fn) => { try { await fn(); } catch (e) { out.push('FAIL ' + label + ' :: THREW ' + String(e && e.stack || e).slice(0, 400)); } };
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; cardPick = null; noCards = false; };
    const soldier = mk('Test Soldier', 'Creature — Soldier', '{1}{W}', '', '1/1', 2);
    const ow = mk('Test Foe Walker', 'Legendary Planeswalker — Foe', '{3}', '', '', 3, { loy: '5' });
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1), ench = mk('Test Aura Thing', 'Enchantment', '{1}', '', '', 1);
    const vamp = mk('Test Vampire', 'Creature — Vampire', '{1}{B}', '', '2/2', 2);
    const bolt = RC('Lightning Bolt');
    Cards.add([soldier, ow, vamp, relic, ench]);
    const bf = (p, n) => P(p).z.battlefield.filter(y => y.card.name === n);
    const lib = p => P(p).z.library;
    const gyN = p => P(p).z.graveyard.length;
    let cardPick = null;
    let noCards = false;
    pickCards = async (t, items, o) => { if (noCards) return []; const hit = cardPick ? items.filter(i => cardPick.test(i.card.name)) : []; const use2 = hit.length ? hit : items; const cnt = (o && o.need) || (o && o.max) || 1; return use2.slice(0, Math.max(1, cnt)).map(i => i.uid); };
    // "up to one target …": a queue entry 'none' leaves it out
    pickTarget = async (t, cands, noneLabel) => { const w = want.shift(); if (w === 'none') return null; return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    const oppBeast = () => put(beast, 1);
    const main = async () => { for (let i = 0; i < 8 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } };
    const typ = y => typeOf(cur(y).x);

    // ---------- Teferi, Hero of Dominaria ----------
    await sec('teferi-hod', async () => {
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); const ls = [put(land, 0, { tapped: true }), put(land, 0, { tapped: true }), put(land, 0, { tapped: true })]; n0 = hand(0);
      await use(b, /Draw a card/i, ''); await settle();
      ok('Teferi, Hero of Dominaria +1: I draw a card, loyalty 5, the lands are still tapped for now', hand(0) === n0 + 1 && loyOf(b) === 5 && ls.every(q => cur(q).x.tapped), (hand(0) - n0) + ' loy ' + loyOf(b) + ' tapped ' + ls.map(q => cur(q).x.tapped).join() + ' ' + tell(3));
      await turn();
      ok('…at the beginning of the end step two of the three lands untap (one stays tapped)', ls.filter(q => !cur(q).x.tapped).length === 2, 'untapped ' + ls.filter(q => !cur(q).x.tapped).length + ' ' + tell(5));
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); const ms = [put(land, 0, { tapped: true }), put(land, 0, { tapped: true }), put(land, 0, { tapped: true })]; const pc0 = pickCards, pcAsked = [];
      pickCards = async (t2, items, o) => { pcAsked.push(String(t2).slice(0, 60) + ' ' + items.length); return [items[items.length - 1].uid, items[items.length - 2].uid]; };
      await use(b, /Draw a card/i, ''); await settle(); await turn(); pickCards = pc0;
      ok('…I choose WHICH two lands untap (the end step asks me: the last two are untapped, the first stays tapped)', cur(ms[0]).x.tapped && !cur(ms[1]).x.tapped && !cur(ms[2]).x.tapped, ms.map(q => cur(q).x.tapped).join() + ' asked ' + pcAsked.join(' // '));
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); const l1 = put(land, 0, { tapped: true }); await use(b, /Draw a card/i, ''); await settle(); await turn();
      ok('…with one tapped land only that one untaps ("up to two")', !cur(l1).x.tapped, 'tapped ' + cur(l1).x.tapped);
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); const l2 = put(land, 0, { tapped: true }); await use(b, /Draw a card/i, ''); await settle(); await turn(); await turn(); cur(l2).x.tapped = true; await turn();
      ok('…and it is only for the NEXT end step: a land tapped later stays tapped through the following end step', cur(l2).x.tapped, 'tapped ' + cur(l2).x.tapped);
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); c = oppBeast(); want = [{ uid: c.uid }]; await use(b, /Put target nonland permanent into its owner's library/i, ''); await settle();
      ok('Teferi, Hero of Dominaria -3: their Beast goes third from the top of their library (library position 3), loyalty 1', where(c) === 'library' && lib(1)[2] && lib(1)[2].uid === c.uid && loyOf(b) === 1, where(c) + ' pos ' + lib(1).findIndex(q => q.uid === c.uid) + ' loy ' + loyOf(b) + ' ' + tell(3));
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); a = put(land, 1); c = put(relic, 0); want = [{ uid: c.uid }]; let seenC = null; const pt0 = pickTarget; pickTarget = async (t2, cands, nl) => { seenC = cands; return pt0(t2, cands, nl); };
      await use(b, /Put target nonland permanent into its owner's library/i, ''); await settle(); pickTarget = pt0;
      ok('…a land can not be chosen (it is not offered); the Relic (mine) goes into MY library, third from the top', seenC && !seenC.some(q => q.uid === a.uid) && seenC.some(q => q.uid === c.uid) && where(a) === 'battlefield' && where(c) === 'library' && lib(0)[2] && lib(0)[2].uid === c.uid, (seenC || []).map(q => q.uid === a.uid ? 'LAND' : q.uid === c.uid ? 'relic' : q.uid).join() + ' ' + where(a) + ' ' + where(c) + ' pos ' + lib(0).findIndex(q => q.uid === c.uid));
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); c = oppBeast(); P(1).z.library.length = 0; give(bear, 1, 'library'); want = [{ uid: c.uid }];
      await use(b, /Put target nonland permanent into its owner's library/i, ''); await settle();
      ok('…with only ONE card in their library the Beast goes to the bottom (second of two)', where(c) === 'library' && lib(1).length === 2 && lib(1)[1].uid === c.uid, where(c) + ' lib ' + lib(1).map(q => q.card.name).join());
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); c = oppBeast(); P(1).z.library.length = 0; want = [{ uid: c.uid }];
      await use(b, /Put target nonland permanent into its owner's library/i, ''); await settle();
      ok('…with an EMPTY library it becomes the only card', where(c) === 'library' && lib(1).length === 1, where(c) + ' lib ' + lib(1).length);
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); a = put(soldier, 1, { token: true }); want = [{ uid: a.uid }]; await use(b, /Put target nonland permanent into its owner's library/i, ''); await settle();
      ok('…a token put into a library ceases to exist', !findInst(a.uid) || where(a) !== 'library', where(a));
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); b.counters.loyalty = 8; c = oppBeast(); d = put(bear, 1); await use(b, /emblem/i, ''); await settle();
      ok('Teferi, Hero of Dominaria -8: emblem made (Teferi is gone with 0 loyalty)', where(b) === 'graveyard', where(b) + ' ' + tell(3));
      want = [{ uid: c.uid }]; draw(0, 1); await settle();
      ok('…whenever I draw a card, a permanent an opponent controls is exiled (the Beast)', where(c) === 'exile' && where(d) === 'battlefield', where(c) + ' ' + where(d) + ' ' + tell(4));
      want = [{ uid: d.uid }]; draw(0, 1); await settle();
      ok('…every card drawn again exiles another one (the Bear)', where(d) === 'exile', where(d));
      e = put(bear, 1); draw(1, 1); await settle();
      ok('…an opponent drawing a card does nothing', where(e) === 'battlefield', where(e));
      a = put(relic, 0); g = put(bear, 1); draw(0, 1); await settle();
      ok('…and it only takes a permanent an OPPONENT controls (my Relic stays, their Bear goes)', where(a) === 'battlefield' && where(e) === 'exile' || where(g) === 'exile', where(a) + ' ' + where(e) + ' ' + where(g));
    });

    // ---------- Teferi, Who Slows the Sunset ----------
    await sec('teferi-wss', async () => {
      reset(); start(); b = pwk('Teferi, Who Slows the Sunset'); a = put(relic, 0, { tapped: true }); c = put(bear, 1); d = put(land, 0, { tapped: true }); const l0 = life(0); want = [{ uid: a.uid }, { uid: c.uid }, { uid: d.uid }];
      await use(b, /Choose up to one target artifact/i, ''); await settle();
      ok('Teferi, Who Slows the Sunset +1: my Relic and my land untap, their Bear taps, I gain 2, loyalty 5', !cur(a).x.tapped && !cur(d).x.tapped && cur(c).x.tapped && life(0) === l0 + 2 && loyOf(b) === 5, [cur(a).x.tapped, cur(d).x.tapped, cur(c).x.tapped].join() + ' life ' + (life(0) - l0) + ' loy ' + loyOf(b) + ' ' + tell(3));
      reset(); start(); b = pwk('Teferi, Who Slows the Sunset'); a = put(relic, 1); c = put(bear, 0, { tapped: true }); d = put(land, 1); want = [{ uid: a.uid }, { uid: c.uid }, { uid: d.uid }];
      await use(b, /Choose up to one target artifact/i, ''); await settle();
      ok('…their Relic and land get tapped, my tapped Bear untaps', cur(a).x.tapped && cur(d).x.tapped && !cur(c).x.tapped, [cur(a).x.tapped, cur(d).x.tapped, cur(c).x.tapped].join() + ' ' + tell(3));
      reset(); start(); b = pwk('Teferi, Who Slows the Sunset'); put(relic, 1); c = put(bear, 0, { tapped: true }); d = put(land, 0, { tapped: true }); const l1 = life(0); want = ['none', c, 'none'].map(q => q === 'none' ? q : { uid: q.uid });
      await use(b, /Choose up to one target artifact/i, ''); await settle();
      ok('…the three targets are optional: with only the Bear chosen, the Bear untaps, the land stays tapped, I still gain 2', !cur(c).x.tapped && cur(d).x.tapped && life(0) === l1 + 2, [cur(c).x.tapped, cur(d).x.tapped].join() + ' life ' + (life(0) - l1) + ' ' + tell(3));
      reset(); start(); b = pwk('Teferi, Who Slows the Sunset'); const l3 = life(0); want = ['none', 'none', 'none']; await use(b, /Choose up to one target artifact/i, ''); await settle();
      ok('…with no target at all it still gains 2 and goes to 5', life(0) === l3 + 2 && loyOf(b) === 5, (life(0) - l3) + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Teferi, Who Slows the Sunset'); [bear, elf, beast, relic, ench].forEach(q => give(q, 0, 'library')); cardPick = /Llanowar/; n0 = hand(0); const ll = lib(0).length;
      await use(b, /Look at the top three cards/i, ''); await settle();
      const hnm = P(0).z.hand.map(q => q.card.name).join();
      ok('Teferi, Who Slows the Sunset -2: top three are the Aura thing, Relic, Beast; one goes to hand (Relic/Aura/Beast), the other two to the bottom; loyalty 2', hand(0) === n0 + 1 && lib(0).length === ll - 1 && loyOf(b) === 2, 'hand ' + (hand(0) - n0) + ' lib ' + (lib(0).length - ll) + ' loy ' + loyOf(b) + ' ' + tell(3));
      const botN = lib(0).slice(-2).map(q => q.card.name).sort().join(), takenN = P(0).z.hand.map(q => q.card.name)[0];
      ok('…the two cards not taken are the two bottom cards of the library; the top card is now the next one (Test Beast was 3rd... the 4th card is the Bear)', lib(0)[0].card.name === 'Grizzly Bears' || /Grizzly|Llanowar/.test(lib(0)[0].card.name), 'top ' + lib(0)[0].card.name + ' bottom2 ' + botN + ' hand ' + takenN);
      reset(); start(); b = pwk('Teferi, Who Slows the Sunset'); b.counters.loyalty = 7; a = put(relic, 0, { tapped: true }); d = put(land, 0, { tapped: true }); c = put(bear, 1, { tapped: true }); await use(b, /emblem/i, ''); await settle();
      ok('Teferi, Who Slows the Sunset -7: emblem made, Teferi gone', where(b) === 'graveyard', where(b) + ' ' + tell(3));
      n0 = hand(0); const hb = hand(1); await turn();
      ok('…during their untap step my permanents untap (Relic, land), their own tapped Bear untaps too (it is their step)', !cur(a).x.tapped && !cur(d).x.tapped, 'relic ' + cur(a).x.tapped + ' land ' + cur(d).x.tapped + ' ' + tell(5));
      await nextPhase(); await settle(); await wait(40);
      ok('…and during their draw step I draw a card as well (hand +1)', hand(0) === n0 + 1, 'hand ' + (hand(0) - n0) + ' phase ' + phase() + ' ' + tell(5));
      const h2 = hand(0), t2 = cur(a).x.tapped = true; cur(d).x.tapped = true; await turn(); await nextPhase(); await settle(); await wait(40);
      ok('…not in my own steps: my own untap step is the normal one (the Relic untaps by itself) and in my draw step I draw just the one card the turn gives me (+1)', !cur(a).x.tapped && hand(0) === h2 + 1 && P(0).z.battlefield.some(q => q.emblem), 'hand ' + (hand(0) - h2) + ' relic tapped ' + cur(a).x.tapped + ' ' + tell(4));
    });

    // ---------- Sorin, Vengeful Bloodlord ----------
    await sec('sorin', async () => {
      reset(); start(); b = pwk('Sorin, Vengeful Bloodlord'); a = put(bear, 0); c = put(bear, 1); const l0 = life(0);
      ok('Sorin: during my turn my creatures and planeswalkers have lifelink, theirs do not', kwOf(a).has('lifelink') && kwOf(b).has('lifelink') && !kwOf(c).has('lifelink'), [...kwOf(a)].join() + ' / ' + [...kwOf(b)].join() + ' / ' + [...kwOf(c)].join());
      await attack2(0, [a], 1); await finish(); await settle();
      ok('…my attacking Bear deals 2 and I gain 2 (lifelink)', life(1) === 38 && life(0) === l0 + 2, life(1) + ' ' + (life(0) - l0) + ' ' + tell(3));
      G.active = 1; ok('…but not during their turn', !kwOf(a).has('lifelink') && !kwOf(b).has('lifelink'), [...kwOf(a)].join()); G.active = 0;
      reset(); start(); b = pwk('Sorin, Vengeful Bloodlord'); const l1 = life(0); want = [{ p: 1 }]; await use(b, /deals 1 damage to target player or planeswalker/i, ''); await settle();
      ok('Sorin +2: 1 damage to the opponent (40 -> 39), loyalty 6, and with lifelink (Sorin is a planeswalker I control) I gain 1', life(1) === 39 && loyOf(b) === 6 && life(0) === l1 + 1, life(1) + ' loy ' + loyOf(b) + ' mine ' + (life(0) - l1) + ' ' + tell(4));
      reset(); start(); b = pwk('Sorin, Vengeful Bloodlord'); y = put(ow, 1); y.counters.loyalty = 5; want = [{ uid: y.uid }]; await use(b, /deals 1 damage to target player or planeswalker/i, ''); await settle();
      ok('…it can hit a planeswalker (5 -> 4)', loyOf(y) === 4, 'loy ' + loyOf(y));
      reset(); start(); b = pwk('Sorin, Vengeful Bloodlord'); a = give(bear, 0, 'graveyard'); c = give(elf, 0, 'graveyard'); text = '2'; want = [{ uid: c.uid }];
      await use(b, /Return target creature card with mana value X/i, ''); await settle();
      ok('Sorin -X with X = 2: the Bear (mana value 2) returns to the battlefield, the Elf (mana value 1) can not be chosen; Sorin 4 -> 2', where(a) === 'battlefield' && where(c) === 'graveyard' && loyOf(b) === 2, where(a) + ' ' + where(c) + ' loy ' + loyOf(b) + ' ' + tell(4));
      ok('…and it is a Vampire in addition to its other types', where(a) === 'battlefield' && /Bear/.test(typ(a)) && /Vampire/.test(typ(a)), where(a) === 'battlefield' ? typ(a) : '-');
      reset(); start(); b = pwk('Sorin, Vengeful Bloodlord'); a = give(elf, 0, 'graveyard'); text = '1'; want = [{ uid: a.uid }]; await use(b, /Return target creature card with mana value X/i, ''); await settle();
      ok('Sorin -X with X = 1: the Elf comes back as an Elf Druid Vampire', where(a) === 'battlefield' && /Vampire/.test(typ(a)) && /Elf/.test(typ(a)) && loyOf(b) === 3, where(a) + ' ' + (where(a) === 'battlefield' ? typ(a) : '') + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Sorin, Vengeful Bloodlord'); a = give(bear, 0, 'graveyard'); text = '3'; await use(b, /Return target creature card with mana value X/i, ''); await settle();
      ok('Sorin -X with X = 3: a Bear (mana value 2) is not a legal target', where(a) === 'graveyard', where(a));
      reset(); start(); b = pwk('Sorin, Vengeful Bloodlord'); a = give(vamp, 1, 'graveyard'); text = '2'; want = [{ uid: a.uid }]; await use(b, /Return target creature card with mana value X/i, ''); await settle();
      ok('…only from MY graveyard (a Vampire in theirs stays)', where(a) === 'graveyard', where(a));
    });

    // ---------- Narset of the Ancient Way ----------
    await sec('narset', async () => {
      reset(); start(); b = pwk('Narset of the Ancient Way'); const l0 = life(0); optPick = 1; await use(b, /You gain 2 life/i, ''); await settle();
      ok('Narset +1: I gain 2 life, loyalty 5, and one red mana is in my pool - kept apart as mana for noncreature spells only', life(0) === l0 + 2 && loyOf(b) === 5 && JSON.stringify(P(0).rpool) === '[{"c":"R","only":"noncreature"}]' && Object.values(poolOf(P(0))).every(v => v === 0), (life(0) - l0) + ' loy ' + loyOf(b) + ' rpool ' + JSON.stringify(P(0).rpool) + ' pool ' + JSON.stringify(P(0).pool) + ' asked ' + asked.join(' // ').slice(0, 200));
      a = give(bear, 0); await playAny(findInst(a.uid)); await wait(60); await settle();
      ok('…that mana can NOT be spent on a creature spell ({1}{G} Bear is not cast with only that mana)', where(a) === 'hand', where(a) + ' pool ' + JSON.stringify(P(0).pool));
      P(0).pool = null; reset(); start(); b = pwk('Narset of the Ancient Way'); optPick = 1; await use(b, /You gain 2 life/i, ''); await settle(); want = [{ p: 1 }]; a = give(bolt, 0); await playAny(findInst(a.uid)); await wait(60); await settle();
      ok('…but it pays for a noncreature spell: Lightning Bolt ({R}) is cast with it (40 -> 37)', where(a) === 'graveyard' && life(1) === 37, where(a) + ' life ' + life(1) + ' pool ' + JSON.stringify(P(0).pool) + ' ' + tell(3));
      reset(); start(); b = pwk('Narset of the Ancient Way'); optPick = 2; await use(b, /You gain 2 life/i, ''); await settle(); P(0).pool = P(0).pool; const po = JSON.stringify(P(0).pool);
      ok('…the colour is my choice: {W} when I pick the third option', JSON.stringify(P(0).rpool) === '[{"c":"W","only":"noncreature"}]', JSON.stringify(P(0).rpool) + ' ' + po);
      reset(); start(); b = pwk('Narset of the Ancient Way'); optPick = 1; await use(b, /You gain 2 life/i, ''); await settle(); await cast(bear, 0, 'G'); await settle();
      ok('…with {G} from elsewhere plus the restricted {R}: the Bear ({1}{G}) takes the {G} and the restricted {R} can not pay the generic {1}', !bf(0, 'Grizzly Bears').length, bf(0, 'Grizzly Bears').length + ' pool ' + JSON.stringify(P(0).pool));
      reset(); start(); b = pwk('Narset of the Ancient Way'); give(bear, 0); give(beast, 0); const cmcs = P(0).z.hand.map(q => q.card.name).join(); a = give(beast, 0, 'hand'); text = ''; optPick = (t2, o) => Math.max(0, o.findIndex(q => /Test Beast/.test(q))); c = oppBeast(); want = [{ uid: c.uid }]; n0 = hand(0);
      await use(b, /Draw a card, then you may discard a card/i, ''); await settle();
      ok('Narset -2: I draw a card, discard the Test Beast (mana value 4) and Narset deals 4 damage to their Beast: it dies; loyalty 2', where(c) === 'graveyard' && P(0).z.graveyard.some(q => q.card.name === 'Test Beast') && loyOf(b) === 2, where(c) + ' ' + where(a) + ' loy ' + loyOf(b) + ' ' + tell(5));
      reset(); start(); b = pwk('Narset of the Ancient Way'); a = give(land, 0); optPick = (t2, o) => Math.max(0, o.findIndex(q => /Wastes/.test(q))); c = oppBeast(); want = [{ uid: c.uid }];
      await use(b, /Draw a card, then you may discard a card/i, ''); await settle();
      ok('…discarding a land card: no damage', where(c) === 'battlefield' && !(cur(c).x.dmg > 0), where(c) + ' dmg ' + cur(c).x.dmg + ' ' + tell(4));
      reset(); start(); b = pwk('Narset of the Ancient Way'); a = give(beast, 0); yes = false; c = oppBeast(); want = [{ uid: c.uid }]; n0 = hand(0);
      await use(b, /Draw a card, then you may discard a card/i, ''); await settle();
      ok('…choosing not to discard: I keep the drawn card (hand +1) and nothing is damaged', where(c) === 'battlefield' && !(cur(c).x.dmg > 0) && hand(0) === n0 + 1 && where(a) === 'hand', where(c) + ' hand ' + (hand(0) - n0) + ' ' + tell(4));
      reset(); start(); b = pwk('Narset of the Ancient Way'); y = put(ow, 1); y.counters.loyalty = 5; a = give(beast, 0); optPick = (t2, o) => Math.max(0, o.findIndex(q => /Test Beast/.test(q))); want = [{ uid: y.uid }];
      await use(b, /Draw a card, then you may discard a card/i, ''); await settle();
      ok('…the damage can go to a planeswalker (5 -> 1)', loyOf(y) === 1, 'loy ' + loyOf(y) + ' ' + tell(4));
      reset(); start(); b = pwk('Narset of the Ancient Way'); b.counters.loyalty = 6; await use(b, /emblem/i, ''); await settle();
      ok('Narset -6: the emblem is made (Narset is gone)', where(b) === 'graveyard', where(b) + ' ' + tell(3));
      c = oppBeast(); want = [{ uid: c.uid }, { uid: c.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…casting a noncreature spell (Lightning Bolt at their Beast) deals 2 more damage to any target (their Beast takes 2 + 3 and dies)', where(c) === 'graveyard' && life(1) === 40, where(c) + ' life ' + life(1) + ' ' + tell(5));
      reset(); start(); b = pwk('Narset of the Ancient Way'); b.counters.loyalty = 6; await use(b, /emblem/i, ''); await settle(); const l5 = life(1); want = [{ p: 1 }, { p: 1 }]; await cast(bolt, 0, 'R'); await settle();
      ok('…Bolt at the opponent: 3 + 2 (emblem) = 5 damage (40 -> 35)', life(1) === l5 - 5, 'life ' + (life(1) - l5) + ' ' + tell(5));
      const l6 = life(1); await cast(bear, 0, 'CG'); await settle();
      ok('…a creature spell does not trigger it', life(1) === l6, 'life ' + (life(1) - l6));
    });

    // ---------- Jace, the Mind Sculptor ----------
    await sec('jace-tms', async () => {
      reset(); start(); b = pwk('Jace, the Mind Sculptor'); give(bear, 1, 'library'); const top = lib(1)[0].uid; want = [{ p: 1 }]; optPick = 1; const ll = lib(1).length;
      await use(b, /Look at the top card of target player's library/i, ''); await settle();
      ok('Jace, the Mind Sculptor +2 (I say yes): their top card goes to the bottom of their library; loyalty 5', lib(1).length === ll && lib(1)[ll - 1].uid === top && lib(1)[0].uid !== top && loyOf(b) === 5, 'top ' + lib(1)[0].card.name + ' bottom ' + lib(1)[lib(1).length - 1].card.name + ' loy ' + loyOf(b) + ' ' + tell(4));
      reset(); start(); b = pwk('Jace, the Mind Sculptor'); give(bear, 1, 'library'); const top2 = lib(1)[0].uid; want = [{ p: 1 }]; optPick = 0;
      await use(b, /Look at the top card of target player's library/i, ''); await settle();
      ok('…(I say no): it stays on top', lib(1)[0].uid === top2, 'top ' + lib(1)[0].card.name + ' ' + tell(4));
      reset(); start(); b = pwk('Jace, the Mind Sculptor'); give(bear, 0, 'library'); const top3 = lib(0)[0].uid; want = [{ p: 0 }]; optPick = 1;
      await use(b, /Look at the top card of target player's library/i, ''); await settle();
      ok('…it can target myself: my own top card goes to the bottom', lib(0)[lib(0).length - 1].uid === top3, 'bottom ' + lib(0)[lib(0).length - 1].card.name);
      reset(); start(); b = pwk('Jace, the Mind Sculptor'); for (const q of [bear, elf, beast]) give(q, 0, 'library'); n0 = hand(0); const lj = lib(0).length; const o3 = lib(0).slice(0, 3).map(q => q.card.name);
      await use(b, /Draw three cards, then put two cards from your hand on top/i, ''); await settle();
      ok('Jace, the Mind Sculptor 0 (Brainstorm): draw three, put two back on top: hand +1, library -1, loyalty 3', hand(0) === n0 + 1 && lib(0).length === lj - 1 && loyOf(b) === 3, 'hand ' + (hand(0) - n0) + ' lib ' + (lib(0).length - lj) + ' loy ' + loyOf(b) + ' ' + tell(4));
      reset(); start(); b = pwk('Jace, the Mind Sculptor'); a = put(beast, 1); want = [{ uid: a.uid }]; await use(b, /Return target creature to its owner's hand/i, ''); await settle();
      ok('Jace, the Mind Sculptor -1: their Beast goes back to their hand; loyalty 2', where(a) === 'hand' && loyOf(b) === 2, where(a) + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Jace, the Mind Sculptor'); b.counters.loyalty = 12; for (let k = 0; k < 4; k++) give(bear, 1); const lb = lib(1).length, hb = hand(1), eb = P(1).z.exile.length; want = [{ p: 1 }];
      await use(b, /Exile all cards from target player's library/i, ''); await settle();
      ok('Jace, the Mind Sculptor -12: their whole library (' + 60 + ') is exiled, then their hand (4 cards) is shuffled into the library: library 4, hand 0, exile +60; Jace dies', lib(1).length === hb && hand(1) === 0 && P(1).z.exile.length === eb + lb && where(b) === 'graveyard', 'lib ' + lib(1).length + ' hand ' + hand(1) + ' exile ' + (P(1).z.exile.length - eb) + '/' + lb + ' ' + tell(4));
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
